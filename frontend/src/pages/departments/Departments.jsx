import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Activity,
    AlertCircle,
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Edit3,
    Eye,
    Filter,
    Loader2,
    MoreHorizontal,
    Plus,
    RefreshCw,
    Search,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";

import {
    activateDepartment,
    createDepartment,
    deactivateDepartment,
    getDepartment,
    getDepartments,
    updateDepartment,
} from "../../api/departmentsApi";

import "./Departments.css";


const EMPTY_FORM = {
    name: "",
    code: "",
    description: "",
};


function normalizeDepartment(
    department
) {
    return {
        id: department?.id,
        name: department?.name || "",
        code: department?.code || "",
        description:
            department?.description || "",
        isActive:
            department?.is_active !== false,
        createdAt:
            department?.created_at || null,
        updatedAt:
            department?.updated_at || null,
    };
}


function formatDate(
    value
) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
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


function getInitials(
    name
) {
    if (!name) {
        return "D";
    }

    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(
            (part) =>
                part
                    .charAt(0)
                    .toUpperCase()
        )
        .join("");
}


export default function Departments() {
    const [departments, setDepartments] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [page, setPage] =
        useState(1);

    const [pageSize] =
        useState(8);

    const [showForm, setShowForm] =
        useState(false);

    const [editingDepartment, setEditingDepartment] =
        useState(null);

    const [viewingDepartment, setViewingDepartment] =
        useState(null);

    const [departmentToDeactivate, setDepartmentToDeactivate] =
        useState(null);

    const [departmentToActivate, setDepartmentToActivate] =
        useState(null);

    const [form, setForm] =
        useState(EMPTY_FORM);

    const [toast, setToast] =
        useState(null);


    const showToast = useCallback(
        (
            type,
            message
        ) => {
            setToast({
                type,
                message,
            });

            window.setTimeout(
                () => {
                    setToast(null);
                },
                3500
            );
        },
        []
    );


    const loadDepartments =
        useCallback(
            async (
                silent = false
            ) => {
                try {
                    if (silent) {
                        setRefreshing(true);
                    } else {
                        setLoading(true);
                    }

                    setError("");

                    const response =
                        await getDepartments();

                    const rows =
                        Array.isArray(
                            response?.data
                        )
                            ? response.data
                            : Array.isArray(
                                response
                            )
                                ? response
                                : [];

                    setDepartments(
                        rows
                            .filter(
                                (item) =>
                                    item?.is_active !== false
                            )
                            .map(
                                normalizeDepartment
                            )
                    );
                } catch (err) {
                    const message =
                        err?.message ||
                        "Unable to load departments.";

                    setError(message);
                } finally {
                    setLoading(false);
                    setRefreshing(false);
                }
            },
            []
        );


    useEffect(() => {
        loadDepartments();
    }, [loadDepartments]);


    const filteredDepartments =
        useMemo(() => {
            const query =
                search
                    .trim()
                    .toLowerCase();

            return departments.filter(
                (department) => {
                    const matchesSearch =
                        !query ||
                        department.name
                            .toLowerCase()
                            .includes(query) ||
                        department.code
                            .toLowerCase()
                            .includes(query) ||
                        department.description
                            .toLowerCase()
                            .includes(query);

                    const matchesStatus =
                        statusFilter ===
                            "ALL" ||
                        (
                            statusFilter ===
                            "ACTIVE" &&
                            department.isActive
                        ) ||
                        (
                            statusFilter ===
                            "INACTIVE" &&
                            !department.isActive
                        );

                    return (
                        matchesSearch &&
                        matchesStatus
                    );
                }
            );
        }, [
            departments,
            search,
            statusFilter,
        ]);


    const totalPages =
        Math.max(
            1,
            Math.ceil(
                filteredDepartments.length /
                    pageSize
            )
        );


    const paginatedDepartments =
        useMemo(() => {
            const start =
                (page - 1) *
                pageSize;

            return filteredDepartments.slice(
                start,
                start + pageSize
            );
        }, [
            filteredDepartments,
            page,
            pageSize,
        ]);


    useEffect(() => {
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [
        page,
        totalPages,
    ]);


    useEffect(() => {
        setPage(1);
    }, [
        search,
        statusFilter,
    ]);


    const activeCount =
        departments.filter(
            (department) =>
                department.isActive
        ).length;


    const inactiveCount =
        departments.filter(
            (department) =>
                !department.isActive
        ).length;


    const totalCount =
        departments.length;


    const openCreate =
        () => {
            setEditingDepartment(null);
            setForm(
                EMPTY_FORM
            );
            setShowForm(true);
        };


    const openEdit =
        (department) => {
            setEditingDepartment(
                department
            );

            setForm({
                name:
                    department.name,
                code:
                    department.code,
                description:
                    department.description,
            });

            setShowForm(true);
        };


    const closeForm =
        () => {
            if (saving) {
                return;
            }

            setShowForm(false);
            setEditingDepartment(null);
            setForm(
                EMPTY_FORM
            );
        };


    const handleFormChange =
        (event) => {
            const {
                name,
                value,
            } = event.target;

            setForm(
                (current) => ({
                    ...current,
                    [name]:
                        name === "code"
                            ? value.toUpperCase()
                            : value,
                })
            );
        };


    const handleSubmit =
        async (event) => {
            event.preventDefault();

            const name =
                form.name.trim();

            const code =
                form.code.trim().toUpperCase();

            const description =
                form.description.trim();

            if (!name) {
                showToast(
                    "error",
                    "Department name is required."
                );
                return;
            }

            if (!code) {
                showToast(
                    "error",
                    "Department code is required."
                );
                return;
            }

            try {
                setSaving(true);

                if (editingDepartment) {
                    await updateDepartment(
                        editingDepartment.id,
                        {
                            name,
                            code,
                            description:
                                description ||
                                null,
                        }
                    );

                    showToast(
                        "success",
                        "Department updated successfully."
                    );
                } else {
                    await createDepartment({
                        name,
                        code,
                        description:
                            description ||
                            null,
                    });

                    showToast(
                        "success",
                        "Department created successfully."
                    );
                }

                closeForm();

                await loadDepartments(
                    true
                );
            } catch (err) {
                showToast(
                    "error",
                    err?.message ||
                        "Unable to save department."
                );
            } finally {
                setSaving(false);
            }
        };


    const handleDeactivate =
        async () => {
            if (
                !departmentToDeactivate
            ) {
                return;
            }

            try {
                setSaving(true);

                await deactivateDepartment(
                    departmentToDeactivate.id
                );

                showToast(
                    "success",
                    "Department deactivated successfully."
                );

                setDepartmentToDeactivate(
                    null
                );

                await loadDepartments(
                    true
                );
            } catch (err) {
                showToast(
                    "error",
                    err?.message ||
                        "Unable to deactivate department."
                );
            } finally {
                setSaving(false);
            }
        };


    const handleActivate =
        async () => {
            if (
                !departmentToActivate
            ) {
                return;
            }

            try {
                setSaving(true);

                await activateDepartment(
                    departmentToActivate.id
                );

                showToast(
                    "success",
                    "Department activated successfully."
                );

                setDepartmentToActivate(
                    null
                );

                await loadDepartments(
                    true
                );
            } catch (err) {
                showToast(
                    "error",
                    err?.message ||
                        "Unable to activate department."
                );
            } finally {
                setSaving(false);
            }
        };


    const handleView =
        async (department) => {
            try {
                const response =
                    await getDepartment(
                        department.id
                    );

                const data =
                    response?.data ||
                    response;

                if (data) {
                    setViewingDepartment(
                        normalizeDepartment(
                            data
                        )
                    );
                }
            } catch {
                setViewingDepartment(
                    department
                );
            }
        };


    const pageStart =
        filteredDepartments.length ===
            0
            ? 0
            : (
                (page - 1) *
                    pageSize
            ) + 1;


    const pageEnd =
        Math.min(
            page * pageSize,
            filteredDepartments.length
        );


    return (
        <div className="departments-page">

            <section className="departments-hero">

                <div className="departments-hero-copy">

                    <div className="departments-eyebrow">
                        <Building2
                            size={15}
                        />

                        <span>
                            Organization
                            Management
                        </span>
                    </div>

                    <h1>
                        Departments
                    </h1>

                    <p>
                        Manage TCCI
                        departments,
                        organizational
                        ownership and
                        operational
                        structure from
                        one executive
                        workspace.
                    </p>

                </div>


                <div className="departments-hero-actions">

                    <button
                        type="button"
                        className="department-secondary-button"
                        onClick={() =>
                            loadDepartments(
                                true
                            )
                        }
                        disabled={
                            refreshing
                        }
                    >
                        {refreshing ? (
                            <Loader2
                                size={17}
                                className="spin"
                            />
                        ) : (
                            <RefreshCw
                                size={17}
                            />
                        )}

                        Refresh
                    </button>


                    <button
                        type="button"
                        className="department-primary-button"
                        onClick={
                            openCreate
                        }
                    >
                        <Plus
                            size={18}
                        />

                        New Department
                    </button>

                </div>

            </section>


            <section className="department-stat-grid">

                <div className="department-stat-card">

                    <div className="department-stat-icon">
                        <Building2
                            size={20}
                        />
                    </div>

                    <div>
                        <span>
                            Total Departments
                        </span>

                        <strong>
                            {totalCount}
                        </strong>

                        <small>
                            Organizational
                            units
                        </small>
                    </div>

                </div>


                <div className="department-stat-card">

                    <div className="department-stat-icon active">
                        <CheckCircle2
                            size={20}
                        />
                    </div>

                    <div>
                        <span>
                            Active
                        </span>

                        <strong>
                            {activeCount}
                        </strong>

                        <small>
                            Currently
                            operational
                        </small>
                    </div>

                </div>


                <div className="department-stat-card">

                    <div className="department-stat-icon users">
                        <Users
                            size={20}
                        />
                    </div>

                    <div>
                        <span>
                            Portfolio Coverage
                        </span>

                        <strong>
                            {activeCount}
                        </strong>

                        <small>
                            Active business
                            units
                        </small>
                    </div>

                </div>


                <div className="department-stat-card">

                    <div className="department-stat-icon audit">
                        <ShieldCheck
                            size={20}
                        />
                    </div>

                    <div>
                        <span>
                            Governance
                        </span>

                        <strong>
                            100%
                        </strong>

                        <small>
                            Audit controlled
                        </small>
                    </div>

                </div>

            </section>


            <section className="departments-workspace">

                <div className="departments-toolbar">

                    <div className="department-search">

                        <Search
                            size={18}
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                            placeholder="Search departments, codes..."
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() =>
                                    setSearch("")
                                }
                                className="clear-search"
                                aria-label="Clear search"
                            >
                                <X
                                    size={15}
                                />
                            </button>
                        )}

                    </div>


                    <div className="department-toolbar-right">

                        <div className="department-filter">

                            <Filter
                                size={16}
                            />

                            <select
                                value={
                                    statusFilter
                                }
                                onChange={(
                                    event
                                ) =>
                                    setStatusFilter(
                                        event.target.value
                                    )
                                }
                            >
                                <option value="ALL">
                                    All Status
                                </option>

                                <option value="ACTIVE">
                                    Active
                                </option>

                                <option value="INACTIVE">
                                    Inactive
                                </option>
                            </select>

                        </div>

                        <div className="department-result-count">
                            {filteredDepartments.length}{" "}
                            result
                            {filteredDepartments.length !==
                            1
                                ? "s"
                                : ""}
                        </div>

                    </div>

                </div>


                {error && (
                    <div className="department-error">

                        <AlertCircle
                            size={19}
                        />

                        <div>
                            <strong>
                                Unable to load departments
                            </strong>

                            <span>
                                {error}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                loadDepartments()
                            }
                        >
                            Try Again
                        </button>

                    </div>
                )}


                {loading ? (
                    <div className="department-loading">

                        <Loader2
                            size={30}
                            className="spin"
                        />

                        <strong>
                            Loading departments...
                        </strong>

                        <span>
                            Preparing your
                            organizational
                            workspace.
                        </span>

                    </div>
                ) : filteredDepartments.length ===
                  0 ? (
                    <div className="department-empty">

                        <div className="department-empty-icon">
                            <Building2
                                size={30}
                            />
                        </div>

                        <h3>
                            No departments found
                        </h3>

                        <p>
                            {search
                                ? "Try changing your search or filters."
                                : "Create your first department to begin building the organizational structure."}
                        </p>

                        {!search && (
                            <button
                                type="button"
                                className="department-primary-button"
                                onClick={
                                    openCreate
                                }
                            >
                                <Plus
                                    size={17}
                                />
                                Create Department
                            </button>
                        )}

                    </div>
                ) : (
                    <>

                        <div className="department-table-wrap">

                            <table className="department-table">

                                <thead>
                                    <tr>
                                        <th>
                                            Department
                                        </th>

                                        <th>
                                            Code
                                        </th>

                                        <th>
                                            Description
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Created
                                        </th>

                                        <th className="action-column">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>


                                <tbody>

                                    {paginatedDepartments.map(
                                        (
                                            department
                                        ) => (
                                            <tr
                                                key={
                                                    department.id
                                                }
                                            >

                                                <td>

                                                    <div className="department-name-cell">

                                                        <div className="department-avatar">
                                                            {getInitials(
                                                                department.name
                                                            )}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                {
                                                                    department.name
                                                                }
                                                            </strong>

                                                            <span>
                                                                Department
                                                                #{department.id}
                                                            </span>
                                                        </div>

                                                    </div>

                                                </td>


                                                <td>
                                                    <span className="department-code">
                                                        {
                                                            department.code
                                                        }
                                                    </span>
                                                </td>


                                                <td>
                                                    <span className="department-description">
                                                        {department.description ||
                                                            "No description provided"}
                                                    </span>
                                                </td>


                                                <td>
                                                    <span
                                                        className={`department-status ${
                                                            department.isActive
                                                                ? "active"
                                                                : "inactive"
                                                        }`}
                                                    >
                                                        <span className="status-dot" />

                                                        {department.isActive
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>
                                                </td>


                                                <td>
                                                    <span className="department-date">
                                                        <Clock3
                                                            size={14}
                                                        />

                                                        {formatDate(
                                                            department.createdAt
                                                        )}
                                                    </span>
                                                </td>


                                                <td>

                                                    <div className="department-actions">

                                                        <button
                                                            type="button"
                                                            title="View department"
                                                            onClick={() =>
                                                                handleView(
                                                                    department
                                                                )
                                                            }
                                                        >
                                                            <Eye
                                                                size={16}
                                                            />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            title="Edit department"
                                                            onClick={() =>
                                                                openEdit(
                                                                    department
                                                                )
                                                            }
                                                        >
                                                            <Edit3
                                                                size={16}
                                                            />
                                                        </button>


                                                        {department.isActive ? (
                                                            <button
                                                                type="button"
                                                                className="danger"
                                                                title="Deactivate department"
                                                                onClick={() =>
                                                                    setDepartmentToDeactivate(
                                                                        department
                                                                    )
                                                                }
                                                            >
                                                                <MoreHorizontal
                                                                    size={17}
                                                                />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className="success"
                                                                title="Activate department"
                                                                onClick={() =>
                                                                    setDepartmentToActivate(
                                                                        department
                                                                    )
                                                                }
                                                            >
                                                                <CheckCircle2
                                                                    size={16}
                                                                />
                                                            </button>
                                                        )}

                                                    </div>

                                                </td>

                                            </tr>
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>


                        <div className="department-pagination">

                            <span>
                                Showing{" "}
                                <strong>
                                    {pageStart}
                                </strong>{" "}
                               –{" "}
                                <strong>
                                    {pageEnd}
                                </strong>{" "}
                                of{" "}
                                <strong>
                                    {
                                        filteredDepartments.length
                                    }
                                </strong>
                            </span>


                            <div className="pagination-controls">

                                <button
                                    type="button"
                                    disabled={
                                        page <=
                                        1
                                    }
                                    onClick={() =>
                                        setPage(
                                            (
                                                current
                                            ) =>
                                                Math.max(
                                                    1,
                                                    current -
                                                        1
                                                )
                                        )
                                    }
                                >
                                    <ChevronLeft
                                        size={17}
                                    />
                                </button>


                                <span className="page-indicator">
                                    {page} /{" "}
                                    {totalPages}
                                </span>


                                <button
                                    type="button"
                                    disabled={
                                        page >=
                                        totalPages
                                    }
                                    onClick={() =>
                                        setPage(
                                            (
                                                current
                                            ) =>
                                                Math.min(
                                                    totalPages,
                                                    current +
                                                        1
                                                )
                                        )
                                    }
                                >
                                    <ChevronRight
                                        size={17}
                                    />
                                </button>

                            </div>

                        </div>

                    </>
                )}

            </section>


            {showForm && (
                <div className="department-modal-overlay">

                    <div className="department-modal">

                        <div className="department-modal-header">

                            <div>
                                <span className="modal-kicker">
                                    Organization
                                    Setup
                                </span>

                                <h2>
                                    {editingDepartment
                                        ? "Edit Department"
                                        : "Create Department"}
                                </h2>

                                <p>
                                    {editingDepartment
                                        ? "Update department information and organizational details."
                                        : "Add a new organizational department to TCCI."}
                                </p>
                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={
                                    closeForm
                                }
                                disabled={
                                    saving
                                }
                            >
                                <X
                                    size={19}
                                />
                            </button>

                        </div>


                        <form
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="department-form-grid">

                                <label>
                                    <span>
                                        Department Name
                                        <b>*</b>
                                    </span>

                                    <input
                                        type="text"
                                        name="name"
                                        value={
                                            form.name
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        placeholder="e.g. Technology & Innovation"
                                        maxLength={100}
                                        autoFocus
                                    />
                                </label>


                                <label>
                                    <span>
                                        Department Code
                                        <b>*</b>
                                    </span>

                                    <input
                                        type="text"
                                        name="code"
                                        value={
                                            form.code
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        placeholder="e.g. TECH"
                                        maxLength={30}
                                    />
                                </label>


                                <label className="full-width">
                                    <span>
                                        Description
                                    </span>

                                    <textarea
                                        name="description"
                                        value={
                                            form.description
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        placeholder="Describe the department's role and responsibilities..."
                                        maxLength={255}
                                        rows={5}
                                    />
                                </label>

                            </div>


                            <div className="department-form-footer">

                                <button
                                    type="button"
                                    className="department-secondary-button"
                                    onClick={
                                        closeForm
                                    }
                                    disabled={
                                        saving
                                    }
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="department-primary-button"
                                    disabled={
                                        saving
                                    }
                                >
                                    {saving ? (
                                        <Loader2
                                            size={17}
                                            className="spin"
                                        />
                                    ) : (
                                        <CheckCircle2
                                            size={17}
                                        />
                                    )}

                                    {editingDepartment
                                        ? "Save Changes"
                                        : "Create Department"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}


            {viewingDepartment && (
                <div className="department-modal-overlay">

                    <div className="department-modal detail-modal">

                        <div className="department-modal-header">

                            <div>
                                <span className="modal-kicker">
                                    Department
                                    Profile
                                </span>

                                <h2>
                                    {
                                        viewingDepartment.name
                                    }
                                </h2>

                                <p>
                                    Organizational
                                    department
                                    information and
                                    governance details.
                                </p>
                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={() =>
                                    setViewingDepartment(
                                        null
                                    )
                                }
                            >
                                <X
                                    size={19}
                                />
                            </button>

                        </div>


                        <div className="department-detail-hero">

                            <div className="department-detail-avatar">
                                {getInitials(
                                    viewingDepartment.name
                                )}
                            </div>

                            <div>
                                <strong>
                                    {
                                        viewingDepartment.name
                                    }
                                </strong>

                                <span>
                                    {
                                        viewingDepartment.code
                                    }
                                </span>
                            </div>

                            <span
                                className={`department-status ${
                                    viewingDepartment.isActive
                                        ? "active"
                                        : "inactive"
                                }`}
                            >
                                <span className="status-dot" />

                                {viewingDepartment.isActive
                                    ? "Active"
                                    : "Inactive"}
                            </span>

                        </div>


                        <div className="department-detail-grid">

                            <div className="department-detail-card">
                                <span>
                                    Department ID
                                </span>

                                <strong>
                                    #
                                    {
                                        viewingDepartment.id
                                    }
                                </strong>
                            </div>


                            <div className="department-detail-card">
                                <span>
                                    Department Code
                                </span>

                                <strong>
                                    {
                                        viewingDepartment.code
                                    }
                                </strong>
                            </div>


                            <div className="department-detail-card">
                                <span>
                                    Created
                                </span>

                                <strong>
                                    {formatDate(
                                        viewingDepartment.createdAt
                                    )}
                                </strong>
                            </div>


                            <div className="department-detail-card">
                                <span>
                                    Last Updated
                                </span>

                                <strong>
                                    {formatDate(
                                        viewingDepartment.updatedAt
                                    )}
                                </strong>
                            </div>

                        </div>


                        <div className="department-description-panel">

                            <span>
                                Description
                            </span>

                            <p>
                                {viewingDepartment.description ||
                                    "No description has been provided for this department."}
                            </p>

                        </div>


                        <div className="department-form-footer">

                            <button
                                type="button"
                                className="department-secondary-button"
                                onClick={() =>
                                    setViewingDepartment(
                                        null
                                    )
                                }
                            >
                                Close
                            </button>


                            <button
                                type="button"
                                className="department-primary-button"
                                onClick={() => {
                                    setViewingDepartment(
                                        null
                                    );

                                    openEdit(
                                        viewingDepartment
                                    );
                                }}
                            >
                                <Edit3
                                    size={17}
                                />

                                Edit Department
                            </button>

                        </div>

                    </div>

                </div>
            )}


            {departmentToDeactivate && (
                <div className="department-modal-overlay">

                    <div className="department-confirm-modal">

                        <div className="confirm-icon warning">
                            <AlertCircle
                                size={27}
                            />
                        </div>

                        <span className="modal-kicker">
                            Portfolio Action
                        </span>

                        <h2>
                            Deactivate Department?
                        </h2>

                        <p>
                            Are you sure you want
                            to deactivate{" "}
                            <strong>
                                "
                                {
                                    departmentToDeactivate.name
                                }
                                "
                            </strong>
                            ?
                        </p>

                        <div className="confirm-warning">
                            This department will be
                            removed from the active
                            organizational portfolio.
                            Its historical and audit
                            records will remain
                            preserved.
                        </div>


                        <div className="confirm-actions">

                            <button
                                type="button"
                                className="department-secondary-button"
                                onClick={() =>
                                    setDepartmentToDeactivate(
                                        null
                                    )
                                }
                                disabled={
                                    saving
                                }
                            >
                                Cancel
                            </button>


                            <button
                                type="button"
                                className="department-danger-button"
                                onClick={
                                    handleDeactivate
                                }
                                disabled={
                                    saving
                                }
                            >
                                {saving ? (
                                    <Loader2
                                        size={17}
                                        className="spin"
                                    />
                                ) : (
                                    <ShieldCheck
                                        size={17}
                                    />
                                )}

                                Deactivate
                            </button>

                        </div>

                    </div>

                </div>
            )}


            {departmentToActivate && (
                <div className="department-modal-overlay">

                    <div className="department-confirm-modal">

                        <div className="confirm-icon success">
                            <CheckCircle2
                                size={27}
                            />
                        </div>

                        <span className="modal-kicker">
                            Portfolio Action
                        </span>

                        <h2>
                            Activate Department?
                        </h2>

                        <p>
                            Are you sure you want
                            to activate{" "}
                            <strong>
                                "
                                {
                                    departmentToActivate.name
                                }
                                "
                            </strong>
                            ?
                        </p>

                        <div className="confirm-success">
                            This department will be
                            restored to the active
                            organizational portfolio.
                        </div>


                        <div className="confirm-actions">

                            <button
                                type="button"
                                className="department-secondary-button"
                                onClick={() =>
                                    setDepartmentToActivate(
                                        null
                                    )
                                }
                                disabled={
                                    saving
                                }
                            >
                                Cancel
                            </button>


                            <button
                                type="button"
                                className="department-primary-button"
                                onClick={
                                    handleActivate
                                }
                                disabled={
                                    saving
                                }
                            >
                                {saving ? (
                                    <Loader2
                                        size={17}
                                        className="spin"
                                    />
                                ) : (
                                    <CheckCircle2
                                        size={17}
                                    />
                                )}

                                Activate
                            </button>

                        </div>

                    </div>

                </div>
            )}


            {toast && (
                <div
                    className={`department-toast ${toast.type}`}
                >
                    {toast.type ===
                    "success" ? (
                        <CheckCircle2
                            size={18}
                        />
                    ) : (
                        <AlertCircle
                            size={18}
                        />
                    )}

                    <span>
                        {toast.message}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setToast(null)
                        }
                    >
                        <X
                            size={15}
                        />
                    </button>
                </div>
            )}

        </div>
    );
}