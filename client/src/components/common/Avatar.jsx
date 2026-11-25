import React from "react";

export function Avatar({
  user,
  size = "md", // xs | sm | md | lg
  showStatus = false,
  className = "",
}) {
  const sizeClasses = {
    xs: "w-5 h-5 text-[10px]",
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-xs",
    lg: "w-10 h-10 text-sm",
  }[size] || "w-8 h-8 text-xs";

  if (!user) return null;

  return (
    <div className={`relative inline-block select-none ${className}`} title={user.name}>
      {user.avatar ? (
        <img
          src={user.avatar}
          alt={user.name}
          className={`${sizeClasses} rounded-full object-cover ring-2 ring-[#171f33]`}
        />
      ) : (
        <div
          className={`${sizeClasses} rounded-full flex items-center justify-center font-semibold text-white ring-2 ring-[#171f33]`}
          style={{ backgroundColor: user.color || "#6366f1" }}
        >
          {user.initials || user.name?.substring(0, 2).toUpperCase()}
        </div>
      )}
      {showStatus && (
        <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#10b981] ring-1 ring-[#0b1326]" />
      )}
    </div>
  );
}

export function AvatarGroup({ users = [], max = 3, size = "sm" }) {
  const displayed = users.slice(0, max);
  const remaining = users.length - max;

  return (
    <div className="flex items-center -space-x-2 overflow-hidden">
      {displayed.map((u, i) => (
        <Avatar key={u.id || i} user={u} size={size} />
      ))}
      {remaining > 0 && (
        <div
          className={`rounded-full bg-[#253147] border border-[#334155] text-[#dae2fd] text-[10px] font-medium flex items-center justify-center ring-2 ring-[#171f33] ${
            size === "xs" ? "w-5 h-5" : size === "sm" ? "w-6 h-6" : "w-8 h-8"
          }`}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}

export default Avatar;
