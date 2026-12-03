import { useMemo, useState } from "react";
import {
    AlertCircle,
    ArrowDownRight,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    CircleDollarSign,
    Clock3,
    Edit3,
    Eye,
    FileText,
    Filter,
    MoreHorizontal,
    Plus,
    Receipt,
    Search,
    ShieldCheck,
    Trash2,
    TrendingUp,
    X,
} from "lucide-react";

import "./TaxCentre.css";

const initialTaxRecords = [
    {
        id: 1,
        period: "November 2026",
        taxType: "Income Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 4850000,
        taxableExpenses: 1920000,
        taxRate: 29,
        estimatedTax: 849700,
        paidAmount: 700000,
        dueDate: "2026-12-20",
        status: "Pending",
        reference: "TAX-2026-11-001",
        notes: "Monthly corporate income tax provision.",
        createdAt: "2026-11-30",
    },
    {
        id: 2,
        period: "October 2026",
        taxType: "Sales Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 3200000,
        taxableExpenses: 860000,
        taxRate: 18,
        estimatedTax: 421200,
        paidAmount: 421200,
        dueDate: "2026-11-15",
        status: "Paid",
        reference: "TAX-2026-10-002",
        notes: "Sales tax liability settled for the period.",
        createdAt: "2026-10-31",
    },
    {
        id: 3,
        period: "September 2026",
        taxType: "Withholding Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 2100000,
        taxableExpenses: 520000,
        taxRate: 15,
        estimatedTax: 237000,
        paidAmount: 0,
        dueDate: "2026-10-20",
        status: "Overdue",
        reference: "TAX-2026-09-003",
        notes: "Withholding tax requires reconciliation.",
        createdAt: "2026-09-30",
    },
    {
        id: 4,
        period: "August 2026",
        taxType: "Income Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 3980000,
        taxableExpenses: 1450000,
        taxRate: 29,
        estimatedTax: 733700,
        paidAmount: 733700,
        dueDate: "2026-09-20",
        status: "Paid",
        reference: "TAX-2026-08-004",
        notes: "Monthly tax provision fully settled.",
        createdAt: "2026-08-31",
    },
    {
        id: 5,
        period: "July 2026",
        taxType: "Sales Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 2780000,
        taxableExpenses: 710000,
        taxRate: 18,
        estimatedTax: 372600,
        paidAmount: 250000,
        dueDate: "2026-08-15",
        status: "Pending",
        reference: "TAX-2026-07-005",
        notes: "Partial payment received.",
        createdAt: "2026-07-31",
    },
    {
        id: 6,
        period: "June 2026",
        taxType: "Withholding Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 1850000,
        taxableExpenses: 430000,
        taxRate: 15,
        estimatedTax: 213000,
        paidAmount: 213000,
        dueDate: "2026-07-20",
        status: "Paid",
        reference: "TAX-2026-06-006",
        notes: "Quarter-end withholding reconciliation completed.",
        createdAt: "2026-06-30",
    },
    {
        id: 7,
        period: "May 2026",
        taxType: "Income Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 3410000,
        taxableExpenses: 1290000,
        taxRate: 29,
        estimatedTax: 614800,
        paidAmount: 500000,
        dueDate: "2026-06-20",
        status: "Pending",
        reference: "TAX-2026-05-007",
        notes: "Remaining balance pending settlement.",
        createdAt: "2026-05-31",
    },
    {
        id: 8,
        period: "April 2026",
        taxType: "Sales Tax",
        jurisdiction: "Pakistan",
        taxableIncome: 2950000,
        taxableExpenses: 620000,
        taxRate: 18,
        estimatedTax: 419400,
        paidAmount: 419400,
        dueDate: "2026-05-15",
        status: "Paid",
        reference: "TAX-2026-04-008",
        notes: "Sales tax filing completed.",
        createdAt: "2026-04-30",
    },
];

const emptyForm = {
    period: "",
    taxType: "Income Tax",
    jurisdiction: "Pakistan",
    taxableIncome: "",
    taxableExpenses: "",
    taxRate: "29",
    paidAmount: "",
    dueDate: "",
    status: "Pending",
    reference: "",
    notes: "",
};

const currencyFormatter = new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
});

const formatCurrency = (value) => {
    return `PKR ${currencyFormatter.format(Number(value || 0))}`;
};

const formatDate = (value) => {
    if (!value) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(`${value}T00:00:00`));
};

const getBalance = (record) => {
    return Math.max(
        Number(record.estimatedTax || 0) -
            Number(record.paidAmount || 0),
        0
    );
};

const getTaxableBase = (record) => {
    return Math.max(
        Number(record.taxableIncome || 0) -
            Number(record.taxableExpenses || 0),
        0
    );
};

function TaxCentre() {
    const [records, setRecords] = useState(initialTaxRecords);

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [periodFilter, setPeriodFilter] = useState("All");

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [viewingRecord, setViewingRecord] = useState(null);
    const [deletingRecord, setDeletingRecord] = useState(null);

    const [formData, setFormData] = useState(emptyForm);

    const filteredRecords = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return records.filter((record) => {
            const matchesSearch =
                !normalizedSearch ||
                record.period.toLowerCase().includes(normalizedSearch) ||
                record.taxType.toLowerCase().includes(normalizedSearch) ||
                record.jurisdiction
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                record.reference.toLowerCase().includes(normalizedSearch);

            const matchesType =
                typeFilter === "All" || record.taxType === typeFilter;

            const matchesStatus =
                statusFilter === "All" || record.status === statusFilter;

            const matchesPeriod =
                periodFilter === "All" ||
                record.period === periodFilter;

            return (
                matchesSearch &&
                matchesType &&
                matchesStatus &&
                matchesPeriod
            );
        });
    }, [records, search, typeFilter, statusFilter, periodFilter]);

    const summary = useMemo(() => {
        const totalEstimated = records.reduce(
            (sum, record) => sum + Number(record.estimatedTax || 0),
            0
        );

        const totalPaid = records.reduce(
            (sum, record) => sum + Number(record.paidAmount || 0),
            0
        );

        const totalOutstanding = records.reduce(
            (sum, record) => sum + getBalance(record),
            0
        );

        const taxableIncome = records.reduce(
            (sum, record) => sum + Number(record.taxableIncome || 0),
            0
        );

        const pending = records.filter(
            (record) => record.status === "Pending"
        ).length;

        const overdue = records.filter(
            (record) => record.status === "Overdue"
        ).length;

        const paid = records.filter(
            (record) => record.status === "Paid"
        ).length;

        return {
            totalEstimated,
            totalPaid,
            totalOutstanding,
            taxableIncome,
            pending,
            overdue,
            paid,
        };
    }, [records]);

    const periods = useMemo(() => {
        return [...new Set(records.map((record) => record.period))];
    }, [records]);

    const openCreateModal = () => {
        setFormData(emptyForm);
        setEditingRecord(null);
        setShowCreateModal(true);
    };

    const openEditModal = (record) => {
        setEditingRecord(record);

        setFormData({
            period: record.period,
            taxType: record.taxType,
            jurisdiction: record.jurisdiction,
            taxableIncome: record.taxableIncome,
            taxableExpenses: record.taxableExpenses,
            taxRate: record.taxRate,
            paidAmount: record.paidAmount,
            dueDate: record.dueDate,
            status: record.status,
            reference: record.reference,
            notes: record.notes,
        });

        setShowCreateModal(true);
    };

    const closeFormModal = () => {
        setShowCreateModal(false);
        setEditingRecord(null);
        setFormData(emptyForm);
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const calculateEstimatedTax = () => {
        const taxableBase = Math.max(
            Number(formData.taxableIncome || 0) -
                Number(formData.taxableExpenses || 0),
            0
        );

        return Math.round(
            taxableBase * (Number(formData.taxRate || 0) / 100)
        );
    };

    const handleSaveRecord = (event) => {
        event.preventDefault();

        const estimatedTax = calculateEstimatedTax();

        const normalizedRecord = {
            period: formData.period || "Unspecified Period",
            taxType: formData.taxType,
            jurisdiction: formData.jurisdiction || "Pakistan",
            taxableIncome: Number(formData.taxableIncome || 0),
            taxableExpenses: Number(formData.taxableExpenses || 0),
            taxRate: Number(formData.taxRate || 0),
            estimatedTax,
            paidAmount: Number(formData.paidAmount || 0),
            dueDate: formData.dueDate,
            status: formData.status,
            reference:
                formData.reference ||
                `TAX-${new Date().getFullYear()}-${Date.now()
                    .toString()
                    .slice(-4)}`,
            notes: formData.notes || "",
            createdAt:
                editingRecord?.createdAt ||
                new Date().toISOString().slice(0, 10),
        };

        if (editingRecord) {
            setRecords((current) =>
                current.map((record) =>
                    record.id === editingRecord.id
                        ? {
                              ...normalizedRecord,
                              id: record.id,
                          }
                        : record
                )
            );
        } else {
            setRecords((current) => [
                {
                    ...normalizedRecord,
                    id: Date.now(),
                },
                ...current,
            ]);
        }

        closeFormModal();
    };

    const handleDeleteRecord = () => {
        if (!deletingRecord) return;

        setRecords((current) =>
            current.filter(
                (record) => record.id !== deletingRecord.id
            )
        );

        setDeletingRecord(null);
    };

    const clearFilters = () => {
        setSearch("");
        setTypeFilter("All");
        setStatusFilter("All");
        setPeriodFilter("All");
    };

    const hasActiveFilters =
        search ||
        typeFilter !== "All" ||
        statusFilter !== "All" ||
        periodFilter !== "All";

    return (
        <section className="tax-page">
            <div className="tax-background-orb tax-orb-one" />
            <div className="tax-background-orb tax-orb-two" />

            <div className="tax-container">
                <header className="tax-hero">
                    <div>
                        <div className="tax-eyebrow">
                            <ShieldCheck size={15} />
                            Financial Compliance
                        </div>

                        <h1>Tax Centre</h1>

                        <p>
                            Monitor tax exposure, liabilities, payments
                            and reporting periods from one executive
                            workspace.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="tax-primary-button"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        Add Tax Record
                    </button>
                </header>

                <div className="tax-kpi-grid">
                    <article className="tax-kpi-card tax-kpi-primary">
                        <div className="tax-kpi-icon">
                            <CircleDollarSign size={21} />
                        </div>

                        <div className="tax-kpi-content">
                            <span>Estimated Tax</span>
                            <strong>
                                {formatCurrency(
                                    summary.totalEstimated
                                )}
                            </strong>

                            <small>
                                <TrendingUp size={13} />
                                Across all recorded periods
                            </small>
                        </div>
                    </article>

                    <article className="tax-kpi-card">
                        <div className="tax-kpi-icon success">
                            <CheckCircle2 size={21} />
                        </div>

                        <div className="tax-kpi-content">
                            <span>Tax Paid</span>
                            <strong>
                                {formatCurrency(summary.totalPaid)}
                            </strong>

                            <small>
                                {summary.paid} settled record
                                {summary.paid === 1 ? "" : "s"}
                            </small>
                        </div>
                    </article>

                    <article className="tax-kpi-card">
                        <div className="tax-kpi-icon warning">
                            <Clock3 size={21} />
                        </div>

                        <div className="tax-kpi-content">
                            <span>Outstanding Liability</span>
                            <strong>
                                {formatCurrency(
                                    summary.totalOutstanding
                                )}
                            </strong>

                            <small>
                                {summary.pending} pending liability
                                {summary.pending === 1 ? "" : "ies"}
                            </small>
                        </div>
                    </article>

                    <article className="tax-kpi-card">
                        <div className="tax-kpi-icon danger">
                            <AlertCircle size={21} />
                        </div>

                        <div className="tax-kpi-content">
                            <span>Overdue Records</span>
                            <strong>{summary.overdue}</strong>

                            <small>
                                Requires immediate review
                            </small>
                        </div>
                    </article>
                </div>

                <div className="tax-secondary-grid">
                    <article className="tax-metric-card">
                        <div className="tax-metric-heading">
                            <div>
                                <span>Taxable Income</span>
                                <strong>
                                    {formatCurrency(
                                        summary.taxableIncome
                                    )}
                                </strong>
                            </div>

                            <div className="tax-metric-icon">
                                <ArrowUpRight size={18} />
                            </div>
                        </div>

                        <div className="tax-progress">
                            <span
                                style={{
                                    width: `${
                                        summary.taxableIncome > 0
                                            ? Math.min(
                                                  100,
                                                  (summary.totalEstimated /
                                                      summary.taxableIncome) *
                                                      100
                                              )
                                            : 0
                                    }%`,
                                }}
                            />
                        </div>

                        <div className="tax-metric-footer">
                            <span>Estimated tax exposure</span>
                            <strong>
                                {summary.taxableIncome > 0
                                    ? (
                                          (summary.totalEstimated /
                                              summary.taxableIncome) *
                                          100
                                      ).toFixed(1)
                                    : "0.0"}
                                %
                            </strong>
                        </div>
                    </article>

                    <article className="tax-metric-card">
                        <div className="tax-metric-heading">
                            <div>
                                <span>Settlement Coverage</span>
                                <strong>
                                    {summary.totalEstimated > 0
                                        ? (
                                              (summary.totalPaid /
                                                  summary.totalEstimated) *
                                              100
                                          ).toFixed(1)
                                        : "0.0"}
                                    %
                                </strong>
                            </div>

                            <div className="tax-metric-icon green">
                                <Receipt size={18} />
                            </div>
                        </div>

                        <div className="tax-progress">
                            <span
                                style={{
                                    width: `${
                                        summary.totalEstimated > 0
                                            ? Math.min(
                                                  100,
                                                  (summary.totalPaid /
                                                      summary.totalEstimated) *
                                                      100
                                              )
                                            : 0
                                    }%`,
                                }}
                            />
                        </div>

                        <div className="tax-metric-footer">
                            <span>Paid against estimated liability</span>
                            <strong>
                                {formatCurrency(summary.totalPaid)}
                            </strong>
                        </div>
                    </article>

                    <article className="tax-metric-card">
                        <div className="tax-metric-heading">
                            <div>
                                <span>Open Exposure</span>
                                <strong>
                                    {formatCurrency(
                                        summary.totalOutstanding
                                    )}
                                </strong>
                            </div>

                            <div className="tax-metric-icon orange">
                                <ArrowDownRight size={18} />
                            </div>
                        </div>

                        <div className="tax-exposure-strip">
                            <span />
                            <span />
                            <span />
                        </div>

                        <div className="tax-metric-footer">
                            <span>Pending + overdue balance</span>
                            <strong>
                                {summary.pending + summary.overdue}
                            </strong>
                        </div>
                    </article>
                </div>

                <section className="tax-table-card">
                    <div className="tax-table-header">
                        <div>
                            <div className="tax-section-label">
                                <FileText size={15} />
                                Tax Register
                            </div>

                            <h2>Tax Records</h2>

                            <p>
                                Review and manage tax liabilities by
                                period, type and payment status.
                            </p>
                        </div>

                        <div className="tax-record-count">
                            {filteredRecords.length} record
                            {filteredRecords.length === 1 ? "" : "s"}
                        </div>
                    </div>

                    <div className="tax-filter-bar">
                        <div className="tax-search-box">
                            <Search size={17} />

                            <input
                                type="text"
                                placeholder="Search period, tax type or reference..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    aria-label="Clear search"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        <div className="tax-select-wrap">
                            <Filter size={15} />

                            <select
                                value={typeFilter}
                                onChange={(event) =>
                                    setTypeFilter(event.target.value)
                                }
                            >
                                <option value="All">All Tax Types</option>
                                <option value="Income Tax">
                                    Income Tax
                                </option>
                                <option value="Sales Tax">
                                    Sales Tax
                                </option>
                                <option value="Withholding Tax">
                                    Withholding Tax
                                </option>
                            </select>

                            <ChevronDown size={14} />
                        </div>

                        <div className="tax-select-wrap">
                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <option value="All">
                                    All Statuses
                                </option>
                                <option value="Paid">Paid</option>
                                <option value="Pending">
                                    Pending
                                </option>
                                <option value="Overdue">
                                    Overdue
                                </option>
                            </select>

                            <ChevronDown size={14} />
                        </div>

                        <div className="tax-select-wrap">
                            <CalendarDays size={15} />

                            <select
                                value={periodFilter}
                                onChange={(event) =>
                                    setPeriodFilter(event.target.value)
                                }
                            >
                                <option value="All">
                                    All Periods
                                </option>

                                {periods.map((period) => (
                                    <option
                                        key={period}
                                        value={period}
                                    >
                                        {period}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown size={14} />
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="tax-clear-button"
                                onClick={clearFilters}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="tax-table-wrap">
                        <table className="tax-table">
                            <thead>
                                <tr>
                                    <th>Period</th>
                                    <th>Tax Type</th>
                                    <th>Taxable Base</th>
                                    <th>Rate</th>
                                    <th>Estimated Tax</th>
                                    <th>Paid</th>
                                    <th>Balance</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                    <th />
                                </tr>
                            </thead>

                            <tbody>
                                {filteredRecords.map((record) => {
                                    const balance =
                                        getBalance(record);

                                    return (
                                        <tr key={record.id}>
                                            <td>
                                                <div className="tax-period-cell">
                                                    <strong>
                                                        {record.period}
                                                    </strong>

                                                    <span>
                                                        {
                                                            record.reference
                                                        }
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="tax-type-pill">
                                                    {record.taxType}
                                                </span>
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatCurrency(
                                                        getTaxableBase(
                                                            record
                                                        )
                                                    )}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="tax-rate">
                                                    {record.taxRate}%
                                                </span>
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatCurrency(
                                                        record.estimatedTax
                                                    )}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="tax-paid-value">
                                                    {formatCurrency(
                                                        record.paidAmount
                                                    )}
                                                </span>
                                            </td>

                                            <td>
                                                <strong
                                                    className={
                                                        balance > 0
                                                            ? "tax-balance-open"
                                                            : "tax-balance-clear"
                                                    }
                                                >
                                                    {formatCurrency(
                                                        balance
                                                    )}
                                                </strong>
                                            </td>

                                            <td>
                                                <span className="tax-due-date">
                                                    {formatDate(
                                                        record.dueDate
                                                    )}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`tax-status tax-status-${record.status.toLowerCase()}`}
                                                >
                                                    <span />
                                                    {record.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="tax-row-actions">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setViewingRecord(
                                                                record
                                                            )
                                                        }
                                                        title="View details"
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                record
                                                            )
                                                        }
                                                        title="Edit record"
                                                    >
                                                        <Edit3
                                                            size={16}
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="danger"
                                                        onClick={() =>
                                                            setDeletingRecord(
                                                                record
                                                            )
                                                        }
                                                        title="Delete record"
                                                    >
                                                        <Trash2
                                                            size={16}
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="More options"
                                                    >
                                                        <MoreHorizontal
                                                            size={17}
                                                        />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {filteredRecords.length === 0 && (
                            <div className="tax-empty-state">
                                <div className="tax-empty-icon">
                                    <FileText size={25} />
                                </div>

                                <h3>No tax records found</h3>

                                <p>
                                    Try changing your filters or add
                                    a new tax record.
                                </p>

                                <button
                                    type="button"
                                    onClick={clearFilters}
                                >
                                    Reset Filters
                                </button>
                            </div>
                        )}
                    </div>
                </section>

                <section className="tax-bottom-grid">
                    <article className="tax-insight-card">
                        <div className="tax-insight-icon">
                            <ShieldCheck size={20} />
                        </div>

                        <div>
                            <span>Compliance Overview</span>
                            <h3>
                                {summary.overdue === 0
                                    ? "All tax periods are currently on track."
                                    : `${summary.overdue} overdue record${
                                          summary.overdue === 1
                                              ? ""
                                              : "s"
                                      } require attention.`}
                            </h3>

                            <p>
                                Keep tax records reconciled with
                                transaction data and supporting
                                documentation before filing.
                            </p>
                        </div>
                    </article>

                    <article className="tax-alert-card">
                        <div className="tax-alert-header">
                            <div className="tax-alert-icon">
                                <AlertCircle size={19} />
                            </div>

                            <div>
                                <span>Liability Watch</span>
                                <strong>
                                    {formatCurrency(
                                        summary.totalOutstanding
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="tax-alert-list">
                            <div>
                                <span>Pending</span>
                                <strong>
                                    {summary.pending}
                                </strong>
                            </div>

                            <div>
                                <span>Overdue</span>
                                <strong>
                                    {summary.overdue}
                                </strong>
                            </div>

                            <div>
                                <span>Paid</span>
                                <strong>{summary.paid}</strong>
                            </div>
                        </div>
                    </article>
                </section>
            </div>

            {showCreateModal && (
                <div
                    className="tax-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeFormModal();
                        }
                    }}
                >
                    <div className="tax-modal tax-form-modal">
                        <div className="tax-modal-header">
                            <div>
                                <span className="tax-modal-eyebrow">
                                    Tax Register
                                </span>

                                <h2>
                                    {editingRecord
                                        ? "Edit Tax Record"
                                        : "Add Tax Record"}
                                </h2>

                                <p>
                                    Enter the period, taxable values
                                    and settlement information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeFormModal}
                                aria-label="Close modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form
                            className="tax-form"
                            onSubmit={handleSaveRecord}
                        >
                            <div className="tax-form-grid">
                                <label>
                                    <span>Tax Period</span>
                                    <input
                                        name="period"
                                        value={formData.period}
                                        onChange={handleFormChange}
                                        placeholder="e.g. December 2026"
                                        required
                                    />
                                </label>

                                <label>
                                    <span>Tax Type</span>
                                    <select
                                        name="taxType"
                                        value={formData.taxType}
                                        onChange={handleFormChange}
                                    >
                                        <option>
                                            Income Tax
                                        </option>
                                        <option>
                                            Sales Tax
                                        </option>
                                        <option>
                                            Withholding Tax
                                        </option>
                                    </select>
                                </label>

                                <label>
                                    <span>Jurisdiction</span>
                                    <input
                                        name="jurisdiction"
                                        value={
                                            formData.jurisdiction
                                        }
                                        onChange={handleFormChange}
                                        placeholder="Pakistan"
                                    />
                                </label>

                                <label>
                                    <span>Tax Rate (%)</span>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        name="taxRate"
                                        value={formData.taxRate}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </label>

                                <label>
                                    <span>Taxable Income</span>
                                    <input
                                        type="number"
                                        min="0"
                                        name="taxableIncome"
                                        value={
                                            formData.taxableIncome
                                        }
                                        onChange={handleFormChange}
                                        placeholder="0"
                                        required
                                    />
                                </label>

                                <label>
                                    <span>Taxable Expenses</span>
                                    <input
                                        type="number"
                                        min="0"
                                        name="taxableExpenses"
                                        value={
                                            formData.taxableExpenses
                                        }
                                        onChange={handleFormChange}
                                        placeholder="0"
                                    />
                                </label>

                                <label>
                                    <span>Paid Amount</span>
                                    <input
                                        type="number"
                                        min="0"
                                        name="paidAmount"
                                        value={formData.paidAmount}
                                        onChange={handleFormChange}
                                        placeholder="0"
                                    />
                                </label>

                                <label>
                                    <span>Due Date</span>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={formData.dueDate}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </label>

                                <label>
                                    <span>Status</span>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleFormChange}
                                    >
                                        <option value="Pending">
                                            Pending
                                        </option>
                                        <option value="Paid">
                                            Paid
                                        </option>
                                        <option value="Overdue">
                                            Overdue
                                        </option>
                                    </select>
                                </label>

                                <label>
                                    <span>Reference</span>
                                    <input
                                        name="reference"
                                        value={formData.reference}
                                        onChange={handleFormChange}
                                        placeholder="Auto-generated if empty"
                                    />
                                </label>

                                <label className="tax-form-full">
                                    <span>Notes</span>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleFormChange}
                                        placeholder="Add reconciliation or compliance notes..."
                                        rows="4"
                                    />
                                </label>
                            </div>

                            <div className="tax-calculation-preview">
                                <div>
                                    <span>Taxable Base</span>
                                    <strong>
                                        {formatCurrency(
                                            Math.max(
                                                Number(
                                                    formData.taxableIncome ||
                                                        0
                                                ) -
                                                    Number(
                                                        formData.taxableExpenses ||
                                                            0
                                                    ),
                                                0
                                            )
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>Estimated Tax</span>
                                    <strong>
                                        {formatCurrency(
                                            calculateEstimatedTax()
                                        )}
                                    </strong>
                                </div>
                            </div>

                            <div className="tax-modal-actions">
                                <button
                                    type="button"
                                    className="tax-secondary-button"
                                    onClick={closeFormModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="tax-primary-button"
                                >
                                    <CheckCircle2 size={17} />
                                    {editingRecord
                                        ? "Save Changes"
                                        : "Create Record"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewingRecord && (
                <div
                    className="tax-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setViewingRecord(null);
                        }
                    }}
                >
                    <div className="tax-modal tax-details-modal">
                        <div className="tax-modal-header">
                            <div>
                                <span className="tax-modal-eyebrow">
                                    Tax Record
                                </span>

                                <h2>
                                    {viewingRecord.period}
                                </h2>

                                <p>
                                    {viewingRecord.reference}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setViewingRecord(null)
                                }
                                aria-label="Close modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="tax-detail-status-row">
                            <span className="tax-type-pill">
                                {viewingRecord.taxType}
                            </span>

                            <span
                                className={`tax-status tax-status-${viewingRecord.status.toLowerCase()}`}
                            >
                                <span />
                                {viewingRecord.status}
                            </span>
                        </div>

                        <div className="tax-details-grid">
                            <div>
                                <span>Jurisdiction</span>
                                <strong>
                                    {viewingRecord.jurisdiction}
                                </strong>
                            </div>

                            <div>
                                <span>Tax Rate</span>
                                <strong>
                                    {viewingRecord.taxRate}%
                                </strong>
                            </div>

                            <div>
                                <span>Taxable Income</span>
                                <strong>
                                    {formatCurrency(
                                        viewingRecord.taxableIncome
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Taxable Expenses</span>
                                <strong>
                                    {formatCurrency(
                                        viewingRecord.taxableExpenses
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Taxable Base</span>
                                <strong>
                                    {formatCurrency(
                                        getTaxableBase(
                                            viewingRecord
                                        )
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Estimated Tax</span>
                                <strong>
                                    {formatCurrency(
                                        viewingRecord.estimatedTax
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Paid Amount</span>
                                <strong>
                                    {formatCurrency(
                                        viewingRecord.paidAmount
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Outstanding</span>
                                <strong>
                                    {formatCurrency(
                                        getBalance(viewingRecord)
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Due Date</span>
                                <strong>
                                    {formatDate(
                                        viewingRecord.dueDate
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="tax-detail-notes">
                            <span>Notes</span>
                            <p>
                                {viewingRecord.notes ||
                                    "No notes were added for this record."}
                            </p>
                        </div>

                        <div className="tax-modal-actions">
                            <button
                                type="button"
                                className="tax-secondary-button"
                                onClick={() =>
                                    setViewingRecord(null)
                                }
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="tax-primary-button"
                                onClick={() => {
                                    setViewingRecord(null);
                                    openEditModal(
                                        viewingRecord
                                    );
                                }}
                            >
                                <Edit3 size={17} />
                                Edit Record
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deletingRecord && (
                <div
                    className="tax-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setDeletingRecord(null);
                        }
                    }}
                >
                    <div className="tax-modal tax-delete-modal">
                        <div className="tax-delete-icon">
                            <Trash2 size={23} />
                        </div>

                        <h2>Delete Tax Record?</h2>

                        <p>
                            This will remove{" "}
                            <strong>
                                {deletingRecord.period}
                            </strong>{" "}
                            from the local tax register. This
                            action cannot be undone.
                        </p>

                        <div className="tax-modal-actions">
                            <button
                                type="button"
                                className="tax-secondary-button"
                                onClick={() =>
                                    setDeletingRecord(null)
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="tax-danger-button"
                                onClick={handleDeleteRecord}
                            >
                                <Trash2 size={17} />
                                Delete Record
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default TaxCentre;