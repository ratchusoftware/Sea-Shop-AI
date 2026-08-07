import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Clock3, Fish, ShieldCheck, Snowflake, Waves } from "lucide-react";
import { Link } from "wouter";

const PROCESS_STEPS = [
  {
    icon: Fish,
    title: "Caught daily",
    description:
      "We work with coastal fishers and trusted suppliers to bring in the freshest catch available each morning.",
  },
  {
    icon: ShieldCheck,
    title: "Prepared your way",
    description:
      "Choose whole fish, steaks, or fillets. Every order is cleaned and cut to your exact specification.",
  },
  {
    icon: Snowflake,
    title: "Packed cold",
    description:
      "Your seafood is vacuum packed and ice-chilled so it arrives in peak condition, ready for your kitchen.",
  },
  {
    icon: Clock3,
    title: "Delivered fast",
    description:
      "From the net to your door in as little as 24 hours, with clear tracking from dispatch to delivery.",
  },
];

export default function AboutPage() {
  return (
    <CustomerLayout>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        <div className="container relative mx-auto px-4 py-20 sm:py-28">
          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3 text-accent">
              <Waves className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-[0.18em]">
                Our story
              </span>
            </div>
            <h1 className="text-4xl font-serif font-bold leading-tight sm:text-6xl">
              Freshness you can trace back to the coast.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">
              Sea-Shop makes it easier to eat exceptional seafood at home. We
              keep the journey short, the process clear, and the catch as fresh
              as the day it came in.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              The Sea-Shop difference
            </p>
            <h2 className="mt-3 text-3xl font-serif font-bold leading-tight sm:text-4xl">
              Better seafood starts with a better process.
            </h2>
          </div>
          <div className="space-y-5 text-base leading-8 text-muted-foreground">
            <p>
              We built Sea-Shop for people who care about what lands on their
              plate but do not always have time to visit the market. Our job is
              to make quality, preparation, and delivery feel simple.
            </p>
            <p>
              Every order is handled with the same care we would give our own
              dinner table: selected for freshness, prepared to order, packed
              properly, and delivered quickly.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-muted/30 py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              From net to kitchen
            </p>
            <h2 className="mt-3 text-3xl font-serif font-bold sm:text-4xl">
              A clear path to a better catch.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map(({ icon: Icon, title, description }, index) => (
              <article key={title} className="rounded-xl border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-serif text-3xl font-bold text-accent/70">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-serif font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 text-center sm:py-20">
        <div className="mx-auto max-w-2xl">
          <Waves className="mx-auto h-8 w-8 text-accent" />
          <h2 className="mt-4 text-3xl font-serif font-bold sm:text-4xl">
            Ready to taste the difference?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Browse today&apos;s catch and find something fresh for your next meal.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/products">Shop Fresh Catch</Link>
          </Button>
        </div>
      </section>
    </CustomerLayout>
  );
}