
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ReelsRow } from "@/components/reels-row";
import { Compass, Sparkles, TrendingUp, MapPin, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TickerTape } from "@/components/ticker-tape";
import { countries } from "@/lib/location-data";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * @fileOverview The Home page of Simu Ze2.
 * Highly responsive grid and interactive feeds with horizontal category and worldwide location support.
 * Re-structured with 15 category sections.
 */

const categoriesOrder = [
  { name: "Phones", slug: "Phone" },
  { name: "Cars & Motors", slug: "Cars and Motors" },
  { name: "PCs", slug: "PC" },
  { name: "Gadgets", slug: "Gadget" },
  { name: "Clothes/Fittings", slug: "Clothes" },
  { name: "Shoes", slug: "Shoes" },
  { name: "Home Appliances", slug: "Appliance" },
  { name: "Furniture", slug: "Furniture" },
  { name: "Hardware", slug: "Hardware" },
  { name: "Services", slug: "Services" },
  { name: "Construction", slug: "Construction" },
  { name: "Decoratives", slug: "Decoratives" },
  { name: "Stays & Eats", slug: "Stays & Eats" },
  { name: "Consulting", slug: "Consulting" },
  { name: "Events", slug: "Events" }
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; subCategory?: string; country?: string; region?: string }>;
}) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.query || "";
  const subCategoryQuery = resolvedParams.subCategory || "";
  const countryCode = resolvedParams.country || "";
  const regionQuery = resolvedParams.region || "";

  // If there's an active search query, show a standard filtered grid
  const isSearchActive = !!searchQuery || !!subCategoryQuery || (!!countryCode && countryCode !== 'global');

  const newsItems = [
    "Flash Sale: 20% off all Apple accessories in Dar es Salaam stores! ✨",
    "Upcoming Event: Nyama Choma Festival tickets now available on Simu Ze2. 🎫",
    "Top Seller: Gadget World just hit 1,000 verified sales! 🏆",
    "New Feature: You can now join Professional Communities for B2B networking. 💼",
    "Trending: Demand for Solar Appliances is rising in Arusha region. ☀️",
  ];

  const currentCountryName = countries.find(c => c.code === (countryCode || 'global'))?.name || 'Global';

  if (isSearchActive) {
    const filteredProducts = products.filter((product) => {
        const mainCategoryQuery = searchQuery.toLowerCase();
        let textMatch = true;
        if (mainCategoryQuery) {
            textMatch = 
              product.brand.toLowerCase().includes(mainCategoryQuery) ||
              product.model.toLowerCase().includes(mainCategoryQuery) ||
              product.category.toLowerCase().includes(mainCategoryQuery) ||
              (product.subCategory && product.subCategory.toLowerCase().includes(mainCategoryQuery));
        }
        let categoryMatch = true;
        if (subCategoryQuery) {
            categoryMatch = product.subCategory?.toLowerCase() === subCategoryQuery.toLowerCase();
        }
        let locationMatch = true;
        if (countryCode && countryCode !== 'global') {
            const selectedCountry = countries.find(c => c.code === countryCode);
            const countryName = selectedCountry?.name.toLowerCase() || "";
            const sellerLoc = product.seller.location.toLowerCase();
            const countryMatches = sellerLoc.includes(countryName);
            let regionMatches = true;
            if (regionQuery) {
                const regionName = selectedCountry?.regions.find(r => r.query === regionQuery)?.name.toLowerCase() || "";
                regionMatches = sellerLoc.includes(regionName);
            }
            locationMatch = countryMatches && regionMatches;
        }
        return (textMatch || categoryMatch) && locationMatch;
    });

    return (
        <div className="container py-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
                <div>
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                    <Sparkles className="text-primary h-6 w-6" />
                    Search Results
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground font-medium">
                       Found in: <span className="text-primary font-bold">{currentCountryName}{regionQuery ? `, ${regionQuery.replace(/-/g, ' ')}` : ''}</span>
                    </p>
                  </div>
                </div>
            </div>
            
            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
                    {filteredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-32 bg-muted/20 rounded-[2rem] border-2 border-dashed">
                    <Compass className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                    <h2 className="text-2xl font-bold tracking-tight">No results found</h2>
                    <p className="text-muted-foreground mt-2 max-w-xs mx-auto">Try different keywords or locations.</p>
                </div>
            )}
        </div>
    );
  }

  return (
    <div className="container py-8 space-y-12">
      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
              <TrendingUp className="text-primary h-6 w-6" />
              Community Spotlight
            </h2>
          </div>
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
      </div>

      <div className="space-y-16">
        {categoriesOrder.map((cat) => (
            <CategorySection key={cat.slug} category={cat} />
        ))}
      </div>

      <div className="py-12 border-y border-dashed">
        <ReelsRow type="business" />
      </div>
    </div>
  );
}

function CategorySection({ category }: { category: { name: string, slug: string } }) {
    // For Events, we treat them specially since they come from a different data set
    if (category.slug === 'Events') {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter">
                        <StarIcon className="h-6 w-6 text-amber-500 fill-amber-500" />
                        Latest {category.name}
                    </h2>
                    <Button variant="link" className="text-primary font-black uppercase tracking-tighter" asChild>
                        <Link href="/?query=events">View All <ArrowRight className="ml-1 h-3 w-3"/></Link>
                    </Button>
                </div>
                <ScrollArea className="w-full">
                    <div className="flex space-x-6 pb-6 px-2">
                        {events.map((event) => (
                            <div key={event.id} className="w-72 flex-shrink-0">
                                <EventCard event={event} />
                            </div>
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            </div>
        );
    }

    const filtered = products.filter(p => p.category === category.slug).slice(0, 6);

    if (filtered.length === 0) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter">
                    <Sparkles className="h-6 w-6 text-primary" />
                    Latest {category.name}
                </h2>
                <Button variant="link" className="text-primary font-black uppercase tracking-tighter" asChild>
                    <Link href={`/?query=${category.slug.toLowerCase()}`}>View All {category.name} <ArrowRight className="ml-1 h-3 w-3"/></Link>
                </Button>
            </div>
            <ScrollArea className="w-full">
                <div className="flex space-x-6 pb-6 px-2">
                    {filtered.map((product) => (
                        <div key={product.id} className="w-64 sm:w-72 flex-shrink-0">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    );
}

function StarIcon(props: any) {
    return (
        <svg
          {...props}
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
    )
}
