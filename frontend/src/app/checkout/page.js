"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import useCartStore from "@/store/cartStore";
import { orderApi } from "@/utils/orderApi";

export default function CheckoutPage() {
    const router = useRouter();
    const { items, getTotal, clearCart } = useCartStore();
    const [mounted, setMounted] = useState(false);

    // Form State
    const [address, setAddress] = useState({ name: "", phone: "", street: "", city: "", pinCode: "" });
    const [paymentMethod, setPaymentMethod] = useState("card");

    // View State
    const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Processing, 4: Success, 5: Error
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [orderId, setOrderId] = useState(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const subtotal = getTotal();
    const deliveryFee = items.length > 0 && subtotal < 500 ? 40 : 0;
    const totalAmount = subtotal + deliveryFee;

    if (items.length === 0 && step < 4) {
        router.push("/cart");
        return null;
    }

    const handleNextStep = (e) => {
        e.preventDefault();
        if (step === 1) {
            if (!address.name || !address.phone || !address.street || !address.pinCode) {
                setErrorMsg("Please fill in all mandatory fields.");
                return;
            }
            setErrorMsg("");
            setStep(2);
        }
    };

    const handlePlaceOrder = async () => {
        setIsLoading(true);
        setErrorMsg("");

        try {
            // 1. Create Order
            const orderPayload = {
                items: items.map(i => ({ bookId: i.bookId, quantity: i.quantity, title: i.title })),
                shippingAddress: address,
                paymentMethod
            };

            const { orderId: newOrderId } = await orderApi.create(orderPayload);
            setOrderId(newOrderId);
            setStep(3); // Show processing animation

            // 2. Process Payment via gateway simulation
            const paymentData = { paymentMethod: paymentMethod, paymentData: { cvv: "123" } }; // Mocked CVV
            await orderApi.processPayment(newOrderId, paymentData);

            // 3. Success
            clearCart();
            router.push(`/checkout/success?orderId=${newOrderId}`);

        } catch (err) {
            console.error(err);
            setErrorMsg(err.response?.data?.error || "Payment failed. Please try again.");
            setStep(5);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div className="container" style={styles.layout}>

                {/* Left Column: Flow */}
                <div style={styles.mainCol}>
                    <h1 style={styles.pageTitle}>Secure Checkout</h1>

                    {/* Progress Indicators */}
                    {step < 3 && (
                        <div style={styles.progressRow}>
                            <div style={step >= 1 ? styles.progressActive : styles.progressInactive}>1. Shipping Info</div>
                            <div style={step >= 2 ? styles.progressActive : styles.progressInactive}>2. Payment Method</div>
                        </div>
                    )}

                    {errorMsg && <div className="alert alert-error" style={{ marginBottom: 24 }}>{errorMsg}</div>}

                    {/* STEP 1: Address */}
                    {step === 1 && (
                        <div className="card" style={styles.card}>
                            <h3 style={styles.cardTitle}>Shipping Details</h3>
                            <form onSubmit={handleNextStep}>
                                <div style={styles.grid2}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Full Name *</label>
                                        <input type="text" className="input" required value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Phone Number *</label>
                                        <input type="tel" className="input" required value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
                                    </div>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Street Address *</label>
                                    <input type="text" className="input" required value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} />
                                </div>

                                <div style={styles.grid2}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>City/Town</label>
                                        <input type="text" className="input" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>PIN Code *</label>
                                        <input type="text" className="input" required value={address.pinCode} onChange={e => setAddress({ ...address, pinCode: e.target.value })} />
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 16 }}>
                                    Continue to Payment
                                </button>
                            </form>
                        </div>
                    )}

                    {/* STEP 2: Payment Section */}
                    {step === 2 && (
                        <div className="card" style={styles.card}>
                            <h3 style={styles.cardTitle}>Payment Method</h3>

                            <div style={styles.paymentOptions}>
                                {[
                                    { id: 'upi', label: 'UPI (GPay, PhonePe, Paytm)', icon: '📱' },
                                    { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
                                    { id: 'netbanking', label: 'Net Banking', icon: '🏦' },
                                    { id: 'cod', label: 'Cash on Delivery (COD)', icon: '💵' }
                                ].map((opt) => (
                                    <label key={opt.id} style={paymentMethod === opt.id ? styles.paymentOptionActive : styles.paymentOption}>
                                        <input
                                            type="radio"
                                            name="payment"
                                            value={opt.id}
                                            checked={paymentMethod === opt.id}
                                            onChange={() => setPaymentMethod(opt.id)}
                                            style={{ marginRight: 12 }}
                                        />
                                        <span style={{ fontSize: 20 }}>{opt.icon}</span>
                                        <span style={{ fontWeight: 600, color: "var(--color-text-primary)", marginLeft: 8 }}>{opt.label}</span>
                                    </label>
                                ))}
                            </div>

                            {/* Conditional Payment UI Mock */}
                            {paymentMethod === 'card' && (
                                <div style={{ marginTop: 24, padding: 24, background: "var(--color-bg)", borderRadius: 12 }}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Card Number</label>
                                        <input type="text" className="input" placeholder="0000 0000 0000 0000" />
                                    </div>
                                    <div style={styles.grid2}>
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>Expiry Date</label>
                                            <input type="text" className="input" placeholder="MM/YY" />
                                        </div>
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>CVV</label>
                                            <input type="password" className="input" placeholder="123" />
                                            <span style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: 4, display: "block" }}>Note: Prototype accepts any mock data</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {paymentMethod === 'upi' && (
                                <div style={{ marginTop: 24, padding: 24, background: "var(--color-bg)", borderRadius: 12 }}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Enter UPI ID</label>
                                        <input type="text" className="input" placeholder="username@upi" />
                                    </div>
                                </div>
                            )}

                            <div style={{ display: "flex", gap: 16, marginTop: 32 }}>
                                <button className="btn btn-outline btn-lg" onClick={() => setStep(1)}>Back</button>
                                <button
                                    className="btn btn-accent btn-lg"
                                    style={{ flex: 1, fontWeight: 700 }}
                                    onClick={handlePlaceOrder}
                                    disabled={isLoading}
                                >
                                    Pay ₹{totalAmount} & Place Order
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Processing */}
                    {step === 3 && (
                        <div className="card" style={{ padding: 64, textAlign: "center", borderRadius: 16 }}>
                            <span style={styles.spinnerLg} />
                            <h2 style={{ marginTop: 24, marginBottom: 8, color: "var(--color-primary)" }}>Processing Payment...</h2>
                            <p style={{ color: "var(--color-text-secondary)" }}>Please do not close this window or press back.</p>
                            <div style={{ marginTop: 32, display: "inline-flex", alignItems: "center", gap: 8, color: "var(--color-text-muted)", fontSize: 13 }}>
                                🔒 Secure 256-bit encryption
                            </div>
                        </div>
                    )}

                    {/* STEP 4: Success - Handled globally by routing to /checkout/success */}

                    {/* STEP 5: Error Recovery */}
                    {step === 5 && (
                        <div className="card" style={{ padding: 64, textAlign: "center", borderRadius: 16, background: "#fef2f2", border: "1px solid #fecaca" }}>
                            <div style={{ fontSize: 64, marginBottom: 16 }}>❌</div>
                            <h2 style={{ color: "#991b1b", marginBottom: 8 }}>Payment Failed</h2>
                            <p style={{ color: "var(--color-error)", marginBottom: 32 }}>We couldn't process your payment. Your card may have been declined.</p>
                            <button className="btn btn-primary btn-lg" onClick={() => setStep(2)}>Try Another Method</button>
                        </div>
                    )}
                </div>

                {/* Right Column: Mini Cart Summary */}
                <div style={styles.sidebarCol}>
                    <div className="card" style={{ padding: 24, position: "sticky", top: 24 }}>
                        <h3 style={styles.cardTitle}>Order Summary</h3>

                        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24, maxHeight: 300, overflowY: "auto" }}>
                            {items.map(item => (
                                <div key={item.bookId} style={{ display: "flex", gap: 12, borderBottom: "1px solid var(--color-border)", paddingBottom: 16 }}>
                                    <img src={item.image ? (item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`) : ""} alt="" style={{ width: 48, height: 60, objectFit: "cover", borderRadius: 4 }} />
                                    <div>
                                        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{item.title}</div>
                                        <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Qty: {item.quantity}</div>
                                        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--color-primary)", marginTop: 4 }}>₹{item.price * item.quantity}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={styles.summaryRow}>
                            <span>Items Total</span>
                            <span>₹{subtotal}</span>
                        </div>
                        <div style={styles.summaryRow}>
                            <span>Delivery</span>
                            <span>{deliveryFee === 0 ? <span style={{ color: "var(--color-success)" }}>Free</span> : `₹${deliveryFee}`}</span>
                        </div>
                        <div style={{ ...styles.summaryRow, ...styles.totalRow }}>
                            <span>Total Payable</span>
                            <span style={{ color: "var(--color-accent)", fontSize: 24, fontWeight: 800 }}>₹{totalAmount}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)", padding: "48px 0 80px" },
    pageTitle: { fontSize: 32, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 32 },
    layout: { display: "grid", gridTemplateColumns: "1fr 400px", gap: 48, alignItems: "start" },
    mainCol: { display: "flex", flexDirection: "column" },
    sidebarCol: { flex: "0 0 400px" },

    progressRow: { display: "flex", gap: 16, marginBottom: 32, borderBottom: "1px solid var(--color-border)", paddingBottom: 16 },
    progressActive: { fontSize: 14, fontWeight: 700, color: "var(--color-primary)", display: "flex", alignItems: "center", gap: 8 },
    progressInactive: { fontSize: 14, fontWeight: 500, color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: 8 },

    card: { padding: 32, background: "white", borderRadius: 16, border: "1px solid var(--color-border)" },
    cardTitle: { fontSize: 20, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--color-border)" },

    formGroup: { marginBottom: 20 },
    label: { display: "block", fontSize: 14, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },

    paymentOptions: { display: "flex", flexDirection: "column", gap: 12 },
    paymentOption: { display: "flex", alignItems: "center", padding: "16px 20px", border: "1px solid var(--color-border)", borderRadius: 12, cursor: "pointer", transition: "all 0.2s" },
    paymentOptionActive: { display: "flex", alignItems: "center", padding: "16px 20px", border: "2px solid var(--color-primary)", background: "var(--color-primary-50)", borderRadius: 12, cursor: "pointer" },

    summaryRow: { display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14, color: "var(--color-text-secondary)" },
    totalRow: { marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--color-border)", fontSize: 16, fontWeight: 600, alignItems: "center", color: "var(--color-primary)" },

    spinnerLg: { display: "inline-block", width: 64, height: 64, border: "4px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }
};
