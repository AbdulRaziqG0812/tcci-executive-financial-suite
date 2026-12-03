import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Activity,
    AlertCircle,
    BadgeCheck,
    Bell,
    Building2,
    CalendarDays,
    Check,
    ChevronRight,
    Clock3,
    Edit3,
    Eye,
    EyeOff,
    Globe2,
    KeyRound,
    Laptop,
    LockKeyhole,
    Mail,
    MapPin,
    Monitor,
    Phone,
    Save,
    ShieldCheck,
    Smartphone,
    UserRound,
    X,
} from "lucide-react";

import "./Profile.css";

const INITIAL_PROFILE = {
    firstName: "Abdul",
    lastName: "Raziq",
    email: "admin@tcci.com",
    phone: "+92 300 0000000",
    role: "ADMIN",
    department: "Executive Administration",
    location: "Pakistan",
    employeeId: "TCCI-ADM-001",
    joinedDate: "15 January 2025",
    timezone: "Asia/Karachi",
    language: "English",
};

const INITIAL_SECURITY = {
    twoFactor: true,
    emailAlerts: true,
    loginAlerts: true,
};

const ACTIVITY_LOG = [
    {
        id: 1,
        icon: Monitor,
        title: "Successful login",
        description:
            "Desktop session authenticated successfully.",
        device: "Chrome on Windows",
        location: "Rawalpindi, Pakistan",
        time: "Today, 09:42 PM",
        type: "success",
    },
    {
        id: 2,
        icon: ShieldCheck,
        title: "Security settings reviewed",
        description:
            "Account security configuration was viewed.",
        device: "Chrome on Windows",
        location: "Rawalpindi, Pakistan",
        time: "Today, 08:16 PM",
        type: "security",
    },
    {
        id: 3,
        icon: Laptop,
        title: "Session activity",
        description:
            "Active workspace session detected.",
        device: "Chrome on Windows",
        location: "Rawalpindi, Pakistan",
        time: "02 Dec 2026, 06:28 PM",
        type: "activity",
    },
    {
        id: 4,
        icon: Smartphone,
        title: "Mobile session",
        description:
            "Previously authenticated mobile session.",
        device: "Chrome Mobile",
        location: "Pakistan",
        time: "30 Nov 2026, 11:05 AM",
        type: "mobile",
    },
];

function Profile({ theme }) {
    const navigate = useNavigate();

    const [profile, setProfile] =
        useState(INITIAL_PROFILE);

    const [savedProfile, setSavedProfile] =
        useState(INITIAL_PROFILE);

    const [security, setSecurity] =
        useState(INITIAL_SECURITY);

    const [activeTab, setActiveTab] =
        useState("overview");

    const [editing, setEditing] =
        useState(false);

    const [showPassword, setShowPassword] =
        useState(false);

    const [passwordData, setPasswordData] =
        useState({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });

    const [toast, setToast] =
        useState(null);

    const [showLogoutModal, setShowLogoutModal] =
        useState(false);

    const hasProfileChanges = useMemo(() => {
        return (
            JSON.stringify(profile) !==
            JSON.stringify(savedProfile)
        );
    }, [profile, savedProfile]);

    const showToast = (
        message,
        type = "success"
    ) => {
        setToast({
            message,
            type,
        });

        window.clearTimeout(
            window.__tcciProfileToast
        );

        window.__tcciProfileToast =
            window.setTimeout(() => {
                setToast(null);
            }, 3000);
    };

    const updateProfile = (
        key,
        value
    ) => {
        setProfile((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const handleSaveProfile = () => {
        setSavedProfile({
            ...profile,
        });

        setEditing(false);

        showToast(
            "Profile information saved successfully."
        );
    };

    const handleCancelEdit = () => {
        setProfile({
            ...savedProfile,
        });

        setEditing(false);

        showToast(
            "Profile changes were discarded.",
            "info"
        );
    };

    const handlePasswordChange = () => {
        if (
            !passwordData.currentPassword ||
            !passwordData.newPassword ||
            !passwordData.confirmPassword
        ) {
            showToast(
                "Please complete all password fields.",
                "error"
            );

            return;
        }

        if (
            passwordData.newPassword.length < 8
        ) {
            showToast(
                "New password must contain at least 8 characters.",
                "error"
            );

            return;
        }

        if (
            passwordData.newPassword !==
            passwordData.confirmPassword
        ) {
            showToast(
                "New password and confirmation do not match.",
                "error"
            );

            return;
        }

        setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });

        showToast(
            "Password updated successfully."
        );
    };

    const handleSecurityToggle = (
        key
    ) => {
        setSecurity((current) => ({
            ...current,
            [key]: !current[key],
        }));

        showToast(
            "Security preference updated."
        );
    };

    const handleTabChange = (
        tab
    ) => {
        setActiveTab(tab);
    };

    /* =========================================================
       LOGOUT
       ========================================================= */

    const handleLogout = () => {
        localStorage.removeItem(
            "tcci-authenticated"
        );

        localStorage.removeItem(
            "tcci-user-email"
        );

        localStorage.removeItem(
            "tcci-remember-me"
        );

        setShowLogoutModal(false);

        navigate("/login", {
            replace: true,
        });
    };

    const getInitials = () => {
        const first =
            profile.firstName?.charAt(0) || "";

        const last =
            profile.lastName?.charAt(0) || "";

        return `${first}${last}`.toUpperCase();
    };

    return (
        <div
            className={`profile-page ${
                theme === "light"
                    ? "profile-theme-light"
                    : ""
            }`}
        >
            <div className="profile-background-orb profile-orb-one" />

            <div className="profile-background-orb profile-orb-two" />

            <div className="profile-container">

                {/* =================================================
                    HERO
                ================================================= */}

                <section className="profile-hero">

                    <div className="profile-hero-copy">

                        <div className="profile-eyebrow">
                            <UserRound size={15} />

                            <span>
                                Account & Identity
                            </span>
                        </div>

                        <h1>
                            My Profile
                        </h1>

                        <p>
                            Manage your personal
                            information, security
                            preferences and account
                            activity within the TCCI
                            Executive Financial Suite.
                        </p>

                    </div>

                    <div className="profile-hero-status">

                        <div className="profile-online-indicator">
                            <span />

                            <strong>
                                Account Active
                            </strong>
                        </div>

                        <span>
                            Last login today at
                            09:42 PM
                        </span>

                    </div>

                </section>


                {/* =================================================
                    PROFILE SUMMARY
                ================================================= */}

                <section className="profile-summary">

                    <div className="profile-summary-main">

                        <div className="profile-avatar">
                            {getInitials()}
                        </div>

                        <div className="profile-summary-copy">

                            <div className="profile-name-row">

                                <h2>
                                    {profile.firstName}{" "}
                                    {profile.lastName}
                                </h2>

                                <span className="profile-verified-badge">

                                    <BadgeCheck
                                        size={15}
                                    />

                                    Verified

                                </span>

                            </div>

                            <p>
                                {profile.email}
                            </p>

                            <div className="profile-meta-row">

                                <span>
                                    <ShieldCheck
                                        size={15}
                                    />

                                    {profile.role}
                                </span>

                                <span>
                                    <Building2Icon />

                                    {profile.department}
                                </span>

                                <span>
                                    <MapPin
                                        size={15}
                                    />

                                    {profile.location}
                                </span>

                            </div>

                        </div>

                    </div>


                    <div className="profile-summary-actions">

                        {!editing ? (
                            <button
                                type="button"
                                className="profile-edit-button"
                                onClick={() =>
                                    setEditing(true)
                                }
                            >
                                <Edit3 size={16} />

                                Edit Profile
                            </button>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    className="profile-cancel-button"
                                    onClick={
                                        handleCancelEdit
                                    }
                                >
                                    <X size={16} />

                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="profile-save-button"
                                    onClick={
                                        handleSaveProfile
                                    }
                                    disabled={
                                        !hasProfileChanges
                                    }
                                >
                                    <Save size={16} />

                                    Save Changes
                                </button>
                            </>
                        )}

                    </div>

                </section>


                {/* =================================================
                    TABS
                ================================================= */}

                <div className="profile-tab-bar">

                    <button
                        type="button"
                        className={
                            activeTab ===
                            "overview"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            handleTabChange(
                                "overview"
                            )
                        }
                    >
                        <UserRound size={16} />

                        Overview
                    </button>

                    <button
                        type="button"
                        className={
                            activeTab ===
                            "security"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            handleTabChange(
                                "security"
                            )
                        }
                    >
                        <ShieldCheck
                            size={16}
                        />

                        Security
                    </button>

                    <button
                        type="button"
                        className={
                            activeTab ===
                            "activity"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            handleTabChange(
                                "activity"
                            )
                        }
                    >
                        <Activity size={16} />

                        Activity
                    </button>

                </div>


                {/* =================================================
                    OVERVIEW
                ================================================= */}

                {activeTab === "overview" && (
                    <section className="profile-content-grid">

                        <div className="profile-main-column">

                            <div className="profile-card">

                                <ProfileCardHeader
                                    icon={UserRound}
                                    title="Personal Information"
                                    description="Your primary account and contact information."
                                />

                                <div className="profile-form-grid">

                                    <ProfileField
                                        label="First Name"
                                        icon={UserRound}
                                    >
                                        <input
                                            type="text"
                                            value={
                                                profile.firstName
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "firstName",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </ProfileField>

                                    <ProfileField
                                        label="Last Name"
                                        icon={UserRound}
                                    >
                                        <input
                                            type="text"
                                            value={
                                                profile.lastName
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "lastName",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </ProfileField>

                                    <ProfileField
                                        label="Email Address"
                                        icon={Mail}
                                    >
                                        <input
                                            type="email"
                                            value={
                                                profile.email
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "email",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </ProfileField>

                                    <ProfileField
                                        label="Phone Number"
                                        icon={Phone}
                                    >
                                        <input
                                            type="text"
                                            value={
                                                profile.phone
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "phone",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </ProfileField>

                                    <ProfileField
                                        label="Location"
                                        icon={MapPin}
                                    >
                                        <input
                                            type="text"
                                            value={
                                                profile.location
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "location",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </ProfileField>

                                    <ProfileField
                                        label="Timezone"
                                        icon={GlobeIcon}
                                    >
                                        <select
                                            value={
                                                profile.timezone
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "timezone",
                                                    event.target.value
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
                                    </ProfileField>

                                    <ProfileField
                                        label="Language"
                                        icon={GlobeIcon}
                                    >
                                        <select
                                            value={
                                                profile.language
                                            }
                                            disabled={
                                                !editing
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateProfile(
                                                    "language",
                                                    event.target.value
                                                )
                                            }
                                        >
                                            <option value="English">
                                                English
                                            </option>

                                            <option value="Urdu">
                                                Urdu
                                            </option>
                                        </select>
                                    </ProfileField>

                                    <ProfileField
                                        label="Employee ID"
                                        icon={BadgeCheck}
                                    >
                                        <input
                                            type="text"
                                            value={
                                                profile.employeeId
                                            }
                                            disabled
                                        />
                                    </ProfileField>

                                </div>

                            </div>


                            <div className="profile-card">

                                <ProfileCardHeader
                                    icon={Building2Icon}
                                    title="Organization Details"
                                    description="Your current role and organizational assignment."
                                />

                                <div className="profile-detail-grid">

                                    <ProfileDetail
                                        label="Role"
                                        value={
                                            profile.role
                                        }
                                        icon={
                                            ShieldCheck
                                        }
                                    />

                                    <ProfileDetail
                                        label="Department"
                                        value={
                                            profile.department
                                        }
                                        icon={
                                            Building2Icon
                                        }
                                    />

                                    <ProfileDetail
                                        label="Employee ID"
                                        value={
                                            profile.employeeId
                                        }
                                        icon={
                                            BadgeCheck
                                        }
                                    />

                                    <ProfileDetail
                                        label="Joined Date"
                                        value={
                                            profile.joinedDate
                                        }
                                        icon={
                                            CalendarDays
                                        }
                                    />

                                </div>

                            </div>

                        </div>


                        <aside className="profile-side-column">

                            <div className="profile-card profile-status-card">

                                <div className="profile-status-top">

                                    <div className="profile-status-icon">
                                        <ShieldCheck
                                            size={22}
                                        />
                                    </div>

                                    <span className="profile-status-pill">
                                        Active
                                    </span>

                                </div>

                                <h3>
                                    Account Security
                                </h3>

                                <p>
                                    Your account is
                                    protected with
                                    enhanced security
                                    controls.
                                </p>

                                <div className="profile-security-score">

                                    <div>
                                        <span>
                                            Security
                                            Score
                                        </span>

                                        <strong>
                                            92%
                                        </strong>
                                    </div>

                                    <div className="profile-progress">
                                        <span
                                            style={{
                                                width: "92%",
                                            }}
                                        />
                                    </div>

                                </div>

                                <button
                                    type="button"
                                    className="profile-card-link"
                                    onClick={() =>
                                        handleTabChange(
                                            "security"
                                        )
                                    }
                                >
                                    Review Security

                                    <ChevronRight
                                        size={16}
                                    />
                                </button>

                            </div>


                            <div className="profile-card">

                                <ProfileCardHeader
                                    icon={Clock3}
                                    title="Account Timeline"
                                    description="Key account milestones."
                                />

                                <div className="profile-timeline">

                                    <TimelineItem
                                        title="Account created"
                                        description={
                                            profile.joinedDate
                                        }
                                        icon={
                                            UserRound
                                        }
                                    />

                                    <TimelineItem
                                        title="Two-factor enabled"
                                        description="Security protection active"
                                        icon={
                                            ShieldCheck
                                        }
                                    />

                                    <TimelineItem
                                        title="Latest login"
                                        description="Today, 09:42 PM"
                                        icon={
                                            Clock3
                                        }
                                        last
                                    />

                                </div>

                            </div>

                        </aside>

                    </section>
                )}


                {/* =================================================
                    SECURITY
                ================================================= */}

                {activeTab === "security" && (
                    <section className="profile-security-layout">

                        <div className="profile-card">

                            <ProfileCardHeader
                                icon={ShieldCheck}
                                title="Security Preferences"
                                description="Control authentication and account protection settings."
                            />

                            <div className="profile-security-list">

                                <SecuritySetting
                                    icon={
                                        ShieldCheck
                                    }
                                    title="Two-Factor Authentication"
                                    description="Require an additional verification factor when signing in."
                                    checked={
                                        security.twoFactor
                                    }
                                    onChange={() =>
                                        handleSecurityToggle(
                                            "twoFactor"
                                        )
                                    }
                                />

                                <SecuritySetting
                                    icon={Mail}
                                    title="Email Security Alerts"
                                    description="Receive notifications for important security events."
                                    checked={
                                        security.emailAlerts
                                    }
                                    onChange={() =>
                                        handleSecurityToggle(
                                            "emailAlerts"
                                        )
                                    }
                                />

                                <SecuritySetting
                                    icon={Bell}
                                    title="Login Alerts"
                                    description="Get notified when a new login is detected."
                                    checked={
                                        security.loginAlerts
                                    }
                                    onChange={() =>
                                        handleSecurityToggle(
                                            "loginAlerts"
                                        )
                                    }
                                />

                            </div>

                        </div>


                        <div className="profile-card">

                            <ProfileCardHeader
                                icon={KeyRound}
                                title="Change Password"
                                description="Update your account password securely."
                            />

                            <div className="profile-password-form">

                                <PasswordField
                                    label="Current Password"
                                    value={
                                        passwordData.currentPassword
                                    }
                                    visible={
                                        showPassword
                                    }
                                    onChange={(value) =>
                                        setPasswordData(
                                            (
                                                current
                                            ) => ({
                                                ...current,
                                                currentPassword:
                                                    value,
                                            })
                                        )
                                    }
                                    onToggle={() =>
                                        setShowPassword(
                                            (
                                                current
                                            ) =>
                                                !current
                                        )
                                    }
                                />

                                <PasswordField
                                    label="New Password"
                                    value={
                                        passwordData.newPassword
                                    }
                                    visible={
                                        showPassword
                                    }
                                    onChange={(value) =>
                                        setPasswordData(
                                            (
                                                current
                                            ) => ({
                                                ...current,
                                                newPassword:
                                                    value,
                                            })
                                        )
                                    }
                                    onToggle={() =>
                                        setShowPassword(
                                            (
                                                current
                                            ) =>
                                                !current
                                        )
                                    }
                                />

                                <PasswordField
                                    label="Confirm New Password"
                                    value={
                                        passwordData.confirmPassword
                                    }
                                    visible={
                                        showPassword
                                    }
                                    onChange={(value) =>
                                        setPasswordData(
                                            (
                                                current
                                            ) => ({
                                                ...current,
                                                confirmPassword:
                                                    value,
                                            })
                                        )
                                    }
                                    onToggle={() =>
                                        setShowPassword(
                                            (
                                                current
                                            ) =>
                                                !current
                                        )
                                    }
                                />

                                <div className="profile-password-actions">

                                    <span>
                                        Minimum 8
                                        characters
                                    </span>

                                    <button
                                        type="button"
                                        onClick={
                                            handlePasswordChange
                                        }
                                    >
                                        <KeyRound
                                            size={16}
                                        />

                                        Update Password
                                    </button>

                                </div>

                            </div>

                        </div>


                        <div className="profile-security-banner">

                            <div className="profile-security-banner-icon">
                                <LockKeyhole
                                    size={20}
                                />
                            </div>

                            <div>

                                <strong>
                                    Your account is
                                    protected
                                </strong>

                                <p>
                                    Security preferences
                                    shown here are local
                                    application settings.
                                    Production
                                    authentication
                                    enforcement should be
                                    handled by the backend.
                                </p>

                            </div>

                        </div>

                    </section>
                )}


                {/* =================================================
                    ACTIVITY
                ================================================= */}

                {activeTab === "activity" && (
                    <section className="profile-activity-layout">

                        <div className="profile-card">

                            <ProfileCardHeader
                                icon={Activity}
                                title="Recent Account Activity"
                                description="Review recent authentication and security events."
                            />

                            <div className="profile-activity-list">

                                {ACTIVITY_LOG.map(
                                    (item) => {
                                        const Icon =
                                            item.icon;

                                        return (
                                            <div
                                                className="profile-activity-item"
                                                key={
                                                    item.id
                                                }
                                            >

                                                <div
                                                    className={`profile-activity-icon profile-activity-${item.type}`}
                                                >
                                                    <Icon
                                                        size={
                                                            18
                                                        }
                                                    />
                                                </div>

                                                <div className="profile-activity-copy">

                                                    <div className="profile-activity-title-row">

                                                        <strong>
                                                            {
                                                                item.title
                                                            }
                                                        </strong>

                                                        <span>
                                                            {
                                                                item.time
                                                            }
                                                        </span>

                                                    </div>

                                                    <p>
                                                        {
                                                            item.description
                                                        }
                                                    </p>

                                                    <div className="profile-activity-meta">

                                                        <span>
                                                            <Monitor
                                                                size={
                                                                    13
                                                                }
                                                            />

                                                            {
                                                                item.device
                                                            }
                                                        </span>

                                                        <span>
                                                            <MapPin
                                                                size={
                                                                    13
                                                                }
                                                            />

                                                            {
                                                                item.location
                                                            }
                                                        </span>

                                                    </div>

                                                </div>

                                            </div>
                                        );
                                    }
                                )}

                            </div>

                        </div>


                        <div className="profile-card profile-activity-summary">

                            <ProfileCardHeader
                                icon={ShieldCheck}
                                title="Activity Summary"
                                description="Account security overview."
                            />

                            <div className="profile-summary-stat">
                                <span>
                                    Successful
                                    logins
                                </span>

                                <strong>
                                    24
                                </strong>
                            </div>

                            <div className="profile-summary-stat">
                                <span>
                                    Active
                                    sessions
                                </span>

                                <strong>
                                    1
                                </strong>
                            </div>

                            <div className="profile-summary-stat">
                                <span>
                                    Security
                                    events
                                </span>

                                <strong>
                                    8
                                </strong>
                            </div>

                            <div className="profile-summary-stat">
                                <span>
                                    Last password
                                    change
                                </span>

                                <strong>
                                    18 Nov 2026
                                </strong>
                            </div>

                        </div>

                    </section>
                )}


                {/* =================================================
                    SIGN OUT
                ================================================= */}

                <section className="profile-danger-zone">

                    <div className="profile-danger-icon">
                        <AlertCircle
                            size={19}
                        />
                    </div>

                    <div className="profile-danger-copy">

                        <strong>
                            Account session
                        </strong>

                        <span>
                            Sign out from your current
                            workspace session.
                        </span>

                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setShowLogoutModal(
                                true
                            )
                        }
                    >
                        Sign Out
                    </button>

                </section>

            </div>


            {/* =====================================================
                TOAST
            ===================================================== */}

            {toast && (
                <div
                    className={`profile-toast ${
                        toast.type === "info"
                            ? "profile-toast-info"
                            : toast.type === "error"
                            ? "profile-toast-error"
                            : "profile-toast-success"
                    }`}
                >

                    <span className="profile-toast-icon">

                        {toast.type === "error" ? (
                            <AlertCircle
                                size={16}
                            />
                        ) : toast.type ===
                          "info" ? (
                            <Clock3
                                size={16}
                            />
                        ) : (
                            <Check
                                size={16}
                            />
                        )}

                    </span>

                    <span>
                        {toast.message}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setToast(null)
                        }
                        aria-label="Close notification"
                    >
                        <X size={15} />
                    </button>

                </div>
            )}


            {/* =====================================================
                LOGOUT MODAL
            ===================================================== */}

            {showLogoutModal && (
                <div
                    className="profile-modal-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setShowLogoutModal(
                                false
                            );
                        }
                    }}
                >

                    <div className="profile-modal">

                        <div className="profile-modal-icon">
                            <LockKeyhole
                                size={22}
                            />
                        </div>

                        <h3>
                            Sign out of your
                            account?
                        </h3>

                        <p>
                            This will end your current
                            workspace session. You can
                            sign in again at any time.
                        </p>

                        <div className="profile-modal-actions">

                            <button
                                type="button"
                                className="profile-modal-cancel"
                                onClick={() =>
                                    setShowLogoutModal(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="profile-modal-confirm"
                                onClick={
                                    handleLogout
                                }
                            >
                                Sign Out
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}


/* =============================================================
   CARD HEADER
============================================================= */

function ProfileCardHeader({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="profile-card-header">

            <div className="profile-card-title-icon">
                <Icon size={18} />
            </div>

            <div>
                <h3>
                    {title}
                </h3>

                <p>
                    {description}
                </p>
            </div>

        </div>
    );
}


/* =============================================================
   PROFILE FIELD
============================================================= */

function ProfileField({
    label,
    icon: Icon,
    children,
}) {
    return (
        <div className="profile-field">

            <label>
                <Icon size={14} />

                {label}
            </label>

            <div className="profile-field-control">
                {children}
            </div>

        </div>
    );
}


/* =============================================================
   PROFILE DETAIL
============================================================= */

function ProfileDetail({
    label,
    value,
    icon: Icon,
}) {
    return (
        <div className="profile-detail">

            <div className="profile-detail-icon">
                <Icon size={17} />
            </div>

            <div>

                <span>
                    {label}
                </span>

                <strong>
                    {value}
                </strong>

            </div>

        </div>
    );
}


/* =============================================================
   TIMELINE
============================================================= */

function TimelineItem({
    title,
    description,
    icon: Icon,
    last = false,
}) {
    return (
        <div
            className={`profile-timeline-item ${
                last
                    ? "profile-timeline-last"
                    : ""
            }`}
        >

            <div className="profile-timeline-icon">
                <Icon size={15} />
            </div>

            <div>

                <strong>
                    {title}
                </strong>

                <span>
                    {description}
                </span>

            </div>

        </div>
    );
}


/* =============================================================
   SECURITY SETTING
============================================================= */

function SecuritySetting({
    icon: Icon,
    title,
    description,
    checked,
    onChange,
}) {
    return (
        <div className="profile-security-setting">

            <div className="profile-security-setting-icon">
                <Icon size={18} />
            </div>

            <div className="profile-security-setting-copy">

                <strong>
                    {title}
                </strong>

                <span>
                    {description}
                </span>

            </div>

            <ToggleSwitch
                checked={checked}
                onChange={onChange}
            />

        </div>
    );
}


/* =============================================================
   PASSWORD FIELD
============================================================= */

function PasswordField({
    label,
    value,
    visible,
    onChange,
    onToggle,
}) {
    return (
        <div className="profile-password-field">

            <label>
                {label}
            </label>

            <div className="profile-password-input">

                <KeyRound size={16} />

                <input
                    type={
                        visible
                            ? "text"
                            : "password"
                    }
                    value={value}
                    onChange={(event) =>
                        onChange(
                            event.target.value
                        )
                    }
                    placeholder="Enter password"
                />

                <button
                    type="button"
                    onClick={onToggle}
                    aria-label={
                        visible
                            ? "Hide password"
                            : "Show password"
                    }
                >
                    {visible ? (
                        <EyeOff size={16} />
                    ) : (
                        <Eye size={16} />
                    )}
                </button>

            </div>

        </div>
    );
}


/* =============================================================
   TOGGLE SWITCH
============================================================= */

function ToggleSwitch({
    checked,
    onChange,
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            className={`profile-toggle ${
                checked ? "is-on" : ""
            }`}
            onClick={() =>
                onChange(!checked)
            }
        >
            <span className="profile-toggle-knob" />
        </button>
    );
}


/* =============================================================
   ICON HELPERS
============================================================= */

function Building2Icon() {
    return (
        <Building2 size={15} />
    );
}

function GlobeIcon() {
    return (
        <Globe2 size={15} />
    );
}

export default Profile;