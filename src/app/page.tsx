
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ReelsRow } from "@/components/reels-row";
import { Compass, Sparkles, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TickerTape } from "@/components/ticker-tape";

/**
 * @fileOverview The Home page of Simu Ze2.
 * Next.js 15: searchParams is now a Promise and must be awaited.
 */

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; subCategory?: string }>;
}) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.query || "";
  const subCategoryQuery = resolvedParams.subCategory || "";

  const showEvents = searchQuery === "" || searchQuery === "events";
  const showProducts = searchQuery !== "events";
  
  const filteredProducts = showProducts ? products.filter((product) => {
    const mainCategoryQuery = searchQuery.toLowerCase();
    
    // Primary category filter
    let categoryMatches = false;
    if (!mainCategoryQuery) {
      categoryMatches = true; 
    } else if (mainCategoryQuery === 'pc') {
      categoryMatches = product.category.toLowerCase() === 'pc' || product.category.toLowerCase() === 'laptop';
    } else if (mainCategoryQuery === 'gadget') {
      categoryMatches = product.category.toLowerCase() === 'gadget' || product.category.toLowerCase() === 'accessory';
    } else {
      categoryMatches = product.category.toLowerCase().includes(mainCategoryQuery);
    }
    
    const subCategoryMatches = !subCategoryQuery || (product.subCategory?.toLowerCase() === subCategoryQuery.toLowerCase());
    
    const textSearchMatches = 
      !mainCategoryQuery || 
      product.brand.toLowerCase().includes(mainCategoryQuery) ||
      product.model.toLowerCase().includes(mainCategoryQuery) ||
      product.seller.location.toLowerCase().includes(mainCategoryQuery) ||
      product.category.toLowerCase().includes(mainCategoryQuery) ||
      (product.subCategory && product.subCategory.toLowerCase().includes(mainCategoryQuery));

    if (subCategoryQuery) {
        if (['services', 'phone', 'pc', 'gadget', 'clothes'].includes(mainCategoryQuery)) {
             return categoryMatches && subCategoryMatches;
        }
    }
    
    if (mainCategoryQuery) {
        return categoryMatches || textSearchMatches;
    }

    return true;
  }) : [];

  // Logic for Suggested/Recommended Products
  const recommendedProducts = products
    .filter(p => p.likes > 30) // Suggest highly liked items
    .sort(() => 0.5 - Math.random())
    .slice(0, 4);

  const firstProducts = filteredProducts.slice(0, 6);
  const remainingProducts = filteredProducts.slice(6);
  const showReels = searchQuery === "" && filteredProducts.length > 6;

  const newsItems = [
    "Flash Sale: 20% off all Apple accessories in Dar es Salaam stores! ✨",
    "Upcoming Event: Nyama Choma Festival tickets now available on Simu Ze2. 🎫",
    "Top Seller: Gadget World just hit 1,000 verified sales! 🏆",
    "New Feature: You can now join Professional Communities for B2B networking. 💼",
    "Trending: Demand for Solar Appliances is rising in Arusha region. ☀️",
  ];

  return (
    <div className="container py-8 space-y-12">
      {searchQuery === "" && (
        <div className="-mx-4 -mt-8 mb-8">
          <TickerTape items={newsItems} variant="primary" />
        </div>
      )}

      {showEvents && (
        <div>
          <h2 className="text-2xl font-headline font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="text-primary h-6 w-6" />
            Popular Events
          </h2>
          {searchQuery === "events" ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <ScrollArea>
              <div className="flex space-x-4 pb-4">
                {events.map((event) => (
                  <div key={event.id} className="w-80 flex-shrink-0">
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}
        </div>
      )}

      {showProducts && (
        <div>
          {searchQuery === "" && (
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                <Sparkles className="text-primary h-6 w-6" />
                Latest Products
              </h2>
              <Badge variant="outline" className="rounded-full px-4 py-1 text-xs">Updated Just Now</Badge>
            </div>
          )}
          
          {filteredProducts.length > 0 ? (
            <div className="space-y-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {firstProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {showReels && <ReelsRow type="business" />}

              {/* Suggestions Row */}
              {searchQuery === "" && (
                <div className="bg-muted/30 -mx-4 px-4 py-12 rounded-3xl border border-dashed border-muted-foreground/20">
                  <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2">
                          <Compass className="h-5 w-5 text-primary" />
                          Recommended for You
                        </h3>
                        <p className="text-sm text-muted-foreground">Fresh finds from sellers you might like.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {recommendedProducts.map(product => (
                        <ProductCard key={`rec-${product.id}`} product={product} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {remainingProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {remainingProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold">No results found</h2>
              <p className="text-muted-foreground mt-2">
                Try adjusting your search or category to find what you're looking for.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
