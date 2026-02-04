import React from 'react';

const Skeleton = ({ className }) => {
  return (
    <div className={`bg-gray-200 dark:bg-gray-800 relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 shimmer" />
    </div>
  );
};

export default Skeleton;
