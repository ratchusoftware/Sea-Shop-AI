import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useGetProduct, useListProductReviews, getGetProductQueryKey, getListProductReviewsQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/contexts/cart-context";
import { Minus, Plus, ShoppingBag, Star, ShieldCheck, Truck, Snowflake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

export default function ProductDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  
  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) }
  });
  
  const { data: reviewsList } = useListProductReviews(id, {
    query: { enabled: !!id, queryKey: getListProductReviewsQueryKey(id) }
  });

  const { addItem } = useCart();
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedCut, setSelectedCut] = useState<string>("");
  const [selectedWeight, setSelectedWeight] = useState<string>("");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  // Initialize defaults once product is loaded
  if (product && !selectedCut && product.availableCuts?.[0]) {
    setSelectedCut(product.availableCuts[0]);
  }
  if (product && !selectedWeight && product.availableWeights?.[0]) {
    setSelectedWeight(product.availableWeights[0]);
  }

  const handleAddToCart = async () => {
    if (!product) return;
    await addItem({
      productId: product.id,
      quantity,
      cut: selectedCut || "Whole",
      weight: selectedWeight || "500g",
      addons: selectedAddons
    });
  };

  const toggleAddon = (addon: string) => {
    setSelectedAddons(prev => 
      prev.includes(addon) ? prev.filter(a => a !== addon) : [...prev, addon]
    );
  };

  if (isLoading) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-12 animate-pulse">
          <div className="flex flex-col md:flex-row gap-12">
            <div className="w-full md:w-1/2 h-[500px] bg-muted rounded-2xl"></div>
            <div className="w-full md:w-1/2 space-y-6">
              <div className="h-10 bg-muted rounded w-3/4"></div>
              <div className="h-6 bg-muted rounded w-1/4"></div>
              <div className="h-24 bg-muted rounded w-full"></div>
            </div>
          </div>
        </div>
      </CustomerLayout>
    );
  }

  if (!product) return <CustomerLayout><div className="text-center py-20">Product not found</div></CustomerLayout>;

  const images = product.images?.length ? product.images : [""];
  const isDiscounted = product.offerPrice && product.offerPrice < product.price;
  const currentPrice = product.offerPrice || product.price;

  return (
    <CustomerLayout>
      <div className="bg-muted/20 border-b">
        <div className="container mx-auto px-4 py-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/products" className="hover:text-primary">Products</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground font-medium">{product.name}</span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Images */}
          <div className="w-full lg:w-1/2 space-y-4">
            <div className="aspect-[4/3] relative rounded-2xl overflow-hidden bg-muted border">
              {images[selectedImage] ? (
                <img src={images[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-serif text-2xl text-muted-foreground">
                  Sea-Shop
                </div>
              )}
              {product.isTodaysCatch && (
                <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground border-none text-sm px-3 py-1">
                  Today's Catch
                </Badge>
              )}
            </div>
            
            {images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setSelectedImage(idx)}
                    className={cn(
                      "w-24 h-24 shrink-0 rounded-xl overflow-hidden border-2 transition-all",
                      selectedImage === idx ? "border-primary" : "border-transparent hover:border-primary/50"
                    )}
                  >
                    {img && <img src={img} className="w-full h-full object-cover" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="w-full lg:w-1/2 flex flex-col">
            <div className="mb-6">
              <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground mb-2">{product.name}</h1>
              {product.scientificName && (
                <p className="text-lg text-muted-foreground italic mb-4">{product.scientificName} • {product.origin || 'Coastal Waters'}</p>
              )}
              
              <div className="flex items-center gap-4 mb-6">
                {product.rating && (
                  <div className="flex items-center gap-1 bg-accent/20 px-3 py-1 rounded-full text-accent-foreground font-medium text-sm">
                    <Star className="h-4 w-4 fill-accent text-accent" />
                    {product.rating.toFixed(1)} <span className="text-muted-foreground ml-1">({product.reviewCount} reviews)</span>
                  </div>
                )}
                {product.stockStatus === 'in_stock' ? (
                  <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">In Stock</Badge>
                ) : (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>

              <div className="flex items-end gap-4">
                {isDiscounted ? (
                  <>
                    <span className="text-3xl font-bold text-primary">{formatCurrency(currentPrice)}</span>
                    <span className="text-xl text-muted-foreground line-through mb-1">{formatCurrency(product.price)}</span>
                    <span className="text-sm font-bold text-accent-foreground bg-accent/20 px-2 py-1 rounded mb-1">
                      {Math.round(((product.price - product.offerPrice!) / product.price) * 100)}% OFF
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-foreground">{formatCurrency(product.price)}</span>
                )}
                <span className="text-muted-foreground mb-1">/ {product.unit}</span>
              </div>
            </div>

            <div className="h-px bg-border my-6"></div>

            {/* Options */}
            <div className="space-y-8 flex-1">
              {product.availableCuts && product.availableCuts.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-foreground mb-3">Select Cut</h3>
                  <div className="flex flex-wrap gap-3">
                    {product.availableCuts.map(cut => (
                      <button
                        key={cut}
                        onClick={() => setSelectedCut(cut)}
                        className={cn(
                          "px-4 py-2 rounded-lg border text-sm font-medium transition-all",
                          selectedCut === cut 
                            ? "bg-primary text-primary-foreground border-primary shadow-md" 
                            : "bg-card text-foreground hover:border-primary/50"
                        )}
                      >
                        {cut}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.availableWeights && product.availableWeights.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-foreground mb-3">Select Weight</h3>
                  <div className="flex flex-wrap gap-3">
                    {product.availableWeights.map(weight => (
                      <button
                        key={weight}
                        onClick={() => setSelectedWeight(weight)}
                        className={cn(
                          "px-4 py-2 rounded-lg border text-sm font-medium transition-all",
                          selectedWeight === weight 
                            ? "bg-primary text-primary-foreground border-primary shadow-md" 
                            : "bg-card text-foreground hover:border-primary/50"
                        )}
                      >
                        {weight}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground mb-3">Add-ons</h3>
                <div className="space-y-3">
                  {[
                    { id: 'marination', label: 'Chef Special Marination', desc: '+₹50 (Ready to fry)' },
                    { id: 'vacuum', label: 'Vacuum Packing', desc: '+₹30 (Keeps fresh longer)' }
                  ].map(addon => (
                    <div key={addon.id} className="flex items-start space-x-3 p-3 rounded-lg border bg-card/50">
                      <Checkbox 
                        id={`addon-${addon.id}`} 
                        checked={selectedAddons.includes(addon.id)}
                        onCheckedChange={() => toggleAddon(addon.id)}
                        className="mt-1"
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label htmlFor={`addon-${addon.id}`} className="text-sm font-medium leading-none cursor-pointer">
                          {addon.label}
                        </label>
                        <p className="text-xs text-muted-foreground">{addon.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="h-px bg-border my-8"></div>

            {/* Action */}
            <div className="flex flex-col sm:flex-row gap-4 mt-auto">
              <div className="flex items-center border rounded-lg bg-card h-14 w-full sm:w-32">
                <button 
                  className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="flex-1 flex items-center justify-center font-bold text-lg">
                  {quantity}
                </div>
                <button 
                  className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              
              <Button 
                size="lg" 
                className="flex-1 h-14 text-lg font-bold shadow-lg"
                disabled={product.stockStatus === 'out_of_stock'}
                onClick={handleAddToCart}
              >
                <ShoppingBag className="mr-2 h-5 w-5" />
                Add to Cart • {formatCurrency(currentPrice * quantity)}
              </Button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 text-center">
              <div className="flex flex-col items-center gap-2 p-4 bg-muted/50 rounded-xl">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <span className="text-xs font-medium">100% Fresh<br/>Guarantee</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-4 bg-muted/50 rounded-xl">
                <Snowflake className="h-6 w-6 text-primary" />
                <span className="text-xs font-medium">Ice Packed<br/>Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-4 bg-muted/50 rounded-xl">
                <Truck className="h-6 w-6 text-primary" />
                <span className="text-xs font-medium">Express<br/>Shipping</span>
              </div>
            </div>

          </div>
        </div>

        {/* Description & Reviews */}
        <div className="mt-24 border-t pt-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-serif font-bold mb-6">About this catch</h2>
            <div className="prose prose-blue max-w-none text-muted-foreground">
              {product.description ? (
                <p className="leading-relaxed">{product.description}</p>
              ) : (
                <p>Premium quality {product.name}, responsibly sourced from deep coastal waters. Delivered fresh, never frozen, and cut precisely to your order.</p>
              )}
            </div>

            <h2 className="text-2xl font-serif font-bold mt-16 mb-8">Customer Reviews</h2>
            {reviewsList && reviewsList.length > 0 ? (
              <div className="space-y-6">
                {reviewsList.map(review => (
                  <div key={review.id} className="border-b pb-6">
                    <div className="flex items-center gap-4 mb-2">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{review.userName}</p>
                        <div className="flex text-accent">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={cn("h-3 w-3", i < review.rating ? "fill-accent" : "fill-muted text-muted")} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {review.comment && <p className="text-muted-foreground mt-3">{review.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-muted/20 rounded-xl">
                <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
