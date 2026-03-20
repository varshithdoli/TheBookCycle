import { create } from "zustand";
import { persist } from "zustand/middleware";

const useCartStore = create(
    persist(
        (set, get) => ({
            items: [],
            isLoading: false,

            // Add item to cart (or increase quantity)
            addItem: (book) =>
                set((state) => {
                    const existing = state.items.find((item) => item.bookId === (book.bookId || book.id));
                    if (existing) {
                        return {
                            items: state.items.map((item) =>
                                item.bookId === existing.bookId
                                    ? { ...item, quantity: item.quantity + 1 }
                                    : item
                            ),
                        };
                    }
                    return { items: [...state.items, { ...book, bookId: book.bookId || book.id, quantity: 1 }] };
                }),

            // Remove item from cart
            removeItem: (bookId) =>
                set((state) => ({
                    items: state.items.filter((item) => item.bookId !== bookId),
                })),

            // Update item quantity
            updateQuantity: (bookId, quantity) =>
                set((state) => {
                    if (quantity <= 0) {
                        return { items: state.items.filter((item) => item.bookId !== bookId) };
                    }
                    return {
                        items: state.items.map((item) =>
                            item.bookId === bookId ? { ...item, quantity } : item
                        ),
                    };
                }),

            // Clear entire cart
            clearCart: () => set({ items: [] }),

            // Get total price
            getTotal: () => {
                const { items } = get();
                return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
            },

            // Get total item count
            getItemCount: () => {
                const { items } = get();
                return items.reduce((sum, item) => sum + item.quantity, 0);
            },

            setLoading: (isLoading) => set({ isLoading }),
        }),
        {
            name: "book-cycle-cart", // localStorage key
        }
    )
);

export default useCartStore;
