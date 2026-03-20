"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import { featuresApi } from "@/utils/featuresApi";

export default function ExchangesPage() {
    const router = useRouter();
    const { user, isAuthenticated, isHydrated } = useAuthStore();
    const [activeTab, setActiveTab] = useState("received");
    const [sent, setSent] = useState([]);
    const [received, setReceived] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchExchanges = async () => {
        try {
            setIsLoading(true);
            const data = await featuresApi.getExchanges();
            setSent(data.sent || []);
            setReceived(data.received || []);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isHydrated) {
            if (!isAuthenticated) router.push("/login");
            else fetchExchanges();
        }
    }, [isAuthenticated, isHydrated]);

    const handleRespond = async (id, action) => {
        try {
            await featuresApi.respondToExchange(id, action);
            fetchExchanges();
        } catch (err) {
            alert("Failed to process exchange.");
        }
    };

    if (!isHydrated) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    if (!isAuthenticated) {
        return (
            <div style={{ textAlign: "center", padding: 80 }}>
                <h2>Please log in to view exchanges</h2>
                <p style={{ color: "var(--color-text-secondary)", margin: "16px 0 32px" }}>You need an account to swap books with other readers.</p>
                <Link href="/login" className="btn btn-primary btn-lg">Login</Link>
            </div>
        );
    }

    if (isLoading) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    return (
        <div style={styles.page}>
            <div className="container" style={{ maxWidth: 900 }}>
                <h1 style={styles.title}>🔄 Book Exchanges</h1>
                <p style={{ color: "var(--color-text-secondary)", marginBottom: 32 }}>Swap books with other readers instead of buying.</p>

                <div style={styles.tabsMenu}>
                    <button style={activeTab === "received" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("received")}>
                        Incoming ({received.length})
                    </button>
                    <button style={activeTab === "sent" ? styles.tabActive : styles.tab} onClick={() => setActiveTab("sent")}>
                        Sent ({sent.length})
                    </button>
                </div>

                {activeTab === "received" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {received.length === 0 ? (
                            <div style={styles.emptyState}>No incoming exchange requests yet.</div>
                        ) : (
                            received.map(ex => (
                                <div key={ex.id} style={styles.exchangeCard}>
                                    <div style={styles.exchangeHeader}>
                                        <div>
                                            <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>From: </span>
                                            <span style={{ fontWeight: 700 }}>{ex.requesterName}</span>
                                        </div>
                                        <span className={`badge badge-${ex.status === 'pending' ? 'accent' : (ex.status === 'accepted' ? 'primary' : 'secondary')}`}>
                                            {ex.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <div style={styles.exchangeBody}>
                                        <div style={styles.swapVisual}>
                                            <div style={styles.swapBook}>
                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>They offer</div>
                                                <div style={{ fontWeight: 600 }}>{ex.offeredBookTitle}</div>
                                            </div>
                                            <div style={{ fontSize: 24 }}>⇄</div>
                                            <div style={styles.swapBook}>
                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>For your</div>
                                                <div style={{ fontWeight: 600 }}>{ex.wantedBookTitle}</div>
                                            </div>
                                        </div>
                                        {ex.message && <p style={{ fontSize: 14, color: "var(--color-text-secondary)", marginTop: 12, fontStyle: "italic" }}>"{ex.message}"</p>}
                                        {ex.status === 'pending' && (
                                            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                                                <button onClick={() => handleRespond(ex.id, 'accept')} className="btn btn-primary" style={{ fontSize: 13 }}>✅ Accept</button>
                                                <button onClick={() => handleRespond(ex.id, 'decline')} className="btn btn-outline" style={{ fontSize: 13, color: "var(--color-error)", borderColor: "var(--color-error)" }}>Decline</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === "sent" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {sent.length === 0 ? (
                            <div style={styles.emptyState}>
                                You haven't sent any exchange requests.
                                <br /><br />
                                <Link href="/browse" className="btn btn-accent">Find Books to Exchange</Link>
                            </div>
                        ) : (
                            sent.map(ex => (
                                <div key={ex.id} style={styles.exchangeCard}>
                                    <div style={styles.exchangeHeader}>
                                        <span style={{ fontWeight: 600 }}>Exchange Request</span>
                                        <span className={`badge badge-${ex.status === 'pending' ? 'accent' : (ex.status === 'accepted' ? 'primary' : 'secondary')}`}>
                                            {ex.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <div style={styles.exchangeBody}>
                                        <div style={styles.swapVisual}>
                                            <div style={styles.swapBook}>
                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>You offered</div>
                                                <div style={{ fontWeight: 600 }}>{ex.offeredBookTitle}</div>
                                            </div>
                                            <div style={{ fontSize: 24 }}>⇄</div>
                                            <div style={styles.swapBook}>
                                                <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 4 }}>For</div>
                                                <div style={{ fontWeight: 600 }}>{ex.wantedBookTitle}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)", padding: "48px 0" },
    title: { fontSize: 32, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 8 },
    tabsMenu: { display: "flex", gap: 32, marginBottom: 24 },
    tab: { padding: "12px 0", background: "none", border: "none", borderBottom: "3px solid transparent", fontSize: 16, fontWeight: 600, color: "var(--color-text-secondary)", cursor: "pointer" },
    tabActive: { padding: "12px 0", background: "none", border: "none", borderBottom: "3px solid var(--color-primary)", fontSize: 16, fontWeight: 700, color: "var(--color-primary)", cursor: "pointer" },
    emptyState: { textAlign: "center", padding: 64, background: "white", borderRadius: 16, border: "1px dashed var(--color-border)", color: "var(--color-text-secondary)" },
    exchangeCard: { background: "white", borderRadius: 16, border: "1px solid var(--color-border)", overflow: "hidden" },
    exchangeHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "var(--color-bg)", borderBottom: "1px solid var(--color-border)" },
    exchangeBody: { padding: 20 },
    swapVisual: { display: "flex", alignItems: "center", justifyContent: "center", gap: 24 },
    swapBook: { flex: 1, textAlign: "center", padding: 16, background: "var(--color-bg)", borderRadius: 12 },
    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
