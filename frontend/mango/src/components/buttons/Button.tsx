import type { ReactNode } from "react";

type ButtonVariant = "primary" | "default";
type ButtonSize = "xs" | "sm" | "md" | "lg";

const getVariantStyle = (variant: ButtonVariant) => {
  const variantStyles = {
    primary: `bg-primary-accent text-white
              hover:bg-primary-hover hover:text-grayscale-light 
              active:bg-primary-press active:text-grayscale-warm 
              disabled:bg-grayscale-light disabled:text-white disabled:cursor-not-allowed`,
    default: `bg-white text-primary-accent border border-primary-accent
              hover:bg-background-warm
              active:bg-primary-light
              disabled:bg-white disabled:text-grayscale-light disabled:border-grayscale-light disabled:cursor-not-allowed`,
  };

  return variantStyles[variant];
};

const getSizeStyle = (size: ButtonSize) => {
  const sizeStyles = {
    xs: "px-3 py-1.5 text-xs h-8",
    sm: "px-3 py-1.5 text-sm h-10",
    md: "px-4 py-2 text-base h-12",
    lg: "px-6 py-3 text-lg h-14",
  };
  return sizeStyles[size] || sizeStyles.md;
};

interface ButtonProps {
  formId?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
}

const Button = ({
  formId,
  variant = "primary",
  size = "md",
  icon,
  className = "",
  disabled = false,
  onClick,
  children,
  ...rest
}: ButtonProps) => {
  const btnStyle = getVariantStyle(variant);
  const sizeStyle = getSizeStyle(size);
  return (
    <button
      form={formId}
      type="submit"
      onClick={onClick}
      className={`w-full rounded-lg ${sizeStyle} ${btnStyle} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {icon && (
        <span className="flex items-center justify-center">
          {typeof icon === "string" ? (
            <div
              className={`size-4 bg-[url(/icons/${icon})] bg-no-repeat`}
            ></div>
          ) : (
            icon
          )}
        </span>
      )}
      {children}
    </button>
  );
};

export default Button;
