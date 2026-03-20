"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import { featuresApi } from "@/utils/featuresApi";

export default function WishlistPage() {
    const router = useRouter();
    const { isAuthenticated, isHydrated } = useAuthStore();
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchWishlist = async () => {
        try {
            setIsLoading(true);
            const data = await featuresApi.getWishlist();
            setItems(data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isHydrated) {
            if (!isAuthenticated) router.push("/login");
            else fetchWishlist();
        }
    }, [isAuthenticated, isHydrated]);

    const handleRemove = async (bookId) => {
        try {
            await featuresApi.removeFromWishlist(bookId);
            setItems(prev => prev.filter(i => i.bookId !== bookId));
        } catch (err) { alert("Failed to remove."); }
    };

    if (!isHydrated || isLoading) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    return (
        <div style={styles.page}>
            <div className="container" style={{ maxWidth: 900 }}>
                <h1 style={styles.title}>❤️ My Wishlist</h1>
                <p style={{ color: "var(--color-text-secondary)", marginBottom: 32 }}>Books you've saved for later.</p>

                {items.length === 0 ? (
                    <div style={styles.emptyState}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
                        <h3>Your wishlist is empty</h3>
                        <p style={{ color: "var(--color-text-muted)", marginTop: 8 }}>Browse our collection and tap ❤️ to save books here.</p>
                        <Link href="/browse" className="btn btn-primary" style={{ marginTop: 24 }}>Explore Books</Link>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {items.map(item => (
                            <div key={item.id} style={styles.card}>
                                <img
                                    src={item.book.image ? (item.book.image.startsWith('http') ? item.book.image : `http://localhost:5000${item.book.image}`) : "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400"}
                                    alt={item.book.title}
                                    style={styles.cardImage}
                                />
                                <div style={styles.cardBody}>
                                    <Link href={`/book/${item.book.id}`} style={{ textDecoration: "none" }}>
                                        <h4 style={styles.cardTitle}>{item.book.title}</h4>
                                    </Link>
                                    <p style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>by {item.book.author}</p>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                                        <span style={{ fontSize: 20, fontWeight: 800, color: "var(--color-accent)" }}>₹{item.book.price}</span>
                                        <button onClick={() => handleRemove(item.bookId)} style={styles.removeBtn}>Remove</button>
                                    </div>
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
    title: { fontSize: 32, fontFamily: "var(--font-heading)", color: "var(--color-primary)" },
    emptyState: { textAlign: "center", padding: 64, background: "white", borderRadius: 16, border: "1px dashed var(--color-border)" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 },
    card: { background: "white", borderRadius: 16, overflow: "hidden", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", transition: "transform 0.2s, box-shadow 0.2s" },
    cardImage: { width: "100%", height: 200, objectFit: "cover" },
    cardBody: { padding: 16 },
    cardTitle: { fontSize: 16, fontWeight: 700, color: "var(--color-primary)", marginBottom: 4, lineHeight: 1.3 },
    removeBtn: { background: "none", border: "1px solid var(--color-error)", color: "var(--color-error)", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" },
    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
