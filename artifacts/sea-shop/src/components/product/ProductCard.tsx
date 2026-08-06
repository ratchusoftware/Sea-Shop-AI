import { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { Star } from "lucide-react";

export function ProductCard({ product }: { product: Product }) {
  const isDiscounted = product.offerPrice && product.offerPrice < product.price;

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="border border-border/50 bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
        <div className="aspect-[4/3] relative bg-muted overflow-hidden">
          {product.images && product.images[0] ? (
            <img 
              src={product.images[0]} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-secondary/50 font-serif text-lg">
              Sea-Shop
            </div>
          )}
          
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isTodaysCatch && (
              <Badge className="bg-primary text-primary-foreground border-none">Today's Catch</Badge>
            )}
            {isDiscounted && (
              <Badge className="bg-accent text-accent-foreground border-none">Offer</Badge>
            )}
          </div>
          
          {product.stockStatus === 'out_of_stock' && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
              <Badge variant="destructive" className="text-sm px-3 py-1 uppercase tracking-wider font-bold">Out of Stock</Badge>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-serif font-bold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            {product.rating ? (
              <div className="flex items-center gap-1 text-sm font-medium text-accent-foreground">
                <Star className="h-3 w-3 fill-accent text-accent" />
                {product.rating.toFixed(1)}
              </div>
            ) : null}
          </div>
          
          <p className="text-sm text-muted-foreground mb-3 italic">
            {product.scientificName || product.categoryName}
          </p>
          
          <div className="flex items-end justify-between mt-4">
            <div>
              {isDiscounted ? (
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground line-through">
                    {formatCurrency(product.price)} / {product.unit}
                  </span>
                  <span className="font-bold text-lg text-primary">
                    {formatCurrency(product.offerPrice!)} / {product.unit}
                  </span>
                </div>
              ) : (
                <span className="font-bold text-lg text-foreground">
                  {formatCurrency(product.price)} / {product.unit}
                </span>
              )}
            </div>
            
            <div className="text-xs font-medium px-2 py-1 bg-secondary rounded text-secondary-foreground">
              {product.availableCuts?.[0] || 'Whole'}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
