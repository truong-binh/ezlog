import React from 'react';

export const ViewPort = ({children, className, style, ...props}) => (
  <div style={{maxWidth: window.innerWidth * 1.17, ...style}} className={className} {...props}>
    {children}
  </div>
)