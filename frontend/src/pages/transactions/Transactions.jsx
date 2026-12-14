import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    AlertCircle,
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
    Loader2,
    MoreHorizontal,
    Pencil,
    Plus,
    Receipt,
    RefreshCw,
    Search,
    Trash2,
    X,
    CheckCircle2,
} from "lucide-react";

import {
    createTransaction,
    getTransactions,
    updateTransaction,
    voidTransaction,
} from "../../api/transactionsApi";

import { useAuth } from "../../context/AuthContext";

import "./Transactions.css";

/* =========================================================
   HELPERS
========================================================= */

function todayString() {
    return new Date().toISOString().slice(0, 10);
}

function formatCurrency(value) {
    const amount = Number(value || 0);

    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0,
    }).format(amount);
}

function formatDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function normalizeName(value) {
    if (!value) {
        return "";
    }

    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "object") {
        return (
            value.name ||
            value.title ||
            value.label ||
            value.full_name ||
            value.code ||
            ""
        );
    }

    return String(value);
}

function normalizeId(value) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "";
    }

    return String(value);
}

/* =========================================================
   UNIQUE TRANSACTION NUMBER
========================================================= */

function generateTransactionNumber(type) {
    const prefix =
        type === "income"
            ? "REV"
            : "EXP";

    const now = new Date();

    const datePart =
        `${now.getFullYear()}${String(
            now.getMonth() + 1
        ).padStart(2, "0")}${String(
            now.getDate()
        ).padStart(2, "0")}`;

    const timePart =
        `${String(
            now.getHours()
        ).padStart(2, "0")}${String(
            now.getMinutes()
        ).padStart(2, "0")}${String(
            now.getSeconds()
        ).padStart(2, "0")}`;

    let randomPart = "";

    if (
        typeof crypto !== "undefined" &&
        crypto.randomUUID
    ) {
        randomPart =
            crypto
                .randomUUID()
                .replaceAll("-", "")
                .slice(0, 6)
                .toUpperCase();
    } else {
        randomPart =
            Math.random()
                .toString(36)
                .substring(2, 8)
                .toUpperCase();
    }

    return `TRX-${prefix}-${datePart}-${timePart}-${randomPart}`;
}

/* =========================================================
   BACKEND MAPPING
========================================================= */

function mapBackendTransaction(item) {
    const transactionType =
        String(
            item?.transaction_type ||
                item?.type ||
                "EXPENSE"
        ).toUpperCase();

    const approvalStatus =
        String(
            item?.approval_status ||
                "PENDING"
        ).toUpperCase();

    const paymentStatus =
        String(
            item?.payment_status ||
                "PENDING"
        ).toUpperCase();

    return {
        id: item?.id,

        transaction_number:
            item?.transaction_number ||
            `TRX-${item?.id || "UNKNOWN"}`,

        type:
            transactionType === "REVENUE"
                ? "income"
                : "expense",

        transaction_type:
            transactionType,

        date:
            item?.transaction_date ||
            item?.date ||
            "",

        description:
            item?.description ||
            "Untitled transaction",

        amount: Number(
            item?.amount || 0
        ),

        tax_amount: Number(
            item?.tax_amount || 0
        ),

        net_amount: Number(
            item?.net_amount || 0
        ),

        currency:
            item?.currency || "PKR",

        category_id: normalizeId(
            item?.category_id
        ),

        category:
            normalizeName(
                item?.category
            ) || "Uncategorized",

        project_id: normalizeId(
            item?.project_id
        ),

        project:
            normalizeName(
                item?.project
            ) || "",

        department_id:
            normalizeId(
                item?.department_id
            ),

        department:
            normalizeName(
                item?.department
            ) || "",

        payment_status:
            paymentStatus,

        payment_date:
            item?.payment_date || "",

        approval_status:
            approvalStatus,

        reference_number:
            item?.reference_number || "",

        notes:
            item?.notes || "",

        created_at:
            item?.created_at || "",

        updated_at:
            item?.updated_at || "",

        created_by:
            item?.created_by,

        updated_by:
            item?.updated_by,
    };
}

/* =========================================================
   STATUS
========================================================= */

function getDisplayStatus(transaction) {
    if (
        transaction.approval_status ===
        "VOID"
    ) {
        return "Voided";
    }

    if (
        transaction.approval_status ===
        "REJECTED"
    ) {
        return "Rejected";
    }

    if (
        transaction.payment_status ===
        "PAID"
    ) {
        return "Paid";
    }

    if (
        transaction.approval_status ===
        "APPROVED"
    ) {
        return "Approved";
    }

    if (
        transaction.payment_status ===
        "PARTIALLY_PAID"
    ) {
        return "Partially Paid";
    }

    if (
        transaction.payment_status ===
        "OVERDUE"
    ) {
        return "Overdue";
    }

    return "Pending";
}

/* =========================================================
   EMPTY FORM
========================================================= */

const EMPTY_FORM = {
    transaction_number: "",
    type: "income",
    date: todayString(),
    description: "",

    category_id: "",
    project_id: "",
    department_id: "",

    amount: "",
    tax_amount: "",

    currency: "PKR",

    payment_status: "PENDING",
    approval_status: "PENDING",

    payment_date: "",

    reference_number: "",
    notes: "",
};

/* =========================================================
   MAIN
========================================================= */

function Transactions() {
    const { user } = useAuth();

    const canManageTransactions =
        ["CEO", "ADMIN"].includes(
            String(
                user?.role || ""
            ).toUpperCase()
        );

    const [transactions, setTransactions] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [pageError, setPageError] =
        useState("");

    const [pageSuccess, setPageSuccess] =
        useState("");

    const [searchTerm, setSearchTerm] =
        useState("");

    const [typeFilter, setTypeFilter] =
        useState("all");

    const [categoryFilter, setCategoryFilter] =
        useState("all");

    const [projectFilter, setProjectFilter] =
        useState("all");

    const [departmentFilter, setDepartmentFilter] =
        useState("all");

    const [statusFilter, setStatusFilter] =
        useState("all");

    const [dateFilter, setDateFilter] =
        useState("");

    const [showFilters, setShowFilters] =
        useState(false);

    const [
        showTransactionModal,
        setShowTransactionModal,
    ] = useState(false);

    const [
        selectedTransaction,
        setSelectedTransaction,
    ] = useState(null);

    const [
        editingTransaction,
        setEditingTransaction,
    ] = useState(null);

    const [
        transactionToDelete,
        setTransactionToDelete,
    ] = useState(null);

    const [
        menuTransactionId,
        setMenuTransactionId,
    ] = useState(null);

    const [
        formData,
        setFormData,
    ] = useState(EMPTY_FORM);

    const [
        formError,
        setFormError,
    ] = useState("");

    const [
        formLoading,
        setFormLoading,
    ] = useState(false);

    const [
        deleteLoading,
        setDeleteLoading,
    ] = useState(false);

    const [
        currentPage,
        setCurrentPage,
    ] = useState(1);

    const pageSize = 8;

    /* =====================================================
       LOAD
    ===================================================== */

    async function loadTransactions() {
        setLoading(true);
        setPageError("");

        try {
            const response =
                await getTransactions();

            const records =
                Array.isArray(
                    response?.data
                )
                    ? response.data
                    : [];

            const mappedRecords =
                records
                    .map(
                        mapBackendTransaction
                    )
                    .filter(
                        (transaction) =>
                            transaction.approval_status !==
                            "VOID"
                    );

            setTransactions(
                mappedRecords
            );
        } catch (error) {
            setPageError(
                error?.message ||
                    "Unable to load transactions."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadTransactions();
    }, []);

    /* =====================================================
       OPTIONS
    ===================================================== */

    const categoryOptions =
        useMemo(() => {
            const map = new Map();

            transactions.forEach(
                (transaction) => {
                    if (
                        !transaction.category_id ||
                        !transaction.category
                    ) {
                        return;
                    }

                    if (
                        !map.has(
                            transaction.category_id
                        )
                    ) {
                        map.set(
                            transaction.category_id,
                            {
                                id:
                                    transaction.category_id,
                                name:
                                    transaction.category,
                                type:
                                    transaction.transaction_type,
                            }
                        );
                    }
                }
            );

            return Array.from(
                map.values()
            );
        }, [transactions]);

    const projectOptions =
        useMemo(() => {
            const map = new Map();

            transactions.forEach(
                (transaction) => {
                    if (
                        !transaction.project_id ||
                        !transaction.project
                    ) {
                        return;
                    }

                    if (
                        !map.has(
                            transaction.project_id
                        )
                    ) {
                        map.set(
                            transaction.project_id,
                            {
                                id:
                                    transaction.project_id,
                                name:
                                    transaction.project,
                            }
                        );
                    }
                }
            );

            return Array.from(
                map.values()
            );
        }, [transactions]);

    const departmentOptions =
        useMemo(() => {
            const map = new Map();

            transactions.forEach(
                (transaction) => {
                    if (
                        !transaction.department_id ||
                        !transaction.department
                    ) {
                        return;
                    }

                    if (
                        !map.has(
                            transaction.department_id
                        )
                    ) {
                        map.set(
                            transaction.department_id,
                            {
                                id:
                                    transaction.department_id,
                                name:
                                    transaction.department,
                            }
                        );
                    }
                }
            );

            return Array.from(
                map.values()
            );
        }, [transactions]);

    /* =====================================================
       FILTER
    ===================================================== */

    const filteredTransactions =
        useMemo(() => {
            const search =
                searchTerm
                    .trim()
                    .toLowerCase();

            return transactions.filter(
                (transaction) => {
                    const searchableText =
                        [
                            transaction.transaction_number,
                            transaction.description,
                            transaction.category,
                            transaction.project,
                            transaction.department,
                            transaction.reference_number,
                        ]
                            .join(" ")
                            .toLowerCase();

                    const matchesSearch =
                        !search ||
                        searchableText.includes(
                            search
                        );

                    const matchesType =
                        typeFilter === "all" ||
                        transaction.type ===
                            typeFilter;

                    const matchesCategory =
                        categoryFilter ===
                            "all" ||
                        transaction.category_id ===
                            categoryFilter;

                    const matchesProject =
                        projectFilter ===
                            "all" ||
                        transaction.project_id ===
                            projectFilter;

                    const matchesDepartment =
                        departmentFilter ===
                            "all" ||
                        transaction.department_id ===
                            departmentFilter;

                    const displayStatus =
                        getDisplayStatus(
                            transaction
                        )
                            .toLowerCase()
                            .replace(
                                /\s+/g,
                                "-"
                            );

                    const matchesStatus =
                        statusFilter ===
                            "all" ||
                        displayStatus ===
                            statusFilter;

                    const matchesDate =
                        !dateFilter ||
                        transaction.date?.slice(
                            0,
                            10
                        ) === dateFilter;

                    return (
                        matchesSearch &&
                        matchesType &&
                        matchesCategory &&
                        matchesProject &&
                        matchesDepartment &&
                        matchesStatus &&
                        matchesDate
                    );
                }
            );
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

    /* =====================================================
       SUMMARY
    ===================================================== */

    const summary = useMemo(() => {
        const income =
            filteredTransactions
                .filter(
                    (item) =>
                        item.type ===
                        "income"
                )
                .reduce(
                    (total, item) =>
                        total +
                        Number(
                            item.amount
                        ),
                    0
                );

        const expenses =
            filteredTransactions
                .filter(
                    (item) =>
                        item.type ===
                        "expense"
                )
                .reduce(
                    (total, item) =>
                        total +
                        Number(
                            item.amount
                        ),
                    0
                );

        const pending =
            filteredTransactions.filter(
                (item) =>
                    item.approval_status ===
                        "PENDING" ||
                    item.payment_status ===
                        "PENDING"
            ).length;

        return {
            income,
            expenses,
            net:
                income -
                expenses,
            pending,
        };
    }, [filteredTransactions]);

    /* =====================================================
       PAGINATION
    ===================================================== */

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                filteredTransactions.length /
                    pageSize
            )
        );

    useEffect(() => {
        if (
            currentPage >
            totalPages
        ) {
            setCurrentPage(
                totalPages
            );
        }
    }, [
        currentPage,
        totalPages,
    ]);

    const paginatedTransactions =
        filteredTransactions.slice(
            (currentPage - 1) *
                pageSize,
            currentPage *
                pageSize
        );

    /* =====================================================
       FILTER COUNT
    ===================================================== */

    const activeFilterCount =
        [
            typeFilter !== "all",
            categoryFilter !== "all",
            projectFilter !== "all",
            departmentFilter !== "all",
            statusFilter !== "all",
            Boolean(dateFilter),
        ].filter(Boolean).length;

    /* =====================================================
       RESET
    ===================================================== */

    function resetFilters() {
        setSearchTerm("");
        setTypeFilter("all");
        setCategoryFilter("all");
        setProjectFilter("all");
        setDepartmentFilter("all");
        setStatusFilter("all");
        setDateFilter("");
        setCurrentPage(1);
    }

    /* =====================================================
       CREATE MODAL
    ===================================================== */

    function openCreateModal() {
        setEditingTransaction(null);

        const defaultType =
            "income";

        const firstCategory =
            categoryOptions.find(
                (category) =>
                    category.type ===
                    "REVENUE"
            );

        setFormData({
            ...EMPTY_FORM,

            transaction_number:
                generateTransactionNumber(
                    defaultType
                ),

            type: defaultType,

            date: todayString(),

            category_id:
                firstCategory?.id ||
                "",

            project_id:
                "",

            department_id:
                "",
        });

        setFormError("");
        setPageError("");
        setPageSuccess("");
        setMenuTransactionId(null);

        setShowTransactionModal(
            true
        );
    }

    /* =====================================================
       EDIT
    ===================================================== */

    function openEditModal(
        transaction
    ) {
        setEditingTransaction(
            transaction
        );

        setFormData({
            transaction_number:
                transaction.transaction_number ||
                "",

            type:
                transaction.type,

            date:
                transaction.date?.slice(
                    0,
                    10
                ) ||
                todayString(),

            description:
                transaction.description ||
                "",

            category_id:
                transaction.category_id ||
                "",

            project_id:
                transaction.project_id ||
                "",

            department_id:
                transaction.department_id ||
                "",

            amount:
                transaction.amount,

            tax_amount:
                transaction.tax_amount,

            currency:
                transaction.currency ||
                "PKR",

            payment_status:
                transaction.payment_status ||
                "PENDING",

            approval_status:
                transaction.approval_status ||
                "PENDING",

            payment_date:
                transaction.payment_date?.slice(
                    0,
                    10
                ) ||
                "",

            reference_number:
                transaction.reference_number ||
                "",

            notes:
                transaction.notes ||
                "",
        });

        setFormError("");
        setPageError("");
        setPageSuccess("");
        setMenuTransactionId(null);

        setShowTransactionModal(
            true
        );
    }

    /* =====================================================
       CLOSE FORM
    ===================================================== */

    function closeModal() {
        if (formLoading) {
            return;
        }

        setShowTransactionModal(false);
        setEditingTransaction(null);
        setFormError("");

        setFormData({
            ...EMPTY_FORM,
            date: todayString(),
        });
    }

    /* =====================================================
       FORM CHANGE
    ===================================================== */

    function handleFormChange(event) {
        const {
            name,
            value,
        } = event.target;

        setFormData(
            (current) => ({
                ...current,
                [name]: value,
            })
        );

        setFormError("");
    }

    /* =====================================================
       TYPE CHANGE
    ===================================================== */

    function handleTypeChange(type) {
        const backendType =
            type === "income"
                ? "REVENUE"
                : "EXPENSE";

        const compatibleCategory =
            categoryOptions.find(
                (category) =>
                    category.type ===
                    backendType
            );

        setFormData(
            (current) => ({
                ...current,

                type,

                transaction_number:
                    editingTransaction
                        ? current.transaction_number
                        : generateTransactionNumber(
                              type
                          ),

                category_id:
                    compatibleCategory?.id ||
                    "",
            })
        );

        setFormError("");
    }

    /* =====================================================
       SUBMIT
    ===================================================== */

    async function handleSubmit(event) {
        event.preventDefault();

        setFormError("");
        setPageError("");
        setPageSuccess("");

        if (
            !formData.transaction_number.trim()
        ) {
            setFormError(
                "Transaction number could not be generated. Please close and reopen the form."
            );
            return;
        }

        if (!formData.date) {
            setFormError(
                "Transaction date is required."
            );
            return;
        }

        if (
            !formData.description.trim()
        ) {
            setFormError(
                "Transaction description is required."
            );
            return;
        }

        if (
            !formData.amount ||
            Number(formData.amount) <= 0
        ) {
            setFormError(
                "Transaction amount must be greater than 0."
            );
            return;
        }

        if (
            Number(
                formData.tax_amount || 0
            ) < 0
        ) {
            setFormError(
                "Tax amount cannot be negative."
            );
            return;
        }

        if (!formData.category_id) {
            setFormError(
                "Please select a valid category."
            );
            return;
        }

        const backendType =
            formData.type === "income"
                ? "REVENUE"
                : "EXPENSE";

        const payload = {
            transaction_number:
                formData.transaction_number.trim(),

            transaction_type:
                backendType,

            transaction_date:
                formData.date,

            description:
                formData.description.trim(),

            amount:
                Number(
                    formData.amount
                ),

            tax_amount:
                Number(
                    formData.tax_amount ||
                        0
                ),

            currency:
                formData.currency ||
                "PKR",

            category_id:
                Number(
                    formData.category_id
                ),

            project_id:
                formData.project_id
                    ? Number(
                          formData.project_id
                      )
                    : null,

            department_id:
                formData.department_id
                    ? Number(
                          formData.department_id
                      )
                    : null,

            payment_status:
                formData.payment_status,

            approval_status:
                formData.approval_status,

            payment_date:
                formData.payment_date ||
                null,

            reference_number:
                formData.reference_number.trim() ||
                null,

            notes:
                formData.notes.trim() ||
                null,
        };

        setFormLoading(true);

        try {
            if (editingTransaction) {
                const response =
                    await updateTransaction(
                        editingTransaction.id,
                        payload
                    );

                const updated =
                    mapBackendTransaction(
                        response?.data
                    );

                setTransactions(
                    (current) =>
                        current.map(
                            (
                                transaction
                            ) =>
                                transaction.id ===
                                editingTransaction.id
                                    ? updated
                                    : transaction
                        )
                );

                setPageSuccess(
                    "Transaction updated successfully."
                );
            } else {
                const response =
                    await createTransaction(
                        payload
                    );

                const created =
                    mapBackendTransaction(
                        response?.data
                    );

                setTransactions(
                    (current) => [
                        created,
                        ...current,
                    ]
                );

                setPageSuccess(
                    `Transaction ${created.transaction_number} created successfully.`
                );
            }

            closeModal();
            setCurrentPage(1);
        } catch (error) {
            setFormError(
                error?.message ||
                    "Unable to save transaction."
            );
        } finally {
            setFormLoading(false);
        }
    }

    /* =====================================================
       VOID
    ===================================================== */

    function openDeleteConfirmation(
        transaction
    ) {
        setMenuTransactionId(null);
        setTransactionToDelete(
            transaction
        );
    }

    function closeDeleteConfirmation() {
        if (deleteLoading) {
            return;
        }

        setTransactionToDelete(null);
    }

    async function confirmDelete() {
        if (!transactionToDelete) {
            return;
        }

        setDeleteLoading(true);
        setPageError("");
        setPageSuccess("");

        try {
            await voidTransaction(
                transactionToDelete.id
            );

            setTransactions(
                (current) =>
                    current.filter(
                        (
                            transaction
                        ) =>
                            transaction.id !==
                            transactionToDelete.id
                    )
            );

            setSelectedTransaction(null);

            setPageSuccess(
                `Transaction ${transactionToDelete.transaction_number} was voided successfully and removed from the active list.`
            );

            setTransactionToDelete(null);
        } catch (error) {
            setPageError(
                error?.message ||
                    "Unable to void transaction."
            );
        } finally {
            setDeleteLoading(false);
        }
    }

    /* =====================================================
       EXPORT
    ===================================================== */

    function exportCsv() {
        const headers = [
            "Transaction Number",
            "Date",
            "Type",
            "Description",
            "Category",
            "Project",
            "Department",
            "Amount",
            "Tax",
            "Net Amount",
            "Approval Status",
            "Payment Status",
            "Reference",
        ];

        const rows =
            filteredTransactions.map(
                (transaction) => [
                    transaction.transaction_number,
                    transaction.date,
                    transaction.transaction_type,
                    transaction.description,
                    transaction.category,
                    transaction.project,
                    transaction.department,
                    transaction.amount,
                    transaction.tax_amount,
                    transaction.net_amount,
                    transaction.approval_status,
                    transaction.payment_status,
                    transaction.reference_number,
                ]
            );

        const csv = [
            headers,
            ...rows,
        ]
            .map((row) =>
                row
                    .map(
                        (value) =>
                            `"${String(
                                value ?? ""
                            ).replaceAll(
                                '"',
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
                    type: "text/csv;charset=utf-8;",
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
            `tcci-transactions-${todayString()}.csv`;

        document.body.appendChild(
            link
        );

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

        setPageSuccess(
            "Transaction CSV exported successfully."
        );
    }

    /* =====================================================
       PAGINATION
    ===================================================== */

    function changePage(page) {
        if (
            page < 1 ||
            page > totalPages
        ) {
            return;
        }

        setCurrentPage(page);
    }

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <section className="transactions-page">
            <div className="transactions-shell">

                {/* =================================================
                   HERO
                ================================================= */}

                <div className="transactions-hero">
                    <div className="transactions-hero-copy">
                        <div className="transactions-eyebrow">
                            <span className="eyebrow-dot" />
                            Financial Operations
                        </div>

                        <h1>
                            Transactions
                        </h1>

                        <p>
                            Manage, review and reconcile
                            the organization's financial
                            activity from one executive
                            workspace.
                        </p>
                    </div>

                    <div className="transactions-hero-actions">
                        <button
                            type="button"
                            className="transaction-secondary-btn"
                            onClick={exportCsv}
                            disabled={
                                loading ||
                                filteredTransactions.length ===
                                    0
                            }
                        >
                            <Download size={17} />
                            Export CSV
                        </button>

                        {canManageTransactions && (
                            <button
                                type="button"
                                className="transaction-primary-btn"
                                onClick={
                                    openCreateModal
                                }
                            >
                                <Plus size={18} />
                                Add Transaction
                            </button>
                        )}
                    </div>
                </div>

                {/* =================================================
                   PAGE ERROR
                ================================================= */}

                {pageError && (
                    <div className="transaction-page-alert error">
                        <AlertCircle size={18} />

                        <div>
                            <strong>
                                Transaction error
                            </strong>

                            <span>
                                {pageError}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setPageError("")
                            }
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* =================================================
                   PAGE SUCCESS
                ================================================= */}

                {pageSuccess && (
                    <div className="transaction-page-alert success">
                        <CheckCircle2 size={18} />

                        <div>
                            <strong>
                                Success
                            </strong>

                            <span>
                                {pageSuccess}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setPageSuccess("")
                            }
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* =================================================
                   SUMMARY
                ================================================= */}

                <div className="transaction-summary-grid">
                    <SummaryCard
                        label="Total Income"
                        value={formatCurrency(
                            summary.income
                        )}
                        helper="Filtered revenue"
                        icon={ArrowUpRight}
                        type="income"
                    />

                    <SummaryCard
                        label="Total Expenses"
                        value={formatCurrency(
                            summary.expenses
                        )}
                        helper="Filtered expenses"
                        icon={ArrowDownRight}
                        type="expense"
                    />

                    <SummaryCard
                        label="Net Movement"
                        value={formatCurrency(
                            summary.net
                        )}
                        helper={
                            summary.net >=
                            0
                                ? "Positive movement"
                                : "Negative movement"
                        }
                        icon={CircleDollarSign}
                        type={
                            summary.net >=
                            0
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

                {/* =================================================
                   TOOLBAR
                ================================================= */}

                <div className="transactions-toolbar">
                    <div className="transaction-search">
                        <Search size={18} />

                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) => {
                                setSearchTerm(
                                    event.target.value
                                );
                                setCurrentPage(1);
                            }}
                            placeholder="Search transactions, references..."
                        />
                    </div>

                    <div className="transaction-toolbar-actions">
                        <button
                            type="button"
                            className={`filter-toggle ${
                                showFilters
                                    ? "active"
                                    : ""
                            }`}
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
                                <span className="filter-count">
                                    {
                                        activeFilterCount
                                    }
                                </span>
                            )}
                        </button>

                        {activeFilterCount >
                            0 && (
                            <button
                                type="button"
                                className="clear-filter-btn"
                                onClick={
                                    resetFilters
                                }
                            >
                                <RefreshCw size={16} />
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* =================================================
                   FILTERS
                ================================================= */}

                {showFilters && (
                    <div className="transaction-filter-panel">
                        <div className="filter-heading">
                            <div>
                                <span>
                                    Transaction filters
                                </span>

                                <small>
                                    Refine the financial
                                    activity shown
                                    below.
                                </small>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowFilters(
                                        false
                                    )
                                }
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="filter-grid">
                            <FilterField label="Transaction Type">
                                <select
                                    value={
                                        typeFilter
                                    }
                                    onChange={(event) => {
                                        setTypeFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(
                                            1
                                        );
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
                                    value={
                                        categoryFilter
                                    }
                                    onChange={(event) => {
                                        setCategoryFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(
                                            1
                                        );
                                    }}
                                >
                                    <option value="all">
                                        All Categories
                                    </option>

                                    {categoryOptions.map(
                                        (category) => (
                                            <option
                                                key={
                                                    category.id
                                                }
                                                value={
                                                    category.id
                                                }
                                            >
                                                {
                                                    category.name
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Project">
                                <select
                                    value={
                                        projectFilter
                                    }
                                    onChange={(event) => {
                                        setProjectFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(
                                            1
                                        );
                                    }}
                                >
                                    <option value="all">
                                        All Projects
                                    </option>

                                    {projectOptions.map(
                                        (project) => (
                                            <option
                                                key={
                                                    project.id
                                                }
                                                value={
                                                    project.id
                                                }
                                            >
                                                {
                                                    project.name
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Department">
                                <select
                                    value={
                                        departmentFilter
                                    }
                                    onChange={(event) => {
                                        setDepartmentFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(
                                            1
                                        );
                                    }}
                                >
                                    <option value="all">
                                        All Departments
                                    </option>

                                    {departmentOptions.map(
                                        (department) => (
                                            <option
                                                key={
                                                    department.id
                                                }
                                                value={
                                                    department.id
                                                }
                                            >
                                                {
                                                    department.name
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </FilterField>

                            <FilterField label="Status">
                                <select
                                    value={
                                        statusFilter
                                    }
                                    onChange={(event) => {
                                        setStatusFilter(
                                            event.target.value
                                        );
                                        setCurrentPage(
                                            1
                                        );
                                    }}
                                >
                                    <option value="all">
                                        All Statuses
                                    </option>

                                    <option value="pending">
                                        Pending
                                    </option>

                                    <option value="approved">
                                        Approved
                                    </option>

                                    <option value="paid">
                                        Paid
                                    </option>

                                    <option value="partially-paid">
                                        Partially Paid
                                    </option>

                                    <option value="overdue">
                                        Overdue
                                    </option>

                                    <option value="rejected">
                                        Rejected
                                    </option>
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
                                            setCurrentPage(
                                                1
                                            );
                                        }}
                                    />
                                </div>
                            </FilterField>
                        </div>
                    </div>
                )}

                {/* =================================================
                   TABLE
                ================================================= */}

                <div className="transactions-table-card">
                    <div className="table-card-header">
                        <div>
                            <span className="table-title">
                                Financial Transactions
                            </span>

                            <span className="table-subtitle">
                                {
                                    filteredTransactions.length
                                }{" "}
                                transaction
                                {filteredTransactions.length !==
                                1
                                    ? "s"
                                    : ""}{" "}
                                matching current
                                filters
                            </span>
                        </div>

                        <div className="table-header-badge">
                            <span />
                            Live backend data
                        </div>
                    </div>

                    {loading ? (
                        <div className="transaction-loading-state">
                            <Loader2
                                size={28}
                                className="spin"
                            />

                            <strong>
                                Loading transactions...
                            </strong>

                            <span>
                                Fetching live financial
                                records from the backend.
                            </span>
                        </div>
                    ) : paginatedTransactions.length >
                      0 ? (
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
                                                                    transaction.transaction_number
                                                                }

                                                                {transaction.reference_number &&
                                                                    ` · ${transaction.reference_number}`}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className="date-cell">
                                                        {formatDate(
                                                            transaction.date
                                                        )}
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
                                                        {transaction.project ||
                                                            "Unassigned"}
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
                                                    <div className="transaction-status-stack">
                                                        <StatusBadge
                                                            status={getDisplayStatus(
                                                                transaction
                                                            )}
                                                        />

                                                        <small>
                                                            {
                                                                transaction.payment_status
                                                            }
                                                        </small>
                                                    </div>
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

                                                        {canManageTransactions && (
                                                            <>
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
                                                                                openDeleteConfirmation(
                                                                                    transaction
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
                                                            </>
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

                            <h3>
                                No transactions found
                            </h3>

                            <p>
                                No financial transactions
                                match the current search
                                and filter criteria.
                            </p>

                            <button
                                type="button"
                                onClick={
                                    resetFilters
                                }
                            >
                                <RefreshCw size={16} />
                                Clear filters
                            </button>
                        </div>
                    )}

                    {filteredTransactions.length >
                        0 && (
                        <div className="transaction-pagination">
                            <span>
                                Showing{" "}
                                <strong>
                                    {Math.min(
                                        (currentPage -
                                            1) *
                                            pageSize +
                                            1,
                                        filteredTransactions.length
                                    )}
                                </strong>{" "}
                                to{" "}
                                <strong>
                                    {Math.min(
                                        currentPage *
                                            pageSize,
                                        filteredTransactions.length
                                    )}
                                </strong>{" "}
                                of{" "}
                                <strong>
                                    {
                                        filteredTransactions.length
                                    }
                                </strong>
                            </span>

                            <div className="pagination-controls">
                                <button
                                    type="button"
                                    disabled={
                                        currentPage ===
                                        1
                                    }
                                    onClick={() =>
                                        changePage(
                                            currentPage -
                                                1
                                        )
                                    }
                                >
                                    <ChevronLeft size={16} />
                                </button>

                                {Array.from(
                                    {
                                        length: totalPages,
                                    },
                                    (_, index) =>
                                        index + 1
                                ).map(
                                    (page) => (
                                        <button
                                            type="button"
                                            key={page}
                                            className={
                                                currentPage ===
                                                page
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                changePage(
                                                    page
                                                )
                                            }
                                        >
                                            {page}
                                        </button>
                                    )
                                )}

                                <button
                                    type="button"
                                    disabled={
                                        currentPage ===
                                        totalPages
                                    }
                                    onClick={() =>
                                        changePage(
                                            currentPage +
                                                1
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

            {/* =====================================================
                ADD / EDIT MODAL
                FIXED STRUCTURE:
                HEADER
                BODY
                FOOTER
            ===================================================== */}

            {showTransactionModal && (
                <div
                    className="transaction-modal-backdrop transaction-local-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeModal();
                        }
                    }}
                >
                    <div
                        className="transaction-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        {/* ============================
                            MODAL HEADER
                        ============================ */}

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
                                onClick={
                                    closeModal
                                }
                                disabled={
                                    formLoading
                                }
                                aria-label="Close modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {/* ============================
                            FORM
                            BODY + FOOTER
                        ============================ */}

                        <form
                            className="transaction-form"
                            onSubmit={
                                handleSubmit
                            }
                        >
                            {/* ========================
                                FORM SCROLL AREA
                            ======================== */}

                            <div className="transaction-form-body">

                                {formError && (
                                    <div className="transaction-form-alert error">
                                        <AlertCircle size={18} />

                                        <div>
                                            <strong>
                                                Please check the
                                                transaction
                                                information
                                            </strong>

                                            <span>
                                                {formError}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFormError("")
                                            }
                                            aria-label="Dismiss error"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                )}

                                <div className="form-section">
                                    <div className="form-section-heading">
                                        <FileText size={17} />

                                        <span>
                                            Transaction information
                                        </span>
                                    </div>

                                    <div className="form-grid">

                                        <FormField
                                            label="Transaction Number"
                                            required
                                        >
                                            <input
                                                type="text"
                                                name="transaction_number"
                                                value={
                                                    formData.transaction_number
                                                }
                                                readOnly={
                                                    !editingTransaction
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="Automatically generated"
                                                required
                                            />

                                            <small className="field-hint">
                                                {editingTransaction
                                                    ? "Existing transaction number."
                                                    : "Automatically generated for new transactions."}
                                            </small>
                                        </FormField>

                                        <FormField
                                            label="Transaction Date"
                                            required
                                        >
                                            <div className="form-date-wrap">
                                                <CalendarDays size={16} />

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
                                                        handleTypeChange(
                                                            "income"
                                                        )
                                                    }
                                                >
                                                    <ArrowUpRight
                                                        size={
                                                            16
                                                        }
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
                                                        handleTypeChange(
                                                            "expense"
                                                        )
                                                    }
                                                >
                                                    <ArrowDownRight
                                                        size={
                                                            16
                                                        }
                                                    />
                                                    Expense
                                                </button>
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
                                                <span>
                                                    PKR
                                                </span>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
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

                                        <FormField label="Tax Amount">
                                            <div className="amount-input-wrap">
                                                <span>
                                                    PKR
                                                </span>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    name="tax_amount"
                                                    value={
                                                        formData.tax_amount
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
                                                name="category_id"
                                                value={
                                                    formData.category_id
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                required
                                            >
                                                <option value="">
                                                    Select category
                                                </option>

                                                {categoryOptions
                                                    .filter(
                                                        (
                                                            category
                                                        ) =>
                                                            category.type ===
                                                            (formData.type ===
                                                            "income"
                                                                ? "REVENUE"
                                                                : "EXPENSE")
                                                    )
                                                    .map(
                                                        (
                                                            category
                                                        ) => (
                                                            <option
                                                                key={
                                                                    category.id
                                                                }
                                                                value={
                                                                    category.id
                                                                }
                                                            >
                                                                {
                                                                    category.name
                                                                }
                                                            </option>
                                                        )
                                                    )}
                                            </select>

                                            {categoryOptions.filter(
                                                (
                                                    category
                                                ) =>
                                                    category.type ===
                                                    (formData.type ===
                                                    "income"
                                                        ? "REVENUE"
                                                        : "EXPENSE")
                                            ).length ===
                                                0 && (
                                                <small className="field-warning">
                                                    No compatible
                                                    category is
                                                    available.
                                                </small>
                                            )}
                                        </FormField>

                                        <FormField label="Project">
                                            <select
                                                name="project_id"
                                                value={
                                                    formData.project_id
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                            >
                                                <option value="">
                                                    No Project
                                                </option>

                                                {projectOptions.map(
                                                    (
                                                        project
                                                    ) => (
                                                        <option
                                                            key={
                                                                project.id
                                                            }
                                                            value={
                                                                project.id
                                                            }
                                                        >
                                                            {
                                                                project.name
                                                            }
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        </FormField>

                                        <FormField label="Department">
                                            <select
                                                name="department_id"
                                                value={
                                                    formData.department_id
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                            >
                                                <option value="">
                                                    No Department
                                                </option>

                                                {departmentOptions.map(
                                                    (
                                                        department
                                                    ) => (
                                                        <option
                                                            key={
                                                                department.id
                                                            }
                                                            value={
                                                                department.id
                                                            }
                                                        >
                                                            {
                                                                department.name
                                                            }
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        </FormField>

                                        <FormField label="Payment Status">
                                            <select
                                                name="payment_status"
                                                value={
                                                    formData.payment_status
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                            >
                                                <option value="PENDING">
                                                    Pending
                                                </option>

                                                <option value="PAID">
                                                    Paid
                                                </option>

                                                <option value="PARTIALLY_PAID">
                                                    Partially Paid
                                                </option>

                                                <option value="OVERDUE">
                                                    Overdue
                                                </option>

                                                <option value="CANCELLED">
                                                    Cancelled
                                                </option>
                                            </select>
                                        </FormField>

                                        <FormField label="Approval Status">
                                            <select
                                                name="approval_status"
                                                value={
                                                    formData.approval_status
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                            >
                                                <option value="PENDING">
                                                    Pending
                                                </option>

                                                <option value="APPROVED">
                                                    Approved
                                                </option>

                                                <option value="REJECTED">
                                                    Rejected
                                                </option>
                                            </select>
                                        </FormField>

                                        <FormField label="Payment Date">
                                            <div className="form-date-wrap">
                                                <CalendarDays size={16} />

                                                <input
                                                    type="date"
                                                    name="payment_date"
                                                    value={
                                                        formData.payment_date
                                                    }
                                                    onChange={
                                                        handleFormChange
                                                    }
                                                />
                                            </div>
                                        </FormField>

                                        <FormField label="Reference Number">
                                            <input
                                                type="text"
                                                name="reference_number"
                                                value={
                                                    formData.reference_number
                                                }
                                                onChange={
                                                    handleFormChange
                                                }
                                                placeholder="INV-2026-001"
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
                            </div>

                            {/* ============================
                                FIXED FOOTER
                            ============================ */}

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="modal-cancel-btn"
                                    onClick={
                                        closeModal
                                    }
                                    disabled={
                                        formLoading
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-save-btn"
                                    disabled={
                                        formLoading
                                    }
                                >
                                    {formLoading ? (
                                        <Loader2
                                            size={17}
                                            className="spin"
                                        />
                                    ) : (
                                        <Check size={17} />
                                    )}

                                    {formLoading
                                        ? "Saving..."
                                        : editingTransaction
                                        ? "Update Transaction"
                                        : "Save Transaction"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* =====================================================
                DETAIL MODAL
                FIXED HEADER + SCROLL BODY + FIXED ACTIONS
            ===================================================== */}

            {selectedTransaction && (
                <div
                    className="transaction-modal-backdrop transaction-local-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setSelectedTransaction(
                                null
                            );
                        }
                    }}
                >
                    <div
                        className="transaction-detail-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        {/* DETAIL HEADER */}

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
                                        selectedTransaction.transaction_number
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={() =>
                                    setSelectedTransaction(
                                        null
                                    )
                                }
                                aria-label="Close details"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {/* DETAIL SCROLL BODY */}

                        <div className="detail-modal-body">

                            <div className="detail-amount-card">
                                <div>
                                    <span>
                                        Transaction Amount
                                    </span>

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
                                    status={getDisplayStatus(
                                        selectedTransaction
                                    )}
                                />
                            </div>

                            <div className="detail-grid">
                                <DetailItem
                                    label="Transaction Number"
                                    value={
                                        selectedTransaction.transaction_number
                                    }
                                />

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
                                        selectedTransaction.project ||
                                        "Unassigned"
                                    }
                                />

                                <DetailItem
                                    label="Department"
                                    value={
                                        selectedTransaction.department ||
                                        "Unassigned"
                                    }
                                />

                                <DetailItem
                                    label="Amount"
                                    value={formatCurrency(
                                        selectedTransaction.amount
                                    )}
                                />

                                <DetailItem
                                    label="Tax Amount"
                                    value={formatCurrency(
                                        selectedTransaction.tax_amount
                                    )}
                                />

                                <DetailItem
                                    label="Net Amount"
                                    value={formatCurrency(
                                        selectedTransaction.net_amount
                                    )}
                                />

                                <DetailItem
                                    label="Approval Status"
                                    value={
                                        selectedTransaction.approval_status
                                    }
                                />

                                <DetailItem
                                    label="Payment Status"
                                    value={
                                        selectedTransaction.payment_status
                                    }
                                />

                                <DetailItem
                                    label="Reference"
                                    value={
                                        selectedTransaction.reference_number
                                    }
                                />
                            </div>

                            {selectedTransaction.notes && (
                                <div className="detail-notes">
                                    <span>
                                        Notes
                                    </span>

                                    <p>
                                        {
                                            selectedTransaction.notes
                                        }
                                    </p>
                                </div>
                            )}

                        </div>

                        {/* DETAIL FIXED ACTIONS */}

                        <div className="detail-actions">
                            <button
                                type="button"
                                className="modal-cancel-btn"
                                onClick={() =>
                                    setSelectedTransaction(
                                        null
                                    )
                                }
                            >
                                Close
                            </button>

                            {canManageTransactions && (
                                <button
                                    type="button"
                                    className="modal-save-btn"
                                    onClick={() => {
                                        openEditModal(
                                            selectedTransaction
                                        );

                                        setSelectedTransaction(
                                            null
                                        );
                                    }}
                                >
                                    <Pencil size={16} />
                                    Edit Transaction
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* =====================================================
                VOID CONFIRMATION
            ===================================================== */}

            {transactionToDelete && (
                <div
                    className="transaction-confirm-backdrop transaction-local-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeDeleteConfirmation();
                        }
                    }}
                >
                    <div
                        className="transaction-confirm-box"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="confirm-icon danger">
                            <Trash2 size={24} />
                        </div>

                        <div className="confirm-content">
                            <span className="confirm-kicker">
                                Financial Record
                            </span>

                            <h2>
                                Void this transaction?
                            </h2>

                            <p>
                                You are about to void{" "}
                                <strong>
                                    {
                                        transactionToDelete.transaction_number
                                    }
                                </strong>
                                . It will be removed from
                                the active list while its
                                audit history remains
                                preserved.
                            </p>
                        </div>

                        <div className="confirm-record">
                            <div>
                                <span>
                                    Transaction
                                </span>

                                <strong>
                                    {
                                        transactionToDelete.description
                                    }
                                </strong>
                            </div>

                            <strong>
                                {formatCurrency(
                                    transactionToDelete.amount
                                )}
                            </strong>
                        </div>

                        <div className="confirm-actions">
                            <button
                                type="button"
                                className="modal-cancel-btn"
                                onClick={
                                    closeDeleteConfirmation
                                }
                                disabled={
                                    deleteLoading
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="danger-confirm-btn"
                                onClick={
                                    confirmDelete
                                }
                                disabled={
                                    deleteLoading
                                }
                            >
                                {deleteLoading ? (
                                    <Loader2
                                        size={17}
                                        className="spin"
                                    />
                                ) : (
                                    <Trash2 size={17} />
                                )}

                                {deleteLoading
                                    ? "Processing..."
                                    : "Void Transaction"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

/* =========================================================
   COMPONENTS
========================================================= */

function SummaryCard({
    label,
    value,
    helper,
    icon: Icon,
    type,
}) {
    return (
        <div
            className={`transaction-summary-card ${type}`}
        >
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

function FilterField({
    label,
    children,
}) {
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
                full
                    ? "form-field-full"
                    : ""
            }`}
        >
            <span>
                {label}

                {required && (
                    <em>*</em>
                )}
            </span>

            {children}
        </label>
    );
}

function StatusBadge({
    status,
}) {
    const className =
        String(status)
            .toLowerCase()
            .replace(
                /\s+/g,
                "-"
            );

    return (
        <span
            className={`status-badge ${className}`}
        >
            <span />
            {status}
        </span>
    );
}

function DetailItem({
    label,
    value,
}) {
    return (
        <div className="detail-item">
            <span>{label}</span>

            <strong>
                {value || "—"}
            </strong>
        </div>
    );
}

export default Transactions;