import { Check } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "./cn";

interface SelectableGroupContextValue {
  mode: "single" | "multiple";
  name: string;
  isSelected: (value: string) => boolean;
  toggleValue: (value: string) => void;
}

const SelectableGroupContext =
  createContext<SelectableGroupContextValue | null>(null);

export interface SelectableCardGroupProps {
  mode?: "single" | "multiple";
  label: string;
  description?: string;
  value?: string;
  values?: readonly string[];
  onValueChange?: (next: string) => void;
  onValuesChange?: (next: string[]) => void;
  columns?: 1 | 2;
  error?: string;
  children: ReactNode;
  className?: string;
}

/**
 * SelectableCardGroup & SelectableCard grounded in meta/astryx open-internals
 * selection primitives: visually-hidden native <input type="radio"|"checkbox">,
 * indicator-targeted focus-visible ring, and zero layout-jitter inset selection ring.
 */
export function SelectableCardGroup({
  mode = "single",
  label,
  description,
  value = "",
  values = [],
  onValueChange,
  onValuesChange,
  columns = 2,
  error,
  children,
  className,
}: SelectableCardGroupProps) {
  const groupId = useId();
  const labelId = `${groupId}-label`;
  const descId = `${groupId}-desc`;
  const errorId = `${groupId}-error`;

  const isSelected = useCallback(
    (itemValue: string) =>
      mode === "single" ? value === itemValue : values.includes(itemValue),
    [mode, value, values],
  );

  const toggleValue = useCallback(
    (itemValue: string) => {
      if (mode === "single") {
        onValueChange?.(itemValue);
        return;
      }
      const next = values.includes(itemValue)
        ? values.filter((v) => v !== itemValue)
        : [...values, itemValue];
      onValuesChange?.(next);
    },
    [mode, onValueChange, onValuesChange, values],
  );

  return (
    <SelectableGroupContext.Provider
      value={{ mode, name: groupId, isSelected, toggleValue }}
    >
      <div
        role={mode === "single" ? "radiogroup" : "group"}
        aria-labelledby={labelId}
        aria-describedby={
          [description ? descId : "", error ? errorId : ""]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className={cn("flex flex-col gap-2.5", className)}
      >
        <div>
          <p
            id={labelId}
            className="text-xs font-semibold tracking-[-0.01em] text-[var(--niti-text-primary)] sm:text-[13px]"
          >
            {label}
          </p>
          {description ? (
            <p
              id={descId}
              className="mt-0.5 text-[11.5px] text-[var(--niti-text-secondary)]"
            >
              {description}
            </p>
          ) : null}
        </div>

        <div
          className={cn(
            "grid gap-2.5",
            columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1",
          )}
        >
          {children}
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-[11.5px] font-medium text-[var(--niti-alert-text)]"
          >
            {error}
          </p>
        ) : null}
      </div>
    </SelectableGroupContext.Provider>
  );
}

export interface SelectableCardProps {
  value: string;
  title: string;
  description?: string;
  badge?: string;
  icon?: ReactNode;
  className?: string;
}

export function SelectableCard({
  value,
  title,
  description,
  badge,
  icon,
  className,
}: SelectableCardProps) {
  const ctx = useContext(SelectableGroupContext);
  if (!ctx) {
    throw new Error("SelectableCard must be used inside SelectableCardGroup");
  }

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);
  const checked = ctx.isSelected(value);
  const inputType = ctx.mode === "single" ? "radio" : "checkbox";

  const handleCardClick = () => {
    inputRef.current?.focus();
    ctx.toggleValue(value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      ctx.toggleValue(value);
    }
  };

  return (
    <label
      onClick={(e) => {
        if (e.target !== inputRef.current) {
          e.preventDefault();
          handleCardClick();
        }
      }}
      data-selected={checked ? "true" : "false"}
      className={cn(
        "group/scard relative flex cursor-pointer items-start gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 select-none active:scale-[0.99]",
        checked
          ? "border-[var(--accent-viridian)] bg-[var(--accent-viridian-soft)] shadow-[inset_0_0_0_1px_var(--accent-viridian-border)]"
          : "border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] hover:border-[var(--niti-silver-border)] hover:bg-[var(--niti-surface-hover)]",
        className,
      )}
    >
      <input
        ref={inputRef}
        type={inputType}
        name={ctx.name}
        value={value}
        checked={checked}
        onChange={() => ctx.toggleValue(value)}
        onKeyDown={handleKeyDown}
        onFocus={(e) => {
          setFocusVisible(e.currentTarget.matches(":focus-visible"));
        }}
        onBlur={() => setFocusVisible(false)}
        className="sr-only"
      />

      {/* Astryx-style indicator receiving focus-visible ring */}
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border transition-colors duration-150",
          ctx.mode === "single" ? "rounded-full" : "rounded-[4px]",
          checked
            ? "border-[var(--accent-viridian)] bg-[var(--accent-viridian)] text-[#09120e]"
            : "border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)]",
          focusVisible &&
            "ring-2 ring-[var(--niti-focus-ring)] ring-offset-2 ring-offset-[var(--niti-surface)]",
        )}
      >
        {checked ? (
          ctx.mode === "single" ? (
            <span className="h-1.5 w-1.5 rounded-full bg-[#09120e]" />
          ) : (
            <Check size={11} strokeWidth={2.6} />
          )
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--niti-text-primary)]">
            {icon}
            <span>{title}</span>
          </span>
          {badge ? (
            <span className="font-mono-tabular rounded-full border border-[var(--niti-hairline)] bg-[var(--niti-canvas)]/70 px-2 py-0.5 text-[9.5px] tracking-[0.04em] uppercase text-[var(--niti-text-tertiary)]">
              {badge}
            </span>
          ) : null}
        </span>

        {description ? (
          <span className="mt-1 block text-[11px] leading-relaxed text-[var(--niti-text-secondary)]">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
