export const executiveOverviewData = {
    currency: "PKR",

    lastUpdated: "2 minutes ago",

    periods: {
        month: {
            label: "This Month",
            periodLabel: "December 2026",
            revenue: 4850000,
            expenses: 2920000,
            netProfit: 1930000,
            profitMargin: 39.8,
            cashRunway: 7.4,
        },

        quarter: {
            label: "This Quarter",
            periodLabel: "Q4 2026",
            revenue: 14250000,
            expenses: 8740000,
            netProfit: 5510000,
            profitMargin: 38.7,
            cashRunway: 7.4,
        },

        ytd: {
            label: "Year to Date",
            periodLabel: "January – December 2026",
            revenue: 48750000,
            expenses: 30180000,
            netProfit: 18570000,
            profitMargin: 38.1,
            cashRunway: 7.4,
        },
    },

    filters: {
        departments: [
            "All Departments",
            "Technology",
            "Finance",
            "Operations",
            "Research & Innovation",
        ],

        projects: [
            "All Projects",
            "Digital Transformation",
            "Research Commercialization",
            "Cyber Security",
            "Technology Transfer",
        ],
    },

    chartData: [
        {
            month: "Jan",
            income: 3100000,
            expenses: 2100000,
            net: 1000000,
        },
        {
            month: "Feb",
            income: 3450000,
            expenses: 2240000,
            net: 1210000,
        },
        {
            month: "Mar",
            income: 3720000,
            expenses: 2380000,
            net: 1340000,
        },
        {
            month: "Apr",
            income: 3980000,
            expenses: 2470000,
            net: 1510000,
        },
        {
            month: "May",
            income: 4210000,
            expenses: 2650000,
            net: 1560000,
        },
        {
            month: "Jun",
            income: 4580000,
            expenses: 2780000,
            net: 1800000,
        },
        {
            month: "Jul",
            income: 4420000,
            expenses: 2840000,
            net: 1580000,
        },
        {
            month: "Aug",
            income: 4670000,
            expenses: 2910000,
            net: 1760000,
        },
        {
            month: "Sep",
            income: 4810000,
            expenses: 2980000,
            net: 1830000,
        },
        {
            month: "Oct",
            income: 4920000,
            expenses: 3050000,
            net: 1870000,
        },
        {
            month: "Nov",
            income: 4750000,
            expenses: 2890000,
            net: 1860000,
        },
        {
            month: "Dec",
            income: 4850000,
            expenses: 2920000,
            net: 1930000,
        },
    ],

    budgetAlerts: [
        {
            id: 1,
            project: "Digital Transformation",
            budget: 8500000,
            spent: 7140000,
            utilization: 84,
            level: "warning",
            message:
                "Budget utilization has crossed the 80% warning threshold.",
        },

        {
            id: 2,
            project: "Cyber Security",
            budget: 4200000,
            spent: 4330000,
            utilization: 103,
            level: "critical",
            message:
                "Project spending has exceeded the allocated budget.",
        },

        {
            id: 3,
            project: "Research Commercialization",
            budget: 6500000,
            spent: 3120000,
            utilization: 48,
            level: "healthy",
            message:
                "Project remains within the approved budget.",
        },
    ],

    taxSnapshot: {
        estimatedTaxReserve: 386000,
        taxCollected: 742000,
        taxPaid: 615000,
        effectiveRate: 20,
        basis: "Estimated from current-period net profit",
    },

    recentActivity: [
        {
            id: 1,
            type: "income",
            title: "Technology Transfer Revenue",
            reference: "REV-2026-118",
            amount: 485000,
            date: "02 Dec 2026",
        },

        {
            id: 2,
            type: "expense",
            title: "Cloud Infrastructure",
            reference: "EXP-2026-294",
            amount: 126000,
            date: "02 Dec 2026",
        },

        {
            id: 3,
            type: "income",
            title: "Research Commercialization",
            reference: "REV-2026-117",
            amount: 325000,
            date: "01 Dec 2026",
        },

        {
            id: 4,
            type: "expense",
            title: "Software & SaaS",
            reference: "EXP-2026-291",
            amount: 89000,
            date: "01 Dec 2026",
        },
    ],

    insights: [
        {
            id: 1,
            type: "positive",
            title: "Profitability is improving",
            description:
                "Net profit has maintained a positive upward trend across the latest reporting periods.",
        },

        {
            id: 2,
            type: "warning",
            title: "Budget attention required",
            description:
                "One active project has exceeded its allocated budget and requires executive review.",
        },

        {
            id: 3,
            type: "tax",
            title: "Tax reserve updated",
            description:
                "The estimated tax reserve has been calculated using the configured current-period rate.",
        },
    ],
};