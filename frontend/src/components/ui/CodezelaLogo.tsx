import React from "react";

interface CodezelaLogoProps {
  size?: "sm" | "md" | "lg";
  iconOnly?: boolean;
}

export function CodezelaLogo({
  size = "md",
  iconOnly = false,
}: CodezelaLogoProps) {
  if (iconOnly) {
    const iconSizeClass =
      size === "sm"
        ? "h-8 w-8 object-contain"
        : size === "lg"
          ? "h-12 w-12 object-contain"
          : "h-10 w-10 object-contain";

    return (
      <div
        className="flex items-center justify-center shrink-0 select-none"
        title="CodeZela"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-icon.png" alt="CodeZela" className={iconSizeClass} />
      </div>
    );
  }

  const heightClass =
    size === "sm"
      ? "h-10 w-auto object-contain"
      : size === "lg"
        ? "h-14 w-auto object-contain"
        : "h-12 w-auto object-contain";

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="CodeZela" className={heightClass} />
    </div>
  );
}
