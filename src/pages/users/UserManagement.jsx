import { useMemo, useState } from "react";

import {
    Activity,
    AlertCircle,
    Check,
    CheckCircle2,
    ChevronDown,
    Edit3,
    Eye,
    Filter,
    MoreHorizontal,
    Plus,
    RefreshCw,
    Search,
    ShieldCheck,
    Trash2,
    UserCheck,
    UserPlus,
    Users,
    UserX,
    X,
} from "lucide-react";

import "./UserManagement.css";

const INITIAL_USERS = [
    {
        id: 1,
        name: "Ahmed Khan",
        email: "ahmed.khan@tcci.org",
        role: "CEO",
        department: "Executive",
        status: "Active",
        lastLogin: "03 Dec 2026, 09:42 AM",
        joined: "12 Jan 2025",
        phone: "+92 300 1234567",
        initials: "AK",
    },
    {
        id: 2,
        name: "Sara Malik",
        email: "sara.malik@tcci.org",
        role: "CFO",
        department: "Finance",
        status: "Active",
        lastLogin: "03 Dec 2026, 08:58 AM",
        joined: "18 Feb 2025",
        phone: "+92 301 2345678",
        initials: "SM",
    },
    {
        id: 3,
        name: "Bilal Ahmed",
        email: "bilal.ahmed@tcci.org",
        role: "ADMIN",
        department: "Administration",
        status: "Active",
        lastLogin: "02 Dec 2026, 04:26 PM",
        joined: "04 Mar 2025",
        phone: "+92 302 3456789",
        initials: "BA",
    },
    {
        id: 4,
        name: "Ayesha Raza",
        email: "ayesha.raza@tcci.org",
        role: "ADMIN",
        department: "Operations",
        status: "Active",
        lastLogin: "02 Dec 2026, 01:14 PM",
        joined: "22 Apr 2025",
        phone: "+92 303 4567890",
        initials: "AR",
    },
    {
        id: 5,
        name: "Usman Tariq",
        email: "usman.tariq@tcci.org",
        role: "VIEWER",
        department: "Research",
        status: "Active",
        lastLogin: "01 Dec 2026, 11:36 AM",
        joined: "15 May 2025",
        phone: "+92 304 5678901",
        initials: "UT",
    },
    {
        id: 6,
        name: "Hina Shah",
        email: "hina.shah@tcci.org",
        role: "VIEWER",
        department: "Finance",
        status: "Inactive",
        lastLogin: "21 Nov 2026, 03:48 PM",
        joined: "09 Jun 2025",
        phone: "+92 305 6789012",
        initials: "HS",
    },
    {
        id: 7,
        name: "Faisal Iqbal",
        email: "faisal.iqbal@tcci.org",
        role: "VIEWER",
        department: "Innovation",
        status: "Active",
        lastLogin: "30 Nov 2026, 10:05 AM",
        joined: "11 Aug 2025",
        phone: "+92 306 7890123",
        initials: "FI",
    },
    {
        id: 8,
        name: "Maryam Noor",
        email: "maryam.noor@tcci.org",
        role: "ADMIN",
        department: "Technology",
        status: "Inactive",
        lastLogin: "17 Nov 2026, 02:19 PM",
        joined: "03 Sep 2025",
        phone: "+92 307 8901234",
        initials: "MN",
    },
];

const EMPTY_FORM = {
    name: "",
    email: "",
    role: "VIEWER",
    department: "Finance",
    phone: "",
    status: "Active",
};

const ROLE_OPTIONS = ["All Roles", "CEO", "CFO", "ADMIN", "VIEWER"];
const STATUS_OPTIONS = ["All Status", "Active", "Inactive"];

function getInitials(name) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function formatDateNow() {
    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date());
}

function UserManagement() {
    const [users, setUsers] = useState(INITIAL_USERS);

    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("All Roles");
    const [statusFilter, setStatusFilter] = useState("All Status");

    const [activeMenu, setActiveMenu] = useState(null);

    const [modal, setModal] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");

    const [toast, setToast] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 6;

    const showToast = (message, type = "success") => {
        setToast({ message, type });

        window.setTimeout(() => {
            setToast(null);
        }, 3200);
    };

    const filteredUsers = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !query ||
                user.name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.department.toLowerCase().includes(query) ||
                user.role.toLowerCase().includes(query);

            const matchesRole =
                roleFilter === "All Roles" || user.role === roleFilter;

            const matchesStatus =
                statusFilter === "All Status" ||
                user.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchTerm, roleFilter, statusFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / rowsPerPage)
    );

    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedUsers = filteredUsers.slice(
        (safeCurrentPage - 1) * rowsPerPage,
        safeCurrentPage * rowsPerPage
    );

    const activeUsers = users.filter(
        (user) => user.status === "Active"
    ).length;

    const inactiveUsers = users.filter(
        (user) => user.status === "Inactive"
    ).length;

    const adminUsers = users.filter(
        (user) => user.role === "ADMIN"
    ).length;

    const viewerUsers = users.filter(
        (user) => user.role === "VIEWER"
    ).length;

    const openAddModal = () => {
        setForm(EMPTY_FORM);
        setFormError("");
        setSelectedUser(null);
        setModal("add");
        setActiveMenu(null);
    };

    const openEditModal = (user) => {
        setForm({
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            phone: user.phone,
            status: user.status,
        });

        setSelectedUser(user);
        setFormError("");
        setModal("edit");
        setActiveMenu(null);
    };

    const openDetailsModal = (user) => {
        setSelectedUser(user);
        setModal("details");
        setActiveMenu(null);
    };

    const openDeleteModal = (user) => {
        setSelectedUser(user);
        setModal("delete");
        setActiveMenu(null);
    };

    const handleFormChange = (field, value) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));

        if (formError) {
            setFormError("");
        }
    };

    const handleSaveUser = (event) => {
        event.preventDefault();

        if (!form.name.trim()) {
            setFormError("Please enter the user's full name.");
            return;
        }

        if (!form.email.trim()) {
            setFormError("Please enter the user's email address.");
            return;
        }

        const emailExists = users.some(
            (user) =>
                user.email.toLowerCase() ===
                    form.email.trim().toLowerCase() &&
                user.id !== selectedUser?.id
        );

        if (emailExists) {
            setFormError(
                "A user with this email address already exists."
            );
            return;
        }

        if (modal === "add") {
            const newUser = {
                id: Date.now(),
                name: form.name.trim(),
                email: form.email.trim(),
                role: form.role,
                department: form.department,
                status: form.status,
                phone: form.phone.trim() || "Not provided",
                lastLogin: "Never",
                joined: formatDateNow().split(",")[0],
                initials: getInitials(form.name.trim()),
            };

            setUsers((current) => [newUser, ...current]);
            setCurrentPage(1);
            setModal(null);

            showToast("New user added successfully.");
            return;
        }

        setUsers((current) =>
            current.map((user) =>
                user.id === selectedUser.id
                    ? {
                          ...user,
                          name: form.name.trim(),
                          email: form.email.trim(),
                          role: form.role,
                          department: form.department,
                          status: form.status,
                          phone: form.phone.trim() || "Not provided",
                          initials: getInitials(form.name.trim()),
                      }
                    : user
            )
        );

        setModal(null);
        showToast("User profile updated successfully.");
    };

    const toggleUserStatus = (user) => {
        const nextStatus =
            user.status === "Active" ? "Inactive" : "Active";

        setUsers((current) =>
            current.map((item) =>
                item.id === user.id
                    ? {
                          ...item,
                          status: nextStatus,
                      }
                    : item
            )
        );

        setActiveMenu(null);

        showToast(
            `${user.name} is now ${nextStatus.toLowerCase()}.`
        );
    };

    const deleteUser = () => {
        if (!selectedUser) return;

        setUsers((current) =>
            current.filter((user) => user.id !== selectedUser.id)
        );

        setModal(null);
        setSelectedUser(null);

        showToast("User removed from the management list.");
    };

    const resetFilters = () => {
        setSearchTerm("");
        setRoleFilter("All Roles");
        setStatusFilter("All Status");
        setCurrentPage(1);
    };

    const handleSearch = (value) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleRoleFilter = (value) => {
        setRoleFilter(value);
        setCurrentPage(1);
    };

    const handleStatusFilter = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    return (
        <section className="user-management-page">
            <div className="user-management-shell">
                <div className="user-management-hero">
                    <div className="user-management-hero-content">
                        <div className="user-management-eyebrow">
                            <span className="user-management-eyebrow-dot" />
                            Administration
                        </div>

                        <h1>User Management</h1>

                        <p>
                            Manage TCCI users, access roles, account
                            status and organizational ownership from one
                            executive workspace.
                        </p>

                        <div className="user-management-hero-meta">
                            <span>
                                <ShieldCheck size={15} />
                                Access-controlled workspace
                            </span>

                            <span>
                                <Activity size={15} />
                                {activeUsers} active accounts
                            </span>

                            <span>
                                <Users size={15} />
                                {users.length} total users
                            </span>
                        </div>
                    </div>

                    <div className="user-management-hero-actions">
                        <button
                            type="button"
                            className="user-management-secondary-button"
                            onClick={resetFilters}
                        >
                            <RefreshCw size={17} />
                            Reset
                        </button>

                        <button
                            type="button"
                            className="user-management-primary-button"
                            onClick={openAddModal}
                        >
                            <UserPlus size={18} />
                            Add User
                        </button>
                    </div>
                </div>

                <div className="user-management-kpi-grid">
                    <article className="user-management-kpi-card">
                        <div className="user-management-kpi-icon">
                            <Users size={20} />
                        </div>

                        <div className="user-management-kpi-copy">
                            <span>Total Users</span>
                            <strong>{users.length}</strong>
                            <small>Registered accounts</small>
                        </div>
                    </article>

                    <article className="user-management-kpi-card">
                        <div className="user-management-kpi-icon success">
                            <UserCheck size={20} />
                        </div>

                        <div className="user-management-kpi-copy">
                            <span>Active Users</span>
                            <strong>{activeUsers}</strong>
                            <small>Currently enabled</small>
                        </div>
                    </article>

                    <article className="user-management-kpi-card">
                        <div className="user-management-kpi-icon warning">
                            <UserX size={20} />
                        </div>

                        <div className="user-management-kpi-copy">
                            <span>Inactive</span>
                            <strong>{inactiveUsers}</strong>
                            <small>Disabled accounts</small>
                        </div>
                    </article>

                    <article className="user-management-kpi-card">
                        <div className="user-management-kpi-icon purple">
                            <ShieldCheck size={20} />
                        </div>

                        <div className="user-management-kpi-copy">
                            <span>Administrators</span>
                            <strong>{adminUsers}</strong>
                            <small>Admin-level accounts</small>
                        </div>
                    </article>

                    <article className="user-management-kpi-card">
                        <div className="user-management-kpi-icon blue">
                            <Eye size={20} />
                        </div>

                        <div className="user-management-kpi-copy">
                            <span>Viewers</span>
                            <strong>{viewerUsers}</strong>
                            <small>Read-only accounts</small>
                        </div>
                    </article>
                </div>

                <div className="user-management-workspace">
                    <div className="user-management-toolbar">
                        <div className="user-management-search">
                            <Search size={18} />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) =>
                                    handleSearch(event.target.value)
                                }
                                placeholder="Search name, email, department..."
                            />

                            {searchTerm && (
                                <button
                                    type="button"
                                    className="user-management-clear-search"
                                    onClick={() => handleSearch("")}
                                    aria-label="Clear search"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        <div className="user-management-filter-group">
                            <div className="user-management-select">
                                <Filter size={16} />

                                <select
                                    value={roleFilter}
                                    onChange={(event) =>
                                        handleRoleFilter(
                                            event.target.value
                                        )
                                    }
                                >
                                    {ROLE_OPTIONS.map((option) => (
                                        <option
                                            key={option}
                                            value={option}
                                        >
                                            {option}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown size={15} />
                            </div>

                            <div className="user-management-select">
                                <Activity size={16} />

                                <select
                                    value={statusFilter}
                                    onChange={(event) =>
                                        handleStatusFilter(
                                            event.target.value
                                        )
                                    }
                                >
                                    {STATUS_OPTIONS.map((option) => (
                                        <option
                                            key={option}
                                            value={option}
                                        >
                                            {option}
                                        </option>
                                    ))}
                                </select>

                                <ChevronDown size={15} />
                            </div>
                        </div>
                    </div>

                    <div className="user-management-table-header">
                        <div>
                            <h2>Organization Users</h2>
                            <p>
                                Showing {paginatedUsers.length} of{" "}
                                {filteredUsers.length} matching users
                            </p>
                        </div>

                        <div className="user-management-security-label">
                            <ShieldCheck size={16} />
                            Role-based access
                        </div>
                    </div>

                    {paginatedUsers.length > 0 ? (
                        <div className="user-management-table-wrap">
                            <table className="user-management-table">
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Role</th>
                                        <th>Department</th>
                                        <th>Status</th>
                                        <th>Last Login</th>
                                        <th className="user-management-actions-heading">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {paginatedUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td>
                                                <div className="user-management-user-cell">
                                                    <div className="user-management-avatar">
                                                        {user.initials}
                                                    </div>

                                                    <div className="user-management-user-info">
                                                        <strong>
                                                            {user.name}
                                                        </strong>

                                                        <span>
                                                            {user.email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span
                                                    className={`user-management-role-badge role-${user.role.toLowerCase()}`}
                                                >
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="user-management-department">
                                                    {user.department}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`user-management-status-badge status-${user.status.toLowerCase()}`}
                                                >
                                                    <span />
                                                    {user.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="user-management-login">
                                                    <span>
                                                        {
                                                            user.lastLogin
                                                        }
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="user-management-row-actions">
                                                    <button
                                                        type="button"
                                                        className="user-management-icon-button"
                                                        onClick={() =>
                                                            openDetailsModal(
                                                                user
                                                            )
                                                        }
                                                        title="View details"
                                                    >
                                                        <Eye
                                                            size={17}
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="user-management-icon-button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                user
                                                            )
                                                        }
                                                        title="Edit user"
                                                    >
                                                        <Edit3
                                                            size={17}
                                                        />
                                                    </button>

                                                    <div className="user-management-menu-wrap">
                                                        <button
                                                            type="button"
                                                            className="user-management-icon-button"
                                                            onClick={() =>
                                                                setActiveMenu(
                                                                    activeMenu ===
                                                                        user.id
                                                                        ? null
                                                                        : user.id
                                                                )
                                                            }
                                                            title="More actions"
                                                        >
                                                            <MoreHorizontal
                                                                size={
                                                                    18
                                                                }
                                                            />
                                                        </button>

                                                        {activeMenu ===
                                                            user.id && (
                                                            <div className="user-management-action-menu">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        toggleUserStatus(
                                                                            user
                                                                        )
                                                                    }
                                                                >
                                                                    {user.status ===
                                                                    "Active" ? (
                                                                        <UserX
                                                                            size={
                                                                                16
                                                                            }
                                                                        />
                                                                    ) : (
                                                                        <UserCheck
                                                                            size={
                                                                                16
                                                                            }
                                                                        />
                                                                    )}

                                                                    {user.status ===
                                                                    "Active"
                                                                        ? "Deactivate"
                                                                        : "Activate"}
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openDeleteModal(
                                                                            user
                                                                        )
                                                                    }
                                                                    className="danger"
                                                                >
                                                                    <Trash2
                                                                        size={
                                                                            16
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
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="user-management-empty">
                            <div className="user-management-empty-icon">
                                <Search size={24} />
                            </div>

                            <h3>No users found</h3>

                            <p>
                                Try changing your search or filter
                                criteria.
                            </p>

                            <button
                                type="button"
                                onClick={resetFilters}
                            >
                                Clear filters
                            </button>
                        </div>
                    )}

                    <div className="user-management-footer">
                        <span>
                            Page {safeCurrentPage} of {totalPages}
                        </span>

                        <div className="user-management-pagination">
                            <button
                                type="button"
                                disabled={safeCurrentPage === 1}
                                onClick={() =>
                                    setCurrentPage(
                                        (current) =>
                                            Math.max(
                                                1,
                                                current - 1
                                            )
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
                                    key={page}
                                    type="button"
                                    className={
                                        page === safeCurrentPage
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
                                    safeCurrentPage === totalPages
                                }
                                onClick={() =>
                                    setCurrentPage(
                                        (current) =>
                                            Math.min(
                                                totalPages,
                                                current + 1
                                            )
                                    )
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {modal === "add" && (
                <div
                    className="user-management-modal-overlay"
                    onMouseDown={() => setModal(null)}
                >
                    <div
                        className="user-management-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="user-management-modal-header">
                            <div>
                                <span className="user-management-modal-icon">
                                    <UserPlus size={20} />
                                </span>

                                <div>
                                    <h3>Add New User</h3>
                                    <p>
                                        Create a new TCCI account.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModal(null)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <UserForm
                            form={form}
                            formError={formError}
                            onChange={handleFormChange}
                            onSubmit={handleSaveUser}
                            onCancel={() => setModal(null)}
                            submitLabel="Create User"
                        />
                    </div>
                </div>
            )}

            {modal === "edit" && selectedUser && (
                <div
                    className="user-management-modal-overlay"
                    onMouseDown={() => setModal(null)}
                >
                    <div
                        className="user-management-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="user-management-modal-header">
                            <div>
                                <span className="user-management-modal-icon">
                                    <Edit3 size={20} />
                                </span>

                                <div>
                                    <h3>Edit User</h3>
                                    <p>
                                        Update account and access
                                        information.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModal(null)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <UserForm
                            form={form}
                            formError={formError}
                            onChange={handleFormChange}
                            onSubmit={handleSaveUser}
                            onCancel={() => setModal(null)}
                            submitLabel="Save Changes"
                        />
                    </div>
                </div>
            )}

            {modal === "details" && selectedUser && (
                <div
                    className="user-management-modal-overlay"
                    onMouseDown={() => setModal(null)}
                >
                    <div
                        className="user-management-details-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="user-management-modal-header">
                            <div>
                                <span className="user-management-modal-icon">
                                    <Eye size={20} />
                                </span>

                                <div>
                                    <h3>User Details</h3>
                                    <p>
                                        Complete account information.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModal(null)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="user-management-profile-summary">
                            <div className="user-management-profile-avatar">
                                {selectedUser.initials}
                            </div>

                            <div>
                                <h4>{selectedUser.name}</h4>
                                <p>{selectedUser.email}</p>

                                <span
                                    className={`user-management-status-badge status-${selectedUser.status.toLowerCase()}`}
                                >
                                    <span />
                                    {selectedUser.status}
                                </span>
                            </div>
                        </div>

                        <div className="user-management-details-grid">
                            <DetailItem
                                label="Role"
                                value={selectedUser.role}
                            />

                            <DetailItem
                                label="Department"
                                value={selectedUser.department}
                            />

                            <DetailItem
                                label="Phone"
                                value={selectedUser.phone}
                            />

                            <DetailItem
                                label="Joined"
                                value={selectedUser.joined}
                            />

                            <DetailItem
                                label="Last Login"
                                value={selectedUser.lastLogin}
                            />

                            <DetailItem
                                label="Account ID"
                                value={`TCCI-${String(
                                    selectedUser.id
                                ).padStart(4, "0")}`}
                            />
                        </div>

                        <div className="user-management-detail-security">
                            <ShieldCheck size={18} />

                            <div>
                                <strong>
                                    Access controlled account
                                </strong>

                                <p>
                                    Permissions are determined by the
                                    assigned organizational role.
                                </p>
                            </div>
                        </div>

                        <div className="user-management-modal-footer">
                            <button
                                type="button"
                                className="user-management-secondary-button"
                                onClick={() => setModal(null)}
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="user-management-primary-button"
                                onClick={() =>
                                    openEditModal(selectedUser)
                                }
                            >
                                <Edit3 size={16} />
                                Edit User
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {modal === "delete" && selectedUser && (
                <div
                    className="user-management-modal-overlay"
                    onMouseDown={() => setModal(null)}
                >
                    <div
                        className="user-management-confirm-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="user-management-confirm-icon">
                            <AlertCircle size={25} />
                        </div>

                        <h3>Delete User?</h3>

                        <p>
                            You are about to remove{" "}
                            <strong>{selectedUser.name}</strong> from
                            the user management list. This action
                            cannot be undone.
                        </p>

                        <div className="user-management-confirm-actions">
                            <button
                                type="button"
                                onClick={() => setModal(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="danger"
                                onClick={deleteUser}
                            >
                                <Trash2 size={16} />
                                Delete User
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div
                    className={`user-management-toast ${toast.type}`}
                >
                    {toast.type === "success" ? (
                        <CheckCircle2 size={19} />
                    ) : (
                        <AlertCircle size={19} />
                    )}

                    <span>{toast.message}</span>

                    <button
                        type="button"
                        onClick={() => setToast(null)}
                    >
                        <X size={15} />
                    </button>
                </div>
            )}
        </section>
    );
}

function UserForm({
    form,
    formError,
    onChange,
    onSubmit,
    onCancel,
    submitLabel,
}) {
    return (
        <form
            className="user-management-form"
            onSubmit={onSubmit}
        >
            {formError && (
                <div className="user-management-form-error">
                    <AlertCircle size={17} />
                    {formError}
                </div>
            )}

            <div className="user-management-form-grid">
                <label>
                    <span>Full Name</span>

                    <input
                        type="text"
                        value={form.name}
                        onChange={(event) =>
                            onChange("name", event.target.value)
                        }
                        placeholder="Enter full name"
                    />
                </label>

                <label>
                    <span>Email Address</span>

                    <input
                        type="email"
                        value={form.email}
                        onChange={(event) =>
                            onChange("email", event.target.value)
                        }
                        placeholder="name@tcci.org"
                    />
                </label>

                <label>
                    <span>Role</span>

                    <div className="user-management-form-select">
                        <select
                            value={form.role}
                            onChange={(event) =>
                                onChange(
                                    "role",
                                    event.target.value
                                )
                            }
                        >
                            <option value="CEO">CEO</option>
                            <option value="CFO">CFO</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="VIEWER">VIEWER</option>
                        </select>

                        <ChevronDown size={15} />
                    </div>
                </label>

                <label>
                    <span>Department</span>

                    <div className="user-management-form-select">
                        <select
                            value={form.department}
                            onChange={(event) =>
                                onChange(
                                    "department",
                                    event.target.value
                                )
                            }
                        >
                            <option value="Executive">
                                Executive
                            </option>
                            <option value="Finance">
                                Finance
                            </option>
                            <option value="Administration">
                                Administration
                            </option>
                            <option value="Operations">
                                Operations
                            </option>
                            <option value="Research">
                                Research
                            </option>
                            <option value="Innovation">
                                Innovation
                            </option>
                            <option value="Technology">
                                Technology
                            </option>
                        </select>

                        <ChevronDown size={15} />
                    </div>
                </label>

                <label>
                    <span>Phone Number</span>

                    <input
                        type="text"
                        value={form.phone}
                        onChange={(event) =>
                            onChange(
                                "phone",
                                event.target.value
                            )
                        }
                        placeholder="+92 300 0000000"
                    />
                </label>

                <label>
                    <span>Account Status</span>

                    <div className="user-management-form-select">
                        <select
                            value={form.status}
                            onChange={(event) =>
                                onChange(
                                    "status",
                                    event.target.value
                                )
                            }
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">
                                Inactive
                            </option>
                        </select>

                        <ChevronDown size={15} />
                    </div>
                </label>
            </div>

            <div className="user-management-form-note">
                <ShieldCheck size={17} />

                <span>
                    Role permissions should be reviewed before
                    assigning elevated access.
                </span>
            </div>

            <div className="user-management-modal-footer">
                <button
                    type="button"
                    className="user-management-secondary-button"
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className="user-management-primary-button"
                >
                    <Check size={17} />
                    {submitLabel}
                </button>
            </div>
        </form>
    );
}

function DetailItem({ label, value }) {
    return (
        <div className="user-management-detail-item">
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

export default UserManagement;