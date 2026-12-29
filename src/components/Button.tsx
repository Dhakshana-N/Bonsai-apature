import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-emerald-500 text-stone-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20',
  secondary:
    'bg-stone-800/80 text-stone-100 border border-stone-700/80 hover:bg-stone-700/80 hover:border-stone-600',
  ghost: 'bg-transparent text-stone-300 hover:text-stone-100 hover:bg-stone-800/60',
};

export function Button({
  variant = 'primary',
  icon,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-400/60 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${variantClasses[variant]} ${className}`}
      {...(props as Record<string, unknown>)}
    >
      {icon}
      <span>{children}</span>
    </motion.button>
  );
}
