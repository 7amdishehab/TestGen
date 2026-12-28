import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { Button } from '../components/Button'
import { Container } from '../components/Container'

const steps = [
    {
        title: 'Create a project',
        body: 'Give it a name and a short description. Requirements and test cases stay inside their project.',
        image: '/app-projects.webp',
        alt: 'The projects page with three projects',
    },
    {
        title: 'Write a requirement and generate',
        body: 'A title and a user story of 30 to 500 characters is enough. The more exact the limits in the story, the better the boundary cases.',
        image: '/app-requirements.webp',
        alt: 'A requirement with its generated test cases',
    },
    {
        title: 'Review, then download',
        body: 'Remove cases you don’t need, then download the project or a single requirement as Excel, Word or PDF.',
        image: '/app-export.webp',
        alt: 'The export page with Excel, Word and PDF downloads',
    },
]

export function HowItWorksPage() {
    const { isAuthenticated } = useAuth()

    return (
        <Container className="pt-28 pb-20 sm:pt-36">
            <h1 className="max-w-3xl text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance">
                Three steps from user story to test plan
            </h1>
            <ol className="mt-14 flex flex-col gap-20">
                {steps.map((step, index) => (
                    <li
                        key={step.title}
                        className="grid items-start gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12"
                    >
                        <div className="lg:sticky lg:top-28">
                            <h2 className="text-2xl font-bold tracking-tight">
                                {index + 1}. {step.title}
                            </h2>
                            <p className="mt-3 text-(--landing-muted)">
                                {step.body}
                            </p>
                        </div>
                        <img
                            src={step.image}
                            alt={step.alt}
                            width={1440}
                            height={900}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            className="h-auto w-full rounded-lg border border-(--landing-border)"
                        />
                    </li>
                ))}
            </ol>
            <div className="mt-16 flex justify-start">
                <Button
                    as="link"
                    to={isAuthenticated ? ROUTES.projects : ROUTES.signUp}
                    size="lg"
                >
                    {isAuthenticated ? 'Open projects' : 'Create an account'}
                </Button>
            </div>
        </Container>
    )
}
