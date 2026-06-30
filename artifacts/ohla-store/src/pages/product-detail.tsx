import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { useGetProduct, getGetProductQueryKey, useGetSimilarProducts, getGetSimilarProductsQueryKey, useAddToCart } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { formatPrice } from "@/lib/format";
import { motion } from "framer-motion";
import { useState } from "react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/hooks/use-language";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const { sessionId } = useCartSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) }
  });

  const { data: similarProducts } = useGetSimilarProducts(productId, {
    query: { enabled: !!productId, queryKey: getGetSimilarProductsQueryKey(productId) }
  });

  const addToCartMutation = useAddToCart();

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedSize || !selectedColor) {
      toast({
        title: T.selectionRequired,
        description: T.selectionDesc,
        variant: "destructive"
      });
      return;
    }

    addToCartMutation.mutate({
      data: {
        productId: product.id,
        sessionId,
        quantity,
        size: selectedSize,
        color: selectedColor
      }
    }, {
      onSuccess: () => {
        toast({
          title: T.addedToCart,
          description: `${product.name} ${T.addedToCartDesc}`
        });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
        <Navbar />
        <div className="flex-1 pt-32 pb-24 px-6 max-w-7xl mx-auto w-full flex items-center justify-center">
          <div className="animate-pulse text-gray-500 font-serif text-xl">{T.loading}</div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
      <Navbar />

      <main className="flex-1 pt-32 pb-24 px-6 max-w-7xl mx-auto w-full">
        <div className={`flex flex-col md:flex-row gap-12 lg:gap-24 mb-32 ${isRTL ? "md:flex-row-reverse" : ""}`}>
          {/* Image Gallery */}
          <div className="w-full md:w-1/2 flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
              className="aspect-[3/4] bg-muted overflow-hidden relative"
            >
              {product.images[activeImage] ? (
                <img src={product.images[activeImage]} alt={product.name} className="w-full h-full object-cover object-center" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground font-serif text-2xl">OH LA</div>
              )}
            </motion.div>
            {product.images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 aspect-[3/4] flex-shrink-0 border transition-colors ${activeImage === idx ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className={`w-full md:w-1/2 flex flex-col ${isRTL ? "items-end text-right" : ""}`}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full">
              <div className={`mb-2 text-xs uppercase tracking-widest text-gray-500 ${isRTL ? "text-right" : ""}`}>
                <Link href={`/products?gender=${product.gender}`} className="hover:text-white transition-colors">{product.gender}</Link>
                <span className="mx-2">/</span>
                <Link href={`/products?category=${product.category}`} className="hover:text-white transition-colors">{product.category}</Link>
              </div>
              <h1 className="font-serif text-4xl md:text-5xl tracking-wide mb-4">{product.name}</h1>
              <div className={`flex items-center gap-4 mb-8 ${isRTL ? "flex-row-reverse justify-end" : ""}`}>
                <span className="text-primary text-xl font-medium">{formatPrice(product.price)}</span>
                {product.originalPrice && <span className="text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>}
              </div>

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-8 w-full">
                  <div className={`flex justify-between items-center mb-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <span className="text-sm uppercase tracking-widest text-gray-400">{T.color}</span>
                    <span className="text-sm font-medium">{selectedColor || T.select}</span>
                  </div>
                  <div className={`flex gap-3 ${isRTL ? "flex-row-reverse justify-end" : ""}`}>
                    {product.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-10 h-10 rounded-full border-2 transition-all flex flex-col justify-center items-center ${selectedColor === color ? 'border-primary' : 'border-white/20'}`}
                        style={{ backgroundColor: color.toLowerCase() === 'black' ? '#111' : color.toLowerCase() === 'white' ? '#eee' : color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-8 w-full">
                  <div className={`flex justify-between items-center mb-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                    <span className="text-sm uppercase tracking-widest text-gray-400">{T.size}</span>
                    <button className="text-xs text-gray-500 underline underline-offset-4 hover:text-white transition-colors">{T.sizeGuide}</button>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`py-3 text-sm font-medium border transition-colors uppercase
                          ${selectedSize === size
                            ? 'border-primary bg-primary text-black'
                            : 'border-white/20 hover:border-white/60'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mb-8 w-full">
                <span className={`text-sm uppercase tracking-widest text-gray-400 mb-4 block ${isRTL ? "text-right" : ""}`}>{T.quantity}</span>
                <div className={`flex items-center border border-white/20 w-32 ${isRTL ? "flex-row-reverse" : ""}`}>
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 hover:text-primary transition-colors">-</button>
                  <span className="flex-1 text-center font-medium">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 hover:text-primary transition-colors">+</button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || !product.inStock}
                data-testid="button-add-to-cart"
                className={`w-full py-5 text-sm font-bold uppercase tracking-widest transition-all duration-300
                  ${product.inStock
                    ? 'bg-white text-black hover:bg-primary hover:text-black'
                    : 'bg-white/10 text-white/40 cursor-not-allowed'}`}
              >
                {addToCartMutation.isPending ? T.adding : product.inStock ? T.addToCart : T.outOfStock}
              </button>

              <div className="mt-12 space-y-6 w-full">
                <div className="border-t border-white/10 pt-6">
                  <h3 className={`text-sm uppercase tracking-widest text-white mb-4 ${isRTL ? "text-right" : ""}`}>{T.details}</h3>
                  <div className={`text-gray-400 font-light text-sm leading-relaxed ${isRTL ? "text-right" : ""}`} dangerouslySetInnerHTML={{ __html: product.description || '' }} />
                </div>
                <div className={`border-t border-white/10 pt-6 flex gap-4 text-xs text-gray-500 uppercase tracking-widest ${isRTL ? "flex-row-reverse justify-end" : ""}`}>
                  <span>{T.freeShipping}</span>
                  <span>/</span>
                  <span>{T.returns}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts && similarProducts.length > 0 && (
          <div className="pt-16 border-t border-white/10">
            <h2 className={`font-serif text-3xl tracking-wide mb-10 ${isRTL ? "text-right" : ""}`}>{T.similarPieces}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {similarProducts.slice(0, 4).map((prod, i) => (
                <ProductCard key={prod.id} product={prod} index={i} />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
