import { useMemo, useState } from "react";
import * as XLSX from "xlsx";

import {
    Activity,
    AlertCircle,
    Check,
    CheckCircle2,
    ChevronDown,
    Clock3,
    Download,
    Eye,
    FileText,
    Filter,
    History,
    Info,
    Laptop,
    MapPin,
    RefreshCw,
    Search,
    ShieldAlert,
    ShieldCheck,
    User,
    X,
} from "lucide-react";

import "./AuditLog.css";

const AUDIT_LOGS = [
    {
        id: "AUD-0001",
        action: "LOGIN",
        module: "Authentication",
        severity: "INFO",
        user: "Abdul Raziq",
        email: "admin@tcci.com",
        entity: "User Session",
        reference: "SES-90421",
        description:
            "Successful administrator login to the TCCI Executive Financial Suite.",
        timestamp: "2026-12-03 16:42:18",
        ip: "192.168.1.24",
        device: "Windows 11 · Chrome",
        location: "Rawalpindi, Pakistan",
        metadata: "Authentication method: Password",
    },
    {
        id: "AUD-0002",
        action: "UPDATE",
        module: "Transactions",
        severity: "INFO",
        user: "Abdul Raziq",
        email: "admin@tcci.com",
        entity: "Transaction",
        reference: "TX-10482",
        description:
            "Transaction amount and payment status were updated successfully.",
        timestamp: "2026-12-03 16:17:44",
        ip: "192.168.1.24",
        device: "Windows 11 · Chrome",
        location: "Rawalpindi, Pakistan",
        metadata:
            "Changed fields: amount, paymentStatus · Previous status: Pending",
    },
    {
        id: "AUD-0003",
        action: "CREATE",
        module: "Projects",
        severity: "INFO",
        user: "Sara Ahmed",
        email: "cfo@tcci.com",
        entity: "Project",
        reference: "PRJ-2026-018",
        description:
            "A new financial project was created and added to the portfolio.",
        timestamp: "2026-12-03 15:56:31",
        ip: "10.0.0.18",
        device: "macOS · Safari",
        location: "Islamabad, Pakistan",
        metadata:
            "Project: AI Commercialization Initiative · Budget: PKR 12.5M",
    },
    {
        id: "AUD-0004",
        action: "APPROVE",
        module: "Tax Centre",
        severity: "INFO",
        user: "Sara Ahmed",
        email: "cfo@tcci.com",
        entity: "Tax Record",
        reference: "TAX-2026-044",
        description:
            "Tax record was reviewed and marked as approved for settlement.",
        timestamp: "2026-12-03 15:21:09",
        ip: "10.0.0.18",
        device: "macOS · Safari",
        location: "Islamabad, Pakistan",
        metadata:
            "Tax type: Income Tax · Settlement period: Q4 2026",
    },
    {
        id: "AUD-0005",
        action: "IMPORT",
        module: "Data Import",
        severity: "WARNING",
        user: "Finance Admin",
        email: "admin.finance@tcci.com",
        entity: "Transaction Import",
        reference: "IMP-7781",
        description:
            "A transaction spreadsheet was imported with several validation warnings.",
        timestamp: "2026-12-03 14:48:26",
        ip: "10.0.0.31",
        device: "Windows 11 · Edge",
        location: "Lahore, Pakistan",
        metadata:
            "Rows processed: 248 · Valid: 239 · Warnings: 9 · Duplicates: 3",
    },
    {
        id: "AUD-0006",
        action: "UPDATE",
        module: "User Management",
        severity: "WARNING",
        user: "Abdul Raziq",
        email: "admin@tcci.com",
        entity: "User",
        reference: "USR-0007",
        description:
            "User role was changed from VIEWER to ADMIN by an authorized administrator.",
        timestamp: "2026-12-03 13:32:11",
        ip: "192.168.1.24",
        device: "Windows 11 · Chrome",
        location: "Rawalpindi, Pakistan",
        metadata: "Previous role: VIEWER · New role: ADMIN",
    },
    {
        id: "AUD-0007",
        action: "EXPORT",
        module: "Reports",
        severity: "INFO",
        user: "Sara Ahmed",
        email: "cfo@tcci.com",
        entity: "Financial Report",
        reference: "RPT-2026-092",
        description:
            "Executive financial report was exported for offline review.",
        timestamp: "2026-12-03 12:44:53",
        ip: "10.0.0.18",
        device: "macOS · Safari",
        location: "Islamabad, Pakistan",
        metadata:
            "Format: PDF · Reporting period: November 2026",
    },
    {
        id: "AUD-0008",
        action: "LOGIN",
        module: "Authentication",
        severity: "WARNING",
        user: "Unknown User",
        email: "unknown@example.com",
        entity: "Login Attempt",
        reference: "SEC-22817",
        description:
            "Multiple unsuccessful login attempts were detected for an unknown account.",
        timestamp: "2026-12-03 11:18:47",
        ip: "45.117.88.42",
        device: "Linux · Firefox",
        location: "Unknown",
        metadata:
            "Failed attempts: 5 · Account status: Not found · Action: Monitored",
    },
    {
        id: "AUD-0009",
        action: "DELETE",
        module: "Categories",
        severity: "WARNING",
        user: "Finance Admin",
        email: "admin.finance@tcci.com",
        entity: "Expense Category",
        reference: "CAT-0032",
        description:
            "An unused expense category was removed from the financial category catalogue.",
        timestamp: "2026-12-03 10:52:04",
        ip: "10.0.0.31",
        device: "Windows 11 · Edge",
        location: "Lahore, Pakistan",
        metadata:
            "Category: Miscellaneous Travel · Transactions linked: 0",
    },
    {
        id: "AUD-0010",
        action: "SECURITY",
        module: "Authentication",
        severity: "CRITICAL",
        user: "Security Monitor",
        email: "security@tcci.com",
        entity: "Security Event",
        reference: "SEC-22791",
        description:
            "A suspicious authentication pattern triggered a security monitoring event.",
        timestamp: "2026-12-02 22:31:15",
        ip: "103.122.41.77",
        device: "Unknown Device",
        location: "Unknown",
        metadata:
            "Risk score: High · Automatic response: Session monitoring enabled",
    },
    {
        id: "AUD-0011",
        action: "CREATE",
        module: "Categories",
        severity: "INFO",
        user: "Finance Admin",
        email: "admin.finance@tcci.com",
        entity: "Income Category",
        reference: "CAT-0048",
        description:
            "A new income category was added to the financial classification system.",
        timestamp: "2026-12-02 17:42:36",
        ip: "10.0.0.31",
        device: "Windows 11 · Edge",
        location: "Lahore, Pakistan",
        metadata: "Category: Technology Licensing Revenue",
    },
    {
        id: "AUD-0012",
        action: "UPDATE",
        module: "Settings",
        severity: "INFO",
        user: "Abdul Raziq",
        email: "admin@tcci.com",
        entity: "System Settings",
        reference: "SET-0014",
        description:
            "Reporting preferences were updated in the application settings.",
        timestamp: "2026-12-02 16:14:22",
        ip: "192.168.1.24",
        device: "Windows 11 · Chrome",
        location: "Rawalpindi, Pakistan",
        metadata:
            "Updated settings: reporting period, dashboard refresh interval",
    },
];

const ACTIONS = [
    "All Actions",
    "CREATE",
    "UPDATE",
    "DELETE",
    "LOGIN",
    "LOGOUT",
    "EXPORT",
    "IMPORT",
    "APPROVE",
    "SECURITY",
];

const MODULES = [
    "All Modules",
    "Transactions",
    "Projects",
    "Categories",
    "Tax Centre",
    "User Management",
    "Reports",
    "Data Import",
    "Authentication",
    "Settings",
];

const SEVERITIES = [
    "All Severity",
    "INFO",
    "WARNING",
    "CRITICAL",
];

const DATE_FILTERS = [
    "All Time",
    "Today",
    "Last 7 Days",
    "Last 30 Days",
];

const PAGE_SIZE = 7;

function getActionClass(action) {
    return `audit-log-action-${action.toLowerCase()}`;
}

function getSeverityClass(severity) {
    return `audit-log-severity-${severity.toLowerCase()}`;
}

function ActionIcon({ action }) {
    if (action === "LOGIN" || action === "LOGOUT") {
        return <ShieldCheck size={15} />;
    }

    if (action === "SECURITY") {
        return <ShieldAlert size={15} />;
    }

    if (action === "DELETE") {
        return <AlertCircle size={15} />;
    }

    if (action === "APPROVE") {
        return <CheckCircle2 size={15} />;
    }

    if (action === "EXPORT" || action === "IMPORT") {
        return <FileText size={15} />;
    }

    return <Activity size={15} />;
}

function AuditLog() {
    const [logs, setLogs] = useState(AUDIT_LOGS);
    const [search, setSearch] = useState("");
    const [actionFilter, setActionFilter] =
        useState("All Actions");
    const [moduleFilter, setModuleFilter] =
        useState("All Modules");
    const [severityFilter, setSeverityFilter] =
        useState("All Severity");
    const [dateFilter, setDateFilter] =
        useState("All Time");
    const [selectedLog, setSelectedLog] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [toast, setToast] = useState(null);

    const todayString = "2026-12-03";

    const showToast = (message, type = "success") => {
        setToast({ message, type });

        window.setTimeout(() => {
            setToast(null);
        }, 2800);
    };

    const filteredLogs = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return logs.filter((log) => {
            const matchesSearch =
                !normalizedSearch ||
                [
                    log.id,
                    log.action,
                    log.module,
                    log.user,
                    log.email,
                    log.entity,
                    log.reference,
                    log.description,
                    log.ip,
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedSearch);

            const matchesAction =
                actionFilter === "All Actions" ||
                log.action === actionFilter;

            const matchesModule =
                moduleFilter === "All Modules" ||
                log.module === moduleFilter;

            const matchesSeverity =
                severityFilter === "All Severity" ||
                log.severity === severityFilter;

            let matchesDate = true;

            if (dateFilter === "Today") {
                matchesDate =
                    log.timestamp.startsWith(todayString);
            }

            if (dateFilter === "Last 7 Days") {
                matchesDate = true;
            }

            if (dateFilter === "Last 30 Days") {
                matchesDate = true;
            }

            return (
                matchesSearch &&
                matchesAction &&
                matchesModule &&
                matchesSeverity &&
                matchesDate
            );
        });
    }, [
        logs,
        search,
        actionFilter,
        moduleFilter,
        severityFilter,
        dateFilter,
    ]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredLogs.length / PAGE_SIZE)
    );

    const visibleLogs = filteredLogs.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    const totalActivities = logs.length;

    const todayActivities = logs.filter((log) =>
        log.timestamp.startsWith(todayString)
    ).length;

    const warningEvents = logs.filter(
        (log) => log.severity === "WARNING"
    ).length;

    const criticalEvents = logs.filter(
        (log) => log.severity === "CRITICAL"
    ).length;

    const securityEvents = logs.filter(
        (log) =>
            log.module === "Authentication" ||
            log.action === "SECURITY"
    ).length;

    const resetFilters = () => {
        setSearch("");
        setActionFilter("All Actions");
        setModuleFilter("All Modules");
        setSeverityFilter("All Severity");
        setDateFilter("All Time");
        setCurrentPage(1);

        showToast("Audit log filters have been reset.");
    };

    const handleRefresh = () => {
        setLogs([...AUDIT_LOGS]);
        setCurrentPage(1);
        showToast("Audit activity refreshed successfully.");
    };

    const handleExport = () => {
        if (!filteredLogs.length) {
            showToast(
                "No audit records available for Excel export.",
                "error"
            );
            return;
        }

        const exportData = filteredLogs.map((log) => ({
            "Audit ID": log.id,
            Action: log.action,
            Module: log.module,
            Severity: log.severity,
            User: log.user,
            Email: log.email,
            Entity: log.entity,
            Reference: log.reference,
            Description: log.description,
            Timestamp: log.timestamp,
            IP: log.ip,
            Device: log.device,
            Location: log.location,
            Metadata: log.metadata,
        }));

        const worksheet =
            XLSX.utils.json_to_sheet(exportData);

        worksheet["!cols"] = [
            { wch: 14 },
            { wch: 14 },
            { wch: 20 },
            { wch: 12 },
            { wch: 22 },
            { wch: 30 },
            { wch: 22 },
            { wch: 18 },
            { wch: 60 },
            { wch: 22 },
            { wch: 18 },
            { wch: 25 },
            { wch: 25 },
            { wch: 65 },
        ];

        worksheet["!autofilter"] = {
            ref: worksheet["!ref"],
        };

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Audit Log"
        );

        XLSX.writeFile(
            workbook,
            `TCCI-Audit-Log-${todayString}.xlsx`
        );

        showToast(
            `${filteredLogs.length} audit records exported to Excel successfully.`
        );
    };

    const handleFilterChange = (setter, value) => {
        setter(value);
        setCurrentPage(1);
    };

    return (
        <section className="audit-log-page">
            <div className="audit-log-shell">
                <header className="audit-log-hero">
                    <div className="audit-log-hero-main">
                        <div className="audit-log-hero-icon">
                            <History size={25} />
                        </div>

                        <div>
                            <div className="audit-log-eyebrow">
                                SYSTEM GOVERNANCE
                            </div>

                            <h1>Audit Log</h1>

                            <p>
                                Monitor financial, administrative and
                                security activity across the TCCI
                                Executive Financial Suite.
                            </p>
                        </div>
                    </div>

                    <div className="audit-log-hero-actions">
                        <button
                            type="button"
                            className="audit-log-secondary-button"
                            onClick={handleRefresh}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            type="button"
                            className="audit-log-primary-button"
                            onClick={handleExport}
                        >
                            <Download size={16} />
                            Export Excel
                        </button>
                    </div>
                </header>

                <div className="audit-log-kpi-grid">
                    <div className="audit-log-kpi-card">
                        <div className="audit-log-kpi-icon">
                            <Activity size={20} />
                        </div>

                        <div className="audit-log-kpi-content">
                            <span>Total Activities</span>
                            <strong>{totalActivities}</strong>
                            <small>
                                Recorded system events
                            </small>
                        </div>
                    </div>

                    <div className="audit-log-kpi-card">
                        <div className="audit-log-kpi-icon">
                            <Clock3 size={20} />
                        </div>

                        <div className="audit-log-kpi-content">
                            <span>Today's Activities</span>
                            <strong>{todayActivities}</strong>
                            <small>
                                Activity recorded today
                            </small>
                        </div>
                    </div>

                    <div className="audit-log-kpi-card audit-log-kpi-warning">
                        <div className="audit-log-kpi-icon">
                            <AlertCircle size={20} />
                        </div>

                        <div className="audit-log-kpi-content">
                            <span>Warning Events</span>
                            <strong>{warningEvents}</strong>
                            <small>
                                Requires attention
                            </small>
                        </div>
                    </div>

                    <div className="audit-log-kpi-card audit-log-kpi-critical">
                        <div className="audit-log-kpi-icon">
                            <ShieldAlert size={20} />
                        </div>

                        <div className="audit-log-kpi-content">
                            <span>Security Events</span>
                            <strong>
                                {securityEvents + criticalEvents}
                            </strong>
                            <small>
                                {criticalEvents} critical event
                                {criticalEvents === 1 ? "" : "s"}
                            </small>
                        </div>
                    </div>
                </div>

                <section className="audit-log-filter-card">
                    <div className="audit-log-filter-heading">
                        <div>
                            <div className="audit-log-section-label">
                                ACTIVITY MONITOR
                            </div>

                            <h2>Audit Activity</h2>

                            <p>
                                Search and filter immutable system
                                activity records.
                            </p>
                        </div>

                        <div className="audit-log-result-count">
                            <span>{filteredLogs.length}</span>
                            records
                        </div>
                    </div>

                    <div className="audit-log-filter-grid">
                        <div className="audit-log-search-box">
                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search user, action, entity, reference..."
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setCurrentPage(1);
                                }}
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Clear search"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        <label className="audit-log-select">
                            <span>Action</span>

                            <div>
                                <select
                                    value={actionFilter}
                                    onChange={(event) =>
                                        handleFilterChange(
                                            setActionFilter,
                                            event.target.value
                                        )
                                    }
                                >
                                    {ACTIONS.map((action) => (
                                        <option
                                            value={action}
                                            key={action}
                                        >
                                            {action}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown size={15} />
                            </div>
                        </label>

                        <label className="audit-log-select">
                            <span>Module</span>

                            <div>
                                <select
                                    value={moduleFilter}
                                    onChange={(event) =>
                                        handleFilterChange(
                                            setModuleFilter,
                                            event.target.value
                                        )
                                    }
                                >
                                    {MODULES.map((module) => (
                                        <option
                                            value={module}
                                            key={module}
                                        >
                                            {module}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown size={15} />
                            </div>
                        </label>

                        <label className="audit-log-select">
                            <span>Severity</span>

                            <div>
                                <select
                                    value={severityFilter}
                                    onChange={(event) =>
                                        handleFilterChange(
                                            setSeverityFilter,
                                            event.target.value
                                        )
                                    }
                                >
                                    {SEVERITIES.map((severity) => (
                                        <option
                                            value={severity}
                                            key={severity}
                                        >
                                            {severity}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown size={15} />
                            </div>
                        </label>

                        <label className="audit-log-select">
                            <span>Date</span>

                            <div>
                                <select
                                    value={dateFilter}
                                    onChange={(event) =>
                                        handleFilterChange(
                                            setDateFilter,
                                            event.target.value
                                        )
                                    }
                                >
                                    {DATE_FILTERS.map((date) => (
                                        <option
                                            value={date}
                                            key={date}
                                        >
                                            {date}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown size={15} />
                            </div>
                        </label>

                        <button
                            type="button"
                            className="audit-log-filter-reset"
                            onClick={resetFilters}
                        >
                            <Filter size={16} />
                            Reset
                        </button>
                    </div>
                </section>

                <section className="audit-log-table-card">
                    <div className="audit-log-table-topbar">
                        <div>
                            <h2>Activity Records</h2>
                            <p>
                                System-generated records are read-only
                                and cannot be modified.
                            </p>
                        </div>

                        <div className="audit-log-integrity">
                            <ShieldCheck size={15} />
                            Immutable log
                        </div>
                    </div>

                    <div className="audit-log-table-wrap">
                        <table className="audit-log-table">
                            <thead>
                                <tr>
                                    <th>Activity</th>
                                    <th>User</th>
                                    <th>Module</th>
                                    <th>Entity</th>
                                    <th>Timestamp</th>
                                    <th>Severity</th>
                                    <th></th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleLogs.length > 0 ? (
                                    visibleLogs.map((log) => (
                                        <tr key={log.id}>
                                            <td>
                                                <div className="audit-log-activity-cell">
                                                    <div
                                                        className={`audit-log-action-icon ${getActionClass(
                                                            log.action
                                                        )}`}
                                                    >
                                                        <ActionIcon
                                                            action={
                                                                log.action
                                                            }
                                                        />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {log.action}
                                                        </strong>

                                                        <span>
                                                            {log.id}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="audit-log-user-cell">
                                                    <div className="audit-log-avatar">
                                                        {log.user
                                                            .split(" ")
                                                            .map(
                                                                (
                                                                    part
                                                                ) =>
                                                                    part[0]
                                                            )
                                                            .slice(
                                                                0,
                                                                2
                                                            )
                                                            .join("")
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {log.user}
                                                        </strong>

                                                        <span>
                                                            {log.email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="audit-log-module-badge">
                                                    {log.module}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="audit-log-entity-cell">
                                                    <strong>
                                                        {log.entity}
                                                    </strong>

                                                    <span>
                                                        {log.reference}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="audit-log-time-cell">
                                                    <strong>
                                                        {
                                                            log.timestamp.split(
                                                                " "
                                                            )[0]
                                                        }
                                                    </strong>

                                                    <span>
                                                        {
                                                            log.timestamp.split(
                                                                " "
                                                            )[1]
                                                        }
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span
                                                    className={`audit-log-severity-badge ${getSeverityClass(
                                                        log.severity
                                                    )}`}
                                                >
                                                    <span />
                                                    {log.severity}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="audit-log-view-button"
                                                    onClick={() =>
                                                        setSelectedLog(
                                                            log
                                                        )
                                                    }
                                                    aria-label={`View ${log.id}`}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="audit-log-empty-cell"
                                        >
                                            <div className="audit-log-empty-state">
                                                <div>
                                                    <Search size={22} />
                                                </div>

                                                <strong>
                                                    No activity records
                                                    found
                                                </strong>

                                                <span>
                                                    Try changing your
                                                    search or filter
                                                    criteria.
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={
                                                        resetFilters
                                                    }
                                                >
                                                    Clear filters
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="audit-log-pagination">
                        <div>
                            Showing{" "}
                            <strong>
                                {filteredLogs.length === 0
                                    ? 0
                                    : (currentPage - 1) *
                                          PAGE_SIZE +
                                      1}
                            </strong>{" "}
                            to{" "}
                            <strong>
                                {Math.min(
                                    currentPage * PAGE_SIZE,
                                    filteredLogs.length
                                )}
                            </strong>{" "}
                            of{" "}
                            <strong>
                                {filteredLogs.length}
                            </strong>{" "}
                            records
                        </div>

                        <div className="audit-log-pagination-buttons">
                            <button
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.max(1, page - 1)
                                    )
                                }
                            >
                                Previous
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((page) => (
                                <button
                                    type="button"
                                    key={page}
                                    className={
                                        currentPage === page
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setCurrentPage(page)
                                    }
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                disabled={
                                    currentPage === totalPages
                                }
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.min(
                                            totalPages,
                                            page + 1
                                        )
                                    )
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </section>

                <section className="audit-log-security-strip">
                    <div className="audit-log-security-icon">
                        <ShieldCheck size={20} />
                    </div>

                    <div className="audit-log-security-content">
                        <strong>
                            Audit integrity protected
                        </strong>

                        <span>
                            Audit records are designed as read-only
                            governance records. Critical and security
                            events are retained for administrative
                            review.
                        </span>
                    </div>

                    <div className="audit-log-security-stat">
                        <span>Critical</span>
                        <strong>{criticalEvents}</strong>
                    </div>

                    <div className="audit-log-security-stat">
                        <span>Warnings</span>
                        <strong>{warningEvents}</strong>
                    </div>
                </section>
            </div>

            {selectedLog && (
                <div
                    className="audit-log-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setSelectedLog(null);
                        }
                    }}
                >
                    <div className="audit-log-modal">
                        <div className="audit-log-modal-header">
                            <div className="audit-log-modal-title">
                                <div
                                    className={`audit-log-modal-action-icon ${getActionClass(
                                        selectedLog.action
                                    )}`}
                                >
                                    <ActionIcon
                                        action={selectedLog.action}
                                    />
                                </div>

                                <div>
                                    <span>
                                        ACTIVITY DETAILS
                                    </span>

                                    <h2>
                                        {selectedLog.id}
                                    </h2>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="audit-log-modal-close"
                                onClick={() =>
                                    setSelectedLog(null)
                                }
                                aria-label="Close details"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="audit-log-modal-status">
                            <span
                                className={`audit-log-action-pill ${getActionClass(
                                    selectedLog.action
                                )}`}
                            >
                                <ActionIcon
                                    action={
                                        selectedLog.action
                                    }
                                />

                                {selectedLog.action}
                            </span>

                            <span
                                className={`audit-log-severity-badge ${getSeverityClass(
                                    selectedLog.severity
                                )}`}
                            >
                                <span />
                                {selectedLog.severity}
                            </span>
                        </div>

                        <div className="audit-log-modal-description">
                            <div className="audit-log-description-icon">
                                <Info size={17} />
                            </div>

                            <p>
                                {selectedLog.description}
                            </p>
                        </div>

                        <div className="audit-log-detail-grid">
                            <div className="audit-log-detail-item">
                                <span>
                                    <User size={14} />
                                    User
                                </span>

                                <strong>
                                    {selectedLog.user}
                                </strong>

                                <small>
                                    {selectedLog.email}
                                </small>
                            </div>

                            <div className="audit-log-detail-item">
                                <span>
                                    <Activity size={14} />
                                    Module
                                </span>

                                <strong>
                                    {selectedLog.module}
                                </strong>

                                <small>
                                    {selectedLog.entity}
                                </small>
                            </div>

                            <div className="audit-log-detail-item">
                                <span>
                                    <FileText size={14} />
                                    Reference
                                </span>

                                <strong>
                                    {selectedLog.reference}
                                </strong>

                                <small>
                                    {selectedLog.entity}
                                </small>
                            </div>

                            <div className="audit-log-detail-item">
                                <span>
                                    <Clock3 size={14} />
                                    Timestamp
                                </span>

                                <strong>
                                    {selectedLog.timestamp
                                        .split(" ")
                                        .slice(0, 2)
                                        .join(" ")}
                                </strong>

                                <small>
                                    Application server time
                                </small>
                            </div>

                            <div className="audit-log-detail-item">
                                <span>
                                    <Laptop size={14} />
                                    Device
                                </span>

                                <strong>
                                    {selectedLog.device}
                                </strong>

                                <small>
                                    Client environment
                                </small>
                            </div>

                            <div className="audit-log-detail-item">
                                <span>
                                    <MapPin size={14} />
                                    Location
                                </span>

                                <strong>
                                    {selectedLog.location}
                                </strong>

                                <small>
                                    IP: {selectedLog.ip}
                                </small>
                            </div>
                        </div>

                        <div className="audit-log-metadata">
                            <div className="audit-log-metadata-label">
                                EVENT METADATA
                            </div>

                            <p>
                                {selectedLog.metadata}
                            </p>
                        </div>

                        <div className="audit-log-modal-footer">
                            <div>
                                <ShieldCheck size={15} />
                                Read-only governance record
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedLog(null)
                                }
                            >
                                <Check size={16} />
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div
                    className={`audit-log-toast audit-log-toast-${toast.type}`}
                >
                    {toast.type === "success" ? (
                        <CheckCircle2 size={18} />
                    ) : (
                        <AlertCircle size={18} />
                    )}

                    <span>{toast.message}</span>
                </div>
            )}
        </section>
    );
}

export default AuditLog;