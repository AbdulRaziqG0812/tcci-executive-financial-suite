import { useMemo, useState } from "react";
import {
    Bell,
    Building2,
    Check,
    ChevronRight,
    CircleDollarSign,
    FileText,
    Globe2,
    LockKeyhole,
    Mail,
    RotateCcw,
    Save,
    ShieldCheck,
    SlidersHorizontal,
    UserRound,
    X,
} from "lucide-react";

import "./Settings.css";

const INITIAL_SETTINGS = {
    companyName:
        "Technology Commercialization Centre International",
    companyShortName: "TCCI",
    tagline:
        "Transforming Research, Innovation & Technology into Impact.",
    fiscalYear: "January - December",
    baseCurrency: "PKR",
    currencyPosition: "Before amount",
    decimalPlaces: "2",
    dateFormat: "DD MMM YYYY",
    timezone: "Asia/Karachi",
    taxJurisdiction: "Pakistan",
    defaultTaxRate: "29",
    taxBasis: "Accrual",
    grossNetConvention: "Gross",
    emailNotifications: true,
    securityAlerts: true,
    reportNotifications: true,
    importNotifications: true,
    loginAlerts: true,
    sessionTimeout: "30 minutes",
    passwordExpiry: "90 days",
    twoFactorAuth: true,
    auditRetention: "365 days",
};

const SETTINGS_SECTIONS = [
    {
        id: "general",
        label: "General",
        description:
            "Company identity and regional preferences",
        icon: Building2,
    },
    {
        id: "financial",
        label: "Financial",
        description:
            "Currency, fiscal year and reporting rules",
        icon: CircleDollarSign,
    },
    {
        id: "tax",
        label: "Tax Configuration",
        description:
            "Tax jurisdiction and calculation defaults",
        icon: FileText,
    },
    {
        id: "notifications",
        label: "Notifications",
        description:
            "Control system and reporting alerts",
        icon: Bell,
    },
    {
        id: "security",
        label: "Security",
        description:
            "Authentication and account protection",
        icon: ShieldCheck,
    },
];

function Settings({ theme }) {
    const [activeSection, setActiveSection] =
        useState("general");

    const [settings, setSettings] =
        useState(INITIAL_SETTINGS);

    const [savedSettings, setSavedSettings] =
        useState(INITIAL_SETTINGS);

    const [showResetModal, setShowResetModal] =
        useState(false);

    const [toast, setToast] = useState(null);

    const hasChanges = useMemo(() => {
        return (
            JSON.stringify(settings) !==
            JSON.stringify(savedSettings)
        );
    }, [settings, savedSettings]);

    const updateSetting = (key, value) => {
        setSettings((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const showToast = (
        message,
        type = "success"
    ) => {
        setToast({
            message,
            type,
        });

        window.clearTimeout(
            window.__tcciSettingsToast
        );

        window.__tcciSettingsToast =
            window.setTimeout(() => {
                setToast(null);
            }, 3000);
    };

    const handleSave = () => {
        setSavedSettings({
            ...settings,
        });

        showToast(
            "Settings saved successfully."
        );
    };

    const handleReset = () => {
        setSettings({
            ...savedSettings,
        });

        setShowResetModal(false);

        showToast(
            "Unsaved changes have been discarded.",
            "info"
        );
    };

    const handleSectionChange = (sectionId) => {
        setActiveSection(sectionId);

        window.setTimeout(() => {
            const target = document.getElementById(
                `settings-section-${sectionId}`
            );

            if (target) {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        }, 50);
    };

    return (
        <div
            className={`settings-page ${
                theme === "light"
                    ? "settings-theme-light"
                    : ""
            }`}
        >
            <div className="settings-background-orb settings-orb-one" />
            <div className="settings-background-orb settings-orb-two" />

            <div className="settings-container">
                <section className="settings-hero">
                    <div className="settings-hero-copy">
                        <div className="settings-eyebrow">
                            <SlidersHorizontal size={15} />
                            <span>
                                System Configuration
                            </span>
                        </div>

                        <h1>Settings</h1>

                        <p>
                            Configure financial rules,
                            company preferences,
                            notifications and
                            security controls for the
                            TCCI Executive Financial
                            Suite.
                        </p>
                    </div>

                    <div className="settings-hero-actions">
                        <div
                            className={`settings-change-status ${
                                hasChanges
                                    ? "is-dirty"
                                    : ""
                            }`}
                        >
                            <span className="settings-status-dot" />

                            {hasChanges
                                ? "Unsaved changes"
                                : "All changes saved"}
                        </div>

                        <button
                            type="button"
                            className="settings-reset-button"
                            onClick={() => {
                                if (hasChanges) {
                                    setShowResetModal(
                                        true
                                    );
                                }
                            }}
                            disabled={!hasChanges}
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>

                        <button
                            type="button"
                            className="settings-save-button"
                            onClick={handleSave}
                            disabled={!hasChanges}
                        >
                            <Save size={17} />
                            Save Changes
                        </button>
                    </div>
                </section>

                <section className="settings-layout">
                    <aside className="settings-sidebar">
                        <div className="settings-sidebar-card">
                            <div className="settings-sidebar-heading">
                                <span>
                                    Configuration
                                </span>

                                <span className="settings-sidebar-count">
                                    05
                                </span>
                            </div>

                            <nav className="settings-nav">
                                {SETTINGS_SECTIONS.map(
                                    (section) => {
                                        const Icon =
                                            section.icon;

                                        const isActive =
                                            activeSection ===
                                            section.id;

                                        return (
                                            <button
                                                key={
                                                    section.id
                                                }
                                                type="button"
                                                className={`settings-nav-item ${
                                                    isActive
                                                        ? "active"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    handleSectionChange(
                                                        section.id
                                                    )
                                                }
                                            >
                                                <span className="settings-nav-icon">
                                                    <Icon
                                                        size={
                                                            18
                                                        }
                                                    />
                                                </span>

                                                <span className="settings-nav-copy">
                                                    <strong>
                                                        {
                                                            section.label
                                                        }
                                                    </strong>

                                                    <small>
                                                        {
                                                            section.description
                                                        }
                                                    </small>
                                                </span>

                                                <ChevronRight
                                                    className="settings-nav-arrow"
                                                    size={16}
                                                />
                                            </button>
                                        );
                                    }
                                )}
                            </nav>

                            <div className="settings-sidebar-footer">
                                <div className="settings-protection-icon">
                                    <ShieldCheck
                                        size={18}
                                    />
                                </div>

                                <div>
                                    <strong>
                                        Protected Workspace
                                    </strong>

                                    <span>
                                        Configuration
                                        access is
                                        restricted to
                                        authorized
                                        administrators.
                                    </span>
                                </div>
                            </div>
                        </div>
                    </aside>

                    <main className="settings-content">
                        <section
                            id="settings-section-general"
                            className="settings-card"
                        >
                            <SettingsCardHeader
                                icon={Building2}
                                title="General Settings"
                                description="Manage your organization identity and regional application settings."
                            />

                            <div className="settings-form-grid">
                                <SettingField
                                    label="Company Name"
                                    description="Official organization name used across the suite."
                                    fullWidth
                                >
                                    <input
                                        type="text"
                                        value={
                                            settings.companyName
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "companyName",
                                                event.target
                                                    .value
                                            )
                                        }
                                    />
                                </SettingField>

                                <SettingField
                                    label="Company Short Name"
                                    description="Short identifier displayed in navigation and reports."
                                >
                                    <input
                                        type="text"
                                        value={
                                            settings.companyShortName
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "companyShortName",
                                                event.target
                                                    .value
                                            )
                                        }
                                    />
                                </SettingField>

                                <SettingField
                                    label="Timezone"
                                    description="Default timezone for reporting and timestamps."
                                >
                                    <select
                                        value={
                                            settings.timezone
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "timezone",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="Asia/Karachi">
                                            Asia/Karachi
                                            (PKT)
                                        </option>

                                        <option value="Asia/Dubai">
                                            Asia/Dubai
                                            (GST)
                                        </option>

                                        <option value="Asia/Kolkata">
                                            Asia/Kolkata
                                            (IST)
                                        </option>

                                        <option value="UTC">
                                            UTC
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Tagline"
                                    description="Brand statement shown in executive areas."
                                    fullWidth
                                >
                                    <textarea
                                        rows="3"
                                        value={
                                            settings.tagline
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "tagline",
                                                event.target
                                                    .value
                                            )
                                        }
                                    />
                                </SettingField>

                                <SettingField
                                    label="Date Format"
                                    description="Default date format across the application."
                                >
                                    <select
                                        value={
                                            settings.dateFormat
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "dateFormat",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="DD MMM YYYY">
                                            03 Dec 2026
                                        </option>

                                        <option value="DD/MM/YYYY">
                                            03/12/2026
                                        </option>

                                        <option value="MM/DD/YYYY">
                                            12/03/2026
                                        </option>

                                        <option value="YYYY-MM-DD">
                                            2026-12-03
                                        </option>
                                    </select>
                                </SettingField>
                            </div>
                        </section>

                        <section
                            id="settings-section-financial"
                            className="settings-card"
                        >
                            <SettingsCardHeader
                                icon={CircleDollarSign}
                                title="Financial Settings"
                                description="Define the financial reporting conventions used throughout TCCI."
                            />

                            <div className="settings-form-grid">
                                <SettingField
                                    label="Base Currency"
                                    description="Primary currency used for executive reporting."
                                >
                                    <select
                                        value={
                                            settings.baseCurrency
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "baseCurrency",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="PKR">
                                            PKR — Pakistani
                                            Rupee
                                        </option>

                                        <option value="USD">
                                            USD — US Dollar
                                        </option>

                                        <option value="EUR">
                                            EUR — Euro
                                        </option>

                                        <option value="GBP">
                                            GBP — British
                                            Pound
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Currency Position"
                                    description="Position of the currency symbol in financial values."
                                >
                                    <select
                                        value={
                                            settings.currencyPosition
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "currencyPosition",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="Before amount">
                                            Before amount —
                                            PKR 100,000
                                        </option>

                                        <option value="After amount">
                                            After amount —
                                            100,000 PKR
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Decimal Places"
                                    description="Number of decimal places for financial values."
                                >
                                    <select
                                        value={
                                            settings.decimalPlaces
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "decimalPlaces",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="0">
                                            0
                                        </option>

                                        <option value="2">
                                            2
                                        </option>

                                        <option value="3">
                                            3
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Fiscal Year"
                                    description="Financial reporting year used for summaries."
                                >
                                    <select
                                        value={
                                            settings.fiscalYear
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "fiscalYear",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="January - December">
                                            January -
                                            December
                                        </option>

                                        <option value="July - June">
                                            July - June
                                        </option>

                                        <option value="April - March">
                                            April - March
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Reporting Convention"
                                    description="Default presentation convention for financial reports."
                                    fullWidth
                                >
                                    <div className="settings-option-grid">
                                        {[
                                            {
                                                value: "Gross",
                                                title: "Gross Presentation",
                                                description:
                                                    "Show amounts before deductions and adjustments.",
                                            },
                                            {
                                                value: "Net",
                                                title: "Net Presentation",
                                                description:
                                                    "Show amounts after applicable deductions.",
                                            },
                                        ].map(
                                            (
                                                option
                                            ) => (
                                                <button
                                                    key={
                                                        option.value
                                                    }
                                                    type="button"
                                                    className={`settings-choice-card ${
                                                        settings.grossNetConvention ===
                                                        option.value
                                                            ? "selected"
                                                            : ""
                                                    }`}
                                                    onClick={() =>
                                                        updateSetting(
                                                            "grossNetConvention",
                                                            option.value
                                                        )
                                                    }
                                                >
                                                    <span className="settings-choice-radio">
                                                        {settings.grossNetConvention ===
                                                            option.value && (
                                                            <Check
                                                                size={
                                                                    13
                                                                }
                                                            />
                                                        )}
                                                    </span>

                                                    <span>
                                                        <strong>
                                                            {
                                                                option.title
                                                            }
                                                        </strong>

                                                        <small>
                                                            {
                                                                option.description
                                                            }
                                                        </small>
                                                    </span>
                                                </button>
                                            )
                                        )}
                                    </div>
                                </SettingField>
                            </div>
                        </section>

                        <section
                            id="settings-section-tax"
                            className="settings-card"
                        >
                            <SettingsCardHeader
                                icon={FileText}
                                title="Tax Configuration"
                                description="Configure default tax assumptions used by financial workflows."
                                badge="Tax Defaults"
                            />

                            <div className="settings-form-grid">
                                <SettingField
                                    label="Tax Jurisdiction"
                                    description="Jurisdiction applied to default tax calculations."
                                >
                                    <select
                                        value={
                                            settings.taxJurisdiction
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "taxJurisdiction",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="Pakistan">
                                            Pakistan
                                        </option>

                                        <option value="United Arab Emirates">
                                            United Arab
                                            Emirates
                                        </option>

                                        <option value="United Kingdom">
                                            United Kingdom
                                        </option>

                                        <option value="United States">
                                            United States
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Default Tax Rate"
                                    description="Default rate used when no specific rate is configured."
                                >
                                    <div className="settings-input-with-suffix">
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={
                                                settings.defaultTaxRate
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateSetting(
                                                    "defaultTaxRate",
                                                    event.target
                                                        .value
                                                )
                                            }
                                        />

                                        <span>%</span>
                                    </div>
                                </SettingField>

                                <SettingField
                                    label="Tax Basis"
                                    description="Accounting basis used as the default tax calculation convention."
                                >
                                    <select
                                        value={
                                            settings.taxBasis
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "taxBasis",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="Accrual">
                                            Accrual
                                        </option>

                                        <option value="Cash">
                                            Cash
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Tax Calculation Status"
                                    description="Current configuration readiness."
                                >
                                    <div className="settings-readonly-status">
                                        <span className="settings-status-check">
                                            <Check
                                                size={15}
                                            />
                                        </span>

                                        <div>
                                            <strong>
                                                Configuration
                                                Ready
                                            </strong>

                                            <span>
                                                Tax defaults
                                                are
                                                configured.
                                            </span>
                                        </div>
                                    </div>
                                </SettingField>
                            </div>

                            <div className="settings-info-banner">
                                <Globe2 size={18} />

                                <div>
                                    <strong>
                                        Important financial
                                        control
                                    </strong>

                                    <p>
                                        Tax rates and
                                        jurisdiction
                                        settings are
                                        configuration
                                        defaults only.
                                        Actual statutory
                                        calculations
                                        should be
                                        validated against
                                        applicable tax
                                        rules before
                                        filing.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section
                            id="settings-section-notifications"
                            className="settings-card"
                        >
                            <SettingsCardHeader
                                icon={Bell}
                                title="Notification Preferences"
                                description="Choose which operational alerts should reach your workspace."
                            />

                            <div className="settings-toggle-list">
                                <ToggleSetting
                                    icon={Mail}
                                    title="Email Notifications"
                                    description="Receive important system notifications by email."
                                    checked={
                                        settings.emailNotifications
                                    }
                                    onChange={(value) =>
                                        updateSetting(
                                            "emailNotifications",
                                            value
                                        )
                                    }
                                />

                                <ToggleSetting
                                    icon={ShieldCheck}
                                    title="Security Alerts"
                                    description="Receive alerts for security-sensitive events."
                                    checked={
                                        settings.securityAlerts
                                    }
                                    onChange={(value) =>
                                        updateSetting(
                                            "securityAlerts",
                                            value
                                        )
                                    }
                                />

                                <ToggleSetting
                                    icon={FileText}
                                    title="Report Notifications"
                                    description="Notify administrators when reports are generated."
                                    checked={
                                        settings.reportNotifications
                                    }
                                    onChange={(value) =>
                                        updateSetting(
                                            "reportNotifications",
                                            value
                                        )
                                    }
                                />

                                <ToggleSetting
                                    icon={
                                        SlidersHorizontal
                                    }
                                    title="Import Notifications"
                                    description="Notify users about completed or failed data imports."
                                    checked={
                                        settings.importNotifications
                                    }
                                    onChange={(value) =>
                                        updateSetting(
                                            "importNotifications",
                                            value
                                        )
                                    }
                                />

                                <ToggleSetting
                                    icon={UserRound}
                                    title="Login Alerts"
                                    description="Receive alerts when a new login is detected."
                                    checked={
                                        settings.loginAlerts
                                    }
                                    onChange={(value) =>
                                        updateSetting(
                                            "loginAlerts",
                                            value
                                        )
                                    }
                                />
                            </div>
                        </section>

                        <section
                            id="settings-section-security"
                            className="settings-card"
                        >
                            <SettingsCardHeader
                                icon={LockKeyhole}
                                title="Security Settings"
                                description="Configure session protection and authentication controls."
                                badge="Protected"
                            />

                            <div className="settings-form-grid">
                                <SettingField
                                    label="Session Timeout"
                                    description="Automatic session expiration after inactivity."
                                >
                                    <select
                                        value={
                                            settings.sessionTimeout
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "sessionTimeout",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="15 minutes">
                                            15 minutes
                                        </option>

                                        <option value="30 minutes">
                                            30 minutes
                                        </option>

                                        <option value="60 minutes">
                                            60 minutes
                                        </option>

                                        <option value="120 minutes">
                                            120 minutes
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Password Expiry"
                                    description="Default password rotation interval."
                                >
                                    <select
                                        value={
                                            settings.passwordExpiry
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "passwordExpiry",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="30 days">
                                            30 days
                                        </option>

                                        <option value="60 days">
                                            60 days
                                        </option>

                                        <option value="90 days">
                                            90 days
                                        </option>

                                        <option value="Never">
                                            Never
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Audit Retention"
                                    description="Period for retaining audit records."
                                >
                                    <select
                                        value={
                                            settings.auditRetention
                                        }
                                        onChange={(event) =>
                                            updateSetting(
                                                "auditRetention",
                                                event.target
                                                    .value
                                            )
                                        }
                                    >
                                        <option value="90 days">
                                            90 days
                                        </option>

                                        <option value="180 days">
                                            180 days
                                        </option>

                                        <option value="365 days">
                                            365 days
                                        </option>

                                        <option value="730 days">
                                            730 days
                                        </option>
                                    </select>
                                </SettingField>

                                <SettingField
                                    label="Two-Factor Authentication"
                                    description="Require an additional authentication factor for administrators."
                                >
                                    <ToggleSwitch
                                        checked={
                                            settings.twoFactorAuth
                                        }
                                        onChange={(value) =>
                                            updateSetting(
                                                "twoFactorAuth",
                                                value
                                            )
                                        }
                                    />
                                </SettingField>
                            </div>

                            <div className="settings-security-panel">
                                <div className="settings-security-panel-icon">
                                    <LockKeyhole
                                        size={20}
                                    />
                                </div>

                                <div>
                                    <strong>
                                        Administrator security
                                        controls
                                    </strong>

                                    <p>
                                        Authentication and
                                        audit controls
                                        are configured
                                        for an executive
                                        financial
                                        environment.
                                        Production
                                        enforcement
                                        should be handled
                                        by the backend
                                        authentication
                                        layer.
                                    </p>
                                </div>

                                <span className="settings-security-state">
                                    Active
                                </span>
                            </div>
                        </section>

                        <div className="settings-bottom-actions">
                            <div>
                                <strong>
                                    {hasChanges
                                        ? "You have unsaved changes"
                                        : "Configuration is up to date"}
                                </strong>

                                <span>
                                    Save your
                                    configuration to
                                    apply the latest
                                    workspace
                                    preferences.
                                </span>
                            </div>

                            <div className="settings-bottom-buttons">
                                <button
                                    type="button"
                                    className="settings-secondary-button"
                                    disabled={!hasChanges}
                                    onClick={() =>
                                        setShowResetModal(
                                            true
                                        )
                                    }
                                >
                                    <RotateCcw size={16} />
                                    Discard
                                </button>

                                <button
                                    type="button"
                                    className="settings-primary-button"
                                    disabled={!hasChanges}
                                    onClick={handleSave}
                                >
                                    <Save size={16} />
                                    Save Settings
                                </button>
                            </div>
                        </div>
                    </main>
                </section>
            </div>

            {toast && (
                <div
                    className={`settings-toast ${
                        toast.type === "info"
                            ? "settings-toast-info"
                            : "settings-toast-success"
                    }`}
                >
                    <span className="settings-toast-icon">
                        {toast.type === "info" ? (
                            <RotateCcw size={16} />
                        ) : (
                            <Check size={16} />
                        )}
                    </span>

                    <span>{toast.message}</span>

                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        aria-label="Close notification"
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            {showResetModal && (
                <div
                    className="settings-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setShowResetModal(false);
                        }
                    }}
                >
                    <div className="settings-modal">
                        <div className="settings-modal-icon">
                            <RotateCcw size={22} />
                        </div>

                        <h3>
                            Discard unsaved changes?
                        </h3>

                        <p>
                            Your current unsaved
                            configuration changes will
                            be removed and the last saved
                            settings will be restored.
                        </p>

                        <div className="settings-modal-actions">
                            <button
                                type="button"
                                className="settings-modal-cancel"
                                onClick={() =>
                                    setShowResetModal(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="settings-modal-confirm"
                                onClick={handleReset}
                            >
                                Discard Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function SettingsCardHeader({
    icon: Icon,
    title,
    description,
    badge,
}) {
    return (
        <div className="settings-card-header">
            <div className="settings-card-title">
                <span className="settings-section-icon">
                    <Icon size={19} />
                </span>

                <div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                </div>
            </div>

            {badge && (
                <span
                    className={
                        badge === "Protected"
                            ? "settings-security-badge"
                            : "settings-config-badge"
                    }
                >
                    {badge === "Protected" && (
                        <ShieldCheck size={14} />
                    )}

                    {badge}
                </span>
            )}
        </div>
    );
}

function SettingField({
    label,
    description,
    children,
    fullWidth = false,
}) {
    return (
        <div
            className={`settings-field ${
                fullWidth
                    ? "settings-field-full"
                    : ""
            }`}
        >
            <div className="settings-field-label">
                <label>{label}</label>
                <span>{description}</span>
            </div>

            <div className="settings-field-control">
                {children}
            </div>
        </div>
    );
}

function ToggleSetting({
    icon: Icon,
    title,
    description,
    checked,
    onChange,
}) {
    return (
        <div className="settings-toggle-row">
            <div className="settings-toggle-icon">
                <Icon size={18} />
            </div>

            <div className="settings-toggle-copy">
                <strong>{title}</strong>
                <span>{description}</span>
            </div>

            <ToggleSwitch
                checked={checked}
                onChange={onChange}
            />
        </div>
    );
}

function ToggleSwitch({
    checked,
    onChange,
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            className={`settings-toggle ${
                checked ? "is-on" : ""
            }`}
            onClick={() => onChange(!checked)}
        >
            <span className="settings-toggle-knob" />
        </button>
    );
}

export default Settings;