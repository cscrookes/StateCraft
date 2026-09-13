"use client"

import type { Option } from "@/lib/simulation"
import { cn } from "@/lib/utils"

interface SegmentedControlProps<T extends string> {
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  const active = options.find((o) => o.id === value)
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="font-mono text-xs uppercase tracking-wide text-primary">{active?.label}</span>
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-2 gap-1.5 rounded-md border border-border bg-background/40 p-1.5 sm:grid-cols-4"
      >
        {options.map((option) => {
          const isActive = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(option.id)}
              className={cn(
                "rounded px-2 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {active ? <p className="text-xs text-muted-foreground">{active.description}</p> : null}
    </div>
  )
}
