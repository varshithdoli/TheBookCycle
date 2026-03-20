"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import { readingApi } from "@/utils/readingApi";
import { bookApi } from "@/utils/bookApi";

import { Suspense } from "react";

function ReaderContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const bookId = searchParams.get("bookId");
    const { user, isAuthenticated, isHydrated } = useAuthStore();

    const canvasRef = useRef(null);
    const pdfDocRef = useRef(null);

    // Reader State
    const [bookInfo, setBookInfo] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [scale, setScale] = useState(1.4);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [bookmarks, setBookmarks] = useState([]);
    const [showBookmarks, setShowBookmarks] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Load PDF.js dynamically (client-only)
    const loadPdf = useCallback(async (url) => {
        try {
            const pdfjsLib = await import("pdfjs-dist");
            pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

            const loadingTask = pdfjsLib.getDocument(url);
            const pdf = await loadingTask.promise;
            pdfDocRef.current = pdf;
            setTotalPages(pdf.numPages);
            return pdf;
        } catch (err) {
            console.error("PDF load error:", err);
            setError("Failed to load the PDF document.");
            return null;
        }
    }, []);

    // Render a specific page to canvas
    const renderPage = useCallback(async (pageNum) => {
        const pdf = pdfDocRef.current;
        if (!pdf || !canvasRef.current) return;

        try {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale });
            const canvas = canvasRef.current;
            const context = canvas.getContext("2d");

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport }).promise;
        } catch (err) {
            console.error("Render page error:", err);
        }
    }, [scale]);

    // Initial load
    useEffect(() => {
        if (!isHydrated || !bookId) return;

        const init = async () => {
            setIsLoading(true);
            try {
                // Fetch book info
                const book = await bookApi.getById(bookId);
                setBookInfo(book);

                // Get the file URL — assumes the book has a `file` field from upload
                const fileUrl = book.file
                    ? `http://localhost:5000${book.file}`
                    : "/sample.pdf"; // fallback demo

                const pdf = await loadPdf(fileUrl);
                if (!pdf) return;

                // Load reading progress if authenticated
                if (isAuthenticated) {
                    try {
                        const progress = await readingApi.getProgress(bookId);
                        if (progress.currentPage) setCurrentPage(progress.currentPage);
                        if (progress.bookmarks) setBookmarks(progress.bookmarks);
                    } catch (e) {
                        // No saved progress, start from page 1
                    }
                }
            } catch (err) {
                setError("Failed to load book.");
            } finally {
                setIsLoading(false);
            }
        };

        init();
    }, [isHydrated, bookId, isAuthenticated, loadPdf]);

    // Re-render when page or scale changes
    useEffect(() => {
        if (pdfDocRef.current && currentPage > 0) {
            renderPage(currentPage);
        }
    }, [currentPage, scale, renderPage]);

    // Save progress on page change (debounced)
    useEffect(() => {
        if (!isAuthenticated || !bookId || totalPages === 0) return;

        const timeout = setTimeout(() => {
            readingApi.updateProgress(bookId, { currentPage, totalPages }).catch(() => { });
        }, 1000);

        return () => clearTimeout(timeout);
    }, [currentPage, totalPages, bookId, isAuthenticated]);

    // Navigation
    const goToPrev = () => setCurrentPage(p => Math.max(1, p - 1));
    const goToNext = () => setCurrentPage(p => Math.min(totalPages, p + 1));
    const zoomIn = () => setScale(s => Math.min(3, s + 0.2));
    const zoomOut = () => setScale(s => Math.max(0.5, s - 0.2));

    // Bookmarks
    const toggleBookmark = async () => {
        const exists = bookmarks.find(b => b.page === currentPage);
        if (exists) {
            try {
                await readingApi.removeBookmark(bookId, currentPage);
                setBookmarks(prev => prev.filter(b => b.page !== currentPage));
            } catch (e) { /* ignore */ }
        } else {
            try {
                const res = await readingApi.addBookmark(bookId, currentPage, `Page ${currentPage}`);
                if (res.bookmarks) setBookmarks(res.bookmarks);
                else setBookmarks(prev => [...prev, { page: currentPage, label: `Page ${currentPage}` }]);
            } catch (e) { /* ignore */ }
        }
    };

    const goToBookmark = (page) => {
        setCurrentPage(page);
        setShowBookmarks(false);
    };

    // Keyboard navigation
    useEffect(() => {
        const handler = (e) => {
            if (e.key === "ArrowLeft") goToPrev();
            if (e.key === "ArrowRight") goToNext();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [totalPages]);

    const progressPercent = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0;
    const isBookmarked = bookmarks.some(b => b.page === currentPage);

    if (!bookId) {
        return <div style={{ textAlign: "center", padding: 80 }}>No book selected. <a href="/browse">Browse Books</a></div>;
    }

    if (isLoading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: isDarkMode ? "#1a1a2e" : "var(--color-bg)" }}>
                <div style={{ textAlign: "center" }}>
                    <span style={styles.spinner} />
                    <p style={{ marginTop: 16, color: "var(--color-text-secondary)" }}>Loading book...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return <div style={{ textAlign: "center", padding: 80, color: "var(--color-error)" }}>{error}</div>;
    }

    return (
        <div style={{ ...styles.readerContainer, background: isDarkMode ? "#0f0f23" : "#f5f5f0" }}>

            {/* --- Top Toolbar --- */}
            <div style={{ ...styles.toolbar, background: isDarkMode ? "#1a1a2e" : "white" }}>
                <div style={styles.toolbarLeft}>
                    <button onClick={() => router.back()} style={styles.toolBtn} title="Go Back">
                        ← Back
                    </button>
                    <span style={{ ...styles.titleText, color: isDarkMode ? "#e0e0e0" : "var(--color-primary)" }}>
                        {bookInfo?.title || "Reader"}
                    </span>
                </div>

                <div style={styles.toolbarCenter}>
                    <button onClick={goToPrev} disabled={currentPage <= 1} style={styles.navBtn}>◀</button>
                    <span style={{ ...styles.pageInfo, color: isDarkMode ? "#ccc" : "var(--color-text-primary)" }}>
                        Page {currentPage} / {totalPages}
                    </span>
                    <button onClick={goToNext} disabled={currentPage >= totalPages} style={styles.navBtn}>▶</button>
                </div>

                <div style={styles.toolbarRight}>
                    <button onClick={zoomOut} style={styles.toolBtn} title="Zoom Out">−</button>
                    <span style={{ fontSize: 13, color: isDarkMode ? "#aaa" : "var(--color-text-secondary)", minWidth: 40, textAlign: "center" }}>{Math.round(scale * 100)}%</span>
                    <button onClick={zoomIn} style={styles.toolBtn} title="Zoom In">+</button>

                    <div style={styles.divider} />

                    <button onClick={toggleBookmark} style={{ ...styles.toolBtn, color: isBookmarked ? "var(--color-accent)" : undefined }} title="Toggle Bookmark">
                        {isBookmarked ? "🔖" : "📑"}
                    </button>
                    <button onClick={() => setShowBookmarks(!showBookmarks)} style={styles.toolBtn} title="View Bookmarks">
                        📚 ({bookmarks.length})
                    </button>

                    <div style={styles.divider} />

                    <button onClick={() => setIsDarkMode(!isDarkMode)} style={styles.toolBtn} title="Toggle Dark Mode">
                        {isDarkMode ? "☀️" : "🌙"}
                    </button>
                </div>
            </div>

            {/* --- Progress Bar --- */}
            <div style={{ ...styles.progressBarContainer, background: isDarkMode ? "#2a2a4a" : "#e0e0e0" }}>
                <div style={{ ...styles.progressBarFill, width: `${progressPercent}%` }} />
                <span style={styles.progressLabel}>{progressPercent}% read</span>
            </div>

            {/* --- Bookmarks Sidebar --- */}
            {showBookmarks && (
                <div style={{ ...styles.bookmarkPanel, background: isDarkMode ? "#1a1a2e" : "white", borderColor: isDarkMode ? "#333" : "var(--color-border)" }}>
                    <h4 style={{ marginBottom: 16, color: isDarkMode ? "#e0e0e0" : "var(--color-primary)" }}>Bookmarks</h4>
                    {bookmarks.length === 0 ? (
                        <p style={{ color: "var(--color-text-muted)", fontSize: 13 }}>No bookmarks yet. Press 📑 to add one.</p>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {bookmarks.sort((a, b) => a.page - b.page).map(bm => (
                                <button key={bm.page} onClick={() => goToBookmark(bm.page)} style={{ ...styles.bookmarkItem, background: isDarkMode ? "#2a2a4a" : "var(--color-bg)", color: isDarkMode ? "#e0e0e0" : "var(--color-text-primary)" }}>
                                    <span>🔖 {bm.label}</span>
                                    <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>p.{bm.page}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* --- Canvas Area --- */}
            <div style={styles.canvasArea}>
                <canvas
                    ref={canvasRef}
                    style={{
                        ...styles.canvas,
                        filter: isDarkMode ? "invert(0.88) hue-rotate(180deg)" : "none",
                        boxShadow: isDarkMode ? "0 8px 32px rgba(0,0,0,0.5)" : "var(--shadow-lg)"
                    }}
                />
            </div>

            {/* --- Bottom Status Bar --- */}
            <div style={{ ...styles.statusBar, background: isDarkMode ? "#1a1a2e" : "white" }}>
                <span style={{ fontSize: 12, color: isDarkMode ? "#888" : "var(--color-text-muted)" }}>
                    {bookInfo?.author && `by ${bookInfo.author}`} • {isDarkMode ? "Night Mode" : "Day Mode"} • Zoom: {Math.round(scale * 100)}%
                </span>
                <span style={{ fontSize: 12, color: isDarkMode ? "#888" : "var(--color-text-muted)" }}>
                    Use ← → arrow keys to navigate
                </span>
            </div>
        </div>
    );
}

export default function ReaderPage() {
    return (
        <Suspense fallback={<div style={{ padding: "100px", textAlign: "center" }}><span style={styles.spinner} /></div>}>
            <ReaderContent />
        </Suspense>
    );
}

const styles = {
    readerContainer: { minHeight: "100vh", display: "flex", flexDirection: "column" },

    toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 20px", borderBottom: "1px solid var(--color-border)", position: "sticky", top: 0, zIndex: 100 },
    toolbarLeft: { display: "flex", alignItems: "center", gap: 16 },
    toolbarCenter: { display: "flex", alignItems: "center", gap: 12 },
    toolbarRight: { display: "flex", alignItems: "center", gap: 8 },

    titleText: { fontSize: 15, fontWeight: 700, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    pageInfo: { fontSize: 14, fontWeight: 600, minWidth: 100, textAlign: "center" },

    navBtn: { background: "var(--color-primary)", color: "white", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 14, fontWeight: 700, transition: "opacity 0.2s" },
    toolBtn: { background: "none", border: "1px solid var(--color-border)", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 14, transition: "all 0.2s" },
    divider: { width: 1, height: 24, background: "var(--color-border)", margin: "0 4px" },

    progressBarContainer: { height: 4, position: "relative" },
    progressBarFill: { height: "100%", background: "var(--color-accent)", borderRadius: 2, transition: "width 0.3s ease" },
    progressLabel: { position: "absolute", right: 12, top: -14, fontSize: 11, fontWeight: 600, color: "var(--color-text-muted)" },

    bookmarkPanel: { position: "fixed", right: 0, top: 52, width: 280, maxHeight: "50vh", overflowY: "auto", padding: 20, borderLeft: "1px solid", borderBottom: "1px solid", borderRadius: "0 0 0 12px", zIndex: 200, boxShadow: "var(--shadow-lg)" },
    bookmarkItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", textAlign: "left", fontSize: 14, fontWeight: 500, transition: "background 0.2s" },

    canvasArea: { flex: 1, display: "flex", justifyContent: "center", padding: "24px 16px", overflow: "auto" },
    canvas: { borderRadius: 4, maxWidth: "100%" },

    statusBar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 20px", borderTop: "1px solid var(--color-border)" },

    spinner: { display: "inline-block", width: 40, height: 40, border: "3px solid var(--color-border)", borderTopColor: "var(--color-primary)", borderRadius: "50%", animation: "spin 0.6s linear infinite" }
};
