import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useLanguage } from "@/hooks/use-language";

export default function Home() {
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: featuredProducts } = useListProducts(
    { featured: true, limit: 4 },
    { query: { queryKey: getListProductsQueryKey({ featured: true, limit: 4 }) } }
  );

  const { data: bestSellers } = useListProducts(
    { bestSeller: true, limit: 4 },
    { query: { queryKey: getListProductsQueryKey({ bestSeller: true, limit: 4 }) } }
  );

  const fontStyle = isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={fontStyle}>
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/hero.png"
            alt="OH LA Luxury Fashion"
            className="w-full h-full object-cover object-top opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
        </div>
        <div className="relative z-10 text-center px-6 flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="font-serif text-6xl md:text-8xl tracking-[0.1em] text-white mb-6 uppercase"
            style={isRTL ? { fontFamily: "'Cairo', sans-serif", letterSpacing: "0.05em" } : undefined}
          >
            {T.heroHeadline}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-gray-300 tracking-widest text-sm md:text-base mb-10 uppercase max-w-lg"
          >
            {T.heroSubtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.9 }}
          >
            <Link
              href="/products"
              className="inline-block border border-primary text-primary hover:bg-primary hover:text-black transition-colors duration-300 px-10 py-4 uppercase tracking-widest text-sm font-medium"
            >
              {T.shopCollection}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 px-6 max-w-7xl mx-auto w-full">
        <div className={`flex justify-between items-end mb-12 ${isRTL ? "flex-row-reverse" : ""}`}>
          <h2 className="font-serif text-4xl tracking-wide">{T.featuredPieces}</h2>
          <Link href="/products" className="text-sm uppercase tracking-widest hover:text-primary transition-colors hidden md:block border-b border-transparent hover:border-primary pb-1">{T.viewAll}</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts?.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      {/* Collections - Alternating */}
      <section className="py-24 bg-card w-full">
        <div className={`max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-32 ${isRTL ? "direction-rtl" : ""}`}>
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="aspect-[3/4] overflow-hidden"
          >
            <img src="/mens-collection.png" alt="Men's Collection" className="w-full h-full object-cover" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -50 : 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={`flex flex-col ${isRTL ? "items-end text-right" : "items-start"}`}
          >
            <h3 className="font-serif text-5xl mb-6 tracking-wide">{T.menswear}</h3>
            <p className="text-gray-400 font-light mb-8 max-w-md leading-relaxed">{T.menswearDesc}</p>
            <Link href="/products?gender=men" className="text-primary hover:text-white uppercase tracking-widest text-sm font-medium transition-colors border-b border-primary pb-1">
              {T.exploreMens}
            </Link>
          </motion.div>
        </div>

        <div className={`max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center`}>
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={`flex flex-col ${isRTL ? "items-end text-right order-2 md:order-2" : "items-start order-2 md:order-1"}`}
          >
            <h3 className="font-serif text-5xl mb-6 tracking-wide">{T.womenswear}</h3>
            <p className="text-gray-400 font-light mb-8 max-w-md leading-relaxed">{T.womenswearDesc}</p>
            <Link href="/products?gender=women" className="text-primary hover:text-white uppercase tracking-widest text-sm font-medium transition-colors border-b border-primary pb-1">
              {T.exploreWomens}
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: isRTL ? -50 : 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={`aspect-[3/4] overflow-hidden ${isRTL ? "order-1 md:order-1" : "order-1 md:order-2"}`}
          >
            <img src="/womens-collection.png" alt="Women's Collection" className="w-full h-full object-cover" />
          </motion.div>
        </div>
      </section>

      {/* Best Sellers */}
      {bestSellers && bestSellers.length > 0 && (
        <section id="best-sellers" className="py-24 px-6 max-w-7xl mx-auto w-full">
          <div className={`flex justify-between items-end mb-12 ${isRTL ? "flex-row-reverse" : ""}`}>
            <h2 className="font-serif text-4xl tracking-wide">{T.bestSellers}</h2>
            <Link href="/products" className="text-sm uppercase tracking-widest hover:text-primary transition-colors hidden md:block border-b border-transparent hover:border-primary pb-1">{T.viewAll}</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestSellers.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Why OH LA */}
      <section className="py-32 bg-card w-full">
        <div className={`max-w-3xl mx-auto px-6 text-center`}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="font-serif text-5xl mb-8 tracking-wide">{T.whyOhla}</h2>
            <p className="text-gray-400 font-light text-lg leading-relaxed">{T.whyDesc}</p>
          </motion.div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 px-6 max-w-xl mx-auto w-full text-center">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="font-serif text-3xl mb-4 tracking-wide">{T.newsletter}</h2>
          <p className="text-gray-500 text-sm mb-8 font-light">{T.newsletterDesc}</p>
          <div className={`flex gap-0 ${isRTL ? "flex-row-reverse" : ""}`}>
            <input
              type="email"
              placeholder={T.emailPlaceholder}
              className="flex-1 bg-transparent border border-white/20 px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              style={isRTL ? { textAlign: "right" } : undefined}
            />
            <button className="bg-primary text-black px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors">
              {T.subscribe}
            </button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
