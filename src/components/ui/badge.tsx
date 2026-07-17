import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "default" | "outline" | "positive" | "warning" | "negative" | "muted";

const VARIANTS: Record<Variant, string> = {
  default: "bg-primary/10 text-primary border-transparent",
  outline: "border-border text-muted-foreground",
  positive: "bg-positive/10 text-positive border-transparent",
  warning: "bg-warning/15 text-warning border-transparent",
  negative: "bg-negative/10 text-negative border-transparent",
  muted: "bg-muted text-muted-foreground border-transparent",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
