import React from "react";
import Icon from "./Icon";

export function Button({
  children,
  variant = "primary", // primary | secondary | ghost | danger | outline | subline
  size = "md", // sm | md | lg
  icon = null,
  iconRight = null,
  className = "",
  disabled = false,
  onClick,
  type = "button",
  ...props
}) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#6366f1]/50";

  const sizeClasses = {
    xs: "px-2 py-1 text-xs gap-1",
    sm: "px-2.5 py-1.5 text-xs gap-1.5",
    md: "px-3.5 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2.5",
  }[size] || "px-3.5 py-2 text-sm gap-2";

  const variantClasses = {
    primary:
      "bg-[#6366f1] hover:bg-[#5254e0] text-white shadow-sm active:scale-[0.98]",
    secondary:
      "bg-[#1e293b] hover:bg-[#253147] text-[#dae2fd] border border-[#334155] active:scale-[0.98]",
    ghost:
      "bg-transparent hover:bg-[#1e293b] text-[#dae2fd] active:scale-[0.98]",
    danger:
      "bg-[#f43f5e] hover:bg-[#e11d48] text-white shadow-sm active:scale-[0.98]",
    outline:
      "bg-transparent border border-[#334155] hover:border-[#6366f1] text-[#dae2fd]",
    subline:
      "bg-[#131b2e] hover:bg-[#1e293b] text-[#908fa0] hover:text-[#dae2fd]",
    ai:
      "bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] hover:opacity-95 text-white shadow-sm active:scale-[0.98]",
  }[variant] || "bg-[#6366f1] text-white";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {icon && <Icon name={icon} size={size === "sm" || size === "xs" ? 16 : 18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "sm" || size === "xs" ? 16 : 18} />}
    </button>
  );
}

export default Button;
