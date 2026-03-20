"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { bookApi } from "@/utils/bookApi";
import Link from 'next/link';
import useCartStore from "@/store/cartStore";
import useAuthStore from "@/store/authStore";
import ReviewSection from '@/components/ReviewSection';
import { featuresApi } from "@/utils/featuresApi";

export default function BookDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const addToCart = useCartStore((state) => state.addItem);
    const { isAuthenticated } = useAuthStore();

    const [book, setBook] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isWishlisted, setIsWishlisted] = useState(false);

    useEffect(() => {
        fetchBook();
    }, [id]);

    const fetchBook = async () => {
        try {
            const data = await bookApi.getById(id);
            setBook(data);
        } catch (err) {
            console.error(err);
            setError("Book not found or an error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
                <span style={styles.spinner} />
            </div>
        );
    }

    if (error || !book) {
        return (
            <div style={{ textAlign: "center", padding: "80px 20px" }}>
                <h2 style={{ marginBottom: 16 }}>{error || "Book not found"}</h2>
                <a href="/browse" className="btn btn-primary">Browse All Books</a>
            </div>
        );
    }

    const fallbackImage = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800";
    const imageUrl = book.image
        ? (book.image.startsWith('http') ? book.image : `http://localhost:5000${book.image}`)
        : fallbackImage;

    return (
        <div style={styles.page}>
            <div className="container">

                {/* Breadcrumbs */}
                <div style={styles.breadcrumbs}>
                    <a href="/">Home</a> <span>/</span>
                    <a href={`/browse?category=${book.category}`}>{book.category}</a> <span>/</span>
                    <span style={{ color: "var(--color-text-primary)" }}>{book.title}</span>
                </div>

                <div style={styles.layout}>

                    {/* Left: Image Gallery (Single image for now) */}
                    <div style={styles.imageCol}>
                        <div style={styles.mainImageWrap}>
                            <img src={imageUrl} alt={book.title} style={styles.mainImage} />
                            <div style={styles.formatBadge}>
                                {book.format === 'digital' ? '📱 eBook' : book.format === 'both' ? '📚 Print + eBook' : '📖 Print Format'}
                            </div>
                        </div>

                        <div style={styles.guaranteeBox}>
                            <div style={styles.guaranteeItem}>
                                <span>🛡️</span> Buyer Protection
                            </div>
                            <div style={styles.guaranteeItem}>
                                <span>♻️</span> Eco-Friendly Choice
                            </div>
                            <div style={styles.guaranteeItem}>
                                <span>⭐</span> Verified Seller
                            </div>
                        </div>
                    </div>

                    {/* Right: Details & Purchase Actions */}
                    <div style={styles.infoCol}>
                        <div style={styles.metaRow}>
                            <span className="badge badge-primary">{book.category}</span>
                            <span style={{ fontSize: 13, color: "var(--color-text-secondary)", fontWeight: 500 }}>
                                ISBN: {book.isbn || "N/A"}
                            </span>
                        </div>

                        <h1 style={styles.title}>{book.title}</h1>
                        <p style={styles.author}>by <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>{book.author}</span></p>

                        <div style={styles.pricingBox}>
                            <div style={styles.priceRow}>
                                <span style={styles.price}>₹{book.price}</span>
                                <span style={styles.condition}>Condition: {book.condition}</span>
                            </div>
                            {book.quantity < 3 ? (
                                <div style={{ color: "var(--color-error)", fontSize: 13, fontWeight: 600, marginTop: 12 }}>
                                    Only {book.quantity} left in stock - order soon.
                                </div>
                            ) : (
                                <div style={{ color: "var(--color-success)", fontSize: 13, fontWeight: 600, marginTop: 12 }}>
                                    In Stock ({book.quantity} available)
                                </div>
                            )}
                        </div>

                        <div style={styles.actionSection}>
                            <button
                                className="btn btn-accent btn-lg"
                                style={styles.addCartBtn}
                                onClick={() => addToCart(book)}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                                    <line x1="3" y1="6" x2="21" y2="6"></line>
                                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                                </svg>
                                Add to Cart
                            </button>

                            {(book.format === 'digital' || book.format === 'both') && (
                                <Link href={`/reader?bookId=${book.id}`} className="btn btn-primary btn-lg" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    📖 Read Online
                                </Link>
                            )}

                            <button className="btn btn-outline btn-lg" style={{ ...styles.wishlistBtn, color: isWishlisted ? '#e53e3e' : undefined }} onClick={async () => {
                                if (!isAuthenticated) { router.push('/login'); return; }
                                try {
                                    if (isWishlisted) { await featuresApi.removeFromWishlist(book.id); setIsWishlisted(false); }
                                    else { await featuresApi.addToWishlist(book.id); setIsWishlisted(true); }
                                } catch (e) { }
                            }}>
                                {isWishlisted ? '❤️' : '🤍'}
                            </button>
                        </div>

                        {/* Seller Info */}
                        <div style={styles.sellerBox}>
                            <h3 style={styles.sectionTitle}>Sold by</h3>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <div style={styles.sellerAvatar}>{book.sellerName[0]?.toUpperCase() || 'S'}</div>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{book.sellerName}</div>
                                    <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Member since 2026</div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div style={styles.descBox}>
                            <h3 style={styles.sectionTitle}>Description</h3>
                            <p style={styles.description}>
                                {book.description || "No description provided by the seller."}
                            </p>
                        </div>

                        {/* Reviews */}
                        <ReviewSection targetId={book.id} targetType="book" />

                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { padding: "32px 0 80px", background: "var(--color-bg)", minHeight: "100vh" },
    breadcrumbs: { display: "flex", gap: 8, fontSize: 13, color: "var(--color-text-muted)", marginBottom: 32 },
    layout: { display: "grid", gridTemplateColumns: "minmax(300px, 45%) 1fr", gap: 48, alignItems: "start" },

    // Left Column
    imageCol: { position: "sticky", top: 24 },
    mainImageWrap: { position: "relative", borderRadius: 16, overflow: "hidden", boxShadow: "var(--shadow-lg)", background: "white", padding: 16 },
    mainImage: { width: "100%", height: "auto", aspectRatio: "3/4", objectFit: "cover", borderRadius: 8 },
    formatBadge: { position: "absolute", top: 32, right: 32, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", color: "white", padding: "8px 16px", borderRadius: 8, fontWeight: 600, fontSize: 14 },
    guaranteeBox: { display: "flex", justifyContent: "space-between", marginTop: 24, padding: "16px 24px", background: "white", borderRadius: 12, border: "1px dashed var(--color-border)" },
    guaranteeItem: { fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: 8 },

    // Right Column
    infoCol: { display: "flex", flexDirection: "column" },
    metaRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
    title: { fontSize: 36, marginBottom: 8, color: "var(--color-primary)", lineHeight: 1.2 },
    author: { fontSize: 18, color: "var(--color-text-secondary)", marginBottom: 32 },

    pricingBox: { padding: 24, background: "white", borderRadius: 16, border: "1px solid var(--color-border)", marginBottom: 32 },
    priceRow: { display: "flex", justifyContent: "space-between", alignItems: "end", paddingBottom: 16, borderBottom: "1px solid var(--color-border)" },
    price: { fontSize: 40, fontWeight: 800, color: "var(--color-accent)", lineHeight: 1 },
    condition: { fontSize: 14, fontWeight: 600, color: "var(--color-text-secondary)", background: "var(--color-bg)", padding: "4px 12px", borderRadius: 20 },

    actionSection: { display: "flex", gap: 16, marginBottom: 32 },
    addCartBtn: { flex: 1, boxShadow: "var(--shadow-accent)" },
    wishlistBtn: { padding: "0 24px", fontSize: 20 },

    sellerBox: { padding: "20px 24px", background: "white", borderRadius: 16, border: "1px solid var(--color-border)", marginBottom: 24 },
    sellerAvatar: { width: 48, height: 48, borderRadius: "50%", background: "var(--color-primary-100)", color: "var(--color-primary)", fontSize: 20, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" },

    descBox: { padding: 32, background: "white", borderRadius: 16, border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" },
    sectionTitle: { fontSize: 18, marginBottom: 16, fontFamily: "var(--font-heading)", color: "var(--color-primary)" },
    description: { fontSize: 15, lineHeight: 1.7, color: "var(--color-text-secondary)", whiteSpace: "pre-wrap" },

    spinner: { width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
