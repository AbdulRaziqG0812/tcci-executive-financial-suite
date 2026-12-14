import { useMemo, useState } from "react";

import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    CircleDollarSign,
    Clock3,
    Download,
    Eye,
    FileBarChart2,
    FileText,
    Filter,
    Landmark,
    MoreHorizontal,
    Plus,
    RefreshCw,
    Search,
    Target,
    TrendingDown,
    TrendingUp,
    Users,
    WalletCards,
    X,
} from "lucide-react";

import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import "./Reports.css";

const currency = "PKR";

const monthlyData = [
    {
        month: "Jun",
        revenue: 1180000,
        expenses: 760000,
        profit: 420000,
    },
    {
        month: "Jul",
        revenue: 1320000,
        expenses: 810000,
        profit: 510000,
    },
    {
        month: "Aug",
        revenue: 1410000,
        expenses: 865000,
        profit: 545000,
    },
    {
        month: "Sep",
        revenue: 1520000,
        expenses: 920000,
        profit: 600000,
    },
    {
        month: "Oct",
        revenue: 1680000,
        expenses: 1010000,
        profit: 670000,
    },
    {
        month: "Nov",
        revenue: 1810000,
        expenses: 1120000,
        profit: 690000,
    },
];

const projectPerformance = [
    {
        id: 1,
        name: "AI Research Platform",
        department: "R&D",
        revenue: 5200000,
        expenses: 2860000,
        profit: 2340000,
        margin: 45,
        status: "Healthy",
    },
    {
        id: 2,
        name: "Digital Innovation Hub",
        department: "Innovation",
        revenue: 3980000,
        expenses: 2460000,
        profit: 1520000,
        margin: 38,
        status: "Healthy",
    },
    {
        id: 3,
        name: "Technology Transfer",
        department: "Commercial",
        revenue: 3140000,
        expenses: 2180000,
        profit: 960000,
        margin: 31,
        status: "Watch",
    },
    {
        id: 4,
        name: "Startup Acceleration",
        department: "Programs",
        revenue: 2260000,
        expenses: 1840000,
        profit: 420000,
        margin: 19,
        status: "Watch",
    },
];

const departmentPerformance = [
    {
        id: 1,
        department: "R&D",
        revenue: 5820000,
        expenses: 3180000,
        profit: 2640000,
        contribution: 34,
    },
    {
        id: 2,
        department: "Innovation",
        revenue: 4680000,
        expenses: 2920000,
        profit: 1760000,
        contribution: 27,
    },
    {
        id: 3,
        department: "Commercial",
        revenue: 3910000,
        expenses: 2760000,
        profit: 1150000,
        contribution: 19,
    },
    {
        id: 4,
        department: "Programs",
        revenue: 2840000,
        expenses: 2230000,
        profit: 610000,
        contribution: 12,
    },
];

const taxSummary = [
    {
        id: 1,
        type: "Income Tax",
        taxable: 4620000,
        estimated: 924000,
        paid: 710000,
        outstanding: 214000,
        status: "Pending",
    },
    {
        id: 2,
        type: "Sales Tax",
        taxable: 3180000,
        estimated: 572400,
        paid: 572400,
        outstanding: 0,
        status: "Paid",
    },
    {
        id: 3,
        type: "Withholding Tax",
        taxable: 1840000,
        estimated: 184000,
        paid: 132000,
        outstanding: 52000,
        status: "Pending",
    },
];

const reportTemplates = [
    {
        id: "financial-summary",
        title: "Financial Summary",
        description:
            "Executive snapshot of revenue, expenses, profitability and margins.",
        icon: FileBarChart2,
        accent: "blue",
    },
    {
        id: "project-performance",
        title: "Project Performance",
        description:
            "Compare project revenue, expenditure, profitability and contribution.",
        icon: BriefcaseBusiness,
        accent: "purple",
    },
    {
        id: "department-analysis",
        title: "Department Analysis",
        description:
            "Review department-level financial performance and contribution.",
        icon: Users,
        accent: "green",
    },
    {
        id: "tax-report",
        title: "Tax Report",
        description:
            "Summarize taxable amounts, liabilities, payments and outstanding exposure.",
        icon: Landmark,
        accent: "amber",
    },
];

const initialReports = [
    {
        id: 1,
        name: "November Executive Financial Report",
        type: "Financial Summary",
        period: "Nov 2026",
        generated: "02 Dec 2026",
        owner: "Finance Office",
        status: "Ready",
    },
    {
        id: 2,
        name: "Q4 Project Performance Review",
        type: "Project Performance",
        period: "Oct - Nov 2026",
        generated: "01 Dec 2026",
        owner: "Executive Office",
        status: "Ready",
    },
    {
        id: 3,
        name: "Department Contribution Report",
        type: "Department Analysis",
        period: "Nov 2026",
        generated: "30 Nov 2026",
        owner: "Finance Office",
        status: "Ready",
    },
    {
        id: 4,
        name: "Monthly Tax Exposure Report",
        type: "Tax Report",
        period: "Nov 2026",
        generated: "29 Nov 2026",
        owner: "Finance Office",
        status: "Ready",
    },
];

const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-PK", {
        maximumFractionDigits: 0,
    }).format(value);
};

const formatCompactCurrency = (value) => {
    if (value >= 1000000) {
        return `PKR ${(value / 1000000).toFixed(1)}M`;
    }

    if (value >= 1000) {
        return `PKR ${(value / 1000).toFixed(0)}K`;
    }

    return `PKR ${formatCurrency(value)}`;
};

function Reports() {
    const [reports, setReports] = useState(initialReports);

    const [dateRange, setDateRange] = useState("This Quarter");
    const [reportType, setReportType] = useState("All Reports");
    const [department, setDepartment] = useState("All Departments");
    const [project, setProject] = useState("All Projects");
    const [search, setSearch] = useState("");

    const [showFilters, setShowFilters] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    const [selectedReport, setSelectedReport] = useState(null);

    const [newReport, setNewReport] = useState({
        name: "",
        type: "Financial Summary",
        period: "This Quarter",
        owner: "Finance Office",
    });

    const totalRevenue = monthlyData.reduce(
        (sum, item) => sum + item.revenue,
        0
    );

    const totalExpenses = monthlyData.reduce(
        (sum, item) => sum + item.expenses,
        0
    );

    const totalProfit = totalRevenue - totalExpenses;

    const profitMargin = totalRevenue
        ? (totalProfit / totalRevenue) * 100
        : 0;

    const outstandingTax = taxSummary.reduce(
        (sum, item) => sum + item.outstanding,
        0
    );

    const filteredReports = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return reports.filter((report) => {
            const matchesType =
                reportType === "All Reports" ||
                report.type === reportType;

            const matchesSearch =
                !normalizedSearch ||
                report.name.toLowerCase().includes(normalizedSearch) ||
                report.type.toLowerCase().includes(normalizedSearch) ||
                report.owner.toLowerCase().includes(normalizedSearch);

            return matchesType && matchesSearch;
        });
    }, [reports, reportType, search]);

    const handleViewReport = (report) => {
        setSelectedReport(report);
        setShowDetailsModal(true);
    };

    const handleGenerateReport = () => {
        if (!newReport.name.trim()) {
            return;
        }

        const generatedReport = {
            id: Date.now(),
            name: newReport.name.trim(),
            type: newReport.type,
            period: newReport.period,
            generated: "03 Dec 2026",
            owner: newReport.owner,
            status: "Ready",
        };

        setReports((current) => [generatedReport, ...current]);

        setNewReport({
            name: "",
            type: "Financial Summary",
            period: "This Quarter",
            owner: "Finance Office",
        });

        setShowCreateModal(false);
    };

    const handleDeleteReport = (id) => {
        setReports((current) =>
            current.filter((report) => report.id !== id)
        );

        if (selectedReport?.id === id) {
            setSelectedReport(null);
            setShowDetailsModal(false);
        }
    };

    const handleExport = (report) => {
        const content = [
            `TCCI Executive Financial Suite`,
            `Report: ${report.name}`,
            `Type: ${report.type}`,
            `Period: ${report.period}`,
            `Generated: ${report.generated}`,
            `Owner: ${report.owner}`,
            ``,
            `Revenue: PKR ${formatCurrency(totalRevenue)}`,
            `Expenses: PKR ${formatCurrency(totalExpenses)}`,
            `Net Profit: PKR ${formatCurrency(totalProfit)}`,
            `Profit Margin: ${profitMargin.toFixed(1)}%`,
        ].join("\n");

        const blob = new Blob([content], {
            type: "text/plain;charset=utf-8",
        });

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = `${report.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}.txt`;

        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        URL.revokeObjectURL(url);
    };

    const handleResetFilters = () => {
        setDateRange("This Quarter");
        setReportType("All Reports");
        setDepartment("All Departments");
        setProject("All Projects");
        setSearch("");
    };

    return (
        <div className="reports-page">
            <div className="reports-background-orb reports-orb-one" />
            <div className="reports-background-orb reports-orb-two" />

            <div className="reports-container">
                <section className="reports-hero">
                    <div className="reports-hero-content">
                        <div className="reports-eyebrow">
                            <span className="reports-eyebrow-dot" />
                            EXECUTIVE ANALYTICS
                        </div>

                        <h1>Financial Reports</h1>

                        <p>
                            Turn financial activity into clear executive
                            insights across revenue, expenses, projects,
                            departments and tax exposure.
                        </p>

                        <div className="reports-hero-meta">
                            <span>
                                <CalendarDays size={15} />
                                {dateRange}
                            </span>

                            <span>
                                <Activity size={15} />
                                Updated 03 Dec 2026
                            </span>

                            <span>
                                <CircleDollarSign size={15} />
                                {currency}
                            </span>
                        </div>
                    </div>

                    <div className="reports-hero-actions">
                        <button
                            type="button"
                            className="reports-secondary-button"
                            onClick={handleResetFilters}
                        >
                            <RefreshCw size={17} />
                            Reset
                        </button>

                        <button
                            type="button"
                            className="reports-primary-button"
                            onClick={() => setShowCreateModal(true)}
                        >
                            <Plus size={18} />
                            Generate Report
                        </button>
                    </div>
                </section>

                <section className="reports-filter-bar">
                    <div className="reports-filter-main">
                        <div className="reports-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search reports..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <div className="reports-select-wrap">
                            <CalendarDays size={16} />

                            <select
                                value={dateRange}
                                onChange={(event) =>
                                    setDateRange(event.target.value)
                                }
                            >
                                <option>Today</option>
                                <option>This Week</option>
                                <option>This Month</option>
                                <option>Last Month</option>
                                <option>This Quarter</option>
                                <option>Last Quarter</option>
                                <option>Year to Date</option>
                                <option>Last Year</option>
                            </select>

                            <ChevronDown size={15} />
                        </div>

                        <button
                            type="button"
                            className={`reports-filter-toggle ${
                                showFilters ? "is-active" : ""
                            }`}
                            onClick={() =>
                                setShowFilters((current) => !current)
                            }
                        >
                            <Filter size={17} />
                            Filters
                        </button>
                    </div>

                    {showFilters && (
                        <div className="reports-filter-panel">
                            <div className="reports-field">
                                <label>Report Type</label>

                                <select
                                    value={reportType}
                                    onChange={(event) =>
                                        setReportType(event.target.value)
                                    }
                                >
                                    <option>All Reports</option>
                                    <option>Financial Summary</option>
                                    <option>Project Performance</option>
                                    <option>Department Analysis</option>
                                    <option>Tax Report</option>
                                </select>
                            </div>

                            <div className="reports-field">
                                <label>Department</label>

                                <select
                                    value={department}
                                    onChange={(event) =>
                                        setDepartment(event.target.value)
                                    }
                                >
                                    <option>All Departments</option>
                                    <option>R&D</option>
                                    <option>Innovation</option>
                                    <option>Commercial</option>
                                    <option>Programs</option>
                                </select>
                            </div>

                            <div className="reports-field">
                                <label>Project</label>

                                <select
                                    value={project}
                                    onChange={(event) =>
                                        setProject(event.target.value)
                                    }
                                >
                                    <option>All Projects</option>
                                    <option>AI Research Platform</option>
                                    <option>Digital Innovation Hub</option>
                                    <option>Technology Transfer</option>
                                    <option>Startup Acceleration</option>
                                </select>
                            </div>
                        </div>
                    )}
                </section>

                <section className="reports-kpi-grid">
                    <article className="reports-kpi-card reports-kpi-revenue">
                        <div className="reports-kpi-top">
                            <span className="reports-kpi-icon">
                                <ArrowUpRight size={19} />
                            </span>

                            <span className="reports-kpi-badge positive">
                                +12.8%
                            </span>
                        </div>

                        <span className="reports-kpi-label">
                            Total Revenue
                        </span>

                        <strong>
                            {formatCompactCurrency(totalRevenue)}
                        </strong>

                        <div className="reports-kpi-foot">
                            <TrendingUp size={15} />
                            vs previous period
                        </div>
                    </article>

                    <article className="reports-kpi-card reports-kpi-expenses">
                        <div className="reports-kpi-top">
                            <span className="reports-kpi-icon">
                                <ArrowDownRight size={19} />
                            </span>

                            <span className="reports-kpi-badge warning">
                                +7.4%
                            </span>
                        </div>

                        <span className="reports-kpi-label">
                            Total Expenses
                        </span>

                        <strong>
                            {formatCompactCurrency(totalExpenses)}
                        </strong>

                        <div className="reports-kpi-foot">
                            <TrendingDown size={15} />
                            controlled spending
                        </div>
                    </article>

                    <article className="reports-kpi-card reports-kpi-profit">
                        <div className="reports-kpi-top">
                            <span className="reports-kpi-icon">
                                <CircleDollarSign size={19} />
                            </span>

                            <span className="reports-kpi-badge positive">
                                +18.2%
                            </span>
                        </div>

                        <span className="reports-kpi-label">
                            Net Profit
                        </span>

                        <strong>
                            {formatCompactCurrency(totalProfit)}
                        </strong>

                        <div className="reports-kpi-foot">
                            <Activity size={15} />
                            operating result
                        </div>
                    </article>

                    <article className="reports-kpi-card reports-kpi-margin">
                        <div className="reports-kpi-top">
                            <span className="reports-kpi-icon">
                                <Target size={19} />
                            </span>

                            <span className="reports-kpi-badge positive">
                                +2.1 pts
                            </span>
                        </div>

                        <span className="reports-kpi-label">
                            Profit Margin
                        </span>

                        <strong>{profitMargin.toFixed(1)}%</strong>

                        <div className="reports-kpi-foot">
                            <CheckCircle2 size={15} />
                            above target
                        </div>
                    </article>
                </section>

                <section className="reports-main-grid">
                    <article className="reports-panel reports-performance-panel">
                        <div className="reports-panel-header">
                            <div>
                                <span className="reports-panel-kicker">
                                    PERFORMANCE TREND
                                </span>

                                <h2>Revenue vs Expenses</h2>

                                <p>
                                    Six-month financial performance overview.
                                </p>
                            </div>

                            <div className="reports-chart-legend">
                                <span>
                                    <i className="legend-revenue" />
                                    Revenue
                                </span>

                                <span>
                                    <i className="legend-expense" />
                                    Expenses
                                </span>
                            </div>
                        </div>

                        <div className="reports-chart">
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >
                                <LineChart
                                    data={monthlyData}
                                    margin={{
                                        top: 15,
                                        right: 15,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tickMargin={10}
                                    />

                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(value) =>
                                            `${(value / 1000000).toFixed(1)}M`
                                        }
                                        width={45}
                                    />

                                    <Tooltip
                                        formatter={(value) =>
                                            `PKR ${formatCurrency(value)}`
                                        }
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="var(--report-chart-revenue)"
                                        strokeWidth={3}
                                        dot={false}
                                        fill="none"
                                        isAnimationActive={false}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="expenses"
                                        stroke="var(--report-chart-expense)"
                                        strokeWidth={3}
                                        dot={false}
                                        fill="none"
                                        isAnimationActive={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="reports-performance-footer">
                            <div>
                                <span>Average Monthly Revenue</span>
                                <strong>
                                    {formatCompactCurrency(
                                        totalRevenue / monthlyData.length
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Average Monthly Expenses</span>
                                <strong>
                                    {formatCompactCurrency(
                                        totalExpenses / monthlyData.length
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Average Monthly Profit</span>
                                <strong>
                                    {formatCompactCurrency(
                                        totalProfit / monthlyData.length
                                    )}
                                </strong>
                            </div>
                        </div>
                    </article>

                    <article className="reports-panel reports-insight-panel">
                        <div className="reports-panel-header">
                            <div>
                                <span className="reports-panel-kicker">
                                    EXECUTIVE SIGNALS
                                </span>

                                <h2>Financial Insights</h2>

                                <p>Key movements requiring attention.</p>
                            </div>

                            <Activity size={20} />
                        </div>

                        <div className="reports-insight-list">
                            <div className="reports-insight-item positive">
                                <span className="reports-insight-icon">
                                    <TrendingUp size={17} />
                                </span>

                                <div>
                                    <strong>Revenue momentum</strong>

                                    <p>
                                        Revenue has increased consistently
                                        across the last six reporting months.
                                    </p>
                                </div>
                            </div>

                            <div className="reports-insight-item warning">
                                <span className="reports-insight-icon">
                                    <TrendingUp size={17} />
                                </span>

                                <div>
                                    <strong>Expense pressure</strong>

                                    <p>
                                        Operating expenses are rising but
                                        remain below revenue growth.
                                    </p>
                                </div>
                            </div>

                            <div className="reports-insight-item neutral">
                                <span className="reports-insight-icon">
                                    <Landmark size={17} />
                                </span>

                                <div>
                                    <strong>Tax exposure</strong>

                                    <p>
                                        Outstanding tax exposure is currently{" "}
                                        {formatCompactCurrency(outstandingTax)}.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </article>
                </section>

                <section className="reports-section">
                    <div className="reports-section-heading">
                        <div>
                            <span className="reports-panel-kicker">
                                ANALYTICS
                            </span>

                            <h2>Performance Breakdown</h2>

                            <p>
                                Compare financial performance across projects
                                and departments.
                            </p>
                        </div>
                    </div>

                    <div className="reports-breakdown-grid">
                        <article className="reports-panel reports-table-panel">
                            <div className="reports-panel-header compact">
                                <div>
                                    <h2>Project Performance</h2>
                                    <p>
                                        Revenue and profitability by project.
                                    </p>
                                </div>

                                <BriefcaseBusiness size={20} />
                            </div>

                            <div className="reports-table-wrap">
                                <table className="reports-table">
                                    <thead>
                                        <tr>
                                            <th>Project</th>
                                            <th>Revenue</th>
                                            <th>Expenses</th>
                                            <th>Margin</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {projectPerformance.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <div className="reports-primary-cell">
                                                        <strong>
                                                            {item.name}
                                                        </strong>

                                                        <span>
                                                            {item.department}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    {formatCompactCurrency(
                                                        item.revenue
                                                    )}
                                                </td>

                                                <td>
                                                    {formatCompactCurrency(
                                                        item.expenses
                                                    )}
                                                </td>

                                                <td>
                                                    <span className="reports-margin-value">
                                                        {item.margin}%
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`reports-status ${
                                                            item.status ===
                                                            "Healthy"
                                                                ? "healthy"
                                                                : "watch"
                                                        }`}
                                                    >
                                                        {item.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </article>

                        <article className="reports-panel reports-table-panel">
                            <div className="reports-panel-header compact">
                                <div>
                                    <h2>Department Analysis</h2>
                                    <p>
                                        Financial contribution by department.
                                    </p>
                                </div>

                                <Users size={20} />
                            </div>

                            <div className="reports-department-list">
                                {departmentPerformance.map((item) => (
                                    <div
                                        className="reports-department-item"
                                        key={item.id}
                                    >
                                        <div className="reports-department-top">
                                            <div>
                                                <strong>
                                                    {item.department}
                                                </strong>

                                                <span>
                                                    {formatCompactCurrency(
                                                        item.profit
                                                    )}{" "}
                                                    profit
                                                </span>
                                            </div>

                                            <strong>
                                                {item.contribution}%
                                            </strong>
                                        </div>

                                        <div className="reports-progress">
                                            <span
                                                style={{
                                                    width: `${Math.min(
                                                        item.contribution *
                                                            2.5,
                                                        100
                                                    )}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="reports-department-meta">
                                            <span>
                                                Revenue{" "}
                                                {formatCompactCurrency(
                                                    item.revenue
                                                )}
                                            </span>

                                            <span>
                                                Expenses{" "}
                                                {formatCompactCurrency(
                                                    item.expenses
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </article>
                    </div>
                </section>

                <section className="reports-section">
                    <div className="reports-section-heading">
                        <div>
                            <span className="reports-panel-kicker">
                                TAX & LIQUIDITY
                            </span>

                            <h2>Financial Exposure</h2>

                            <p>
                                Snapshot of tax obligations and reporting
                                exposure.
                            </p>
                        </div>
                    </div>

                    <div className="reports-exposure-grid">
                        <article className="reports-panel reports-tax-panel">
                            <div className="reports-panel-header compact">
                                <div>
                                    <h2>Tax Summary</h2>

                                    <p>
                                        Current estimated tax position by
                                        category.
                                    </p>
                                </div>

                                <Landmark size={20} />
                            </div>

                            <div className="reports-table-wrap">
                                <table className="reports-table">
                                    <thead>
                                        <tr>
                                            <th>Tax Type</th>
                                            <th>Taxable</th>
                                            <th>Estimated</th>
                                            <th>Paid</th>
                                            <th>Outstanding</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {taxSummary.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <div className="reports-primary-cell">
                                                        <strong>
                                                            {item.type}
                                                        </strong>

                                                        <span>
                                                            {item.status}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    {formatCompactCurrency(
                                                        item.taxable
                                                    )}
                                                </td>

                                                <td>
                                                    {formatCompactCurrency(
                                                        item.estimated
                                                    )}
                                                </td>

                                                <td>
                                                    {formatCompactCurrency(
                                                        item.paid
                                                    )}
                                                </td>

                                                <td>
                                                    <strong
                                                        className={
                                                            item.outstanding >
                                                            0
                                                                ? "reports-outstanding"
                                                                : "reports-paid"
                                                        }
                                                    >
                                                        {formatCompactCurrency(
                                                            item.outstanding
                                                        )}
                                                    </strong>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </article>

                        <article className="reports-panel reports-cash-panel">
                            <div className="reports-cash-icon">
                                <WalletCards size={22} />
                            </div>

                            <span className="reports-panel-kicker">
                                CASH FLOW SNAPSHOT
                            </span>

                            <h2>Operating Cash Position</h2>

                            <strong className="reports-cash-value">
                                PKR 4.82M
                            </strong>

                            <p>
                                Demonstration value for the executive report
                                interface. Connect this card to the approved
                                cash/bank data source before using it for
                                decision-making.
                            </p>

                            <div className="reports-cash-stats">
                                <div>
                                    <span>Operating Inflow</span>
                                    <strong>PKR 1.81M</strong>
                                </div>

                                <div>
                                    <span>Operating Outflow</span>
                                    <strong>PKR 1.12M</strong>
                                </div>
                            </div>

                            <div className="reports-cash-note">
                                <Clock3 size={15} />
                                Cash runway is not inferred from P&L data.
                            </div>
                        </article>
                    </div>
                </section>

                <section className="reports-section">
                    <div className="reports-section-heading reports-heading-with-action">
                        <div>
                            <span className="reports-panel-kicker">
                                REPORT LIBRARY
                            </span>

                            <h2>Generated Reports</h2>

                            <p>
                                Open, export or manage previously generated
                                financial reports.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="reports-outline-button"
                            onClick={() => setShowCreateModal(true)}
                        >
                            <Plus size={17} />
                            New Report
                        </button>
                    </div>

                    <div className="reports-library-grid">
                        {filteredReports.map((report) => (
                            <article
                                className="reports-library-card"
                                key={report.id}
                            >
                                <div className="reports-library-top">
                                    <span className="reports-library-icon">
                                        <FileText size={19} />
                                    </span>

                                    <button
                                        type="button"
                                        className="reports-icon-button"
                                        title="Delete report"
                                        onClick={() =>
                                            handleDeleteReport(report.id)
                                        }
                                    >
                                        <MoreHorizontal size={18} />
                                    </button>
                                </div>

                                <div className="reports-library-content">
                                    <span className="reports-library-type">
                                        {report.type}
                                    </span>

                                    <h3>{report.name}</h3>

                                    <div className="reports-library-meta">
                                        <span>{report.period}</span>
                                        <span>{report.generated}</span>
                                    </div>
                                </div>

                                <div className="reports-library-footer">
                                    <span>
                                        <Users size={14} />
                                        {report.owner}
                                    </span>

                                    <span className="reports-ready">
                                        <CheckCircle2 size={14} />
                                        {report.status}
                                    </span>
                                </div>

                                <div className="reports-library-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleViewReport(report)
                                        }
                                    >
                                        <Eye size={16} />
                                        View
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleExport(report)
                                        }
                                    >
                                        <Download size={16} />
                                        Export
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    {filteredReports.length === 0 && (
                        <div className="reports-empty-state">
                            <FileText size={30} />

                            <h3>No reports found</h3>

                            <p>
                                Try changing your search or report type
                                filters.
                            </p>
                        </div>
                    )}
                </section>

                <section className="reports-template-section">
                    <div className="reports-section-heading">
                        <div>
                            <span className="reports-panel-kicker">
                                QUICK START
                            </span>

                            <h2>Report Templates</h2>

                            <p>
                                Generate an executive-ready report from a
                                predefined financial view.
                            </p>
                        </div>
                    </div>

                    <div className="reports-template-grid">
                        {reportTemplates.map((template) => {
                            const Icon = template.icon;

                            return (
                                <button
                                    type="button"
                                    className={`reports-template-card ${template.accent}`}
                                    key={template.id}
                                    onClick={() => {
                                        setNewReport({
                                            name: template.title,
                                            type: template.title,
                                            period: dateRange,
                                            owner: "Finance Office",
                                        });

                                        setShowCreateModal(true);
                                    }}
                                >
                                    <span className="reports-template-icon">
                                        <Icon size={21} />
                                    </span>

                                    <span className="reports-template-copy">
                                        <strong>{template.title}</strong>

                                        <span>{template.description}</span>
                                    </span>

                                    <ArrowUpRight size={18} />
                                </button>
                            );
                        })}
                    </div>
                </section>
            </div>

            {showCreateModal && (
                <div
                    className="reports-modal-backdrop"
                    onMouseDown={() => setShowCreateModal(false)}
                >
                    <div
                        className="reports-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="reports-modal-header">
                            <div>
                                <span className="reports-panel-kicker">
                                    REPORT GENERATOR
                                </span>

                                <h2>Generate Financial Report</h2>

                                <p>
                                    Create a report using the selected
                                    financial period and reporting view.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="reports-modal-close"
                                onClick={() =>
                                    setShowCreateModal(false)
                                }
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="reports-modal-body">
                            <div className="reports-form-group reports-form-full">
                                <label>Report Name</label>

                                <input
                                    type="text"
                                    placeholder="e.g. December Executive Report"
                                    value={newReport.name}
                                    onChange={(event) =>
                                        setNewReport((current) => ({
                                            ...current,
                                            name: event.target.value,
                                        }))
                                    }
                                />
                            </div>

                            <div className="reports-form-grid">
                                <div className="reports-form-group">
                                    <label>Report Type</label>

                                    <select
                                        value={newReport.type}
                                        onChange={(event) =>
                                            setNewReport((current) => ({
                                                ...current,
                                                type: event.target.value,
                                            }))
                                        }
                                    >
                                        <option>
                                            Financial Summary
                                        </option>
                                        <option>
                                            Project Performance
                                        </option>
                                        <option>
                                            Department Analysis
                                        </option>
                                        <option>Tax Report</option>
                                    </select>
                                </div>

                                <div className="reports-form-group">
                                    <label>Reporting Period</label>

                                    <select
                                        value={newReport.period}
                                        onChange={(event) =>
                                            setNewReport((current) => ({
                                                ...current,
                                                period: event.target.value,
                                            }))
                                        }
                                    >
                                        <option>This Month</option>
                                        <option>Last Month</option>
                                        <option>This Quarter</option>
                                        <option>Last Quarter</option>
                                        <option>Year to Date</option>
                                        <option>Last Year</option>
                                    </select>
                                </div>
                            </div>

                            <div className="reports-form-group reports-form-full">
                                <label>Report Owner</label>

                                <select
                                    value={newReport.owner}
                                    onChange={(event) =>
                                        setNewReport((current) => ({
                                            ...current,
                                            owner: event.target.value,
                                        }))
                                    }
                                >
                                    <option>Finance Office</option>
                                    <option>Executive Office</option>
                                    <option>Administration</option>
                                </select>
                            </div>
                        </div>

                        <div className="reports-modal-footer">
                            <button
                                type="button"
                                className="reports-secondary-button"
                                onClick={() =>
                                    setShowCreateModal(false)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="reports-primary-button"
                                onClick={handleGenerateReport}
                                disabled={!newReport.name.trim()}
                            >
                                <FileBarChart2 size={17} />
                                Generate Report
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDetailsModal && selectedReport && (
                <div
                    className="reports-modal-backdrop"
                    onMouseDown={() => setShowDetailsModal(false)}
                >
                    <div
                        className="reports-modal reports-detail-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="reports-modal-header">
                            <div>
                                <span className="reports-panel-kicker">
                                    REPORT DETAILS
                                </span>

                                <h2>{selectedReport.name}</h2>

                                <p>
                                    {selectedReport.type} ·{" "}
                                    {selectedReport.period}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="reports-modal-close"
                                onClick={() =>
                                    setShowDetailsModal(false)
                                }
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="reports-detail-summary">
                            <div>
                                <span>Revenue</span>
                                <strong>
                                    {formatCompactCurrency(totalRevenue)}
                                </strong>
                            </div>

                            <div>
                                <span>Expenses</span>
                                <strong>
                                    {formatCompactCurrency(totalExpenses)}
                                </strong>
                            </div>

                            <div>
                                <span>Net Profit</span>
                                <strong>
                                    {formatCompactCurrency(totalProfit)}
                                </strong>
                            </div>

                            <div>
                                <span>Margin</span>
                                <strong>
                                    {profitMargin.toFixed(1)}%
                                </strong>
                            </div>
                        </div>

                        <div className="reports-detail-information">
                            <div>
                                <span>Generated</span>
                                <strong>
                                    {selectedReport.generated}
                                </strong>
                            </div>

                            <div>
                                <span>Owner</span>
                                <strong>{selectedReport.owner}</strong>
                            </div>

                            <div>
                                <span>Status</span>
                                <strong className="reports-ready">
                                    <CheckCircle2 size={15} />
                                    {selectedReport.status}
                                </strong>
                            </div>
                        </div>

                        <div className="reports-modal-footer">
                            <button
                                type="button"
                                className="reports-secondary-button"
                                onClick={() =>
                                    setShowDetailsModal(false)
                                }
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="reports-primary-button"
                                onClick={() =>
                                    handleExport(selectedReport)
                                }
                            >
                                <Download size={17} />
                                Export Report
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Reports;