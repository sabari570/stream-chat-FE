import React from 'react';
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  return (
    <div
      className={`bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.7)] ${className || ''}`}
    >
      {children}
    </div>
  );
};
export default Card;
