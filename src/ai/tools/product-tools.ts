import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';

/**
 * @fileOverview High-Fidelity Marketplace Query Node.
 * Expanded to search across 16+ industrial and lifestyle categories.
 */
export const queryProductDatabase = ai.defineTool(
  {
    name: 'queryProductDatabase',
    description: "Search the Jefis Ecosystem catalog for listings including Vehicles, Heavy Machinery, Building Materials, Services, and Electronics.",
    inputSchema: z.object({
      category: z.string().optional().describe('Filter by category (e.g., Car, Construction, Service, Phone)'),
      brand: z.string().optional().describe('Filter by manufacturer or brand name'),
      maxPrice: z.number().optional().describe('Maximum budget in TZS'),
      location: z.string().optional().describe('Filter by city or region coordinates'),
    }),
    outputSchema: z.array(
        z.object({
            id: z.string(),
            title: z.string(),
            category: z.string(),
            price: z.number(),
            currency: z.string(),
            unit: z.string().optional(),
            location: z.string(),
            link: z.string(),
        })
    ),
  },
  async (filters) => {
    const results = products.filter(p => {
      let matches = true;
      if (filters.category && !p.categorySlug?.toLowerCase().includes(filters.category.toLowerCase()) && !p.category?.toLowerCase().includes(filters.category.toLowerCase())) matches = false;
      if (filters.brand && !p.brand?.toLowerCase().includes(filters.brand.toLowerCase())) matches = false;
      if (filters.maxPrice && p.price > filters.maxPrice) matches = false;
      if (filters.location && !p.location?.city.toLowerCase().includes(filters.location.toLowerCase())) matches = false;
      return matches;
    }).map(p => ({
        id: p.id,
        title: p.title,
        category: p.category,
        price: p.price,
        currency: p.currency || 'TZS',
        unit: p.unit,
        location: `${p.location?.city}, ${p.location?.area}`,
        link: `/phones/${p.id}`, // Detail routing remains consistent
    }));
    return results.slice(0, 3);
  }
);
