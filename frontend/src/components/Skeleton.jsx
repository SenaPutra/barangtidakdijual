import React from 'react';

const Skeleton = ({ className }) => {
  return (
    <div className={`shimmer-container ${className}`}>
      <div className="shimmer-overlay" />
    </div>
  );
};

export default Skeleton;
