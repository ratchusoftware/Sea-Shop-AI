import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { ProductCard } from "@/components/product/ProductCard";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ListProductsSortBy } from "@workspace/api-client-react";

export default function ProductsPage() {
  const [searchParams] = useState(new URLSearchParams(window.location.search));
  
  const [categoryId, setCategoryId] = useState<number | undefined>(
    searchParams.get("category") ? Number(searchParams.get("category")) : undefined
  );
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState<ListProductsSortBy>(
    (searchParams.get("sortBy") as ListProductsSortBy) || "popularity"
  );
  
  const { data: productList, isLoading } = useListProducts({
    categoryId,
    search: search || undefined,
    sortBy,
    limit: 24,
  });

  const { data: categories } = useListCategories();

  return (
    <CustomerLayout>
      <div className="bg-muted/30 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Fresh Catch</h1>
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Search for fish, cuts..." 
                className="pl-10 bg-white"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {productList?.total || 0} Results
              </span>
              <Select value={sortBy || "popularity"} onValueChange={(val) => setSortBy(val as ListProductsSortBy)}>
                <SelectTrigger className="w-[180px] bg-white">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">Popularity</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="name_asc">Name: A to Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 shrink-0 space-y-8">
          <div>
            <h3 className="font-serif font-bold text-lg mb-4 flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5" /> Filters
            </h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3">Categories</h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="cat-all" 
                      checked={categoryId === undefined} 
                      onCheckedChange={() => setCategoryId(undefined)} 
                    />
                    <label htmlFor="cat-all" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      All Seafood
                    </label>
                  </div>
                  {categories?.map(cat => (
                    <div key={cat.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`cat-${cat.id}`} 
                        checked={categoryId === cat.id} 
                        onCheckedChange={() => setCategoryId(cat.id)} 
                      />
                      <label htmlFor={`cat-${cat.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {cat.name} <span className="text-muted-foreground ml-1">({cat.productCount})</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Cuts Available</h4>
                <div className="space-y-2">
                  {['Whole', 'Curry Cut', 'Boneless', 'Fillet', 'Steak'].map(cut => (
                    <div key={cut} className="flex items-center space-x-2">
                      <Checkbox id={`cut-${cut}`} />
                      <label htmlFor={`cut-${cut}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {cut}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <main className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-[400px] bg-muted animate-pulse rounded-xl"></div>
              ))}
            </div>
          ) : productList?.items.length === 0 ? (
            <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
              <h3 className="text-xl font-serif font-bold mb-2">No products found</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or search term.</p>
              <Button onClick={() => { setSearch(""); setCategoryId(undefined); }}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {productList?.items.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </CustomerLayout>
  );
}
