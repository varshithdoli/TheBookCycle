"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import { bookApi } from "@/utils/bookApi";

export default function AddBookPage() {
    const router = useRouter();
    const { user, isAuthenticated, isHydrated } = useAuthStore();

    const [formData, setFormData] = useState({
        title: "", author: "", category: "Fiction",
        condition: "Good", description: "", price: "", quantity: "1"
    });
    const [imageFile, setImageFile] = useState(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const fetchFromGoogle = async () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        setSearchError("");
        try {
            const apiKey = "AIzaSyBa8OCT6Awyu4-CIWW0rvUASrMrQVnFxr8";
            const q = searchQuery.replace(/-/g, '').match(/^\d{10,13}$/)
                ? `isbn:${searchQuery}`
                : `intitle:${searchQuery}`;
            const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&key=${apiKey}`);
            const data = await res.json();
            if (data.items && data.items.length > 0) {
                const vol = data.items[0].volumeInfo;
                setFormData(prev => ({
                    ...prev,
                    title: vol.title || prev.title,
                    author: vol.authors ? vol.authors.join(", ") : prev.author,
                    description: vol.description || prev.description,
                    category: vol.categories ? vol.categories[0] : prev.category,
                }));
            } else {
                setSearchError("No book found for this ISBN/Title.");
            }
        } catch (err) {
            setSearchError("Error connecting to Google Books API.");
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        if (isHydrated && !isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, isHydrated, router]);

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

            await bookApi.create(data);
            router.push("/profile");

        } catch (err) {
            console.error(err);
            setErrorMsg(err.response?.data?.error || "Failed to create listing.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isHydrated) return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
            <p>Loading...</p>
        </div>
    );

    return (
        <div style={styles.page}>
            <div className="container" style={{ maxWidth: 800 }}>
                <h1 style={styles.title}>Add New Listing</h1>
                <p style={{ color: "var(--color-text-secondary)", marginBottom: 32 }}>List a new book for sale on The Book Cycle.</p>

                {errorMsg && <div className="alert alert-error" style={{ marginBottom: 24 }}>{errorMsg}</div>}

                {/* Google Books API Autofill */}
                <div className="card" style={{ ...styles.card, marginBottom: 24, padding: "24px 40px", background: "var(--color-bg)" }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Autofill Details (Google Books)</h3>
                    <p style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>Enter an ISBN or Book Title to automatically pull the author and description.</p>
                    <div style={{ display: "flex", gap: 12 }}>
                        <input
                            type="text"
                            className="input"
                            style={{ flex: 1 }}
                            placeholder="e.g. 9780132350884 or 'Clean Code'"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchFromGoogle()}
                        />
                        <button
                            type="button"
                            className="btn btn-accent"
                            onClick={fetchFromGoogle}
                            disabled={isSearching || !searchQuery.trim()}
                        >
                            {isSearching ? "Searching..." : "Autofill"}
                        </button>
                    </div>
                    {searchError && <div style={{ fontSize: 13, color: "var(--color-error)", marginTop: 8 }}>{searchError}</div>}
                </div>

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
                                placeholder="Describe the book's contents and specify any damage or notes about its condition."
                            />
                        </div>

                        <div style={styles.grid2}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Price (₹) *</label>
                                <input type="number" min="0" step="1" className="input" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                            </div>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Quantity in Stock *</label>
                                <input type="number" min="1" step="1" className="input" required value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>Book Cover Image (Optional)</label>
                            <input type="file" className="input" accept="image/jpeg, image/png, image/webp" onChange={e => setImageFile(e.target.files[0])} style={{ padding: "10px 14px" }} />
                            <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 6 }}>Max size 5MB. JPEG or PNG.</p>
                        </div>

                        <div style={{ display: "flex", gap: 16, marginTop: 40, borderTop: "1px solid var(--color-border)", paddingTop: 24 }}>
                            <button type="button" className="btn btn-outline btn-lg" onClick={() => router.push('/seller/dashboard')}>Cancel</button>
                            <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={isSubmitting}>
                                {isSubmitting ? "Publishing..." : "Publish Listing"}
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
