import { useMemo, useState } from "react";

import {
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    CheckCircle2,
    ChevronDown,
    CircleDollarSign,
    Edit3,
    Eye,
    Filter,
    MoreHorizontal,
    Plus,
    Search,
    Tags,
    TrendingUp,
    WalletCards,
    X,
} from "lucide-react";

import "./Categories.css";

const initialCategories = [
    {
        id: 1,
        name: "Technology Services",
        type: "Income",
        description: "Technology consulting and implementation revenue.",
        transactions: 38,
        amount: 485000,
        budget: 520000,
        status: "Active",
        color: "cyan",
    },
    {
        id: 2,
        name: "Research & Development",
        type: "Expense",
        description: "Research, development and innovation expenses.",
        transactions: 24,
        amount: 182500,
        budget: 210000,
        status: "Active",
        color: "violet",
    },
    {
        id: 3,
        name: "Software & Licenses",
        type: "Expense",
        description: "Software subscriptions, licenses and platforms.",
        transactions: 31,
        amount: 96500,
        budget: 120000,
        status: "Active",
        color: "blue",
    },
    {
        id: 4,
        name: "Consultancy Revenue",
        type: "Income",
        description: "Professional consultancy and advisory income.",
        transactions: 19,
        amount: 248000,
        budget: 300000,
        status: "Active",
        color: "green",
    },
    {
        id: 5,
        name: "Office Operations",
        type: "Expense",
        description: "Office administration and operational costs.",
        transactions: 27,
        amount: 74200,
        budget: 90000,
        status: "Active",
        color: "orange",
    },
    {
        id: 6,
        name: "Travel & Events",
        type: "Expense",
        description: "Business travel, events and conferences.",
        transactions: 16,
        amount: 58300,
        budget: 75000,
        status: "Active",
        color: "pink",
    },
    {
        id: 7,
        name: "Government Grants",
        type: "Income",
        description: "Government and institutional grant income.",
        transactions: 7,
        amount: 175000,
        budget: 200000,
        status: "Active",
        color: "emerald",
    },
    {
        id: 8,
        name: "Utilities",
        type: "Expense",
        description: "Electricity, internet and utility expenses.",
        transactions: 12,
        amount: 32400,
        budget: 40000,
        status: "Inactive",
        color: "amber",
    },
    {
        id: 9,
        name: "Equipment",
        type: "Expense",
        description: "Hardware, equipment and infrastructure purchases.",
        transactions: 14,
        amount: 112000,
        budget: 150000,
        status: "Active",
        color: "indigo",
    },
    {
        id: 10,
        name: "Training & Development",
        type: "Expense",
        description: "Employee training and professional development.",
        transactions: 8,
        amount: 28600,
        budget: 50000,
        status: "Active",
        color: "teal",
    },
];

const emptyForm = {
    name: "",
    type: "Expense",
    description: "",
    budget: "",
    status: "Active",
    color: "cyan",
};

const currencyFormatter = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
});

function formatCurrency(value) {
    return currencyFormatter.format(value);
}

function formatCompactCurrency(value) {
    if (value >= 1000000) {
        return `PKR ${(value / 1000000).toFixed(1)}M`;
    }

    if (value >= 1000) {
        return `PKR ${(value / 1000).toFixed(1)}K`;
    }

    return formatCurrency(value);
}

function Categories() {
    const [categories, setCategories] = useState(initialCategories);

    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [viewingCategory, setViewingCategory] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [form, setForm] = useState(emptyForm);

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const normalizedSearch = searchTerm.trim().toLowerCase();

            const matchesSearch =
                !normalizedSearch ||
                category.name.toLowerCase().includes(normalizedSearch) ||
                category.description
                    .toLowerCase()
                    .includes(normalizedSearch);

            const matchesType =
                typeFilter === "All" || category.type === typeFilter;

            const matchesStatus =
                statusFilter === "All" ||
                category.status === statusFilter;

            return matchesSearch && matchesType && matchesStatus;
        });
    }, [categories, searchTerm, typeFilter, statusFilter]);

    const summary = useMemo(() => {
        const activeCategories = categories.filter(
            (category) => category.status === "Active"
        );

        const incomeCategories = categories.filter(
            (category) => category.type === "Income"
        );

        const expenseCategories = categories.filter(
            (category) => category.type === "Expense"
        );

        const incomeTotal = incomeCategories.reduce(
            (sum, category) => sum + category.amount,
            0
        );

        const expenseTotal = expenseCategories.reduce(
            (sum, category) => sum + category.amount,
            0
        );

        const totalBudget = categories.reduce(
            (sum, category) => sum + category.budget,
            0
        );

        const totalTransactions = categories.reduce(
            (sum, category) => sum + category.transactions,
            0
        );

        return {
            total: categories.length,
            active: activeCategories.length,
            income: incomeTotal,
            expenses: expenseTotal,
            budget: totalBudget,
            transactions: totalTransactions,
        };
    }, [categories]);

    const openCreateModal = () => {
        setEditingCategory(null);
        setForm(emptyForm);
        setShowCreateModal(true);
    };

    const openEditModal = (category) => {
        setEditingCategory(category);

        setForm({
            name: category.name,
            type: category.type,
            description: category.description,
            budget: String(category.budget),
            status: category.status,
            color: category.color,
        });

        setShowCreateModal(true);
    };

    const closeFormModal = () => {
        setShowCreateModal(false);
        setEditingCategory(null);
        setForm(emptyForm);
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const trimmedName = form.name.trim();

        if (!trimmedName) {
            return;
        }

        const numericBudget = Number(form.budget) || 0;

        if (editingCategory) {
            setCategories((current) =>
                current.map((category) =>
                    category.id === editingCategory.id
                        ? {
                              ...category,
                              name: trimmedName,
                              type: form.type,
                              description:
                                  form.description.trim() ||
                                  "No category description provided.",
                              budget: numericBudget,
                              status: form.status,
                              color: form.color,
                          }
                        : category
                )
            );
        } else {
            const newCategory = {
                id: Date.now(),
                name: trimmedName,
                type: form.type,
                description:
                    form.description.trim() ||
                    "No category description provided.",
                transactions: 0,
                amount: 0,
                budget: numericBudget,
                status: form.status,
                color: form.color,
            };

            setCategories((current) => [newCategory, ...current]);
        }

        closeFormModal();
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setCategories((current) =>
            current.filter(
                (category) => category.id !== deleteTarget.id
            )
        );

        setDeleteTarget(null);
    };

    const getBudgetPercentage = (category) => {
        if (!category.budget) {
            return 0;
        }

        return Math.min(
            100,
            Math.round((category.amount / category.budget) * 100)
        );
    };

    return (
        <section className="category-page">
            <div className="category-page-glow category-page-glow-one" />
            <div className="category-page-glow category-page-glow-two" />

            <div className="category-container">
                {/* Header */}
                <header className="category-header">
                    <div className="category-header-left">
                        <div className="category-title-icon">
                            <Tags size={22} strokeWidth={2} />
                        </div>

                        <div>
                            <div className="category-eyebrow">
                                FINANCIAL STRUCTURE
                            </div>

                            <h1>Categories</h1>

                            <p>
                                Organize income and expenses into a clear
                                financial classification system.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="category-primary-button"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        <span>Add Category</span>
                    </button>
                </header>

                {/* KPI Cards */}
                <div className="category-kpi-grid">
                    <div className="category-kpi-card">
                        <div className="category-kpi-top">
                            <span className="category-kpi-label">
                                Total Categories
                            </span>

                            <span className="category-kpi-icon">
                                <Tags size={18} />
                            </span>
                        </div>

                        <div className="category-kpi-value">
                            {summary.total}
                        </div>

                        <div className="category-kpi-meta">
                            <CheckCircle2 size={14} />
                            <span>
                                {summary.active} active categories
                            </span>
                        </div>
                    </div>

                    <div className="category-kpi-card category-kpi-income">
                        <div className="category-kpi-top">
                            <span className="category-kpi-label">
                                Income Categories
                            </span>

                            <span className="category-kpi-icon">
                                <ArrowUpRight size={18} />
                            </span>
                        </div>

                        <div className="category-kpi-value">
                            {categories.filter(
                                (item) => item.type === "Income"
                            ).length}
                        </div>

                        <div className="category-kpi-meta">
                            <TrendingUp size={14} />
                            <span>
                                {formatCompactCurrency(summary.income)} tracked
                            </span>
                        </div>
                    </div>

                    <div className="category-kpi-card category-kpi-expense">
                        <div className="category-kpi-top">
                            <span className="category-kpi-label">
                                Expense Categories
                            </span>

                            <span className="category-kpi-icon">
                                <ArrowDownRight size={18} />
                            </span>
                        </div>

                        <div className="category-kpi-value">
                            {categories.filter(
                                (item) => item.type === "Expense"
                            ).length}
                        </div>

                        <div className="category-kpi-meta">
                            <WalletCards size={14} />
                            <span>
                                {formatCompactCurrency(summary.expenses)} tracked
                            </span>
                        </div>
                    </div>

                    <div className="category-kpi-card">
                        <div className="category-kpi-top">
                            <span className="category-kpi-label">
                                Total Transactions
                            </span>

                            <span className="category-kpi-icon">
                                <BarChart3 size={18} />
                            </span>
                        </div>

                        <div className="category-kpi-value">
                            {summary.transactions}
                        </div>

                        <div className="category-kpi-meta">
                            <CircleDollarSign size={14} />
                            <span>
                                Across all categories
                            </span>
                        </div>
                    </div>
                </div>

                {/* Overview Cards */}
                <div className="category-overview-grid">
                    <div className="category-overview-card">
                        <div className="category-overview-icon income">
                            <ArrowUpRight size={20} />
                        </div>

                        <div className="category-overview-content">
                            <span>Income Allocation</span>
                            <strong>
                                {formatCompactCurrency(summary.income)}
                            </strong>
                            <small>
                                Revenue classification across active income
                                categories.
                            </small>
                        </div>
                    </div>

                    <div className="category-overview-card">
                        <div className="category-overview-icon expense">
                            <ArrowDownRight size={20} />
                        </div>

                        <div className="category-overview-content">
                            <span>Expense Allocation</span>
                            <strong>
                                {formatCompactCurrency(summary.expenses)}
                            </strong>
                            <small>
                                Spending classification across expense
                                categories.
                            </small>
                        </div>
                    </div>

                    <div className="category-overview-card">
                        <div className="category-overview-icon budget">
                            <WalletCards size={20} />
                        </div>

                        <div className="category-overview-content">
                            <span>Category Budget Pool</span>
                            <strong>
                                {formatCompactCurrency(summary.budget)}
                            </strong>
                            <small>
                                Combined planning budget assigned to categories.
                            </small>
                        </div>
                    </div>
                </div>

                {/* Main Card */}
                <div className="category-main-card">
                    <div className="category-toolbar">
                        <div className="category-toolbar-heading">
                            <div>
                                <span className="category-section-label">
                                    CATEGORY DIRECTORY
                                </span>

                                <h2>Financial Categories</h2>
                            </div>

                            <span className="category-result-count">
                                {filteredCategories.length} results
                            </span>
                        </div>

                        <div className="category-filter-row">
                            <div className="category-search">
                                <Search size={17} />

                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                    placeholder="Search categories..."
                                />

                                {searchTerm && (
                                    <button
                                        type="button"
                                        className="category-search-clear"
                                        onClick={() => setSearchTerm("")}
                                        aria-label="Clear search"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            <div className="category-select-wrap">
                                <Filter size={15} />

                                <select
                                    value={typeFilter}
                                    onChange={(event) =>
                                        setTypeFilter(event.target.value)
                                    }
                                >
                                    <option value="All">All Types</option>
                                    <option value="Income">Income</option>
                                    <option value="Expense">Expense</option>
                                </select>

                                <ChevronDown size={14} />
                            </div>

                            <div className="category-select-wrap">
                                <select
                                    value={statusFilter}
                                    onChange={(event) =>
                                        setStatusFilter(event.target.value)
                                    }
                                >
                                    <option value="All">
                                        All Status
                                    </option>
                                    <option value="Active">
                                        Active
                                    </option>
                                    <option value="Inactive">
                                        Inactive
                                    </option>
                                </select>

                                <ChevronDown size={14} />
                            </div>
                        </div>
                    </div>

                    <div className="category-table-wrapper">
                        <table className="category-table">
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Type</th>
                                    <th>Transactions</th>
                                    <th>Amount</th>
                                    <th>Budget Usage</th>
                                    <th>Status</th>
                                    <th className="category-action-column">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.length > 0 ? (
                                    filteredCategories.map((category) => {
                                        const budgetPercentage =
                                            getBudgetPercentage(category);

                                        return (
                                            <tr key={category.id}>
                                                <td>
                                                    <div className="category-name-cell">
                                                        <div
                                                            className={`category-color-dot category-color-${category.color}`}
                                                        />

                                                        <div>
                                                            <strong>
                                                                {category.name}
                                                            </strong>

                                                            <span>
                                                                {
                                                                    category.description
                                                                }
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`category-type-badge ${
                                                            category.type ===
                                                            "Income"
                                                                ? "income"
                                                                : "expense"
                                                        }`}
                                                    >
                                                        {category.type ===
                                                        "Income" ? (
                                                            <ArrowUpRight
                                                                size={13}
                                                            />
                                                        ) : (
                                                            <ArrowDownRight
                                                                size={13}
                                                            />
                                                        )}

                                                        {category.type}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="category-number">
                                                        {
                                                            category.transactions
                                                        }
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="category-amount-cell">
                                                        <strong>
                                                            {formatCurrency(
                                                                category.amount
                                                            )}
                                                        </strong>

                                                        <span>
                                                            Current usage
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="category-budget-cell">
                                                        <div className="category-budget-top">
                                                            <span>
                                                                {
                                                                    budgetPercentage
                                                                }
                                                                %
                                                            </span>

                                                            <small>
                                                                {formatCompactCurrency(
                                                                    category.budget
                                                                )}
                                                            </small>
                                                        </div>

                                                        <div className="category-progress">
                                                            <span
                                                                style={{
                                                                    width: `${budgetPercentage}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`category-status-badge ${
                                                            category.status ===
                                                            "Active"
                                                                ? "active"
                                                                : "inactive"
                                                        }`}
                                                    >
                                                        <span />
                                                        {category.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="category-actions">
                                                        <button
                                                            type="button"
                                                            title="View category"
                                                            onClick={() =>
                                                                setViewingCategory(
                                                                    category
                                                                )
                                                            }
                                                        >
                                                            <Eye size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Edit category"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    category
                                                                )
                                                            }
                                                        >
                                                            <Edit3 size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="More actions"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    category
                                                                )
                                                            }
                                                        >
                                                            <MoreHorizontal
                                                                size={16}
                                                            />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="category-empty-cell"
                                        >
                                            <div className="category-empty-state">
                                                <div className="category-empty-icon">
                                                    <Search size={22} />
                                                </div>

                                                <h3>
                                                    No categories found
                                                </h3>

                                                <p>
                                                    Try changing your search
                                                    or filter criteria.
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchTerm("");
                                                        setTypeFilter("All");
                                                        setStatusFilter("All");
                                                    }}
                                                >
                                                    Clear Filters
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Bottom Insight */}
                <div className="category-insight-card">
                    <div className="category-insight-icon">
                        <TrendingUp size={21} />
                    </div>

                    <div>
                        <span>Category Health</span>

                        <h3>
                            Your financial structure is currently
                            distributed across {summary.total} categories.
                        </h3>

                        <p>
                            Keep category naming consistent and periodically
                            review inactive categories to maintain clean
                            financial reporting.
                        </p>
                    </div>
                </div>
            </div>

            {/* Create / Edit Modal */}
            {showCreateModal && (
                <div
                    className="category-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeFormModal();
                        }
                    }}
                >
                    <div className="category-modal">
                        <div className="category-modal-header">
                            <div>
                                <span className="category-section-label">
                                    {editingCategory
                                        ? "CATEGORY MANAGEMENT"
                                        : "NEW CATEGORY"}
                                </span>

                                <h2>
                                    {editingCategory
                                        ? "Edit Category"
                                        : "Create Category"}
                                </h2>

                                <p>
                                    Configure the financial classification
                                    details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeFormModal}
                                className="category-modal-close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            className="category-form"
                            onSubmit={handleSubmit}
                        >
                            <div className="category-form-grid">
                                <label className="category-field">
                                    <span>Category Name</span>

                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleFormChange}
                                        placeholder="e.g. Marketing"
                                        required
                                    />
                                </label>

                                <label className="category-field">
                                    <span>Category Type</span>

                                    <div className="category-field-select">
                                        <select
                                            name="type"
                                            value={form.type}
                                            onChange={handleFormChange}
                                        >
                                            <option value="Income">
                                                Income
                                            </option>

                                            <option value="Expense">
                                                Expense
                                            </option>
                                        </select>

                                        <ChevronDown size={15} />
                                    </div>
                                </label>

                                <label className="category-field category-field-full">
                                    <span>Description</span>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleFormChange}
                                        placeholder="Describe what this category is used for..."
                                        rows="4"
                                    />
                                </label>

                                <label className="category-field">
                                    <span>Budget Allocation</span>

                                    <input
                                        name="budget"
                                        type="number"
                                        min="0"
                                        value={form.budget}
                                        onChange={handleFormChange}
                                        placeholder="0"
                                    />
                                </label>

                                <label className="category-field">
                                    <span>Status</span>

                                    <div className="category-field-select">
                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleFormChange}
                                        >
                                            <option value="Active">
                                                Active
                                            </option>

                                            <option value="Inactive">
                                                Inactive
                                            </option>
                                        </select>

                                        <ChevronDown size={15} />
                                    </div>
                                </label>

                                <label className="category-field category-field-full">
                                    <span>Accent Color</span>

                                    <div className="category-color-options">
                                        {[
                                            "cyan",
                                            "violet",
                                            "blue",
                                            "green",
                                            "orange",
                                            "pink",
                                            "emerald",
                                            "amber",
                                            "indigo",
                                            "teal",
                                        ].map((color) => (
                                            <button
                                                key={color}
                                                type="button"
                                                className={`category-color-option category-color-${color} ${
                                                    form.color === color
                                                        ? "selected"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    setForm((current) => ({
                                                        ...current,
                                                        color,
                                                    }))
                                                }
                                                aria-label={`${color} color`}
                                            />
                                        ))}
                                    </div>
                                </label>
                            </div>

                            <div className="category-modal-footer">
                                <button
                                    type="button"
                                    className="category-secondary-button"
                                    onClick={closeFormModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="category-primary-button"
                                >
                                    <CheckCircle2 size={17} />

                                    {editingCategory
                                        ? "Save Changes"
                                        : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Details Modal */}
            {viewingCategory && (
                <div
                    className="category-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setViewingCategory(null);
                        }
                    }}
                >
                    <div className="category-modal category-details-modal">
                        <div className="category-modal-header">
                            <div className="category-details-heading">
                                <div
                                    className={`category-details-icon category-color-${viewingCategory.color}`}
                                >
                                    <Tags size={21} />
                                </div>

                                <div>
                                    <span className="category-section-label">
                                        CATEGORY DETAILS
                                    </span>

                                    <h2>{viewingCategory.name}</h2>

                                    <p>
                                        {viewingCategory.description}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setViewingCategory(null)
                                }
                                className="category-modal-close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="category-details-grid">
                            <div className="category-detail-box">
                                <span>Type</span>
                                <strong>{viewingCategory.type}</strong>
                            </div>

                            <div className="category-detail-box">
                                <span>Status</span>
                                <strong>
                                    {viewingCategory.status}
                                </strong>
                            </div>

                            <div className="category-detail-box">
                                <span>Transactions</span>
                                <strong>
                                    {viewingCategory.transactions}
                                </strong>
                            </div>

                            <div className="category-detail-box">
                                <span>Current Amount</span>
                                <strong>
                                    {formatCurrency(
                                        viewingCategory.amount
                                    )}
                                </strong>
                            </div>

                            <div className="category-detail-box">
                                <span>Budget</span>
                                <strong>
                                    {formatCurrency(
                                        viewingCategory.budget
                                    )}
                                </strong>
                            </div>

                            <div className="category-detail-box">
                                <span>Budget Usage</span>
                                <strong>
                                    {getBudgetPercentage(
                                        viewingCategory
                                    )}
                                    %
                                </strong>
                            </div>
                        </div>

                        <div className="category-detail-budget">
                            <div className="category-detail-budget-top">
                                <span>Budget Utilization</span>

                                <strong>
                                    {formatCurrency(
                                        viewingCategory.amount
                                    )}{" "}
                                    /{" "}
                                    {formatCurrency(
                                        viewingCategory.budget
                                    )}
                                </strong>
                            </div>

                            <div className="category-progress large">
                                <span
                                    style={{
                                        width: `${getBudgetPercentage(
                                            viewingCategory
                                        )}%`,
                                    }}
                                />
                            </div>
                        </div>

                        <div className="category-modal-footer">
                            <button
                                type="button"
                                className="category-secondary-button"
                                onClick={() =>
                                    setViewingCategory(null)
                                }
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="category-primary-button"
                                onClick={() => {
                                    setViewingCategory(null);
                                    openEditModal(viewingCategory);
                                }}
                            >
                                <Edit3 size={17} />
                                Edit Category
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {deleteTarget && (
                <div
                    className="category-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setDeleteTarget(null);
                        }
                    }}
                >
                    <div className="category-modal category-delete-modal">
                        <div className="category-delete-icon">
                            <X size={22} />
                        </div>

                        <h2>Remove Category?</h2>

                        <p>
                            You are about to remove{" "}
                            <strong>{deleteTarget.name}</strong>.
                            This action is only affecting the current
                            local demo data.
                        </p>

                        <div className="category-modal-footer">
                            <button
                                type="button"
                                className="category-secondary-button"
                                onClick={() => setDeleteTarget(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="category-danger-button"
                                onClick={confirmDelete}
                            >
                                Remove Category
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default Categories;