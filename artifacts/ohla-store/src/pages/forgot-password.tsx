import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";

export default function ForgotPassword() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center pt-32 pb-24 px-6">
        <div className="w-full max-w-md bg-card p-10 border border-white/5 text-center">
          <h1 className="font-serif text-3xl mb-4 tracking-wide">Reset Password</h1>
          <p className="text-gray-500 text-sm mb-8 font-light">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          
          <form className="space-y-6 text-left" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Email</label>
              <input type="email" className="w-full bg-transparent border border-white/20 px-4 py-3 focus:outline-none focus:border-primary transition-colors" />
            </div>
            
            <button 
              type="submit" 
              className="w-full bg-white text-black hover:bg-primary py-4 text-sm font-bold uppercase tracking-widest transition-colors mt-4"
            >
              Send Reset Link
            </button>
          </form>

          <div className="mt-8 text-sm text-gray-500">
            Remember your password? <Link href="/login" className="text-white hover:text-primary transition-colors ml-1">Sign In</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
