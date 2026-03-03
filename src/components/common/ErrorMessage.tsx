import React from 'react';

const ErrorMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <div className="rounded border border-destructive/30 bg-destructive/10 p-2 text-sm text-destructive">{message}</div>;
};

export default ErrorMessage;
