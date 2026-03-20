"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { bookApi } from "@/utils/bookApi";
import BookCard from "@/components/BookCard";

import { Suspense } from "react";

function BrowseContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [books, setBooks] = useState([]);
    const [filters, setFilters] = useState({ categories: [], conditions: [] });
    const [isLoading, setIsLoading] = useState(true);

    // Form State mapped to URL Search Params
    const [query, setQuery] = useState(searchParams.get("q") || "");
    const [category, setCategory] = useState(searchParams.get("category") || "");
    const [condition, setCondition] = useState(searchParams.get("condition") || "");
    const [sort, setSort] = useState(searchParams.get("sort") || "newest");
    const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
    const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

    useEffect(() => {
        fetchFilters();
        fetchBooks();
    }, [searchParams]);

    const fetchFilters = async () => {
        try {
            const data = await bookApi.getFilters();
            setFilters(data);
        } catch (err) {
            console.error("Failed to load filters", err);
        }
    };

    const fetchBooks = async () => {
        setIsLoading(true);
        try {
            const params = Object.fromEntries(searchParams.entries());
            const data = await bookApi.getAll(params);
            setBooks(data);
        } catch (err) {
            console.error("Failed to fetch books", err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters();
    };

    const applyFilters = () => {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (category) params.set("category", category);
        if (condition) params.set("condition", condition);
        if (sort) params.set("sort", sort);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);

        router.push(`/browse?${params.toString()}`);
    };

    return (
        <div style={styles.page}>
            {/* Search Header */}
            <div style={styles.header}>
                <div className="container" style={styles.headerInner}>
                    <a href="/" style={styles.logo}>← Home</a>
                    <h1 style={styles.title}>Browse Books</h1>
                </div>
            </div>

            <div className="container" style={styles.layout}>
                {/* Sidebar Filters */}
                <aside style={styles.sidebar}>
                    <div className="card" style={{ padding: 24, position: "sticky", top: 24 }}>
                        <h3 style={styles.sidebarTitle}>Filters</h3>

                        <form onSubmit={handleSearch}>
                            <div style={styles.filterGroup}>
                                <label style={styles.label}>Search</label>
                                <div style={{ position: "relative" }}>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="Title, author, ISBN..."
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div style={styles.filterGroup}>
                                <label style={styles.label}>Category</label>
                                <select
                                    className="input"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    <option value="">All Categories</option>
                                    {filters.categories.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={styles.filterGroup}>
                                <label style={styles.label}>Condition</label>
                                <select
                                    className="input"
                                    value={condition}
                                    onChange={(e) => setCondition(e.target.value)}
                                >
                                    <option value="">Any Condition</option>
                                    {filters.conditions.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={styles.filterGroup}>
                                <label style={styles.label}>Price Range</label>
                                <div style={{ display: "flex", gap: 12 }}>
                                    <input type="number" className="input" placeholder="Min ₹" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                                    <input type="number" className="input" placeholder="Max ₹" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>
                                Apply Filters
                            </button>
                        </form>
                    </div>
                </aside>

                {/* Main Results */}
                <main style={styles.main}>
                    <div style={styles.resultsHeader}>
                        <p style={{ color: "var(--color-text-secondary)" }}>
                            Showing {books.length} result{books.length !== 1 ? 's' : ''}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <span style={styles.label}>Sort by:</span>
                            <select
                                className="input"
                                style={{ width: "auto", padding: "8px 12px" }}
                                value={sort}
                                onChange={(e) => {
                                    setSort(e.target.value);
                                    // Auto-apply sort change
                                    const params = new URLSearchParams(searchParams);
                                    params.set("sort", e.target.value);
                                    router.push(`/browse?${params.toString()}`);
                                }}
                            >
                                <option value="newest">Newest Arrivals</option>
                                <option value="lowest_price">Price: Low to High</option>
                                <option value="highest_price">Price: High to Low</option>
                            </select>
                        </div>
                    </div>

                    {isLoading ? (
                        <div style={styles.loadingState}>
                            <span style={styles.spinner} />
                            <p>Loading books...</p>
                        </div>
                    ) : books.length > 0 ? (
                        <div style={styles.grid}>
                            {books.map((book) => (
                                <BookCard key={book.id} book={book} />
                            ))}
                        </div>
                    ) : (
                        <div style={styles.emptyState}>
                            <span style={{ fontSize: 48, marginBottom: 16, display: "block" }}>📚</span>
                            <h3 style={{ fontSize: 20, marginBottom: 8 }}>No books found</h3>
                            <p style={{ color: "var(--color-text-secondary)" }}>Try adjusting your search or filters to find what you're looking for.</p>
                            <button
                                className="btn btn-outline"
                                style={{ marginTop: 24 }}
                                onClick={() => {
                                    setQuery(""); setCategory(""); setCondition(""); setMinPrice(""); setMaxPrice(""); setSort("newest");
                                    router.push("/browse");
                                }}
                            >
                                Clear all filters
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default function BrowsePage() {
    return (
        <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}><span style={styles.spinner} /></div>}>
            <BrowseContent />
        </Suspense>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "var(--color-bg)", paddingBottom: 64 },
    header: { background: "var(--color-primary)", color: "white", padding: "32px 0 48px" },
    headerInner: { display: "flex", flexDirection: "column", gap: 8 },
    logo: { color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: 500 },
    title: { color: "white", margin: 0 },
    layout: { display: "flex", gap: 32, marginTop: -24, alignItems: "flex-start" },
    sidebar: { flex: "0 0 300px" },
    sidebarTitle: { marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid var(--color-border)" },
    filterGroup: { marginBottom: 20 },
    label: { display: "block", fontSize: 13, fontWeight: 600, color: "var(--color-text-secondary)", marginBottom: 8 },
    main: { flex: 1 },
    resultsHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, padding: "0 8px" },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 },
    loadingState: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 0", color: "var(--color-text-muted)" },
    spinner: { width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite", marginBottom: 16 },
    emptyState: { textAlign: "center", padding: "80px 20px", background: "white", borderRadius: 16, border: "1px dashed var(--color-border)" },
};
