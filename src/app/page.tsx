import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";

export default function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const searchQuery = searchParams?.query || "";
  const filteredProducts = products.filter((product) => {
    const searchTerm = searchQuery.toLowerCase();
    
    if (!searchTerm) return true;

    // Normalize category for filtering
    let categoryMatches = false;
    if (searchTerm === 'pc') {
      categoryMatches = product.category.toLowerCase() === 'pc' || product.category.toLowerCase() === 'laptop';
    } else if (searchTerm === 'gadget') {
      categoryMatches = product.category.toLowerCase() === 'gadget' || product.category.toLowerCase() === 'accessory';
    } else {
      categoryMatches = product.category.toLowerCase().includes(searchTerm);
    }

    return (
      product.brand.toLowerCase().includes(searchTerm) ||
      product.model.toLowerCase().includes(searchTerm) ||
      product.seller.location.toLowerCase().includes(searchTerm) ||
      categoryMatches
    );
  });

  return (
    <div className="container py-8">
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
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
  );
}
