import * as React from "react"
import * as Select from "@radix-ui/react-select"
import "./choice.css"

// Optional React pattern. Pass a portal host inside a modal when its siblings are inert.
// Use nonempty stable values and a visible label. Validate in the owning form.
export function Choice({ label, name, value, onChange, options, error, portalHost, disabled }) {
  const id = React.useId()
  return <div className="taste-choice">
    <label htmlFor={id}>{label}</label>
    <Select.Root name={name} value={value} onValueChange={onChange} disabled={disabled}>
      <Select.Trigger id={id} aria-invalid={!!error} aria-describedby={error ? id+"-error" : undefined}>
        <Select.Value placeholder="Choose an option" />
        <Select.Icon asChild>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none"/>
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal container={portalHost}>
        <Select.Content className="taste-options" position="popper" sideOffset={5} collisionPadding={10}>
          <Select.ScrollUpButton aria-hidden="true">↑</Select.ScrollUpButton>
          <Select.Viewport>
            {options.map(o=><Select.Item key={o.value} value={o.value} disabled={o.disabled}>
              <Select.ItemText>{o.label}</Select.ItemText>
              <Select.ItemIndicator aria-hidden="true">✓</Select.ItemIndicator>
            </Select.Item>)}
          </Select.Viewport>
          <Select.ScrollDownButton aria-hidden="true">↓</Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
    {error && <div id={id+"-error"} role="alert">{error}</div>}
  </div>
}
