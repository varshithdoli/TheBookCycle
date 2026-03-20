"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { bookApi } from "@/utils/bookApi";
import BookCard from "@/components/BookCard";
import useAuthStore from "@/store/authStore";

/* ─── Icon components (inline SVGs for zero dependencies) ─── */
function BookIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function SearchIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function ShoppingCartIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

function LeafIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.9C15.5 4.9 17 3.5 19 2c1 2 2 4.5 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

function ExchangeIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function StarIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function ReaderIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function ShieldIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function ArrowRight({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

/* ─── Data ─────────────────────────────────────────────────── */
const categories = [
  { name: "Fiction", emoji: "📖", count: "2.4K+", color: "#6366f1" },
  { name: "Academic", emoji: "🎓", count: "1.8K+", color: "#0891b2" },
  { name: "Technology", emoji: "💻", count: "1.2K+", color: "#059669" },
  { name: "Business", emoji: "💼", count: "950+", color: "#d97706" },
  { name: "Self-Help", emoji: "🌟", count: "1.5K+", color: "#dc2626" },
  { name: "Non-Fiction", emoji: "📚", count: "2.1K+", color: "#7c3aed" },
  { name: "Children", emoji: "🧒", count: "800+", color: "#ec4899" },
  { name: "Exam Prep", emoji: "📝", count: "1.1K+", color: "#0d9488" },
];

const features = [
  {
    icon: <ShoppingCartIcon size={28} />,
    title: "Buy & Sell",
    desc: "List your books in seconds or find great deals on second-hand books from verified sellers.",
    href: "/seller/add-book"
  },
  {
    icon: <ReaderIcon size={28} />,
    title: "Read Online",
    desc: "Read books directly in your browser with bookmarks, dark mode, and adjustable fonts.",
    href: "/browse"
  },
  {
    icon: <ExchangeIcon size={28} />,
    title: "Book Exchange",
    desc: "Swap books with other readers instead of buying — trade what you've read for something new.",
    href: "/exchanges"
  },
  {
    icon: <LeafIcon size={28} />,
    title: "Eco Impact",
    desc: "Track your environmental impact — every reused book saves trees and reduces waste.",
    href: "/profile"
  },
  {
    icon: <ShieldIcon size={28} />,
    title: "Secure Payments",
    desc: "Pay securely with UPI, cards, net banking, wallets, or choose Cash on Delivery.",
    href: "/cart"
  },
  {
    icon: <StarIcon size={28} />,
    title: "Ratings & Reviews",
    desc: "Rate books and sellers to help the community find the best reads and trusted sellers.",
    href: "/browse"
  },
];

const stats = [
  { number: "10K+", label: "Books Listed" },
  { number: "5K+", label: "Active Readers" },
  { number: "8K+", label: "Books Sold" },
  { number: "2K+", label: "Trees Saved" },
];

/* ─── Main Page Component ──────────────────────────────── */
export default function HomePage() {
  const { user, isAuthenticated } = useAuthStore();
  const [isVisible, setIsVisible] = useState(false);
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    fetchTrending();
  }, []);

  const fetchTrending = async () => {
    try {
      const data = await bookApi.getAll({ sort: 'newest' });
      setTrendingBooks(data.slice(0, 4));
    } catch (err) {
      console.error("Failed to load trending books", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", overflow: "hidden" }}>
      {/* ── Navigation ── */}
      <nav style={styles.nav}>
        <div style={styles.navInner}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>
              <BookIcon size={22} />
            </div>
            <span style={styles.logoText}>The Book Cycle</span>
          </div>
          <div style={styles.navLinks}>
            <a href="#features" style={styles.navLink}>Features</a>
            <a href="#categories" style={styles.navLink}>Categories</a>
            <a href="#about" style={styles.navLink}>About</a>
          </div>
          <div style={styles.navActions}>
            {isAuthenticated ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)" }}>
                  Hello, {user?.name?.split(' ')[0]}
                </span>
                {user?.role === 'seller' || user?.role === 'admin' ? (
                  <Link href={`/${user.role}/dashboard`} className="btn btn-outline" style={{ fontSize: 13, padding: "6px 16px" }}>
                    Dashboard
                  </Link>
                ) : null}
                <Link href="/profile" className="btn btn-accent" style={{ fontSize: 13, padding: "6px 16px" }}>
                  Profile
                </Link>
              </div>
            ) : (
              <>
                <Link href="/login" className="btn btn-outline" style={{ fontSize: 13, padding: "8px 20px" }}>
                  Login
                </Link>
                <Link href="/register" className="btn btn-accent" style={{ fontSize: 13, padding: "8px 20px" }}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section style={styles.hero}>
        <div style={styles.heroBgOrb1} />
        <div style={styles.heroBgOrb2} />
        <div
          className="container"
          style={{
            ...styles.heroContent,
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(30px)",
            transition: "all 0.8s ease",
          }}
        >
          <div style={styles.heroBadge}>
            <LeafIcon size={14} />
            <span>Eco-friendly book marketplace</span>
          </div>
          <h1 style={styles.heroTitle}>
            Give Books a <span style={{ color: "var(--color-accent)" }}>Second Life</span>
          </h1>
          <p style={styles.heroSubtitle}>
            Buy, sell, exchange and read second-hand books online. Affordable reading,
            sustainable reuse, and a community that loves books as much as you do.
          </p>
          <div style={styles.heroButtons}>
            <Link href="/browse" className="btn btn-accent btn-lg" style={styles.heroMainBtn}>
              Explore Books <ArrowRight size={18} />
            </Link>
            <Link href="/nearby" className="btn btn-outline btn-lg" style={{ background: "white", color: "var(--color-primary)" }}>
              📍 Local Sellers
            </Link>
          </div>

          {/* Stats */}
          <div style={styles.statsRow}>
            {stats.map((stat, i) => (
              <div key={i} style={styles.statItem}>
                <span style={styles.statNumber}>{stat.number}</span>
                <span style={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trending Books Section ── */}
      <section style={styles.section}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <span style={styles.sectionBadge}>Marketplace</span>
            <h2 style={styles.sectionTitle}>Trending Books</h2>
            <p style={styles.sectionSubtitle}>
              Most popular recent additions to our community. Grab them before they're gone!
            </p>
          </div>

          {isLoading ? (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <span style={styles.spinner} />
            </div>
          ) : trendingBooks.length > 0 ? (
            <div style={{ ...styles.featuresGrid, gap: 32 }}>
              {trendingBooks.map(book => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px dashed var(--color-border)" }}>
              <span style={{ fontSize: 40, marginBottom: 16, display: "block" }}>📚</span>
              <p style={{ color: "var(--color-text-secondary)" }}>No books available yet. Be the first to list one!</p>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 48 }}>
            <Link href="/browse" className="btn btn-outline btn-lg">Browse All Books <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" style={{ ...styles.section, background: "var(--color-primary-50)" }}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <span style={styles.sectionBadge}>Features</span>
            <h2 style={styles.sectionTitle}>Everything You Need for Books</h2>
            <p style={styles.sectionSubtitle}>
              From buying to reading to exchanging — The Book Cycle is your complete book companion.
            </p>
          </div>
          <div style={styles.featuresGrid}>
            {features.map((feature, i) => (
              <Link href={feature.href} key={i} className="card" style={{ ...styles.featureCard, textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <div style={styles.featureIcon}>
                  {feature.icon}
                </div>
                <h3 style={styles.featureTitle}>{feature.title}</h3>
                <p style={styles.featureDesc}>{feature.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories Section ── */}
      <section id="categories" style={styles.section}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <span style={styles.sectionBadge}>Categories</span>
            <h2 style={styles.sectionTitle}>Browse by Category</h2>
            <p style={styles.sectionSubtitle}>
              Find exactly what you&apos;re looking for across our curated book categories.
            </p>
          </div>
          <div style={styles.categoryGrid}>
            {categories.map((cat, i) => (
              <div key={i} style={styles.categoryCard}>
                <span style={{ fontSize: 36 }}>{cat.emoji}</span>
                <h3 style={styles.categoryName}>{cat.name}</h3>
                <span style={{ ...styles.categoryCount, color: cat.color }}>{cat.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section id="about" style={styles.ctaSection}>
        <div className="container" style={{ textAlign: "center" }}>
          <h2 style={{ ...styles.sectionTitle, color: "white", marginBottom: 16 }}>
            Ready to Join The Book Cycle?
          </h2>
          <p style={{ ...styles.sectionSubtitle, color: "rgba(255,255,255,0.8)", maxWidth: 500, margin: "0 auto 32px" }}>
            Start buying, selling, and reading second-hand books today. It&apos;s free to join.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-accent btn-lg">
              Get Started Free <ArrowRight size={18} />
            </button>
            <button className="btn btn-lg" style={{ background: "rgba(255,255,255,0.15)", color: "white", border: "1px solid rgba(255,255,255,0.3)" }}>
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={styles.footer}>
        <div className="container" style={styles.footerInner}>
          <div style={styles.footerBrand}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ ...styles.logoIcon, width: 36, height: 36 }}>
                <BookIcon size={18} />
              </div>
              <span style={{ ...styles.logoText, fontSize: 18 }}>The Book Cycle</span>
            </div>
            <p style={{ color: "var(--color-text-secondary)", fontSize: 14, maxWidth: 280 }}>
              A sustainable marketplace for second-hand books. Buy, sell, exchange, and read — all in one place.
            </p>
          </div>
          <div style={styles.footerLinks}>
            <div>
              <h4 style={styles.footerHeading}>Platform</h4>
              <a href="#" style={styles.footerLink}>Browse Books</a>
              <a href="#" style={styles.footerLink}>Sell a Book</a>
              <a href="#" style={styles.footerLink}>Categories</a>
              <a href="#" style={styles.footerLink}>Book Exchange</a>
            </div>
            <div>
              <h4 style={styles.footerHeading}>Company</h4>
              <a href="#" style={styles.footerLink}>About Us</a>
              <a href="#" style={styles.footerLink}>Contact</a>
              <a href="#" style={styles.footerLink}>Privacy Policy</a>
              <a href="#" style={styles.footerLink}>Terms of Service</a>
            </div>
          </div>
        </div>
        <div style={styles.footerBottom}>
          <span style={{ color: "var(--color-text-muted)", fontSize: 13 }}>
            © 2026 The Book Cycle. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────── */
const styles = {
  /* Nav */
  nav: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid var(--color-border)",
    padding: "0 24px",
  },
  navInner: {
    maxWidth: 1200,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: 64,
  },
  logo: { display: "flex", alignItems: "center", gap: 10 },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: "var(--color-primary)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: "var(--font-heading)",
    fontWeight: 700,
    fontSize: 20,
    color: "var(--color-primary)",
  },
  navLinks: { display: "flex", gap: 32 },
  navLink: {
    fontSize: 14,
    fontWeight: 500,
    color: "var(--color-text-secondary)",
    transition: "color 0.2s",
  },
  navActions: { display: "flex", gap: 10 },

  /* Hero */
  hero: {
    position: "relative",
    paddingTop: 140,
    paddingBottom: 80,
    textAlign: "center",
    overflow: "hidden",
  },
  heroBgOrb1: {
    position: "absolute",
    top: -100,
    right: -100,
    width: 400,
    height: 400,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(242,140,56,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  heroBgOrb2: {
    position: "absolute",
    bottom: -50,
    left: -150,
    width: 500,
    height: 500,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(30,58,95,0.08) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  heroContent: { position: "relative", zIndex: 1 },
  heroBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 16px",
    borderRadius: 9999,
    background: "#dcfce7",
    color: "#16a34a",
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 24,
  },
  heroTitle: {
    fontFamily: "var(--font-heading)",
    fontSize: 52,
    fontWeight: 800,
    color: "var(--color-primary)",
    lineHeight: 1.1,
    marginBottom: 20,
    maxWidth: 700,
    marginLeft: "auto",
    marginRight: "auto",
  },
  heroSubtitle: {
    fontSize: 18,
    color: "var(--color-text-secondary)",
    lineHeight: 1.6,
    maxWidth: 560,
    margin: "0 auto 36px",
  },
  heroButtons: {
    display: "flex",
    justifyContent: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 56,
  },
  heroMainBtn: {
    boxShadow: "0 4px 20px rgba(242,140,56,0.35)",
  },
  statsRow: {
    display: "flex",
    justifyContent: "center",
    gap: 48,
    flexWrap: "wrap",
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statNumber: {
    fontFamily: "var(--font-heading)",
    fontWeight: 800,
    fontSize: 28,
    color: "var(--color-primary)",
  },
  statLabel: {
    fontSize: 13,
    color: "var(--color-text-muted)",
    fontWeight: 500,
  },

  /* Sections */
  section: { padding: "80px 0" },
  sectionHeader: { textAlign: "center", marginBottom: 56 },
  sectionBadge: {
    display: "inline-block",
    padding: "4px 14px",
    borderRadius: 9999,
    background: "var(--color-primary-50)",
    color: "var(--color-primary)",
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "var(--font-heading)",
    fontSize: 32,
    fontWeight: 800,
    color: "var(--color-primary)",
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: "var(--color-text-secondary)",
    maxWidth: 520,
    margin: "0 auto",
  },

  /* Features Grid */
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: 24,
  },
  featureCard: { textAlign: "left", cursor: "default" },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    background: "var(--color-primary-50)",
    color: "var(--color-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  featureTitle: {
    fontFamily: "var(--font-heading)",
    fontSize: 17,
    fontWeight: 700,
    marginBottom: 8,
    color: "var(--color-text-primary)",
  },
  featureDesc: {
    fontSize: 14,
    color: "var(--color-text-secondary)",
    lineHeight: 1.6,
  },

  /* Category Grid */
  categoryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: 20,
  },
  categoryCard: {
    background: "white",
    borderRadius: 16,
    padding: "28px 20px",
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(30,58,95,0.06)",
    border: "1px solid var(--color-border)",
    cursor: "pointer",
    transition: "all 0.25s ease",
  },
  categoryName: {
    fontFamily: "var(--font-heading)",
    fontSize: 15,
    fontWeight: 700,
    color: "var(--color-text-primary)",
    margin: "12px 0 4px",
  },
  categoryCount: { fontSize: 13, fontWeight: 600 },

  /* CTA */
  ctaSection: {
    padding: "80px 0",
    background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)",
  },

  /* Footer */
  footer: {
    background: "white",
    borderTop: "1px solid var(--color-border)",
    paddingTop: 48,
  },
  footerInner: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 40,
    paddingBottom: 40,
  },
  footerBrand: { maxWidth: 300 },
  footerLinks: { display: "flex", gap: 56 },
  footerHeading: {
    fontFamily: "var(--font-heading)",
    fontSize: 14,
    fontWeight: 700,
    color: "var(--color-primary)",
    marginBottom: 16,
  },
  footerLink: {
    display: "block",
    fontSize: 14,
    color: "var(--color-text-secondary)",
    marginBottom: 10,
  },
  footerBottom: {
    borderTop: "1px solid var(--color-border)",
    padding: "20px 0",
    textAlign: "center",
  },
  spinner: {
    display: "inline-block",
    width: 40, height: 40,
    border: "3px solid var(--color-border)",
    borderTopColor: "var(--color-primary)",
    borderRadius: "50%",
    animation: "spin 0.6s linear infinite"
  }
};
