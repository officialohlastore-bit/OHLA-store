import { ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { LayoutDashboard, Package, ShoppingCart, Users, LogOut } from "lucide-react";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin, isLoading, logout } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !isAdmin) {
        setLocation("/login");
      }
    }
  }, [isAuthenticated, isAdmin, isLoading, setLocation]);

  if (isLoading || !isAdmin) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/customers", label: "Customers", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex">
      <aside className="w-64 bg-card border-r border-white/5 flex flex-col fixed inset-y-0 left-0">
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
                className={`flex items-center gap-4 px-4 py-3 rounded text-sm transition-colors ${active ? 'bg-white/10 text-primary font-medium' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-white/5">
          <button 
            onClick={() => { logout(); setLocation("/login"); }}
            className="flex items-center gap-4 px-4 py-3 w-full rounded text-sm text-gray-400 hover:bg-white/5 hover:text-white transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 ml-64 min-h-screen bg-black">
        {children}
      </main>
    </div>
  );
}
