// src/components/ui/Badge.tsx
import React, { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'purple' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  className = '',
}) => {
  const variantStyles = {
    default: 'bg-white/5 text-gray-300 border-white/10',
    primary: 'bg-[#FF4D00]/20 text-[#FF4D00] border-[#FF4D00]/40 font-bold',
    success: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60',
    warning: 'bg-amber-950/80 text-amber-300 border-amber-800/60',
    purple: 'bg-purple-950/80 text-purple-300 border-purple-800/60',
    outline: 'bg-transparent text-gray-400 border-white/10',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-medium rounded-full',
    md: 'px-2.5 py-1 text-xs font-bold rounded-full',
  };

  return (
    <span
      className={`inline-flex items-center border whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};
