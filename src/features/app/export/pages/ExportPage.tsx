import { AppCard } from '../../shared/components/AppCard'
import { AppBadge } from '../../shared/components/AppBadge'
import { DataTable } from '../../shared/components/DataTable'
import { IconButton } from '../../shared/components/IconButton'
import { PageHeader } from '../../shared/components/PageHeader'
import { Button } from '../../../landing/components/Button'
import { LuBookOpen, LuFileDown, LuRotateCcw } from 'react-icons/lu'
import { FiFileText } from 'react-icons/fi'
import { RiFileExcel2Line } from 'react-icons/ri'
import { useEffect, useState } from 'react'
import { projectsApi } from '../../../../lib/apiClient'
import type { Project } from '../../../../types'

type RecentActivityRow = {
    id: string
    format: 'Excel' | 'PDF'
    context: string
    createdBy: string
    date: string
    status: 'Completed' | 'Failed'
    action: 'Download Again' | 'Retry'
}

const activity: RecentActivityRow[] = [
    {
        id: '1',
        format: 'Excel',
        context: 'Project: Ecommerce API',
        createdBy: 'Current user',
        date: 'Jun 01, 2026, 10:42 AM',
        status: 'Completed',
        action: 'Download Again',
    },
    {
        id: '2',
        format: 'PDF',
        context: 'Requirement: User login',
        createdBy: 'Current user',
        date: 'Jun 01, 2026, 04:15 PM',
        status: 'Completed',
        action: 'Download Again',
    },
]

function FormatIcon({ format }: { format: RecentActivityRow['format'] }) {
    if (format === 'Excel') {
        return (
            <RiFileExcel2Line
                size={16}
                className="text-emerald-400"
                aria-hidden="true"
            />
        )
    }
    if (format === 'PDF') {
        return (
            <FiFileText size={16} className="text-red-400" aria-hidden="true" />
        )
    }
    return null
}

export function ExportPage() {
    const [projects, setProjects] = useState<Project[]>([])
    const [selectedProjectId, setSelectedProjectId] = useState('')
    const [scope, setScope] = useState<'project' | 'requirement'>('project')

    useEffect(() => {
        let mounted = true

        async function loadProjects() {
            try {
                const data = await projectsApi.fetchAll()
                if (mounted) setProjects(data)
            } catch {
                if (mounted) setProjects([])
            }
        }

        void loadProjects()

        return () => {
            mounted = false
        }
    }, [])

    const canExport = selectedProjectId.length > 0

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Export Center"
                subtitle="Generate downloadable files from project requirements and saved test cases"
                right={
                    <>
                        <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<LuBookOpen size={16} />}
                        >
                            Documentation
                        </Button>
                        <IconButton
                            icon={<LuFileDown size={16} />}
                            aria-label="Download latest export"
                            title="Select a project and create an export first"
                            disabled
                        />
                    </>
                }
            />

            <section className="flex flex-col gap-4">
                <h2 className="text-sm font-semibold text-(--landing-text)">
                    Export Data
                </h2>

                <AppCard className="p-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <label className="flex flex-col gap-2">
                            <span className="text-[11px] text-(--landing-subtle)">
                                Project
                            </span>
                            <select
                                value={selectedProjectId}
                                onChange={(event) =>
                                    setSelectedProjectId(event.target.value)
                                }
                                className="rounded-[12px] border border-(--landing-border) bg-(--landing-card) px-3 py-3 text-xs text-(--landing-text) focus-visible:ring-2 focus-visible:ring-(--landing-primary) focus-visible:outline-none"
                            >
                                <option value="">Select project</option>
                                {projects.map((project) => (
                                    <option key={project.id} value={project.id}>
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-[11px] text-(--landing-subtle)">
                                Scope
                            </span>
                            <select
                                value={scope}
                                onChange={(event) =>
                                    setScope(
                                        event.target.value as
                                            | 'project'
                                            | 'requirement'
                                    )
                                }
                                className="rounded-[12px] border border-(--landing-border) bg-(--landing-card) px-3 py-3 text-xs text-(--landing-text) focus-visible:ring-2 focus-visible:ring-(--landing-primary) focus-visible:outline-none"
                            >
                                <option value="project">Entire Project</option>
                                <option value="requirement" disabled>
                                    Selected Requirement
                                </option>
                            </select>
                        </label>
                    </div>
                    <p className="mt-3 text-xs text-(--landing-subtle)">
                        Export actions will use the selected project and scope.
                    </p>
                </AppCard>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <AppCard className="flex flex-col justify-between gap-6">
                        <div>
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[12px] bg-emerald-500/10 text-emerald-400">
                                <RiFileExcel2Line
                                    size={18}
                                    aria-hidden="true"
                                />
                            </div>
                            <h3 className="text-sm font-semibold text-(--landing-text)">
                                Export to Excel
                            </h3>
                            <p className="mt-2 text-xs text-(--landing-muted)">
                                Download saved test cases for the selected
                                project, including steps, expected results, and
                                requirement metadata.
                            </p>
                        </div>
                        <div className="flex justify-end">
                            <Button
                                variant="secondary"
                                size="sm"
                                className="text-emerald-300"
                                disabled={!canExport}
                            >
                                Generate XLSX
                            </Button>
                        </div>
                    </AppCard>

                    <AppCard className="flex flex-col justify-between gap-6">
                        <div>
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[12px] bg-red-500/10 text-red-400">
                                <FiFileText size={18} aria-hidden="true" />
                            </div>
                            <h3 className="text-sm font-semibold text-(--landing-text)">
                                Export to PDF
                            </h3>
                            <p className="mt-2 text-xs text-(--landing-muted)">
                                Generate a project report with requirement
                                counts, generated test cases, and type
                                distribution.
                            </p>
                        </div>
                        <div className="flex justify-end">
                            <Button
                                variant="secondary"
                                size="sm"
                                className="text-red-300"
                                disabled={!canExport}
                            >
                                Generate PDF
                            </Button>
                        </div>
                    </AppCard>
                </div>
            </section>

            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-(--landing-text)">
                        Recent Activity
                    </h2>
                    <button
                        type="button"
                        className="text-xs text-(--landing-subtle) hover:text-(--landing-text)"
                    >
                        Clear History
                    </button>
                </div>

                <DataTable
                    columns={[
                        {
                            key: 'format',
                            header: 'Format / Scope',
                            cell: (row) => (
                                <div className="flex items-center gap-3 text-(--landing-text)">
                                    <FormatIcon format={row.format} />
                                    <span className="text-sm">
                                        {row.format} / {row.context}
                                    </span>
                                </div>
                            ),
                        },
                        {
                            key: 'createdBy',
                            header: 'Created By',
                            cell: (row) => row.createdBy,
                        },
                        {
                            key: 'date',
                            header: 'Created At',
                            cell: (row) => row.date,
                        },
                        {
                            key: 'status',
                            header: 'Status',
                            cell: (row) => (
                                <AppBadge
                                    variant={
                                        row.status === 'Completed'
                                            ? 'success'
                                            : 'danger'
                                    }
                                >
                                    {row.status}
                                </AppBadge>
                            ),
                        },
                        {
                            key: 'action',
                            header: 'Action',
                            className: 'text-right',
                            cell: (row) => (
                                <div className="flex items-center justify-end gap-3">
                                    {row.action === 'Retry' ? (
                                        <IconButton
                                            icon={<LuRotateCcw size={16} />}
                                            aria-label="Retry"
                                        />
                                    ) : null}
                                    <button
                                        type="button"
                                        className="text-xs font-semibold text-(--landing-primary) hover:underline"
                                    >
                                        {row.action}
                                    </button>
                                </div>
                            ),
                        },
                    ]}
                    rows={activity}
                    rowKey={(row) => row.id}
                />
            </section>
        </div>
    )
}
