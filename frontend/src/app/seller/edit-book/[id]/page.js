"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import useAuthStore from "@/store/authStore";
import { bookApi } from "@/utils/bookApi";

export default function EditBookPage() {
    const router = useRouter();
    const { id } = useParams();
    const { user, isAuthenticated, isHydrated } = useAuthStore();

    const [formData, setFormData] = useState({
        title: "", author: "", category: "Fiction",
        condition: "Good", description: "", price: "", quantity: "1"
    });
    const [imageFile, setImageFile] = useState(null);

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        if (isHydrated) {
            if (!isAuthenticated || user?.role !== 'seller') {
                router.push("/login");
            } else {
                fetchBookDetails();
            }
        }
    }, [isAuthenticated, user, isHydrated, router]);

    const fetchBookDetails = async () => {
        try {
            const book = await bookApi.getById(id);
            // Security: Redirect if standard user attempts edit
            if (book.sellerId !== user.id) {
                router.push("/seller/dashboard");
                return;
            }
            setFormData({
                title: book.title, author: book.author, category: book.category,
                condition: book.condition, description: book.description,
                price: book.price.toString(), quantity: book.quantity.toString()
            });
        } catch (err) {
            setErrorMsg("Failed to load book or it does not exist.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrorMsg("");

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (imageFile) {
                data.append("image", imageFile);
            }

            await bookApi.update(id, data);
            router.push("/seller/dashboard");

        } catch (err) {
            console.error(err);
            setErrorMsg(err.response?.data?.error || "Failed to update listing.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isHydrated || isLoading) return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span className="spinner" /></div>;

    return (
        <div style={styles.page}>
            <div className="container" style={{ maxWidth: 800 }}>
                <h1 style={styles.title}>Edit Listing</h1>
                <p style={{ color: "var(--color-text-secondary)", marginBottom: 32 }}>Update the details, price, or stock levels for your listed book.</p>

                {errorMsg && <div className="alert alert-error" style={{ marginBottom: 24 }}>{errorMsg}</div>}

                <div className="card" style={styles.card}>
                    <form onSubmit={handleSubmit}>

                        <div style={styles.grid2}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Book Title *</label>
                                <input type="text" className="input" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Author *</label>
                                <input type="text" className="input" required value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} />
                            </div>
                        </div>

                        <div style={styles.grid2}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Category</label>
                                <select className="input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                    {["Fiction", "Non-fiction", "Academic", "Technology", "Business", "Self-help", "Children", "Competitive Exam"].map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Condition</label>
                                <select className="input" value={formData.condition} onChange={e => setFormData({ ...formData, condition: e.target.value })}>
                                    <option value="Like New">Like New</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                    <option value="Poor">Poor</option>
                                </select>
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Description</label>
                            <textarea
                                className="input" rows="5" required
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div style={styles.grid2}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Price (₹) *</label>
                                <input type="number" min="0" step="1" className="input" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Quantity in Stock *</label>
                                <input type="number" min="0" step="1" className="input" required value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Update Cover Image</label>
                            <input type="file" className="input" accept="image/jpeg, image/png, image/webp" onChange={e => setImageFile(e.target.files[0])} style={{ padding: "10px 14px" }} />
                            <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 6 }}>Leave empty to keep the current image.</p>
                        </div>

                        <div style={{ display: "flex", gap: 16, marginTop: 40, borderTop: "1px solid var(--color-border)", paddingTop: 24 }}>
                            <button type="button" className="btn btn-outline btn-lg" onClick={() => router.push('/seller/dashboard')}>Cancel</button>
                            <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={isSubmitting}>
                                {isSubmitting ? "Saving Changes..." : "Save Changes"}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)", padding: "48px 0" },
    title: { fontSize: 32, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 8 },
    card: { background: "white", padding: 40, borderRadius: 16, border: "1px solid var(--color-border)", boxShadow: "var(--shadow-md)" },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 },
    formGroup: { marginBottom: 24 },
    label: { display: "block", fontSize: 14, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 }
};
