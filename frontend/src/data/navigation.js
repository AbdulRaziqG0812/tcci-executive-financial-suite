import {
    Activity,
    BarChart3,
    BriefcaseBusiness,
    FileText,
    FolderKanban,
    LayoutDashboard,
    ListChecks,
    Receipt,
    Settings,
    ShieldCheck,
    Tags,
    Upload,
    Users,
} from "lucide-react";

export const navigation = [
    {
        section: "Executive",
        items: [
            {
                label: "Overview",
                path: "/overview",
                icon: LayoutDashboard,
            },
        ],
    },

    {
        section: "Finance",
        items: [
            {
                label: "Transactions",
                path: "/transactions",
                icon: Receipt,
            },
            {
                label: "Projects",
                path: "/projects",
                icon: BriefcaseBusiness,
            },
            {
                label: "Departments",
                path: "/departments",
                icon: FolderKanban,
            },
            {
                label: "Categories",
                path: "/categories",
                icon: Tags,
            },
            {
                label: "Tax Centre",
                path: "/tax-centre",
                icon: FileText,
            },
        ],
    },

    {
        section: "Analytics",
        items: [
            {
                label: "Reports",
                path: "/reports",
                icon: BarChart3,
            },
            {
                label: "Data Import",
                path: "/data-import",
                icon: Upload,
            },
        ],
    },

    {
        section: "Administration",
        items: [
            {
                label: "User Management",
                path: "/users",
                icon: Users,
            },
            {
                label: "Audit Log",
                path: "/audit-log",
                icon: ShieldCheck,
            },
            {
                label: "Settings",
                path: "/settings",
                icon: Settings,
            },
        ],
    },
];