import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "../layouts/AppLayout";

import SignIn from "../pages/auth/SignIn";
import ExecutiveOverview from "../pages/overview/ExecutiveOverview";
import Transactions from "../pages/transactions/Transactions";
import Projects from "../pages/projects/Projects";
import Categories from "../pages/categories/Categories";
import TaxCentre from "../pages/tax-centre/TaxCentre";
import Reports from "../pages/reports/Reports";
import DataImport from "../pages/data-import/DataImport";
import UserManagement from "../pages/users/UserManagement";
import AuditLog from "../pages/audit-log/AuditLog";
import Settings from "../pages/settings/Settings";
import Profile from "../pages/profile/Profile";


/* ============================================================
   PROTECTED ROUTE
============================================================ */

function ProtectedRoute({ children }) {
    const isAuthenticated =
        localStorage.getItem("tcci-authenticated") === "true";

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    return children;
}


/* ============================================================
   PUBLIC LOGIN ROUTE
============================================================ */

function PublicRoute({ children }) {
    const isAuthenticated =
        localStorage.getItem("tcci-authenticated") === "true";

    if (isAuthenticated) {
        return (
            <Navigate
                to="/overview"
                replace
            />
        );
    }

    return children;
}


/* ============================================================
   APPLICATION ROUTES
============================================================ */

function AppRoutes() {
    return (
        <Routes>

            {/* ==================================================
                AUTHENTICATION
            ================================================== */}

            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <SignIn />
                    </PublicRoute>
                }
            />


            {/* ==================================================
                DEFAULT
            ================================================== */}

            <Route
                path="/"
                element={
                    <Navigate
                        to="/overview"
                        replace
                    />
                }
            />


            {/* ==================================================
                EXECUTIVE OVERVIEW
            ================================================== */}

            <Route
                path="/overview"
                element={
                    <ProtectedRoute>
                        <AppLayout hideHeader>
                            <ExecutiveOverview />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />


            {/* ==================================================
                FINANCE
            ================================================== */}

            <Route
                path="/transactions"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Transactions />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/projects"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Projects />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/categories"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Categories />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/tax-centre"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <TaxCentre />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />


            {/* ==================================================
                ANALYTICS
            ================================================== */}

            <Route
                path="/reports"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Reports />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/data-import"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <DataImport />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />


            {/* ==================================================
                ADMINISTRATION
            ================================================== */}

            <Route
                path="/users"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <UserManagement />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/audit-log"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <AuditLog />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/settings"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Settings />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />


            {/* ==================================================
                PROFILE
            ================================================== */}

            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <AppLayout>
                            <Profile />
                        </AppLayout>
                    </ProtectedRoute>
                }
            />


            {/* ==================================================
                FALLBACK
            ================================================== */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/overview"
                        replace
                    />
                }
            />

        </Routes>
    );
}

export default AppRoutes;