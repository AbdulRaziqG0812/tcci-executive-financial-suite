import { useMemo, useState } from "react";

import {
    Activity,
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Bell,
    CalendarDays,
    ChevronDown,
    CircleDollarSign,
    Clock3,
    Download,
    FileText,
    Filter,
    Landmark,
    Layers3,
    MoreHorizontal,
    RefreshCw,
    Search,
    ShieldCheck,
    Sparkles,
    Target,
    TrendingDown,
    TrendingUp,
    WalletCards,
    X,
} from "lucide-react";

import {
    Area,
    AreaChart,
    CartesianGrid,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { useNavigate } from "react-router-dom";

import { executiveOverviewData } from "../../data/executiveOverviewData";

import "./ExecutiveOverview.css";


/* =========================================================
   FORMATTERS
========================================================= */

const formatMoney = (value) => {
    return new Intl.NumberFormat("en-PK", {
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
};


const formatCompactMoney = (
    value,
    currency = "PKR"
) => {
    const amount = Number(value) || 0;

    if (amount >= 1000000) {
        return `${currency} ${(amount / 1000000).toFixed(1)}M`;
    }

    if (amount >= 1000) {
        return `${currency} ${(amount / 1000).toFixed(0)}K`;
    }

    return `${currency} ${formatMoney(amount)}`;
};


/* =========================================================
   CHART TOOLTIP
========================================================= */

function CustomChartTooltip({
    active,
    payload,
    label,
}) {
    if (!active || !payload?.length) {
        return null;
    }

    const currency =
        executiveOverviewData.currency || "PKR";

    return (
        <div className="executive-chart-tooltip">
            <div className="tooltip-header">
                <span>{label} 2026</span>

                <span className="tooltip-live-dot" />
            </div>

            <div className="tooltip-divider" />

            {payload.map((item) => (
                <div
                    className="tooltip-row"
                    key={item.dataKey}
                >
                    <span className="tooltip-label">
                        <span
                            className={`tooltip-marker ${item.dataKey}`}
                        />

                        {item.name}
                    </span>

                    <strong>
                        {currency}{" "}
                        {formatMoney(item.value)}
                    </strong>
                </div>
            ))}
        </div>
    );
}


/* =========================================================
   KPI CARD
========================================================= */

function KpiCard({
    icon: Icon,
    label,
    value,
    subtitle,
    trend,
    trendLabel,
    accent,
    footer,
}) {
    const positive = Number(trend) >= 0;

    return (
        <article
            className={`executive-kpi-card ${accent}`}
        >
            <div className="kpi-card-top">
                <div className="kpi-icon">
                    <Icon
                        size={19}
                        strokeWidth={1.8}
                    />
                </div>

                <button
                    className="kpi-menu"
                    type="button"
                    aria-label={`${label} options`}
                >
                    <MoreHorizontal size={17} />
                </button>
            </div>

            <div className="kpi-label">
                {label}
            </div>

            <div className="kpi-value">
                {value}
            </div>

            <div className="kpi-subtitle">
                {subtitle}
            </div>

            <div className="kpi-bottom">
                <div
                    className={`kpi-trend ${
                        positive
                            ? "positive"
                            : "negative"
                    }`}
                >
                    {positive ? (
                        <ArrowUpRight size={13} />
                    ) : (
                        <ArrowDownRight size={13} />
                    )}

                    <strong>
                        {Math.abs(
                            Number(trend) || 0
                        ).toFixed(1)}
                        %
                    </strong>

                    <span>
                        {trendLabel}
                    </span>
                </div>

                {footer && (
                    <span className="kpi-footer">
                        {footer}
                    </span>
                )}
            </div>
        </article>
    );
}


/* =========================================================
   EXECUTIVE OVERVIEW
========================================================= */

function ExecutiveOverview() {
    const navigate = useNavigate();

    const currency =
        executiveOverviewData.currency || "PKR";


    /* =====================================================
       STATE
    ===================================================== */

    const [period, setPeriod] =
        useState("This Month");

    const [department, setDepartment] =
        useState("All Departments");

    const [project, setProject] =
        useState("All Projects");

    const [showFilters, setShowFilters] =
        useState(false);

    const [refreshing, setRefreshing] =
        useState(false);


    /* =====================================================
       PERIOD MAP
    ===================================================== */

    const periodKeyMap = {
        "This Month": "month",
        "This Quarter": "quarter",
        "Year to Date": "ytd",
    };


    const selectedPeriod =
        executiveOverviewData.periods?.[
            periodKeyMap[period]
        ] ||
        executiveOverviewData.periods?.month ||
        {
            label: "This Month",
            revenue: 0,
            expenses: 0,
            netProfit: 0,
            profitMargin: 0,
            cashRunway: 0,
        };


    /* =====================================================
       FILTER DATA
    ===================================================== */

    const departments =
        executiveOverviewData.filters
            ?.departments || [
            "All Departments",
        ];

    const projectOptions =
        executiveOverviewData.filters
            ?.projects || [
            "All Projects",
        ];


    /* =====================================================
       PROJECT DATA
========================================================= */

    const budgetAlerts =
        executiveOverviewData.budgetAlerts || [];


    /*
     * Current demo data does not contain a department
     * property inside each project alert.
     *
     * Therefore department filtering is kept UI-ready
     * without incorrectly hiding project data.
     */
    const filteredProjects =
        useMemo(() => {
            let projects = [
                ...budgetAlerts,
            ];

            if (
                project !==
                "All Projects"
            ) {
                projects =
                    projects.filter(
                        (item) =>
                            item.project ===
                            project
                    );
            }

            return projects;
        }, [
            project,
            budgetAlerts,
        ]);


    /* =====================================================
       PROJECT ALERTS
    ===================================================== */

    const projectAlerts =
        filteredProjects.filter(
            (item) =>
                Number(
                    item.utilization || 0
                ) >= 80
        );


    const criticalProjectCount =
        filteredProjects.filter(
            (item) =>
                String(
                    item.level || ""
                ).toLowerCase() ===
                "critical"
        ).length;


    const warningProjectCount =
        filteredProjects.filter(
            (item) =>
                String(
                    item.level || ""
                ).toLowerCase() ===
                "warning"
        ).length;


    /* =====================================================
       CHART DATA
    ===================================================== */

    const chartData =
        useMemo(() => {
            const source =
                executiveOverviewData.chartData ||
                [];

            if (
                period ===
                "This Month"
            ) {
                return source.slice(-6);
            }

            if (
                period ===
                "This Quarter"
            ) {
                return source.slice(-6);
            }

            return source;
        }, [period]);


    /* =====================================================
       CHART SUMMARY
    ===================================================== */

    const chartSummary =
        useMemo(() => {
            return chartData.reduce(
                (summary, item) => {
                    summary.income +=
                        Number(
                            item.income || 0
                        );

                    summary.expenses +=
                        Number(
                            item.expenses || 0
                        );

                    summary.net +=
                        Number(
                            item.net || 0
                        );

                    return summary;
                },
                {
                    income: 0,
                    expenses: 0,
                    net: 0,
                }
            );
        }, [chartData]);


    /* =====================================================
       TAX
    ===================================================== */

    const taxSnapshot =
        executiveOverviewData.taxSnapshot ||
        {
            estimatedTaxReserve: 0,
            taxCollected: 0,
            taxPaid: 0,
            effectiveRate: 0,
            basis: "",
        };


    const taxNetPosition =
        Number(
            taxSnapshot.taxCollected || 0
        ) -
        Number(
            taxSnapshot.taxPaid || 0
        );


    /* =====================================================
       ACTIVITY
    ===================================================== */

    const recentActivity =
        executiveOverviewData
            .recentActivity || [];


    /* =====================================================
       INSIGHTS
    ===================================================== */

    const insights =
        executiveOverviewData.insights || [];


    const primaryInsight =
        insights.find(
            (item) =>
                item.type ===
                "positive"
        ) ||
        insights[0];


    const warningInsight =
        insights.find(
            (item) =>
                item.type ===
                "warning"
        );


    const taxInsight =
        insights.find(
            (item) =>
                item.type ===
                "tax"
        );


    /* =====================================================
       REFRESH
    ===================================================== */

    const handleRefresh = () => {
        if (refreshing) {
            return;
        }

        setRefreshing(true);

        window.setTimeout(() => {
            setRefreshing(false);
        }, 550);
    };


    /* =====================================================
       CLEAR FILTERS
    ===================================================== */

    const handleClearFilters = () => {
        setPeriod("This Month");

        setDepartment(
            "All Departments"
        );

        setProject(
            "All Projects"
        );
    };


    /* =====================================================
       ACTIVE FILTER CHECK
    ===================================================== */

    const hasActiveFilters =
        department !==
            "All Departments" ||
        project !==
            "All Projects";


    /* =====================================================
       NAVIGATION HELPERS
    ===================================================== */

    const openReports = () => {
        navigate("/reports");
    };


    const openProjects = () => {
        navigate("/projects");
    };


    const openTaxCentre = () => {
        navigate("/tax-centre");
    };


    const openTransactions = () => {
        navigate("/transactions");
    };


    /* =====================================================
       RETURN
    ===================================================== */

    return (
        <main className="executive-overview-page">

            {/* =================================================
                HERO
            ================================================= */}

            <section className="executive-hero">
                <div className="hero-content">

                    <div className="executive-eyebrow">
                        <span className="eyebrow-pulse" />

                        EXECUTIVE FINANCIAL INTELLIGENCE
                    </div>

                    <h1>
                        Financial Overview
                        <span className="title-gradient">
                            .
                        </span>
                    </h1>

                    <p>
                        A real-time executive view of
                        financial performance, profitability,
                        projects and risk indicators.
                    </p>

                </div>


                <div className="hero-actions">

                    <div className="freshness-pill">

                        <span className="freshness-dot" />

                        <div>
                            <small>
                                DATA FRESHNESS
                            </small>

                            <strong>
                                Updated{" "}
                                {
                                    executiveOverviewData.lastUpdated ||
                                    "Recently"
                                }
                            </strong>
                        </div>

                    </div>


                    <button
                        type="button"
                        className={`hero-icon-button ${
                            refreshing
                                ? "is-refreshing"
                                : ""
                        }`}
                        onClick={
                            handleRefresh
                        }
                        aria-label="Refresh dashboard"
                        title="Refresh dashboard"
                    >
                        <RefreshCw size={17} />
                    </button>


                    <button
                        type="button"
                        className="hero-icon-button"
                        aria-label="Notifications"
                        title="Notifications"
                    >
                        <Bell size={17} />

                        <span className="notification-dot" />
                    </button>

                </div>

            </section>


            {/* =================================================
                FILTER BAR
            ================================================= */}

            <section className="executive-filter-panel">

                <div className="filter-panel-left">

                    <div className="filter-title">
                        <Filter size={16} />

                        <span>
                            Executive Filters
                        </span>
                    </div>


                    <div className="filter-divider" />


                    <div className="period-selector">

                        <CalendarDays size={15} />

                        <select
                            value={period}
                            onChange={(event) =>
                                setPeriod(
                                    event.target.value
                                )
                            }
                            aria-label="Reporting period"
                        >
                            <option value="This Month">
                                This Month
                            </option>

                            <option value="This Quarter">
                                This Quarter
                            </option>

                            <option value="Year to Date">
                                Year to Date
                            </option>
                        </select>

                        <ChevronDown size={14} />

                    </div>


                    {showFilters && (
                        <>

                            <div className="filter-select">

                                <Layers3 size={15} />

                                <select
                                    value={
                                        department
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setDepartment(
                                            event.target
                                                .value
                                        )
                                    }
                                    aria-label="Department"
                                >
                                    {departments.map(
                                        (item) => (
                                            <option
                                                key={
                                                    item
                                                }
                                                value={
                                                    item
                                                }
                                            >
                                                {item}
                                            </option>
                                        )
                                    )}
                                </select>

                                <ChevronDown size={14} />

                            </div>


                            <div className="filter-select">

                                <Target size={15} />

                                <select
                                    value={project}
                                    onChange={(
                                        event
                                    ) =>
                                        setProject(
                                            event.target
                                                .value
                                        )
                                    }
                                    aria-label="Project"
                                >
                                    {projectOptions.map(
                                        (item) => (
                                            <option
                                                key={
                                                    item
                                                }
                                                value={
                                                    item
                                                }
                                            >
                                                {item}
                                            </option>
                                        )
                                    )}
                                </select>

                                <ChevronDown size={14} />

                            </div>

                        </>
                    )}

                </div>


                <div className="filter-panel-right">

                    <button
                        type="button"
                        className={`filter-toggle ${
                            showFilters
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setShowFilters(
                                (value) =>
                                    !value
                            )
                        }
                    >
                        <Filter size={14} />

                        {showFilters
                            ? "Hide Filters"
                            : "More Filters"}
                    </button>


                    {hasActiveFilters && (
                        <button
                            type="button"
                            className="clear-filters"
                            onClick={
                                handleClearFilters
                            }
                        >
                            <X size={13} />
                            Clear
                        </button>
                    )}


                    <button
                        type="button"
                        className="export-button"
                        onClick={openReports}
                    >
                        <Download size={14} />
                        Export
                    </button>

                </div>

            </section>


            {/* =================================================
                CONTEXT BAR
            ================================================= */}

            <div className="report-context">

                <div className="context-left">

                    <span className="context-icon">
                        <Clock3 size={14} />
                    </span>

                    <span>
                        Reporting period:

                        <strong>
                            {selectedPeriod.label}
                        </strong>
                    </span>

                </div>


                <div className="context-right">

                    <span>
                        Currency

                        <strong>
                            {currency}
                        </strong>
                    </span>


                    <span className="context-separator" />


                    <span>
                        View

                        <strong>
                            Executive
                        </strong>
                    </span>


                    {department !==
                        "All Departments" && (
                        <>
                            <span className="context-separator" />

                            <span>
                                Department

                                <strong>
                                    {department}
                                </strong>
                            </span>
                        </>
                    )}


                    {project !==
                        "All Projects" && (
                        <>
                            <span className="context-separator" />

                            <span>
                                Project

                                <strong>
                                    {project}
                                </strong>
                            </span>
                        </>
                    )}

                </div>

            </div>


            {/* =================================================
                KPI GRID
            ================================================= */}

            <section className="kpi-grid">

                <KpiCard
                    icon={TrendingUp}
                    label="Total Revenue"
                    value={`${currency} ${formatMoney(
                        selectedPeriod.revenue
                    )}`}
                    subtitle="Recognized income"
                    trend={12.8}
                    trendLabel="vs previous period"
                    accent="revenue"
                    footer="Strong growth"
                />


                <KpiCard
                    icon={TrendingDown}
                    label="Total Expenses"
                    value={`${currency} ${formatMoney(
                        selectedPeriod.expenses
                    )}`}
                    subtitle="Recorded expenses"
                    trend={-4.7}
                    trendLabel="vs previous period"
                    accent="expenses"
                    footer="Controlled"
                />


                <KpiCard
                    icon={CircleDollarSign}
                    label="Net Profit"
                    value={`${currency} ${formatMoney(
                        selectedPeriod.netProfit
                    )}`}
                    subtitle="Revenue − Expenses"
                    trend={18.4}
                    trendLabel="vs previous period"
                    accent="profit"
                    footer="Above target"
                />


                <KpiCard
                    icon={BarChart3}
                    label="Profit Margin"
                    value={`${Number(
                        selectedPeriod.profitMargin ||
                            0
                    ).toFixed(1)}%`}
                    subtitle="Net profit / revenue"
                    trend={3.2}
                    trendLabel="margin improvement"
                    accent="margin"
                    footer="Healthy"
                />


                <article className="executive-kpi-card runway">

                    <div className="kpi-card-top">

                        <div className="kpi-icon">
                            <WalletCards
                                size={19}
                                strokeWidth={1.8}
                            />
                        </div>

                        <span className="demo-badge">
                            DEMO
                        </span>

                    </div>


                    <div className="kpi-label">
                        Current Cash Runway
                    </div>


                    <div className="kpi-value">

                        {
                            selectedPeriod.cashRunway
                        }

                        <small>
                            months
                        </small>

                    </div>


                    <div className="kpi-subtitle">
                        Available cash / average monthly burn
                    </div>


                    <div className="runway-progress">

                        <span
                            style={{
                                width: `${Math.min(
                                    Number(
                                        selectedPeriod.cashRunway ||
                                            0
                                    ) * 8,
                                    100
                                )}%`,
                            }}
                        />

                    </div>


                    <div className="runway-footer">

                        <span>
                            <ShieldCheck size={12} />

                            Source configured in backend
                        </span>

                        <strong>
                            Healthy
                        </strong>

                    </div>

                </article>

            </section>


            {/* =================================================
                ANALYTICS
            ================================================= */}

            <section className="analytics-layout">

                {/* CHART */}

                <article className="dashboard-card chart-card">

                    <div className="analytics-card-header">

                        <div>

                            <div className="section-kicker">
                                CASH FLOW INTELLIGENCE
                            </div>

                            <h2>
                                Income vs Expenses
                            </h2>

                            <p>
                                Monthly financial movement
                                across the selected reporting
                                window.
                            </p>

                        </div>


                        <div className="chart-legend">

                            <span>
                                <i className="legend-income" />
                                Income
                            </span>

                            <span>
                                <i className="legend-expense" />
                                Expenses
                            </span>

                        </div>

                    </div>


                    <div className="chart-summary">

                        <div>
                            <small>
                                PERIOD INCOME
                            </small>

                            <strong>
                                {formatCompactMoney(
                                    chartSummary.income,
                                    currency
                                )}
                            </strong>
                        </div>


                        <div>
                            <small>
                                PERIOD EXPENSES
                            </small>

                            <strong>
                                {formatCompactMoney(
                                    chartSummary.expenses,
                                    currency
                                )}
                            </strong>
                        </div>


                        <div>
                            <small>
                                NET MOVEMENT
                            </small>

                            <strong className="summary-profit">
                                {formatCompactMoney(
                                    chartSummary.net,
                                    currency
                                )}
                            </strong>
                        </div>

                    </div>


                    <div className="premium-chart">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <AreaChart
                                data={chartData}
                                margin={{
                                    top: 8,
                                    right: 8,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >

                                <defs>

                                    <linearGradient
                                        id="incomeGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#39d6c3"
                                            stopOpacity={0.16}
                                        />

                                        <stop
                                            offset="100%"
                                            stopColor="#39d6c3"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>


                                    <linearGradient
                                        id="expenseGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#8291e8"
                                            stopOpacity={0.12}
                                        />

                                        <stop
                                            offset="100%"
                                            stopColor="#8291e8"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>

                                </defs>


                                <CartesianGrid
                                    vertical={false}
                                    stroke="var(--chart-grid)"
                                    strokeDasharray="4 6"
                                />


                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "var(--muted)",
                                        fontSize: 11,
                                    }}
                                    dy={8}
                                />


                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "var(--muted)",
                                        fontSize: 10,
                                    }}
                                    tickFormatter={(value) =>
                                        `${Math.round(
                                            Number(value) /
                                                1000000
                                        )}M`
                                    }
                                />


                                <Tooltip
                                    content={
                                        <CustomChartTooltip />
                                    }
                                    cursor={{
                                        stroke:
                                            "var(--chart-cursor)",
                                        strokeWidth: 1,
                                        strokeDasharray:
                                            "4 4",
                                    }}
                                />


                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    name="Income"
                                    stroke="#39d6c3"
                                    strokeWidth={2.5}
                                    fill="url(#incomeGradient)"
                                    activeDot={{
                                        r: 5,
                                        stroke:
                                            "#dffff8",
                                        strokeWidth: 2,
                                        fill:
                                            "#39d6c3",
                                    }}
                                    isAnimationActive={false}
                                />


                                <Area
                                    type="monotone"
                                    dataKey="expenses"
                                    name="Expenses"
                                    stroke="#8291e8"
                                    strokeWidth={2.2}
                                    fill="url(#expenseGradient)"
                                    activeDot={{
                                        r: 5,
                                        stroke:
                                            "#eeeeff",
                                        strokeWidth: 2,
                                        fill:
                                            "#8291e8",
                                    }}
                                    isAnimationActive={false}
                                />


                                <Line
                                    type="monotone"
                                    dataKey="net"
                                    name="Net Profit"
                                    stroke="var(--chart-net)"
                                    strokeWidth={1}
                                    dot={false}
                                    strokeDasharray="5 5"
                                    isAnimationActive={false}
                                />

                            </AreaChart>

                        </ResponsiveContainer>

                    </div>


                    <div className="chart-footer">

                        <div className="chart-footer-insight">

                            <Sparkles size={14} />

                            <span>
                                Revenue is currently running
                                above expense growth, supporting
                                a positive operating margin.
                            </span>

                        </div>


                        <button
                            type="button"
                            className="text-action"
                            onClick={openReports}
                        >
                            View full analysis

                            <ArrowUpRight size={14} />
                        </button>

                    </div>

                </article>


                {/* EXECUTIVE SIGNAL */}

                <article className="dashboard-card insight-card">

                    <div className="section-kicker">
                        EXECUTIVE SIGNAL
                    </div>


                    <div className="insight-icon">
                        <Sparkles size={21} />
                    </div>


                    <h2>
                        Financial position is
                        <span>
                            positive.
                        </span>
                    </h2>


                    <p>
                        {primaryInsight?.description ||
                            "Financial performance is currently being monitored across revenue, expenses, profitability and project utilization."}
                    </p>


                    <div className="signal-list">

                        <div className="signal-item positive-signal">

                            <div className="signal-icon">
                                <TrendingUp size={14} />
                            </div>

                            <div>
                                <strong>
                                    Profitability
                                </strong>

                                <span>
                                    Margin improving
                                </span>
                            </div>

                            <b>
                                +3.2%
                            </b>

                        </div>


                        <div className="signal-item warning-signal">

                            <div className="signal-icon">
                                <AlertTriangle size={14} />
                            </div>

                            <div>
                                <strong>
                                    Project Risk
                                </strong>

                                <span>
                                    {projectAlerts.length}{" "}
                                    {projectAlerts.length ===
                                    1
                                        ? "project needs"
                                        : "projects need"}{" "}
                                    attention
                                </span>
                            </div>

                            <b>
                                {projectAlerts.length}
                            </b>

                        </div>


                        <div className="signal-item neutral-signal">

                            <div className="signal-icon">
                                <Landmark size={14} />
                            </div>

                            <div>
                                <strong>
                                    Tax Position
                                </strong>

                                <span>
                                    Estimated reserve tracked
                                </span>
                            </div>

                            <b>
                                {
                                    taxSnapshot.effectiveRate
                                }%
                            </b>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="insight-button"
                        onClick={openReports}
                    >
                        Open executive insights

                        <ArrowUpRight size={15} />
                    </button>

                </article>

            </section>


            {/* =================================================
                LOWER CARDS
            ================================================= */}

            <section className="lower-dashboard-grid">

                {/* PROJECTS */}

                <article className="dashboard-card project-alert-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                PROJECT CONTROL
                            </div>

                            <h2>
                                Budget Watch
                            </h2>

                        </div>


                        <span className="alert-count">
                            {projectAlerts.length} alerts
                        </span>

                    </div>


                    <div className="project-alert-list">

                        {filteredProjects.length ===
                        0 ? (
                            <div className="empty-state">

                                <Target size={19} />

                                <strong>
                                    No project data available
                                </strong>

                                <span>
                                    Project budget information
                                    will appear here.
                                </span>

                            </div>
                        ) : (
                            filteredProjects.map(
                                (item) => {

                                    const level =
                                        String(
                                            item.level ||
                                                "healthy"
                                        ).toLowerCase();

                                    const statusClass =
                                        level ===
                                        "critical"
                                            ? "critical"
                                            : level ===
                                              "warning"
                                            ? "warning"
                                            : "healthy";

                                    const statusLabel =
                                        level ===
                                        "critical"
                                            ? "Critical"
                                            : level ===
                                              "warning"
                                            ? "Warning"
                                            : "Healthy";

                                    return (
                                        <div
                                            className={`project-alert-row ${statusClass}`}
                                            key={
                                                item.id
                                            }
                                        >

                                            <div className="project-status-icon">

                                                {level ===
                                                    "critical" ||
                                                level ===
                                                    "warning" ? (
                                                    <AlertTriangle
                                                        size={
                                                            15
                                                        }
                                                    />
                                                ) : (
                                                    <ShieldCheck
                                                        size={
                                                            15
                                                        }
                                                    />
                                                )}

                                            </div>


                                            <div className="project-info">

                                                <div className="project-name-row">

                                                    <strong>
                                                        {
                                                            item.project
                                                        }
                                                    </strong>

                                                    <span className="project-id">
                                                        #
                                                        {
                                                            item.id
                                                        }
                                                    </span>

                                                </div>


                                                <div className="project-budget-bar">

                                                    <span
                                                        style={{
                                                            width: `${Math.min(
                                                                Number(
                                                                    item.utilization ||
                                                                        0
                                                                ),
                                                                100
                                                            )}%`,
                                                        }}
                                                    />

                                                </div>


                                                <div className="project-meta">

                                                    <span>
                                                        {formatCompactMoney(
                                                            item.spent,
                                                            currency
                                                        )}{" "}
                                                        spent
                                                    </span>

                                                    <span>
                                                        Budget{" "}
                                                        {formatCompactMoney(
                                                            item.budget,
                                                            currency
                                                        )}
                                                    </span>

                                                </div>

                                            </div>


                                            <div className="project-utilization">

                                                <strong>
                                                    {
                                                        item.utilization
                                                    }%
                                                </strong>

                                                <span>
                                                    {
                                                        statusLabel
                                                    }
                                                </span>

                                            </div>

                                        </div>
                                    );
                                }
                            )
                        )}

                    </div>


                    <button
                        type="button"
                        className="full-width-action"
                        onClick={openProjects}
                    >
                        Open project portfolio

                        <ArrowUpRight size={14} />
                    </button>

                </article>


                {/* TAX */}

                <article className="dashboard-card tax-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                TAX CENTRE
                            </div>

                            <h2>
                                Tax Position
                            </h2>

                        </div>


                        <div className="tax-shield">
                            <ShieldCheck size={16} />
                        </div>

                    </div>


                    <div className="tax-estimate">

                        <span>
                            Estimated Profit Tax
                        </span>

                        <strong>
                            {currency}{" "}
                            {formatMoney(
                                taxSnapshot.estimatedTaxReserve
                            )}
                        </strong>

                        <small>
                            Based on configured{" "}
                            {
                                taxSnapshot.effectiveRate
                            }%
                            estimate rate
                        </small>

                    </div>


                    <div className="tax-metrics">

                        <div>
                            <span>
                                Collected
                            </span>

                            <strong>
                                {currency}{" "}
                                {formatMoney(
                                    taxSnapshot.taxCollected
                                )}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Paid
                            </span>

                            <strong>
                                {currency}{" "}
                                {formatMoney(
                                    taxSnapshot.taxPaid
                                )}
                            </strong>
                        </div>


                        <div className="tax-position">

                            <span>
                                Net Position
                            </span>

                            <strong>
                                {currency}{" "}
                                {formatMoney(
                                    taxNetPosition
                                )}
                            </strong>

                        </div>

                    </div>


                    <div className="tax-note">

                        <FileText size={13} />

                        <span>
                            {taxInsight?.description ||
                                taxSnapshot.basis ||
                                "Tax figures are management estimates until jurisdiction-specific rules are approved."}
                        </span>

                    </div>


                    <button
                        type="button"
                        className="full-width-action"
                        onClick={openTaxCentre}
                    >
                        Open Tax Centre

                        <ArrowUpRight size={14} />
                    </button>

                </article>


                {/* ACTIVITY */}

                <article className="dashboard-card activity-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                FINANCIAL ACTIVITY
                            </div>

                            <h2>
                                Recent Transactions
                            </h2>

                        </div>


                        <button
                            type="button"
                            className="small-icon-button"
                            aria-label="Search transactions"
                            title="Search transactions"
                            onClick={
                                openTransactions
                            }
                        >
                            <Search size={15} />
                        </button>

                    </div>


                    <div className="activity-list">

                        {recentActivity.length ===
                        0 ? (
                            <div className="empty-state">

                                <Activity size={19} />

                                <strong>
                                    No recent activity
                                </strong>

                                <span>
                                    Financial transactions
                                    will appear here.
                                </span>

                            </div>
                        ) : (
                            recentActivity.map(
                                (item) => (

                                    <div
                                        className="activity-row"
                                        key={item.id}
                                    >

                                        <div
                                            className={`activity-icon ${item.type}`}
                                        >
                                            {item.type ===
                                            "income" ? (
                                                <ArrowUpRight
                                                    size={
                                                        14
                                                    }
                                                />
                                            ) : (
                                                <ArrowDownRight
                                                    size={
                                                        14
                                                    }
                                                />
                                            )}
                                        </div>


                                        <div className="activity-info">

                                            <strong>
                                                {item.title}
                                            </strong>

                                            <span>
                                                {
                                                    item.reference
                                                }
                                            </span>

                                            <small>
                                                {
                                                    item.date
                                                }
                                            </small>

                                        </div>


                                        <div
                                            className={`activity-amount ${item.type}`}
                                        >
                                            {item.type ===
                                            "income"
                                                ? "+"
                                                : "-"}

                                            {currency}{" "}
                                            {formatMoney(
                                                item.amount
                                            )}
                                        </div>

                                    </div>

                                )
                            )
                        )}

                    </div>


                    <button
                        type="button"
                        className="full-width-action"
                        onClick={
                            openTransactions
                        }
                    >
                        View all transactions

                        <ArrowUpRight size={14} />
                    </button>

                </article>

            </section>


            {/* =================================================
                EXECUTIVE INSIGHTS
            ================================================= */}

            {insights.length > 0 && (
                <section className="dashboard-card executive-insights-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                EXECUTIVE INTELLIGENCE
                            </div>

                            <h2>
                                Key Financial Insights
                            </h2>

                        </div>


                        <div className="insight-icon small">
                            <Sparkles size={17} />
                        </div>

                    </div>


                    <div className="executive-insights-grid">

                        {insights.map(
                            (insight) => {

                                const type =
                                    String(
                                        insight.type ||
                                            "neutral"
                                    ).toLowerCase();

                                return (
                                    <div
                                        className={`executive-insight-item ${type}`}
                                        key={
                                            insight.id
                                        }
                                    >

                                        <div className="executive-insight-icon">

                                            {type ===
                                            "warning" ? (
                                                <AlertTriangle
                                                    size={
                                                        15
                                                    }
                                                />
                                            ) : type ===
                                              "tax" ? (
                                                <Landmark
                                                    size={
                                                        15
                                                    }
                                                />
                                            ) : (
                                                <TrendingUp
                                                    size={
                                                        15
                                                    }
                                                />
                                            )}

                                        </div>


                                        <div>

                                            <strong>
                                                {
                                                    insight.title
                                                }
                                            </strong>

                                            <span>
                                                {
                                                    insight.description
                                                }
                                            </span>

                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>

                </section>
            )}


            {/* =================================================
                FOOTER STATUS
            ================================================= */}

            <section className="dashboard-status-bar">

                <div>
                    <span className="status-live-dot" />

                    Executive dashboard operational
                </div>


                <div>
                    <Activity size={13} />

                    Live UI preview • Backend integration pending
                </div>


                <div>
                    <ShieldCheck size={13} />

                    Role-aware interface
                </div>

            </section>

        </main>
    );
}


export default ExecutiveOverview;