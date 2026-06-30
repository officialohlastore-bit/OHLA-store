import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";

export default function OrderSuccess() {
  const searchParams = new URLSearchParams(window.location.search);
  const orderId = searchParams.get("id");

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center pt-32 pb-24 px-6">
        <div className="max-w-xl w-full text-center py-20">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="font-serif text-5xl mb-6 tracking-wide">Order Confirmed</h1>
          <p className="text-gray-400 font-light text-lg mb-2">Thank you for your purchase.</p>
          {orderId && (
            <p className="text-gray-500 text-sm mb-12">Order ID: #{orderId}</p>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products" className="inline-block border border-white bg-white text-black hover:bg-primary hover:border-primary transition-colors px-10 py-4 text-sm uppercase tracking-widest font-medium">
              Continue Shopping
            </Link>
            <Link href="/" className="inline-block border border-white/20 hover:border-white transition-colors px-10 py-4 text-sm uppercase tracking-widest font-medium">
              Return Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
