import { useId } from 'react'

type Control = { id: string; name: string; 'aria-invalid'?: true; 'aria-describedby'?: string }

type Props = { label: string; name: string; error?: string; hint?: string; children: (control: Control) => React.ReactNode }

export function Field({ label, name, error, hint, children }: Props) {
  const id = useId()
  const note = error ?? hint

  return (
    <div className="field" data-error={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      {children({ id, name, 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && <p className="field-note" id={`${id}-note`}>{note}</p>}
    </div>
  )
}
