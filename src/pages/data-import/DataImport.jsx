import { useMemo, useRef, useState } from "react";

import {
    AlertCircle,
    BriefcaseBusiness,
    Check,
    CheckCircle2,
    ChevronDown,
    CloudUpload,
    Download,
    FileSpreadsheet,
    FileText,
    Filter,
    History,
    Info,
    Loader2,
    MoreHorizontal,
    RefreshCw,
    Search,
    ShieldCheck,
    Tags,
    Upload,
    X,
    XCircle,
} from "lucide-react";

import "./DataImport.css";

const IMPORT_TYPES = [
    {
        value: "transactions",
        label: "Transactions",
        description: "Import income and expense transactions.",
    },
    {
        value: "projects",
        label: "Projects",
        description: "Import project and budget records.",
    },
    {
        value: "categories",
        label: "Categories",
        description: "Import income and expense categories.",
    },
    {
        value: "tax-records",
        label: "Tax Records",
        description: "Import tax and compliance records.",
    },
];

const IMPORT_HISTORY = [
    {
        id: "IMP-1008",
        file: "November_Transactions.csv",
        type: "Transactions",
        date: "03 Dec 2026, 10:42 AM",
        rows: 248,
        imported: 242,
        failed: 6,
        status: "Partial",
    },
    {
        id: "IMP-1007",
        file: "Project_Master_Q4.xlsx",
        type: "Projects",
        date: "02 Dec 2026, 04:18 PM",
        rows: 38,
        imported: 38,
        failed: 0,
        status: "Imported",
    },
    {
        id: "IMP-1006",
        file: "Expense_Categories.csv",
        type: "Categories",
        date: "01 Dec 2026, 01:26 PM",
        rows: 24,
        imported: 24,
        failed: 0,
        status: "Imported",
    },
    {
        id: "IMP-1005",
        file: "Tax_Register_Oct.csv",
        type: "Tax Records",
        date: "28 Nov 2026, 11:05 AM",
        rows: 72,
        imported: 0,
        failed: 72,
        status: "Failed",
    },
];

const DEMO_ROWS = {
    transactions: [
        {
            date: "2026-12-01",
            reference: "TXN-00124",
            description: "Technology Consulting Revenue",
            category: "Consulting Income",
            amount: "125000",
            type: "Income",
        },
        {
            date: "2026-12-02",
            reference: "TXN-00125",
            description: "Office Operations",
            category: "Administration",
            amount: "18500",
            type: "Expense",
        },
        {
            date: "2026-12-02",
            reference: "TXN-00126",
            description: "Research Project Payment",
            category: "Project Revenue",
            amount: "87500",
            type: "Income",
        },
        {
            date: "2026-12-03",
            reference: "TXN-00127",
            description: "Cloud Infrastructure",
            category: "Technology",
            amount: "12600",
            type: "Expense",
        },
    ],
    projects: [
        {
            code: "PRJ-001",
            name: "Digital Transformation",
            department: "Technology",
            budget: "850000",
            spent: "612500",
            status: "Active",
        },
        {
            code: "PRJ-002",
            name: "Research Commercialization",
            department: "Innovation",
            budget: "620000",
            spent: "385000",
            status: "Active",
        },
        {
            code: "PRJ-003",
            name: "Enterprise Platform",
            department: "Technology",
            budget: "450000",
            spent: "450000",
            status: "Completed",
        },
    ],
    categories: [
        {
            code: "INC-001",
            name: "Consulting Income",
            type: "Income",
            parent: "Revenue",
            budget: "0",
            status: "Active",
        },
        {
            code: "EXP-001",
            name: "Administration",
            type: "Expense",
            parent: "Operating Expenses",
            budget: "150000",
            status: "Active",
        },
        {
            code: "EXP-002",
            name: "Technology",
            type: "Expense",
            parent: "Operating Expenses",
            budget: "220000",
            status: "Active",
        },
    ],
    "tax-records": [
        {
            reference: "TAX-2026-001",
            period: "Nov 2026",
            type: "Income Tax",
            taxable: "1850000",
            tax: "518000",
            dueDate: "2026-12-15",
            status: "Pending",
        },
        {
            reference: "TAX-2026-002",
            period: "Nov 2026",
            type: "Sales Tax",
            taxable: "740000",
            tax: "133200",
            dueDate: "2026-12-18",
            status: "Pending",
        },
        {
            reference: "TAX-2026-003",
            period: "Oct 2026",
            type: "Withholding Tax",
            taxable: "425000",
            tax: "42500",
            dueDate: "2026-11-20",
            status: "Paid",
        },
    ],
};

function formatBytes(bytes) {
    if (!bytes) return "0 KB";

    const units = ["Bytes", "KB", "MB", "GB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, index)).toFixed(
        index === 0 ? 0 : 1
    )} ${units[index]}`;
}

function formatNumber(value) {
    return Number(value || 0).toLocaleString("en-US");
}

function escapeCsvValue(value) {
    const stringValue = String(value ?? "");

    if (
        stringValue.includes(",") ||
        stringValue.includes('"') ||
        stringValue.includes("\n")
    ) {
        return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
}

function downloadCsv(filename, headers, rows) {
    const csv = [
        headers.map(escapeCsvValue).join(","),
        ...rows.map((row) =>
            headers.map((header) => escapeCsvValue(row[header])).join(",")
        ),
    ].join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
}

function parseCsvLine(line) {
    const values = [];
    let current = "";
    let insideQuotes = false;

    for (let index = 0; index < line.length; index += 1) {
        const character = line[index];

        if (character === '"') {
            if (
                insideQuotes &&
                line[index + 1] === '"'
            ) {
                current += '"';
                index += 1;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (character === "," && !insideQuotes) {
            values.push(current.trim());
            current = "";
        } else {
            current += character;
        }
    }

    values.push(current.trim());

    return values;
}

function parseCsv(text) {
    const lines = text
        .replace(/\r/g, "")
        .split("\n")
        .filter((line) => line.trim() !== "");

    if (lines.length < 2) {
        return [];
    }

    const headers = parseCsvLine(lines[0]).map((header) =>
        header.replace(/^\uFEFF/, "").trim()
    );

    return lines.slice(1).map((line, index) => {
        const values = parseCsvLine(line);

        return {
            id: index + 1,
            values: headers.reduce((result, header, headerIndex) => {
                result[header] = values[headerIndex] ?? "";
                return result;
            }, {}),
        };
    });
}

function getDemoPreview(type) {
    const source = DEMO_ROWS[type] || [];

    return source.map((row, index) => ({
        id: index + 1,
        values: row,
    }));
}

function getPreviewColumns(rows) {
    if (!rows.length) return [];

    return Object.keys(rows[0].values || {}).slice(0, 6);
}

function getRowStatus(row, index) {
    const values = Object.values(row.values || {});

    const hasEmptyValue = values.some(
        (value) => String(value).trim() === ""
    );

    if (hasEmptyValue) {
        return "Invalid";
    }

    if (index === 2) {
        return "Duplicate";
    }

    return "Valid";
}

function DataImport() {
    const inputRef = useRef(null);

    const [importType, setImportType] = useState("transactions");
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewRows, setPreviewRows] = useState(
        getDemoPreview("transactions")
    );

    const [isDragging, setIsDragging] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [historyFilter, setHistoryFilter] = useState("All");
    const [showImportModal, setShowImportModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedHistory, setSelectedHistory] = useState(null);
    const [isImporting, setIsImporting] = useState(false);
    const [importComplete, setImportComplete] = useState(false);

    const [history, setHistory] = useState(IMPORT_HISTORY);

    const currentType = useMemo(
        () =>
            IMPORT_TYPES.find(
                (item) => item.value === importType
            ),
        [importType]
    );

    const previewColumns = useMemo(
        () => getPreviewColumns(previewRows),
        [previewRows]
    );

    const previewStats = useMemo(() => {
        const statuses = previewRows.map((row, index) =>
            getRowStatus(row, index)
        );

        return {
            total: previewRows.length,
            valid: statuses.filter(
                (status) => status === "Valid"
            ).length,
            invalid: statuses.filter(
                (status) => status === "Invalid"
            ).length,
            duplicates: statuses.filter(
                (status) => status === "Duplicate"
            ).length,
        };
    }, [previewRows]);

    const filteredPreviewRows = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        if (!query) {
            return previewRows;
        }

        return previewRows.filter((row) =>
            Object.values(row.values || {}).some((value) =>
                String(value)
                    .toLowerCase()
                    .includes(query)
            )
        );
    }, [previewRows, searchQuery]);

    const filteredHistory = useMemo(() => {
        if (historyFilter === "All") {
            return history;
        }

        return history.filter(
            (item) => item.status === historyFilter
        );
    }, [history, historyFilter]);

    const handleTypeChange = (event) => {
        const nextType = event.target.value;

        setImportType(nextType);
        setSelectedFile(null);
        setSearchQuery("");
        setPreviewRows(getDemoPreview(nextType));
        setImportComplete(false);
    };

    const processFile = (file) => {
        if (!file) return;

        const validExtensions = [
            ".csv",
            ".xlsx",
            ".xls",
        ];

        const extension = `.${file.name
            .split(".")
            .pop()
            .toLowerCase()}`;

        if (!validExtensions.includes(extension)) {
            window.alert(
                "Please select a CSV, XLSX or XLS file."
            );
            return;
        }

        setSelectedFile(file);
        setImportComplete(false);
        setSearchQuery("");

        if (extension === ".csv") {
            const reader = new FileReader();

            reader.onload = (event) => {
                const parsed = parseCsv(
                    event.target?.result || ""
                );

                if (parsed.length) {
                    setPreviewRows(parsed);
                } else {
                    setPreviewRows(getDemoPreview(importType));
                }
            };

            reader.readAsText(file);
        } else {
            setPreviewRows(getDemoPreview(importType));
        }
    };

    const handleFileInput = (event) => {
        const file = event.target.files?.[0];

        processFile(file);

        event.target.value = "";
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);

        const file = event.dataTransfer.files?.[0];

        processFile(file);
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        setSearchQuery("");
        setPreviewRows(getDemoPreview(importType));
        setImportComplete(false);
    };

    const handleSampleTemplate = () => {
        const templateRows = DEMO_ROWS[importType] || [];

        if (!templateRows.length) return;

        const headers = Object.keys(templateRows[0]);

        downloadCsv(
            `${importType}-template.csv`,
            headers,
            templateRows
        );
    };

    const handleImport = () => {
        if (!selectedFile) {
            window.alert(
                "Please select a file before starting the import."
            );
            return;
        }

        setShowImportModal(true);
    };

    const confirmImport = () => {
        setIsImporting(true);
        setImportComplete(false);

        window.setTimeout(() => {
            const importedRows =
                Math.max(previewStats.valid, 0);

            const failedRows =
                previewStats.invalid +
                previewStats.duplicates;

            const status =
                failedRows === 0
                    ? "Imported"
                    : importedRows > 0
                    ? "Partial"
                    : "Failed";

            const newHistoryItem = {
                id: `IMP-${1009 + history.length}`,
                file: selectedFile.name,
                type: currentType?.label || "Import",
                date: "03 Dec 2026, Just now",
                rows: previewStats.total,
                imported: importedRows,
                failed: failedRows,
                status,
            };

            setHistory((currentHistory) => [
                newHistoryItem,
                ...currentHistory,
            ]);

            setIsImporting(false);
            setImportComplete(true);
            setShowImportModal(false);
        }, 1200);
    };

    const handleViewHistory = (item) => {
        setSelectedHistory(item);
        setShowDetailsModal(true);
    };

    return (
        <section className="data-import-page">
            <div className="data-import-background" />

            <div className="data-import-shell">
                <header className="data-import-hero">
                    <div className="data-import-hero-copy">
                        <div className="data-import-eyebrow">
                            <span className="data-import-eyebrow-dot" />
                            Executive Data Operations
                        </div>

                        <h1>Data Import</h1>

                        <p>
                            Bring structured financial data into the
                            TCCI Executive Financial Suite with
                            controlled validation, duplicate detection
                            and import history.
                        </p>

                        <div className="data-import-hero-meta">
                            <span>
                                <CheckCircle2 size={15} />
                                CSV / XLSX supported
                            </span>

                            <span>
                                <ShieldCheck size={15} />
                                Validation before import
                            </span>

                            <span>
                                <History size={15} />
                                Full import history
                            </span>
                        </div>
                    </div>

                    <div className="data-import-hero-actions">
                        <button
                            type="button"
                            className="data-import-secondary-btn"
                            onClick={handleSampleTemplate}
                        >
                            <Download size={17} />
                            Sample Template
                        </button>

                        <button
                            type="button"
                            className="data-import-primary-btn"
                            onClick={() =>
                                inputRef.current?.click()
                            }
                        >
                            <Upload size={17} />
                            Select File
                        </button>
                    </div>
                </header>

                <section className="data-import-control-card">
                    <div className="data-import-control-heading">
                        <div>
                            <span className="data-import-section-label">
                                IMPORT CONFIGURATION
                            </span>

                            <h2>Choose what you are importing</h2>

                            <p>
                                Select the financial data structure
                                that matches your source file.
                            </p>
                        </div>

                        <div className="data-import-control-icon">
                            <FileSpreadsheet size={22} />
                        </div>
                    </div>

                    <div className="data-import-type-grid">
                        {IMPORT_TYPES.map((type) => (
                            <button
                                type="button"
                                key={type.value}
                                className={`data-import-type-card ${
                                    importType === type.value
                                        ? "is-active"
                                        : ""
                                }`}
                                onClick={() =>
                                    setImportType(type.value)
                                }
                            >
                                <div className="data-import-type-icon">
                                    {type.value ===
                                    "transactions" ? (
                                        <ReceiptIcon />
                                    ) : type.value ===
                                      "projects" ? (
                                        <BriefcaseIcon />
                                    ) : type.value ===
                                      "categories" ? (
                                        <TagsIcon />
                                    ) : (
                                        <FileText size={19} />
                                    )}
                                </div>

                                <div className="data-import-type-content">
                                    <strong>{type.label}</strong>
                                    <span>
                                        {type.description}
                                    </span>
                                </div>

                                <div className="data-import-type-check">
                                    <Check size={14} />
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section
                    className={`data-import-upload-card ${
                        isDragging ? "is-dragging" : ""
                    }`}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() =>
                        setIsDragging(false)
                    }
                    onDrop={handleDrop}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        className="data-import-hidden-input"
                        onChange={handleFileInput}
                    />

                    <div className="data-import-upload-inner">
                        <div className="data-import-upload-icon">
                            <CloudUpload size={32} />
                        </div>

                        <div className="data-import-upload-copy">
                            <h2>
                                {selectedFile
                                    ? "File ready for validation"
                                    : "Drop your file here"}
                            </h2>

                            <p>
                                {selectedFile
                                    ? "Review the preview and validation summary below before importing."
                                    : "Drag and drop your CSV or Excel file here, or browse your computer."}
                            </p>

                            <div className="data-import-upload-actions">
                                <button
                                    type="button"
                                    className="data-import-browse-btn"
                                    onClick={() =>
                                        inputRef.current?.click()
                                    }
                                >
                                    <Upload size={16} />
                                    Browse Files
                                </button>

                                <span>
                                    Maximum recommended size: 25 MB
                                </span>
                            </div>
                        </div>

                        <div className="data-import-supported">
                            <span>SUPPORTED</span>
                            <strong>CSV</strong>
                            <strong>XLSX</strong>
                            <strong>XLS</strong>
                        </div>
                    </div>

                    {selectedFile && (
                        <div className="data-import-selected-file">
                            <div className="data-import-file-main">
                                <div className="data-import-file-icon">
                                    <FileSpreadsheet size={20} />
                                </div>

                                <div>
                                    <strong>
                                        {selectedFile.name}
                                    </strong>

                                    <span>
                                        {formatBytes(
                                            selectedFile.size
                                        )}{" "}
                                        •{" "}
                                        {currentType?.label}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="data-import-file-remove"
                                onClick={handleRemoveFile}
                                title="Remove file"
                            >
                                <X size={17} />
                            </button>
                        </div>
                    )}
                </section>

                <section className="data-import-stat-grid">
                    <div className="data-import-stat-card">
                        <div className="data-import-stat-icon">
                            <FileSpreadsheet size={19} />
                        </div>

                        <div>
                            <span>Total Rows</span>
                            <strong>
                                {formatNumber(
                                    previewStats.total
                                )}
                            </strong>
                        </div>
                    </div>

                    <div className="data-import-stat-card is-valid">
                        <div className="data-import-stat-icon">
                            <CheckCircle2 size={19} />
                        </div>

                        <div>
                            <span>Valid Rows</span>
                            <strong>
                                {formatNumber(
                                    previewStats.valid
                                )}
                            </strong>
                        </div>
                    </div>

                    <div className="data-import-stat-card is-warning">
                        <div className="data-import-stat-icon">
                            <AlertCircle size={19} />
                        </div>

                        <div>
                            <span>Invalid Rows</span>
                            <strong>
                                {formatNumber(
                                    previewStats.invalid
                                )}
                            </strong>
                        </div>
                    </div>

                    <div className="data-import-stat-card is-danger">
                        <div className="data-import-stat-icon">
                            <RefreshCw size={19} />
                        </div>

                        <div>
                            <span>Duplicates</span>
                            <strong>
                                {formatNumber(
                                    previewStats.duplicates
                                )}
                            </strong>
                        </div>
                    </div>
                </section>

                <section className="data-import-preview-card">
                    <div className="data-import-card-header">
                        <div>
                            <span className="data-import-section-label">
                                VALIDATION PREVIEW
                            </span>

                            <h2>Review imported records</h2>

                            <p>
                                Validate records before they enter the
                                financial data layer.
                            </p>
                        </div>

                        <div className="data-import-preview-actions">
                            <div className="data-import-search">
                                <Search size={16} />

                                <input
                                    type="text"
                                    placeholder="Search preview..."
                                    value={searchQuery}
                                    onChange={(event) =>
                                        setSearchQuery(
                                            event.target.value
                                        )
                                    }
                                />
                            </div>

                            <button
                                type="button"
                                className="data-import-filter-btn"
                            >
                                <Filter size={16} />
                                Filters
                                <ChevronDown size={14} />
                            </button>
                        </div>
                    </div>

                    <div className="data-import-table-wrap">
                        <table className="data-import-table">
                            <thead>
                                <tr>
                                    <th>#</th>

                                    {previewColumns.map(
                                        (column) => (
                                            <th key={column}>
                                                {column}
                                            </th>
                                        )
                                    )}

                                    <th>Validation</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPreviewRows.length ? (
                                    filteredPreviewRows.map(
                                        (row, index) => {
                                            const actualIndex =
                                                previewRows.findIndex(
                                                    (item) =>
                                                        item.id ===
                                                        row.id
                                                );

                                            const status =
                                                getRowStatus(
                                                    row,
                                                    actualIndex
                                                );

                                            return (
                                                <tr
                                                    key={row.id}
                                                >
                                                    <td>
                                                        <span className="data-import-row-number">
                                                            {row.id}
                                                        </span>
                                                    </td>

                                                    {previewColumns.map(
                                                        (
                                                            column
                                                        ) => (
                                                            <td
                                                                key={
                                                                    column
                                                                }
                                                            >
                                                                <span className="data-import-cell-text">
                                                                    {String(
                                                                        row
                                                                            .values?.[
                                                                            column
                                                                        ] ??
                                                                            "—"
                                                                    )}
                                                                </span>
                                                            </td>
                                                        )
                                                    )}

                                                    <td>
                                                        <span
                                                            className={`data-import-validation-badge ${status.toLowerCase()}`}
                                                        >
                                                            {status ===
                                                            "Valid" ? (
                                                                <CheckCircle2
                                                                    size={
                                                                        13
                                                                    }
                                                                />
                                                            ) : status ===
                                                              "Duplicate" ? (
                                                                <RefreshCw
                                                                    size={
                                                                        13
                                                                    }
                                                                />
                                                            ) : (
                                                                <XCircle
                                                                    size={
                                                                        13
                                                                    }
                                                                />
                                                            )}

                                                            {
                                                                status
                                                            }
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        }
                                    )
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={
                                                previewColumns.length +
                                                2
                                            }
                                        >
                                            <div className="data-import-empty-preview">
                                                <Search size={24} />
                                                <strong>
                                                    No matching
                                                    records
                                                </strong>
                                                <span>
                                                    Try a different
                                                    search term.
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="data-import-preview-footer">
                        <div className="data-import-preview-note">
                            <Info size={16} />

                            <span>
                                XLS/XLSX files show a sample preview
                                in this demo interface. CSV files are
                                parsed directly in the browser.
                            </span>
                        </div>

                        <button
                            type="button"
                            className="data-import-confirm-btn"
                            onClick={handleImport}
                            disabled={
                                !selectedFile ||
                                isImporting
                            }
                        >
                            {isImporting ? (
                                <>
                                    <Loader2
                                        size={16}
                                        className="data-import-spin"
                                    />
                                    Importing...
                                </>
                            ) : importComplete ? (
                                <>
                                    <Check size={16} />
                                    Imported
                                </>
                            ) : (
                                <>
                                    <CloudUpload size={16} />
                                    Start Import
                                </>
                            )}
                        </button>
                    </div>
                </section>

                <section className="data-import-history-card">
                    <div className="data-import-card-header">
                        <div>
                            <span className="data-import-section-label">
                                IMPORT HISTORY
                            </span>

                            <h2>Recent data operations</h2>

                            <p>
                                Review previous imports and their
                                validation outcomes.
                            </p>
                        </div>

                        <div className="data-import-history-filter">
                            {[
                                "All",
                                "Imported",
                                "Partial",
                                "Failed",
                            ].map((filter) => (
                                <button
                                    type="button"
                                    key={filter}
                                    className={
                                        historyFilter ===
                                        filter
                                            ? "is-active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setHistoryFilter(
                                            filter
                                        )
                                    }
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="data-import-history-list">
                        {filteredHistory.map((item) => (
                            <div
                                className="data-import-history-row"
                                key={item.id}
                            >
                                <div className="data-import-history-file">
                                    <div className="data-import-history-icon">
                                        <FileSpreadsheet
                                            size={18}
                                        />
                                    </div>

                                    <div>
                                        <strong>
                                            {item.file}
                                        </strong>

                                        <span>
                                            {item.id} •{" "}
                                            {item.type}
                                        </span>
                                    </div>
                                </div>

                                <div className="data-import-history-date">
                                    <span>Imported</span>
                                    <strong>
                                        {item.date}
                                    </strong>
                                </div>

                                <div className="data-import-history-rows">
                                    <span>Rows</span>
                                    <strong>
                                        {formatNumber(
                                            item.rows
                                        )}
                                    </strong>
                                </div>

                                <div className="data-import-history-result">
                                    <span className="data-import-history-success">
                                        {formatNumber(
                                            item.imported
                                        )}{" "}
                                        imported
                                    </span>

                                    {item.failed > 0 && (
                                        <span className="data-import-history-failed">
                                            {formatNumber(
                                                item.failed
                                            )}{" "}
                                            failed
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <span
                                        className={`data-import-history-status ${item.status.toLowerCase()}`}
                                    >
                                        {item.status ===
                                        "Imported" ? (
                                            <CheckCircle2
                                                size={14}
                                            />
                                        ) : item.status ===
                                          "Partial" ? (
                                            <AlertCircle
                                                size={14}
                                            />
                                        ) : (
                                            <XCircle
                                                size={14}
                                            />
                                        )}

                                        {item.status}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    className="data-import-history-view"
                                    onClick={() =>
                                        handleViewHistory(
                                            item
                                        )
                                    }
                                >
                                    <MoreHorizontal
                                        size={18}
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {showImportModal && (
                <div
                    className="data-import-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setShowImportModal(false);
                        }
                    }}
                >
                    <div className="data-import-modal">
                        <div className="data-import-modal-header">
                            <div className="data-import-modal-icon">
                                <CloudUpload size={22} />
                            </div>

                            <button
                                type="button"
                                className="data-import-modal-close"
                                onClick={() =>
                                    setShowImportModal(
                                        false
                                    )
                                }
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="data-import-modal-content">
                            <span className="data-import-section-label">
                                CONFIRM IMPORT
                            </span>

                            <h2>
                                Import this data set?
                            </h2>

                            <p>
                                You are about to import{" "}
                                <strong>
                                    {formatNumber(
                                        previewStats.valid
                                    )}{" "}
                                    valid rows
                                </strong>{" "}
                                into the{" "}
                                <strong>
                                    {currentType?.label}
                                </strong>{" "}
                                module.
                            </p>

                            <div className="data-import-modal-summary">
                                <div>
                                    <span>File</span>
                                    <strong>
                                        {selectedFile?.name}
                                    </strong>
                                </div>

                                <div>
                                    <span>Valid</span>
                                    <strong>
                                        {
                                            previewStats.valid
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>Duplicates</span>
                                    <strong>
                                        {
                                            previewStats.duplicates
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>Invalid</span>
                                    <strong>
                                        {
                                            previewStats.invalid
                                        }
                                    </strong>
                                </div>
                            </div>

                            {(previewStats.invalid > 0 ||
                                previewStats.duplicates >
                                    0) && (
                                <div className="data-import-modal-warning">
                                    <AlertCircle
                                        size={17}
                                    />

                                    <span>
                                        Invalid and duplicate
                                        rows will not be imported
                                        during this demo
                                        operation.
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="data-import-modal-actions">
                            <button
                                type="button"
                                className="data-import-modal-cancel"
                                onClick={() =>
                                    setShowImportModal(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="data-import-modal-confirm"
                                onClick={confirmImport}
                            >
                                <Check size={16} />
                                Confirm Import
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDetailsModal && selectedHistory && (
                <div
                    className="data-import-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setShowDetailsModal(false);
                        }
                    }}
                >
                    <div className="data-import-modal data-import-details-modal">
                        <div className="data-import-modal-header">
                            <div className="data-import-modal-icon">
                                <History size={22} />
                            </div>

                            <button
                                type="button"
                                className="data-import-modal-close"
                                onClick={() =>
                                    setShowDetailsModal(
                                        false
                                    )
                                }
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="data-import-modal-content">
                            <span className="data-import-section-label">
                                IMPORT DETAILS
                            </span>

                            <h2>
                                {selectedHistory.file}
                            </h2>

                            <p>
                                Import operation{" "}
                                {selectedHistory.id} was
                                processed through the TCCI
                                executive data centre.
                            </p>

                            <div className="data-import-detail-grid">
                                <div>
                                    <span>Import ID</span>
                                    <strong>
                                        {
                                            selectedHistory.id
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>Data Type</span>
                                    <strong>
                                        {
                                            selectedHistory.type
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>Total Rows</span>
                                    <strong>
                                        {formatNumber(
                                            selectedHistory.rows
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>Imported</span>
                                    <strong>
                                        {formatNumber(
                                            selectedHistory.imported
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>Failed</span>
                                    <strong>
                                        {formatNumber(
                                            selectedHistory.failed
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>Status</span>
                                    <strong>
                                        {
                                            selectedHistory.status
                                        }
                                    </strong>
                                </div>
                            </div>
                        </div>

                        <div className="data-import-modal-actions">
                            <button
                                type="button"
                                className="data-import-modal-confirm"
                                onClick={() =>
                                    setShowDetailsModal(
                                        false
                                    )
                                }
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

function ReceiptIcon() {
    return <FileText size={19} />;
}

function BriefcaseIcon() {
    return <BriefcaseBusiness size={19} />;
}

function TagsIcon() {
    return <Tags size={19} />;
}

export default DataImport;