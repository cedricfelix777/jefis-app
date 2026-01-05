import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";

export default function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    subCategory?: string;
  };
}) {
  const searchQuery = searchParams?.query || "";
  const subCategoryQuery = searchParams?.subCategory || "";
  
  const filteredProducts = products.filter((product) => {
    const searchTerm = searchQuery.toLowerCase();
    
    // Primary category filter
    let categoryMatches = false;
    if (!searchTerm) {
      categoryMatches = true; // Show all if no main category is selected
    } else if (searchTerm === 'pc') {
      categoryMatches = product.category.toLowerCase() === 'pc' || product.category.toLowerCase() === 'laptop';
    } else if (searchTerm === 'gadget') {
      categoryMatches = product.category.toLowerCase() === 'gadget' || product.category.toLowerCase() === 'accessory';
    } else {
      categoryMatches = product.category.toLowerCase().includes(searchTerm);
    }
    
    // Sub-category filter (only applies if a sub-category is selected)
    const subCategoryMatches = !subCategoryQuery || (product.subCategory?.toLowerCase() === subCategoryQuery.toLowerCase());
    
    // Search term filter
    const textSearchMatches = 
      !searchQuery || // if no search query, everything text-matches
      product.brand.toLowerCase().includes(searchTerm) ||
      product.model.toLowerCase().includes(searchTerm) ||
      product.seller.location.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      (product.subCategory && product.subCategory.toLowerCase().includes(searchTerm));

    // If a subCategory is selected, we must match BOTH the main category ('services') and the subcategory
    if (subCategoryQuery) {
        return searchTerm === 'services' && subCategoryMatches;
    }
    
    // If no subcategory, just filter by main category or search term
    if (searchTerm) {
        return categoryMatches || textSearchMatches;
    }

    return true; // Show all products if no filters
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
