"use client";

import { useState, useEffect } from "react";
import { featuresApi } from "@/utils/featuresApi";

export default function EcoImpactPage() {
    const [impact, setImpact] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchImpact = async () => {
            try {
                const data = await featuresApi.getEcoImpact();
                setImpact(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchImpact();
    }, []);

    if (isLoading || !impact) {
        return <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><span style={styles.spinner} /></div>;
    }

    return (
        <div style={styles.page}>
            <div className="container" style={{ maxWidth: 900, textAlign: "center" }}>

                <div style={styles.heroSection}>
                    <div style={{ fontSize: 64, marginBottom: 16 }}>🌍</div>
                    <h1 style={styles.heroTitle}>Our Eco Impact</h1>
                    <p style={styles.heroSubtitle}>Every second-hand book matters. Here's how The Book Cycle community is making a difference.</p>
                </div>

                <div style={styles.metricsGrid}>
                    <div style={{ ...styles.metricCard, background: "linear-gradient(135deg, #d4edda 0%, #e8f5e9 100%)" }}>
                        <div style={styles.metricIcon}>📚</div>
                        <div style={styles.metricValue}>{impact.totalBooksReused}</div>
                        <div style={styles.metricLabel}>Books Reused</div>
                        <p style={styles.metricDesc}>Second-hand books given a new life through our marketplace.</p>
                    </div>

                    <div style={{ ...styles.metricCard, background: "linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%)" }}>
                        <div style={styles.metricIcon}>🌳</div>
                        <div style={styles.metricValue}>{impact.treesSaved}</div>
                        <div style={styles.metricLabel}>Trees Saved</div>
                        <p style={styles.metricDesc}>Each reused book saves paper pulp, preventing deforestation.</p>
                    </div>

                    <div style={{ ...styles.metricCard, background: "linear-gradient(135deg, #b3e5fc 0%, #81d4fa 100%)" }}>
                        <div style={styles.metricIcon}>💨</div>
                        <div style={styles.metricValue}>{impact.co2Saved} kg</div>
                        <div style={styles.metricLabel}>CO₂ Prevented</div>
                        <p style={styles.metricDesc}>Carbon emissions avoided by skipping new book production.</p>
                    </div>

                    <div style={{ ...styles.metricCard, background: "linear-gradient(135deg, #bbdefb 0%, #90caf9 100%)" }}>
                        <div style={styles.metricIcon}>💧</div>
                        <div style={styles.metricValue}>{impact.waterSaved}L</div>
                        <div style={styles.metricLabel}>Water Conserved</div>
                        <p style={styles.metricDesc}>Liters of water saved by not manufacturing new books.</p>
                    </div>
                </div>

                <div style={styles.ctaSection}>
                    <h3 style={{ color: "var(--color-primary)", marginBottom: 8 }}>Join the movement!</h3>
                    <p style={{ color: "var(--color-text-secondary)", marginBottom: 24 }}>Every book you buy or sell pre-owned contributes to a greener planet.</p>
                    <a href="/browse" className="btn btn-accent btn-lg">Browse Books</a>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)", padding: "48px 0" },
    heroSection: { marginBottom: 48 },
    heroTitle: { fontSize: 40, fontFamily: "var(--font-heading)", color: "var(--color-primary)", marginBottom: 12 },
    heroSubtitle: { fontSize: 18, color: "var(--color-text-secondary)", maxWidth: 600, margin: "0 auto", lineHeight: 1.6 },

    metricsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24, marginBottom: 48 },
    metricCard: { padding: 32, borderRadius: 20, textAlign: "center", boxShadow: "var(--shadow-md)" },
    metricIcon: { fontSize: 40, marginBottom: 12 },
    metricValue: { fontSize: 36, fontWeight: 800, color: "#1b5e20", marginBottom: 4 },
    metricLabel: { fontSize: 16, fontWeight: 700, color: "#2e7d32", marginBottom: 8 },
    metricDesc: { fontSize: 13, color: "#4a7c59", lineHeight: 1.5 },

    ctaSection: { padding: 48, background: "white", borderRadius: 20, border: "1px solid var(--color-border)" },

    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
