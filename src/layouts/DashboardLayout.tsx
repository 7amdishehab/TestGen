import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { LuMenu } from 'react-icons/lu'
import { ROUTES } from '../constants/routes'
import { IconButton } from '../features/app/shared/components/IconButton'
import { Sidebar } from '../features/app/shared/components/Sidebar'
import Logo from '../features/landing/components/Logo'

export function DashboardLayout() {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

    return (
        <div className="flex min-h-screen bg-(--landing-background) text-(--landing-text)">
            <Sidebar
                mobileOpen={mobileSidebarOpen}
                onMobileClose={() => setMobileSidebarOpen(false)}
            />

            <div className="min-w-0 flex-1">
                <div className="sticky top-0 z-30 flex items-center justify-between border-b border-(--landing-border) bg-(--landing-card) px-4 py-2 md:hidden">
                    <Link
                        to={ROUTES.home}
                        className="inline-flex min-h-11 items-center gap-2 font-semibold"
                    >
                        <Logo />
                        TestGen
                    </Link>
                    <IconButton
                        icon={<LuMenu size={20} />}
                        aria-label="Open menu"
                        onClick={() => setMobileSidebarOpen(true)}
                    />
                </div>
                <main
                    id="main-content"
                    className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8"
                >
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
