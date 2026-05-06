
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ReelsRow } from "@/components/reels-row";
import { Compass, Sparkles, TrendingUp, MapPin, ArrowRight } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CurrencyConverterWidget } from "@/components/currency-converter-widget";
import { countries } from "@/lib/filterConfig";

/**
 * @fileOverview The Home page of Simu Ze2.
 * Highly responsive grid and interactive feeds with multi-country location and currency support.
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
  searchParams: Promise<{ query?: string; subCategory?: string; country?: string; city?: string }>;
}) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.query || "";
  const subCategoryQuery = resolvedParams.subCategory || "";
  const countryCode = resolvedParams.country || "";
  const cityQuery = resolvedParams.city || "";

  const isSearchActive = !!searchQuery || !!subCategoryQuery || !!countryCode || !!cityQuery;

  const newsItems = [
    "Regional Expansion: Simu Ze2 is now active in Tanzania, Kenya, and Uganda! 🌍",
    "Flash Sale: 20% off all Apple accessories in Dar es Salaam stores! ✨",
    "Upcoming Event: Nyama Choma Festival tickets now available on Simu Ze2. 🎫",
    "New Feature: You can now pay and list in multiple regional currencies. 💳",
  ];

  if (isSearchActive) {
    const filteredProducts = products.filter((product) => {
        let matches = true;
        
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            if (!(product.brand.toLowerCase().includes(q) || product.model.toLowerCase().includes(q) || product.category.toLowerCase().includes(q))) {
                matches = false;
            }
        }
        
        if (subCategoryQuery && product.subCategory?.toLowerCase() !== subCategoryQuery.toLowerCase()) {
            matches = false;
        }

        if (countryCode) {
            const country = countries.find(c => c.code === countryCode);
            if (product.seller.country !== country?.name) {
                matches = false;
            }
        }

        if (cityQuery) {
            if (!product.seller.location.toLowerCase().includes(cityQuery.replace(/-/g, ' '))) {
                matches = false;
            }
        }

        return matches;
    });

    return (
        <div className="container py-8 space-y-8">
            <div className="grid lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-8">
                    <div className="flex flex-col gap-2 px-2">
                        <h2 className="text-3xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter">
                            <Sparkles className="text-primary h-8 w-8" />
                            Discover Results
                        </h2>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary" />
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                                Filtered by: <span className="text-primary">{countryCode || 'All Regions'}{cityQuery ? ` / ${cityQuery}` : ''}</span>
                            </p>
                        </div>
                    </div>
                    
                    {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-32 bg-muted/20 rounded-[3rem] border-2 border-dashed">
                            <Compass className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                            <h2 className="text-2xl font-bold tracking-tight">No results found</h2>
                            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">Try broadening your location or search terms.</p>
                        </div>
                    )}
                </div>
                <div className="lg:col-span-1 space-y-6">
                    <CurrencyConverterWidget />
                </div>
            </div>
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
            <div className="flex space-x-4 pb-4 px-2">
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
    if (category.slug === 'Events') {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter">
                        <span className="text-amber-500">★</span>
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
