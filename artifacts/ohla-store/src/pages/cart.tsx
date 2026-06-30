import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useGetCart, getGetCartQueryKey, useUpdateCartItem, useRemoveCartItem } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { Link, useLocation } from "wouter";
import { formatPrice } from "@/lib/format";
import { Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

export default function Cart() {
  const { sessionId } = useCartSession();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: cart, isLoading } = useGetCart({ sessionId }, { 
    query: { 
      enabled: !!sessionId,
      queryKey: getGetCartQueryKey({ sessionId })
    } 
  });

  const updateItemMutation = useUpdateCartItem();
  const removeItemMutation = useRemoveCartItem();

  const handleUpdateQuantity = (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    updateItemMutation.mutate({
      id: itemId,
      data: { quantity, sessionId }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
      }
    });
  };

  const handleRemove = (itemId: number) => {
    removeItemMutation.mutate({ id: itemId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col">
        <Navbar />
        <div className="flex-1 pt-32 pb-24 px-6 max-w-7xl mx-auto w-full flex items-center justify-center">
          <div className="animate-pulse text-gray-500 font-serif text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart?.items || cart.items.length === 0;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 px-6 max-w-4xl mx-auto w-full">
        <h1 className="font-serif text-4xl tracking-wide mb-12">Your Cart</h1>
        
        {isEmpty ? (
          <div className="text-center py-16 border-y border-white/10">
            <p className="text-gray-500 mb-8 font-light">Your cart is currently empty.</p>
            <Link href="/products" className="inline-block border border-white hover:bg-white hover:text-black transition-colors px-8 py-3 text-sm uppercase tracking-widest font-medium">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-16">
            <div className="flex-1">
              <div className="hidden md:grid grid-cols-12 text-xs uppercase tracking-widest text-gray-500 border-b border-white/10 pb-4 mb-6">
                <div className="col-span-6">Product</div>
                <div className="col-span-3 text-center">Quantity</div>
                <div className="col-span-3 text-right">Total</div>
              </div>

              <div className="space-y-8">
                {cart.items.map((item, i) => (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex flex-col md:grid md:grid-cols-12 gap-6 items-center border-b border-white/10 pb-8"
                  >
                    <div className="col-span-6 w-full flex gap-6">
                      <Link href={`/products/${item.product.id}`} className="w-24 aspect-[3/4] bg-muted flex-shrink-0">
                        {item.product.images[0] && <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />}
                      </Link>
                      <div className="flex flex-col justify-center">
                        <Link href={`/products/${item.product.id}`} className="font-medium hover:text-primary transition-colors text-sm mb-1">{item.product.name}</Link>
                        <p className="text-gray-500 text-xs mb-2">{formatPrice(item.product.price)}</p>
                        <p className="text-gray-400 text-xs uppercase">Size: {item.size} | Color: {item.color}</p>
                      </div>
                    </div>

                    <div className="col-span-3 w-full flex justify-between md:justify-center items-center">
                      <span className="md:hidden text-xs text-gray-500 uppercase">Qty</span>
                      <div className="flex items-center border border-white/20">
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} className="px-3 py-1 hover:text-primary transition-colors">-</button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} className="px-3 py-1 hover:text-primary transition-colors">+</button>
                      </div>
                    </div>

                    <div className="col-span-3 w-full flex justify-between md:justify-end items-center">
                      <span className="md:hidden text-xs text-gray-500 uppercase">Total</span>
                      <div className="flex items-center gap-6">
                        <span className="font-medium">{formatPrice(item.product.price * item.quantity)}</span>
                        <button onClick={() => handleRemove(item.id)} className="text-gray-500 hover:text-destructive transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="w-full lg:w-80 flex-shrink-0">
              <div className="bg-card p-8 border border-white/5">
                <h3 className="font-serif text-2xl mb-6">Order Summary</h3>
                <div className="space-y-4 text-sm mb-8 border-b border-white/10 pb-6">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span>{formatPrice(cart.total)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>
                <div className="flex justify-between font-medium text-lg mb-8">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(cart.total)}</span>
                </div>
                <button 
                  onClick={() => setLocation("/checkout")}
                  className="w-full bg-white text-black hover:bg-primary py-4 text-sm font-bold uppercase tracking-widest transition-colors"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
