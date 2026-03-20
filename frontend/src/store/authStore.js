import { create } from "zustand";

const useAuthStore = create((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    isHydrated: false,

    // Set user data after login/register
    setAuth: (user, token) => {
        if (typeof window !== "undefined") {
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
        }
        set({ user, token, isAuthenticated: true, isLoading: false, isHydrated: true });
    },

    // Logout — clear everything
    logout: () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }
        set({ user: null, token: null, isAuthenticated: false });
    },

    // Load auth from localStorage on app mount
    loadAuth: () => {
        if (typeof window !== "undefined") {
            const token = localStorage.getItem("token");
            const userStr = localStorage.getItem("user");
            if (token && userStr) {
                try {
                    const user = JSON.parse(userStr);
                    set({ user, token, isAuthenticated: true, isHydrated: true });
                } catch {
                    set({ user: null, token: null, isAuthenticated: false, isHydrated: true });
                }
            } else {
                set({ isHydrated: true });
            }
        } else {
            set({ isHydrated: true });
        }
    },

    // Update user profile data
    updateUser: (updates) =>
        set((state) => {
            const updatedUser = { ...state.user, ...updates };
            if (typeof window !== "undefined") {
                localStorage.setItem("user", JSON.stringify(updatedUser));
            }
            return { user: updatedUser };
        }),

    setLoading: (isLoading) => set({ isLoading }),
}));

export default useAuthStore;
