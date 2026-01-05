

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
    const mainCategoryQuery = searchQuery.toLowerCase();
    
    // Primary category filter
    let categoryMatches = false;
    if (!mainCategoryQuery) {
      categoryMatches = true; // Show all if no main category is selected
    } else if (mainCategoryQuery === 'pc') {
      categoryMatches = product.category.toLowerCase() === 'pc' || product.category.toLowerCase() === 'laptop';
    } else if (mainCategoryQuery === 'gadget') {
      categoryMatches = product.category.toLowerCase() === 'gadget' || product.category.toLowerCase() === 'accessory';
    } else {
      categoryMatches = product.category.toLowerCase().includes(mainCategoryQuery);
    }
    
    // Sub-category filter (only applies if a sub-category is selected)
    const subCategoryMatches = !subCategoryQuery || (product.subCategory?.toLowerCase() === subCategoryQuery.toLowerCase());
    
    // Search term filter for general text search
    const textSearchMatches = 
      !mainCategoryQuery || // if no search query, everything text-matches
      product.brand.toLowerCase().includes(mainCategoryQuery) ||
      product.model.toLowerCase().includes(mainCategoryQuery) ||
      product.seller.location.toLowerCase().includes(mainCategoryQuery) ||
      product.category.toLowerCase().includes(mainCategoryQuery) ||
      (product.subCategory && product.subCategory.toLowerCase().includes(mainCategoryQuery));

    // If a subCategory is selected, we must match BOTH the main category and the subcategory
    if (subCategoryQuery) {
        if (mainCategoryQuery === 'services' || mainCategoryQuery === 'phone' || mainCategoryQuery === 'pc' || mainCategoryQuery === 'gadget' || mainCategoryQuery === 'clothes') {
             return categoryMatches && subCategoryMatches;
        }
    }
    
    // If no subcategory, just filter by main category or search term
    if (mainCategoryQuery) {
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

    
