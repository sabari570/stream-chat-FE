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
      <label className="block text-left w-full">
        <span className="text-sm font-medium text-slate-200 mb-1 block">
          {label}
          {required ? ' *' : ''}
        </span>

        <div
          className={clsx(
            'flex items-center rounded-md border transition-colors focus-within:ring-1 focus-within:ring-cyan-500/40',
            error ? 'border-red-500' : 'border-slate-800 focus-within:border-cyan-500/50',
            disabled ? 'bg-slate-900/50' : 'bg-slate-900'
          )}
        >
          {icon && <span className="px-3">{icon}</span>}
          <input
            ref={ref} // ✅ forward the ref to the actual input
            name={name}
            className="flex-1 p-3 outline-none bg-transparent text-sm text-slate-100 placeholder:text-slate-500"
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
          <p id={`${name}-helper`} className="text-xs text-slate-500 mt-1">
            {helperText}
          </p>
        )}

        {error && (
          <p className="text-xs text-red-300 mt-1" role="alert">
            {error}
          </p>
        )}
      </label>
    );
  }
);

TextField.displayName = 'TextField';

export default TextField;
