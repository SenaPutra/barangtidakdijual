import React, { useEffect, useRef } from 'react';
import { animate, utils } from 'animejs';

const LoadingSpinner = ({ size = 'md', color = 'orange' }) => {
  const containerRef = useRef(null);

  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };

  const colors = {
    orange: 'from-orange-500 to-red-500',
    white: 'from-white to-white/50'
  };

  useEffect(() => {
    if (containerRef.current) {
      animate('.spinner-dot', {
        scale: [0.2, 1, 0.2],
        opacity: [0.5, 1, 0.5],
        delay: utils.stagger(200),
        loop: true,
        easing: 'easeInOutQuad',
        duration: 1000
      });
    }
  }, []);

  return (
    <div className={`flex items-center justify-center gap-1.5 ${sizes[size]}`} ref={containerRef}>
      <div className={`spinner-dot w-2 h-2 rounded-full bg-gradient-to-tr ${colors[color]}`}></div>
      <div className={`spinner-dot w-2 h-2 rounded-full bg-gradient-to-tr ${colors[color]}`}></div>
      <div className={`spinner-dot w-2 h-2 rounded-full bg-gradient-to-tr ${colors[color]}`}></div>
    </div>
  );
};

export default LoadingSpinner;
