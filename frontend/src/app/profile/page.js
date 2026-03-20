"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import api from "@/utils/api";
import { orderApi } from "@/utils/orderApi";

export default function ProfilePage() {
    const router = useRouter();
    const { user, isAuthenticated, loadAuth, logout, updateUser } = useAuthStore();
    const [activeTab, setActiveTab] = useState("profile");
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [message, setMessage] = useState({ type: "", text: "" });
    const [isLoading, setIsLoading] = useState(true);

    // Order State
    const [orders, setOrders] = useState([]);
    const [isLoadingOrders, setIsLoadingOrders] = useState(false);

    useEffect(() => {
        loadAuth();
        setIsLoading(false);
    }, []);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push("/login");
        }
        if (user) {
            setFormData({
                name: user.name || "",
                phone: user.phone || "",
                address: user.address || "",
            });
        }
    }, [isLoading, isAuthenticated, user]);

    useEffect(() => {
        if (activeTab === "orders" && orders.length === 0) {
            fetchOrders();
        }
    }, [activeTab]);

    const fetchOrders = async () => {
        setIsLoadingOrders(true);
        try {
            const data = await orderApi.getMyOrders();
            setOrders(data);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
        } finally {
            setIsLoadingOrders(false);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put("/auth/profile", formData);
            updateUser(res.data.user);
            setIsEditing(false);
            setMessage({ type: "success", text: "Profile updated successfully!" });
            setTimeout(() => setMessage({ type: "", text: "" }), 3000);
        } catch (err) {
            setMessage({ type: "error", text: err.response?.data?.error || "Update failed." });
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: "error", text: "New passwords do not match." });
            return;
        }
        try {
            await api.put("/auth/change-password", {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
            });
            setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setMessage({ type: "success", text: "Password changed successfully!" });
            setTimeout(() => setMessage({ type: "", text: "" }), 3000);
        } catch (err) {
            setMessage({ type: "error", text: err.response?.data?.error || "Password change failed." });
        }
    };

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    if (isLoading || !user) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
                <span style={styles.spinner} />
            </div>
        );
    }

    const tabs = [
        { id: "profile", label: "Profile", icon: "👤" },
        { id: "orders", label: "Order History", icon: "📦" },
        { id: "wishlist", label: "Wishlist", icon: "❤️" },
        { id: "settings", label: "Settings", icon: "⚙️" },
    ];

    return (
        <div style={styles.page}>
            {/* Header */}
            <header style={styles.header}>
                <div style={styles.headerInner}>
                    <a href="/" style={styles.logo}>
                        <div style={styles.logoIcon}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                        </div>
                        <span style={styles.logoText}>The Book Cycle</span>
                    </a>
                    <button onClick={handleLogout} className="btn btn-outline" style={{ fontSize: 13, padding: "8px 20px" }}>
                        Logout
                    </button>
                </div>
            </header>

            <div style={styles.content}>
                {/* Sidebar */}
                <aside style={styles.sidebar}>
                    <div style={styles.avatarSection}>
                        <div style={styles.avatar}>{user.name?.[0]?.toUpperCase() || "U"}</div>
                        <h3 style={styles.userName}>{user.name}</h3>
                        <span className="badge badge-primary">{user.role}</span>
                    </div>
                    <nav style={styles.tabList}>
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    ...styles.tabBtn,
                                    ...(activeTab === tab.id ? styles.tabBtnActive : {}),
                                }}
                            >
                                <span>{tab.icon}</span>
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Main Content */}
                <main style={styles.main}>
                    {message.text && (
                        <div style={{
                            ...styles.messageBox,
                            background: message.type === "success" ? "#dcfce7" : "#fef2f2",
                            color: message.type === "success" ? "#16a34a" : "#dc2626",
                            border: `1px solid ${message.type === "success" ? "#bbf7d0" : "#fecaca"}`,
                        }}>
                            {message.text}
                        </div>
                    )}

                    {activeTab === "profile" && (
                        <div className="card" style={{ padding: 32 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                                <h2 style={styles.sectionTitle}>Profile Information</h2>
                                <button onClick={() => setIsEditing(!isEditing)} className="btn btn-outline" style={{ fontSize: 13 }}>
                                    {isEditing ? "Cancel" : "Edit Profile"}
                                </button>
                            </div>

                            {isEditing ? (
                                <form onSubmit={handleProfileUpdate} style={styles.form}>
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label}>Full Name</label>
                                        <input className="input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                    </div>
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label}>Phone</label>
                                        <input className="input" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                    </div>
                                    <div style={styles.fieldGroup}>
                                        <label style={styles.label}>Address</label>
                                        <input className="input" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                    </div>
                                    <button type="submit" className="btn btn-accent" style={{ alignSelf: "flex-start" }}>Save Changes</button>
                                </form>
                            ) : (
                                <div style={styles.infoGrid}>
                                    {[
                                        { label: "Name", value: user.name },
                                        { label: "Email", value: user.email },
                                        { label: "Phone", value: user.phone },
                                        { label: "Role", value: user.role },
                                        { label: "Address", value: user.address || "Not set" },
                                        { label: "Member Since", value: new Date(user.createdAt).toLocaleDateString() },
                                    ].map((item, i) => (
                                        <div key={i} style={styles.infoItem}>
                                            <span style={styles.infoLabel}>{item.label}</span>
                                            <span style={styles.infoValue}>{item.value}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "orders" && (
                        <div className="card" style={{ padding: 32 }}>
                            <h2 style={styles.sectionTitle}>Order History</h2>

                            {isLoadingOrders ? (
                                <div style={{ textAlign: "center", padding: "48px 0" }}>
                                    <span style={styles.spinner} />
                                </div>
                            ) : orders.length === 0 ? (
                                <div style={styles.emptyState}>
                                    <span style={{ fontSize: 48 }}>📦</span>
                                    <p style={{ color: "var(--color-text-secondary)", marginTop: 12 }}>No orders yet. Start browsing books!</p>
                                    <a href="/" className="btn btn-accent" style={{ marginTop: 16 }}>Browse Books</a>
                                </div>
                            ) : (
                                <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 24 }}>
                                    {orders.map(order => (
                                        <div key={order.id} style={{ border: "1px solid var(--color-border)", borderRadius: 12, padding: 24 }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--color-border)", paddingBottom: 16, marginBottom: 16 }}>
                                                <div>
                                                    <div style={{ fontSize: 13, color: "var(--color-text-muted)", textTransform: "uppercase" }}>Order #{order.id.split('-')[0]}</div>
                                                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)", marginTop: 4 }}>
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: "right" }}>
                                                    <div style={{ fontSize: 18, fontWeight: 700, color: "var(--color-accent)" }}>₹{order.totalAmount}</div>
                                                    <div style={{ fontSize: 13, display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                                                        <span className={`badge ${order.paymentStatus === 'completed' ? 'badge-primary' : 'badge-outline'}`}>
                                                            {order.paymentMethod.toUpperCase()} - {order.paymentStatus}
                                                        </span>
                                                        <span className="badge badge-primary">{order.orderStatus}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                                {order.items.map(item => (
                                                    <div key={item.bookId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                                            <div style={{ width: 40, height: 40, background: "var(--color-bg)", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📚</div>
                                                            <div>
                                                                <div style={{ fontSize: 14, fontWeight: 600 }}>{item.title}</div>
                                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Qty: {item.quantity} × ₹{item.price} - {item.format}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px dashed var(--color-border)", fontSize: 13, color: "var(--color-text-secondary)" }}>
                                                <strong>Shipping to:</strong> {order.shippingAddress.name}, {order.shippingAddress.street}, {order.shippingAddress.city} - {order.shippingAddress.pinCode}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "wishlist" && (
                        <div className="card" style={{ padding: 32 }}>
                            <h2 style={styles.sectionTitle}>My Wishlist</h2>
                            <div style={styles.emptyState}>
                                <span style={{ fontSize: 48 }}>❤️</span>
                                <p style={{ color: "var(--color-text-secondary)", marginTop: 12 }}>Your wishlist is empty. Save books you love!</p>
                                <a href="/" className="btn btn-accent" style={{ marginTop: 16 }}>Discover Books</a>
                            </div>
                        </div>
                    )}

                    {activeTab === "settings" && (
                        <div className="card" style={{ padding: 32 }}>
                            <h2 style={styles.sectionTitle}>Change Password</h2>
                            <form onSubmit={handlePasswordChange} style={{ ...styles.form, maxWidth: 400 }}>
                                <div style={styles.fieldGroup}>
                                    <label style={styles.label}>Current Password</label>
                                    <input className="input" type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} required />
                                </div>
                                <div style={styles.fieldGroup}>
                                    <label style={styles.label}>New Password</label>
                                    <input className="input" type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} required minLength={6} />
                                </div>
                                <div style={styles.fieldGroup}>
                                    <label style={styles.label}>Confirm New Password</label>
                                    <input className="input" type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} required minLength={6} />
                                </div>
                                <button type="submit" className="btn btn-accent" style={{ alignSelf: "flex-start" }}>Update Password</button>
                            </form>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)" },
    header: {
        background: "rgba(255,255,255,0.9)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--color-border)", padding: "0 24px",
    },
    headerInner: {
        maxWidth: 1200, margin: "0 auto", display: "flex",
        alignItems: "center", justifyContent: "space-between", height: 64,
    },
    logo: { display: "flex", alignItems: "center", gap: 10, textDecoration: "none" },
    logoIcon: {
        width: 36, height: 36, borderRadius: 10, background: "var(--color-primary)",
        color: "white", display: "flex", alignItems: "center", justifyContent: "center",
    },
    logoText: { fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 18, color: "var(--color-primary)" },
    content: { maxWidth: 1200, margin: "0 auto", padding: "32px 24px", display: "flex", gap: 32 },
    sidebar: {
        flex: "0 0 240px", background: "white", borderRadius: 16,
        padding: 24, border: "1px solid var(--color-border)", height: "fit-content",
    },
    avatarSection: { textAlign: "center", marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid var(--color-border)" },
    avatar: {
        width: 64, height: 64, borderRadius: "50%", background: "var(--color-primary)",
        color: "white", display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 700, margin: "0 auto 12px",
    },
    userName: { fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 700, marginBottom: 6 },
    tabList: { display: "flex", flexDirection: "column", gap: 4 },
    tabBtn: {
        display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
        border: "none", background: "transparent", borderRadius: 10,
        cursor: "pointer", fontSize: 14, fontWeight: 500, color: "var(--color-text-secondary)",
        transition: "all 0.2s", textAlign: "left", width: "100%",
    },
    tabBtnActive: { background: "var(--color-primary-50)", color: "var(--color-primary)", fontWeight: 600 },
    main: { flex: 1 },
    messageBox: { padding: "12px 16px", borderRadius: 10, fontSize: 14, marginBottom: 20, fontWeight: 500 },
    sectionTitle: { fontFamily: "var(--font-heading)", fontSize: 20, fontWeight: 700, color: "var(--color-primary)" },
    form: { display: "flex", flexDirection: "column", gap: 16 },
    fieldGroup: { display: "flex", flexDirection: "column", gap: 6 },
    label: { fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" },
    infoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
    infoItem: { display: "flex", flexDirection: "column", gap: 4 },
    infoLabel: { fontSize: 12, fontWeight: 600, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" },
    infoValue: { fontSize: 15, color: "var(--color-text-primary)", fontWeight: 500 },
    emptyState: { textAlign: "center", padding: "48px 0" },
    spinner: {
        display: "inline-block", width: 32, height: 32,
        border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)",
        borderRadius: "50%", animation: "spin 0.6s linear infinite",
    },
};
