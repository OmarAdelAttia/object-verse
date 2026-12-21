import type { ComponentProps } from 'react';
import { Link, type LinkProps } from 'react-router';
import styles from './Button.module.scss';
import { cx } from './cx.ts';

interface Look {
  readonly variant?: 'primary' | 'secondary' | 'quiet';
  readonly size?: 'medium' | 'small';
}

const lookToClass = ({ variant = 'secondary', size = 'medium' }: Look): string =>
  cx(styles.button, styles[variant], styles[size]);

export function Button({ variant, size, className, ...props }: Look & ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cx(lookToClass({ ...(variant && { variant }), ...(size && { size }) }), className)}
      {...props}
    />
  );
}

export function ButtonLink({ variant, size, className, ...props }: Look & LinkProps) {
  return (
    <Link
      className={cx(lookToClass({ ...(variant && { variant }), ...(size && { size }) }), className)}
      {...props}
    />
  );
}
