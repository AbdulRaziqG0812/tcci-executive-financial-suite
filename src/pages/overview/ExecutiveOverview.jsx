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

import {
    executiveOverviewData,
} from "../../data/executiveOverviewData";

import "./ExecutiveOverview.css";


/* =========================================================
   QUICK DATE RANGES
   ========================================================= */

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


/* =========================================================
   FORMATTING
   ========================================================= */

function formatCurrency(value) {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency:
            executiveOverviewData.currency || "PKR",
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


/* =========================================================
   DATE HELPERS
   ========================================================= */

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
    const result = endOfDay(
        startOfWeek(date)
    );

    result.setDate(
        result.getDate() + 6
    );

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
        Math.floor(
            date.getMonth() / 3
        ) * 3;

    return new Date(
        date.getFullYear(),
        quarterStartMonth,
        1
    );
}


function endOfQuarter(date) {
    const quarterStart =
        startOfQuarter(date);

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

    return date.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }
    );
}


function sameDay(first, second) {
    if (!first || !second) {
        return false;
    }

    return (
        first.getFullYear() ===
            second.getFullYear() &&
        first.getMonth() ===
            second.getMonth() &&
        first.getDate() ===
            second.getDate()
    );
}


/* =========================================================
   DATE RANGE RESOLVER
   ========================================================= */

function resolveDateRange(
    range,
    today,
    customStart,
    customEnd
) {
    const current =
        startOfDay(today);

    switch (range) {
        case "Today":
            return {
                start: current,
                end: endOfDay(current),
            };

        case "Yesterday": {
            const yesterday =
                addDays(current, -1);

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
            const previousWeekStart =
                addDays(
                    startOfWeek(current),
                    -7
                );

            return {
                start: previousWeekStart,
                end: endOfWeek(
                    previousWeekStart
                ),
            };
        }

        case "This Month":
            return {
                start: startOfMonth(current),
                end: endOfMonth(current),
            };

        case "Last Month": {
            const previousMonth =
                new Date(
                    current.getFullYear(),
                    current.getMonth() - 1,
                    1
                );

            return {
                start: startOfMonth(
                    previousMonth
                ),
                end: endOfMonth(
                    previousMonth
                ),
            };
        }

        case "This Quarter":
            return {
                start: startOfQuarter(current),
                end: endOfQuarter(current),
            };

        case "Last Quarter": {
            const previousQuarter =
                new Date(
                    current.getFullYear(),
                    current.getMonth() - 3,
                    1
                );

            return {
                start: startOfQuarter(
                    previousQuarter
                ),
                end: endOfQuarter(
                    previousQuarter
                ),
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
            const start =
                customStart
                    ? startOfDay(customStart)
                    : current;

            const end =
                customEnd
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


/* =========================================================
   PERIOD DATA
   ========================================================= */

function getPeriodData({
    period,
    customStart,
    customEnd,
    department,
    project,
}) {
    const base =
        executiveOverviewData.periods.month;

    const multipliers = {
        Today: 0.12,
        Yesterday: 0.11,
        "This Week": 0.28,
        "Last Week": 0.25,
        "This Month": 1,
        "Last Month": 0.94,
        "This Quarter": 2.94,
        "Last Quarter": 2.76,
        "Year to Date": 10.05,
        "Last Year": 11.42,
    };

    let multiplier =
        multipliers[period] || 1;


    /* CUSTOM RANGE */

    if (
        period === "Custom Range" &&
        customStart
    ) {
        const rangeStart =
            startOfDay(customStart);

        const rangeEnd =
            customEnd
                ? endOfDay(customEnd)
                : endOfDay(customStart);

        const difference =
            Math.max(
                1,
                Math.ceil(
                    (
                        rangeEnd.getTime() -
                        rangeStart.getTime()
                    ) / 86400000
                ) + 1
            );

        multiplier =
            difference / 30;
    }


    /* DEPARTMENT EFFECT */

    const departmentFactors = {
        "All Departments": 1,
        Technology: 1.08,
        Finance: 0.82,
        Operations: 0.91,
        "Research & Innovation": 0.76,
    };

    multiplier *=
        departmentFactors[department] || 1;


    /* PROJECT EFFECT */

    const projectFactors = {
        "All Projects": 1,
        "Digital Transformation": 1.12,
        "Research Commercialization": 0.88,
        "Cyber Security": 0.79,
        "Technology Transfer": 0.94,
    };

    multiplier *=
        projectFactors[project] || 1;


    const revenue =
        Math.max(
            0,
            Math.round(
                base.revenue * multiplier
            )
        );

    const expenses =
        Math.max(
            0,
            Math.round(
                base.expenses * multiplier
            )
        );

    const netProfit =
        revenue - expenses;

    const profitMargin =
        revenue > 0
            ? (netProfit / revenue) * 100
            : 0;


    return {
        revenue,
        expenses,
        netProfit,
        profitMargin,
        cashRunway:
            base.cashRunway,
    };
}


/* =========================================================
   CHART TOOLTIP
   ========================================================= */

function ExecutiveChartTooltip({
    active,
    payload,
    label,
}) {
    if (
        !active ||
        !payload?.length
    ) {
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

            <strong>
                {label}
            </strong>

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


/* =========================================================
   EXECUTIVE OVERVIEW
   ========================================================= */

function ExecutiveOverview({
    theme,
    onToggleTheme,
    onOpenSidebar,
}) {
    /* =======================================================
       STABLE TODAY
       ======================================================= */

    const [today, setToday] =
        useState(() =>
            startOfDay(new Date())
        );


    /* =======================================================
       REFS
       ======================================================= */

    const notificationRef =
        useRef(null);

    const profileRef =
        useRef(null);

    const searchRef =
        useRef(null);


    /* =======================================================
       DATE STATE
       ======================================================= */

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


    /* =======================================================
       FILTER STATE
       ======================================================= */

    const [department, setDepartment] =
        useState("All Departments");

    const [project, setProject] =
        useState("All Projects");

    const [moreFiltersOpen, setMoreFiltersOpen] =
        useState(false);


    /* =======================================================
       TOPBAR STATE
       ======================================================= */

    const [search, setSearch] =
        useState("");

    const [notificationsOpen, setNotificationsOpen] =
        useState(false);

    const [profileOpen, setProfileOpen] =
        useState(false);


    /* =======================================================
       REFRESH DAY
       ======================================================= */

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
            window.clearInterval(
                timer
            );
    }, []);


    /* =======================================================
       RESOLVED DATE RANGE
       ======================================================= */

    const resolvedDateRange =
        useMemo(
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


    /* =======================================================
       PERIOD DATA
       ======================================================= */

    const periodData =
        useMemo(
            () =>
                getPeriodData({
                    period:
                        selectedRange,
                    customStart:
                        rangeStart,
                    customEnd:
                        rangeEnd,
                    department,
                    project,
                }),
            [
                selectedRange,
                rangeStart,
                rangeEnd,
                department,
                project,
            ]
        );


    /* =======================================================
       CHART DATA
       ======================================================= */

    const chartData =
        useMemo(() => {
            const baseRevenue =
                executiveOverviewData
                    .periods
                    .month
                    .revenue;

            const multiplier =
                baseRevenue > 0
                    ? periodData.revenue /
                      baseRevenue
                    : 1;

            return (
                executiveOverviewData
                    .chartData || []
            ).map(
                (item) => ({
                    month:
                        item.month,

                    income:
                        Math.round(
                            Number(
                                item.income
                            ) *
                                multiplier
                        ),

                    expenses:
                        Math.round(
                            Number(
                                item.expenses
                            ) *
                                multiplier
                        ),
                })
            );
        }, [
            periodData.revenue,
        ]);


    /* =======================================================
       SEARCHED ACTIVITY
       ======================================================= */

    const filteredActivity =
        useMemo(() => {
            const items =
                executiveOverviewData
                    .recentActivity || [];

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
                        item.title
                    )
                        .toLowerCase()
                        .includes(query) ||
                    String(
                        item.reference
                    )
                        .toLowerCase()
                        .includes(query) ||
                    String(
                        item.date
                    )
                        .toLowerCase()
                        .includes(query)
            );
        }, [search]);


    /* =======================================================
       ACTIVE FILTER COUNT
       ======================================================= */

    const activeFilterCount =
        [
            department !==
                "All Departments",

            project !==
                "All Projects",

            selectedRange !==
                "This Month",
        ].filter(Boolean).length;


    /* =======================================================
       CLOSE POPOVERS
       ======================================================= */

    const closeTopbarPopovers =
        () => {
            setNotificationsOpen(
                false
            );

            setProfileOpen(false);
        };


    /* =======================================================
       OUTSIDE CLICK
       ======================================================= */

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


    /* =======================================================
       ESCAPE KEY
       ======================================================= */

    useEffect(() => {
        const handleEscape =
            (event) => {
                if (
                    event.key !==
                    "Escape"
                ) {
                    return;
                }

                setNotificationsOpen(
                    false
                );

                setProfileOpen(false);

                setCalendarOpen(false);

                setMoreFiltersOpen(
                    false
                );
            };

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, []);


    /* =======================================================
       SEARCH SHORTCUT
       ======================================================= */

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

        return () => {
            document.removeEventListener(
                "keydown",
                handleSearchShortcut
            );
        };
    }, []);


    /* =======================================================
       QUICK RANGE
       ======================================================= */

    const handleQuickRange =
        (range) => {
            setSelectedRange(
                range
            );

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


    /* =======================================================
       DATE CLICK
       ======================================================= */

    const handleDateClick =
        (day) => {
            const date =
                new Date(
                    calendarYear,
                    calendarMonth,
                    day
                );

            setSelectedDate(date);

            /*
             * Start new range.
             */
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

            /*
             * Complete range.
             */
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

            /*
             * Keep selected range visible
             * after second click.
             */
            setCalendarOpen(true);
        };


    /* =======================================================
       CALENDAR NAVIGATION
       ======================================================= */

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


    /* =======================================================
       GO TO TODAY
       ======================================================= */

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


    /* =======================================================
       CALENDAR DAYS
       ======================================================= */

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

            /*
             * Previous month.
             */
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

            /*
             * Current month.
             */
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

            /*
             * Next month.
             */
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


    /* =======================================================
       CALENDAR DATE
       ======================================================= */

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


    /* =======================================================
       CALENDAR STATES
       ======================================================= */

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


    /* =======================================================
       CUSTOM RANGE LABEL
       ======================================================= */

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


    /* =======================================================
       REPORTING PERIOD LABEL
       ======================================================= */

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
            } =
                resolvedDateRange;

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


    /* =======================================================
       CLEAR FILTERS
       ======================================================= */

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


    /* =======================================================
       EXPORT CSV
       ======================================================= */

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
                periodData.revenue,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Total Expenses",
                periodData.expenses,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Net Profit",
                periodData.netProfit,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Profit Margin",
                `${periodData.profitMargin.toFixed(
                    1
                )}%`,
                reportingPeriodLabel,
                department,
                project,
            ],

            [
                "Cash Runway",
                `${periodData.cashRunway} months`,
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


    /* =======================================================
       KPI DATA
       ======================================================= */

    const kpis = useMemo(
        () => [
            {
                label:
                    "Total Revenue",
                value:
                    formatCurrency(
                        periodData.revenue
                    ),
                subtitle:
                    "Recognized income",
                change:
                    "12.8%",
                direction:
                    "up",
                icon:
                    TrendingUp,
                tone:
                    "cyan",
                status:
                    "Strong growth",
            },

            {
                label:
                    "Total Expenses",
                value:
                    formatCurrency(
                        periodData.expenses
                    ),
                subtitle:
                    "Recorded expenses",
                change:
                    "4.7%",
                direction:
                    "down",
                icon:
                    ArrowDownRight,
                tone:
                    "violet",
                status:
                    "Controlled",
            },

            {
                label:
                    "Net Profit",
                value:
                    formatCurrency(
                        periodData.netProfit
                    ),
                subtitle:
                    "Revenue − Expenses",
                change:
                    "18.4%",
                direction:
                    "up",
                icon:
                    CircleDollarSign,
                tone:
                    "green",
                status:
                    "Above target",
            },

            {
                label:
                    "Profit Margin",
                value:
                    `${periodData.profitMargin.toFixed(
                        1
                    )}%`,
                subtitle:
                    "Net profit / revenue",
                change:
                    "3.2%",
                direction:
                    "up",
                icon:
                    BarChart3,
                tone:
                    "blue",
                status:
                    "Healthy",
            },

            {
                label:
                    "Current Cash Runway",
                value:
                    periodData.cashRunway,
                suffix:
                    "months",
                subtitle:
                    "Available cash / average monthly burn",
                change:
                    null,
                icon:
                    WalletCards,
                tone:
                    "amber",
                status:
                    "Healthy",
                demo:
                    true,
            },
        ],
        [periodData]
    );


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


            {/* =================================================
                TOP COMMAND BAR
            ================================================== */}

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

                    {/* SEARCH */}

                    <div className="dashboard-search">

                        <Search size={17} />

                        <input
                            ref={searchRef}
                            value={search}
                            onChange={(
                                event
                            ) =>
                                setSearch(
                                    event
                                        .target
                                        .value
                                )
                            }
                            placeholder="Search transactions, projects..."
                            aria-label="Search transactions and projects"
                        />

                        <kbd>
                            ⌘ K
                        </kbd>

                    </div>


                    {/* NOTIFICATIONS */}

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
                                        3 new
                                    </span>

                                </div>


                                <div className="popover-item">

                                    <span className="popover-icon warning">

                                        <AlertTriangle
                                            size={15}
                                        />

                                    </span>

                                    <div>

                                        <strong>
                                            Budget alert
                                        </strong>

                                        <small>
                                            Cyber Security exceeded budget.
                                        </small>

                                    </div>

                                </div>


                                <div className="popover-item">

                                    <span className="popover-icon success">

                                        <ShieldCheck
                                            size={15}
                                        />

                                    </span>

                                    <div>

                                        <strong>
                                            Data refreshed
                                        </strong>

                                        <small>
                                            Financial data is up to date.
                                        </small>

                                    </div>

                                </div>

                            </div>
                        )}

                    </div>


                    {/* THEME */}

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


                    {/* PROFILE */}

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
                                AM
                            </span>

                            <span className="profile-copy">

                                <strong>
                                    Alex Morgan
                                </strong>

                                <small>
                                    CEO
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
                                        AM
                                    </span>

                                    <div>

                                        <strong>
                                            Alex Morgan
                                        </strong>

                                        <span>
                                            Chief Executive Officer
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


            {/* =================================================
                HERO
            ================================================== */}

            <section className="executive-hero">

                <div className="hero-copy">

                    <div className="executive-eyebrow">

                        <span className="eyebrow-pulse" />

                        EXECUTIVE FINANCIAL INTELLIGENCE

                    </div>


                    <h1>
                        Financial Overview
                        <span>
                            .
                        </span>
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
                                Updated 2 minutes ago
                            </strong>

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
                FILTER / CALENDAR
            ================================================== */}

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
                        aria-label="Select reporting date range"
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
                    >

                        <Download size={15} />

                        Export

                    </button>

                </div>


                {/* CALENDAR */}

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
                                            aria-label={
                                                calendarDay.muted
                                                    ? "Unavailable date"
                                                    : `${calendarDay.day} ${monthNames[calendarMonth]} ${calendarYear}`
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


                {/* MORE FILTERS */}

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
                                        event
                                            .target
                                            .value
                                    )
                                }
                            >

                                {executiveOverviewData.filters.departments.map(
                                    (
                                        item
                                    ) => (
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
                                        event
                                            .target
                                            .value
                                    )
                                }
                            >

                                {executiveOverviewData.filters.projects.map(
                                    (
                                        item
                                    ) => (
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

                        </label>

                    </div>
                )}

            </section>


            {/* =================================================
                REPORT CONTEXT
            ================================================== */}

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
                            {
                                executiveOverviewData.currency ||
                                "PKR"
                            }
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


            {/* =================================================
                KPI
            ================================================== */}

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


                                    {kpi.demo && (
                                        <span className="demo-badge">
                                            DEMO
                                        </span>
                                    )}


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

                                    {kpi.value}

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


                                {kpi.change ? (
                                    <div className="kpi-bottom">

                                        <span
                                            className={
                                                kpi.direction ===
                                                "up"
                                                    ? "positive"
                                                    : "negative"
                                            }
                                        >

                                            {kpi.direction ===
                                            "up" ? (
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

                                            {
                                                kpi.change
                                            }

                                        </span>

                                        <span>
                                            vs previous
                                            period
                                        </span>

                                        <strong>
                                            {
                                                kpi.status
                                            }
                                        </strong>

                                    </div>
                                ) : (
                                    <>

                                        <div className="runway-progress">

                                            <span
                                                style={{
                                                    width: `${Math.min(
                                                        Number(
                                                            periodData.cashRunway
                                                        ) *
                                                            10,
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

                                                Source configured
                                                in backend

                                            </span>

                                            <strong>
                                                {
                                                    kpi.status
                                                }
                                            </strong>

                                        </div>

                                    </>
                                )}

                            </article>
                        );
                    }
                )}

            </section>


            {/* =================================================
                ANALYTICS
            ================================================== */}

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
                                    periodData.revenue
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                PERIOD EXPENSES
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    periodData.expenses
                                )}
                            </strong>

                        </div>


                        <div className="highlight">

                            <span>
                                NET MOVEMENT
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    periodData.netProfit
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

                            Trend based on selected
                            reporting period
                        </span>

                        <strong>
                            {periodData.netProfit >=
                            0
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
                            {periodData.netProfit >=
                            0
                                ? "positive."
                                : "under pressure."}
                        </span>

                    </h3>


                    <p>
                        Revenue continues to remain
                        ahead of expenses for the
                        selected reporting window.
                    </p>


                    <div className="signal-metric">

                        <div>

                            <span>
                                PROFITABILITY
                            </span>

                            <strong>
                                {periodData.profitMargin.toFixed(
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
                                            periodData.profitMargin,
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


            {/* =================================================
                EXECUTIVE INSIGHTS
            ================================================== */}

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

                    {executiveOverviewData.insights.map(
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


            {/* =================================================
                LOWER DASHBOARD
            ================================================== */}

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

                        {executiveOverviewData.budgetAlerts.map(
                            (alert) => (
                                <div
                                    className={`project-alert-row ${alert.level}`}
                                    key={
                                        alert.id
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
                                                alert.project
                                            }
                                        </strong>

                                        <span>
                                            {
                                                alert.message
                                            }
                                        </span>


                                        <div className="project-budget-bar">

                                            <span
                                                style={{
                                                    width: `${Math.min(
                                                        alert.utilization,
                                                        100
                                                    )}%`,
                                                }}
                                            />

                                        </div>


                                        <div className="project-meta">

                                            <span>
                                                Spent{" "}
                                                {formatCompactCurrency(
                                                    alert.spent
                                                )}
                                            </span>

                                            <span>
                                                Budget{" "}
                                                {formatCompactCurrency(
                                                    alert.budget
                                                )}
                                            </span>

                                        </div>

                                    </div>


                                    <strong className="project-utilization">
                                        {
                                            alert.utilization
                                        }
                                        %
                                    </strong>

                                </div>
                            )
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
                                executiveOverviewData
                                    .taxSnapshot
                                    .estimatedTaxReserve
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
                                    executiveOverviewData
                                        .taxSnapshot
                                        .taxCollected
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Paid
                            </span>

                            <strong>
                                {formatCompactCurrency(
                                    executiveOverviewData
                                        .taxSnapshot
                                        .taxPaid
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Effective Rate
                            </span>

                            <strong>
                                {
                                    executiveOverviewData
                                        .taxSnapshot
                                        .effectiveRate
                                }
                                %
                            </strong>

                        </div>

                    </div>


                    <div className="tax-note">

                        <ShieldCheck size={14} />

                        <span>
                            {
                                executiveOverviewData
                                    .taxSnapshot
                                    .basis
                            }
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
                            filteredActivity.map(
                                (item) => (
                                    <div
                                        className="activity-row"
                                        key={
                                            item.id
                                        }
                                    >

                                        <div
                                            className={`activity-icon ${item.type}`}
                                        >

                                            {item.type ===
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
                                                    item.title
                                                }
                                            </strong>

                                            <span>
                                                {
                                                    item.reference
                                                }{" "}
                                                ·{" "}
                                                {
                                                    item.date
                                                }
                                            </span>

                                        </div>


                                        <strong className="activity-amount">

                                            {item.type ===
                                            "income"
                                                ? "+"
                                                : "−"}

                                            {formatCompactCurrency(
                                                item.amount
                                            )}

                                        </strong>

                                    </div>
                                )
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
                                    Try another search term.
                                </span>

                            </div>
                        )}

                    </div>

                </article>

            </section>


            {/* =================================================
                STATUS
            ================================================== */}

            <footer className="dashboard-status-bar">

                <div>

                    <span className="status-dot" />

                    <strong>
                        System Operational
                    </strong>

                    <span>
                        All financial services
                        available
                    </span>

                </div>


                <div>

                    <span>
                        Last updated:
                    </span>

                    <strong>
                        {
                            executiveOverviewData
                                .lastUpdated
                        }
                    </strong>

                </div>

            </footer>

        </div>
    );
}

export default ExecutiveOverview;