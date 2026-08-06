import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/contexts/auth-context";
import { Waves } from "lucide-react";
import heroOcean from "@assets/generated_images/hero_ocean.jpg";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export default function LoginPage() {
  const { login } = useAuth();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    await login(values);
  }

  return (
    <CustomerLayout>
      <div className="min-h-[calc(100dvh-4rem)] flex">
        <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
          <div className="mx-auto w-full max-w-sm lg:w-96">
            <div className="text-center">
              <h2 className="text-3xl font-serif font-bold text-foreground">Welcome back</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Sign in to manage your orders and addresses
              </p>
            </div>

            <div className="mt-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email address</FormLabel>
                        <FormControl>
                          <Input placeholder="you@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-foreground">
                        Remember me
                      </label>
                    </div>

                    <div className="text-sm">
                      <a href="#" className="font-semibold text-primary hover:text-primary/80">
                        Forgot password?
                      </a>
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-12 text-lg font-bold" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
                  </Button>
                </form>
              </Form>

              <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">Don't have an account?</span>{" "}
                <Link href="/register" className="font-semibold text-primary hover:text-primary/80">
                  Create one now
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        <div className="hidden lg:block relative w-0 flex-1 bg-primary">
          <img
            className="absolute inset-0 h-full w-full object-cover mix-blend-overlay opacity-30"
            src={heroOcean}
            alt="Ocean waves"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center p-8 bg-black/20 backdrop-blur-md rounded-2xl max-w-lg border border-white/10">
              <Waves className="h-16 w-16 text-accent mx-auto mb-6" />
              <h2 className="text-4xl font-serif font-bold text-white mb-4">Direct from the coast.</h2>
              <p className="text-xl text-white/90 font-medium">Join thousands of discerning customers who trust Sea-Shop for their daily fresh catch.</p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
