import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Home() {
  const { data: featuredProducts } = useListProducts(
    { featured: true, limit: 4 }, 
    { query: { queryKey: getListProductsQueryKey({ featured: true, limit: 4 }) } }
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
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
          >
            Silent Confidence
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-gray-300 tracking-widest text-sm md:text-base mb-10 uppercase max-w-lg"
          >
            Architectural silhouettes. Refined minimalism.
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
              Shop Collection
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 px-6 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-12">
          <h2 className="font-serif text-4xl tracking-wide">Featured Pieces</h2>
          <Link href="/products" className="text-sm uppercase tracking-widest hover:text-primary transition-colors hidden md:block border-b border-transparent hover:border-primary pb-1">View All</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts?.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      {/* Collections - Alternating */}
      <section className="py-24 bg-card w-full">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-32">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="aspect-[3/4] overflow-hidden"
          >
            <img src="/mens-collection.png" alt="Men's Collection" className="w-full h-full object-cover" />
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-start"
          >
            <h3 className="font-serif text-5xl mb-6 tracking-wide">Menswear</h3>
            <p className="text-gray-400 font-light mb-8 max-w-md leading-relaxed">
              Elevated essentials grounded in dark tones and precise tailoring. Monochromatic layers built for structural impact.
            </p>
            <Link href="/products?gender=men" className="text-primary hover:text-white uppercase tracking-widest text-sm font-medium transition-colors border-b border-primary pb-1">
              Explore Men's
            </Link>
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-start order-2 md:order-1"
          >
            <h3 className="font-serif text-5xl mb-6 tracking-wide">Womenswear</h3>
            <p className="text-gray-400 font-light mb-8 max-w-md leading-relaxed">
              Draped confidence. Sculptural forms that balance tension and ease. A new standard for luxury streetwear.
            </p>
            <Link href="/products?gender=women" className="text-primary hover:text-white uppercase tracking-widest text-sm font-medium transition-colors border-b border-primary pb-1">
              Explore Women's
            </Link>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="aspect-[3/4] overflow-hidden order-1 md:order-2"
          >
            <img src="/womens-collection.png" alt="Women's Collection" className="w-full h-full object-cover" />
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
