"""Run python check-ui.py URL PLAN.json OUTDIR [optional Chromium path].
Requires Python Playwright and Chromium. Only use disposable, permitted test data.
Plan is a JSON array of cases, each with a fresh context. Steps are [verb, selector,
optional value]. Use exact selectors and assert outcomes after each change.
[{"name":"choose","width":1280,"steps":[["click","#picker"],["visible","[role=listbox]"],
["press","#picker","Escape"],["hidden","[role=listbox]"],["focused","#picker"],["reload"]]}]
Optional case fields: height, touch, reduced, path (relative URL).
Use ["tip","#icon","Expected hint"] to test both hover and keyboard focus on a
resting page. ["near","#callout","#target"] checks visible, adjacent geometry.
Additional steps: fill, hover, focus, text (substring), attr ([name,value]), checked,
value, key (key name), snapshot, resize (width,height). Scans initial and final
renders and explicit snapshot steps. Reports never contain input values.
"""
import json, sys, re
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright, expect

def step(page, record, capture):
    verb, *args = record
    if verb == 'reload':
        return page.reload()
    if verb == 'snapshot':
        return capture()
    if verb == 'resize':
        return page.set_viewport_size(dict(width=args[0], height=args[1]))
    if verb == 'key':
        return page.keyboard.press(*args)
    loc = page.locator(args[0])
    if verb in ('click','fill','hover','focus','press'):
        return getattr(loc, verb)(*args[1:])
    if verb == 'tip':
        tip = page.locator('[role=tooltip]:visible').filter(has_text=args[1])
        loc.hover()
        expect(tip).to_be_visible()
        capture()
        page.keyboard.press('Escape')
        expect(tip).to_have_count(0)
        page.mouse.move(0,0)
        loc.blur()
        page.keyboard.press('Tab')
        loc.focus()
        expect(tip).to_be_visible()
        page.keyboard.press('Escape')
        expect(tip).to_have_count(0)
        expect(loc).to_be_focused()
        return
    if verb == 'near':
        other = page.locator(args[1])
        for item in (loc,other):
            expect(item).to_be_in_viewport(ratio=0.95)
        a,b = loc.bounding_box(),other.bounding_box()
        def gap(k,size):
            return max(a[k]-b[k]-b[size], b[k]-a[k]-a[size])
        x,y = gap('x','width'),gap('y','height')
        if max(x,y) < -2 or max(x,y)>48:
            raise ValueError('overlay covers target or is too far from it')
        return
    check = expect(loc)
    if verb == 'attr':
        return check.to_have_attribute(*args[1])
    if verb == 'text':
        return check.to_contain_text(args[1])
    if verb == 'value':
        return check.to_have_value(args[1])
    if verb in ('visible','hidden','focused','checked'):
        return getattr(check,'to_be_'+verb)()
    raise ValueError('unknown step '+verb)

def run(url, plan, out, executable=None):
    cases = json.loads(Path(plan).read_text())
    if not cases: raise ValueError('empty plan')
    output = Path(out)
    output.mkdir(exist_ok=True, parents=True)
    scan = Path(__file__).with_name('inspect-ui.js').read_text()
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=executable)
        for n, case in enumerate(cases):
            name = re.sub('[^a-zA-Z0-9_-]', '_',case['name'])
            ctx = browser.new_context(viewport=dict(width=case['width'], height=case.get('height',900)),
                has_touch=case.get('touch',False), reduced_motion='reduce' if case.get('reduced') else 'no-preference')
            page = ctx.new_page()
            page.set_default_timeout(3500)
            errors, shots = [], []
            results.append(dict(name=name,errors=errors,shots=shots))
            page.on('pageerror',lambda e: errors.append('pageerror '+e.name))
            def dismiss(d):
                errors.append('native '+d.type)
                d.dismiss()
            page.on('dialog',dismiss)
            page.add_init_script("window.addEventListener('invalid',e=>queueMicrotask(()=>{if(!e.defaultPrevented)window.__tasteInvalid=true}),true)")
            def capture():
                path = output / f'{n}-{name}-{len(shots)}.png'
                page.screenshot(path=str(path))
                data = page.evaluate(scan)
                shots.append(dict(file=path.name, **data))
                errors.extend(k for k in data["failures"] if k not in errors)
                if page.evaluate('!!window.__tasteInvalid'): errors.append('native validation')
            i = -1
            try:
                page.goto(urljoin(url,case.get('path','')))
                page.evaluate('document.fonts.ready.then(()=>true)')
                capture()
                for i, action in enumerate(case['steps']):
                    step(page,action,capture)
                capture()
            except Exception as err:
                errors.append(f'step {i+1} {type(err).__name__}')
                if not page.is_closed(): page.screenshot(path=str(output/f'{n}-failure.png'))
            finally:
                ctx.close()
            print(name, errors or 'passed')
        browser.close()
    (output/'report.json').write_text(json.dumps(results,indent=2))
    return int(any(x['errors'] for x in results))

if __name__ == '__main__':
    sys.exit(run(*sys.argv[1:]))
