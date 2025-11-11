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
        <span className="text-sm font-medium text-gray-700 mb-1 block">
          {label}
          {required ? ' *' : ''}
        </span>

        <div
          className={clsx(
            'flex items-center rounded-md border',
            error ? 'border-red-500' : 'border-gray-200',
            disabled ? 'bg-gray-50' : 'bg-white'
          )}
        >
          {icon && <span className="px-3">{icon}</span>}
          <input
            ref={ref} // ✅ forward the ref to the actual input
            name={name}
            className="flex-1 p-3 outline-none bg-transparent text-sm"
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
          <p id={`${name}-helper`} className="text-xs text-gray-500 mt-1">
            {helperText}
          </p>
        )}

        {error && (
          <p className="text-xs text-red-600 mt-1" role="alert">
            {error}
          </p>
        )}
      </label>
    );
  }
);

TextField.displayName = 'TextField';

export default TextField;
