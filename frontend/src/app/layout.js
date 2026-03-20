import "./globals.css";
import BottomNav from "@/components/BottomNav";
import FloatingCart from "@/components/FloatingCart";
import AuthHydrator from "@/components/AuthHydrator";

export const metadata = {
  title: "The Book Cycle — Buy, Sell & Read Second-Hand Books",
  description:
    "A sustainable marketplace for buying, selling, and reading second-hand books online. Affordable access to books with eco-friendly reuse.",
  keywords: [
    "second-hand books",
    "buy books online",
    "sell used books",
    "book exchange",
    "digital reading",
    "sustainable bookstore",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthHydrator />
        <main className="main-content">{children}</main>
        <BottomNav />
        <FloatingCart />
      </body>
    </html>
  );
}
