import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-aurora-primary border-t-aurora-secondary rounded-full animate-spin"></div>
    </div>
  );
};
