"use client";

import { useEffect } from "react";
import useAuthStore from "@/store/authStore";

export default function AuthHydrator() {
    const loadAuth = useAuthStore((s) => s.loadAuth);

    useEffect(() => {
        loadAuth();
    }, [loadAuth]);

    return null;
}
