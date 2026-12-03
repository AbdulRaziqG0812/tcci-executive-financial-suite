import { useMemo, useState } from "react";

import {
    ArrowDownRight,
    ArrowUpRight,
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Download,
    Eye,
    FileText,
    Filter,
    MoreHorizontal,
    Pencil,
    Plus,
    Receipt,
    RefreshCw,
    Search,
    Trash2,
    X,
} from "lucide-react";

import {
    formatCurrency,
    formatDate,
    initialTransactions,
    paymentMethods,
    transactionCategories,
    transactionDepartments,
    transactionProjects,
    transactionStatuses,
} from "../../data/transactionsData";

import "./Transactions.css";

const EMPTY_FORM = {
    type: "income",
    date: new Date().toISOString().slice(0, 10),
    description: "",
    category: "Technology Services",
    project: "Digital Transformation",
    department: "Technology",
    amount: "",
    tax: "",
    status: "Completed",
    paymentMethod: "Bank Transfer",
    reference: "",
    notes: "",
};

function Transactions() {
    const [transactions, setTransactions] =
        useState(initialTransactions);

    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] =
        useState("All Categories");
    const [projectFilter, setProjectFilter] =
        useState("All Projects");
    const [departmentFilter, setDepartmentFilter] =
        useState("All Departments");
    const [statusFilter, setStatusFilter] =
        useState("All Statuses");
    const [dateFilter, setDateFilter] = useState("");

    const [showFilters, setShowFilters] = useState(false);
    const [showTransactionModal, setShowTransactionModal] =
        useState(false);

    const [selectedTransaction, setSelectedTransaction] =
        useState(null);

    const [editingTransaction, setEditingTransaction] =
        useState(null);

    const [menuTransactionId, setMenuTransactionId] =
        useState(null);

    const [formData, setFormData] = useState(EMPTY_FORM);

    const [currentPage, setCurrentPage] = useState(1);

    const [pageSize] = useState(8);

    const filteredTransactions = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return transactions.filter((transaction) => {
            const matchesSearch =
                !search ||
                transaction.id.toLowerCase().includes(search) ||
                transaction.description
                    .toLowerCase()
                    .includes(search) ||
                transaction.category
                    .toLowerCase()
                    .includes(search) ||
                transaction.project
                    .toLowerCase()
                    .includes(search) ||
                transaction.reference
                    .toLowerCase()
                    .includes(search);

            const matchesType =
                typeFilter === "all" ||
                transaction.type === typeFilter;

            const matchesCategory =
                categoryFilter === "All Categories" ||
                transaction.category === categoryFilter;

            const matchesProject =
                projectFilter === "All Projects" ||
                transaction.project === projectFilter;

            const matchesDepartment =
                departmentFilter === "All Departments" ||
                transaction.department === departmentFilter;

            const matchesStatus =
                statusFilter === "All Statuses" ||
                transaction.status === statusFilter;

            const matchesDate =
                !dateFilter ||
                transaction.date === dateFilter;

            return (
                matchesSearch &&
                matchesType &&
                matchesCategory &&
                matchesProject &&
                matchesDepartment &&
                matchesStatus &&
                matchesDate
            );
        });
    }, [
        transactions,
        searchTerm,
        typeFilter,
        categoryFilter,
        projectFilter,
        departmentFilter,
        statusFilter,
        dateFilter,
    ]);

    const summary = useMemo(() => {
        const income = filteredTransactions
            .filter((item) => item.type === "income")
            .reduce((total, item) => total + Number(item.amount), 0);

        const expenses = filteredTransactions
            .filter((item) => item.type === "expense")
            .reduce((total, item) => total + Number(item.amount), 0);

        const pending = filteredTransactions.filter(
            (item) =>
                item.status === "Pending" ||
                item.status === "Unreconciled"
        ).length;

        return {
            income,
            expenses,
            net: income - expenses,
            pending,
        };
    }, [filteredTransactions]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / pageSize)
    );

    const paginatedTransactions = filteredTransactions.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const activeFilterCount = [
        typeFilter !== "all",
        categoryFilter !== "All Categories",
        projectFilter !== "All Projects",
        departmentFilter !== "All Departments",
        statusFilter !== "All Statuses",
        Boolean(dateFilter),
    ].filter(Boolean).length;

    const resetFilters = () => {
        setSearchTerm("");
        setTypeFilter("all");
        setCategoryFilter("All Categories");
        setProjectFilter("All Projects");
        setDepartmentFilter("All Departments");
        setStatusFilter("All Statuses");
        setDateFilter("");
        setCurrentPage(1);
    };

    const openCreateModal = () => {
        setEditingTransaction(null);
        setFormData({
            ...EMPTY_FORM,
            date: new Date().toISOString().slice(0, 10),
        });
        setShowTransactionModal(true);
    };

    const openEditModal = (transaction) => {
        setEditingTransaction(transaction);

        setFormData({
            type: transaction.type,
            date: transaction.date,
            description: transaction.description,
            category: transaction.category,
            project: transaction.project,
            department: transaction.department,
            amount: transaction.amount,
            tax: transaction.tax,
            status: transaction.status,
            paymentMethod: transaction.paymentMethod,
            reference: transaction.reference,
            notes: transaction.notes || "",
        });

        setMenuTransactionId(null);
        setShowTransactionModal(true);
    };

    const closeModal = () => {
        setShowTransactionModal(false);
        setEditingTransaction(null);
        setFormData(EMPTY_FORM);
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            !formData.description.trim() ||
            !formData.amount ||
            Number(formData.amount) <= 0
        ) {
            return;
        }

        if (editingTransaction) {
            setTransactions((current) =>
                current.map((transaction) =>
                    transaction.id === editingTransaction.id
                        ? {
                              ...transaction,
                              ...formData,
                              amount: Number(formData.amount),
                              tax: Number(formData.tax) || 0,
                          }
                        : transaction
                )
            );
        } else {
            const newTransaction = {
                ...formData,
                id: `TXN-2026-${String(
                    transactions.length + 125
                ).padStart(5, "0")}`,
                amount: Number(formData.amount),
                tax: Number(formData.tax) || 0,
            };

            setTransactions((current) => [
                newTransaction,
                ...current,
            ]);
        }

        closeModal();
        setCurrentPage(1);
    };

    const handleDelete = (transactionId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) return;

        setTransactions((current) =>
            current.filter(
                (transaction) => transaction.id !== transactionId
            )
        );

        setMenuTransactionId(null);
        setSelectedTransaction(null);
    };

    const exportCsv = () => {
        const headers = [
            "Transaction ID",
            "Date",
            "Type",
            "Description",
            "Category",
            "Project",
            "Department",
            "Amount",
            "Tax",
            "Status",
            "Payment Method",
            "Reference",
        ];

        const rows = filteredTransactions.map((transaction) => [
            transaction.id,
            transaction.date,
            transaction.type,
            transaction.description,
            transaction.category,
            transaction.project,
            transaction.department,
            transaction.amount,
            transaction.tax,
            transaction.status,
            transaction.paymentMethod,
            transaction.reference,
        ]);

        const csv = [
            headers,
            ...rows,
        ]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value ?? "").replaceAll(
                            '"',
                            '""'
                        )}"`
                    )
                    .join(",")
            )
            .join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `tcci-transactions-${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    const changePage = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    return (
        <section className="transactions-page">
            <div className="transactions-shell">
                {/* PAGE HERO */}
                <div className="transactions-hero">
                    <div className="transactions-hero-copy">
                        <div className="transactions-eyebrow">
                            <span className="eyebrow-dot" />
                            Financial Operations
                        </div>

                        <h1>Transactions</h1>

                        <p>
                            Manage, review and reconcile the
                            organization's financial activity from
                            one executive workspace.
                        </p>
                    </div>

                    <div className="transactions-hero-actions">
                        <button
                            type="button"
                            className="transaction-secondary-btn"
                            onClick={exportCsv}
                        >
                            <Download size={17} />
                            Export CSV
                        </button>

                        <button
                            type="button"
                            className="transaction-primary-btn"
                            onClick={openCreateModal}
                        >
                            <Plus size={18} />
                            Add Transaction
                        </button>
                    </div>
                </div>

                {/* SUMMARY */}
                <div className="transaction-summary-grid">
                    <SummaryCard
                        label="Total Income"
                        value={formatCurrency(summary.income)}
                        helper="Filtered revenue"
                        icon={ArrowUpRight}
                        type="income"
                    />

                    <SummaryCard
                        label="Total Expenses"
                        value={formatCurrency(summary.expenses)}
                        helper="Filtered expenses"
                        icon={ArrowDownRight}
                        type="expense"
                    />

                    <SummaryCard
                        label="Net Movement"
                        value={formatCurrency(summary.net)}
                        helper={
                            summary.net >= 0
                                ? "Positive movement"
                                : "Negative movement"
                        }
                        icon={CircleDollarSign}
                        type={
                            summary.net >= 0
                                ? "income"
                                : "expense"
                        }
                    />

                    <SummaryCard
                        label="Pending Review"
                        value={summary.pending}
                        helper="Pending or unreconciled"
                        icon={Receipt}
                        type="neutral"
                    />
                </div>

                {/* CONTROL BAR */}
                <div className="transactions-toolbar">
                    <div className="transaction-search">
                        <Search size={18} />

                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) => {
                                setSearchTerm(event.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Search transactions, references..."
                        />
                    </div>

                    <div className="transaction-toolbar-actions">
                        <button
                            type="button"
                            className={`filter-toggle ${
                                showFilters ? "active" : ""
                            }`}
                            onClick={() =>
                                setShowFilters((current) => !current)
                            }
                        >
                            <Filter size={17} />
                            Filters

                            {activeFilterCount > 0 && (
                                <span className="filter-count">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>

                        {activeFilterCount > 0 && (
                            <button
                                type="button"
                                className="clear-filter-btn"
                                onClick={resetFilters}
                            >
                                <RefreshCw size={16} />
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* FILTER PANEL */}
                {showFilters && (
                    <div className="transaction-filter-panel">
                        <div className="filter-heading">
                            <div>
                                <span>Transaction filters</span>
                                <small>
                                    Refine the financial activity
                                    shown below.
                                </small>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowFilters(false)
                                }
                                aria-label="Close filters"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="filter-grid">
                            <FilterField label="Transaction Type">
                                <select
                                    value={typeFilter}
                                    onChange={(event) => {
                                        setTypeFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="all">
                                        All Types
                                    </option>
                                    <option value="income">
                                        Income
                                    </option>
                                    <option value="expense">
                                        Expense
                                    </option>
                                </select>
                            </FilterField>

                            <FilterField label="Category">
                                <select
                                    value={categoryFilter}
                                    onChange={(event) => {
                                        setCategoryFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(1);
                                    }}
                                >
                                    {transactionCategories.map(
                                        (category) => (
                                            <option
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Project">
                                <select
                                    value={projectFilter}
                                    onChange={(event) => {
                                        setProjectFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(1);
                                    }}
                                >
                                    {transactionProjects.map(
                                        (project) => (
                                            <option
                                                key={project}
                                                value={project}
                                            >
                                                {project}
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Department">
                                <select
                                    value={departmentFilter}
                                    onChange={(event) => {
                                        setDepartmentFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(1);
                                    }}
                                >
                                    {transactionDepartments.map(
                                        (department) => (
                                            <option
                                                key={department}
                                                value={department}
                                            >
                                                {department}
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Status">
                                <select
                                    value={statusFilter}
                                    onChange={(event) => {
                                        setStatusFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(1);
                                    }}
                                >
                                    {transactionStatuses.map(
                                        (status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {status}
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Exact Date">
                                <div className="date-input-wrap">
                                    <CalendarDays size={16} />
                                    <input
                                        type="date"
                                        value={dateFilter}
                                        onChange={(event) => {
                                            setDateFilter(
                                                event.target.value
                                            );
                                            setCurrentPage(1);
                                        }}
                                    />
                                </div>
                            </FilterField>
                        </div>
                    </div>
                )}

                {/* TABLE CARD */}
                <div className="transactions-table-card">
                    <div className="table-card-header">
                        <div>
                            <span className="table-title">
                                Financial Transactions
                            </span>

                            <span className="table-subtitle">
                                {filteredTransactions.length}{" "}
                                transaction
                                {filteredTransactions.length !==
                                1
                                    ? "s"
                                    : ""}{" "}
                                matching current filters
                            </span>
                        </div>

                        <div className="table-header-badge">
                            <span />
                            Live workspace
                        </div>
                    </div>

                    {paginatedTransactions.length > 0 ? (
                        <div className="transaction-table-wrapper">
                            <table className="transactions-table">
                                <thead>
                                    <tr>
                                        <th>Transaction</th>
                                        <th>Date</th>
                                        <th>Type</th>
                                        <th>Category</th>
                                        <th>Project</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th />
                                    </tr>
                                </thead>

                                <tbody>
                                    {paginatedTransactions.map(
                                        (transaction) => (
                                            <tr
                                                key={
                                                    transaction.id
                                                }
                                            >
                                                <td>
                                                    <div className="transaction-main-cell">
                                                        <div
                                                            className={`transaction-type-icon ${transaction.type}`}
                                                        >
                                                            {transaction.type ===
                                                            "income" ? (
                                                                <ArrowUpRight
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            ) : (
                                                                <ArrowDownRight
                                                                    size={
                                                                        16
                                                                    }
                                                                />
                                                            )}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                {
                                                                    transaction.description
                                                                }
                                                            </strong>

                                                            <span>
                                                                {
                                                                    transaction.id
                                                                }{" "}
                                                                ·{" "}
                                                                {
                                                                    transaction.reference
                                                                }
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className="date-cell">
                                                        {
                                                            formatDate(
                                                                transaction.date
                                                            )
                                                        }
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`type-pill ${transaction.type}`}
                                                    >
                                                        {transaction.type ===
                                                        "income"
                                                            ? "Income"
                                                            : "Expense"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="muted-cell">
                                                        {
                                                            transaction.category
                                                        }
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="project-cell">
                                                        {
                                                            transaction.project
                                                        }
                                                    </span>
                                                </td>

                                                <td>
                                                    <div
                                                        className={`amount-cell ${transaction.type}`}
                                                    >
                                                        {transaction.type ===
                                                        "income"
                                                            ? "+"
                                                            : "-"}
                                                        {formatCurrency(
                                                            transaction.amount
                                                        )}
                                                    </div>
                                                </td>

                                                <td>
                                                    <StatusBadge
                                                        status={
                                                            transaction.status
                                                        }
                                                    />
                                                </td>

                                                <td>
                                                    <div className="row-actions">
                                                        <button
                                                            type="button"
                                                            className="icon-action"
                                                            onClick={() =>
                                                                setSelectedTransaction(
                                                                    transaction
                                                                )
                                                            }
                                                            title="View transaction"
                                                        >
                                                            <Eye
                                                                size={
                                                                    16
                                                                }
                                                            />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="icon-action"
                                                            onClick={() =>
                                                                setMenuTransactionId(
                                                                    menuTransactionId ===
                                                                        transaction.id
                                                                        ? null
                                                                        : transaction.id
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

                                                        {menuTransactionId ===
                                                            transaction.id && (
                                                            <div className="row-action-menu">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openEditModal(
                                                                            transaction
                                                                        )
                                                                    }
                                                                >
                                                                    <Pencil
                                                                        size={
                                                                            15
                                                                        }
                                                                    />
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="danger"
                                                                    onClick={() =>
                                                                        handleDelete(
                                                                            transaction.id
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
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="transaction-empty-state">
                            <div className="empty-icon">
                                <Receipt size={27} />
                            </div>

                            <h3>No transactions found</h3>

                            <p>
                                No financial transactions match the
                                current search and filter criteria.
                            </p>

                            <button
                                type="button"
                                onClick={resetFilters}
                            >
                                <RefreshCw size={16} />
                                Clear filters
                            </button>
                        </div>
                    )}

                    {/* PAGINATION */}
                    {filteredTransactions.length > 0 && (
                        <div className="transaction-pagination">
                            <span>
                                Showing{" "}
                                <strong>
                                    {Math.min(
                                        (currentPage - 1) *
                                            pageSize +
                                            1,
                                        filteredTransactions.length
                                    )}
                                </strong>{" "}
                                to{" "}
                                <strong>
                                    {Math.min(
                                        currentPage * pageSize,
                                        filteredTransactions.length
                                    )}
                                </strong>{" "}
                                of{" "}
                                <strong>
                                    {filteredTransactions.length}
                                </strong>
                            </span>

                            <div className="pagination-controls">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        changePage(
                                            currentPage - 1
                                        )
                                    }
                                >
                                    <ChevronLeft size={16} />
                                </button>

                                {Array.from(
                                    {
                                        length: totalPages,
                                    },
                                    (_, index) => index + 1
                                ).map((page) => (
                                    <button
                                        type="button"
                                        key={page}
                                        className={
                                            currentPage === page
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            changePage(page)
                                        }
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    disabled={
                                        currentPage === totalPages
                                    }
                                    onClick={() =>
                                        changePage(
                                            currentPage + 1
                                        )
                                    }
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ADD / EDIT MODAL */}
            {showTransactionModal && (
                <div
                    className="transaction-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeModal();
                        }
                    }}
                >
                    <div className="transaction-modal">
                        <div className="modal-header">
                            <div>
                                <span className="modal-kicker">
                                    Financial Record
                                </span>

                                <h2>
                                    {editingTransaction
                                        ? "Edit Transaction"
                                        : "Add Transaction"}
                                </h2>

                                <p>
                                    Enter complete transaction
                                    information for accurate
                                    financial reporting.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeModal}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form
                            className="transaction-form"
                            onSubmit={handleSubmit}
                        >
                            <div className="form-section">
                                <div className="form-section-heading">
                                    <FileText size={17} />
                                    <span>
                                        Transaction information
                                    </span>
                                </div>

                                <div className="form-grid">
                                    <FormField
                                        label="Transaction Type"
                                        required
                                    >
                                        <div className="type-selector">
                                            <button
                                                type="button"
                                                className={
                                                    formData.type ===
                                                    "income"
                                                        ? "selected income"
                                                        : ""
                                                }
                                                onClick={() =>
                                                    setFormData(
                                                        (
                                                            current
                                                        ) => ({
                                                            ...current,
                                                            type: "income",
                                                        })
                                                    )
                                                }
                                            >
                                                <ArrowUpRight
                                                    size={16}
                                                />
                                                Income
                                            </button>

                                            <button
                                                type="button"
                                                className={
                                                    formData.type ===
                                                    "expense"
                                                        ? "selected expense"
                                                        : ""
                                                }
                                                onClick={() =>
                                                    setFormData(
                                                        (
                                                            current
                                                        ) => ({
                                                            ...current,
                                                            type: "expense",
                                                        })
                                                    )
                                                }
                                            >
                                                <ArrowDownRight
                                                    size={16}
                                                />
                                                Expense
                                            </button>
                                        </div>
                                    </FormField>

                                    <FormField
                                        label="Transaction Date"
                                        required
                                    >
                                        <div className="form-date-wrap">
                                            <CalendarDays
                                                size={16}
                                            />

                                            <input
                                                type="date"
                                                name="date"
                                                value={
                                                    formData.date
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                required
                                            />
                                        </div>
                                    </FormField>

                                    <FormField
                                        label="Description"
                                        required
                                        full
                                    >
                                        <input
                                            type="text"
                                            name="description"
                                            value={
                                                formData.description
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            placeholder="e.g. Technology licensing revenue"
                                            required
                                        />
                                    </FormField>

                                    <FormField
                                        label="Amount"
                                        required
                                    >
                                        <div className="amount-input-wrap">
                                            <span>PKR</span>

                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                name="amount"
                                                value={
                                                    formData.amount
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </FormField>

                                    <FormField label="Tax">
                                        <div className="amount-input-wrap">
                                            <span>PKR</span>

                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                name="tax"
                                                value={
                                                    formData.tax
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="0"
                                            />
                                        </div>
                                    </FormField>

                                    <FormField
                                        label="Category"
                                        required
                                    >
                                        <select
                                            name="category"
                                            value={
                                                formData.category
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                        >
                                            {transactionCategories
                                                .filter(
                                                    (item) =>
                                                        item !==
                                                        "All Categories"
                                                )
                                                .map(
                                                    (
                                                        category
                                                    ) => (
                                                        <option
                                                            key={
                                                                category
                                                            }
                                                            value={
                                                                category
                                                            }
                                                        >
                                                            {
                                                                category
                                                            }
                                                        </option>
                                                    )
                                                )}
                                        </select>
                                    </FormField>

                                    <FormField
                                        label="Project"
                                        required
                                    >
                                        <select
                                            name="project"
                                            value={
                                                formData.project
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                        >
                                            {transactionProjects
                                                .filter(
                                                    (item) =>
                                                        item !==
                                                        "All Projects"
                                                )
                                                .map(
                                                    (
                                                        project
                                                    ) => (
                                                        <option
                                                            key={
                                                                project
                                                            }
                                                            value={
                                                                project
                                                            }
                                                        >
                                                            {
                                                                project
                                                            }
                                                        </option>
                                                    )
                                                )}
                                        </select>
                                    </FormField>

                                    <FormField
                                        label="Department"
                                        required
                                    >
                                        <select
                                            name="department"
                                            value={
                                                formData.department
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                        >
                                            {transactionDepartments
                                                .filter(
                                                    (item) =>
                                                        item !==
                                                        "All Departments"
                                                )
                                                .map(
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
                                    </FormField>

                                    <FormField label="Payment Method">
                                        <select
                                            name="paymentMethod"
                                            value={
                                                formData.paymentMethod
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                        >
                                            {paymentMethods.map(
                                                (method) => (
                                                    <option
                                                        key={
                                                            method
                                                        }
                                                        value={
                                                            method
                                                        }
                                                    >
                                                        {method}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </FormField>

                                    <FormField label="Status">
                                        <select
                                            name="status"
                                            value={
                                                formData.status
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                        >
                                            {transactionStatuses
                                                .filter(
                                                    (item) =>
                                                        item !==
                                                        "All Statuses"
                                                )
                                                .map(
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
                                    </FormField>

                                    <FormField label="Reference">
                                        <input
                                            type="text"
                                            name="reference"
                                            value={
                                                formData.reference
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            placeholder="REV-2026-XXX"
                                        />
                                    </FormField>

                                    <FormField
                                        label="Notes"
                                        full
                                    >
                                        <textarea
                                            name="notes"
                                            value={
                                                formData.notes
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            rows="3"
                                            placeholder="Add any additional financial notes..."
                                        />
                                    </FormField>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="modal-cancel-btn"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-save-btn"
                                >
                                    <Check size={17} />
                                    {editingTransaction
                                        ? "Update Transaction"
                                        : "Save Transaction"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DETAIL MODAL */}
            {selectedTransaction && (
                <div
                    className="transaction-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setSelectedTransaction(null);
                        }
                    }}
                >
                    <div className="transaction-detail-modal">
                        <div className="detail-modal-top">
                            <div>
                                <span className="modal-kicker">
                                    Transaction Details
                                </span>

                                <h2>
                                    {
                                        selectedTransaction.description
                                    }
                                </h2>

                                <p>
                                    {
                                        selectedTransaction.id
                                    }{" "}
                                    ·{" "}
                                    {
                                        selectedTransaction.reference
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={() =>
                                    setSelectedTransaction(null)
                                }
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="detail-amount-card">
                            <div>
                                <span>Transaction Amount</span>

                                <strong
                                    className={
                                        selectedTransaction.type
                                    }
                                >
                                    {selectedTransaction.type ===
                                    "income"
                                        ? "+"
                                        : "-"}
                                    {formatCurrency(
                                        selectedTransaction.amount
                                    )}
                                </strong>
                            </div>

                            <StatusBadge
                                status={
                                    selectedTransaction.status
                                }
                            />
                        </div>

                        <div className="detail-grid">
                            <DetailItem
                                label="Transaction Date"
                                value={formatDate(
                                    selectedTransaction.date
                                )}
                            />

                            <DetailItem
                                label="Transaction Type"
                                value={
                                    selectedTransaction.type ===
                                    "income"
                                        ? "Income"
                                        : "Expense"
                                }
                            />

                            <DetailItem
                                label="Category"
                                value={
                                    selectedTransaction.category
                                }
                            />

                            <DetailItem
                                label="Project"
                                value={
                                    selectedTransaction.project
                                }
                            />

                            <DetailItem
                                label="Department"
                                value={
                                    selectedTransaction.department
                                }
                            />

                            <DetailItem
                                label="Tax"
                                value={formatCurrency(
                                    selectedTransaction.tax
                                )}
                            />

                            <DetailItem
                                label="Payment Method"
                                value={
                                    selectedTransaction.paymentMethod
                                }
                            />

                            <DetailItem
                                label="Reference"
                                value={
                                    selectedTransaction.reference
                                }
                            />
                        </div>

                        {selectedTransaction.notes && (
                            <div className="detail-notes">
                                <span>Notes</span>
                                <p>
                                    {
                                        selectedTransaction.notes
                                    }
                                </p>
                            </div>
                        )}

                        <div className="detail-actions">
                            <button
                                type="button"
                                className="modal-cancel-btn"
                                onClick={() =>
                                    setSelectedTransaction(null)
                                }
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="modal-save-btn"
                                onClick={() => {
                                    openEditModal(
                                        selectedTransaction
                                    );
                                    setSelectedTransaction(null);
                                }}
                            >
                                <Pencil size={16} />
                                Edit Transaction
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

function SummaryCard({
    label,
    value,
    helper,
    icon: Icon,
    type,
}) {
    return (
        <div className={`transaction-summary-card ${type}`}>
            <div className="summary-card-top">
                <div className="summary-card-icon">
                    <Icon size={19} />
                </div>

                <span className="summary-card-label">
                    {label}
                </span>
            </div>

            <strong>{value}</strong>

            <span className="summary-card-helper">
                {helper}
            </span>
        </div>
    );
}

function FilterField({ label, children }) {
    return (
        <label className="filter-field">
            <span>{label}</span>
            {children}
        </label>
    );
}

function FormField({
    label,
    children,
    required = false,
    full = false,
}) {
    return (
        <label
            className={`form-field ${
                full ? "form-field-full" : ""
            }`}
        >
            <span>
                {label}
                {required && <em>*</em>}
            </span>

            {children}
        </label>
    );
}

function StatusBadge({ status }) {
    const className = status
        .toLowerCase()
        .replace(/\s+/g, "-");

    return (
        <span className={`status-badge ${className}`}>
            <span />
            {status}
        </span>
    );
}

function DetailItem({ label, value }) {
    return (
        <div className="detail-item">
            <span>{label}</span>
            <strong>{value || "—"}</strong>
        </div>
    );
}

export default Transactions;