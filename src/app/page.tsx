import { PhoneCard } from "@/components/phone-card";
import { phones } from "@/lib/data";

export default function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const searchQuery = searchParams?.query || "";
  const filteredPhones = phones.filter((phone) => {
    const searchTerm = searchQuery.toLowerCase();
    return (
      phone.brand.toLowerCase().includes(searchTerm) ||
      phone.model.toLowerCase().includes(searchTerm) ||
      phone.seller.location.toLowerCase().includes(searchTerm)
    );
  });

  return (
    <div className="container py-8">
      {filteredPhones.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-20">
          {filteredPhones.map((phone) => (
            <PhoneCard key={phone.id} phone={phone} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">No results found</h2>
          <p className="text-muted-foreground mt-2">
            Try adjusting your search to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
}
