import React from 'react';

const SuccessMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <div className="rounded border border-emerald-400/35 bg-emerald-400/10 p-2 text-sm text-emerald-600 dark:text-emerald-300">{message}</div>;
};

export default SuccessMessage;
