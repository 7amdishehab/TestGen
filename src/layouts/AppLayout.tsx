import { Outlet } from 'react-router-dom'
import { ScrollToTop } from '../components/ScrollToTop'

export function AppLayout() {
    return (
        <div className="min-h-screen">
            <ScrollToTop />
            <a
                href="#main-content"
                className="skip-link sr-only focus:not-sr-only"
            >
                Skip to content
            </a>
            <Outlet />
        </div>
    )
}
