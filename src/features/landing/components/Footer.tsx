import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { Container } from './Container'

export function Footer() {
    const { isAuthenticated } = useAuth()
    const links = [
        { to: ROUTES.home, label: 'Home' },
        { to: ROUTES.howItWorks, label: 'How it works' },
        isAuthenticated
            ? { to: ROUTES.dashboard, label: 'Dashboard' }
            : { to: ROUTES.signIn, label: 'Sign in' },
    ]

    return (
        <footer className="border-t border-(--landing-border)">
            <Container className="flex flex-col gap-2 py-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-semibold">TestGen</p>
                <nav aria-label="Footer" className="-mx-3 flex flex-wrap">
                    {links.map((link) => (
                        <Link
                            key={link.to}
                            to={link.to}
                            className="inline-flex min-h-11 items-center px-3 text-(--landing-muted) hover:text-(--landing-text) hover:underline"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
            </Container>
        </footer>
    )
}
