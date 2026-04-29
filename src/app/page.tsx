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
 * Highly responsive grid and interactive feeds with horizontal category support.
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
    
    let categoryMatches = false;
    if (!mainCategoryQuery) {
      categoryMatches = true; 
    } else if (mainCategoryQuery === 'pc') {
      categoryMatches = product.category.toLowerCase() === 'pc' || product.category.toLowerCase() === 'laptop';
    } else if (mainCategoryQuery === 'gadget') {
      categoryMatches = product.category.toLowerCase() === 'gadget' || product.category.toLowerCase() === 'accessory';
    } else if (mainCategoryQuery === 'construction') {
      categoryMatches = product.category.toLowerCase() === 'construction' || product.category.toLowerCase() === 'hardware';
    } else if (mainCategoryQuery === 'decoratives') {
      categoryMatches = product.category.toLowerCase() === 'decoratives' || product.category.toLowerCase() === 'furniture';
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

    // If a specific sub-category is clicked, we prioritize the strict match
    if (subCategoryQuery) {
        return categoryMatches && subCategoryMatches;
    }
    
    if (mainCategoryQuery) {
        return categoryMatches || textSearchMatches;
    }

    return true;
  }) : [];

  const recommendedProducts = products
    .filter(p => p.likes > 30)
    .sort(() => 0.5 - Math.random())
    .slice(0, 4);

  const firstProducts = filteredProducts.slice(0, 8);
  const remainingProducts = filteredProducts.slice(8);
  const showReels = searchQuery === "" && filteredProducts.length > 4;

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
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
              <TrendingUp className="text-primary h-6 w-6" />
              Popular Events
            </h2>
          </div>
          {searchQuery === "events" ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <ScrollArea className="w-full">
              <div className="flex space-x-4 pb-4">
                {events.map((event) => (
                  <div key={event.id} className="w-72 sm:w-80 flex-shrink-0">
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
        <div className="space-y-8">
          {searchQuery === "" && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
              <div>
                <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                  <Sparkles className="text-primary h-6 w-6" />
                  Latest Discoveries
                </h2>
                <p className="text-sm text-muted-foreground">Updated in real-time across Tanzania.</p>
              </div>
              <Badge variant="secondary" className="rounded-full px-4 py-1 text-xs w-fit">Live Marketplace</Badge>
            </div>
          )}
          
          {filteredProducts.length > 0 ? (
            <div className="space-y-16">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
                {firstProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {showReels && (
                <div className="py-4 border-y border-dashed">
                  <ReelsRow type="business" />
                </div>
              )}

              {searchQuery === "" && (
                <div className="bg-primary/5 -mx-4 px-4 py-12 rounded-[2.5rem] border-2 border-dashed border-primary/10">
                  <div className="max-w-7xl mx-auto">
                    <div className="mb-8 px-2">
                      <h3 className="text-2xl font-bold flex items-center gap-3">
                        <Compass className="h-7 w-7 text-primary" />
                        Hand-Picked for You
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">Based on community trends and your interests.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                      {recommendedProducts.map(product => (
                        <ProductCard key={`rec-${product.id}`} product={product} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {remainingProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
                  {remainingProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-32 bg-muted/20 rounded-[2rem] border-2 border-dashed">
              <Compass className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
              <h2 className="text-2xl font-bold tracking-tight">No results found</h2>
              <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
                We couldn't find matches for "{searchQuery}". Try a broader term or different category.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
