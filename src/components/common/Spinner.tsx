import React from 'react';

const Spinner: React.FC<{ size?: number }> = ({ size = 28 }) => {
  return (
    <div className="flex items-center justify-center w-full py-8 text-slate-300">
      <svg style={{ width: size, height: size }} viewBox="0 0 50 50" className="animate-spin">
        <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"></circle>
      </svg>
    </div>
  );
};

export default Spinner;
