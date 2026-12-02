import { NavLink } from "react-router-dom";

import {
    ChevronRight,
    LogOut,
    X,
} from "lucide-react";

import { navigation } from "../../data/navigation";

function Sidebar({
    isOpen,
    onClose,
}) {
    return (
        <>
            {/* Mobile overlay */}
            <div
                className={`sidebar-overlay ${
                    isOpen ? "show" : ""
                }`}
                onClick={onClose}
                aria-hidden={!isOpen}
            />

            <aside
                className={`app-sidebar ${
                    isOpen ? "open" : ""
                }`}
                aria-label="Primary navigation"
            >
                {/* Brand */}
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

                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={onClose}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Workspace */}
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

                        <ChevronRight size={16} />
                    </div>
                </div>

                {/* Navigation */}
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
                                {section.items.map(
                                    (item) => {
                                        const Icon =
                                            item.icon;

                                        return (
                                            <NavLink
                                                key={item.path}
                                                to={item.path}
                                                onClick={onClose}
                                                className={({
                                                    isActive,
                                                }) =>
                                                    `nav-link ${
                                                        isActive
                                                            ? "active"
                                                            : ""
                                                    }`
                                                }
                                            >
                                                <span className="nav-icon">
                                                    <Icon
                                                        size={18}
                                                        strokeWidth={
                                                            1.9
                                                        }
                                                    />
                                                </span>

                                                <span className="nav-link-label">
                                                    {
                                                        item.label
                                                    }
                                                </span>
                                            </NavLink>
                                        );
                                    }
                                )}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Sidebar bottom */}
                <div className="sidebar-bottom">
                    <div className="sidebar-status">
                        <span className="status-dot" />

                        <div>
                            <strong>
                                System Operational
                            </strong>

                            <span>
                                All services available
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="sidebar-logout"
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