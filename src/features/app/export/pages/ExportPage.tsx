import { AppCard } from '../../shared/components/AppCard'
import { PageHeader } from '../../shared/components/PageHeader'
import { Button } from '../../../landing/components/Button'
import { LuBookOpen, LuChevronDown } from 'react-icons/lu'
import { FiFileText } from 'react-icons/fi'
import { RiFileExcel2Line } from 'react-icons/ri'
import { useEffect, useState } from 'react'
import {
    projectsApi,
    requirementsApi,
    testCasesApi,
} from '../../../../lib/apiClient'
import { Toast } from '../../../../components/ui/Toast'
import type { ExportFormat, Project, Requirement } from '../../../../types'
import { ROUTES } from '../../../../constants/routes'

export function ExportPage() {
    const [projects, setProjects] = useState<Project[]>([])
    const [requirements, setRequirements] = useState<Requirement[]>([])
    const [selectedProjectId, setSelectedProjectId] = useState('')
    const [selectedRequirementId, setSelectedRequirementId] = useState('')
    const [scope, setScope] = useState<'project' | 'requirement'>('project')
    const [toast, setToast] = useState<{
        variant: 'success' | 'error'
        message: string
    } | null>(null)
    const [isExporting, setIsExporting] = useState<ExportFormat | null>(null)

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

    useEffect(() => {
        let mounted = true

        async function loadRequirements() {
            if (!selectedProjectId) {
                setRequirements([])
                setSelectedRequirementId('')
                return
            }

            try {
                const data = await requirementsApi.fetchAll(
                    Number(selectedProjectId)
                )
                if (mounted) {
                    setRequirements(data)
                    setSelectedRequirementId('')
                }
            } catch {
                if (mounted) setRequirements([])
            }
        }

        void loadRequirements()

        return () => {
            mounted = false
        }
    }, [selectedProjectId])

    const canExport =
        scope === 'project'
            ? selectedProjectId.length > 0
            : selectedRequirementId.length > 0
    const exportHint = !selectedProjectId
        ? 'Select a project first to enable export actions.'
        : scope === 'requirement' && !selectedRequirementId
          ? 'Choose a requirement to export only its saved test cases.'
          : 'The selected scope will be exported as PDF, Excel, or Word.'

    async function handleExport(format: ExportFormat) {
        if (!canExport) return

        setIsExporting(format)
        setToast(null)
        try {
            if (scope === 'project') {
                await testCasesApi.exportProject(
                    Number(selectedProjectId),
                    format
                )
            } else {
                await testCasesApi.exportRequirement(
                    Number(selectedRequirementId),
                    format
                )
            }

            setToast({
                variant: 'success',
                message: 'Export generated successfully',
            })
        } catch (err) {
            setToast({
                variant: 'error',
                message:
                    err instanceof Error
                        ? err.message
                        : 'Unable to generate export',
            })
        } finally {
            setIsExporting(null)
        }
    }

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Export Center"
                subtitle="Generate downloadable files from project requirements and saved test cases"
                right={
                    <Button
                        as="link"
                        to={ROUTES.howItWorks}
                        variant="secondary"
                        size="sm"
                        leftIcon={<LuBookOpen size={16} />}
                    >
                        Documentation
                    </Button>
                }
            />

            {toast ? (
                <Toast variant={toast.variant}>{toast.message}</Toast>
            ) : null}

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
                            <div className="relative">
                                <select
                                    value={selectedProjectId}
                                    onChange={(event) =>
                                        setSelectedProjectId(event.target.value)
                                    }
                                    className="w-full appearance-none rounded-xl border border-[#2d3547] bg-(--landing-card) px-3 py-3 pr-10 text-xs text-(--landing-text) transition-colors focus-visible:border-(--landing-primary)/50 focus-visible:ring-2 focus-visible:ring-(--landing-primary)/30 focus-visible:outline-none"
                                >
                                    <option value="">Select project</option>
                                    {projects.map((project) => (
                                        <option
                                            key={project.id}
                                            value={project.id}
                                        >
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                                <LuChevronDown
                                    size={14}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-(--landing-subtle)"
                                />
                            </div>
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-[11px] text-(--landing-subtle)">
                                Scope
                            </span>
                            <div className="relative">
                                <select
                                    value={scope}
                                    onChange={(event) =>
                                        setScope(
                                            event.target.value as
                                                | 'project'
                                                | 'requirement'
                                        )
                                    }
                                    className="w-full appearance-none rounded-xl border border-[#2d3547] bg-(--landing-card) px-3 py-3 pr-10 text-xs text-(--landing-text) transition-colors focus-visible:border-(--landing-primary)/50 focus-visible:ring-2 focus-visible:ring-(--landing-primary)/30 focus-visible:outline-none"
                                >
                                    <option value="project">
                                        Entire Project
                                    </option>
                                    <option value="requirement">
                                        Selected Requirement
                                    </option>
                                </select>
                                <LuChevronDown
                                    size={14}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-(--landing-subtle)"
                                />
                            </div>
                        </label>
                        {scope === 'requirement' ? (
                            <label className="flex flex-col gap-2 md:col-span-2">
                                <span className="text-[11px] text-(--landing-subtle)">
                                    Requirement
                                </span>
                                <div className="relative">
                                    <select
                                        value={selectedRequirementId}
                                        onChange={(event) =>
                                            setSelectedRequirementId(
                                                event.target.value
                                            )
                                        }
                                        className="w-full appearance-none rounded-xl border border-[#2d3547] bg-(--landing-card) px-3 py-3 pr-10 text-xs text-(--landing-text) transition-colors focus-visible:border-(--landing-primary)/50 focus-visible:ring-2 focus-visible:ring-(--landing-primary)/30 focus-visible:outline-none"
                                    >
                                        <option value="">
                                            Select requirement
                                        </option>
                                        {requirements.map((requirement) => (
                                            <option
                                                key={requirement.id}
                                                value={requirement.id}
                                            >
                                                {requirement.title}
                                            </option>
                                        ))}
                                    </select>
                                    <LuChevronDown
                                        size={14}
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-(--landing-subtle)"
                                    />
                                </div>
                            </label>
                        ) : null}
                    </div>
                    <p className="mt-3 text-xs text-(--landing-subtle)">
                        {exportHint}
                    </p>
                </AppCard>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <AppCard className="flex flex-col justify-between gap-6">
                        <div>
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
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
                                disabled={!canExport || isExporting !== null}
                                onClick={() => void handleExport('excel')}
                            >
                                {isExporting === 'excel'
                                    ? 'Generating...'
                                    : 'Generate XLSX'}
                            </Button>
                        </div>
                    </AppCard>

                    <AppCard className="flex flex-col justify-between gap-6">
                        <div>
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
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
                        <div className="flex justify-end gap-3">
                            <Button
                                variant="secondary"
                                size="sm"
                                className="text-sky-300"
                                disabled={!canExport || isExporting !== null}
                                onClick={() => void handleExport('word')}
                            >
                                {isExporting === 'word'
                                    ? 'Generating...'
                                    : 'Generate Word'}
                            </Button>
                            <Button
                                variant="secondary"
                                size="sm"
                                className="text-red-300"
                                disabled={!canExport || isExporting !== null}
                                onClick={() => void handleExport('pdf')}
                            >
                                {isExporting === 'pdf'
                                    ? 'Generating...'
                                    : 'Generate PDF'}
                            </Button>
                        </div>
                    </AppCard>
                </div>
            </section>
        </div>
    )
}
