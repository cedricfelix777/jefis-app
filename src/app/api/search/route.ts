import { NextRequest, NextResponse } from 'next/server';
import { ai, embeddingModel } from '@/ai/genkit';
import * as admin from 'firebase-admin';
import { geohashQueryBounds, distanceBetween } from 'geofire-common';

/**
 * @fileOverview Production Marketplace Search Configuration.
 * Supports Geo-Spatial Radius, Faceted Filtering, and Semantic Ranking.
 */

function getDb() {
  if (!admin.apps.length) admin.initializeApp();
  return admin.firestore();
}

export async function POST(request: NextRequest) {
  try {
    const { 
      query: searchString, 
      center, 
      radiusKm = 5, 
      facets = {}, 
      sort = 'newest' 
    } = await request.json();

    const db = getDb();
    const listingsRef = db.collection('listings');

    // 1. Generate semantic pulse for the query
    const queryVector = await ai.embed({
      embedder: embeddingModel,
      content: searchString,
    });

    let q: any = listingsRef;

    // 2. Faceted Attribute Filtering
    if (facets.category) q = q.where('category', '==', facets.category);
    if (facets.condition) q = q.where('condition', '==', facets.condition);
    if (facets.minPrice) q = q.where('price', '>=', facets.minPrice);
    if (facets.maxPrice) q = q.where('price', '<=', facets.maxPrice);
    if (facets.is_negotiable !== undefined) q = q.where('is_negotiable', '==', facets.is_negotiable);

    // 3. Execute Vector Search with Contextual Constraints
    // Note: Hybrid search requires a composite index on Vector + Filtered fields.
    const vectorQuery = q.findNearest({
      vectorField: 'embedding',
      queryVector: queryVector,
      distanceMeasure: 'COSINE',
      limit: 40
    });

    const snapshot = await vectorQuery.get();
    let results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // 4. Client-Side Post-Processing for Geo-Spatial & Custom Sorting
    // Radius Filter
    if (center) {
        results = results.filter((item: any) => {
            if (!item.location?.lat || !item.location?.lng) return false;
            const distance = distanceBetween([center.lat, center.lng], [item.location.lat, item.location.lng]);
            return distance <= radiusKm;
        });
    }

    // Dynamic Sorting Logic
    results.sort((a: any, b: any) => {
        if (sort === 'nearest' && center) {
            const distA = distanceBetween([center.lat, center.lng], [a.location.lat, a.location.lng]);
            const distB = distanceBetween([center.lat, center.lng], [b.location.lat, b.location.lng]);
            return distA - distB;
        }
        if (sort === 'price_asc') return a.price - b.price;
        if (sort === 'newest') return (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0);
        return 0;
    });

    return NextResponse.json({ 
        type: 'marketplace_results', 
        data: results.slice(0, 24),
        facets_summary: {
            total_found: results.length,
            applied: facets
        }
    });

  } catch (error) {
    console.error("Marketplace Engine Error:", error);
    return NextResponse.json({ error: "Ecosystem search node busy." }, { status: 500 });
  }
}
