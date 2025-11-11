import React from 'react';
import clsx from 'clsx';

export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  icon?: React.ReactNode;
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-3 text-base'
};

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', fullWidth, loading, disabled, type = 'button', onClick, icon }) => {
  const base = 'inline-flex items-center justify-center rounded-md font-medium transition focus:outline-none cursor-pointer';
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-600/95',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    outline: 'border border-gray-200 text-gray-800 bg-white',
    ghost: 'bg-transparent text-gray-800'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={clsx(base, variantClasses[variant], sizeClasses[size], fullWidth && 'w-full', disabled && 'opacity-60 cursor-not-allowed')}
      aria-busy={loading}
    >
      {loading && <svg className="animate-spin mr-2 h-4 w-4" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /></svg>}
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
