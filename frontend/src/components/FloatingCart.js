"use client";

import Link from "next/link";
import useCartStore from "@/store/cartStore";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export default function FloatingCart() {
    const pathname = usePathname();
    const cartCount = useCartStore(s => s.items.length);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Hide on reader page 
    // Wait for hydration to avoid mismatch
    if (!mounted || pathname.startsWith("/reader")) return null;

    return (
        <Link href="/cart" className="floating-cart">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
    );
}
