import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';

/**
 * @fileOverview Shared Business Logic for Product Discovery.
 * Authorized as the single utility node for the Estel AI assistant.
 */
export const queryProductDatabase = ai.defineTool(
  {
    name: 'queryProductDatabase',
    description: "Search the Jefis catalog for specific items, prices, or locations.",
    inputSchema: z.object({
      brand: z.string().optional().describe('Filter by brand'),
      maxPrice: z.number().optional().describe('Maximum price'),
      location: z.string().optional().describe('Filter by city'),
    }),
    outputSchema: z.array(
        z.object({
            name: z.string(),
            price: z.number(),
            link: z.string(),
        })
    ),
  },
  async (filters) => {
    const results = products.filter(p => {
      let matches = true;
      if (filters.brand && !p.brand?.toLowerCase().includes(filters.brand.toLowerCase())) matches = false;
      if (filters.maxPrice && p.price > filters.maxPrice) matches = false;
      if (filters.location && !p.seller?.location.toLowerCase().includes(filters.location.toLowerCase())) matches = false;
      return matches;
    }).map(p => ({
        name: `${p.brand} ${p.model}`,
        price: p.price,
        link: `/phones/${p.id}`,
    }));
    return results.slice(0, 3);
  }
);
