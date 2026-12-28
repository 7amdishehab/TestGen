import { useEffect, useState } from 'react'
import { LuFileDown, LuFileText } from 'react-icons/lu'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { Toast } from '../../../../components/ui/Toast'
import { activityLabel } from '../../../../constants/activity'
import { ROUTES } from '../../../../constants/routes'
import { authApi } from '../../../../lib/apiClient'
import type { DashboardSummary } from '../../../../types'
import { Button } from '../../../landing/components/Button'
import { AppCard } from '../../shared/components/AppCard'
import { EmptyState } from '../../shared/components/EmptyState'
import { PageHeader } from '../../shared/components/PageHeader'
import { TrendChart } from '../components/TrendChart'
import { TypeBreakdown } from '../components/TypeBreakdown'

function formatDate(value: string) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(date)
}

const cardTitle = 'text-base font-semibold text-(--landing-text)'

export function DashboardPage() {
    const [dashboard, setDashboard] = useState<DashboardSummary | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [exporting, setExporting] = useState<'pdf' | 'word' | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        let mounted = true

        async function loadDashboard() {
            try {
                const data = await authApi.getDashboard()
                if (mounted) setDashboard(data)
            } catch (err) {
                if (mounted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'The dashboard could not be loaded.'
                    )
                }
            } finally {
                if (mounted) setIsLoading(false)
            }
        }

        void loadDashboard()

        return () => {
            mounted = false
        }
    }, [])

    async function handleExport(format: 'pdf' | 'word') {
        setError(null)
        setExporting(format)
        try {
            await authApi.exportDashboard(format)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'The report could not be downloaded.'
            )
        } finally {
            setExporting(null)
        }
    }

    const projects = dashboard?.projectBreakdown ?? []
    const largestProject = Math.max(1, ...projects.map((p) => p.testcasesCount))
    const uncovered = (dashboard?.requirementBreakdown ?? []).filter(
        (item) => item.testcasesCount === 0
    )

    return (
        <div className="flex flex-col gap-6">
            <PageHeader
                title="Dashboard"
                right={
                    dashboard ? (
                        <div className="flex flex-wrap gap-2">
                            {(['pdf', 'word'] as const).map((format) => (
                                <Button
                                    key={format}
                                    variant="secondary"
                                    size="sm"
                                    leftIcon={<LuFileDown size={16} />}
                                    disabled={exporting !== null}
                                    onClick={() => void handleExport(format)}
                                >
                                    {exporting === format
                                        ? 'Preparing file…'
                                        : `Download ${format === 'pdf' ? 'PDF' : 'Word'}`}
                                </Button>
                            ))}
                        </div>
                    ) : null
                }
            />

            {error ? <Toast variant="error">{error}</Toast> : null}

            {isLoading ? (
                <div aria-label="Loading dashboard" className="grid gap-6">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-72 w-full" />
                </div>
            ) : null}

            {dashboard ? (
                <>
                    <AppCard className="grid gap-x-10 gap-y-6 sm:grid-cols-[auto_1fr] sm:items-end">
                        <div>
                            <p className="text-(--landing-muted)">Test cases</p>
                            <p className="mt-1 text-6xl leading-none font-bold tracking-tight">
                                {dashboard.testcasesCount}
                            </p>
                        </div>
                        <dl className="flex flex-wrap gap-x-10 gap-y-4 sm:justify-end">
                            {[
                                ['Projects', dashboard.projectsCount],
                                ['Requirements', dashboard.requirementsCount],
                                [
                                    'Successful runs',
                                    `${dashboard.successfulGenerations} of ${dashboard.generationAttempts}`,
                                ],
                                [
                                    'Cases exported',
                                    dashboard.exportedTestcasesCount,
                                ],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-sm text-(--landing-muted)">
                                        {label}
                                    </dt>
                                    <dd className="mt-0.5 text-xl font-semibold">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </AppCard>

                    <section className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                        <AppCard>
                            <h2 className={cardTitle}>
                                Test cases generated per day
                            </h2>
                            {dashboard.generationTrend.length > 0 ? (
                                <TrendChart data={dashboard.generationTrend} />
                            ) : (
                                <p className="mt-4 text-(--landing-muted)">
                                    Nothing generated yet.
                                </p>
                            )}
                        </AppCard>
                        <AppCard>
                            <h2 className={cardTitle}>By type</h2>
                            <TypeBreakdown
                                items={dashboard.testcaseTypeBreakdown}
                            />
                        </AppCard>
                    </section>

                    <section className="grid gap-6 lg:grid-cols-2">
                        <AppCard>
                            <h2 className={cardTitle}>By project</h2>
                            {projects.length === 0 ? (
                                <EmptyState
                                    className="mt-4"
                                    icon={<LuFileText size={18} />}
                                    title="No projects yet"
                                    description="Create one to start adding requirements."
                                    action={
                                        <Button
                                            as="link"
                                            to={ROUTES.projects}
                                            size="sm"
                                        >
                                            Create a project
                                        </Button>
                                    }
                                />
                            ) : (
                                <ul className="mt-4 flex flex-col gap-4">
                                    {projects.slice(0, 6).map((project) => (
                                        <li key={project.id}>
                                            <div className="flex justify-between gap-4">
                                                <span className="truncate font-medium">
                                                    {project.name}
                                                </span>
                                                <span className="font-semibold">
                                                    {project.testcasesCount}
                                                </span>
                                            </div>
                                            <div className="mt-1.5 h-2 rounded-full bg-(--landing-background)">
                                                <div
                                                    className="h-2 rounded-full bg-(--landing-primary)"
                                                    style={{
                                                        width: `${(project.testcasesCount / largestProject) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {uncovered.length > 0 ? (
                                <p className="mt-5 border-t border-(--landing-border) pt-4 text-(--landing-muted)">
                                    <span className="mark mark-boundary font-semibold">
                                        {uncovered.length} without test cases
                                    </span>{' '}
                                    {uncovered
                                        .slice(0, 3)
                                        .map((item) => item.name)
                                        .join(', ')}
                                </p>
                            ) : null}
                        </AppCard>

                        <AppCard>
                            <h2 className={cardTitle}>Recent activity</h2>
                            {dashboard.recentActivity.length === 0 ? (
                                <p className="mt-4 text-(--landing-muted)">
                                    New projects, requirements and generated
                                    cases will be listed here.
                                </p>
                            ) : (
                                <ul className="mt-2 divide-y divide-(--landing-border)">
                                    {dashboard.recentActivity
                                        .slice(0, 6)
                                        .map((activity, index) => (
                                            <li
                                                key={`${activity.type}-${activity.time}-${index}`}
                                                className="flex items-baseline justify-between gap-4 py-3"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">
                                                        {activity.name}
                                                    </p>
                                                    <p className="text-sm text-(--landing-muted)">
                                                        {activityLabel(
                                                            activity.type
                                                        )}
                                                    </p>
                                                </div>
                                                <time
                                                    dateTime={activity.time}
                                                    className="shrink-0 text-sm text-(--landing-muted)"
                                                >
                                                    {formatDate(activity.time)}
                                                </time>
                                            </li>
                                        ))}
                                </ul>
                            )}
                        </AppCard>
                    </section>
                </>
            ) : null}
        </div>
    )
}
