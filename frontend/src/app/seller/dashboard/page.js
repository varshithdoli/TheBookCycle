"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import { sellerApi } from "@/utils/sellerApi";
import { bookApi } from "@/utils/bookApi";

export default function SellerDashboard() {
    const router = useRouter();
    const { user, isAuthenticated, isHydrated } = useAuthStore();
    const [activeTab, setActiveTab] = useState("overview"); // overview, listings, orders

    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    const fetchDashboardData = async () => {
        try {
            setIsLoading(true);
            const res = await sellerApi.getDashboardMetrics();
            setData(res);
        } catch (err) {
            console.error(err);
            setErrorMsg(err.response?.data?.error || "Failed to load dashboard data.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isHydrated) {
            if (!isAuthenticated || user?.role !== 'seller') {
                router.push("/login");
            } else {
                fetchDashboardData();
            }
        }
    }, [isAuthenticated, user, isHydrated, router]);

    const handleDeleteListing = async (bookId) => {
        if (!window.confirm("Are you sure you want to permanently delete this listing?")) return;
        try {
            await bookApi.delete(bookId);
            // Refresh
            fetchDashboardData();
        } catch (err) {
            alert("Failed to delete the listing.");
        }
    };

    if (!isHydrated || isLoading) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    if (errorMsg) {
        return <div style={{ textAlign: "center", padding: 80, color: "var(--color-error)" }}>{errorMsg}</div>;
    }

    const { metrics, myBooks, recentOrders } = data;

    return (
        <div style={styles.page}>
            <div style={styles.headerArea}>
                <div className="container">
                    <h1 style={styles.pageTitle}>Seller Dashboard</h1>
                    <p style={{ color: "var(--color-text-secondary)", marginBottom: 32 }}>
                        Welcome back, {user?.name}. Here's an overview of your bookstore.
                    </p>

                    <div style={styles.tabsMenu}>
                        <button style={activeTab === "overview" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("overview")}>Overview</button>
                        <button style={activeTab === "listings" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("listings")}>My Listings ({metrics.totalListings})</button>
                        <button style={activeTab === "orders" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("orders")}>Recent Orders</button>
                    </div>
                </div>
            </div>

            <div className="container" style={{ padding: "32px 24px" }}>

                {/* --- OVERVIEW TAB --- */}
                {activeTab === "overview" && (
                    <div style={styles.fadeIn}>
                        <div style={styles.metricsGrid}>
                            <div style={styles.metricCard}>
                                <div style={styles.metricTitle}>Gross Revenue</div>
                                <div style={styles.metricValue}>₹{metrics.totalRevenue}</div>
                                <div style={styles.metricSub}>From {metrics.totalSales} books sold</div>
                            </div>
                            <div style={styles.metricCard}>
                                <div style={styles.metricTitle}>Active Listings</div>
                                <div style={styles.metricValue}>{metrics.activeListings}</div>
                                <div style={styles.metricSub}>Out of {metrics.totalListings} total</div>
                            </div>
                            <div style={styles.metricCard}>
                                <div style={styles.metricTitle}>Seller Rating</div>
                                <div style={styles.metricValue}>⭐ {metrics.averageRating || "N/A"}</div>
                                <div style={styles.metricSub}>Based on {metrics.totalReviews} reviews</div>
                            </div>
                        </div>

                        <h3 style={{ marginTop: 48, marginBottom: 24, fontSize: 20 }}>Recent Activity</h3>
                        {recentOrders.length === 0 ? (
                            <div style={styles.emptyState}>No recent orders. Add more listings to attract buyers!</div>
                        ) : (
                            <div style={styles.tableWrap}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Order ID</th>
                                            <th style={styles.th}>Date</th>
                                            <th style={styles.th}>Items Sold</th>
                                            <th style={styles.th}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentOrders.slice(0, 5).map(o => (
                                            <tr key={o.orderId} style={styles.tr}>
                                                <td style={styles.td}>{o.orderId.substring(0, 8)}...</td>
                                                <td style={styles.td}>{new Date(o.date).toLocaleDateString()}</td>
                                                <td style={styles.td}>{o.items.map(i => i.title).join(", ")}</td>
                                                <td style={styles.td}>
                                                    <span className={`badge ${o.paymentStatus === 'completed' ? 'badge-primary' : 'badge-secondary'}`}>
                                                        {o.paymentStatus}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* --- LISTINGS TAB --- */}
                {activeTab === "listings" && (
                    <div style={styles.fadeIn}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                            <h3>Manage Inventory</h3>
                            <Link href="/seller/add-book" className="btn btn-primary">
                                + Add New Listing
                            </Link>
                        </div>

                        {myBooks.length === 0 ? (
                            <div style={styles.emptyState}>
                                You haven't listed any books yet.
                                <br /><br />
                                <Link href="/seller/add-book" className="btn btn-accent">Start Selling Now</Link>
                            </div>
                        ) : (
                            <div style={styles.tableWrap}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Book Title</th>
                                            <th style={styles.th}>Category</th>
                                            <th style={styles.th}>Price</th>
                                            <th style={styles.th}>Stock</th>
                                            <th style={styles.th}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myBooks.map(book => (
                                            <tr key={book.id} style={styles.tr}>
                                                <td style={styles.td}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                                        <img src={book.image ? (book.image.startsWith('http') ? book.image : `http://localhost:5000${book.image}`) : ""} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }} alt="" />
                                                        <span style={{ fontWeight: 500, color: "var(--color-primary)" }}>{book.title}</span>
                                                    </div>
                                                </td>
                                                <td style={styles.td}>{book.category}</td>
                                                <td style={styles.td}>₹{book.price}</td>
                                                <td style={styles.td}>
                                                    {book.quantity > 0 ? (
                                                        <span style={{ color: "var(--color-success)" }}>{book.quantity} left</span>
                                                    ) : (
                                                        <span style={{ color: "var(--color-error)" }}>Out of stock</span>
                                                    )}
                                                </td>
                                                <td style={styles.td}>
                                                    <div style={{ display: "flex", gap: 12 }}>
                                                        <Link href={`/seller/edit-book/${book.id}`} style={{ color: "var(--color-accent)", fontSize: 13, fontWeight: 600 }}>Edit</Link>
                                                        <button onClick={() => handleDeleteListing(book.id)} style={{ color: "var(--color-error)", fontSize: 13, background: "none", border: "none", cursor: "pointer", fontWeight: 600, padding: 0 }}>Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* --- ORDERS TAB --- */}
                {activeTab === "orders" && (
                    <div style={styles.fadeIn}>
                        <h3 style={{ marginBottom: 24 }}>Customer Orders</h3>

                        {recentOrders.length === 0 ? (
                            <div style={styles.emptyState}>No orders yet.</div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                {recentOrders.map(order => (
                                    <div key={order.orderId} style={styles.orderCard}>
                                        <div style={styles.orderHeader}>
                                            <div>
                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Order ID</div>
                                                <div style={{ fontFamily: "monospace", fontWeight: 700, color: "var(--color-primary)" }}>{order.orderId}</div>
                                            </div>
                                            <div style={{ textAlign: "right" }}>
                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Date</div>
                                                <div style={{ fontWeight: 500 }}>{new Date(order.date).toLocaleString()}</div>
                                            </div>
                                        </div>

                                        <div style={{ padding: 20 }}>
                                            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Items to Ship:</div>
                                            {order.items.map(item => (
                                                <div key={item.bookId} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 15 }}>
                                                    <span>{item.quantity}x {item.title}</span>
                                                    <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                                                </div>
                                            ))}

                                            <hr style={{ margin: "20px 0", borderTop: "1px dashed var(--color-border)" }} />

                                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                                <div>
                                                    <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}>Ship To:</div>
                                                    <div style={{ fontSize: 14, fontWeight: 500 }}>{order.shippingAddress.name}</div>
                                                    <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>{order.shippingAddress.street}, {order.shippingAddress.city} {order.shippingAddress.pinCode}</div>
                                                    <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>Phone: {order.shippingAddress.phone}</div>
                                                </div>

                                                <div style={{ textAlign: "right" }}>
                                                    <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}>Payment:</div>
                                                    <div style={{ fontSize: 14, fontWeight: 600, color: order.paymentStatus === 'completed' ? "var(--color-success)" : "var(--color-accent)" }}>
                                                        {order.paymentMethod.toUpperCase()} - {order.paymentStatus}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)" },
    headerArea: { background: "white", paddingTop: 48, borderBottom: "1px solid var(--color-border)" },
    pageTitle: { fontSize: 32, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 8 },

    tabsMenu: { display: "flex", gap: 32 },
    tab: { padding: "12px 0", background: "none", border: "none", borderBottom: "3px solid transparent", fontSize: 16, fontWeight: 600, color: "var(--color-text-secondary)", cursor: "pointer", transition: "all 0.2s" },
    tabActive: { padding: "12px 0", background: "none", border: "none", borderBottom: "3px solid var(--color-primary)", fontSize: 16, fontWeight: 700, color: "var(--color-primary)", cursor: "pointer" },

    fadeIn: { animation: "fadeIn 0.3s ease-out" },

    metricsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 24 },
    metricCard: { background: "white", padding: 24, borderRadius: 16, border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" },
    metricTitle: { fontSize: 14, fontWeight: 600, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
    metricValue: { fontSize: 36, fontWeight: 800, color: "var(--color-primary)", marginBottom: 4 },
    metricSub: { fontSize: 13, color: "var(--color-text-muted)" },

    tableWrap: { background: "white", borderRadius: 16, border: "1px solid var(--color-border)", overflow: "hidden" },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { textAlign: "left", padding: "16px 20px", background: "var(--color-primary-50)", fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: 1 },
    tr: { borderTop: "1px solid var(--color-border)" },
    td: { padding: "16px 20px", fontSize: 15, color: "var(--color-text-primary)", verticalAlign: "middle" },

    emptyState: { padding: 64, textAlign: "center", background: "white", borderRadius: 16, border: "1px dashed var(--color-border)", color: "var(--color-text-secondary)" },

    orderCard: { background: "white", borderRadius: 16, border: "1px solid var(--color-border)", overflow: "hidden" },
    orderHeader: { background: "var(--color-primary-50)", padding: "16px 20px", display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--color-border)" },

    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
