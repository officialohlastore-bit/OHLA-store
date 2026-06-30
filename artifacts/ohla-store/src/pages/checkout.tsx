import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useGetCart, getGetCartQueryKey, useCreateOrder } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useLocation } from "wouter";
import { formatPrice } from "@/lib/format";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/hooks/use-language";

const checkoutSchema = z.object({
  shippingName: z.string().min(2),
  shippingEmail: z.string().email(),
  shippingAddress: z.string().min(5),
  shippingCity: z.string().min(2),
  shippingCountry: z.string().min(2),
});

export default function Checkout() {
  const { sessionId } = useCartSession();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  const { data: cart } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) }
  });

  const createOrderMutation = useCreateOrder();

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingName: user?.name || "",
      shippingEmail: user?.email || "",
      shippingAddress: "",
      shippingCity: "",
      shippingCountry: "",
    }
  });

  const onSubmit = (data: z.infer<typeof checkoutSchema>) => {
    if (!cart || cart.items.length === 0) return;

    createOrderMutation.mutate({
      data: {
        userId: user?.id,
        sessionId,
        shippingName: data.shippingName,
        shippingEmail: data.shippingEmail,
        shippingAddress: data.shippingAddress,
        shippingCity: data.shippingCity,
        shippingCountry: data.shippingCountry,
        items: cart.items.map(i => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
          price: i.product.price,
          productName: i.product.name
        }))
      }
    }, {
      onSuccess: (order) => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        setLocation(`/order-success?id=${order.id}`);
      },
      onError: () => {
        toast({
          title: T.orderFailed,
          description: T.orderFailedDesc,
          variant: "destructive"
        });
      }
    });
  };

  if (!cart || cart.items.length === 0) {
    setLocation("/cart");
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
      <Navbar />

      <main className={`flex-1 pt-32 pb-24 px-6 max-w-6xl mx-auto w-full flex flex-col lg:flex-row gap-16 ${isRTL ? "lg:flex-row-reverse" : ""}`}>
        <div className="flex-1">
          <h1 className={`font-serif text-4xl tracking-wide mb-10 ${isRTL ? "text-right" : ""}`}>{T.checkoutTitle}</h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                <h3 className={`text-lg font-medium border-b border-white/10 pb-2 mb-4 ${isRTL ? "text-right" : ""}`}>{T.contactInfo}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="shippingName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-400">{T.fullName}</FormLabel>
                      <FormControl><Input {...field} className="bg-transparent border-white/20 focus-visible:ring-primary" style={isRTL ? { textAlign: "right" } : undefined} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="shippingEmail" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-400">{T.emailAddress}</FormLabel>
                      <FormControl><Input {...field} type="email" className="bg-transparent border-white/20 focus-visible:ring-primary" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className={`text-lg font-medium border-b border-white/10 pb-2 mb-4 ${isRTL ? "text-right" : ""}`}>{T.shippingAddress}</h3>
                <FormField control={form.control} name="shippingAddress" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-400">{T.address}</FormLabel>
                    <FormControl><Input {...field} className="bg-transparent border-white/20 focus-visible:ring-primary" style={isRTL ? { textAlign: "right" } : undefined} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="shippingCity" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-400">{T.city}</FormLabel>
                      <FormControl><Input {...field} className="bg-transparent border-white/20 focus-visible:ring-primary" style={isRTL ? { textAlign: "right" } : undefined} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="shippingCountry" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-400">{T.country}</FormLabel>
                      <FormControl><Input {...field} className="bg-transparent border-white/20 focus-visible:ring-primary" style={isRTL ? { textAlign: "right" } : undefined} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              <button
                type="submit"
                disabled={createOrderMutation.isPending}
                data-testid="button-place-order"
                className="w-full bg-white text-black hover:bg-primary py-5 text-sm font-bold uppercase tracking-widest transition-colors mt-8"
              >
                {createOrderMutation.isPending ? T.processingOrder : T.placeOrder}
              </button>
            </form>
          </Form>
        </div>

        <div className="w-full lg:w-96 flex-shrink-0">
          <div className="bg-card p-8 border border-white/5 sticky top-32">
            <h3 className={`font-serif text-2xl mb-6 ${isRTL ? "text-right" : ""}`}>{T.orderSummary}</h3>
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {cart.items.map(item => (
                <div key={item.id} className={`flex gap-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                  <div className="w-16 aspect-[3/4] bg-muted flex-shrink-0 relative">
                    {item.product.images[0] && <img src={item.product.images[0]} className="w-full h-full object-cover" />}
                    <span className={`absolute -top-2 bg-black text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border border-white/20 ${isRTL ? "-left-2" : "-right-2"}`}>
                      {item.quantity}
                    </span>
                  </div>
                  <div className={`flex-1 text-sm ${isRTL ? "text-right" : ""}`}>
                    <p className="font-medium truncate">{item.product.name}</p>
                    <p className="text-gray-500 text-xs mt-1">{item.size} / {item.color}</p>
                    <p className="text-gray-400 mt-1">{formatPrice(item.product.price)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm mb-6 border-t border-white/10 pt-6">
              <div className={`flex justify-between text-gray-400 ${isRTL ? "flex-row-reverse" : ""}`}>
                <span>{T.subtotal}</span>
                <span>{formatPrice(cart.total)}</span>
              </div>
              <div className={`flex justify-between text-gray-400 ${isRTL ? "flex-row-reverse" : ""}`}>
                <span>{T.shipping}</span>
                <span>{T.free}</span>
              </div>
            </div>
            <div className={`flex justify-between font-medium text-lg border-t border-white/10 pt-6 ${isRTL ? "flex-row-reverse" : ""}`}>
              <span>{T.total}</span>
              <span className="text-primary">{formatPrice(cart.total)}</span>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
