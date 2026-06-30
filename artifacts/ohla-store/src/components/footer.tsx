import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-black border-t border-white/10 pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-1 md:col-span-2">
          <Link href="/" className="font-serif text-4xl tracking-[0.2em] font-medium text-white mb-6 block">OH LA</Link>
          <p className="text-gray-400 max-w-sm font-light">Silent confidence. Architectural, refined luxury streetwear designed with absolute intention.</p>
        </div>
        <div>
          <h4 className="text-white font-medium uppercase tracking-widest text-sm mb-6">Explore</h4>
          <ul className="space-y-4 text-gray-400 font-light">
            <li><Link href="/products" className="hover:text-primary transition-colors">Shop All</Link></li>
            <li><Link href="/products?gender=men" className="hover:text-primary transition-colors">Men's Collection</Link></li>
            <li><Link href="/products?gender=women" className="hover:text-primary transition-colors">Women's Collection</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-medium uppercase tracking-widest text-sm mb-6">Support</h4>
          <ul className="space-y-4 text-gray-400 font-light">
            <li><a href="#" className="hover:text-primary transition-colors">Shipping & Returns</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Size Guide</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center border-t border-white/10 pt-8 text-xs text-gray-600">
        <p>&copy; {new Date().getFullYear()} OH LA. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
        </div>
      </div>
    </footer>
  );
}
