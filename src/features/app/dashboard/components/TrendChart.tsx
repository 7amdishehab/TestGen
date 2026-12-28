import type { GenerationTrendItem } from '../../../../types'

function shortDate(value: string) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
    }).format(date)
}

export function TrendChart({ data }: { data: GenerationTrendItem[] }) {
    const max = Math.max(1, ...data.map((item) => item.generatedTestcases))
    const labelEvery = Math.ceil(data.length / 7)

    return (
        <div className="mt-6">
            <ol
                className="flex h-52 items-end gap-1 border-b border-(--landing-secondary-border) sm:gap-2"
                aria-label="Test cases generated per day"
            >
                {data.map((item) => (
                    <li
                        key={item.date}
                        tabIndex={0}
                        aria-label={`${shortDate(item.date)}: ${item.generatedTestcases}`}
                        className="group relative flex h-full flex-1 items-end focus-visible:outline-2 focus-visible:outline-(--landing-primary)"
                    >
                        <span
                            className="w-full rounded-t-[4px] bg-(--landing-primary) group-hover:bg-(--landing-text)"
                            style={{
                                height: `${(item.generatedTestcases / max) * 86}%`,
                            }}
                        />
                        <span
                            aria-hidden="true"
                            className="absolute inset-x-0 text-center text-sm font-semibold opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                            style={{
                                bottom: `calc(${(item.generatedTestcases / max) * 86}% + 2px)`,
                            }}
                        >
                            {item.generatedTestcases}
                        </span>
                    </li>
                ))}
            </ol>
            <div aria-hidden="true" className="mt-2 flex gap-1 sm:gap-2">
                {data.map((item, index) => (
                    <span
                        key={item.date}
                        className="flex-1 overflow-visible text-xs whitespace-nowrap text-(--landing-muted)"
                    >
                        {index % labelEvery === 0 ? shortDate(item.date) : ''}
                    </span>
                ))}
            </div>
        </div>
    )
}
