import { HTMLAttributes, forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'glow';
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const variants = {
  default: 'bg-dark-900 border border-dark-800',
  glass: 'bg-dark-900/50 backdrop-blur-xl border border-dark-700/50',
  glow: 'bg-dark-900 border border-bitcoin-500/20 shadow-glow',
};

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className = '',
      variant = 'default',
      hover = false,
      padding = 'md',
      children,
      ...props
    },
    ref
  ) => {
    const Component = hover ? motion.div : 'div';
    const hoverProps = hover
      ? {
          whileHover: { scale: 1.01, y: -2 },
          transition: { duration: 0.2 },
        }
      : {};

    return (
      <Component
        ref={ref}
        className={`
          rounded-2xl transition-all duration-200
          ${variants[variant]}
          ${paddings[padding]}
          ${hover ? 'cursor-pointer hover:border-dark-700' : ''}
          ${className}
        `}
        {...hoverProps}
        {...(props as HTMLMotionProps<'div'>)}
      >
        {children}
      </Component>
    );
  }
);

Card.displayName = 'Card';

// Card subcomponents
export function CardHeader({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`mb-4 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={`text-lg font-semibold text-white ${className}`} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-sm text-dark-400 mt-1 ${className}`} {...props}>
      {children}
    </p>
  );
}


