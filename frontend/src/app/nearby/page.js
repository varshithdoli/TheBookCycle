"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { featuresApi } from "@/utils/featuresApi";
import useAuthStore from "@/store/authStore";
import { useRouter } from "next/navigation";

export default function NearbySellersPage() {
    const router = useRouter();
    const { user, isAuthenticated, isHydrated } = useAuthStore();
    const [sellers, setSellers] = useState([]);
    const [locationQuery, setLocationQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isHydrated) {
            const defaultLoc = user?.address ? user.address.split(",")[0] : "";
            setLocationQuery(defaultLoc);
            if (defaultLoc) fetchSellers(defaultLoc);
        }
    }, [isHydrated, user]);

    const fetchSellers = async (loc) => {
        try {
            setIsLoading(true);
            const data = await featuresApi.getNearbySellers(loc);
            setSellers(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setSellers([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchSellers(locationQuery);
    };

    if (!isHydrated) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    return (
        <div style={styles.page}>
            <div className="container">

                <div style={styles.header}>
                    <h1 style={styles.title}>📍 Nearby Sellers</h1>
                    <p style={styles.subtitle}>Find local book owners in your city to save on delivery fees and arrange quick book exchanges.</p>
                </div>

                <form onSubmit={handleSearch} style={styles.searchForm}>
                    <input
                        type="text"
                        placeholder="Enter city or neighborhood..."
                        value={locationQuery}
                        onChange={(e) => setLocationQuery(e.target.value)}
                        style={styles.input}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: "0 24px" }}>Search Map</button>
                </form>

                {sellers.length === 0 ? (
                    <div style={styles.emptyState}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>🗺️</div>
                        <h3>No sellers found nearby</h3>
                        <p style={{ color: "var(--color-text-muted)", marginTop: 8 }}>Try expanding your search to a broader area.</p>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {sellers.map((seller) => (
                            <div key={seller.id} style={styles.sellerCard}>
                                <div style={styles.sellerHeader}>
                                    <div style={styles.avatarPlaceholder}>{seller.name.charAt(0).toUpperCase()}</div>
                                    <div>
                                        <h3 style={{ fontSize: 18, color: "var(--color-primary)", marginBottom: 4 }}>{seller.name}</h3>
                                        <p style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>🏠 {seller.address}</p>
                                        <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 2 }}>📚 {seller.booksCount} active listings</p>
                                    </div>
                                </div>

                                <div style={styles.sellerBooks}>
                                    {seller.sampleBooks.map(book => (
                                        <Link href={`/book/${book.id}`} key={book.id} style={styles.miniBookCard}>
                                            <img
                                                src={book.image ? (book.image.startsWith('http') ? book.image : `http://localhost:5000${book.image}`) : "/favicon.ico"}
                                                alt=""
                                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                            />
                                            <div style={styles.miniBookTitle}>{book.title}</div>
                                            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--color-accent)" }}>₹{book.price}</div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)", padding: "48px 0" },
    header: { textAlign: "center", marginBottom: 40 },
    title: { fontSize: 36, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 12 },
    subtitle: { fontSize: 16, color: "var(--color-text-secondary)", maxWidth: 600, margin: "0 auto" },
    searchForm: { display: "flex", gap: 12, maxWidth: 600, margin: "0 auto 48px auto" },
    input: { flex: 1, padding: "14px 20px", borderRadius: 12, border: "2px solid var(--color-border)", fontSize: 16, outline: "none" },

    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 32 },
    sellerCard: { background: "white", borderRadius: 20, padding: 24, boxShadow: "var(--shadow-sm)", border: "1px solid var(--color-border)" },
    sellerHeader: { display: "flex", gap: 16, alignItems: "center", marginBottom: 24 },
    avatarPlaceholder: { width: 56, height: 56, borderRadius: "50%", background: "var(--color-primary-100)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700 },

    sellerBooks: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, borderTop: "1px solid var(--color-border)", paddingTop: 20 },
    miniBookCard: { display: "flex", flexDirection: "column", gap: 8, textDecoration: "none", color: "inherit", overflow: "hidden" },
    miniBookImage: { width: "100%", height: 100, objectFit: "cover", borderRadius: 8, border: "1px solid var(--color-border)" },
    miniBookTitle: { fontSize: 11, fontWeight: 600, lineHeight: 1.3, display: "-webkit-box", textOverflow: "ellipsis", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden" },

    emptyState: { textAlign: "center", padding: 64, background: "white", borderRadius: 16, border: "1px dashed var(--color-border)" },
    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
