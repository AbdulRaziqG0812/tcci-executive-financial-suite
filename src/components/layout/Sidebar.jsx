
import { NavLink, useNavigate } from "react-router-dom";

import {
    ChevronLeft,
    ChevronRight,
    LogOut,
    X,
} from "lucide-react";

import { navigation } from "../../data/navigation";

function Sidebar({
    isOpen,
    isCollapsed,
    onClose,
    onToggleCollapse,
}) {
    const navigate = useNavigate();


    /* =========================================================
       DIRECT SIGN OUT
       ========================================================= */

    const handleLogout = () => {

        /*
         * Keep UI preferences.
         */
        const preservedKeys = new Set([
            "tcci-theme",
            "tcci-sidebar-collapsed",
        ]);


        /*
         * Clear application/session data.
         */
        Object.keys(localStorage).forEach((key) => {
            if (!preservedKeys.has(key)) {
                localStorage.removeItem(key);
            }
        });


        /*
         * Clear temporary session data.
         */
        sessionStorage.clear();


        /*
         * Directly go to login screen.
         */
        navigate("/login", {
            replace: true,
        });
    };


    return (
        <>
            {/* =================================================
                MOBILE OVERLAY
            ================================================== */}

            <div
                className={[
                    "sidebar-overlay",
                    isOpen ? "show" : "",
                ]
                    .filter(Boolean)
                    .join(" ")}
                onClick={onClose}
                aria-hidden={!isOpen}
            />


            {/* =================================================
                SIDEBAR
            ================================================== */}

            <aside
                className={[
                    "app-sidebar",
                    isOpen ? "open" : "",
                    isCollapsed ? "collapsed" : "",
                ]
                    .filter(Boolean)
                    .join(" ")}
                aria-label="Primary navigation"
            >

                {/* =================================================
                    BRAND
                ================================================== */}

                <div className="sidebar-brand">

                    <div className="brand-mark">
                        <span>T</span>
                    </div>


                    <div className="brand-content">

                        <strong>
                            TCCI
                        </strong>

                        <span>
                            Executive Financial Suite
                        </span>

                    </div>


                    {/* =================================================
                        COLLAPSE BUTTON
                    ================================================== */}

                    <button
                        type="button"
                        className="sidebar-collapse-button"
                        onClick={onToggleCollapse}
                        aria-label={
                            isCollapsed
                                ? "Expand sidebar"
                                : "Collapse sidebar"
                        }
                        title={
                            isCollapsed
                                ? "Expand sidebar"
                                : "Collapse sidebar"
                        }
                    >

                        <span className="collapse-icon">

                            {isCollapsed ? (
                                <ChevronRight
                                    size={17}
                                    strokeWidth={2.2}
                                />
                            ) : (
                                <ChevronLeft
                                    size={17}
                                    strokeWidth={2.2}
                                />
                            )}

                        </span>

                    </button>


                    {/* =================================================
                        MOBILE CLOSE
                    ================================================== */}

                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={onClose}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* =================================================
                    WORKSPACE
                ================================================== */}

                <div className="sidebar-workspace">

                    <span className="workspace-label">
                        WORKSPACE
                    </span>


                    <div className="workspace-card">

                        <div className="workspace-avatar">
                            T
                        </div>


                        <div className="workspace-content">

                            <strong>
                                TCCI Finance
                            </strong>

                            <span>
                                Executive Workspace
                            </span>

                        </div>


                        <span className="workspace-arrow">
                            <ChevronRight size={16} />
                        </span>

                    </div>

                </div>


                {/* =================================================
                    NAVIGATION
                ================================================== */}

                <nav
                    className="sidebar-navigation"
                    aria-label="Primary navigation"
                >

                    {navigation.map((section) => (
                        <div
                            className="nav-section"
                            key={section.section}
                        >

                            <div className="nav-section-title">
                                {section.section}
                            </div>


                            <div className="nav-items">

                                {section.items.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            onClick={onClose}
                                            title={
                                                isCollapsed
                                                    ? item.label
                                                    : undefined
                                            }
                                            className={({ isActive }) =>
                                                [
                                                    "nav-link",
                                                    isActive
                                                        ? "active"
                                                        : "",
                                                ]
                                                    .filter(Boolean)
                                                    .join(" ")
                                            }
                                        >

                                            <span className="nav-icon">

                                                <Icon
                                                    size={18}
                                                    strokeWidth={1.9}
                                                />

                                            </span>


                                            <span className="nav-link-label">
                                                {item.label}
                                            </span>

                                        </NavLink>
                                    );
                                })}

                            </div>

                        </div>
                    ))}

                </nav>


                {/* =================================================
                    SIDEBAR BOTTOM
                ================================================== */}

                <div className="sidebar-bottom">

                    <div
                        className="sidebar-status"
                        title={
                            isCollapsed
                                ? "System Operational"
                                : undefined
                        }
                    >

                        <span className="status-dot" />


                        <div className="sidebar-status-copy">

                            <strong>
                                System Operational
                            </strong>

                            <span>
                                All services available
                            </span>

                        </div>

                    </div>


                    {/* =================================================
                        SIMPLE SIGN OUT
                    ================================================== */}

                    <button
                        type="button"
                        className="sidebar-logout"
                        title={
                            isCollapsed
                                ? "Sign Out"
                                : undefined
                        }
                        onClick={handleLogout}
                    >

                        <LogOut size={18} />

                        <span>
                            Sign Out
                        </span>

                    </button>

                </div>

            </aside>
        </>
    );
}

export default Sidebar;