import React from 'react';
import clsx from 'clsx';

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  icon?: React.ReactNode;
  helperText?: string;
  name?: string;
}

const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      label,
      type = 'text',
      placeholder,
      value,
      onChange,
      error,
      disabled,
      required,
      icon,
      helperText,
      name,
      ...rest
    },
    ref
  ) => {
    return (
      <label className="block w-full text-left">
        <span className="mb-1 block text-sm font-medium text-foreground">
          {label}
          {required ? ' *' : ''}
        </span>

        <div
          className={clsx(
            'flex items-center rounded-md border transition-colors focus-within:ring-1',
            error ? 'border-destructive' : 'border-input focus-within:border-ring focus-within:ring-ring/40',
            disabled ? 'bg-muted/60' : 'bg-background'
          )}
        >
          {icon && <span className="px-3">{icon}</span>}
          <input
            ref={ref} // ✅ forward the ref to the actual input
            name={name}
            className="flex-1 bg-transparent p-3 text-sm text-foreground placeholder:text-muted-foreground outline-none"
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={helperText ? `${name}-helper` : undefined}
            {...rest}
          />
        </div>

        {helperText && (
          <p id={`${name}-helper`} className="mt-1 text-xs text-muted-foreground">
            {helperText}
          </p>
        )}

        {error && (
          <p className="mt-1 text-xs text-destructive" role="alert">
            {error}
          </p>
        )}
      </label>
    );
  }
);

TextField.displayName = 'TextField';

export default TextField;
