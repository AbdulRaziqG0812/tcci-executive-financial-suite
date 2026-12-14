import {
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import "./SignIn.css";

function SignIn() {
    const navigate = useNavigate();

    const { login } = useAuth();

    const [showPassword, setShowPassword] =
        useState(false);

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [rememberMe, setRememberMe] =
        useState(false);

    const [error, setError] =
        useState("");

    const [isLoading, setIsLoading] =
        useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        const trimmedEmail =
            email.trim();

        if (!trimmedEmail || !password) {
            setError(
                "Please enter your email address and password."
            );
            return;
        }

        setIsLoading(true);

        try {
            const result = await login(
                trimmedEmail,
                password
            );

            if (!result?.success) {
                setError(
                    result?.message ||
                        "Invalid email or password."
                );
                return;
            }

            /*
             * Keep the existing remember-me preference
             * for frontend session preference.
             *
             * JWT authentication itself is handled by
             * AuthContext and localStorage.
             */
            localStorage.setItem(
                "tcci-user-email",
                trimmedEmail
            );

            localStorage.setItem(
                "tcci-remember-me",
                rememberMe
                    ? "true"
                    : "false"
            );

            navigate("/overview", {
                replace: true,
            });
        } catch (loginError) {
            setError(
                loginError?.message ||
                    "Unable to sign in. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="tcci-login-page">

            {/* =====================================================
                LEFT BRAND / 3D EXPERIENCE
            ===================================================== */}

            <section className="tcci-login-visual">

                <div className="visual-background-grid" />

                <div className="visual-glow glow-one" />
                <div className="visual-glow glow-two" />

                <div className="visual-brand">

                    <div className="tcci-logo-mark">
                        <span>TCCI</span>
                    </div>

                    <div className="visual-brand-text">
                        <strong>TCCI</strong>

                        <span>
                            Technology Commercialization Centre
                            International
                        </span>
                    </div>

                </div>

                <div className="visual-content">

                    <span className="visual-eyebrow">
                        EXECUTIVE FINANCIAL INTELLIGENCE
                    </span>

                    <h1>
                        Transforming
                        <br />
                        <span>Financial Data</span>
                        <br />
                        Into Decisions.
                    </h1>

                    <p>
                        A centralized executive workspace for financial
                        performance, project intelligence, reporting,
                        governance and strategic decision-making.
                    </p>

                </div>

                <div className="financial-orbit">

                    <div className="orbit-ring ring-one" />
                    <div className="orbit-ring ring-two" />
                    <div className="orbit-ring ring-three" />

                    <div className="orbit-core">

                        <div className="core-inner">
                            <span>TCCI</span>
                            <small>FINANCE</small>
                        </div>

                    </div>

                    <div className="orbit-node node-one">
                        <DollarIcon />
                    </div>

                    <div className="orbit-node node-two">
                        <ChartIcon />
                    </div>

                    <div className="orbit-node node-three">
                        <ShieldIcon />
                    </div>

                </div>

                <div className="floating-card card-revenue">

                    <div className="floating-card-icon">
                        $
                    </div>

                    <div>
                        <span>
                            Financial Performance
                        </span>

                        <strong>
                            Executive View
                        </strong>
                    </div>

                </div>

                <div className="floating-card card-security">

                    <ShieldCheck size={16} />

                    <div>
                        <span>Security</span>

                        <strong>
                            Enterprise Protected
                        </strong>
                    </div>

                </div>

                <div className="floating-card card-status">

                    <CheckCircle2 size={16} />

                    <div>
                        <span>System Status</span>

                        <strong>
                            Operational
                        </strong>
                    </div>

                </div>

                <div className="visual-footer">

                    <div className="footer-line" />

                    <p>
                        Transforming Research, Innovation & Technology
                        into Impact
                    </p>

                    <span>
                        Technology Commercialization Centre International
                        (SMC-PVT) Ltd.
                    </span>

                </div>

            </section>


            {/* =====================================================
                RIGHT LOGIN FORM
            ===================================================== */}

            <section className="tcci-login-form-section">

                <div className="login-form-container">

                    <div className="login-brand">

                        <div className="login-logo">
                            TCCI
                        </div>

                        <div>
                            <strong>
                                TCCI
                            </strong>

                            <span>
                                Executive Financial Suite
                            </span>
                        </div>

                    </div>

                    <div className="login-heading">

                        <span>
                            SECURE EXECUTIVE ACCESS
                        </span>

                        <h2>
                            Welcome back.
                        </h2>

                        <p>
                            Sign in to access your TCCI Executive
                            Financial Suite workspace.
                        </p>

                    </div>

                    <form
                        className="tcci-login-form"
                        onSubmit={handleSubmit}
                    >

                        {/* Email */}

                        <div className="login-field">

                            <label htmlFor="email">
                                Email address
                            </label>

                            <div className="login-input">

                                <Mail size={18} />

                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(
                                            event.target.value
                                        );

                                        if (error) {
                                            setError("");
                                        }
                                    }}
                                    placeholder="name@tcci.com.pk"
                                    autoComplete="email"
                                    disabled={isLoading}
                                />

                            </div>

                        </div>


                        {/* Password */}

                        <div className="login-field">

                            <div className="field-label-row">

                                <label htmlFor="password">
                                    Password
                                </label>

                                <button
                                    type="button"
                                    className="forgot-button"
                                    onClick={() =>
                                        setError(
                                            "Password recovery will be connected to the backend authentication service."
                                        )
                                    }
                                    disabled={isLoading}
                                >
                                    Forgot password?
                                </button>

                            </div>

                            <div className="login-input">

                                <LockKeyhole size={18} />

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(event) => {
                                        setPassword(
                                            event.target.value
                                        );

                                        if (error) {
                                            setError("");
                                        }
                                    }}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    disabled={isLoading}
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(
                                            (current) =>
                                                !current
                                        )
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    disabled={isLoading}
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>

                            </div>

                        </div>


                        {/* Error */}

                        {error && (
                            <div
                                className="login-error-message"
                                role="alert"
                            >
                                <ShieldCheck size={15} />

                                <span>
                                    {error}
                                </span>
                            </div>
                        )}


                        {/* Remember */}

                        <div className="login-options">

                            <label className="remember-me">

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(event) =>
                                        setRememberMe(
                                            event.target.checked
                                        )
                                    }
                                    disabled={isLoading}
                                />

                                <span>
                                    Remember me
                                </span>

                            </label>

                            <div className="secure-login">

                                <ShieldCheck size={14} />

                                Secure login

                            </div>

                        </div>


                        {/* Submit */}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={isLoading}
                        >

                            <span>
                                {isLoading
                                    ? "Signing in..."
                                    : "Sign In to TCCI"}
                            </span>

                            {!isLoading && (
                                <ArrowRight size={18} />
                            )}

                        </button>

                    </form>


                    <div className="login-security-note">

                        <div className="security-icon">
                            <ShieldCheck size={17} />
                        </div>

                        <div>
                            <strong>
                                Protected Executive Workspace
                            </strong>

                            <p>
                                Your financial information is protected
                                through role-based access and secure
                                authentication.
                            </p>
                        </div>

                    </div>


                    <div className="login-bottom">

                        <span>
                            © 2026 TCCI
                        </span>

                        <div>
                            <span>Privacy</span>
                            <span>Security</span>
                            <span>Support</span>
                        </div>

                    </div>

                </div>

            </section>

        </div>
    );
}


/* =============================================================
   SMALL ICON COMPONENTS
============================================================= */

function DollarIcon() {
    return (
        <span className="orbit-symbol">
            $
        </span>
    );
}

function ChartIcon() {
    return (
        <span className="orbit-chart">
            ↗
        </span>
    );
}

function ShieldIcon() {
    return (
        <ShieldCheck size={17} />
    );
}

export default SignIn;