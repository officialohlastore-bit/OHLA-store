import { Link } from "wouter";
import { useLanguage } from "@/hooks/use-language";
import { MessageCircle } from "lucide-react";

export function Footer() {
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";
  const WHATSAPP = "https://wa.me/996871123306";

  return (
    <footer className="bg-black border-t border-white/10 pt-20 pb-10 px-6" style={{ fontFamily: isRTL ? "'Cairo', sans-serif" : undefined }}>
      <div className={`max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 ${isRTL ? "text-right" : ""}`}>
        {/* Brand */}
        <div className="col-span-1 md:col-span-2">
          <Link href="/" className="font-serif text-4xl tracking-[0.2em] font-medium text-primary mb-6 block" style={{ direction: "ltr", display: "inline-block" }}>OH LA</Link>
          <p className="text-gray-400 max-w-sm font-light mt-2">
            {isRTL ? "ثقة صامتة. ملابس فاخرة معمارية مصممة بنية كاملة." : "Silent confidence. Architectural, refined luxury streetwear designed with absolute intention."}
          </p>
        </div>

        {/* Explore → Best Sellers */}
        <div>
          <h4 className="text-white font-medium uppercase tracking-widest text-sm mb-6">{T.explore}</h4>
          <ul className="space-y-4 text-gray-400 font-light">
            <li>
              <Link href="/#best-sellers" className="hover:text-primary transition-colors">{T.bestSellers}</Link>
            </li>
            <li>
              <Link href="/products?gender=men" className="hover:text-primary transition-colors">{T.mensCollection}</Link>
            </li>
            <li>
              <Link href="/products?gender=women" className="hover:text-primary transition-colors">{T.womensCollection}</Link>
            </li>
          </ul>
        </div>

        {/* Support — WhatsApp only */}
        <div>
          <h4 className="text-white font-medium uppercase tracking-widest text-sm mb-6">{T.support}</h4>
          <ul className="space-y-4 text-gray-400 font-light">
            <li>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors flex items-center gap-2"
                style={isRTL ? { flexDirection: "row-reverse" } : undefined}
              >
                <MessageCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span dir="ltr">+996 871 123 306</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={`max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center border-t border-white/10 pt-8 text-xs text-gray-600 ${isRTL ? "md:flex-row-reverse" : ""}`}>
        <p>&copy; {new Date().getFullYear()} OH LA. {T.allRights}</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-white transition-colors">{T.terms}</a>
          <a href="#" className="hover:text-white transition-colors">{T.privacy}</a>
        </div>
      </div>
    </footer>
  );
}
