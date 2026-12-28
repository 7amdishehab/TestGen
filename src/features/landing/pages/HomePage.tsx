import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { RequirementExample } from '../components/RequirementExample'

const facts = [
    {
        title: 'Every case has a type',
        body: 'Positive, negative or boundary, so gaps in coverage are easy to spot.',
    },
    {
        title: 'Steps and expected result',
        body: 'Each case is written out in full. Delete the ones you don’t need and generate again.',
    },
    {
        title: 'Files your team already uses',
        body: 'Download a whole project or one requirement as Excel, Word or PDF.',
    },
]

export function HomePage() {
    const { isAuthenticated } = useAuth()
    const start = isAuthenticated ? ROUTES.projects : ROUTES.signUp
    const startLabel = isAuthenticated ? 'Open projects' : 'Create an account'

    return (
        <>
            <Container className="pt-28 pb-16 sm:pt-36 sm:pb-24">
                <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
                    <h1 className="text-[42px] leading-[1.05] font-bold text-balance sm:text-[60px]">
                        Transform Requirements Into{' '}
                        <span className="text-(--landing-primary)">
                            Comprehensive Test Cases
                        </span>
                    </h1>
                    <p className="mt-6 max-w-[56ch] text-lg text-(--landing-muted)">
                        TestGen reads a user story and drafts the cases that
                        prove it works, the ones that should fail, and the ones
                        right on the limit.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Button as="link" to={start} size="lg">
                            {startLabel}
                        </Button>
                        <Button
                            as="link"
                            to={ROUTES.howItWorks}
                            variant="secondary"
                            size="lg"
                        >
                            How it works
                        </Button>
                    </div>
                </div>

                <div className="mt-14 sm:mt-20">
                    <RequirementExample />
                </div>
            </Container>

            <section className="bg-(--landing-card)">
                <Container className="py-16 sm:py-24">
                    <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                        From the first story to the file you hand over
                    </h2>
                    <img
                        src="/app-requirements.webp"
                        alt="A TestGen project: requirements on the left, the generated test cases for one of them on the right"
                        width={1440}
                        height={900}
                        loading="lazy"
                        className="mt-10 h-auto w-full rounded-lg border border-(--landing-border)"
                    />
                    <dl className="mt-12 grid gap-8 md:grid-cols-3">
                        {facts.map((fact) => (
                            <div key={fact.title}>
                                <dt className="text-lg font-semibold">
                                    {fact.title}
                                </dt>
                                <dd className="mt-2 text-(--landing-muted)">
                                    {fact.body}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Container>
            </section>
        </>
    )
}
