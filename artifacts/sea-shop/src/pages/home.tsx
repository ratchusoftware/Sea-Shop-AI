import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { ProductCard } from "@/components/product/ProductCard";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Waves } from "lucide-react";

import heroOcean from "@assets/generated_images/hero_ocean.jpg";
import qualitySeafood from "@assets/generated_images/quality_seafood.jpg";

export default function HomePage() {
  const { data: featuredProducts, isLoading: isProductsLoading } = useGetFeaturedProducts();
  const { data: categories, isLoading: isCategoriesLoading } = useListCategories();

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="relative w-full h-[600px] bg-primary overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay" style={{ backgroundImage: `url(${heroOcean})` }}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent"></div>
        
        <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center items-start pt-20">
          <Badge className="bg-accent text-accent-foreground mb-6 text-sm py-1.5 px-4 rounded-full border-none">
            Fresh From the Coast
          </Badge>
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-white max-w-3xl leading-tight mb-6">
            Premium Catch, <br/>
            Delivered Fresh.
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-xl mb-10 leading-relaxed font-medium">
            Restaurant-quality seafood ordered exactly how you want it. Cleaned, cut, and delivered ice-packed to your door.
          </p>
          <div className="flex gap-4">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 h-14" asChild>
              <Link href="/products">Shop Fresh Catch</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10 text-lg px-8 h-14 bg-transparent" asChild>
              <Link href="/about">Our Process</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-serif font-bold text-foreground">Explore by Category</h2>
              <p className="text-muted-foreground mt-2">Discover exactly what you're looking for</p>
            </div>
            <Button variant="ghost" className="hidden md:flex text-primary hover:text-primary/80" asChild>
              <Link href="/products">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          {isCategoriesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-square bg-muted animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {categories?.slice(0, 6).map(category => (
                <Link key={category.id} href={`/products?category=${category.slug}`} className="group block text-center">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-card border shadow-sm group-hover:border-primary/50 transition-colors mb-4 relative">
                    {category.image ? (
                      <img src={category.image} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-secondary/50 text-muted-foreground">
                        <Waves className="h-10 w-10 opacity-50" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{category.name}</h3>
                  <p className="text-xs text-muted-foreground">{category.productCount} Items</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Today's Catch */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="h-px w-8 bg-primary"></span>
                <span className="text-primary font-bold uppercase tracking-wider text-sm">Arrived Today</span>
              </div>
              <h2 className="text-4xl font-serif font-bold text-foreground">Today's Fresh Catch</h2>
            </div>
          </div>
          
          {isProductsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-[360px] bg-muted animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {featuredProducts?.todaysCatch.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quality Banner */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-cover bg-center opacity-20" style={{ backgroundImage: `url(${qualitySeafood})` }}></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-serif font-bold mb-6">From The Net To Your Kitchen In 24 Hours.</h2>
            <p className="text-lg text-primary-foreground/90 mb-8 leading-relaxed">
              We eliminate the middlemen. Our fish is caught daily, cleaned to your exact specification, ice-packed to maintain absolute freshness, and delivered straight to your door.
            </p>
            <ul className="space-y-4 mb-10">
              <li className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">✓</div>
                <span>Zero chemical preservatives or ammonia</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">✓</div>
                <span>Custom cuts: Steaks, fillets, or whole</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="h-6 w-6 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">✓</div>
                <span>Vacuum packed and chilled delivery</span>
              </li>
            </ul>
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100 font-bold px-8">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-4xl font-serif font-bold text-foreground">Customer Favorites</h2>
              <p className="text-muted-foreground mt-2">The most loved cuts by our community</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {featuredProducts?.bestSellers.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}

// Add Badge inline since it's simple
function Badge({ className, children, variant = "default" }: any) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>
      {children}
    </span>
  );
}
