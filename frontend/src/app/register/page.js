"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import api from "@/utils/api";

export default function RegisterPage() {
    const router = useRouter();
    const { setAuth } = useAuthStore();
    const [role, setRole] = useState("buyer");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        address: "",
        paymentDetails: "",
    });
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

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            setIsSubmitting(false);
            return;
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters.");
            setIsSubmitting(false);
            return;
        }

        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role,
                address: formData.address,
                paymentDetails: formData.paymentDetails,
            };

            const res = await api.post("/auth/register", payload);
            setAuth(res.data.user, res.data.token);
            router.push("/");
        } catch (err) {
            setError(err.response?.data?.error || "Registration failed. Please try again.");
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
                    <h1 style={styles.brandTitle}>Join The Book Cycle</h1>
                    <p style={styles.brandSubtitle}>
                        Create your account and start exploring thousands of affordable second-hand books.
                    </p>
                    <div style={styles.featureList}>
                        {[
                            "Buy & sell second-hand books",
                            "Read books online for free",
                            "Exchange books with readers",
                            "Track your eco impact",
                        ].map((f, i) => (
                            <div key={i} style={styles.featureItem}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                <span>{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={styles.rightPanel}>
                <div style={styles.formContainer}>
                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>Create Account</h2>
                        <p style={styles.formSubtitle}>Fill in your details to get started</p>
                    </div>

                    {/* Role Toggle */}
                    <div style={styles.roleToggle}>
                        <button
                            type="button"
                            onClick={() => setRole("buyer")}
                            style={{
                                ...styles.roleBtn,
                                ...(role === "buyer" ? styles.roleBtnActive : {}),
                            }}
                            id="role-buyer"
                        >
                            🛒 Buyer
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole("seller")}
                            style={{
                                ...styles.roleBtn,
                                ...(role === "seller" ? styles.roleBtnActive : {}),
                            }}
                            id="role-seller"
                        >
                            📦 Seller
                        </button>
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
                        <div style={styles.fieldRow}>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Full Name</label>
                                <input className="input" type="text" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required id="reg-name" />
                            </div>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Phone Number</label>
                                <input className="input" type="tel" name="phone" placeholder="+91 9876543210" value={formData.phone} onChange={handleChange} required id="reg-phone" />
                            </div>
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Email Address</label>
                            <input className="input" type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required id="reg-email" />
                        </div>

                        <div style={styles.fieldRow}>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Password</label>
                                <input className="input" type="password" name="password" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required minLength={6} id="reg-password" />
                            </div>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Confirm Password</label>
                                <input className="input" type="password" name="confirmPassword" placeholder="Re-enter password" value={formData.confirmPassword} onChange={handleChange} required minLength={6} id="reg-confirm-password" />
                            </div>
                        </div>

                        {role === "seller" && (
                            <>
                                <div style={styles.fieldGroup}>
                                    <label style={styles.label}>Address <span style={{ color: "var(--color-accent)" }}>*</span></label>
                                    <input className="input" type="text" name="address" placeholder="Your address for shipping" value={formData.address} onChange={handleChange} required id="reg-address" />
                                </div>
                                <div style={styles.fieldGroup}>
                                    <label style={styles.label}>Payment Details <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>(optional)</span></label>
                                    <input className="input" type="text" name="paymentDetails" placeholder="UPI ID or bank details" value={formData.paymentDetails} onChange={handleChange} id="reg-payment" />
                                </div>
                            </>
                        )}

                        <button
                            type="submit"
                            className="btn btn-accent"
                            style={styles.submitBtn}
                            disabled={isSubmitting}
                            id="reg-submit"
                        >
                            {isSubmitting ? <span style={styles.spinner} /> : `Create ${role === "seller" ? "Seller" : "Buyer"} Account`}
                        </button>
                    </form>

                    <div style={styles.divider}>
                        <span style={styles.dividerText}>Already have an account?</span>
                    </div>

                    <a href="/login" className="btn btn-outline" style={styles.switchBtn}>
                        Sign In
                    </a>

                    <a href="/" style={styles.backLink}>← Back to Home</a>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { display: "flex", minHeight: "100vh" },
    leftPanel: {
        flex: "0 0 42%",
        background: "linear-gradient(135deg, #1e3a5f 0%, #142942 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 48,
        position: "relative",
    },
    brandContent: { color: "white", textAlign: "center", zIndex: 1 },
    logoIcon: {
        width: 56, height: 56, borderRadius: 16,
        background: "rgba(255,255,255,0.15)",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        color: "white", marginBottom: 24,
    },
    brandTitle: {
        fontFamily: "var(--font-heading)", fontSize: 30, fontWeight: 800,
        color: "white", marginBottom: 12,
    },
    brandSubtitle: {
        fontSize: 15, color: "rgba(255,255,255,0.7)", lineHeight: 1.6,
        maxWidth: 300, margin: "0 auto 36px",
    },
    featureList: {
        display: "flex", flexDirection: "column", gap: 14,
        alignItems: "flex-start", maxWidth: 260, margin: "0 auto",
    },
    featureItem: {
        display: "flex", alignItems: "center", gap: 10,
        fontSize: 14, color: "rgba(255,255,255,0.85)",
    },
    rightPanel: {
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        padding: "32px 48px", background: "var(--color-bg)", overflowY: "auto",
    },
    formContainer: { width: "100%", maxWidth: 520 },
    formHeader: { marginBottom: 24 },
    formTitle: {
        fontFamily: "var(--font-heading)", fontSize: 28, fontWeight: 800,
        color: "var(--color-primary)", marginBottom: 6,
    },
    formSubtitle: { fontSize: 14, color: "var(--color-text-secondary)" },
    roleToggle: {
        display: "flex", gap: 8, marginBottom: 24,
        background: "var(--color-card)", borderRadius: 12, padding: 4,
    },
    roleBtn: {
        flex: 1, padding: "10px 16px", borderRadius: 10,
        border: "none", background: "transparent", cursor: "pointer",
        fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14,
        color: "var(--color-text-secondary)", transition: "all 0.2s",
    },
    roleBtnActive: {
        background: "var(--color-primary)", color: "white",
        boxShadow: "0 2px 8px rgba(30,58,95,0.2)",
    },
    errorBox: {
        display: "flex", alignItems: "center", gap: 8,
        padding: "12px 16px", background: "#fef2f2",
        border: "1px solid #fecaca", borderRadius: 10,
        color: "#dc2626", fontSize: 14, marginBottom: 20,
    },
    form: { display: "flex", flexDirection: "column", gap: 16 },
    fieldRow: { display: "flex", gap: 16 },
    fieldGroup: { display: "flex", flexDirection: "column", gap: 6, flex: 1 },
    label: { fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" },
    submitBtn: { width: "100%", padding: "14px", fontSize: 15, marginTop: 8 },
    spinner: {
        display: "inline-block", width: 20, height: 20,
        border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white",
        borderRadius: "50%", animation: "spin 0.6s linear infinite",
    },
    divider: { textAlign: "center", margin: "24px 0", position: "relative" },
    dividerText: {
        fontSize: 13, color: "var(--color-text-muted)",
        background: "var(--color-bg)", padding: "0 12px",
        position: "relative", zIndex: 1,
    },
    switchBtn: { width: "100%", textAlign: "center", padding: "12px" },
    backLink: {
        display: "block", textAlign: "center", marginTop: 16,
        fontSize: 14, color: "var(--color-text-muted)",
    },
};
