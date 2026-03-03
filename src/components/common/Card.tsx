import React from 'react';
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  return (
    <div
      className={`rounded-2xl border border-border bg-card/95 p-6 text-card-foreground shadow-[0_16px_50px_-32px_rgba(2,12,27,0.45)] backdrop-blur ${className || ''}`}
    >
      {children}
    </div>
  );
};
export default Card;
