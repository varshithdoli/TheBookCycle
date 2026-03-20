"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import api from "@/utils/api";

export default function LoginPage() {
    const router = useRouter();
    const { setAuth, setLoading } = useAuthStore();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError("");

        try {
            const res = await api.post("/auth/login", formData);
            setAuth(res.data.user, res.data.token);
            router.push("/");
        } catch (err) {
            setError(err.response?.data?.error || "Login failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.leftPanel}>
                <div style={styles.brandContent}>
                    <div style={styles.logoIcon}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                    </div>
                    <h1 style={styles.brandTitle}>The Book Cycle</h1>
                    <p style={styles.brandSubtitle}>
                        Your sustainable marketplace for second-hand books. Buy, sell, exchange, and read.
                    </p>
                    <div style={styles.brandStats}>
                        <div style={styles.brandStat}>
                            <span style={styles.brandStatNum}>10K+</span>
                            <span style={styles.brandStatLabel}>Books</span>
                        </div>
                        <div style={styles.brandStat}>
                            <span style={styles.brandStatNum}>5K+</span>
                            <span style={styles.brandStatLabel}>Readers</span>
                        </div>
                        <div style={styles.brandStat}>
                            <span style={styles.brandStatNum}>2K+</span>
                            <span style={styles.brandStatLabel}>Trees Saved</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.rightPanel}>
                <div style={styles.formContainer}>
                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>Welcome Back</h2>
                        <p style={styles.formSubtitle}>Sign in to your account to continue</p>
                    </div>

                    {error && (
                        <div style={styles.errorBox}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={styles.form}>
                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Email Address</label>
                            <input
                                className="input"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                id="login-email"
                            />
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Password</label>
                            <input
                                className="input"
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                                id="login-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-accent"
                            style={styles.submitBtn}
                            disabled={isSubmitting}
                            id="login-submit"
                        >
                            {isSubmitting ? (
                                <span style={styles.spinner} />
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <div style={styles.divider}>
                        <span style={styles.dividerText}>Don&apos;t have an account?</span>
                    </div>

                    <a href="/register" className="btn btn-outline" style={styles.switchBtn}>
                        Create Account
                    </a>

                    <a href="/" style={styles.backLink}>
                        ← Back to Home
                    </a>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        display: "flex",
        minHeight: "100vh",
    },
    leftPanel: {
        flex: "0 0 45%",
        background: "linear-gradient(135deg, #1e3a5f 0%, #142942 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 48,
        position: "relative",
        overflow: "hidden",
    },
    brandContent: {
        color: "white",
        textAlign: "center",
        zIndex: 1,
    },
    logoIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        background: "rgba(255,255,255,0.15)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        marginBottom: 24,
    },
    brandTitle: {
        fontFamily: "var(--font-heading)",
        fontSize: 32,
        fontWeight: 800,
        color: "white",
        marginBottom: 12,
    },
    brandSubtitle: {
        fontSize: 16,
        color: "rgba(255,255,255,0.7)",
        lineHeight: 1.6,
        maxWidth: 320,
        margin: "0 auto 40px",
    },
    brandStats: {
        display: "flex",
        gap: 32,
        justifyContent: "center",
    },
    brandStat: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
    },
    brandStatNum: {
        fontFamily: "var(--font-heading)",
        fontSize: 22,
        fontWeight: 800,
        color: "#f28c38",
    },
    brandStatLabel: {
        fontSize: 12,
        color: "rgba(255,255,255,0.6)",
        marginTop: 4,
    },
    rightPanel: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 48,
        background: "var(--color-bg)",
    },
    formContainer: {
        width: "100%",
        maxWidth: 420,
    },
    formHeader: {
        marginBottom: 32,
    },
    formTitle: {
        fontFamily: "var(--font-heading)",
        fontSize: 28,
        fontWeight: 800,
        color: "var(--color-primary)",
        marginBottom: 8,
    },
    formSubtitle: {
        fontSize: 15,
        color: "var(--color-text-secondary)",
    },
    errorBox: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "12px 16px",
        background: "#fef2f2",
        border: "1px solid #fecaca",
        borderRadius: 10,
        color: "#dc2626",
        fontSize: 14,
        marginBottom: 24,
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: 20,
    },
    fieldGroup: {
        display: "flex",
        flexDirection: "column",
        gap: 6,
    },
    label: {
        fontSize: 13,
        fontWeight: 600,
        color: "var(--color-text-primary)",
    },
    submitBtn: {
        width: "100%",
        padding: "14px",
        fontSize: 15,
        marginTop: 8,
    },
    spinner: {
        display: "inline-block",
        width: 20,
        height: 20,
        border: "2px solid rgba(255,255,255,0.3)",
        borderTopColor: "white",
        borderRadius: "50%",
        animation: "spin 0.6s linear infinite",
    },
    divider: {
        textAlign: "center",
        margin: "28px 0",
        position: "relative",
    },
    dividerText: {
        fontSize: 13,
        color: "var(--color-text-muted)",
        background: "var(--color-bg)",
        padding: "0 12px",
        position: "relative",
        zIndex: 1,
    },
    switchBtn: {
        width: "100%",
        textAlign: "center",
        padding: "12px",
    },
    backLink: {
        display: "block",
        textAlign: "center",
        marginTop: 20,
        fontSize: 14,
        color: "var(--color-text-muted)",
    },
};
