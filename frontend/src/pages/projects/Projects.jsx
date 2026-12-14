import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Clock3,
    Edit3,
    Eye,
    Filter,
    Loader2,
    MoreHorizontal,
    Plus,
    Search,
    Target,
    TrendingUp,
    Users,
    X,
    Trash2,
    AlertTriangle,
} from "lucide-react";

import "./Projects.css";

import {
    createProject,
    deleteProject,
    getProjects,
    updateProject,
} from "../../api/projectsApi";


const emptyForm = {
    name: "",
    code: "",
    department: "Technology",
    departmentId: "",
    manager: "",
    startDate: "",
    endDate: "",
    budget: "",
    spent: "0",
    status: "Planned",
    description: "",
};


const departments = [
    "Technology",
    "Research",
    "Operations",
    "Innovation",
    "Finance",
    "Administration",
];


const departmentIds = {
    Technology: 1,
    Research: 2,
    Operations: 3,
    Innovation: 4,
    Finance: 5,
    Administration: 6,
};


const backendStatusToUi = {
    PLANNED: "Planned",
    ACTIVE: "Active",
    ON_HOLD: "On Hold",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
};


const uiStatusToBackend = {
    Planned: "PLANNED",
    Active: "ACTIVE",
    "On Hold": "ON_HOLD",
    Completed: "COMPLETED",
    Cancelled: "CANCELLED",
};


const statuses = [
    "Planned",
    "Active",
    "On Hold",
    "Completed",
    "Cancelled",
];


const formatCurrency = (value) =>
    new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));


const formatDate = (value) => {
    if (!value) return "—";

    const normalizedValue =
        typeof value === "string"
            ? value.slice(0, 10)
            : value;

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(
        new Date(`${normalizedValue}T00:00:00`)
    );
};


const normalizeProject = (project) => {
    if (!project) {
        return null;
    }

    const department =
        project.department || "Unassigned";

    const budget = Number(
        project.allocated_budget || 0
    );

    const spent = Number(
        project.actual_spend || 0
    );

    return {
        id: project.id,
        code: project.code || "",
        name: project.name || "",
        department,
        departmentId:
            project.department_id ?? "",
        manager:
            project.manager || "Unassigned",
        startDate:
            project.start_date || "",
        endDate:
            project.end_date || "",
        budget,
        spent,
        status:
            backendStatusToUi[
                project.status
            ] ||
            project.status ||
            "Planned",
        backendStatus:
            project.status || "PLANNED",
        description:
            project.description || "",
        isActive:
            project.is_active !== false,
        createdAt:
            project.created_at || null,
        updatedAt:
            project.updated_at || null,
    };
};


function Projects() {
    const [projects, setProjects] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [actionLoadingId, setActionLoadingId] =
        useState(null);

    const [error, setError] =
        useState("");

    const [searchTerm, setSearchTerm] =
        useState("");

    const [departmentFilter, setDepartmentFilter] =
        useState("All");

    const [statusFilter, setStatusFilter] =
        useState("All");

    const [budgetFilter, setBudgetFilter] =
        useState("All");

    const [showFilters, setShowFilters] =
        useState(false);

    const [showProjectModal, setShowProjectModal] =
        useState(false);

    const [showDetailsModal, setShowDetailsModal] =
        useState(false);

    const [showDeleteModal, setShowDeleteModal] =
        useState(false);

    const [editingProject, setEditingProject] =
        useState(null);

    const [selectedProject, setSelectedProject] =
        useState(null);

    const [deleteTarget, setDeleteTarget] =
        useState(null);

    const [openMenu, setOpenMenu] =
        useState(null);

    const [form, setForm] =
        useState(emptyForm);


    const loadProjects = useCallback(
        async () => {
            setLoading(true);
            setError("");

            try {
                const response =
                    await getProjects();

                const data =
                    Array.isArray(
                        response?.data
                    )
                        ? response.data
                        : [];

                setProjects(
                    data
                        .map(
                            normalizeProject
                        )
                        .filter(Boolean)
                );
            } catch (requestError) {
                console.error(
                    "Failed to load projects:",
                    requestError
                );

                setError(
                    requestError?.message ||
                        "Unable to load projects."
                );
            } finally {
                setLoading(false);
            }
        },
        []
    );


    useEffect(() => {
        loadProjects();
    }, [loadProjects]);


    const filteredProjects = useMemo(() => {
        return projects.filter(
            (project) => {
                const searchableText = `
                    ${project.name}
                    ${project.code}
                    ${project.department}
                    ${project.manager}
                `.toLowerCase();

                const matchesSearch =
                    !searchTerm ||
                    searchableText.includes(
                        searchTerm.toLowerCase()
                    );

                const matchesDepartment =
                    departmentFilter === "All" ||
                    project.department ===
                        departmentFilter;

                const matchesStatus =
                    statusFilter === "All" ||
                    project.status ===
                        statusFilter;

                const remaining =
                    project.budget -
                    project.spent;

                const matchesBudget =
                    budgetFilter === "All" ||
                    (budgetFilter ===
                        "Healthy" &&
                        remaining > 0 &&
                        project.budget > 0 &&
                        project.spent /
                            project.budget <
                            0.8) ||
                    (budgetFilter ===
                        "Near Limit" &&
                        project.budget > 0 &&
                        project.spent /
                            project.budget >=
                            0.8 &&
                        project.spent <=
                            project.budget) ||
                    (budgetFilter ===
                        "Over Budget" &&
                        project.spent >
                            project.budget);

                return (
                    matchesSearch &&
                    matchesDepartment &&
                    matchesStatus &&
                    matchesBudget
                );
            }
        );
    }, [
        projects,
        searchTerm,
        departmentFilter,
        statusFilter,
        budgetFilter,
    ]);


    const summary = useMemo(() => {
        const totalBudget =
            projects.reduce(
                (sum, project) =>
                    sum +
                    Number(
                        project.budget || 0
                    ),
                0
            );

        const totalSpent =
            projects.reduce(
                (sum, project) =>
                    sum +
                    Number(
                        project.spent || 0
                    ),
                0
            );

        return {
            total: projects.length,

            active: projects.filter(
                (project) =>
                    project.backendStatus ===
                    "ACTIVE"
            ).length,

            completed: projects.filter(
                (project) =>
                    project.backendStatus ===
                    "COMPLETED"
            ).length,

            planned: projects.filter(
                (project) =>
                    project.backendStatus ===
                    "PLANNED"
            ).length,

            totalBudget,

            totalSpent,

            remaining:
                totalBudget - totalSpent,
        };
    }, [projects]);


    const activeFilterCount = [
        departmentFilter !== "All",
        statusFilter !== "All",
        budgetFilter !== "All",
    ].filter(Boolean).length;


    const handleFormChange = (event) => {
        const {
            name,
            value,
        } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };


    const openCreateModal = () => {
        setEditingProject(null);

        setForm({
            ...emptyForm,
            department:
                departments[0],
            departmentId:
                departmentIds[
                    departments[0]
                ] || "",
        });

        setError("");
        setShowProjectModal(true);
        setOpenMenu(null);

        document.body.style.overflow =
            "hidden";
    };


    const openEditModal = (project) => {
        setEditingProject(project);

        setForm({
            name: project.name,
            code: project.code,
            department:
                project.department,
            departmentId:
                project.departmentId,
            manager:
                project.manager ===
                "Unassigned"
                    ? ""
                    : project.manager,
            startDate:
                project.startDate,
            endDate:
                project.endDate,
            budget:
                project.budget,
            spent:
                project.spent,
            status:
                project.status,
            description:
                project.description,
        });

        setError("");
        setShowProjectModal(true);
        setOpenMenu(null);

        document.body.style.overflow =
            "hidden";
    };


    const closeProjectModal = () => {
        if (submitting) return;

        setShowProjectModal(false);
        setEditingProject(null);
        setForm(emptyForm);

        document.body.style.overflow =
            "";
    };


    const handleDepartmentChange = (
        event
    ) => {
        const department =
            event.target.value;

        setForm((current) => ({
            ...current,
            department,
            departmentId:
                departmentIds[
                    department
                ] || "",
        }));
    };


    const handleSubmit = async (event) => {
        event.preventDefault();

        setSubmitting(true);
        setError("");

        const backendStatus =
            uiStatusToBackend[
                form.status
            ] || "PLANNED";

        const departmentId =
            form.departmentId ||
            departmentIds[
                form.department
            ] ||
            null;

        const payload = {
            name:
                form.name.trim(),
            code:
                form.code
                    .trim()
                    .toUpperCase(),
            department_id:
                departmentId,
            manager:
                form.manager.trim(),
            start_date:
                form.startDate,
            end_date:
                form.endDate,
            allocated_budget:
                Number(
                    form.budget || 0
                ),
            actual_spend:
                Number(
                    form.spent || 0
                ),
            status:
                backendStatus,
            description:
                form.description.trim(),
        };

        try {
            if (editingProject) {
                const response =
                    await updateProject(
                        editingProject.id,
                        payload
                    );

                const updated =
                    normalizeProject(
                        response?.data
                    );

                if (updated) {
                    setProjects(
                        (current) =>
                            current.map(
                                (project) =>
                                    project.id ===
                                    editingProject.id
                                        ? updated
                                        : project
                            )
                    );

                    if (
                        selectedProject?.id ===
                        editingProject.id
                    ) {
                        setSelectedProject(
                            updated
                        );
                    }
                }
            } else {
                const response =
                    await createProject(
                        payload
                    );

                const created =
                    normalizeProject(
                        response?.data
                    );

                if (created) {
                    setProjects(
                        (current) => [
                            created,
                            ...current,
                        ]
                    );
                }
            }

            closeProjectModal();
        } catch (requestError) {
            console.error(
                "Project save failed:",
                requestError
            );

            setError(
                requestError?.message ||
                    "Unable to save project."
            );
        } finally {
            setSubmitting(false);
        }
    };


    const openDeleteConfirmation = (
        project
    ) => {
        setDeleteTarget(project);
        setOpenMenu(null);
        setShowDeleteModal(true);

        document.body.style.overflow =
            "hidden";
    };


    const closeDeleteConfirmation = () => {
        if (actionLoadingId) return;

        setShowDeleteModal(false);
        setDeleteTarget(null);

        document.body.style.overflow =
            "";
    };


    /*
     * IMPORTANT:
     * This is a REAL DELETE operation.
     *
     * Do NOT use deactivateProject()
     * here. The backend now exposes:
     *
     * DELETE /api/projects/<project_id>
     *
     * which permanently removes the
     * project record while creating
     * PROJECT_DELETED audit history.
     */
    const handleDelete = async () => {
        if (!deleteTarget) return;

        const projectId =
            deleteTarget.id;

        setActionLoadingId(projectId);
        setError("");

        try {
            await deleteProject(
                projectId
            );

            setProjects(
                (current) =>
                    current.filter(
                        (item) =>
                            item.id !==
                            projectId
                    )
            );

            if (
                selectedProject?.id ===
                projectId
            ) {
                setSelectedProject(null);
                setShowDetailsModal(false);
            }

            setShowDeleteModal(false);
            setDeleteTarget(null);

            document.body.style.overflow =
                "";
        } catch (requestError) {
            console.error(
                "Project deletion failed:",
                requestError
            );

            setError(
                requestError?.message ||
                    "Unable to delete project."
            );
        } finally {
            setActionLoadingId(null);
        }
    };


    const openDetails = (project) => {
        setSelectedProject(project);

        setShowDetailsModal(true);

        setOpenMenu(null);

        document.body.style.overflow =
            "hidden";
    };


    const closeDetails = () => {
        setShowDetailsModal(false);
        setSelectedProject(null);

        document.body.style.overflow =
            "";
    };


    const clearFilters = () => {
        setSearchTerm("");
        setDepartmentFilter("All");
        setStatusFilter("All");
        setBudgetFilter("All");
    };


    const getProgress = (project) => {
        if (!project.budget) return 0;

        return Math.round(
            (project.spent /
                project.budget) *
                100
        );
    };


    const getBudgetState = (project) => {
        const ratio =
            project.budget > 0
                ? project.spent /
                  project.budget
                : 0;

        if (
            project.spent >
            project.budget
        ) {
            return {
                label: "Over Budget",
                className:
                    "project-budget-danger",
            };
        }

        if (ratio >= 0.8) {
            return {
                label: "Near Limit",
                className:
                    "project-budget-warning",
            };
        }

        return {
            label: "Healthy",
            className:
                "project-budget-good",
        };
    };


    const getManagerInitials = (
        manager
    ) => {
        if (
            !manager ||
            manager === "Unassigned"
        ) {
            return "—";
        }

        return manager
            .split(" ")
            .filter(Boolean)
            .map(
                (part) =>
                    part[0]
            )
            .slice(0, 2)
            .join("")
            .toUpperCase();
    };


    return (
        <div className="project-page">
            <div className="project-background-orb project-orb-one" />
            <div className="project-background-orb project-orb-two" />

            <div className="project-shell">

                <section className="project-hero">
                    <div className="project-hero-copy">
                        <div className="project-eyebrow">
                            <span className="project-eyebrow-dot" />
                            Financial Portfolio
                        </div>

                        <h1>Projects</h1>

                        <p>
                            Monitor project
                            budgets,
                            spending,
                            financial
                            performance and
                            delivery status
                            from one
                            executive
                            workspace.
                        </p>
                    </div>

                    <div className="project-hero-actions">
                        <button
                            type="button"
                            className="project-secondary-button"
                            onClick={() =>
                                setShowFilters(
                                    (current) =>
                                        !current
                                )
                            }
                        >
                            <Filter size={17} />
                            Filters

                            {activeFilterCount >
                                0 && (
                                <span className="project-filter-count">
                                    {
                                        activeFilterCount
                                    }
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            className="project-primary-button"
                            onClick={
                                openCreateModal
                            }
                        >
                            <Plus size={18} />
                            Add Project
                        </button>
                    </div>
                </section>


                {error && (
                    <div className="project-error-banner">
                        <div>
                            <strong>
                                Project operation
                                failed
                            </strong>

                            <span>
                                {error}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setError("")
                            }
                            aria-label="Close error"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}


                <section className="project-summary-grid">

                    <div className="project-summary-card">
                        <div className="project-summary-top">
                            <div className="project-summary-icon project-icon-blue">
                                <BriefcaseBusiness
                                    size={19}
                                />
                            </div>

                            <span className="project-summary-trend project-trend-neutral">
                                Portfolio
                            </span>
                        </div>

                        <span className="project-summary-label">
                            Total Projects
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : summary.total}
                        </strong>

                        <span className="project-summary-helper">
                            Across all departments
                        </span>
                    </div>


                    <div className="project-summary-card">
                        <div className="project-summary-top">
                            <div className="project-summary-icon project-icon-green">
                                <Activity size={19} />
                            </div>

                            <span className="project-summary-trend project-trend-up">
                                Live
                            </span>
                        </div>

                        <span className="project-summary-label">
                            Active Projects
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : summary.active}
                        </strong>

                        <span className="project-summary-helper">
                            Currently in
                            execution
                        </span>
                    </div>


                    <div className="project-summary-card">
                        <div className="project-summary-top">
                            <div className="project-summary-icon project-icon-purple">
                                <CheckCircle2
                                    size={19}
                                />
                            </div>

                            <span className="project-summary-trend project-trend-neutral">
                                Delivered
                            </span>
                        </div>

                        <span className="project-summary-label">
                            Completed Projects
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : summary.completed}
                        </strong>

                        <span className="project-summary-helper">
                            Successfully
                            completed
                        </span>
                    </div>


                    <div className="project-summary-card">
                        <div className="project-summary-top">
                            <div className="project-summary-icon project-icon-gold">
                                <CircleDollarSign
                                    size={19}
                                />
                            </div>

                            <span className="project-summary-trend project-trend-up">
                                Allocated
                            </span>
                        </div>

                        <span className="project-summary-label">
                            Total Budget
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : formatCurrency(
                                      summary.totalBudget
                                  )}
                        </strong>

                        <span className="project-summary-helper">
                            Approved project
                            portfolio
                        </span>
                    </div>


                    <div className="project-summary-card">
                        <div className="project-summary-top">
                            <div className="project-summary-icon project-icon-orange">
                                <TrendingUp
                                    size={19}
                                />
                            </div>

                            <span className="project-summary-trend project-trend-warning">
                                Utilized
                            </span>
                        </div>

                        <span className="project-summary-label">
                            Actual Spend
                        </span>

                        <strong>
                            {loading
                                ? "—"
                                : formatCurrency(
                                      summary.totalSpent
                                  )}
                        </strong>

                        <span className="project-summary-helper">
                            Recorded project
                            expenditure
                        </span>
                    </div>


                    <div className="project-summary-card">
                        <div className="project-summary-top">
                            <div className="project-summary-icon project-icon-cyan">
                                <Target size={19} />
                            </div>

                            <span
                                className={`project-summary-trend ${
                                    summary.remaining >=
                                    0
                                        ? "project-trend-up"
                                        : "project-trend-danger"
                                }`}
                            >
                                {summary.remaining >=
                                0
                                    ? "Available"
                                    : "Attention"}
                            </span>
                        </div>

                        <span className="project-summary-label">
                            Remaining Budget
                        </span>

                        <strong
                            className={
                                summary.remaining <
                                0
                                    ? "project-negative"
                                    : ""
                            }
                        >
                            {loading
                                ? "—"
                                : formatCurrency(
                                      summary.remaining
                                  )}
                        </strong>

                        <span className="project-summary-helper">
                            Portfolio budget
                            balance
                        </span>
                    </div>

                </section>


                <section className="project-toolbar-card">
                    <div className="project-search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            value={
                                searchTerm
                            }
                            onChange={(
                                event
                            ) =>
                                setSearchTerm(
                                    event
                                        .target
                                        .value
                                )
                            }
                            placeholder="Search project, code, department or manager..."
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() =>
                                    setSearchTerm(
                                        ""
                                    )
                                }
                                className="project-search-clear"
                                aria-label="Clear search"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className="project-toolbar-meta">
                        <span>
                            Showing{" "}
                            <strong>
                                {
                                    filteredProjects.length
                                }
                            </strong>{" "}
                            of{" "}
                            {projects.length}{" "}
                            projects
                        </span>

                        {activeFilterCount >
                            0 && (
                            <button
                                type="button"
                                className="project-clear-filters"
                                onClick={
                                    clearFilters
                                }
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </section>


                {showFilters && (
                    <section className="project-filter-panel">
                        <div className="project-filter-heading">
                            <div>
                                <span>
                                    Portfolio
                                    Filters
                                </span>

                                <small>
                                    Refine your
                                    project
                                    portfolio
                                    view.
                                </small>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowFilters(
                                        false
                                    )
                                }
                                className="project-filter-close"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="project-filter-grid">

                            <label className="project-filter-field">
                                <span>
                                    Department
                                </span>

                                <select
                                    value={
                                        departmentFilter
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setDepartmentFilter(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                >
                                    <option value="All">
                                        All Departments
                                    </option>

                                    {departments.map(
                                        (
                                            department
                                        ) => (
                                            <option
                                                key={
                                                    department
                                                }
                                                value={
                                                    department
                                                }
                                            >
                                                {
                                                    department
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </label>


                            <label className="project-filter-field">
                                <span>
                                    Status
                                </span>

                                <select
                                    value={
                                        statusFilter
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setStatusFilter(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                >
                                    <option value="All">
                                        All Statuses
                                    </option>

                                    {statuses.map(
                                        (
                                            status
                                        ) => (
                                            <option
                                                key={
                                                    status
                                                }
                                                value={
                                                    status
                                                }
                                            >
                                                {
                                                    status
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </label>


                            <label className="project-filter-field">
                                <span>
                                    Budget Health
                                </span>

                                <select
                                    value={
                                        budgetFilter
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setBudgetFilter(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                >
                                    <option value="All">
                                        All Budget States
                                    </option>

                                    <option value="Healthy">
                                        Healthy
                                    </option>

                                    <option value="Near Limit">
                                        Near Limit
                                    </option>

                                    <option value="Over Budget">
                                        Over Budget
                                    </option>
                                </select>
                            </label>

                        </div>
                    </section>
                )}


                <section className="project-table-card">

                    <div className="project-table-header">
                        <div>
                            <div className="project-table-title-row">
                                <h2>
                                    Project
                                    Portfolio
                                </h2>

                                <span className="project-table-count">
                                    {
                                        filteredProjects.length
                                    }
                                </span>
                            </div>

                            <p>
                                Budget utilization
                                and project
                                delivery
                                overview.
                            </p>
                        </div>

                        <div className="project-table-header-status">
                            <span className="project-live-dot" />
                            Live workspace
                        </div>
                    </div>


                    {loading ? (
                        <div className="project-empty-state">
                            <div className="project-empty-icon">
                                <Loader2
                                    size={28}
                                    className="project-loading-icon"
                                />
                            </div>

                            <h3>
                                Loading projects
                            </h3>

                            <p>
                                Fetching the
                                latest project
                                portfolio from
                                the backend.
                            </p>
                        </div>
                    ) : filteredProjects.length >
                      0 ? (

                        <div className="project-table-wrapper">
                            <table className="project-table">

                                <thead>
                                    <tr>
                                        <th>
                                            Project
                                        </th>

                                        <th>
                                            Department
                                        </th>

                                        <th>
                                            Manager
                                        </th>

                                        <th>
                                            Timeline
                                        </th>

                                        <th>
                                            Budget
                                        </th>

                                        <th>
                                            Spent
                                        </th>

                                        <th>
                                            Remaining
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th />
                                    </tr>
                                </thead>


                                <tbody>
                                    {filteredProjects.map(
                                        (
                                            project
                                        ) => {
                                            const remaining =
                                                project.budget -
                                                project.spent;

                                            const progress =
                                                getProgress(
                                                    project
                                                );

                                            const budgetState =
                                                getBudgetState(
                                                    project
                                                );

                                            return (
                                                <tr
                                                    key={
                                                        project.id
                                                    }
                                                    className="project-table-row"
                                                >

                                                    <td>
                                                        <div className="project-name-cell">
                                                            <div className="project-name-icon">
                                                                <BriefcaseBusiness
                                                                    size={
                                                                        17
                                                                    }
                                                                />
                                                            </div>

                                                            <div>
                                                                <button
                                                                    type="button"
                                                                    className="project-name-button"
                                                                    onClick={() =>
                                                                        openDetails(
                                                                            project
                                                                        )
                                                                    }
                                                                >
                                                                    {
                                                                        project.name
                                                                    }
                                                                </button>

                                                                <span>
                                                                    {
                                                                        project.code
                                                                    }
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>


                                                    <td>
                                                        <span className="project-department-pill">
                                                            {
                                                                project.department
                                                            }
                                                        </span>
                                                    </td>


                                                    <td>
                                                        <div className="project-manager-cell">
                                                            <div className="project-avatar">
                                                                {getManagerInitials(
                                                                    project.manager
                                                                )}
                                                            </div>

                                                            <span>
                                                                {
                                                                    project.manager
                                                                }
                                                            </span>
                                                        </div>
                                                    </td>


                                                    <td>
                                                        <div className="project-timeline-cell">
                                                            <span>
                                                                {formatDate(
                                                                    project.startDate
                                                                )}
                                                            </span>

                                                            <span className="project-timeline-arrow">
                                                                →
                                                            </span>

                                                            <span>
                                                                {formatDate(
                                                                    project.endDate
                                                                )}
                                                            </span>
                                                        </div>
                                                    </td>


                                                    <td>
                                                        <span className="project-money-cell">
                                                            {formatCurrency(
                                                                project.budget
                                                            )}
                                                        </span>
                                                    </td>


                                                    <td>
                                                        <div className="project-spend-cell">
                                                            <span>
                                                                {formatCurrency(
                                                                    project.spent
                                                                )}
                                                            </span>

                                                            <div className="project-progress-track">
                                                                <span
                                                                    className={`project-progress-bar ${
                                                                        project.spent >
                                                                        project.budget
                                                                            ? "project-progress-over"
                                                                            : ""
                                                                    }`}
                                                                    style={{
                                                                        width: `${Math.min(
                                                                            progress,
                                                                            100
                                                                        )}%`,
                                                                    }}
                                                                />
                                                            </div>

                                                            <small>
                                                                {
                                                                    progress
                                                                }
                                                                %
                                                            </small>
                                                        </div>
                                                    </td>


                                                    <td>
                                                        <span
                                                            className={`project-remaining-value ${
                                                                remaining <
                                                                0
                                                                    ? "project-negative"
                                                                    : ""
                                                            }`}
                                                        >
                                                            {formatCurrency(
                                                                remaining
                                                            )}
                                                        </span>
                                                    </td>


                                                    <td>
                                                        <div className="project-status-stack">

                                                            <span
                                                                className={`project-status-badge project-status-${project.status
                                                                    .toLowerCase()
                                                                    .replace(
                                                                        /\s+/g,
                                                                        "-"
                                                                    )}`}
                                                            >
                                                                {
                                                                    project.status
                                                                }
                                                            </span>

                                                            <span
                                                                className={`project-budget-state ${budgetState.className}`}
                                                            >
                                                                {
                                                                    budgetState.label
                                                                }
                                                            </span>

                                                        </div>
                                                    </td>


                                                    <td>
                                                        <div className="project-row-actions">

                                                            <button
                                                                type="button"
                                                                className="project-icon-action"
                                                                onClick={() =>
                                                                    openDetails(
                                                                        project
                                                                    )
                                                                }
                                                                title="View project"
                                                            >
                                                                <Eye
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            </button>


                                                            <div className="project-action-menu-wrap">

                                                                <button
                                                                    type="button"
                                                                    className="project-icon-action"
                                                                    onClick={() =>
                                                                        setOpenMenu(
                                                                            openMenu ===
                                                                                project.id
                                                                                ? null
                                                                                : project.id
                                                                        )
                                                                    }
                                                                    title="More actions"
                                                                >
                                                                    <MoreHorizontal
                                                                        size={
                                                                            17
                                                                        }
                                                                    />
                                                                </button>


                                                                {openMenu ===
                                                                    project.id && (
                                                                    <div className="project-action-menu">

                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                openEditModal(
                                                                                    project
                                                                                )
                                                                            }
                                                                        >
                                                                            <Edit3
                                                                                size={
                                                                                    15
                                                                                }
                                                                            />
                                                                            Edit
                                                                        </button>


                                                                        <button
                                                                            type="button"
                                                                            className="project-delete-action"
                                                                            disabled={
                                                                                actionLoadingId ===
                                                                                project.id
                                                                            }
                                                                            onClick={() =>
                                                                                openDeleteConfirmation(
                                                                                    project
                                                                                )
                                                                            }
                                                                        >
                                                                            <Trash2
                                                                                size={
                                                                                    15
                                                                                }
                                                                            />
                                                                            Delete
                                                                        </button>

                                                                    </div>
                                                                )}

                                                            </div>

                                                        </div>
                                                    </td>

                                                </tr>
                                            );
                                        }
                                    )}
                                </tbody>

                            </table>
                        </div>

                    ) : (

                        <div className="project-empty-state">
                            <div className="project-empty-icon">
                                <Search size={28} />
                            </div>

                            <h3>
                                No projects found
                            </h3>

                            <p>
                                No project matches
                                your current
                                search and filter
                                criteria.
                            </p>

                            <button
                                type="button"
                                onClick={
                                    clearFilters
                                }
                                className="project-empty-button"
                            >
                                Clear Filters
                            </button>
                        </div>

                    )}


                    <div className="project-pagination">
                        <span>
                            Showing{" "}
                            {
                                filteredProjects.length
                            }{" "}
                            of{" "}
                            {projects.length}{" "}
                            projects
                        </span>

                        <div className="project-pagination-controls">

                            <button
                                type="button"
                                disabled
                                aria-label="Previous page"
                            >
                                <ChevronLeft
                                    size={16}
                                />
                            </button>

                            <button
                                type="button"
                                className="project-pagination-active"
                            >
                                1
                            </button>

                            <button
                                type="button"
                                disabled
                                aria-label="Next page"
                            >
                                <ChevronRight
                                    size={16}
                                />
                            </button>

                        </div>
                    </div>

                </section>

            </div>


            {/* =====================================================
                CREATE / EDIT
            ====================================================== */}

            {showProjectModal && (
                <div
                    className="project-fullscreen-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeProjectModal();
                        }
                    }}
                >

                    <div className="project-fullscreen-workspace">

                        <div className="project-fullscreen-header">

                            <div className="project-fullscreen-heading">

                                <div className="project-fullscreen-icon">
                                    {editingProject ? (
                                        <Edit3
                                            size={21}
                                        />
                                    ) : (
                                        <Plus
                                            size={21}
                                        />
                                    )}
                                </div>

                                <div>
                                    <span className="project-modal-kicker">
                                        {editingProject
                                            ? "Portfolio Management"
                                            : "New Portfolio Entry"}
                                    </span>

                                    <h2>
                                        {editingProject
                                            ? "Edit Project"
                                            : "Create Project"}
                                    </h2>

                                    <p>
                                        Define project
                                        ownership,
                                        timeline,
                                        budget and
                                        financial
                                        controls.
                                    </p>
                                </div>

                            </div>


                            <button
                                type="button"
                                className="project-fullscreen-close"
                                onClick={
                                    closeProjectModal
                                }
                                disabled={
                                    submitting
                                }
                                aria-label="Close project workspace"
                            >
                                <X size={21} />
                            </button>

                        </div>


                        <form
                            className="project-fullscreen-form"
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="project-fullscreen-body">

                                <div className="project-form-section project-fullscreen-section">

                                    <div className="project-form-section-title">
                                        <span>
                                            Project
                                            Identity
                                        </span>

                                        <small>
                                            Core project
                                            information
                                        </small>
                                    </div>


                                    <div className="project-form-grid">

                                        <label className="project-form-field project-form-full">
                                            <span>
                                                Project
                                                Name
                                            </span>

                                            <input
                                                required
                                                name="name"
                                                value={
                                                    form.name
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="e.g. Digital Innovation Platform"
                                            />
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                Project
                                                Code
                                            </span>

                                            <input
                                                required
                                                name="code"
                                                value={
                                                    form.code
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="TCCI-PRJ-007"
                                            />
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                Department
                                            </span>

                                            <select
                                                name="department"
                                                value={
                                                    form.department
                                                }
                                                onChange={
                                                    handleDepartmentChange
                                                }
                                            >
                                                {departments.map(
                                                    (
                                                        department
                                                    ) => (
                                                        <option
                                                            key={
                                                                department
                                                            }
                                                            value={
                                                                department
                                                            }
                                                        >
                                                            {
                                                                department
                                                            }
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                Project
                                                Manager
                                            </span>

                                            <input
                                                required
                                                name="manager"
                                                value={
                                                    form.manager
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="Manager name"
                                            />
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                Status
                                            </span>

                                            <select
                                                name="status"
                                                value={
                                                    form.status
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                            >
                                                {statuses.map(
                                                    (
                                                        status
                                                    ) => (
                                                        <option
                                                            key={
                                                                status
                                                            }
                                                            value={
                                                                status
                                                            }
                                                        >
                                                            {
                                                                status
                                                            }
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        </label>

                                    </div>

                                </div>


                                <div className="project-form-section project-fullscreen-section">

                                    <div className="project-form-section-title">
                                        <span>
                                            Timeline &
                                            Budget
                                        </span>

                                        <small>
                                            Financial
                                            planning
                                            controls
                                        </small>
                                    </div>


                                    <div className="project-form-grid">

                                        <label className="project-form-field">
                                            <span>
                                                Start Date
                                            </span>

                                            <div className="project-input-with-icon">
                                                <CalendarDays
                                                    size={
                                                        16
                                                    }
                                                />

                                                <input
                                                    required
                                                    type="date"
                                                    name="startDate"
                                                    value={
                                                        form.startDate
                                                    }
                                                    onChange={
                                                        handleFormChange
                                                    }
                                                />
                                            </div>
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                End Date
                                            </span>

                                            <div className="project-input-with-icon">
                                                <CalendarDays
                                                    size={
                                                        16
                                                    }
                                                />

                                                <input
                                                    required
                                                    type="date"
                                                    name="endDate"
                                                    value={
                                                        form.endDate
                                                    }
                                                    onChange={
                                                        handleFormChange
                                                    }
                                                />
                                            </div>
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                Total Budget
                                                (PKR)
                                            </span>

                                            <div className="project-input-with-icon">
                                                <CircleDollarSign
                                                    size={
                                                        16
                                                    }
                                                />

                                                <input
                                                    required
                                                    min="0"
                                                    type="number"
                                                    name="budget"
                                                    value={
                                                        form.budget
                                                    }
                                                    onChange={
                                                        handleFormChange
                                                    }
                                                    placeholder="0"
                                                />
                                            </div>
                                        </label>


                                        <label className="project-form-field">
                                            <span>
                                                Actual Spend
                                                (PKR)
                                            </span>

                                            <div className="project-input-with-icon">
                                                <TrendingUp
                                                    size={
                                                        16
                                                    }
                                                />

                                                <input
                                                    min="0"
                                                    type="number"
                                                    name="spent"
                                                    value={
                                                        form.spent
                                                    }
                                                    onChange={
                                                        handleFormChange
                                                    }
                                                    placeholder="0"
                                                />
                                            </div>
                                        </label>

                                    </div>

                                </div>


                                <div className="project-form-section project-fullscreen-section">

                                    <div className="project-form-section-title">
                                        <span>
                                            Description
                                        </span>

                                        <small>
                                            Optional
                                            project
                                            context
                                        </small>
                                    </div>

                                    <label className="project-form-field">
                                        <textarea
                                            name="description"
                                            value={
                                                form.description
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            rows="7"
                                            placeholder="Describe the project purpose, objectives and financial context..."
                                        />
                                    </label>

                                </div>

                            </div>


                            <div className="project-fullscreen-footer">

                                <div className="project-form-footer-note">
                                    <CircleDollarSign
                                        size={16}
                                    />

                                    <span>
                                        All financial
                                        amounts are
                                        maintained in
                                        PKR.
                                    </span>
                                </div>


                                <div className="project-fullscreen-footer-actions">

                                    <button
                                        type="button"
                                        className="project-modal-cancel"
                                        disabled={
                                            submitting
                                        }
                                        onClick={
                                            closeProjectModal
                                        }
                                    >
                                        Cancel
                                    </button>


                                    <button
                                        type="submit"
                                        className="project-modal-save"
                                        disabled={
                                            submitting
                                        }
                                    >
                                        {submitting ? (
                                            <Loader2
                                                size={
                                                    17
                                                }
                                                className="project-loading-icon"
                                            />
                                        ) : (
                                            <CheckCircle2
                                                size={
                                                    17
                                                }
                                            />
                                        )}

                                        {submitting
                                            ? "Saving..."
                                            : editingProject
                                            ? "Save Changes"
                                            : "Create Project"}
                                    </button>

                                </div>

                            </div>

                        </form>

                    </div>

                </div>
            )}


            {/* =====================================================
                DETAILS
            ====================================================== */}

            {showDetailsModal &&
                selectedProject && (
                    <div
                        className="project-modal-backdrop"
                        onMouseDown={(
                            event
                        ) => {
                            if (
                                event.target ===
                                event.currentTarget
                            ) {
                                closeDetails();
                            }
                        }}
                    >

                        <div className="project-details-modal">

                            <div className="project-details-header">

                                <div>
                                    <span className="project-modal-kicker">
                                        Project
                                        Intelligence
                                    </span>

                                    <h2>
                                        {
                                            selectedProject.name
                                        }
                                    </h2>

                                    <p>
                                        {
                                            selectedProject.code
                                        }{" "}
                                        •{" "}
                                        {
                                            selectedProject.department
                                        }
                                    </p>
                                </div>


                                <button
                                    type="button"
                                    className="project-modal-close"
                                    onClick={
                                        closeDetails
                                    }
                                >
                                    <X size={19} />
                                </button>

                            </div>


                            <div className="project-details-content">

                                <div className="project-details-status-row">

                                    <span
                                        className={`project-status-badge project-status-${selectedProject.status
                                            .toLowerCase()
                                            .replace(
                                                /\s+/g,
                                                "-"
                                            )}`}
                                    >
                                        {
                                            selectedProject.status
                                        }
                                    </span>

                                    <span className="project-details-code">
                                        {
                                            selectedProject.code
                                        }
                                    </span>

                                </div>


                                <div className="project-details-kpis">

                                    <div className="project-detail-kpi">
                                        <span>
                                            Budget
                                        </span>

                                        <strong>
                                            {formatCurrency(
                                                selectedProject.budget
                                            )}
                                        </strong>
                                    </div>


                                    <div className="project-detail-kpi">
                                        <span>
                                            Actual
                                            Spend
                                        </span>

                                        <strong>
                                            {formatCurrency(
                                                selectedProject.spent
                                            )}
                                        </strong>
                                    </div>


                                    <div className="project-detail-kpi">
                                        <span>
                                            Remaining
                                        </span>

                                        <strong
                                            className={
                                                selectedProject.budget -
                                                    selectedProject.spent <
                                                0
                                                    ? "project-negative"
                                                    : ""
                                            }
                                        >
                                            {formatCurrency(
                                                selectedProject.budget -
                                                    selectedProject.spent
                                            )}
                                        </strong>
                                    </div>


                                    <div className="project-detail-kpi">
                                        <span>
                                            Utilization
                                        </span>

                                        <strong>
                                            {getProgress(
                                                selectedProject
                                            )}
                                            %
                                        </strong>
                                    </div>

                                </div>


                                <div className="project-detail-progress-card">

                                    <div>
                                        <div>
                                            <span>
                                                Budget
                                                Utilization
                                            </span>

                                            <strong>
                                                {getProgress(
                                                    selectedProject
                                                )}
                                                %
                                            </strong>
                                        </div>

                                        <div className="project-detail-progress-track">
                                            <span
                                                style={{
                                                    width: `${Math.min(
                                                        getProgress(
                                                            selectedProject
                                                        ),
                                                        100
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                </div>


                                <div className="project-details-grid">

                                    <div className="project-detail-info">
                                        <CalendarDays
                                            size={
                                                18
                                            }
                                        />

                                        <div>
                                            <span>
                                                Timeline
                                            </span>

                                            <strong>
                                                {formatDate(
                                                    selectedProject.startDate
                                                )}{" "}
                                                →{" "}
                                                {formatDate(
                                                    selectedProject.endDate
                                                )}
                                            </strong>
                                        </div>
                                    </div>


                                    <div className="project-detail-info">
                                        <Users
                                            size={
                                                18
                                            }
                                        />

                                        <div>
                                            <span>
                                                Project
                                                Manager
                                            </span>

                                            <strong>
                                                {
                                                    selectedProject.manager
                                                }
                                            </strong>
                                        </div>
                                    </div>


                                    <div className="project-detail-info">
                                        <Clock3
                                            size={
                                                18
                                            }
                                        />

                                        <div>
                                            <span>
                                                Project
                                                State
                                            </span>

                                            <strong>
                                                {
                                                    selectedProject.status
                                                }
                                            </strong>
                                        </div>
                                    </div>


                                    <div className="project-detail-info">

                                        {selectedProject.spent >
                                        selectedProject.budget ? (
                                            <ArrowUpRight
                                                size={
                                                    18
                                                }
                                            />
                                        ) : (
                                            <ArrowDownRight
                                                size={
                                                    18
                                                }
                                            />
                                        )}

                                        <div>
                                            <span>
                                                Budget
                                                Health
                                            </span>

                                            <strong>
                                                {
                                                    getBudgetState(
                                                        selectedProject
                                                    )
                                                        .label
                                                }
                                            </strong>
                                        </div>

                                    </div>

                                </div>


                                <div className="project-details-description">

                                    <span>
                                        Project
                                        Description
                                    </span>

                                    <p>
                                        {selectedProject.description ||
                                            "No project description has been provided."}
                                    </p>

                                </div>


                                <div className="project-details-actions">

                                    <button
                                        type="button"
                                        className="project-modal-cancel"
                                        onClick={
                                            closeDetails
                                        }
                                    >
                                        Close
                                    </button>


                                    <button
                                        type="button"
                                        className="project-modal-save"
                                        onClick={() => {
                                            closeDetails();

                                            openEditModal(
                                                selectedProject
                                            );
                                        }}
                                    >
                                        <Edit3
                                            size={
                                                16
                                            }
                                        />

                                        Edit Project
                                    </button>

                                </div>

                            </div>

                        </div>

                    </div>
                )}


            {/* =====================================================
                DELETE CONFIRMATION
            ====================================================== */}

            {showDeleteModal &&
                deleteTarget && (
                    <div
                        className="project-delete-overlay"
                        onMouseDown={(
                            event
                        ) => {
                            if (
                                event.target ===
                                event.currentTarget
                            ) {
                                closeDeleteConfirmation();
                            }
                        }}
                    >

                        <div className="project-delete-modal">

                            <div className="project-delete-icon">
                                <AlertTriangle
                                    size={25}
                                />
                            </div>


                            <div className="project-delete-content">

                                <span className="project-delete-kicker">
                                    Portfolio Action
                                </span>

                                <h2>
                                    Delete Project?
                                </h2>

                                <p>
                                    Are you sure you
                                    want to delete
                                    <strong>
                                        {" "}
                                        "
                                        {
                                            deleteTarget.name
                                        }
                                        "
                                    </strong>
                                    ?
                                </p>


                                <div className="project-delete-warning">

                                    <AlertTriangle
                                        size={17}
                                    />

                                    <span>
                                        This project
                                        will be
                                        permanently
                                        removed from
                                        the portfolio.
                                        Its financial
                                        and audit
                                        history will
                                        remain
                                        preserved.
                                    </span>

                                </div>

                            </div>


                            <div className="project-delete-actions">

                                <button
                                    type="button"
                                    className="project-modal-cancel"
                                    disabled={
                                        actionLoadingId !==
                                        null
                                    }
                                    onClick={
                                        closeDeleteConfirmation
                                    }
                                >
                                    Cancel
                                </button>


                                <button
                                    type="button"
                                    className="project-delete-confirm"
                                    disabled={
                                        actionLoadingId !==
                                        null
                                    }
                                    onClick={
                                        handleDelete
                                    }
                                >

                                    {actionLoadingId !==
                                    null ? (
                                        <Loader2
                                            size={
                                                17
                                            }
                                            className="project-loading-icon"
                                        />
                                    ) : (
                                        <Trash2
                                            size={
                                                17
                                            }
                                        />
                                    )}

                                    {actionLoadingId !==
                                    null
                                        ? "Deleting..."
                                        : "Delete Project"}

                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
}


export default Projects;