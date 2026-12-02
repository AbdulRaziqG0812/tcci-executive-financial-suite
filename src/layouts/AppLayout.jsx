import { useEffect, useState } from "react";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

function AppLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    /*
     * Global application theme.
     *
     * This is the ONLY place where theme state is managed.
     * Header only receives the value and toggle function.
     * Dashboard/pages must not create their own theme state.
     */
    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("tcci-theme");

        return savedTheme === "light" || savedTheme === "dark"
            ? savedTheme
            : "dark";
    });

    useEffect(() => {
        /*
         * Apply theme globally to the <html> element.
         *
         * CSS can now use:
         * [data-theme="dark"]
         * [data-theme="light"]
         *
         * This makes the whole application use one theme.
         */
        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        localStorage.setItem("tcci-theme", theme);
    }, [theme]);

    const handleToggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "dark" ? "light" : "dark"
        );
    };

    const handleOpenSidebar = () => {
        setSidebarOpen(true);
    };

    const handleCloseSidebar = () => {
        setSidebarOpen(false);
    };

    return (
        <div className="app-shell">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={handleCloseSidebar}
            />

            <div className="app-main">
                <Header
                    onMenuClick={handleOpenSidebar}
                    theme={theme}
                    onToggleTheme={handleToggleTheme}
                />

                <main className="app-content">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default AppLayout;