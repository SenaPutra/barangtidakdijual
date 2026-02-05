import React from 'react';

const LoadingSpinner = ({ size = 'md', color = 'red' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4'
  };

  const colorClasses = {
    red: 'border-t-red-600',
    white: 'border-t-white'
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={`animate-spin rounded-full border-gray-200 dark:border-gray-700 ${sizeClasses[size]} ${colorClasses[color]}`}
        style={{ borderTopColor: color === 'red' ? '#dc2626' : '#ffffff' }}
      ></div>
    </div>
  );
};

export default LoadingSpinner;
