import {
    Bell,
    ChevronDown,
    Menu,
    Moon,
    Search,
    SlidersHorizontal,
    Sun,
} from "lucide-react";

function Header({
    onMenuClick,
    theme,
    onToggleTheme,
}) {
    return (
        <header className="app-header">
            <div className="header-left">
                <button
                    type="button"
                    className="mobile-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                >
                    <Menu size={21} />
                </button>

                <div className="header-context">
                    <span>EXECUTIVE WORKSPACE</span>

                    <strong>
                        Financial Overview
                    </strong>
                </div>
            </div>

            <div className="header-controls">
                {/* Search */}
                <div className="header-search">
                    <Search size={17} />

                    <input
                        type="text"
                        placeholder="Search transactions, projects..."
                        aria-label="Search transactions and projects"
                    />

                    <span className="search-shortcut">
                        Ctrl K
                    </span>
                </div>

                {/* Reporting period */}
                <div className="header-filter">
                    <SlidersHorizontal size={16} />

                    <select
                        defaultValue="this-month"
                        aria-label="Select reporting period"
                    >
                        <option value="this-month">
                            This Month
                        </option>

                        <option value="this-quarter">
                            This Quarter
                        </option>

                        <option value="year-to-date">
                            Year to Date
                        </option>

                        <option value="custom">
                            Custom Range
                        </option>
                    </select>

                    <ChevronDown
                        className="header-filter-chevron"
                        size={15}
                    />
                </div>

                {/* 
                    GLOBAL THEME TOGGLE

                    This is the ONLY theme button in the application.
                    It controls the theme stored in AppLayout.
                */}
                <button
                    type="button"
                    className="theme-toggle-button"
                    onClick={onToggleTheme}
                    aria-label={
                        theme === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                    title={
                        theme === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                >
                    {theme === "dark" ? (
                        <Sun size={18} />
                    ) : (
                        <Moon size={18} />
                    )}
                </button>

                {/* Notifications */}
                <button
                    type="button"
                    className="header-icon-button notification-button"
                    aria-label="Notifications"
                >
                    <Bell size={19} />

                    <span className="notification-badge">
                        3
                    </span>
                </button>

                {/* User profile */}
                <button
                    type="button"
                    className="header-profile"
                    aria-label="Open user menu"
                >
                    <div className="header-avatar">
                        AM
                    </div>

                    <div className="header-user-info">
                        <strong>
                            Alex Morgan
                        </strong>

                        <span>
                            CEO
                        </span>
                    </div>

                    <ChevronDown size={16} />
                </button>
            </div>
        </header>
    );
}

export default Header;