import React from 'react';

const SuccessMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <div className="text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-900/60 p-2 rounded">{message}</div>;
};

export default SuccessMessage;
