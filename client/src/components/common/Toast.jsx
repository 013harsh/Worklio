import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { removeToast } from "../../features/ui/uiSlice";
import Icon from "./Icon";

export function ToastContainer() {
  const dispatch = useAppDispatch();
  const { toasts } = useAppSelector((state) => state.ui);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={() => dispatch(removeToast(toast.id))}
        />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 3500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const typeConfig = {
    success: {
      icon: "check_circle",
      color: "text-[#10b981]",
      border: "border-[#10b981]/40",
      bg: "bg-[#131b2e]/95",
    },
    warning: {
      icon: "warning",
      color: "text-[#f59e0b]",
      border: "border-[#f59e0b]/40",
      bg: "bg-[#131b2e]/95",
    },
    error: {
      icon: "error",
      color: "text-[#f43f5e]",
      border: "border-[#f43f5e]/40",
      bg: "bg-[#131b2e]/95",
    },
    info: {
      icon: "info",
      color: "text-[#6366f1]",
      border: "border-[#6366f1]/40",
      bg: "bg-[#131b2e]/95",
    },
  }[toast.type] || {
    icon: "info",
    color: "text-[#6366f1]",
    border: "border-[#6366f1]/40",
    bg: "bg-[#131b2e]/95",
  };

  return (
    <div
      className={`pointer-events-auto flex items-center justify-between gap-3 p-3 rounded-xl border ${typeConfig.border} ${typeConfig.bg} shadow-modal text-xs text-white backdrop-blur-md animate-in slide-in-from-bottom-3 duration-200`}
    >
      <div className="flex items-center gap-2.5">
        <Icon name={typeConfig.icon} size={18} className={typeConfig.color} />
        <span className="font-medium text-[#dae2fd]">{toast.message}</span>
      </div>
      <button
        onClick={onDismiss}
        className="p-1 rounded text-[#908fa0] hover:text-white transition-colors"
      >
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}

export default ToastContainer;
