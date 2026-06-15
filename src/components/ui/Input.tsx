import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'size'> & {
    label: string
    id: string
    icon?: ReactNode
    hint?: string
    error?: string
    rightSlot?: ReactNode
    labelRight?: ReactNode
}

export function Input({
    className,
    label,
    id,
    icon,
    hint,
    error,
    rightSlot,
    labelRight,
    required,
    ...props
}: InputProps) {
    const hintId = hint ? `${id}-hint` : undefined
    const errorId = error ? `${id}-error` : undefined
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-end justify-between gap-4">
                <label
                    htmlFor={id}
                    className="text-sm font-medium text-(--color-text)"
                >
                    {label}
                    {required ? (
                        <span className="text-(--color-muted)"> *</span>
                    ) : null}
                </label>
                {labelRight ? (
                    <div className="shrink-0">{labelRight}</div>
                ) : null}
            </div>

            <div
                className={cn(
                    'flex items-center gap-3 rounded-[10px] border bg-(--color-input) px-4 py-3 transition-colors',
                    error
                        ? 'border-red-400/70 focus-within:border-red-400/80 focus-within:ring-2 focus-within:ring-red-400/30 focus-within:ring-offset-1 focus-within:ring-offset-(--color-card)'
                        : 'border-[#3d4252] focus-within:border-(--color-primary)/60 focus-within:ring-2 focus-within:ring-(--color-primary)/20 focus-within:ring-offset-1 focus-within:ring-offset-(--color-card)',
                    className
                )}
            >
                {icon ? (
                    <span
                        className="shrink-0 text-(--color-muted)"
                        aria-hidden="true"
                    >
                        {icon}
                    </span>
                ) : null}

                <input
                    id={id}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy}
                    required={required}
                    className={cn(
                        'w-full bg-transparent text-sm text-(--color-text) placeholder:text-(--color-muted)',
                        'outline-none',
                        props.disabled && 'opacity-60'
                    )}
                    {...props}
                />

                {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
            </div>

            {hint ? (
                <p id={hintId} className="text-xs text-(--color-muted)">
                    {hint}
                </p>
            ) : null}

            {error ? (
                <p id={errorId} className="text-xs text-red-300">
                    {error}
                </p>
            ) : null}
        </div>
    )
}
