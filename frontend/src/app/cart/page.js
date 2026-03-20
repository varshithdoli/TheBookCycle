"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useCartStore from "@/store/cartStore";

export default function CartPage() {
    const router = useRouter();
    const { items, removeItem, updateQuantity, getTotal } = useCartStore();
    const [mounted, setMounted] = useState(false);

    // Hydration fix for Zustand
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const subtotal = getTotal();
    const deliveryFee = items.length > 0 && subtotal < 500 ? 40 : 0;
    const total = subtotal + deliveryFee;

    if (items.length === 0) {
        return (
            <div style={styles.page}>
                <div className="container" style={styles.emptyContainer}>
                    <div style={styles.emptyIcon}>🛒</div>
                    <h2 style={{ marginBottom: 16 }}>Your cart is empty</h2>
                    <p style={{ color: "var(--color-text-secondary)", marginBottom: 32 }}>
                        Looks like you haven't added any books to your cart yet.
                    </p>
                    <Link href="/browse" className="btn btn-primary btn-lg">
                        Start Browsing
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.page}>
            <div className="container">
                <h1 style={styles.pageTitle}>Shopping Cart ({items.length} items)</h1>

                <div style={styles.layout}>
                    {/* Main Cart Items Component */}
                    <div style={styles.itemsList}>
                        {items.map((item) => (
                            <div key={item.bookId} style={styles.cartItem}>
                                <div style={styles.itemImageWrap}>
                                    <img
                                        src={item.image ? (item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`) : "https://images.unsplash.com/photo-1544947950-fa07a98d237f"}
                                        alt={item.title}
                                        style={styles.itemImage}
                                    />
                                </div>

                                <div style={styles.itemDetails}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={styles.itemTitle}>{item.title}</h3>
                                        <p style={styles.itemAuthor}>by {item.author}</p>
                                        <div style={styles.itemMeta}>
                                            <span className="badge badge-primary" style={{ padding: "4px 8px" }}>{item.format}</span>
                                            <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>Seller: {item.sellerName}</span>
                                        </div>
                                    </div>

                                    <div style={styles.itemActions}>
                                        <div style={styles.quantityControl}>
                                            <button
                                                style={styles.qtyBtn}
                                                onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                            >
                                                -
                                            </button>
                                            <span style={styles.qtyValue}>{item.quantity}</span>
                                            <button
                                                style={styles.qtyBtn}
                                                onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                                            // Note: realistically, respect stock limits here
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div style={{ textAlign: "right" }}>
                                            <div style={styles.itemPrice}>₹{item.price * item.quantity}</div>
                                            <button
                                                style={styles.removeBtn}
                                                onClick={() => removeItem(item.bookId)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Checkout Summary Component */}
                    <div style={styles.summaryBox}>
                        <h3 style={styles.summaryTitle}>Order Summary</h3>

                        <div style={styles.summaryRow}>
                            <span>Subtotal ({items.length} items)</span>
                            <span>₹{subtotal}</span>
                        </div>

                        <div style={styles.summaryRow}>
                            <span>Delivery Fee</span>
                            <span>{deliveryFee === 0 ? <span style={{ color: "var(--color-success)" }}>Free</span> : `₹${deliveryFee}`}</span>
                        </div>

                        <div style={{ ...styles.summaryRow, ...styles.totalRow }}>
                            <span>Total</span>
                            <span style={{ color: "var(--color-accent)", fontSize: 24 }}>₹{total}</span>
                        </div>

                        {subtotal < 500 && (
                            <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24, textAlign: "center" }}>
                                Add ₹{500 - subtotal} more to your cart for FREE delivery!
                            </p>
                        )}

                        <button
                            className="btn btn-accent btn-lg"
                            style={{ width: "100%", fontWeight: 700 }}
                            onClick={() => router.push('/checkout')}
                        >
                            Proceed to Checkout
                        </button>

                        <div style={styles.secureCheckout}>
                            🔒 Secure Checkout Guaranteed
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { padding: "48px 0", minHeight: "100vh", background: "var(--color-bg)" },
    pageTitle: { fontSize: 32, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 32 },
    emptyContainer: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", background: "white", borderRadius: 16, border: "1px dashed var(--color-border)" },
    emptyIcon: { fontSize: 64, marginBottom: 16 },

    layout: { display: "grid", gridTemplateColumns: "1fr 350px", gap: 32, alignItems: "flex-start" },

    // Left List
    itemsList: { display: "flex", flexDirection: "column", gap: 16 },
    cartItem: { display: "flex", gap: 24, padding: 24, background: "white", borderRadius: 16, border: "1px solid var(--color-border)" },
    itemImageWrap: { width: 100, flexShrink: 0, borderRadius: 8, overflow: "hidden", background: "#f3f4f6" },
    itemImage: { width: "100%", height: "100%", objectFit: "cover", aspectRatio: "3/4" },
    itemDetails: { flex: 1, display: "flex", gap: 24 },
    itemTitle: { fontSize: 18, fontWeight: 700, color: "var(--color-primary)", marginBottom: 4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" },
    itemAuthor: { fontSize: 14, color: "var(--color-text-secondary)", marginBottom: 12 },
    itemMeta: { display: "flex", alignItems: "center", gap: 12 },

    itemActions: { display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-end", minWidth: 120 },
    quantityControl: { display: "flex", alignItems: "center", border: "1px solid var(--color-border)", borderRadius: 8, overflow: "hidden" },
    qtyBtn: { width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-bg)", border: "none", cursor: "pointer", fontSize: 16 },
    qtyValue: { width: 32, textAlign: "center", fontSize: 14, fontWeight: 600 },

    itemPrice: { fontSize: 20, fontWeight: 800, color: "var(--color-primary)", marginBottom: 8 },
    removeBtn: { background: "none", border: "none", color: "var(--color-error)", fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0 },

    // Right Summary
    summaryBox: { position: "sticky", top: 24, padding: 24, background: "white", borderRadius: 16, border: "1px solid var(--color-border)", boxShadow: "var(--shadow-md)" },
    summaryTitle: { fontSize: 20, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--color-border)" },
    summaryRow: { display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 15, color: "var(--color-text-secondary)" },
    totalRow: { marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--color-border)", fontSize: 18, fontWeight: 700, alignItems: "center", color: "var(--color-primary)" },
    secureCheckout: { textAlign: "center", fontSize: 12, color: "var(--color-text-muted)", marginTop: 16, fontWeight: 500 }
};
