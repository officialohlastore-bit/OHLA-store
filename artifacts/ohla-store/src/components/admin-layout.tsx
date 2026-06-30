import { ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { LayoutDashboard, Package, ShoppingCart, Users, LogOut } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin, isLoading, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !isAdmin) {
        setLocation("/login");
      }
    }
  }, [isAuthenticated, isAdmin, isLoading, setLocation]);

  if (isLoading || !isAdmin) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
      {T.loading}
    </div>
  );

  const links = [
    { href: "/admin", label: T.adminDashboard, icon: LayoutDashboard },
    { href: "/admin/products", label: T.adminProducts, icon: Package },
    { href: "/admin/orders", label: T.adminOrders, icon: ShoppingCart },
    { href: "/admin/customers", label: T.adminCustomers, icon: Users },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
      <aside className={`w-64 bg-card border-white/5 flex flex-col fixed inset-y-0 ${isRTL ? "right-0 border-l" : "left-0 border-r"}`}>
        <div className="h-20 flex items-center px-8 border-b border-white/5">
          <Link href="/" className="font-serif text-2xl tracking-[0.2em] font-medium text-white">OH LA</Link>
        </div>
        <nav className="flex-1 py-8 px-4 space-y-2">
          {links.map(link => {
            const Icon = link.icon;
            const active = location === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-4 px-4 py-3 rounded text-sm transition-colors ${isRTL ? "flex-row-reverse" : ""} ${active ? 'bg-white/10 text-primary font-medium' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/5">
          <button
            onClick={() => { logout(); setLocation("/login"); }}
            className={`flex items-center gap-4 px-4 py-3 w-full rounded text-sm text-gray-400 hover:bg-white/5 hover:text-white transition-colors ${isRTL ? "flex-row-reverse text-right" : "text-left"}`}
          >
            <LogOut className="w-4 h-4" />
            {T.logout}
          </button>
        </div>
      </aside>
      <main className={`flex-1 min-h-screen bg-black ${isRTL ? "mr-64" : "ml-64"}`}>
        {children}
      </main>
    </div>
  );
}
