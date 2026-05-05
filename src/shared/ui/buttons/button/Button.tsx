import React from 'react';
import clsx from 'clsx';
import styles from './Button.module.scss';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'gray';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant: ButtonVariant;
};

const Button: React.FC<ButtonProps> = ({children, className, variant = 'primary', disabled = false, type = 'button', ...props}) => {
 return (
  <button 
    className={clsx(
      styles.button,
      styles[`button--${variant}`],
      className
    )}
    disabled = {disabled}
    type= {type}
    {...props}
    >
    <span>{children}</span>
  </button>
 )
};

export default Button;