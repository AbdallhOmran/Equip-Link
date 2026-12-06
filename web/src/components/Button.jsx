import { forwardRef } from 'react';

// Shared native button wrapper that preserves button behavior and page-specific styling.
export const Button = forwardRef(function Button({ className = '', ...props }, ref) {
  return <button ref={ref} className={className} {...props} />;
});

Button.displayName = 'Button';
