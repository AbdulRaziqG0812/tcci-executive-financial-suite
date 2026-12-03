import {
    cloneElement,
    isValidElement,
    useEffect,
    useState,
} from "react";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

function AppLayout({
    children,
    hideHeader = false,
}) {
    /* =========================================================
       MOBILE SIDEBAR
       ========================================================= */

    const [sidebarOpen, setSidebarOpen] = useState(false);


    /* =========================================================
       DESKTOP SIDEBAR COLLAPSE
       ========================================================= */

    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        const savedState = localStorage.getItem(
            "tcci-sidebar-collapsed"
        );

        return savedState === "true";
    });


    /* =========================================================
       GLOBAL THEME
       ========================================================= */

    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("tcci-theme");

        if (
            savedTheme === "light" ||
            savedTheme === "dark"
        ) {
            return savedTheme;
        }

        return "dark";
    });


    /* =========================================================
       APPLY THEME
       ========================================================= */

    useEffect(() => {
        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        localStorage.setItem(
            "tcci-theme",
            theme
        );
    }, [theme]);


    /* =========================================================
       SAVE SIDEBAR STATE
       ========================================================= */

    useEffect(() => {
        localStorage.setItem(
            "tcci-sidebar-collapsed",
            String(sidebarCollapsed)
        );
    }, [sidebarCollapsed]);


    /* =========================================================
       THEME TOGGLE
       ========================================================= */

    const handleToggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "dark"
                ? "light"
                : "dark"
        );
    };


    /* =========================================================
       OPEN MOBILE SIDEBAR
       ========================================================= */

    const handleOpenSidebar = () => {
        setSidebarOpen(true);
    };


    /* =========================================================
       CLOSE MOBILE SIDEBAR
       ========================================================= */

    const handleCloseSidebar = () => {
        setSidebarOpen(false);
    };


    /* =========================================================
       TOGGLE DESKTOP SIDEBAR
       ========================================================= */

    const handleToggleSidebarCollapse = () => {
        setSidebarCollapsed((currentState) => !currentState);
    };


    /* =========================================================
       PASS GLOBAL PROPS TO CURRENT PAGE
       ========================================================= */

    const pageContent = isValidElement(children)
        ? cloneElement(children, {
              theme,
              onToggleTheme: handleToggleTheme,
              sidebarCollapsed,
              onToggleSidebar:
                  handleToggleSidebarCollapse,
              onOpenSidebar:
                  handleOpenSidebar,
          })
        : children;


    /* =========================================================
       APP SHELL
       ========================================================= */

    return (
        <div
            className={[
                "app-shell",
                sidebarCollapsed
                    ? "sidebar-collapsed"
                    : "",
                hideHeader
                    ? "app-shell-dashboard"
                    : "",
            ]
                .filter(Boolean)
                .join(" ")}
        >

            {/* =================================================
                SIDEBAR
            ================================================== */}

            <Sidebar
                isOpen={sidebarOpen}
                isCollapsed={sidebarCollapsed}
                onClose={handleCloseSidebar}
                onToggleCollapse={
                    handleToggleSidebarCollapse
                }
            />


            {/* =================================================
                MAIN CONTENT
            ================================================== */}

            <div className="app-main">

                {!hideHeader && (
                    <Header
                        onMenuClick={
                            handleOpenSidebar
                        }
                        theme={theme}
                        onToggleTheme={
                            handleToggleTheme
                        }
                    />
                )}


                <main
                    className={[
                        "app-content",
                        hideHeader
                            ? "app-content-dashboard"
                            : "",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                >
                    {pageContent}
                </main>

            </div>
        </div>
    );
}

export default AppLayout;