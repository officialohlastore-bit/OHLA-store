import { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { formatPrice } from "@/lib/format";
import { motion } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";

export function ProductCard({ product, index = 0 }: { product: Product, index?: number }) {
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative flex flex-col"
      style={{ fontFamily: isRTL ? "'Cairo', sans-serif" : undefined }}
      data-testid={`card-product-${product.id}`}
    >
      <Link href={`/products/${product.id}`} className="block relative aspect-[3/4] bg-muted overflow-hidden mb-4">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground font-serif">OH LA</div>
        )}
        {product.bestSeller && (
          <div className={`absolute top-4 bg-primary text-black text-xs font-bold uppercase tracking-widest px-3 py-1 ${isRTL ? "right-4" : "left-4"}`}>
            {T.bestSeller}
          </div>
        )}
      </Link>
      <div className={`flex justify-between items-start gap-4 ${isRTL ? "flex-row-reverse" : ""}`}>
        <div className={isRTL ? "text-right" : ""}>
          <Link href={`/products/${product.id}`} className="block text-white font-medium text-sm tracking-wide hover:text-primary transition-colors">
            {product.name}
          </Link>
          <p className="text-gray-500 text-sm mt-1 capitalize">{product.category}</p>
        </div>
        <div className={isRTL ? "text-left" : "text-right"}>
          <p className="text-primary font-medium">{formatPrice(product.price)}</p>
          {product.originalPrice && (
            <p className="text-gray-500 text-xs line-through">{formatPrice(product.originalPrice)}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
