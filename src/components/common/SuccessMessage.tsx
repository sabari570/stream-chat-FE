import React from 'react';

const SuccessMessage: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <div className="text-sm text-green-700 bg-green-50 p-2 rounded">{message}</div>;
};

export default SuccessMessage;
