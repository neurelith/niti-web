import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

export interface TactileTokenProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  icon?: ReactNode;
  tone?: "viridian" | "brass" | "neutral";
  className?: string;
}

/**
 * TactileToken grounded in meta/astryx Token & ToggleButtonGroup primitives:
 * compact, press-responsive chip with crisp selected state and optional remove trigger.
 */
export function TactileToken({
  label,
  selected = false,
  onClick,
  onRemove,
  icon,
  tone = "viridian",
  className,
}: TactileTokenProps) {
  const activeTone =
    tone === "brass"
      ? "border-[var(--accent-brass)] bg-[var(--accent-brass-soft)] text-[var(--niti-text-primary)] shadow-[inset_0_0_0_1px_var(--accent-brass-border)]"
      : "border-[var(--accent-viridian)] bg-[var(--accent-viridian-soft)] text-[var(--niti-text-primary)] shadow-[inset_0_0_0_1px_var(--accent-viridian-border)]";

  if (onRemove) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border py-1 pr-1.5 pl-2.5 text-[11.5px] font-medium",
          activeTone,
          className,
        )}
      >
        {icon}
        <span>{label}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[var(--niti-text-secondary)] transition-colors hover:bg-[var(--niti-surface-hover)] hover:text-[var(--niti-text-primary)]"
        >
          <X size={10} strokeWidth={2} aria-hidden="true" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-150 select-none active:scale-[0.97]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)]",
        selected
          ? activeTone
          : "border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] text-[var(--niti-text-secondary)] hover:border-[var(--niti-silver-border)] hover:bg-[var(--niti-surface-hover)] hover:text-[var(--niti-text-primary)]",
        className,
      )}
    >
      {selected ? (
        <Check
          size={12}
          strokeWidth={2.2}
          aria-hidden="true"
          className={
            tone === "brass"
              ? "text-[var(--accent-brass)]"
              : "text-[var(--accent-viridian)]"
          }
        />
      ) : (
        icon
      )}
      <span>{label}</span>
    </button>
  );
}
