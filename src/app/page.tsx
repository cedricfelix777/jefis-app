import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ReelsRow } from "@/components/reels-row";
import { Compass, Sparkles, TrendingUp, MapPin, ArrowRight, Video } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CurrencyConverterWidget } from "@/components/currency-converter-widget";
import { countries } from "@/lib/filterConfig";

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
  
  const newsItems = [
    "Regional Expansion: Simu Ze2 is now active in Tanzania, Kenya, and Uganda! 🌍",
    "Flash Sale: 20% off all Apple accessories in Dar es Salaam stores! ✨",
    "Business Stream: Watch live product reels from verified sellers now. 🎬",
  ];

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

      <div className="py-8 border-y border-dashed">
        <div className="flex items-center justify-between mb-6 px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3">
                <Video className="text-primary h-6 w-6" />
                Business Spotlight
            </h2>
            <Button variant="link" asChild className="font-black uppercase tracking-widest text-xs text-primary">
                <Link href="/reels">Watch All Reels <ArrowRight className="ml-1 h-3 w-3"/></Link>
            </Button>
        </div>
        <ReelsRow type="business" />
      </div>

      <div className="space-y-16">
        {categoriesOrder.map((cat) => (
            <CategorySection key={cat.slug} category={cat} />
        ))}
      </div>
    </div>
  );
}

function CategorySection({ category }: { category: { name: string, slug: string } }) {
    if (category.slug === 'Events') return null;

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
                    <Link href={`/?query=${category.slug.toLowerCase()}`}>View All <ArrowRight className="ml-1 h-3 w-3"/></Link>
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
