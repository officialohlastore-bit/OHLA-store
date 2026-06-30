import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { useLanguage } from "@/hooks/use-language";

export default function ForgotPassword() {
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
      <Navbar />
      <main className="flex-1 flex items-center justify-center pt-32 pb-24 px-6">
        <div className="w-full max-w-md bg-card p-10 border border-white/5 text-center">
          <h1 className="font-serif text-3xl mb-4 tracking-wide">{T.resetPassword}</h1>
          <p className="text-gray-500 text-sm mb-8 font-light">{T.resetDesc}</p>

          <form className="space-y-6 text-left" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className={`text-gray-400 text-sm mb-2 block ${isRTL ? "text-right" : ""}`}>{T.email}</label>
              <input type="email" className="w-full bg-transparent border border-white/20 px-4 py-3 focus:outline-none focus:border-primary transition-colors" />
            </div>

            <button
              type="submit"
              className="w-full bg-white text-black hover:bg-primary py-4 text-sm font-bold uppercase tracking-widest transition-colors mt-4"
            >
              {T.sendReset}
            </button>
          </form>

          <div className="mt-8 text-sm text-gray-500">
            {T.rememberPassword} <Link href="/login" className="text-white hover:text-primary transition-colors ml-1">{T.signIn}</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
