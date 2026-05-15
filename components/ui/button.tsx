"use client";

import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" && "bg-ink text-white shadow-note hover:bg-black",
        variant === "secondary" && "border border-cocoa/12 bg-paper text-ink shadow-sm hover:bg-rose",
        variant === "ghost" && "bg-transparent text-ink hover:bg-rose",
        className
      )}
      {...props}
    />
  );
}
