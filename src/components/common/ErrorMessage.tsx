import React from 'react';

const ErrorMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{message}</div>;
};

export default ErrorMessage;
