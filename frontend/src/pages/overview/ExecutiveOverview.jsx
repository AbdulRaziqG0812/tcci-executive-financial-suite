import { Link } from "react-router-dom";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    Activity,
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Bell,
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Clock3,
    Download,
    FileText,
    Filter,
    Landmark,
    Menu,
    Moon,
    MoreHorizontal,
    Search,
    ShieldCheck,
    Sparkles,
    Sun,
    Target,
    TrendingUp,
    WalletCards,
    X,
} from "lucide-react";

import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import { getDashboardOverview } from "../../api/dashboardApi";

import "./ExecutiveOverview.css";


const quickRanges = [
    "Today",
    "Yesterday",
    "This Week",
    "Last Week",
    "This Month",
    "Last Month",
    "This Quarter",
    "Last Quarter",
    "Year to Date",
    "Last Year",
    "Custom Range",
];

const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];


function formatCurrency(value) {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
}


function formatCompactCurrency(value) {
    const numericValue = Number(value) || 0;

    if (numericValue >= 1000000) {
        return `PKR ${(numericValue / 1000000).toFixed(1)}M`;
    }

    if (numericValue >= 1000) {
        return `PKR ${(numericValue / 1000).toFixed(0)}K`;
    }

    return formatCurrency(numericValue);
}


function startOfDay(date) {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
}


function endOfDay(date) {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
}


function addDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}


function startOfWeek(date) {
    const result = startOfDay(date);
    const day = result.getDay();

    result.setDate(result.getDate() - day);

    return result;
}


function endOfWeek(date) {
    const result = endOfDay(startOfWeek(date));

    result.setDate(result.getDate() + 6);

    return result;
}


function startOfMonth(date) {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );
}


function endOfMonth(date) {
    return new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
    );
}


function startOfQuarter(date) {
    const quarterStartMonth =
        Math.floor(date.getMonth() / 3) * 3;

    return new Date(
        date.getFullYear(),
        quarterStartMonth,
        1
    );
}


function endOfQuarter(date) {
    const quarterStart = startOfQuarter(date);

    return new Date(
        quarterStart.getFullYear(),
        quarterStart.getMonth() + 3,
        0,
        23,
        59,
        59,
        999
    );
}


function formatDate(date) {
    if (!date) {
        return "Select date";
    }

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}


function formatApiDate(date) {
    if (!date) {
        return "";
    }

    const year = date.getFullYear();
    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function sameDay(first, second) {
    if (!first || !second) {
        return false;
    }

    return (
        first.getFullYear() === second.getFullYear() &&
        first.getMonth() === second.getMonth() &&
        first.getDate() === second.getDate()
    );
}


function resolveDateRange(
    range,
    today,
    customStart,
    customEnd
) {
    const current = startOfDay(today);

    switch (range) {
        case "Today":
            return {
                start: current,
                end: endOfDay(current),
            };

        case "Yesterday": {
            const yesterday = addDays(current, -1);

            return {
                start: yesterday,
                end: endOfDay(yesterday),
            };
        }

        case "This Week":
            return {
                start: startOfWeek(current),
                end: endOfWeek(current),
            };

        case "Last Week": {
            const previousWeekStart = addDays(
                startOfWeek(current),
                -7
            );

            return {
                start: previousWeekStart,
                end: endOfWeek(previousWeekStart),
            };
        }

        case "This Month":
            return {
                start: startOfMonth(current),
                end: endOfMonth(current),
            };

        case "Last Month": {
            const previousMonth = new Date(
                current.getFullYear(),
                current.getMonth() - 1,
                1
            );

            return {
                start: startOfMonth(previousMonth),
                end: endOfMonth(previousMonth),
            };
        }

        case "This Quarter":
            return {
                start: startOfQuarter(current),
                end: endOfQuarter(current),
            };

        case "Last Quarter": {
            const previousQuarter = new Date(
                current.getFullYear(),
                current.getMonth() - 3,
                1
            );

            return {
                start: startOfQuarter(previousQuarter),
                end: endOfQuarter(previousQuarter),
            };
        }

        case "Year to Date":
            return {
                start: new Date(
                    current.getFullYear(),
                    0,
                    1
                ),
                end: endOfDay(current),
            };

        case "Last Year":
            return {
                start: new Date(
                    current.getFullYear() - 1,
                    0,
                    1
                ),
                end: new Date(
                    current.getFullYear() - 1,
                    11,
                    31,
                    23,
                    59,
                    59,
                    999
                ),
            };

        case "Custom Range": {
            const start = customStart
                ? startOfDay(customStart)
                : current;

            const end = customEnd
                ? endOfDay(customEnd)
                : endOfDay(start);

            return {
                start,
                end,
            };
        }

        default:
            return {
                start: startOfMonth(current),
                end: endOfMonth(current),
            };
    }
}


function ExecutiveChartTooltip({
    active,
    payload,
    label,
}) {
    if (!active || !payload?.length) {
        return null;
    }

    const income =
        payload.find(
            (item) =>
                item.dataKey === "income"
        )?.value || 0;

    const expenses =
        payload.find(
            (item) =>
                item.dataKey === "expenses"
        )?.value || 0;

    return (
        <div className="executive-chart-tooltip">
            <strong>{label}</strong>

            <div className="tooltip-row">
                <span>
                    <i className="tooltip-dot income" />
                    Income
                </span>

                <b>
                    {formatCompactCurrency(
                        income
                    )}
                </b>
            </div>

            <div className="tooltip-row">
                <span>
                    <i className="tooltip-dot expenses" />
                    Expenses
                </span>

                <b>
                    {formatCompactCurrency(
                        expenses
                    )}
                </b>
            </div>
        </div>
    );
}


function ExecutiveOverview({
    theme,
    onToggleTheme,
    onOpenSidebar,
}) {
    const [today, setToday] = useState(
        () => startOfDay(new Date())
    );

    const notificationRef = useRef(null);
    const profileRef = useRef(null);
    const searchRef = useRef(null);

    const [selectedRange, setSelectedRange] =
        useState("This Month");

    const [calendarOpen, setCalendarOpen] =
        useState(false);

    const [calendarMonth, setCalendarMonth] =
        useState(today.getMonth());

    const [calendarYear, setCalendarYear] =
        useState(today.getFullYear());

    const [selectedDate, setSelectedDate] =
        useState(today);

    const [rangeStart, setRangeStart] =
        useState(null);

    const [rangeEnd, setRangeEnd] =
        useState(null);

    const [department, setDepartment] =
        useState("All Departments");

    const [project, setProject] =
        useState("All Projects");

    const [moreFiltersOpen, setMoreFiltersOpen] =
        useState(false);

    const [search, setSearch] =
        useState("");

    const [notificationsOpen, setNotificationsOpen] =
        useState(false);

    const [profileOpen, setProfileOpen] =
        useState(false);

    const [dashboardData, setDashboardData] =
        useState(null);

    const [dashboardLoading, setDashboardLoading] =
        useState(true);

    const [dashboardError, setDashboardError] =
        useState("");

    const resolvedDateRange = useMemo(
        () =>
            resolveDateRange(
                selectedRange,
                today,
                rangeStart,
                rangeEnd
            ),
        [
            selectedRange,
            today,
            rangeStart,
            rangeEnd,
        ]
    );


    /*
     * Backend filter lists.
     */
    const departmentOptions = useMemo(() => {
        const backendDepartments =
            dashboardData?.departments ||
            dashboardData?.data?.departments ||
            dashboardData?.meta?.departments ||
            [];

        if (!Array.isArray(backendDepartments)) {
            return [];
        }

        return backendDepartments;
    }, [dashboardData]);


    const projectOptions = useMemo(() => {
        const backendProjects =
            dashboardData?.projects ||
            dashboardData?.data?.projects ||
            dashboardData?.meta?.projects ||
            [];

        if (!Array.isArray(backendProjects)) {
            return [];
        }

        return backendProjects;
    }, [dashboardData]);


    /*
     * Convert selected department name to backend ID.
     */
    const selectedDepartmentId = useMemo(() => {
        if (
            department === "All Departments"
        ) {
            return "";
        }

        const match =
            departmentOptions.find(
                (item) =>
                    String(
                        item?.name
                    ) === department
            );

        return match?.id || "";
    }, [
        department,
        departmentOptions,
    ]);


    /*
     * Convert selected project name to backend ID.
     */
    const selectedProjectId = useMemo(() => {
        if (
            project === "All Projects"
        ) {
            return "";
        }

        const match =
            projectOptions.find(
                (item) =>
                    String(
                        item?.name
                    ) === project
            );

        return match?.id || "";
    }, [
        project,
        projectOptions,
    ]);


    /*
     * Load real dashboard data.
     */
    useEffect(() => {
        let mounted = true;

        async function loadDashboard() {
            setDashboardLoading(true);
            setDashboardError("");

            try {
                const response =
                    await getDashboardOverview({
                        start_date:
                            formatApiDate(
                                resolvedDateRange.start
                            ),

                        end_date:
                            formatApiDate(
                                resolvedDateRange.end
                            ),

                        department_id:
                            selectedDepartmentId,

                        project_id:
                            selectedProjectId,
                    });

                if (!mounted) {
                    return;
                }

                setDashboardData(
                    response?.data || null
                );
            } catch (error) {
                if (!mounted) {
                    return;
                }

                setDashboardError(
                    error?.message ||
                        "Unable to load financial dashboard data."
                );
            } finally {
                if (mounted) {
                    setDashboardLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            mounted = false;
        };
    }, [
        resolvedDateRange,
        selectedDepartmentId,
        selectedProjectId,
    ]);


    /*
     * Refresh day.
     */
    useEffect(() => {
        const timer =
            window.setInterval(() => {
                const current =
                    startOfDay(
                        new Date()
                    );

                setToday((previous) =>
                    sameDay(
                        previous,
                        current
                    )
                        ? previous
                        : current
                );
            }, 60000);

        return () =>
            window.clearInterval(timer);
    }, []);


    /*
     * Close topbar popovers.
     */
    const closeTopbarPopovers =
        () => {
            setNotificationsOpen(false);
            setProfileOpen(false);
        };


    /*
     * Outside click.
     */
    useEffect(() => {
        const handleOutsideClick =
            (event) => {
                const clickedNotification =
                    notificationRef.current?.contains(
                        event.target
                    );

                const clickedProfile =
                    profileRef.current?.contains(
                        event.target
                    );

                if (
                    !clickedNotification &&
                    !clickedProfile
                ) {
                    closeTopbarPopovers();
                }
            };

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );
        };
    }, []);


    /*
     * Escape.
     */
    useEffect(() => {
        const handleEscape =
            (event) => {
                if (
                    event.key !==
                    "Escape"
                ) {
                    return;
                }

                setNotificationsOpen(false);
                setProfileOpen(false);
                setCalendarOpen(false);
                setMoreFiltersOpen(false);
            };

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () =>
            document.removeEventListener(
                "keydown",
                handleEscape
            );
    }, []);


    /*
     * Ctrl/Cmd + K.
     */
    useEffect(() => {
        const handleSearchShortcut =
            (event) => {
                const isShortcut =
                    (
                        event.ctrlKey ||
                        event.metaKey
                    ) &&
                    event.key.toLowerCase() ===
                        "k";

                if (!isShortcut) {
                    return;
                }

                event.preventDefault();

                searchRef.current?.focus();
            };

        document.addEventListener(
            "keydown",
            handleSearchShortcut
        );

        return () =>
            document.removeEventListener(
                "keydown",
                handleSearchShortcut
            );
    }, []);


    /*
     * Quick date range.
     */
    const handleQuickRange =
        (range) => {
            setSelectedRange(range);
            setCalendarOpen(false);

            if (
                range !==
                "Custom Range"
            ) {
                setRangeStart(null);
                setRangeEnd(null);

                const rangeDate =
                    resolveDateRange(
                        range,
                        today,
                        null,
                        null
                    );

                setSelectedDate(
                    rangeDate.end
                );

                setCalendarMonth(
                    rangeDate.start.getMonth()
                );

                setCalendarYear(
                    rangeDate.start.getFullYear()
                );

                return;
            }

            setSelectedDate(
                rangeStart || today
            );

            setCalendarMonth(
                (
                    rangeStart ||
                    today
                ).getMonth()
            );

            setCalendarYear(
                (
                    rangeStart ||
                    today
                ).getFullYear()
            );
        };


    /*
     * Calendar date click.
     */
    const handleDateClick =
        (day) => {
            const date =
                new Date(
                    calendarYear,
                    calendarMonth,
                    day
                );

            setSelectedDate(date);

            if (
                !rangeStart ||
                rangeEnd
            ) {
                setRangeStart(date);
                setRangeEnd(null);
                setSelectedRange(
                    "Custom Range"
                );
                return;
            }

            if (
                date <
                rangeStart
            ) {
                setRangeEnd(
                    rangeStart
                );

                setRangeStart(date);
            } else {
                setRangeEnd(date);
            }

            setSelectedRange(
                "Custom Range"
            );
        };


    /*
     * Calendar navigation.
     */
    const moveCalendarMonth =
        (direction) => {
            if (
                direction ===
                "previous"
            ) {
                if (
                    calendarMonth ===
                    0
                ) {
                    setCalendarMonth(11);

                    setCalendarYear(
                        (year) =>
                            year - 1
                    );
                } else {
                    setCalendarMonth(
                        (month) =>
                            month - 1
                    );
                }

                return;
            }

            if (
                calendarMonth ===
                11
            ) {
                setCalendarMonth(0);

                setCalendarYear(
                    (year) =>
                        year + 1
                );
            } else {
                setCalendarMonth(
                    (month) =>
                        month + 1
                );
            }
        };


    const goToToday = () => {
        const current =
            startOfDay(
                new Date()
            );

        setToday(current);

        setCalendarMonth(
            current.getMonth()
        );

        setCalendarYear(
            current.getFullYear()
        );

        setSelectedDate(current);
        setRangeStart(null);
        setRangeEnd(null);
        setSelectedRange("Today");
        setCalendarOpen(false);
    };


    /*
     * Calendar cells.
     */
    const calendarDays =
        useMemo(() => {
            const daysInMonth =
                new Date(
                    calendarYear,
                    calendarMonth + 1,
                    0
                ).getDate();

            const firstDay =
                new Date(
                    calendarYear,
                    calendarMonth,
                    1
                ).getDay();

            const previousMonthDays =
                calendarMonth === 0
                    ? new Date(
                          calendarYear - 1,
                          12,
                          0
                      ).getDate()
                    : new Date(
                          calendarYear,
                          calendarMonth,
                          0
                      ).getDate();

            const cells = [];

            for (
                let i =
                    firstDay - 1;
                i >= 0;
                i--
            ) {
                cells.push({
                    day:
                        previousMonthDays -
                        i,
                    muted: true,
                });
            }

            for (
                let day = 1;
                day <=
                daysInMonth;
                day++
            ) {
                cells.push({
                    day,
                    muted: false,
                });
            }

            let nextDay = 1;

            while (
                cells.length <
                42
            ) {
                cells.push({
                    day: nextDay,
                    muted: true,
                });

                nextDay++;
            }

            return cells;
        }, [
            calendarMonth,
            calendarYear,
        ]);


    const getCalendarDate =
        (calendarDay) => {
            if (
                calendarDay.muted
            ) {
                return null;
            }

            return new Date(
                calendarYear,
                calendarMonth,
                calendarDay.day
            );
        };


    const isToday =
        (calendarDay) => {
            const date =
                getCalendarDate(
                    calendarDay
                );

            return (
                date &&
                sameDay(
                    date,
                    today
                )
            );
        };


    const isSelected =
        (calendarDay) => {
            const date =
                getCalendarDate(
                    calendarDay
                );

            return (
                date &&
                selectedDate &&
                sameDay(
                    date,
                    selectedDate
                )
            );
        };


    const isRangeStart =
        (calendarDay) => {
            const date =
                getCalendarDate(
                    calendarDay
                );

            return (
                date &&
                rangeStart &&
                sameDay(
                    date,
                    rangeStart
                )
            );
        };


    const isRangeEnd =
        (calendarDay) => {
            const date =
                getCalendarDate(
                    calendarDay
                );

            return (
                date &&
                rangeEnd &&
                sameDay(
                    date,
                    rangeEnd
                )
            );
        };


    const isRangeBetween =
        (calendarDay) => {
            const date =
                getCalendarDate(
                    calendarDay
                );

            if (
                !date ||
                !rangeStart ||
                !rangeEnd
            ) {
                return false;
            }

            return (
                date >
                    startOfDay(
                        rangeStart
                    ) &&
                date <
                    startOfDay(
                        rangeEnd
                    )
            );
        };


    const customRangeLabel =
        useMemo(() => {
            if (
                selectedRange !==
                "Custom Range"
            ) {
                return null;
            }

            if (
                rangeStart &&
                rangeEnd
            ) {
                return `${formatDate(
                    rangeStart
                )} → ${formatDate(
                    rangeEnd
                )}`;
            }

            if (rangeStart) {
                return `${formatDate(
                    rangeStart
                )} → Select end date`;
            }

            return "Select start date";
        }, [
            selectedRange,
            rangeStart,
            rangeEnd,
        ]);


    const reportingPeriodLabel =
        useMemo(() => {
            if (
                selectedRange ===
                "Custom Range"
            ) {
                return (
                    customRangeLabel ||
                    "Custom Range"
                );
            }

            const {
                start,
                end,
            } = resolvedDateRange;

            if (
                sameDay(
                    start,
                    end
                )
            ) {
                return formatDate(start);
            }

            return `${formatDate(
                start
            )} → ${formatDate(end)}`;
        }, [
            selectedRange,
            customRangeLabel,
            resolvedDateRange,
        ]);


    const handleClearFilters =
        () => {
            setDepartment(
                "All Departments"
            );

            setProject(
                "All Projects"
            );

            setSelectedRange(
                "This Month"
            );

            setRangeStart(null);
            setRangeEnd(null);
            setSelectedDate(today);

            setCalendarMonth(
                today.getMonth()
            );

            setCalendarYear(
                today.getFullYear()
            );
        };


    /*
     * Backend summary.
     *
     * API structure is normalized defensively
     * so small backend response differences
     * do not break the dashboard.
     */
    const summary =
        dashboardData?.summary ||
        dashboardData?.data?.summary ||
        dashboardData ||
        {};


    const revenue =
        Number(
            summary.revenue ??
            summary.total_revenue ??
            0
        ) || 0;


    const expenses =
        Number(
            summary.expenses ??
            summary.total_expenses ??
            0
        ) || 0;


    const netProfit =
        Number(
            summary.net_profit ??
            summary.netProfit ??
            revenue - expenses
        ) || 0;


    const profitMargin =
        Number(
            summary.profit_margin ??
            summary.profitMargin ??
            (
                revenue > 0
                    ? (netProfit / revenue) * 100
                    : 0
            )
        ) || 0;


    const cashBalance =
        Number(
            summary.cash_balance ??
            summary.cashBalance ??
            0
        ) || 0;


    const cashRunway =
        Number(
            summary.cash_runway ??
            summary.cashRunway ??
            0
        ) || 0;


    const taxReserve =
        Number(
            summary.tax_reserve ??
            summary.estimated_tax_reserve ??
            0
        ) || 0;


    const taxCollected =
        Number(
            summary.tax_collected ??
            0
        ) || 0;


    const taxPaid =
        Number(
            summary.tax_paid ??
            0
        ) || 0;


    const effectiveTaxRate =
        Number(
            summary.effective_tax_rate ??
            summary.effectiveTaxRate ??
            0
        ) || 0;


    /*
     * Real project alerts.
     */
    const budgetAlerts =
        dashboardData?.budget_alerts ||
        dashboardData?.budgetAlerts ||
        [];


    /*
     * Real recent transactions.
     */
    const recentTransactions =
        dashboardData?.recent_transactions ||
        dashboardData?.recentTransactions ||
        [];


    /*
     * Real departments.
     */
    const backendDepartmentList =
        departmentOptions;


    /*
     * Real projects.
     */
    const backendProjectList =
        projectOptions;


    /*
     * Chart data.
     *
     * If backend returns a chart/trend series,
     * use it. Otherwise create a compact
     * selected-period representation from
     * current real values.
     */
    const chartData =
        useMemo(() => {
            const backendChart =
                dashboardData?.chart_data ||
                dashboardData?.chartData ||
                dashboardData?.trend ||
                dashboardData?.monthly_trend ||
                [];

            if (
                Array.isArray(
                    backendChart
                ) &&
                backendChart.length > 0
            ) {
                return backendChart.map(
                    (item) => ({
                        month:
                            item.month ||
                            item.label ||
                            item.period ||
                            "",

                        income:
                            Number(
                                item.income ??
                                item.revenue ??
                                0
                            ),

                        expenses:
                            Number(
                                item.expenses ??
                                0
                            ),
                    })
                );
            }

            return [
                {
                    month:
                        reportingPeriodLabel,
                    income: revenue,
                    expenses,
                },
            ];
        }, [
            dashboardData,
            reportingPeriodLabel,
            revenue,
            expenses,
        ]);


    /*
     * Search activity.
     */
    const filteredActivity =
        useMemo(() => {
            const items =
                Array.isArray(
                    recentTransactions
                )
                    ? recentTransactions
                    : [];

            const query =
                search
                    .trim()
                    .toLowerCase();

            if (!query) {
                return items;
            }

            return items.filter(
                (item) =>
                    String(
                        item.title ||
                        item.description ||
                        item.reference ||
                        item.transaction_number ||
                        ""
                    )
                        .toLowerCase()
                        .includes(query) ||
                    String(
                        item.date ||
                        item.transaction_date ||
                        ""
                    )
                        .toLowerCase()
                        .includes(query)
            );
        }, [
            recentTransactions,
            search,
        ]);


    const activeFilterCount =
        [
            department !==
                "All Departments",

            project !==
                "All Projects",

            selectedRange !==
                "This Month",
        ].filter(Boolean).length;


    /*
     * Export real backend values.
     */
    const handleExport = () => {
        const rows = [
            [
                "Metric",
                "Value",
                "Reporting Period",
                "Department",
                "Project",
            ],

            [
                "Total Revenue",
                revenue,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Total Expenses",
                expenses,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Net Profit",
                netProfit,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Profit Margin",
                `${profitMargin.toFixed(1)}%`,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Cash Balance",
                cashBalance,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Cash Runway",
                `${cashRunway} months`,
                reportingPeriodLabel,
                department,
                project,
            ],
        ];

        const csv =
            rows
                .map((row) =>
                    row
                        .map(
                            (value) =>
                                `"${String(
                                    value
                                ).replace(
                                    /"/g,
                                    '""'
                                )}"`
                        )
                        .join(",")
                )
                .join("\n");

        const blob =
            new Blob(
                [csv],
                {
                    type:
                        "text/csv;charset=utf-8;",
                }
            );

        const url =
            URL.createObjectURL(
                blob
            );

        const link =
            document.createElement(
                "a"
            );

        link.href = url;

        link.download =
            `TCCI-Financial-Overview-${selectedRange
                .replace(
                    /\s+/g,
                    "-"
                )
                .toLowerCase()}.csv`;

        document.body.appendChild(
            link
        );

        link.click();

        document.body.removeChild(
            link
        );

        URL.revokeObjectURL(url);
    };


    const kpis = [
        {
            label:
                "Total Revenue",
            value:
                formatCurrency(
                    revenue
                ),
            subtitle:
                "Approved recognized income",
            change: null,
            direction:
                "up",
            icon:
                TrendingUp,
            tone:
                "cyan",
            status:
                "Live",
        },

        {
            label:
                "Total Expenses",
            value:
                formatCurrency(
                    expenses
                ),
            subtitle:
                "Approved recorded expenses",
            change: null,
            direction:
                "down",
            icon:
                ArrowDownRight,
            tone:
                "violet",
            status:
                "Live",
        },

        {
            label:
                "Net Profit",
            value:
                formatCurrency(
                    netProfit
                ),
            subtitle:
                "Revenue − Expenses",
            change: null,
            direction:
                "up",
            icon:
                CircleDollarSign,
            tone:
                "green",
            status:
                netProfit >= 0
                    ? "Positive"
                    : "Negative",
        },

        {
            label:
                "Profit Margin",
            value:
                `${profitMargin.toFixed(1)}%`,
            subtitle:
                "Net profit / revenue",
            change: null,
            direction:
                "up",
            icon:
                BarChart3,
            tone:
                "blue",
            status:
                profitMargin >= 20
                    ? "Healthy"
                    : "Monitor",
        },

        {
            label:
                "Current Cash Runway",
            value:
                cashRunway.toFixed(
                    1
                ),
            suffix:
                "months",
            subtitle:
                "Available cash / average monthly burn",
            change: null,
            icon:
                WalletCards,
            tone:
                "amber",
            status:
                cashRunway >= 6
                    ? "Healthy"
                    : "Monitor",
        },
    ];


    return (
        <div className="executive-overview-page">

            <div
                className="dashboard-background-glow glow-one"
                aria-hidden="true"
            />

            <div
                className="dashboard-background-glow glow-two"
                aria-hidden="true"
            />


            {/* TOP COMMAND BAR */}

            <section className="dashboard-topbar">

                <div className="dashboard-topbar-left">

                    <button
                        type="button"
                        className="dashboard-mobile-menu"
                        onClick={
                            onOpenSidebar
                        }
                        aria-label="Open navigation"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="dashboard-brand">

                        <div className="dashboard-brand-mark">
                            T
                        </div>

                        <div className="dashboard-brand-copy">

                            <strong>
                                TCCI
                            </strong>

                            <span>
                                Executive Financial Suite
                            </span>

                        </div>

                    </div>

                    <div className="dashboard-command-title">

                        <span>
                            FINANCIAL COMMAND CENTRE
                        </span>

                        <strong>
                            Executive Overview
                        </strong>

                    </div>

                </div>


                <div className="dashboard-topbar-actions">

                    <div className="dashboard-search">

                        <Search size={17} />

                        <input
                            ref={searchRef}
                            value={search}
                            onChange={(
                                event
                            ) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                            placeholder="Search transactions, projects..."
                            aria-label="Search transactions and projects"
                        />

                        <kbd>
                            ⌘ K
                        </kbd>

                    </div>


                    <div
                        className="dashboard-action-wrapper"
                        ref={
                            notificationRef
                        }
                    >

                        <button
                            type="button"
                            className={[
                                "dashboard-icon-button",
                                notificationsOpen
                                    ? "active"
                                    : "",
                            ]
                                .filter(Boolean)
                                .join(" ")}
                            onClick={() => {
                                setNotificationsOpen(
                                    (current) =>
                                        !current
                                );

                                setProfileOpen(
                                    false
                                );
                            }}
                            aria-label="Notifications"
                            aria-expanded={
                                notificationsOpen
                            }
                        >

                            <Bell size={18} />

                            <span
                                className="notification-dot"
                                aria-hidden="true"
                            />

                        </button>


                        {notificationsOpen && (
                            <div
                                className="dashboard-popover notification-popover"
                                role="dialog"
                                aria-label="Notifications"
                            >

                                <div className="popover-heading">

                                    <strong>
                                        Notifications
                                    </strong>

                                    <span>
                                        {budgetAlerts.length} alerts
                                    </span>

                                </div>


                                {budgetAlerts.length >
                                0 ? (
                                    budgetAlerts
                                        .slice(
                                            0,
                                            3
                                        )
                                        .map(
                                            (
                                                alert,
                                                index
                                            ) => (
                                                <div
                                                    className="popover-item"
                                                    key={
                                                        alert.id ||
                                                        index
                                                    }
                                                >

                                                    <span className="popover-icon warning">

                                                        <AlertTriangle
                                                            size={
                                                                15
                                                            }
                                                        />

                                                    </span>

                                                    <div>

                                                        <strong>
                                                            Budget alert
                                                        </strong>

                                                        <small>
                                                            {
                                                                alert.message
                                                            }
                                                        </small>

                                                    </div>

                                                </div>
                                            )
                                        )
                                ) : (
                                    <div className="popover-item">

                                        <span className="popover-icon success">

                                            <ShieldCheck
                                                size={15}
                                            />

                                        </span>

                                        <div>

                                            <strong>
                                                All clear
                                            </strong>

                                            <small>
                                                No active budget alerts.
                                            </small>

                                        </div>

                                    </div>
                                )}

                            </div>
                        )}

                    </div>


                    <button
                        type="button"
                        className="dashboard-theme-button"
                        onClick={
                            onToggleTheme
                        }
                        aria-label={
                            theme === "dark"
                                ? "Switch to light theme"
                                : "Switch to dark theme"
                        }
                        title={
                            theme === "dark"
                                ? "Light mode"
                                : "Dark mode"
                        }
                    >

                        <span className="theme-icon">

                            {theme ===
                            "dark" ? (
                                <Sun size={18} />
                            ) : (
                                <Moon size={18} />
                            )}

                        </span>

                    </button>


                    <div
                        className="dashboard-action-wrapper profile-wrapper"
                        ref={profileRef}
                    >

                        <button
                            type="button"
                            className={[
                                "dashboard-profile",
                                profileOpen
                                    ? "active"
                                    : "",
                            ]
                                .filter(Boolean)
                                .join(" ")}
                            onClick={() => {
                                setProfileOpen(
                                    (current) =>
                                        !current
                                );

                                setNotificationsOpen(
                                    false
                                );
                            }}
                            aria-expanded={
                                profileOpen
                            }
                            aria-label="Open profile menu"
                        >

                            <span className="profile-avatar">
                                AD
                            </span>

                            <span className="profile-copy">

                                <strong>
                                    TCCI Administrator
                                </strong>

                                <small>
                                    ADMIN
                                </small>

                            </span>

                            <ChevronDown
                                className="profile-chevron"
                                size={15}
                            />

                        </button>


                        {profileOpen && (
                            <div
                                className="dashboard-popover profile-popover"
                                role="dialog"
                                aria-label="Profile menu"
                            >

                                <div className="profile-popover-heading">

                                    <span className="profile-popover-avatar">
                                        AD
                                    </span>

                                    <div>

                                        <strong>
                                            TCCI Administrator
                                        </strong>

                                        <span>
                                            Executive Administration
                                        </span>

                                    </div>

                                </div>


                                <Link
                                    to="/profile"
                                    className="profile-menu-item"
                                    onClick={() =>
                                        setProfileOpen(
                                            false
                                        )
                                    }
                                >

                                    <ShieldCheck
                                        size={15}
                                    />

                                    My Profile

                                </Link>


                                <Link
                                    to="/settings"
                                    className="profile-menu-item"
                                    onClick={() =>
                                        setProfileOpen(
                                            false
                                        )
                                    }
                                >

                                    <FileText
                                        size={15}
                                    />

                                    Account Settings

                                </Link>

                            </div>
                        )}

                    </div>

                </div>

            </section>


            {/* HERO */}

            <section className="executive-hero">

                <div className="hero-copy">

                    <div className="executive-eyebrow">

                        <span className="eyebrow-pulse" />

                        EXECUTIVE FINANCIAL INTELLIGENCE

                    </div>

                    <h1>
                        Financial Overview
                        <span>.</span>
                    </h1>

                    <p>
                        A real-time executive view
                        of financial performance,
                        profitability, projects and
                        risk indicators.
                    </p>

                </div>


                <div className="hero-right">

                    <div className="hero-date-card">

                        <CalendarDays size={17} />

                        <div>

                            <span>
                                REPORTING DATE
                            </span>

                            <strong>
                                {formatDate(
                                    selectedDate
                                )}
                            </strong>

                        </div>

                    </div>


                    <div className="freshness-pill">

                        <span />

                        <div>

                            <small>
                                DATA FRESHNESS
                            </small>

                            <strong>
                                {dashboardLoading
                                    ? "Refreshing..."
                                    : "Live backend data"}
                            </strong>

                        </div>

                    </div>

                </div>

            </section>


            {/* FILTERS */}

            <section className="executive-filter-panel">

                <div className="filter-panel-left">

                    <div className="filter-label">

                        <Filter size={15} />

                        <span>
                            Executive Filters
                        </span>

                    </div>


                    <button
                        type="button"
                        className={[
                            "date-range-button",
                            calendarOpen
                                ? "open"
                                : "",
                        ]
                            .filter(Boolean)
                            .join(" ")}
                        onClick={() =>
                            setCalendarOpen(
                                (current) =>
                                    !current
                            )
                        }
                        aria-expanded={
                            calendarOpen
                        }
                    >

                        <CalendarDays size={16} />

                        <span>
                            {selectedRange ===
                            "Custom Range"
                                ? customRangeLabel ||
                                  "Custom Range"
                                : selectedRange}
                        </span>

                        <ChevronDown
                            size={15}
                        />

                    </button>

                </div>


                <div className="filter-panel-right">

                    <button
                        type="button"
                        className={[
                            "more-filter-button",
                            moreFiltersOpen
                                ? "active"
                                : "",
                        ]
                            .filter(Boolean)
                            .join(" ")}
                        onClick={() =>
                            setMoreFiltersOpen(
                                (current) =>
                                    !current
                            )
                        }
                        aria-expanded={
                            moreFiltersOpen
                        }
                    >

                        <Filter size={14} />

                        More Filters

                        {activeFilterCount >
                            0 && (
                            <span className="filter-count">
                                {
                                    activeFilterCount
                                }
                            </span>
                        )}

                    </button>


                    <button
                        type="button"
                        className="clear-filters"
                        onClick={
                            handleClearFilters
                        }
                        disabled={
                            activeFilterCount ===
                                0 &&
                            !rangeStart &&
                            !rangeEnd
                        }
                    >

                        <X size={13} />

                        Clear

                    </button>


                    <button
                        type="button"
                        className="export-button"
                        onClick={
                            handleExport
                        }
                        disabled={
                            dashboardLoading
                        }
                    >

                        <Download size={15} />

                        Export

                    </button>

                </div>


                {calendarOpen && (
                    <div
                        className="calendar-popover"
                        role="dialog"
                        aria-label="Date range selector"
                    >

                        <div className="calendar-quick-ranges">

                            <div className="calendar-quick-title">
                                DATE RANGE
                            </div>

                            {quickRanges.map(
                                (range) => (
                                    <button
                                        key={
                                            range
                                        }
                                        type="button"
                                        className={
                                            selectedRange ===
                                            range
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            handleQuickRange(
                                                range
                                            )
                                        }
                                    >
                                        {range}
                                    </button>
                                )
                            )}

                        </div>


                        <div className="calendar-main">

                            <div className="calendar-header">

                                <div>

                                    <small>
                                        SELECT DATE
                                    </small>

                                    <strong>
                                        {
                                            monthNames[
                                                calendarMonth
                                            ]
                                        }{" "}
                                        {
                                            calendarYear
                                        }
                                    </strong>

                                </div>


                                <div className="calendar-actions">

                                    <button
                                        type="button"
                                        onClick={
                                            goToToday
                                        }
                                    >
                                        Today
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            moveCalendarMonth(
                                                "previous"
                                            )
                                        }
                                        aria-label="Previous month"
                                    >
                                        <ChevronLeft
                                            size={16}
                                        />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            moveCalendarMonth(
                                                "next"
                                            )
                                        }
                                        aria-label="Next month"
                                    >
                                        <ChevronRight
                                            size={16}
                                        />
                                    </button>

                                </div>

                            </div>


                            <div className="calendar-selected-range">

                                <CalendarDays
                                    size={15}
                                />

                                <span>

                                    {rangeStart
                                        ? formatDate(
                                              rangeStart
                                          )
                                        : "Start date"}

                                    {" → "}

                                    {rangeEnd
                                        ? formatDate(
                                              rangeEnd
                                          )
                                        : "End date"}

                                </span>

                            </div>


                            <div className="calendar-weekdays">

                                {[
                                    "Sun",
                                    "Mon",
                                    "Tue",
                                    "Wed",
                                    "Thu",
                                    "Fri",
                                    "Sat",
                                ].map(
                                    (day) => (
                                        <span
                                            key={
                                                day
                                            }
                                        >
                                            {day}
                                        </span>
                                    )
                                )}

                            </div>


                            <div className="calendar-grid">

                                {calendarDays.map(
                                    (
                                        calendarDay,
                                        index
                                    ) => (
                                        <button
                                            type="button"
                                            key={`${calendarDay.day}-${index}`}
                                            className={[
                                                calendarDay.muted
                                                    ? "muted"
                                                    : "",

                                                isToday(
                                                    calendarDay
                                                )
                                                    ? "today"
                                                    : "",

                                                isSelected(
                                                    calendarDay
                                                )
                                                    ? "selected"
                                                    : "",

                                                isRangeStart(
                                                    calendarDay
                                                )
                                                    ? "range-start"
                                                    : "",

                                                isRangeEnd(
                                                    calendarDay
                                                )
                                                    ? "range-end"
                                                    : "",

                                                isRangeBetween(
                                                    calendarDay
                                                )
                                                    ? "range-between"
                                                    : "",
                                            ]
                                                .filter(
                                                    Boolean
                                                )
                                                .join(" ")}
                                            onClick={() =>
                                                !calendarDay.muted &&
                                                handleDateClick(
                                                    calendarDay.day
                                                )
                                            }
                                            disabled={
                                                calendarDay.muted
                                            }
                                        >
                                            {
                                                calendarDay.day
                                            }
                                        </button>
                                    )
                                )}

                            </div>


                            <div className="calendar-footer">

                                <span>
                                    {selectedRange ===
                                    "Custom Range"
                                        ? customRangeLabel ||
                                          "Choose a date range"
                                        : `Active: ${selectedRange}`}
                                </span>

                                {rangeStart &&
                                    rangeEnd && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setRangeStart(
                                                    null
                                                );

                                                setRangeEnd(
                                                    null
                                                );

                                                setSelectedRange(
                                                    "This Month"
                                                );

                                                setSelectedDate(
                                                    today
                                                );
                                            }}
                                        >
                                            Reset range
                                        </button>
                                    )}

                            </div>

                        </div>

                    </div>
                )}


                {moreFiltersOpen && (
                    <div className="secondary-filters">

                        <label>

                            Department

                            <select
                                value={
                                    department
                                }
                                onChange={(
                                    event
                                ) =>
                                    setDepartment(
                                        event.target.value
                                    )
                                }
                            >

                                <option value="All Departments">
                                    All Departments
                                </option>

                                {backendDepartmentList.map(
                                    (
                                        item
                                    ) => (
                                        <option
                                            key={
                                                item.id
                                            }
                                            value={
                                                item.name
                                            }
                                        >
                                            {
                                                item.name
                                            }
                                        </option>
                                    )
                                )}

                            </select>

                        </label>


                        <label>

                            Project

                            <select
                                value={
                                    project
                                }
                                onChange={(
                                    event
                                ) =>
                                    setProject(
                                        event.target.value
                                    )
                                }
                            >

                                <option value="All Projects">
                                    All Projects
                                </option>

                                {backendProjectList.map(
                                    (
                                        item
                                    ) => (
                                        <option
                                            key={
                                                item.id
                                            }
                                            value={
                                                item.name
                                            }
                                        >
                                            {
                                                item.name
                                            }
                                        </option>
                                    )
                                )}

                            </select>

                        </label>

                    </div>
                )}

            </section>


            {/* REPORT CONTEXT */}

            <div className="report-context">

                <div className="context-left">

                    <Clock3 size={14} />

                    <span>
                        Reporting period:
                    </span>

                    <strong>
                        {reportingPeriodLabel}
                    </strong>

                </div>


                <div className="context-right">

                    <span>
                        Currency{" "}
                        <strong>
                            PKR
                        </strong>
                    </span>

                    <span>
                        Department{" "}
                        <strong>
                            {department}
                        </strong>
                    </span>

                    <span>
                        Project{" "}
                        <strong>
                            {project}
                        </strong>
                    </span>

                </div>

            </div>


            {/* ERROR */}

            {dashboardError && (
                <div
                    className="dashboard-card"
                    style={{
                        marginBottom:
                            "18px",
                        padding:
                            "18px",
                    }}
                >

                    <div
                        style={{
                            display:
                                "flex",
                            alignItems:
                                "center",
                            gap: "10px",
                        }}
                    >

                        <AlertTriangle
                            size={18}
                        />

                        <strong>
                            Dashboard data could not be loaded.
                        </strong>

                    </div>

                    <p>
                        {dashboardError}
                    </p>

                </div>
            )}


            {/* KPI */}

            <section className="kpi-grid">

                {kpis.map(
                    (kpi) => {
                        const Icon =
                            kpi.icon;

                        return (
                            <article
                                className={`executive-kpi-card ${kpi.tone}`}
                                key={
                                    kpi.label
                                }
                            >

                                <div className="kpi-card-top">

                                    <div className="kpi-icon">

                                        <Icon
                                            size={18}
                                        />

                                    </div>

                                    <button
                                        type="button"
                                        className="kpi-menu"
                                        aria-label={`${kpi.label} options`}
                                    >
                                        <MoreHorizontal
                                            size={17}
                                        />
                                    </button>

                                </div>


                                <div className="kpi-label">
                                    {
                                        kpi.label
                                    }
                                </div>


                                <div className="kpi-value">

                                    {dashboardLoading
                                        ? "Loading..."
                                        : kpi.value}

                                    {kpi.suffix && (
                                        <small>
                                            {
                                                kpi.suffix
                                            }
                                        </small>
                                    )}

                                </div>


                                <div className="kpi-subtitle">
                                    {
                                        kpi.subtitle
                                    }
                                </div>


                                {kpi.label ===
                                "Current Cash Runway" ? (
                                    <>
                                        <div className="runway-progress">

                                            <span
                                                style={{
                                                    width: `${Math.min(
                                                        Math.max(
                                                            cashRunway *
                                                                10,
                                                            0
                                                        ),
                                                        100
                                                    )}%`,
                                                }}
                                            />

                                        </div>


                                        <div className="runway-footer">

                                            <span>

                                                <ShieldCheck
                                                    size={12}
                                                />

                                                Live backend source

                                            </span>

                                            <strong>
                                                {
                                                    kpi.status
                                                }
                                            </strong>

                                        </div>

                                    </>
                                ) : (
                                    <div className="kpi-bottom">

                                        <span
                                            className={
                                                netProfit >=
                                                0
                                                    ? "positive"
                                                    : "negative"
                                            }
                                        >

                                            {netProfit >=
                                            0 ? (
                                                <ArrowUpRight
                                                    size={
                                                        13
                                                    }
                                                />
                                            ) : (
                                                <ArrowDownRight
                                                    size={
                                                        13
                                                    }
                                                />
                                            )}

                                            Live

                                        </span>

                                        <span>
                                            backend
                                        </span>

                                        <strong>
                                            {
                                                kpi.status
                                            }
                                        </strong>

                                    </div>
                                )}

                            </article>
                        );
                    }
                )}

            </section>


            {/* ANALYTICS */}

            <section className="analytics-layout">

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
                                Financial movement
                                across the selected
                                reporting window.
                            </p>

                        </div>


                        <div className="chart-legend">

                            <span>
                                <i className="legend-dot income" />
                                Income
                            </span>

                            <span>
                                <i className="legend-dot expenses" />
                                Expenses
                            </span>

                        </div>

                    </div>


                    <div className="chart-summary">

                        <div>

                            <span>
                                PERIOD INCOME
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    revenue
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                PERIOD EXPENSES
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    expenses
                                )}
                            </strong>

                        </div>


                        <div className="highlight">

                            <span>
                                NET MOVEMENT
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    netProfit
                                )}
                            </strong>

                        </div>

                    </div>


                    <div className="premium-chart">

                        <ResponsiveContainer
                            width="100%"
                            height={290}
                        >

                            <LineChart
                                data={
                                    chartData
                                }
                                margin={{
                                    top: 15,
                                    right: 8,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >

                                <CartesianGrid
                                    vertical={false}
                                    strokeDasharray="4 6"
                                    stroke="rgba(148,163,184,0.10)"
                                />

                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "var(--text-muted)",
                                        fontSize: 11,
                                    }}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: "var(--text-muted)",
                                        fontSize: 10,
                                    }}
                                    tickFormatter={(
                                        value
                                    ) =>
                                        `${Math.round(
                                            value /
                                                1000000
                                        )}M`
                                    }
                                />

                                <Tooltip
                                    content={
                                        <ExecutiveChartTooltip />
                                    }
                                />

                                <Line
                                    type="monotone"
                                    dataKey="income"
                                    name="Income"
                                    stroke="#35d7e8"
                                    strokeWidth={3}
                                    fill="none"
                                    connectNulls
                                    dot={false}
                                    activeDot={{
                                        r: 5,
                                    }}
                                    isAnimationActive={false}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="expenses"
                                    name="Expenses"
                                    stroke="#8794f8"
                                    strokeWidth={3}
                                    fill="none"
                                    connectNulls
                                    dot={false}
                                    activeDot={{
                                        r: 5,
                                    }}
                                    isAnimationActive={false}
                                />

                            </LineChart>

                        </ResponsiveContainer>

                    </div>


                    <div className="chart-footer">

                        <span>
                            <Activity size={13} />

                            Real-time backend
                            financial trend

                        </span>

                        <strong>
                            {netProfit >= 0
                                ? "Net movement positive"
                                : "Net movement negative"}
                        </strong>

                    </div>

                </article>


                {/* EXECUTIVE SIGNAL */}

                <article className="dashboard-card signal-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                EXECUTIVE SIGNAL
                            </div>

                            <h2>
                                Financial position
                            </h2>

                        </div>

                        <Sparkles size={18} />

                    </div>


                    <div className="signal-icon">
                        <Sparkles size={22} />
                    </div>


                    <h3>

                        Financial position is{" "}

                        <span>
                            {netProfit >=
                            0
                                ? "positive."
                                : "under pressure."}
                        </span>

                    </h3>


                    <p>
                        Revenue and expense
                        performance is calculated
                        directly from approved
                        financial records.
                    </p>


                    <div className="signal-metric">

                        <div>

                            <span>
                                PROFITABILITY
                            </span>

                            <strong>
                                {profitMargin.toFixed(
                                    1
                                )}
                                %
                            </strong>

                        </div>


                        <div className="signal-bar">

                            <span
                                style={{
                                    width: `${Math.min(
                                        Math.max(
                                            profitMargin,
                                            0
                                        ),
                                        100
                                    )}%`,
                                }}
                            />

                        </div>

                    </div>


                    <Link
                        to="/reports"
                        className="signal-action"
                    >

                        <FileText size={15} />

                        View Executive Report

                    </Link>

                </article>

            </section>


            {/* EXECUTIVE INSIGHTS */}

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

                    <div className="executive-insight-item neutral">

                        <div className="executive-insight-icon">

                            <TrendingUp
                                size={15}
                            />

                        </div>

                        <div>

                            <strong>
                                Revenue Performance
                            </strong>

                            <span>
                                Approved revenue for the selected reporting period is{" "}
                                {formatCompactCurrency(
                                    revenue
                                )}.
                            </span>

                        </div>

                    </div>


                    <div className="executive-insight-item neutral">

                        <div className="executive-insight-icon">

                            <CircleDollarSign
                                size={15}
                            />

                        </div>

                        <div>

                            <strong>
                                Profitability
                            </strong>

                            <span>
                                Net profit is{" "}
                                {formatCompactCurrency(
                                    netProfit
                                )}{" "}
                                with a margin of{" "}
                                {profitMargin.toFixed(
                                    1
                                )}
                                %.
                            </span>

                        </div>

                    </div>


                    <div className="executive-insight-item warning">

                        <div className="executive-insight-icon">

                            <AlertTriangle
                                size={15}
                            />

                        </div>

                        <div>

                            <strong>
                                Budget Monitoring
                            </strong>

                            <span>
                                {
                                    budgetAlerts.length
                                } project budget alert
                                {budgetAlerts.length ===
                                1
                                    ? ""
                                    : "s"}{" "}
                                currently returned by the backend.
                            </span>

                        </div>

                    </div>


                    <div className="executive-insight-item tax">

                        <div className="executive-insight-icon">

                            <Landmark
                                size={15}
                            />

                        </div>

                        <div>

                            <strong>
                                Tax Position
                            </strong>

                            <span>
                                Current tax reserve is{" "}
                                {formatCompactCurrency(
                                    taxReserve
                                )}
                                .
                            </span>

                        </div>

                    </div>

                </div>

            </section>


            {/* LOWER DASHBOARD */}

            <section className="lower-dashboard-grid">

                {/* PROJECT ALERTS */}

                <article className="dashboard-card project-alert-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                PROJECT CONTROL
                            </div>

                            <h2>
                                Budget Alerts
                            </h2>

                        </div>

                        <Target size={18} />

                    </div>


                    <div className="project-alert-list">

                        {budgetAlerts.length >
                        0 ? (
                            budgetAlerts.map(
                                (
                                    alert,
                                    index
                                ) => {
                                    const utilization =
                                        Number(
                                            alert.utilization ??
                                            alert.utilization_percentage ??
                                            0
                                        );

                                    const level =
                                        String(
                                            alert.level ||
                                            alert.status ||
                                            (
                                                utilization >=
                                                100
                                                    ? "critical"
                                                    : utilization >=
                                                      80
                                                    ? "warning"
                                                    : "healthy"
                                            )
                                        ).toLowerCase();

                                    return (
                                        <div
                                            className={`project-alert-row ${level}`}
                                            key={
                                                alert.id ||
                                                index
                                            }
                                        >

                                            <div className="project-status-icon">

                                                <Target
                                                    size={16}
                                                />

                                            </div>


                                            <div className="project-info">

                                                <strong>
                                                    {
                                                        alert.project ||
                                                        alert.project_name ||
                                                        "Project"
                                                    }
                                                </strong>

                                                <span>
                                                    {
                                                        alert.message ||
                                                        `${utilization.toFixed(
                                                            1
                                                        )}% of allocated budget utilized.`
                                                    }
                                                </span>


                                                <div className="project-budget-bar">

                                                    <span
                                                        style={{
                                                            width: `${Math.min(
                                                                Math.max(
                                                                    utilization,
                                                                    0
                                                                ),
                                                                100
                                                            )}%`,
                                                        }}
                                                    />

                                                </div>


                                                <div className="project-meta">

                                                    <span>
                                                        Spent{" "}
                                                        {formatCompactCurrency(
                                                            alert.spent ??
                                                            alert.actual_spend ??
                                                            0
                                                        )}
                                                    </span>

                                                    <span>
                                                        Budget{" "}
                                                        {formatCompactCurrency(
                                                            alert.budget ??
                                                            alert.allocated_budget ??
                                                            0
                                                        )}
                                                    </span>

                                                </div>

                                            </div>


                                            <strong className="project-utilization">
                                                {
                                                    utilization.toFixed(
                                                        1
                                                    )
                                                }
                                                %
                                            </strong>

                                        </div>
                                    );
                                }
                            )
                        ) : (
                            <div className="activity-empty">

                                <ShieldCheck
                                    size={18}
                                />

                                <strong>
                                    No budget alerts
                                </strong>

                                <span>
                                    All monitored projects are currently within limits.
                                </span>

                            </div>
                        )}

                    </div>

                </article>


                {/* TAX */}

                <article className="dashboard-card tax-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                TAX INTELLIGENCE
                            </div>

                            <h2>
                                Tax Snapshot
                            </h2>

                        </div>

                        <Landmark size={18} />

                    </div>


                    <div className="tax-estimate">

                        <span>
                            ESTIMATED TAX RESERVE
                        </span>

                        <strong>
                            {formatCurrency(
                                taxReserve
                            )}
                        </strong>

                    </div>


                    <div className="tax-metrics">

                        <div>

                            <span>
                                Collected
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    taxCollected
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Paid
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    taxPaid
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Effective Rate
                            </span>

                            <strong>
                                {
                                    effectiveTaxRate.toFixed(
                                        1
                                    )
                                }
                                %
                            </strong>

                        </div>

                    </div>


                    <div className="tax-note">

                        <ShieldCheck size={14} />

                        <span>
                            Tax figures are sourced from
                            the financial backend.
                        </span>

                    </div>

                </article>


                {/* RECENT ACTIVITY */}

                <article className="dashboard-card activity-card">

                    <div className="analytics-card-header compact">

                        <div>

                            <div className="section-kicker">
                                RECENT ACTIVITY
                            </div>

                            <h2>
                                Financial Activity
                            </h2>

                        </div>

                        <Activity size={18} />

                    </div>


                    <div className="activity-list">

                        {filteredActivity.length >
                        0 ? (
                            filteredActivity
                                .slice(
                                    0,
                                    10
                                )
                                .map(
                                    (
                                        item,
                                        index
                                    ) => {
                                        const type =
                                            String(
                                                item.type ||
                                                item.transaction_type ||
                                                "expense"
                                            ).toLowerCase();

                                        const amount =
                                            Number(
                                                item.amount ??
                                                item.net_amount ??
                                                0
                                            );

                                        return (
                                            <div
                                                className="activity-row"
                                                key={
                                                    item.id ||
                                                    item.transaction_id ||
                                                    index
                                                }
                                            >

                                                <div
                                                    className={`activity-icon ${type === "revenue" || type === "income" ? "income" : "expense"}`}
                                                >

                                                    {type ===
                                                        "revenue" ||
                                                    type ===
                                                        "income" ? (
                                                        <ArrowUpRight
                                                            size={
                                                                15
                                                            }
                                                        />
                                                    ) : (
                                                        <ArrowDownRight
                                                            size={
                                                                15
                                                            }
                                                        />
                                                    )}

                                                </div>


                                                <div className="activity-info">

                                                    <strong>
                                                        {
                                                            item.title ||
                                                            item.description ||
                                                            item.reference ||
                                                            item.transaction_number ||
                                                            "Financial transaction"
                                                        }
                                                    </strong>

                                                    <span>
                                                        {
                                                            item.reference ||
                                                            item.transaction_number ||
                                                            ""
                                                        }{" "}
                                                        {item.date ||
                                                        item.transaction_date
                                                            ? `· ${
                                                                  item.date ||
                                                                  item.transaction_date
                                                              }`
                                                            : ""}
                                                    </span>

                                                </div>


                                                <strong className="activity-amount">

                                                    {type ===
                                                        "revenue" ||
                                                    type ===
                                                        "income"
                                                        ? "+"
                                                        : "−"}

                                                    {formatCompactCurrency(
                                                        amount
                                                    )}

                                                </strong>

                                            </div>
                                        );
                                    }
                                )
                        ) : (
                            <div className="activity-empty">

                                <Search
                                    size={18}
                                />

                                <strong>
                                    No matching activity
                                </strong>

                                <span>
                                    No recent backend transactions were returned.
                                </span>

                            </div>
                        )}

                    </div>

                </article>

            </section>


            {/* STATUS */}

            <footer className="dashboard-status-bar">

                <div>

                    <span className="status-dot" />

                    <strong>
                        {dashboardError
                            ? "Data Service Warning"
                            : "System Operational"}
                    </strong>

                    <span>
                        {dashboardError
                            ? "Dashboard API requires attention"
                            : "All financial services available"}
                    </span>

                </div>


                <div>

                    <span>
                        Last updated:
                    </span>

                    <strong>
                        {dashboardLoading
                            ? "Refreshing..."
                            : "Just now"}
                    </strong>

                </div>

            </footer>

        </div>
    );
}

export default ExecutiveOverview;