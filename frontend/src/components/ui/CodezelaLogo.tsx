import React from "react";

interface CodezelaLogoProps {
  size?: "sm" | "md";
}

export function CodezelaLogo({ size = "md" }: CodezelaLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="CodeZela"
        className={
          size === "sm"
            ? "h-8 w-auto object-contain"
            : "h-10 w-auto object-contain"
        }
      />
    </div>
  );
}
