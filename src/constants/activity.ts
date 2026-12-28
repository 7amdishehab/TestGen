/** Plain names for the event types the gateway sends in `recentActivity`. */
const ACTIVITY_LABELS: Record<string, string> = {
    TESTCASE_GENERATED: 'Test cases generated',
    ADDED_REQUIREMENT: 'Requirement added',
    CREATED_PROJECT: 'Project created',
}

export function activityLabel(type: string) {
    if (ACTIVITY_LABELS[type]) return ACTIVITY_LABELS[type]
    const words = type.toLowerCase().split('_').join(' ')
    return words.charAt(0).toUpperCase() + words.slice(1)
}
