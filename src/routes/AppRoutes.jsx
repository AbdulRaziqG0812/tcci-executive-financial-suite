import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "../layouts/AppLayout";
import SignIn from "../pages/auth/SignIn";
import ExecutiveOverview from "../pages/overview/ExecutiveOverview";
import PlaceholderPage from "../pages/common/PlaceholderPage";

function AppRoutes() {
    return (
        <Routes>

            {/* =========================
                AUTHENTICATION
            ========================== */}

            <Route
                path="/login"
                element={<SignIn />}
            />


            {/* =========================
                APPLICATION ROOT
            ========================== */}

            <Route
                path="/"
                element={<Navigate to="/overview" replace />}
            />


            {/* =========================
                EXECUTIVE OVERVIEW
            ========================== */}

            <Route
                path="/overview"
                element={
                    <AppLayout>
                        <ExecutiveOverview />
                    </AppLayout>
                }
            />


            {/* =========================
                FINANCE
            ========================== */}

            <Route
                path="/transactions"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Finance"
                            title="Transactions"
                            description="Manage income and expense records, search financial activity and review transaction details."
                        />
                    </AppLayout>
                }
            />

            <Route
                path="/projects"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Finance"
                            title="Projects"
                            description="Monitor project budgets, spending, revenue and financial performance."
                        />
                    </AppLayout>
                }
            />

            <Route
                path="/categories"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Finance"
                            title="Categories"
                            description="Configure revenue and expense classifications and cost behaviour."
                        />
                    </AppLayout>
                }
            />

            <Route
                path="/tax-centre"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Finance"
                            title="Tax Centre"
                            description="Review tax estimates, tax settings and collected-versus-paid tax information."
                        />
                    </AppLayout>
                }
            />


            {/* =========================
                ANALYTICS
            ========================== */}

            <Route
                path="/reports"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Analytics"
                            title="Reports"
                            description="Generate financial summaries, cash-flow reports and project performance reports."
                        />
                    </AppLayout>
                }
            />

            <Route
                path="/data-import"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Analytics"
                            title="Data Import"
                            description="Upload, map, validate and import financial records from CSV files."
                        />
                    </AppLayout>
                }
            />


            {/* =========================
                ADMINISTRATION
            ========================== */}

            <Route
                path="/users"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Administration"
                            title="User Management"
                            description="Manage users, roles, account status and access permissions."
                        />
                    </AppLayout>
                }
            />

            <Route
                path="/audit-log"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Administration"
                            title="Audit Log"
                            description="Review financial and administrative activity with a traceable audit history."
                        />
                    </AppLayout>
                }
            />

            <Route
                path="/settings"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Administration"
                            title="Settings"
                            description="Configure company preferences, currency, fiscal year and dashboard defaults."
                        />
                    </AppLayout>
                }
            />


            {/* =========================
                ACCOUNT
            ========================== */}

            <Route
                path="/profile"
                element={
                    <AppLayout>
                        <PlaceholderPage
                            section="Account"
                            title="Profile"
                            description="Manage your profile information, security preferences and account settings."
                        />
                    </AppLayout>
                }
            />


            {/* =========================
                FALLBACK
            ========================== */}

            <Route
                path="*"
                element={<Navigate to="/overview" replace />}
            />

        </Routes>
    );
}

export default AppRoutes;