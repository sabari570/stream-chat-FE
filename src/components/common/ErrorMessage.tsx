import React from 'react';

const ErrorMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <div className="text-sm text-red-300 bg-red-950/40 border border-red-900/60 p-2 rounded">{message}</div>;
};

export default ErrorMessage;
