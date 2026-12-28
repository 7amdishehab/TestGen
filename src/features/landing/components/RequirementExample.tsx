import { useState } from 'react'
import { cn } from '../../../utils/cn'
import type { TestCaseType } from '../../../types'

type ExampleCase = {
    type: TestCaseType
    title: string
    expected: string
}

const typeLabels: Record<TestCaseType, string> = {
    positive: 'Positive',
    boundary: 'Boundary',
    negative: 'Negative',
}

/** One requirement and the cases it leads to, matched by highlight colour. */
const cases: ExampleCase[] = [
    {
        type: 'positive',
        title: 'Cancel three days before the visit',
        expected: 'The appointment is cancelled and the patient is told.',
    },
    {
        type: 'boundary',
        title: 'Cancel exactly 24 hours before',
        expected: 'Cancelling is still allowed.',
    },
    {
        type: 'boundary',
        title: 'Cancel 23 hours 59 minutes before',
        expected: 'Cancelling is refused, with the clinic’s phone number.',
    },
    {
        type: 'negative',
        title: 'Book the slot before it is released',
        expected: 'The slot does not appear as free to other patients.',
    },
]

export function RequirementExample() {
    const [active, setActive] = useState<TestCaseType | null>(null)

    const markClass = (type: TestCaseType) =>
        cn(
            'mark transition-opacity duration-150',
            `mark-${type}`,
            active && active !== type && 'opacity-40'
        )

    return (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-0">
            <figure className="rounded-lg border border-(--landing-secondary-border) bg-(--landing-card) p-6 sm:p-8 lg:sticky lg:top-24 lg:z-10 lg:-mr-10">
                <figcaption className="text-sm font-semibold text-(--landing-subtle)">
                    The requirement
                </figcaption>
                <blockquote className="mt-4 text-xl leading-[1.75] text-(--landing-text) sm:text-2xl sm:leading-[1.75]">
                    As a patient, I want to{' '}
                    <span className={markClass('positive')}>
                        cancel an appointment
                    </span>{' '}
                    <span className={markClass('boundary')}>
                        up to 24 hours before
                    </span>{' '}
                    it starts, so that{' '}
                    <span className={markClass('negative')}>
                        someone else can take the slot.
                    </span>
                </blockquote>
            </figure>

            <div className="rounded-lg border border-(--landing-border) bg-(--landing-background) p-4 sm:p-6 lg:mt-14 lg:pl-20">
                <h2 className="text-sm font-semibold text-(--landing-subtle)">
                    The test cases
                </h2>
                <ol className="mt-3 divide-y divide-(--landing-border)">
                    {cases.map((item) => (
                        <li
                            key={item.title}
                            className="flex flex-col gap-1.5 py-4 sm:flex-row sm:gap-5"
                            onMouseEnter={() => setActive(item.type)}
                            onMouseLeave={() => setActive(null)}
                        >
                            <span className="w-20 shrink-0">
                                <span
                                    className={cn(
                                        'mark text-sm font-semibold',
                                        `mark-${item.type}`
                                    )}
                                >
                                    {typeLabels[item.type]}
                                </span>
                            </span>
                            <div>
                                <h3 className="font-semibold text-(--landing-text)">
                                    {item.title}
                                </h3>
                                <p className="mt-0.5 text-(--landing-muted)">
                                    {item.expected}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    )
}
