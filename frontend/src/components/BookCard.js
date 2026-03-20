"use client";

import Link from "next/link";
import useCartStore from "@/store/cartStore";

export default function BookCard({ book }) {
    const addToCart = useCartStore((state) => state.addItem);

    const fallbackImage = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400";
    const imageUrl = book.image
        ? (book.image.startsWith('http') ? book.image : `http://localhost:5000${book.image}`)
        : fallbackImage;

    return (
        <div className="card" style={styles.card}>
            <Link href={`/book/${book.id}`} style={styles.imageWrap}>
                <img
                    src={imageUrl}
                    alt={book.title}
                    style={styles.image}
                />
                <div style={styles.formatBadge}>
                    {book.format === 'digital' ? '📱 eBook' : book.format === 'both' ? '📚 Print + eBook' : '📖 Print'}
                </div>
            </Link>

            <div style={styles.content}>
                <div style={styles.meta}>
                    <span className="badge badge-primary">{book.category}</span>
                    <span style={styles.condition}>{book.condition}</span>
                </div>

                <Link href={`/book/${book.id}`} style={{ textDecoration: 'none' }}>
                    <h3 style={styles.title} title={book.title}>
                        {book.title}
                    </h3>
                </Link>
                <p style={styles.author}>by {book.author}</p>

                <div style={styles.footer}>
                    <div>
                        <span style={styles.price}>₹{book.price}</span>
                        <div style={styles.seller}>Seller: {book.sellerName}</div>
                    </div>
                    <button
                        className="btn btn-primary"
                        style={styles.addBtn}
                        onClick={(e) => {
                            e.preventDefault();
                            addToCart(book);
                        }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <path d="M16 10a4 4 0 0 1-8 0"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    card: {
        padding: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        height: "100%",
    },
    imageWrap: {
        position: "relative",
        paddingTop: "135%", // aspect ratio 3:4ish
        backgroundColor: "#f3f4f6",
        display: "block",
    },
    image: {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
    },
    formatBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
        color: "white",
        fontSize: 11,
        fontWeight: 600,
        padding: "4px 8px",
        borderRadius: 6,
    },
    content: {
        padding: 20,
        display: "flex",
        flexDirection: "column",
        flex: 1,
    },
    meta: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    condition: {
        fontSize: 12,
        color: "var(--color-text-secondary)",
        fontWeight: 500,
    },
    title: {
        fontFamily: "var(--font-heading)",
        fontSize: 16,
        fontWeight: 700,
        color: "var(--color-text-primary)",
        marginBottom: 4,
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
        lineHeight: 1.4,
    },
    author: {
        fontSize: 13,
        color: "var(--color-text-muted)",
        marginBottom: "auto", // Pushes footer to bottom
        paddingBottom: 16,
    },
    footer: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        paddingTop: 16,
        borderTop: "1px solid var(--color-border)",
    },
    price: {
        fontFamily: "var(--font-heading)",
        fontSize: 20,
        fontWeight: 800,
        color: "var(--color-accent)",
        display: "block",
    },
    seller: {
        fontSize: 11,
        color: "var(--color-text-muted)",
        marginTop: 2,
    },
    addBtn: {
        width: 40,
        height: 40,
        padding: 0,
        borderRadius: "50%",
    }
};
