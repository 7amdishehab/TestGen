import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { InlineField } from '../components/InlineField'
import { PromptTextarea } from '../components/PromptTextarea'
import { ROUTES } from '../../../constants/routes'
import { LuClipboardList, LuPencil, LuTrash2, LuX } from 'react-icons/lu'
import { PageHeader } from '../../app/shared/components/PageHeader'
import { AppCard } from '../../app/shared/components/AppCard'
import { IconButton } from '../../app/shared/components/IconButton'
import { Toast } from '../../../components/ui/Toast'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { AppSelect } from '../../../components/ui/AppSelect'
import {
    projectsApi,
    requirementsApi,
    testCasesApi,
} from '../../../lib/apiClient'
import { Skeleton } from '../../../components/ui/Skeleton'
import type { Project, Requirement, SavedTestCase } from '../../../types'
import { EmptyState } from '../../app/shared/components/EmptyState'

type RequirementForm = {
    title: string
    userStory: string
}

type RequirementFormTouched = {
    title: boolean
    userStory: boolean
}

const emptyForm: RequirementForm = {
    title: '',
    userStory: '',
}

const emptyTouched: RequirementFormTouched = {
    title: false,
    userStory: false,
}

function getErrorMessage(err: unknown) {
    return err instanceof Error ? err.message : 'Something went wrong'
}

const caseTypeLabels: Record<SavedTestCase['type'], string> = {
    positive: 'Positive',
    negative: 'Negative',
    boundary: 'Boundary',
}

export function UploadRequirementsPage() {
    const [searchParams] = useSearchParams()
    const projectId = Number(searchParams.get('projectId')) || 0
    // A fresh page per project: no form or list carries over on a switch.
    return <ProjectRequirements key={projectId} projectId={projectId} />
}

function ProjectRequirements({ projectId }: { projectId: number }) {
    const navigate = useNavigate()
    const [project, setProject] = useState<Project | null>(null)
    const [projectsList, setProjectsList] = useState<Project[] | null>(null)
    const [selectedProjectForOpen, setSelectedProjectForOpen] = useState<
        number | null
    >(null)
    const [requirements, setRequirements] = useState<Requirement[]>([])
    const [selectedRequirementId, setSelectedRequirementId] = useState<
        number | null
    >(null)
    const [testCases, setTestCases] = useState<SavedTestCase[]>([])
    const [form, setForm] = useState<RequirementForm>(emptyForm)
    const [editingRequirement, setEditingRequirement] =
        useState<Requirement | null>(null)
    const [isLoading, setIsLoading] = useState(projectId > 0)
    const [isSaving, setIsSaving] = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [toast, setToast] = useState<{
        variant: 'success' | 'error'
        message: string
    } | null>(null)
    const [confirmDeleteReq, setConfirmDeleteReq] =
        useState<Requirement | null>(null)
    const [confirmClearCases, setConfirmClearCases] = useState(false)
    const [confirmDeleteTestCase, setConfirmDeleteTestCase] =
        useState<SavedTestCase | null>(null)
    const [hasSubmitted, setHasSubmitted] = useState(false)
    const [touchedFields, setTouchedFields] =
        useState<RequirementFormTouched>(emptyTouched)

    const showToast = (variant: 'success' | 'error', message: string) => {
        setToast({ variant, message })
        window.setTimeout(() => setToast(null), 4500)
    }

    const selectedRequirement = requirements.find(
        (requirement) => requirement.id === selectedRequirementId
    )

    const titleError = useMemo(() => {
        if (!projectId) return null
        if (!form.title.trim()) return 'Requirement title is required'
        if (form.title.trim().length < 5)
            return 'Requirement title must be at least 5 characters'
        if (form.title.trim().length > 100)
            return 'Requirement title cannot exceed 100 characters'
        return null
    }, [form.title, projectId])

    const userStoryError = useMemo(() => {
        if (!projectId) return null
        if (!form.userStory.trim()) return 'User story is required'
        if (form.userStory.trim().length < 30)
            return 'User story must be at least 30 characters'
        if (form.userStory.trim().length > 500)
            return 'User story cannot exceed 500 characters'
        return null
    }, [form.userStory, projectId])

    const showTitleError = hasSubmitted || touchedFields.title
    const showUserStoryError = hasSubmitted || touchedFields.userStory

    useEffect(() => {
        if (!projectId) return
        let current = true

        async function loadProject() {
            try {
                const [projectData, requirementsData] = await Promise.all([
                    projectsApi.fetchOne(projectId),
                    requirementsApi.fetchAll(projectId),
                ])
                if (!current) return
                setProject(projectData)
                setRequirements(requirementsData)
                setSelectedRequirementId(requirementsData[0]?.id ?? null)
            } catch (err) {
                if (current) setError(getErrorMessage(err))
            } finally {
                if (current) setIsLoading(false)
            }
        }

        void loadProject()

        return () => {
            current = false
        }
    }, [projectId])

    useEffect(() => {
        // Load available projects for the quick selector and header switcher
        async function loadProjectsList() {
            try {
                const list = await projectsApi.fetchAll()
                setProjectsList(list)
                if (!projectId) {
                    setSelectedProjectForOpen(list[0]?.id ?? null)
                }
            } catch {
                // ignore here; user can go to Projects page instead
            }
        }

        void loadProjectsList()
    }, [projectId])

    useEffect(() => {
        let current = true

        async function loadTestCases() {
            if (!selectedRequirementId) {
                setTestCases([])
                return
            }
            try {
                const data = await requirementsApi.fetchTestCases(
                    selectedRequirementId
                )
                if (current) setTestCases(data)
            } catch (err) {
                if (current) {
                    setTestCases([])
                    setToast({
                        variant: 'error',
                        message: getErrorMessage(err),
                    })
                }
            }
        }

        void loadTestCases()

        return () => {
            current = false
        }
    }, [selectedRequirementId])

    const formError = useMemo(() => {
        if (!projectId) return 'Open this page from a project first'
        return titleError ?? userStoryError
    }, [projectId, titleError, userStoryError])

    /** Selects the given requirement, or the one missing from a known set. */
    async function refreshRequirements(next: number | Set<number>) {
        const data = await requirementsApi.fetchAll(projectId)
        setRequirements(data)
        const requirementId =
            typeof next === 'number'
                ? next
                : (data.find((item) => !next.has(item.id))?.id ??
                  data[0]?.id ??
                  null)
        setSelectedRequirementId(requirementId)
    }

    async function handleSaveRequirement(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setHasSubmitted(true)
        if (formError) {
            setError(formError)
            return
        }

        setIsSaving(true)
        setError(null)
        try {
            const payload = {
                title: form.title.trim(),
                userStory: form.userStory.trim(),
                projectId,
            }
            if (editingRequirement) {
                await requirementsApi.update(editingRequirement.id, payload)
                await refreshRequirements(editingRequirement.id)
                showToast('success', 'Requirement updated')
            } else {
                const known = new Set(requirements.map((item) => item.id))
                await requirementsApi.create(payload)
                await refreshRequirements(known)
                showToast('success', 'Requirement created')
            }
            setForm(emptyForm)
            setEditingRequirement(null)
            setHasSubmitted(false)
            setTouchedFields(emptyTouched)
        } catch (err) {
            const message = getErrorMessage(err)
            setError(message)
            showToast('error', message)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteRequirement() {
        if (!confirmDeleteReq) return
        const requirement = confirmDeleteReq
        setConfirmDeleteReq(null)

        setError(null)
        try {
            await requirementsApi.delete(requirement.id)
            const nextRequirements = requirements.filter(
                (item) => item.id !== requirement.id
            )
            setRequirements(nextRequirements)
            const nextSelected = nextRequirements[0]?.id ?? null
            setSelectedRequirementId(nextSelected)
            setTestCases([])
            showToast('success', 'Requirement deleted')
        } catch (err) {
            const message = getErrorMessage(err)
            setError(message)
            showToast('error', message)
        }
    }

    function handleEditRequirement(requirement: Requirement) {
        setEditingRequirement(requirement)
        setForm({
            title: requirement.title,
            userStory: requirement.userStory,
        })
        setTouchedFields(emptyTouched)
        setHasSubmitted(false)
        setError(null)
    }

    async function handleGenerate() {
        if (!selectedRequirementId) {
            setError('Select or create a requirement first')
            return
        }

        setIsGenerating(true)
        setError(null)
        try {
            const data = await requirementsApi.generateTestCases(
                selectedRequirementId
            )
            setTestCases(data.testCases)
            showToast('success', 'Test cases generated')
        } catch (err) {
            const message = getErrorMessage(err)
            const displayMessage = message.includes('429')
                ? 'Rate limit reached. Please wait a moment before generating again.'
                : message
            setError(displayMessage)
            showToast('error', displayMessage)
        } finally {
            setIsGenerating(false)
        }
    }

    async function handleClearTestCases() {
        if (!selectedRequirementId) return

        setError(null)
        setConfirmClearCases(false)
        try {
            await requirementsApi.deleteTestCases(selectedRequirementId)
            setTestCases([])
            showToast('success', 'Test cases cleared')
        } catch (err) {
            const message = getErrorMessage(err)
            setError(message)
            showToast('error', message)
        }
    }

    async function handleDeleteTestCase() {
        if (!confirmDeleteTestCase) return
        const testCase = confirmDeleteTestCase
        setConfirmDeleteTestCase(null)

        setError(null)
        try {
            await testCasesApi.delete(testCase.id)
            setTestCases((current) =>
                current.filter((tc) => tc.id !== testCase.id)
            )
            showToast('success', 'Test case deleted')
        } catch (err) {
            const message = getErrorMessage(err)
            setError(message)
            showToast('error', message)
        }
    }

    if (!projectId) {
        return (
            <div className="flex flex-col gap-8">
                <PageHeader
                    title="Requirements"
                    subtitle="Requirements live inside a project. Choose one to continue."
                />

                <AppCard>
                    <div className="flex flex-col gap-4">
                        <EmptyState
                            icon={
                                <LuClipboardList size={18} aria-hidden="true" />
                            }
                            title="No project selected"
                            description="Select a project below or open the Projects page to choose one."
                            action={
                                <Button
                                    as="link"
                                    to={ROUTES.projects}
                                    size="sm"
                                >
                                    Go to Projects
                                </Button>
                            }
                        />

                        {projectsList && projectsList.length > 0 ? (
                            <div className="mt-2 flex flex-col gap-2">
                                <AppSelect
                                    label="Quick open"
                                    id="quick-open-project"
                                    value={selectedProjectForOpen ?? ''}
                                    onChange={(e) =>
                                        setSelectedProjectForOpen(
                                            Number(e.target.value)
                                        )
                                    }
                                    options={projectsList.map((p) => ({
                                        value: p.id,
                                        label: p.name,
                                    }))}
                                />
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        if (!selectedProjectForOpen) return
                                        navigate(
                                            `${ROUTES.uploadRequirements}?projectId=${selectedProjectForOpen}`
                                        )
                                    }}
                                    className="self-end"
                                >
                                    Open
                                </Button>
                            </div>
                        ) : null}
                    </div>
                </AppCard>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title={project ? project.name : 'Requirements'}
                subtitle={
                    project
                        ? project.description ||
                          'Write requirements and generate their test cases.'
                        : 'Write requirements and generate their test cases.'
                }
                right={
                    projectsList && projectsList.length > 1 ? (
                        <AppSelect
                            id="switch-project"
                            value={String(projectId)}
                            onChange={(e) => {
                                const id = Number(e.target.value)
                                if (id)
                                    navigate(
                                        `${ROUTES.uploadRequirements}?projectId=${id}`
                                    )
                            }}
                            options={projectsList.map((p) => ({
                                value: p.id,
                                label: p.name,
                            }))}
                        />
                    ) : null
                }
            />

            {toast ? (
                <Toast variant={toast.variant}>{toast.message}</Toast>
            ) : null}

            <ConfirmDialog
                open={confirmDeleteReq !== null}
                title={`Delete "${confirmDeleteReq?.title ?? ''}"?`}
                description="This requirement and all its generated test cases will be permanently deleted."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={() => void handleDeleteRequirement()}
                onCancel={() => setConfirmDeleteReq(null)}
            />

            <ConfirmDialog
                open={confirmClearCases}
                title="Clear all test cases?"
                description="All generated test cases for this requirement will be permanently deleted. You can regenerate them at any time."
                confirmLabel="Clear Cases"
                cancelLabel="Keep Them"
                onConfirm={() => void handleClearTestCases()}
                onCancel={() => setConfirmClearCases(false)}
            />

            <ConfirmDialog
                open={confirmDeleteTestCase !== null}
                title={`Delete test case "${confirmDeleteTestCase?.title ?? ''}"?`}
                description="This test case will be permanently deleted and cannot be recovered."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={() => void handleDeleteTestCase()}
                onCancel={() => setConfirmDeleteTestCase(null)}
            />

            <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="flex flex-col gap-6">
                    <AppCard>
                        <div className="flex flex-col gap-4">
                            <h2 className="flex min-h-11 items-center text-base font-semibold text-(--landing-text)">
                                Requirements
                            </h2>
                            {isLoading ? (
                                <div className="grid grid-cols-1 gap-3">
                                    <div className="rounded-xl border border-(--landing-border) p-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="w-2/3">
                                                <Skeleton className="h-4 w-3/4" />
                                                <div className="mt-2">
                                                    <Skeleton className="h-3 w-1/2" />
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Skeleton className="h-8 w-8 rounded-md" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-(--landing-border) p-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="w-2/3">
                                                <Skeleton className="h-4 w-3/4" />
                                                <div className="mt-2">
                                                    <Skeleton className="h-3 w-1/2" />
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Skeleton className="h-8 w-8 rounded-md" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : requirements.length === 0 ? (
                                <EmptyState
                                    icon={
                                        <LuClipboardList
                                            size={18}
                                            aria-hidden="true"
                                        />
                                    }
                                    title="No requirements yet"
                                    description="Add a requirement to start generating test cases for this project."
                                />
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {requirements.map((requirement) => (
                                        <div
                                            key={requirement.id}
                                            className={`rounded-xl border p-4 transition-colors ${
                                                selectedRequirementId ===
                                                requirement.id
                                                    ? 'border-(--landing-primary)/50 bg-(--landing-primary)/5'
                                                    : 'border-(--landing-border) bg-(--landing-background)/20'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <button
                                                    type="button"
                                                    className="min-w-0 text-left"
                                                    aria-pressed={
                                                        selectedRequirementId ===
                                                        requirement.id
                                                    }
                                                    onClick={() =>
                                                        setSelectedRequirementId(
                                                            requirement.id
                                                        )
                                                    }
                                                >
                                                    <h3 className="text-sm font-semibold text-(--landing-text)">
                                                        {requirement.title}
                                                    </h3>
                                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-(--landing-muted)">
                                                        {requirement.userStory}
                                                    </p>
                                                </button>
                                                <div className="flex shrink-0 gap-2">
                                                    <IconButton
                                                        icon={
                                                            <LuPencil
                                                                size={15}
                                                            />
                                                        }
                                                        aria-label="Edit requirement"
                                                        onClick={() =>
                                                            handleEditRequirement(
                                                                requirement
                                                            )
                                                        }
                                                    />
                                                    <IconButton
                                                        icon={
                                                            <LuTrash2
                                                                size={15}
                                                            />
                                                        }
                                                        aria-label="Delete requirement"
                                                        onClick={() =>
                                                            setConfirmDeleteReq(
                                                                requirement
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </AppCard>
                    <AppCard>
                        <form
                            className="flex flex-col gap-5"
                            onSubmit={handleSaveRequirement}
                        >
                            <h2 className="text-base font-semibold">
                                {editingRequirement
                                    ? 'Edit requirement'
                                    : 'Add a requirement'}
                            </h2>
                            <InlineField
                                label="Title"
                                placeholder="Cancel an appointment"
                                value={form.title}
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        title: event.target.value,
                                    }))
                                }
                                onBlur={() =>
                                    setTouchedFields((current) => ({
                                        ...current,
                                        title: true,
                                    }))
                                }
                                error={
                                    showTitleError
                                        ? (titleError ?? undefined)
                                        : undefined
                                }
                            />

                            <PromptTextarea
                                label="User story"
                                hint="30 to 500 characters"
                                value={form.userStory}
                                onChange={(value) =>
                                    setForm((current) => ({
                                        ...current,
                                        userStory: value,
                                    }))
                                }
                                onBlur={() =>
                                    setTouchedFields((current) => ({
                                        ...current,
                                        userStory: true,
                                    }))
                                }
                                placeholder="As a patient, I want to cancel an appointment up to 24 hours before it starts, so that someone else can take the slot."
                                helperText="Exact limits and conditions lead to better boundary cases."
                                error={
                                    showUserStoryError
                                        ? (userStoryError ?? undefined)
                                        : undefined
                                }
                            />

                            {error ? (
                                <p className="text-xs text-(--fail)">{error}</p>
                            ) : null}

                            <div className="flex flex-col gap-4 border-t border-(--landing-border) pt-5 sm:flex-row sm:items-center sm:justify-end">
                                <div className="flex flex-col gap-3 sm:flex-row">
                                    {editingRequirement ? (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="md"
                                            onClick={() => {
                                                setEditingRequirement(null)
                                                setForm(emptyForm)
                                                setHasSubmitted(false)
                                                setTouchedFields(emptyTouched)
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    ) : null}
                                    <Button
                                        type="submit"
                                        variant="secondary"
                                        size="md"
                                        disabled={isSaving || !projectId}
                                    >
                                        {isSaving
                                            ? 'Saving…'
                                            : editingRequirement
                                              ? 'Save changes'
                                              : 'Add requirement'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </AppCard>
                </div>
                <AppCard>
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="text-base font-semibold whitespace-nowrap text-(--landing-text)">
                                Test cases
                            </h2>
                            <div className="flex flex-wrap items-center justify-end gap-3">
                                {testCases.length > 0 ? (
                                    <button
                                        type="button"
                                        className="inline-flex min-h-11 items-center gap-1 text-sm text-(--landing-muted) hover:text-(--fail)"
                                        onClick={() =>
                                            setConfirmClearCases(true)
                                        }
                                    >
                                        <LuX size={12} />
                                        Clear all
                                    </button>
                                ) : null}
                                <Button
                                    size="sm"
                                    disabled={
                                        isGenerating || !selectedRequirementId
                                    }
                                    onClick={() => void handleGenerate()}
                                >
                                    {isGenerating
                                        ? 'Generating…'
                                        : testCases.length > 0
                                          ? 'Generate again'
                                          : 'Generate test cases'}
                                </Button>
                            </div>
                        </div>

                        {!selectedRequirement ? (
                            <EmptyState
                                icon={
                                    <LuClipboardList
                                        size={18}
                                        aria-hidden="true"
                                    />
                                }
                                title="No requirement selected"
                                description="Select a requirement from the list to load its saved test cases."
                            />
                        ) : isLoading ? (
                            <div className="grid grid-cols-1 gap-3">
                                <div className="rounded-xl border border-(--landing-border) p-4">
                                    <Skeleton className="h-4 w-1/2" />
                                    <div className="mt-3 h-3 w-full">
                                        <Skeleton className="h-3 w-full" />
                                    </div>
                                </div>
                                <div className="rounded-xl border border-(--landing-border) p-4">
                                    <Skeleton className="h-4 w-1/2" />
                                    <div className="mt-3 h-3 w-full">
                                        <Skeleton className="h-3 w-full" />
                                    </div>
                                </div>
                            </div>
                        ) : testCases.length === 0 ? (
                            <EmptyState
                                icon={
                                    <LuClipboardList
                                        size={18}
                                        aria-hidden="true"
                                    />
                                }
                                title="No test cases yet"
                                description="Generate test cases for this requirement to see them listed here."
                            />
                        ) : (
                            <div className="flex flex-col gap-4">
                                {testCases.map((testCase) => (
                                    <div
                                        key={testCase.id}
                                        className="rounded-xl border border-(--landing-border) bg-(--landing-background)/20 p-4"
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                            <h3 className="text-sm font-semibold text-(--landing-text)">
                                                {testCase.title}
                                            </h3>
                                            <div className="flex shrink-0 items-center gap-2">
                                                <span
                                                    className={`mark mark-${testCase.type} text-sm font-semibold`}
                                                >
                                                    {
                                                        caseTypeLabels[
                                                            testCase.type
                                                        ]
                                                    }
                                                </span>
                                                <IconButton
                                                    icon={
                                                        <LuTrash2 size={13} />
                                                    }
                                                    aria-label={`Delete test case: ${testCase.title}`}
                                                    className="text-(--fail) hover:border-red-500/30 hover:bg-red-500/10 hover:text-(--fail)"
                                                    onClick={() =>
                                                        setConfirmDeleteTestCase(
                                                            testCase
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-(--landing-muted)">
                                            {testCase.steps.map(
                                                (step, stepIndex) => (
                                                    <li
                                                        key={`${testCase.id}-${stepIndex}`}
                                                    >
                                                        {step}
                                                    </li>
                                                )
                                            )}
                                        </ol>
                                        <p className="mt-4 border-t border-(--landing-border) pt-3 text-sm leading-relaxed text-(--landing-text)">
                                            <span className="font-semibold">
                                                Expected:{' '}
                                            </span>
                                            {testCase.expected_result}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </AppCard>
            </section>
        </div>
    )
}
