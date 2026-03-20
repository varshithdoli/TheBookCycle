"use client";

import { useState, useEffect } from "react";
import { reviewApi } from "@/utils/reviewApi";
import useAuthStore from "@/store/authStore";

export default function ReviewSection({ targetId, targetType }) {
    const { user, isAuthenticated } = useAuthStore();
    const [reviewsData, setReviewsData] = useState({ averageRating: 0, totalReviews: 0, reviews: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [errorDetails, setErrorDetails] = useState("");

    // Form State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewText, setReviewText] = useState("");

    const fetchReviews = async () => {
        try {
            setIsLoading(true);
            const data = await reviewApi.getTargetReviews(targetType, targetId);
            setReviewsData(data);
        } catch (err) {
            console.error("Failed to fetch reviews:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (targetId && targetType) {
            fetchReviews();
        }
    }, [targetId, targetType]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            setErrorDetails("Please select a star rating.");
            return;
        }

        try {
            setIsSubmitting(true);
            setErrorDetails("");
            await reviewApi.createReview({
                targetId,
                targetType,
                rating,
                reviewText
            });

            // Reset form & refresh list
            setRating(0);
            setReviewText("");
            fetchReviews();

        } catch (err) {
            console.error(err);
            setErrorDetails(err.response?.data?.error || "Failed to submit review.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (reviewId) => {
        if (!window.confirm("Are you sure you want to delete this review?")) return;
        try {
            await reviewApi.deleteReview(reviewId);
            fetchReviews(); // Refresh list
        } catch (err) {
            console.error("Delete failed", err);
            alert(err.response?.data?.error || "Failed to delete review.");
        }
    };

    // Star SVG helper
    const StarIcon = ({ filled, onMouseEnter, onMouseLeave, onClick }) => (
        <svg
            width="24" height="24" viewBox="0 0 24 24"
            fill={filled ? "var(--color-accent)" : "transparent"}
            stroke={filled ? "var(--color-accent)" : "var(--color-text-muted)"}
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            onClick={onClick}
        >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
    );

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h3 style={styles.title}>Customer Reviews</h3>

                {/* Aggregated Score */}
                <div style={styles.aggregateBox}>
                    <div style={styles.averageScore}>{reviewsData.averageRating || "0.0"}</div>
                    <div>
                        <div style={styles.starsRow}>
                            {[1, 2, 3, 4, 5].map(star => (
                                <StarIcon key={star} filled={star <= Math.round(reviewsData.averageRating)} />
                            ))}
                        </div>
                        <div style={styles.totalCount}>Based on {reviewsData.totalReviews} reviews</div>
                    </div>
                </div>
            </div>

            {/* Review Form - Only show if authenticated */}
            {isAuthenticated ? (
                <div style={styles.formCard}>
                    <h4 style={styles.formTitle}>Write a Review</h4>
                    {errorDetails && <div style={{ color: "var(--color-error)", fontSize: 13, marginBottom: 12 }}>{errorDetails}</div>}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 }}>Rating *</div>
                            <div style={styles.starsRow}>
                                {[1, 2, 3, 4, 5].map(star => (
                                    <StarIcon
                                        key={star}
                                        filled={star <= (hoverRating || rating)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(star)}
                                    />
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 }}>Review (Optional)</div>
                            <textarea
                                className="input"
                                rows="3"
                                placeholder="What did you think?"
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                style={{ resize: "vertical" }}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? "Submitting..." : "Submit Review"}
                        </button>
                    </form>
                </div>
            ) : (
                <div style={styles.authPrompt}>
                    Please <a href="/login" style={{ color: "var(--color-primary)", fontWeight: 600, textDecoration: "underline" }}>log in</a> to write a review.
                </div>
            )}

            {/* Reviews List */}
            <div style={styles.list}>
                {isLoading ? (
                    <div style={{ padding: 40, textAlign: "center", color: "var(--color-text-muted)", fontSize: 14 }}>Loading reviews...</div>
                ) : reviewsData.reviews.length === 0 ? (
                    <div style={{ padding: 40, textAlign: "center", border: "1px dashed var(--color-border)", borderRadius: 12, color: "var(--color-text-secondary)" }}>
                        No reviews yet. Be the first to share your thoughts!
                    </div>
                ) : (
                    reviewsData.reviews.map(review => (
                        <div key={review.id} style={styles.reviewItem}>
                            <div style={styles.reviewHeader}>
                                <div style={styles.reviewerInfo}>
                                    <div style={styles.avatar}>{review.buyerName.charAt(0).toUpperCase()}</div>
                                    <div>
                                        <div style={styles.reviewerName}>{review.buyerName}</div>
                                        <div style={styles.reviewDate}>{new Date(review.createdAt).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                {isAuthenticated && user?.id === review.buyerId && (
                                    <button onClick={() => handleDelete(review.id)} style={styles.deleteBtn}>Delete</button>
                                )}
                            </div>

                            <div style={{ ...styles.starsRow, marginBottom: 12, gap: 2 }}>
                                {[1, 2, 3, 4, 5].map(star => (
                                    <svg key={star} width="16" height="16" viewBox="0 0 24 24" fill={star <= review.rating ? "var(--color-accent)" : "transparent"} stroke={star <= review.rating ? "var(--color-accent)" : "var(--color-border)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                ))}
                            </div>

                            {review.reviewText && (
                                <p style={styles.reviewText}>{review.reviewText}</p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

const styles = {
    container: { marginTop: 48, paddingTop: 32, borderTop: "1px solid var(--color-border)" },
    header: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32, gap: 24 },
    title: { fontSize: 24, fontFamily: "var(--font-heading)", color: "var(--color-primary)" },

    aggregateBox: { display: "flex", alignItems: "center", gap: 16 },
    averageScore: { fontSize: 48, fontWeight: 800, color: "var(--color-primary)", lineHeight: 1 },
    starsRow: { display: "flex", gap: 4 },
    totalCount: { fontSize: 13, color: "var(--color-text-secondary)", marginTop: 4 },

    formCard: { background: "var(--color-bg)", padding: 24, borderRadius: 16, marginBottom: 32, border: "1px solid var(--color-border)" },
    formTitle: { fontSize: 16, fontWeight: 700, color: "var(--color-primary)", marginBottom: 16 },

    authPrompt: { padding: "20px 24px", background: "var(--color-bg)", borderRadius: 12, marginBottom: 32, fontSize: 15, color: "var(--color-text-secondary)", textAlign: "center", border: "1px dashed var(--color-border)" },

    list: { display: "flex", flexDirection: "column", gap: 24 },
    reviewItem: { borderBottom: "1px solid var(--color-bg)", paddingBottom: 24 },
    reviewHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
    reviewerInfo: { display: "flex", alignItems: "center", gap: 12 },
    avatar: { width: 40, height: 40, borderRadius: "50%", background: "var(--color-primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700 },
    reviewerName: { fontSize: 15, fontWeight: 700, color: "var(--color-text-primary)" },
    reviewDate: { fontSize: 12, color: "var(--color-text-muted)" },
    deleteBtn: { background: "none", border: "none", color: "var(--color-error)", fontSize: 12, cursor: "pointer", fontWeight: 600 },

    reviewText: { fontSize: 15, color: "var(--color-text-secondary)", lineHeight: 1.6 }
};
