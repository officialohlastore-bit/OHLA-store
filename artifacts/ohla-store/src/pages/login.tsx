import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { useLanguage } from "@/hooks/use-language";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export default function Login() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { T, lang } = useLanguage();
  const isRTL = lang === "ar";

  useEffect(() => {
    if (isAuthenticated) {
      setLocation(isAdmin ? "/admin" : "/");
    }
  }, [isAuthenticated, isAdmin, setLocation]);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    try {
      await login(data);
      toast({ title: T.welcomeBack, description: T.loggedIn });
    } catch (e) {
      toast({
        title: T.loginFailed,
        description: T.loginFailedDesc,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col" style={isRTL ? { fontFamily: "'Cairo', sans-serif" } : undefined}>
      <Navbar />
      <main className="flex-1 flex items-center justify-center pt-32 pb-24 px-6">
        <div className="w-full max-w-md bg-card p-10 border border-white/5">
          <h1 className="font-serif text-3xl mb-2 text-center tracking-wide">{T.signIn}</h1>
          <p className="text-gray-500 text-sm text-center mb-8 font-light">{T.signInDesc}</p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-400">{T.email}</FormLabel>
                  <FormControl><Input {...field} type="email" className="bg-transparent border-white/20 focus-visible:ring-primary" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <div className={`flex justify-between ${isRTL ? "flex-row-reverse" : ""}`}>
                    <FormLabel className="text-gray-400">{T.password}</FormLabel>
                    <Link href="/forgot-password" className="text-xs text-gray-500 hover:text-white transition-colors">{T.forgot}</Link>
                  </div>
                  <FormControl><Input {...field} type="password" className="bg-transparent border-white/20 focus-visible:ring-primary" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <button
                type="submit"
                data-testid="button-sign-in"
                className="w-full bg-white text-black hover:bg-primary py-4 text-sm font-bold uppercase tracking-widest transition-colors mt-4"
              >
                {T.signIn}
              </button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm text-gray-500">
            {T.noAccount} <Link href="/register" className="text-white hover:text-primary transition-colors ml-1">{T.createOne}</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
