import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import { AuthLayout } from '../features/auth/layouts/AuthLayout'
import { HomePage } from '../features/landing/pages/HomePage'
import { AppLayout } from '../layouts/AppLayout'
import { MainLayout } from '../layouts/MainLayout'
import { RequireAuth } from './RequireAuth'

const DashboardLayout = lazy(() =>
    import('../layouts/DashboardLayout').then((m) => ({
        default: m.DashboardLayout,
    }))
)
const HowItWorksPage = lazy(() =>
    import('../features/landing/pages/HowItWorksPage').then((m) => ({
        default: m.HowItWorksPage,
    }))
)
const SignInPage = lazy(() =>
    import('../features/auth/pages/SignInPage').then((m) => ({
        default: m.SignInPage,
    }))
)
const SignUpPage = lazy(() =>
    import('../features/auth/pages/SignUpPage').then((m) => ({
        default: m.SignUpPage,
    }))
)
const VerifyEmailPage = lazy(() =>
    import('../features/auth/pages/VerifyEmailPage').then((m) => ({
        default: m.VerifyEmailPage,
    }))
)
const ForgotPasswordPage = lazy(() =>
    import('../features/auth/pages/ForgotPasswordPage').then((m) => ({
        default: m.ForgotPasswordPage,
    }))
)
const ResetPasswordPage = lazy(() =>
    import('../features/auth/pages/ResetPasswordPage').then((m) => ({
        default: m.ResetPasswordPage,
    }))
)
const DashboardPage = lazy(() =>
    import('../features/app/dashboard/pages/DashboardPage').then((m) => ({
        default: m.DashboardPage,
    }))
)
const ProjectsPage = lazy(() =>
    import('../features/app/projects/pages/ProjectsPage').then((m) => ({
        default: m.ProjectsPage,
    }))
)
const UploadRequirementsPage = lazy(() =>
    import('../features/landing/pages/UploadRequirementsPage').then((m) => ({
        default: m.UploadRequirementsPage,
    }))
)
const ExportPage = lazy(() =>
    import('../features/app/export/pages/ExportPage').then((m) => ({
        default: m.ExportPage,
    }))
)
const SettingsPage = lazy(() =>
    import('../features/app/settings/pages/SettingsPage').then((m) => ({
        default: m.SettingsPage,
    }))
)

export function AppRouter() {
    return (
        <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
                <Route element={<AuthLayout />}>
                    <Route path={ROUTES.signIn} element={<SignInPage />} />
                    <Route path={ROUTES.signUp} element={<SignUpPage />} />
                    <Route
                        path={ROUTES.verifyEmail}
                        element={<VerifyEmailPage />}
                    />
                    <Route
                        path={ROUTES.forgotPassword}
                        element={<ForgotPasswordPage />}
                    />
                    <Route
                        path={ROUTES.resetPassword}
                        element={<ResetPasswordPage />}
                    />
                </Route>

                <Route element={<AppLayout />}>
                    <Route element={<MainLayout />}>
                        <Route path={ROUTES.home} element={<HomePage />} />
                        <Route
                            path={ROUTES.howItWorks}
                            element={<HowItWorksPage />}
                        />
                    </Route>

                    <Route element={<RequireAuth />}>
                        <Route element={<DashboardLayout />}>
                            <Route
                                path={ROUTES.dashboard}
                                element={<DashboardPage />}
                            />
                            <Route
                                path={ROUTES.projects}
                                element={<ProjectsPage />}
                            />
                            <Route
                                path={ROUTES.uploadRequirements}
                                element={<UploadRequirementsPage />}
                            />
                            <Route
                                path={ROUTES.export}
                                element={<ExportPage />}
                            />
                            <Route
                                path={ROUTES.userProfile}
                                element={<SettingsPage />}
                            />
                            <Route
                                path={ROUTES.settings}
                                element={
                                    <Navigate to={ROUTES.userProfile} replace />
                                }
                            />
                        </Route>
                    </Route>
                </Route>

                <Route
                    path="*"
                    element={<Navigate to={ROUTES.home} replace />}
                />
            </Routes>
        </Suspense>
    )
}
