import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ScrollReveal from "@/components/ScrollReveal";
import CartProvider from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";

export default function SiteLayout({ children }) {
  return (
    <CartProvider>
      <div className="site">
        <SiteHeader />
        <main className="site-main">{children}</main>
        <SiteFooter />
        <ScrollReveal />
      </div>
      <CartDrawer />
    </CartProvider>
  );
}
