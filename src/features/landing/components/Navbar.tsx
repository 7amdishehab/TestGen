import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { LuMenu, LuX } from 'react-icons/lu'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { cn } from '../../../utils/cn'
import { Button } from './Button'
import { Container } from './Container'
import Logo from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
        'inline-flex min-h-11 items-center px-3 font-medium hover:text-(--landing-text)',
        isActive
            ? 'text-(--landing-text) underline decoration-(--landing-primary) decoration-2 underline-offset-8'
            : 'text-(--landing-muted)'
    )

export function Navbar() {
    const { pathname } = useLocation()
    // Remounting on navigation closes the phone menu.
    return <NavbarContent key={pathname} />
}

function NavbarContent() {
    const [open, setOpen] = useState(false)
    const { isAuthenticated, logout } = useAuth()

    useEffect(() => {
        if (!open) return
        const close = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false)
        }
        window.addEventListener('keydown', close)
        return () => window.removeEventListener('keydown', close)
    }, [open])

    const links = (
        <>
            <NavLink to={ROUTES.home} end className={linkClass}>
                Home
            </NavLink>
            <NavLink to={ROUTES.howItWorks} className={linkClass}>
                How it works
            </NavLink>
        </>
    )

    const actions = isAuthenticated ? (
        <>
            <button
                type="button"
                className="inline-flex min-h-11 items-center px-3 font-medium text-(--landing-muted) hover:text-(--landing-text)"
                onClick={() => void logout()}
            >
                Sign out
            </button>
            <Button as="link" to={ROUTES.dashboard} size="sm">
                Open dashboard
            </Button>
        </>
    ) : (
        <>
            <NavLink to={ROUTES.signIn} className={linkClass}>
                Sign in
            </NavLink>
            <Button as="link" to={ROUTES.signUp} size="sm">
                Create an account
            </Button>
        </>
    )

    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-(--landing-border) bg-(--landing-navbar-bg)">
            <Container className="flex h-16 items-center justify-between gap-6">
                <Link
                    to={ROUTES.home}
                    className="inline-flex min-h-11 items-center gap-2.5 text-lg font-bold"
                >
                    <Logo />
                    TestGen
                </Link>
                <nav
                    aria-label="Main"
                    className="hidden items-center gap-2 md:flex"
                >
                    {links}
                </nav>
                <div className="hidden items-center gap-2 md:flex">
                    {actions}
                </div>
                <button
                    type="button"
                    className="-mr-2 inline-flex h-11 w-11 items-center justify-center md:hidden"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    aria-controls="site-menu"
                    onClick={() => setOpen((value) => !value)}
                >
                    {open ? <LuX size={22} /> : <LuMenu size={22} />}
                </button>
            </Container>
            {open ? (
                <div
                    id="site-menu"
                    className="border-t border-(--landing-border) md:hidden"
                >
                    <Container className="flex flex-col items-start gap-1 py-4">
                        {links}
                        {actions}
                    </Container>
                </div>
            ) : null}
        </header>
    )
}
