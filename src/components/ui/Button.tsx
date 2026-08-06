import { type ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "accent";
type Size = "default" | "sm";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-[#0F6E56]",
  secondary: "bg-faint text-text border border-border hover:bg-border",
  accent: "bg-accent text-white hover:bg-[#993C1D]",
};

const sizeClasses: Record<Size, string> = {
  default: "px-5 py-2.5 text-sm",
  sm: "px-3.5 py-1.5 text-[13px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "default", className = "", children, ...props }, ref) => (
    <button
      ref={ref}
      className={`inline-flex items-center gap-2 rounded-lg border-none font-medium transition-all duration-200 cursor-pointer font-sans ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
);

Button.displayName = "Button";
