"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function SuccessContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("orderId");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div style={styles.page}>
            <div className="container" style={styles.container}>
                <div className="card" style={styles.card}>
                    <div style={styles.iconBox}>
                        <span style={styles.icon}>🎉</span>
                    </div>

                    <h1 style={styles.title}>Order Confirmed!</h1>

                    <p style={styles.message}>
                        Thank you for your purchase. Your order has been placed successfully and is now being processed by the seller.
                    </p>

                    {orderId && (
                        <div style={styles.orderBox}>
                            <span style={styles.orderLabel}>Order ID</span>
                            <span style={styles.orderId}>{orderId}</span>
                        </div>
                    )}

                    <div style={styles.impactBox}>
                        <div style={styles.impactIcon}>🌱</div>
                        <div>
                            <div style={styles.impactTitle}>Eco-Impact</div>
                            <div style={styles.impactText}>By choosing second-hand, you just helped save paper and reduce carbon emissions!</div>
                        </div>
                    </div>

                    <div style={styles.actions}>
                        <Link href="/profile" className="btn btn-primary btn-lg" style={{ flex: 1, textAlign: "center" }}>
                            Track Order
                        </Link>
                        <Link href="/browse" className="btn btn-outline btn-lg" style={{ flex: 1, textAlign: "center" }}>
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}>Loading confirmation...</div>}>
            <SuccessContent />
        </Suspense>
    );
}

const styles = {
    page: { minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-bg)", padding: "48px 0" },
    container: { maxWidth: 600, margin: "0 auto" },
    card: { padding: "48px 40px", textAlign: "center", background: "white", borderRadius: 24, boxShadow: "var(--shadow-lg)" },

    iconBox: { width: 96, height: 96, borderRadius: "50%", background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" },
    icon: { fontSize: 48 },

    title: { fontSize: 32, fontFamily: "var(--font-heading)", color: "#166534", marginBottom: 16 },
    message: { fontSize: 16, color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: 32 },

    orderBox: { background: "var(--color-bg)", padding: "16px 24px", borderRadius: 12, border: "1px dashed var(--color-border)", display: "inline-block", marginBottom: 32 },
    orderLabel: { display: "block", fontSize: 13, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
    orderId: { fontSize: 18, fontFamily: "monospace", fontWeight: 700, color: "var(--color-primary)" },

    impactBox: { display: "flex", alignItems: "center", gap: 16, background: "var(--color-primary-50)", padding: 24, borderRadius: 16, textAlign: "left", marginBottom: 40 },
    impactIcon: { fontSize: 32 },
    impactTitle: { fontSize: 15, fontWeight: 700, color: "var(--color-primary)", marginBottom: 4 },
    impactText: { fontSize: 14, color: "var(--color-text-secondary)", lineHeight: 1.5 },

    actions: { display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }
};
