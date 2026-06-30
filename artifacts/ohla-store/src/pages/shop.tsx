import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useState } from "react";

export default function ShopAll() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const genderFilter = searchParams.get("gender") || undefined;
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();

  const { data: products, isLoading } = useListProducts(
    { gender: genderFilter, category: categoryFilter }, 
    { query: { queryKey: getListProductsQueryKey({ gender: genderFilter, category: categoryFilter }) } }
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />
      <div className="flex-1 pt-32 pb-24 px-6 max-w-7xl mx-auto w-full flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="sticky top-32">
            <h1 className="font-serif text-4xl mb-8 tracking-wide">
              {genderFilter === "men" ? "Men's" : genderFilter === "women" ? "Women's" : "Shop All"}
            </h1>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-medium uppercase tracking-widest text-gray-500 mb-4 border-b border-white/10 pb-2">Category</h3>
                <div className="space-y-3 flex flex-col items-start">
                  <button onClick={() => setCategoryFilter(undefined)} className={`text-sm ${!categoryFilter ? 'text-primary' : 'text-gray-400 hover:text-white'} transition-colors`}>All Categories</button>
                  <button onClick={() => setCategoryFilter("t-shirts")} className={`text-sm ${categoryFilter === 't-shirts' ? 'text-primary' : 'text-gray-400 hover:text-white'} transition-colors`}>T-Shirts</button>
                  <button onClick={() => setCategoryFilter("hoodies")} className={`text-sm ${categoryFilter === 'hoodies' ? 'text-primary' : 'text-gray-400 hover:text-white'} transition-colors`}>Hoodies</button>
                  <button onClick={() => setCategoryFilter("shorts")} className={`text-sm ${categoryFilter === 'shorts' ? 'text-primary' : 'text-gray-400 hover:text-white'} transition-colors`}>Shorts</button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="aspect-[3/4] bg-white/5"></div>
                  <div className="h-4 bg-white/5 w-2/3"></div>
                  <div className="h-4 bg-white/5 w-1/3"></div>
                </div>
              ))}
            </div>
          ) : products?.length === 0 ? (
            <div className="py-24 text-center text-gray-500 font-serif text-xl">
              No products found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products?.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}
