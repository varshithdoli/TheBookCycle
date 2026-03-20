"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import { adminApi } from "@/utils/adminApi";

export default function AdminDashboard() {
    const router = useRouter();
    const { user, isAuthenticated, isHydrated } = useAuthStore();

    const [activeTab, setActiveTab] = useState("overview"); // overview, users, sellers, orders, reports

    const [stats, setStats] = useState(null);
    const [usersList, setUsersList] = useState([]);
    const [ordersList, setOrdersList] = useState([]);
    const [reportsData, setReportsData] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    const fetchData = async () => {
        try {
            setIsLoading(true);
            setErrorMsg("");

            const s = await adminApi.getStats();
            setStats(s);

            const u = await adminApi.getUsers();
            setUsersList(u);

            const o = await adminApi.getOrders();
            setOrdersList(o);

            const r = await adminApi.getReports();
            setReportsData(r);

        } catch (err) {
            console.error(err);
            setErrorMsg(err.response?.data?.error || "Failed to load admin data.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isHydrated) {
            if (!isAuthenticated || user?.role !== 'admin') {
                router.push("/login"); // Strictly boot non-admins
            } else {
                fetchData();
            }
        }
    }, [isAuthenticated, user, isHydrated, router]);

    const handleToggleBan = async (targetId) => {
        if (targetId === user.id) {
            alert("You cannot ban yourself.");
            return;
        }
        try {
            await adminApi.toggleBan(targetId);
            fetchData(); // Refresh list to reflect new status
        } catch (err) {
            alert("Failed to update user status.");
        }
    };

    const handleApproveSeller = async (sellerId) => {
        try {
            await adminApi.approveSeller(sellerId);
            fetchData();
        } catch (err) {
            alert("Failed to approve seller.");
        }
    };

    const handleRejectSeller = async (sellerId) => {
        try {
            await adminApi.rejectSeller(sellerId);
            fetchData();
        } catch (err) {
            alert("Failed to reject/suspend seller.");
        }
    };

    if (!isHydrated || isLoading) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    if (errorMsg) {
        return <div style={{ textAlign: "center", padding: 80, color: "var(--color-error)" }}>{errorMsg}</div>;
    }

    const sellersList = usersList.filter(u => u.role === 'seller');

    return (
        <div style={styles.page}>

            {/* Admin Header */}
            <div style={styles.headerArea}>
                <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
                    <div>
                        <div style={styles.adminBadge}>ADMINISTRATOR PORTAL</div>
                        <h1 style={styles.pageTitle}>System Management</h1>
                    </div>
                    <div style={{ textAlign: "right", color: "var(--color-text-secondary)" }}>
                        Logged in as <b>{user?.name}</b>
                    </div>
                </div>

                <div className="container">
                    <div style={styles.tabsMenu}>
                        <button style={activeTab === "overview" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("overview")}>Platform Overview</button>
                        <button style={activeTab === "users" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("users")}>Manage Users</button>
                        <button style={activeTab === "sellers" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("sellers")}>Seller Approval</button>
                        <button style={activeTab === "orders" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("orders")}>All Orders</button>
                        <button style={activeTab === "reports" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("reports")}>Sales reports</button>
                    </div>
                </div>
            </div>

            <div className="container" style={{ padding: "32px 24px" }}>

                {/* --- OVERVIEW TAB --- */}
                {activeTab === "overview" && stats && (
                    <div style={styles.fadeIn}>
                        <h3 style={{ marginBottom: 24 }}>Live Telemetry</h3>

                        <div style={styles.metricsGrid}>
                            <div style={{ ...styles.metricCard, borderLeft: "4px solid var(--color-accent)" }}>
                                <div style={styles.metricTitle}>Gross Platform Revenue</div>
                                <div style={styles.metricValue}>₹{stats.platformRevenue}</div>
                                <div style={styles.metricSub}>All cleared transactions</div>
                            </div>
                            <div style={styles.metricCard}>
                                <div style={styles.metricTitle}>Total Users</div>
                                <div style={styles.metricValue}>{stats.totalUsers}</div>
                                <div style={styles.metricSub}>{stats.totalBuyers} Buyers • {stats.totalSellers} Sellers • {stats.totalAdmins} Admins</div>
                            </div>
                            <div style={styles.metricCard}>
                                <div style={styles.metricTitle}>Books Listed</div>
                                <div style={styles.metricValue}>{stats.totalBooks}</div>
                                <div style={styles.metricSub}>Active items in ecosystem</div>
                            </div>
                        </div>

                        <div style={{ marginTop: 48, background: "white", padding: 32, borderRadius: 16, border: "1px solid var(--color-border)" }}>
                            <h4 style={{ marginBottom: 16, color: "var(--color-primary)" }}>System Health</h4>
                            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                                All backend JSON storage systems are optimal. The Multi-Role Auth Middleware is actively enforcing token integrity across public endpoints. Current simulated payment gateways are responding within median 1.5s tolerance levels.
                            </p>
                        </div>
                    </div>
                )}

                {/* --- USERS TAB --- */}
                {activeTab === "users" && (
                    <div style={styles.fadeIn}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                            <h3>Global User Dictionary</h3>
                            <input type="text" className="input" placeholder="Search accounts..." style={{ maxWidth: 300 }} disabled />
                        </div>

                        <div style={styles.tableWrap}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>ID</th>
                                        <th style={styles.th}>Name</th>
                                        <th style={styles.th}>Email</th>
                                        <th style={styles.th}>Role</th>
                                        <th style={styles.th}>Status</th>
                                        <th style={styles.th}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usersList.map(u => (
                                        <tr key={u.id} style={{ ...styles.tr, opacity: u.status === 'banned' ? 0.6 : 1 }}>
                                            <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 13, color: "var(--color-text-muted)" }}>{u.id.substring(0, 8)}</td>
                                            <td style={{ ...styles.td, fontWeight: 600 }}>{u.name}</td>
                                            <td style={{ ...styles.td }}>{u.email}</td>
                                            <td style={styles.td}>
                                                <span className={`badge badge-${u.role === 'admin' ? 'accent' : (u.role === 'seller' ? 'primary' : 'secondary')}`}>
                                                    {u.role.toUpperCase()}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{ color: u.status === 'banned' ? "var(--color-error)" : "var(--color-success)", fontWeight: 600 }}>
                                                    {u.status === 'banned' ? "BANNED" : "ACTIVE"}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                {u.role !== 'admin' && (
                                                    <button
                                                        onClick={() => handleToggleBan(u.id)}
                                                        className="btn btn-outline"
                                                        style={{ padding: "6px 12px", fontSize: 13, color: u.status === 'banned' ? "var(--color-text-primary)" : "var(--color-error)", borderColor: u.status === 'banned' ? "var(--color-border)" : "var(--color-error)" }}
                                                    >
                                                        {u.status === 'banned' ? "Unban" : "Ban User"}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* --- SELLERS TAB --- */}
                {activeTab === "sellers" && (
                    <div style={styles.fadeIn}>
                        <h3 style={{ marginBottom: 24 }}>Seller Approval Workflow</h3>
                        <div style={styles.tableWrap}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Name</th>
                                        <th style={styles.th}>Email</th>
                                        <th style={styles.th}>Status</th>
                                        <th style={styles.th}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sellersList.map(s => (
                                        <tr key={s.id} style={styles.tr}>
                                            <td style={{ ...styles.td, fontWeight: 600 }}>{s.name}</td>
                                            <td style={styles.td}>{s.email}</td>
                                            <td style={styles.td}>
                                                <span style={{ fontWeight: 600, color: s.isApproved ? "var(--color-success)" : "var(--color-accent)" }}>
                                                    {s.isApproved ? "APPROVED" : "PENDING"}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                {!s.isApproved ? (
                                                    <button onClick={() => handleApproveSeller(s.id)} className="btn btn-primary" style={{ padding: "6px 12px", fontSize: 13 }}>Approve</button>
                                                ) : (
                                                    <button onClick={() => handleRejectSeller(s.id)} className="btn btn-outline" style={{ padding: "6px 12px", fontSize: 13, color: "var(--color-error)", borderColor: "var(--color-error)" }}>Suspend</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* --- ORDERS TAB --- */}
                {activeTab === "orders" && (
                    <div style={styles.fadeIn}>
                        <h3 style={{ marginBottom: 24 }}>Global Transaction Ledger</h3>

                        {ordersList.length === 0 ? (
                            <div style={{ padding: 64, textAlign: "center", background: "white", borderRadius: 16, border: "1px dashed var(--color-border)", color: "var(--color-text-secondary)" }}>
                                No database records found.
                            </div>
                        ) : (
                            <div style={styles.tableWrap}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Order Hash</th>
                                            <th style={styles.th}>Date</th>
                                            <th style={styles.th}>Buyer Name</th>
                                            <th style={styles.th}>Items</th>
                                            <th style={styles.th}>Amount</th>
                                            <th style={styles.th}>Payment Route</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ordersList.map(o => (
                                            <tr key={o.id} style={styles.tr}>
                                                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: 13, color: "var(--color-text-muted)" }}>{o.id.substring(0, 8)}...</td>
                                                <td style={styles.td}>{new Date(o.createdAt).toLocaleString()}</td>
                                                <td style={styles.td}>{o.buyerInfo.name}</td>
                                                <td style={styles.td}>{o.items.length} book(s)</td>
                                                <td style={{ ...styles.td, fontWeight: 600, color: "var(--color-primary)" }}>₹{o.totalAmount}</td>
                                                <td style={styles.td}>
                                                    <div style={{ fontSize: 14 }}>{o.paymentMethod.toUpperCase()}</div>
                                                    <div style={{ fontSize: 12, color: o.paymentStatus === 'completed' ? "var(--color-success)" : "var(--color-accent)" }}>{o.paymentStatus}</div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* --- REPORTS TAB --- */}
                {activeTab === "reports" && (
                    <div style={styles.fadeIn}>
                        <h3 style={{ marginBottom: 24 }}>Platform Sales reports</h3>
                        <div style={styles.tableWrap}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Date</th>
                                        <th style={styles.th}>Daily Revenue</th>
                                        <th style={styles.th}>Insight</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportsData.map(r => (
                                        <tr key={r.date} style={styles.tr}>
                                            <td style={styles.td}>{r.date}</td>
                                            <td style={{ ...styles.td, fontWeight: 700, color: "var(--color-accent)" }}>₹{r.revenue}</td>
                                            <td style={styles.td}>{r.revenue > 1000 ? "🚀 High Traffic Day" : "☕ Steady Sales"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)" },
    headerArea: { background: "#111827", paddingTop: 48, color: "white" },
    adminBadge: { fontSize: 11, fontWeight: 800, background: "var(--color-accent)", color: "white", padding: "4px 8px", borderRadius: 4, display: "inline-block", marginBottom: 12, letterSpacing: 2 },
    pageTitle: { fontSize: 32, fontFamily: "var(--font-heading)", color: "white", marginBottom: 8 },

    tabsMenu: { display: "flex", gap: 32, marginTop: 16 },
    tab: { padding: "16px 0", background: "none", border: "none", borderBottom: "3px solid transparent", fontSize: 16, fontWeight: 500, color: "#9CA3AF", cursor: "pointer", transition: "all 0.2s" },
    tabActive: { padding: "16px 0", background: "none", border: "none", borderBottom: "3px solid var(--color-accent)", fontSize: 16, fontWeight: 700, color: "white", cursor: "pointer" },

    fadeIn: { animation: "fadeIn 0.3s ease-out" },

    metricsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 },
    metricCard: { background: "white", padding: 32, borderRadius: 16, border: "1px solid var(--color-border)", boxShadow: "var(--shadow-lg)" },
    metricTitle: { fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 },
    metricValue: { fontSize: 48, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 8, lineHeight: 1 },
    metricSub: { fontSize: 14, color: "var(--color-text-muted)" },

    tableWrap: { background: "white", borderRadius: 16, border: "1px solid var(--color-border)", overflow: "hidden", boxShadow: "var(--shadow-md)" },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { textAlign: "left", padding: "20px", background: "var(--color-bg)", fontSize: 12, fontWeight: 600, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: 1 },
    tr: { borderTop: "1px solid var(--color-bg)", transition: "background 0.2s" },
    td: { padding: "20px", fontSize: 14, color: "var(--color-text-primary)", verticalAlign: "middle" },

    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
