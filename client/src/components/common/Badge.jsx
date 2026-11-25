import React from "react";

export function Badge({
  children,
  variant = "default", // default | critical | high | medium | low | success | warning | info | indigo
  size = "sm", // sm | md
  dot = false,
  className = "",
}) {
  const sizeClasses = {
    xs: "px-1.5 py-0.5 text-[10px]",
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs",
  }[size] || "px-2 py-0.5 text-xs";

  const variantStyles = {
    critical: {
      bg: "bg-[#f43f5e]/15 border-[#f43f5e]/30 text-[#f43f5e]",
      dot: "bg-[#f43f5e]",
    },
    high: {
      bg: "bg-[#f59e0b]/15 border-[#f59e0b]/30 text-[#f59e0b]",
      dot: "bg-[#f59e0b]",
    },
    medium: {
      bg: "bg-[#0ea5e9]/15 border-[#0ea5e9]/30 text-[#0ea5e9]",
      dot: "bg-[#0ea5e9]",
    },
    low: {
      bg: "bg-[#908fa0]/15 border-[#908fa0]/30 text-[#908fa0]",
      dot: "bg-[#908fa0]",
    },
    success: {
      bg: "bg-[#10b981]/15 border-[#10b981]/30 text-[#10b981]",
      dot: "bg-[#10b981]",
    },
    warning: {
      bg: "bg-[#f59e0b]/15 border-[#f59e0b]/30 text-[#f59e0b]",
      dot: "bg-[#f59e0b]",
    },
    info: {
      bg: "bg-[#0ea5e9]/15 border-[#0ea5e9]/30 text-[#0ea5e9]",
      dot: "bg-[#0ea5e9]",
    },
    indigo: {
      bg: "bg-[#6366f1]/15 border-[#6366f1]/30 text-[#c0c1ff]",
      dot: "bg-[#6366f1]",
    },
    default: {
      bg: "bg-[#1e293b] border-[#334155] text-[#dae2fd]",
      dot: "bg-[#908fa0]",
    },
  }[variant.toLowerCase()] || {
    bg: "bg-[#1e293b] border-[#334155] text-[#dae2fd]",
    dot: "bg-[#908fa0]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${variantStyles.bg} ${sizeClasses} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${variantStyles.dot}`} />}
      {children}
    </span>
  );
}

export default Badge;
