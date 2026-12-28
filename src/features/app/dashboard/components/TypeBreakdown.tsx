import type { TestcaseTypeBreakdown } from '../../../../types'

const order = ['positive', 'negative', 'boundary']
const names: Record<string, string> = {
    positive: 'Positive',
    negative: 'Negative',
    boundary: 'Boundary',
}

export function TypeBreakdown({ items }: { items: TestcaseTypeBreakdown[] }) {
    const rows = order.map((type) => ({
        type,
        count:
            items.find((item) => item.type.toLowerCase() === type)?.count ?? 0,
    }))
    const total = rows.reduce((sum, row) => sum + row.count, 0)

    if (total === 0) {
        return (
            <p className="mt-4 text-(--landing-muted)">
                Generate test cases to see how they split.
            </p>
        )
    }

    return (
        <div className="mt-6">
            <div aria-hidden="true" className="flex h-24 gap-1">
                {rows
                    .filter((row) => row.count > 0)
                    .map((row) => (
                        <span
                            key={row.type}
                            className="rounded-[4px]"
                            style={{
                                flexGrow: row.count,
                                background: `var(--type-${row.type})`,
                            }}
                        />
                    ))}
            </div>
            <dl className="mt-5 divide-y divide-(--landing-border)">
                {rows.map((row) => (
                    <div
                        key={row.type}
                        className="flex items-center justify-between py-2.5"
                    >
                        <dt>
                            <span
                                className={`mark mark-${row.type} font-medium`}
                            >
                                {names[row.type]}
                            </span>
                        </dt>
                        <dd className="text-(--landing-muted)">
                            <span className="font-semibold text-(--landing-text)">
                                {row.count}
                            </span>{' '}
                            ({Math.round((row.count / total) * 100)}%)
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    )
}
