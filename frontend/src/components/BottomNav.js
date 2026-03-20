"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import useAuthStore from "@/store/authStore";
import useCartStore from "@/store/cartStore";

export default function BottomNav() {
    const pathname = usePathname();
    const { isAuthenticated, user } = useAuthStore();
    const cartCount = useCartStore(s => s.items.length);

    // Hide on reader page for distraction-free reading
    if (pathname.startsWith("/reader")) return null;

    const navItems = [
        { href: "/", icon: "🏠", label: "Home", match: (p) => p === "/" },
        { href: "/browse", icon: "🔍", label: "Search", match: (p) => p.startsWith("/browse") },
        { href: isAuthenticated && user?.role === "seller" ? "/seller/add-book" : "/browse", icon: "📖", label: "Sell", match: (p) => p.startsWith("/seller/add") },
        { href: "/cart", icon: "🛒", label: "Cart", match: (p) => p.startsWith("/cart"), badge: cartCount },
        { href: isAuthenticated ? "/profile" : "/login", icon: "👤", label: "Profile", match: (p) => p === "/profile" || p === "/login" },
    ];

    return (
        <nav className="bottom-nav">
            {navItems.map(item => {
                const isActive = item.match(pathname);
                return (
                    <Link href={item.href} key={item.label} className={`bottom-nav-item ${isActive ? "active" : ""}`}>
                        <span className="bottom-nav-icon">
                            {item.icon}
                            {item.badge > 0 && <span className="bottom-nav-badge">{item.badge}</span>}
                        </span>
                        <span className="bottom-nav-label">{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
