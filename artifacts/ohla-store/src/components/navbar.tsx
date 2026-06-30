import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, X, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useAuth } from "@/hooks/use-auth";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { sessionId } = useCartSession();
  const { isAuthenticated, isAdmin } = useAuth();
  
  const { data: cart } = useGetCart({ sessionId }, { 
    query: { 
      enabled: !!sessionId,
      queryKey: getGetCartQueryKey({ sessionId })
    } 
  });

  const isHome = location === "/";
  const navBg = isHome ? (isScrolled ? "bg-black/90 backdrop-blur-md border-b border-white/10" : "bg-transparent") : "bg-black border-b border-white/10";

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex-1 flex items-center gap-8">
          <Link href="/" className="font-serif text-3xl tracking-[0.2em] font-medium text-white">OH LA</Link>
          <div className="hidden md:flex items-center gap-6">
            <Link href="/products" className="text-sm uppercase tracking-widest text-gray-300 hover:text-primary transition-colors">Shop</Link>
            <Link href="/products?gender=men" className="text-sm uppercase tracking-widest text-gray-300 hover:text-primary transition-colors">Men</Link>
            <Link href="/products?gender=women" className="text-sm uppercase tracking-widest text-gray-300 hover:text-primary transition-colors">Women</Link>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <Link href={isAdmin ? "/admin" : isAuthenticated ? "/profile" : "/login"} className="text-white hover:text-primary transition-colors hidden md:block">
            <UserIcon className="w-5 h-5" />
          </Link>
          <Link href="/cart" className="relative text-white hover:text-primary transition-colors">
            <ShoppingBag className="w-5 h-5" />
            {cart?.itemCount ? (
              <span className="absolute -top-2 -right-2 bg-primary text-black text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cart.itemCount}
              </span>
            ) : null}
          </Link>
          <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col p-6">
          <div className="flex justify-between items-center mb-12">
            <span className="font-serif text-3xl tracking-[0.2em] font-medium text-white">OH LA</span>
            <button className="text-white" onClick={() => setIsMobileMenuOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="flex flex-col gap-8 text-2xl font-serif">
            <Link href="/products" onClick={() => setIsMobileMenuOpen(false)}>Shop All</Link>
            <Link href="/products?gender=men" onClick={() => setIsMobileMenuOpen(false)}>Men</Link>
            <Link href="/products?gender=women" onClick={() => setIsMobileMenuOpen(false)}>Women</Link>
            <Link href={isAdmin ? "/admin" : isAuthenticated ? "/profile" : "/login"} onClick={() => setIsMobileMenuOpen(false)}>Account</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
