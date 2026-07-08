import { geohashForLocation, geohashQueryBounds, distanceBetween } from 'geofire-common';

/**
 * @fileOverview Jefis Spatial Security & GIS Logic.
 * Protects user privacy by truncating coordinates and utilizing geohashes.
 * Hardened with validation logic for the global ecosystem.
 */

// Central coordinates for primary Jefis Hubs (Tanzania)
export const CITY_COORDINATES: Record<string, [number, number]> = {
    'dar-es-salaam': [-6.7924, 39.2083],
    'mwanza': [-2.5167, 32.9000],
    'arusha': [-3.3731, 36.6858],
    'dodoma': [-6.1731, 35.7419],
    'zanzibar': [-6.1659, 39.2026],
    'mbeya': [-8.9000, 33.4500],
};

/**
 * Truncates latitude and longitude to 3 decimal places.
 * Provides a "broad spatial bounding box" (~110m accuracy) to protect privacy.
 */
export function truncateCoordinates(lat: number, lng: number): [number, number] {
    return [
        Math.round(lat * 1000) / 1000,
        Math.round(lng * 1000) / 1000
    ];
}

/**
 * Generates a geohash for a given location.
 */
export function generateGeohash(lat: number, lng: number): string {
    const [safeLat, safeLng] = truncateCoordinates(lat, lng);
    return geohashForLocation([safeLat, safeLng]);
}

/**
 * Provides broad bounding box bounds for spatial queries.
 * @param center [lat, lng]
 * @param radiusInMeters Default 50km for regional discovery
 */
export function getBroadSpatialBounds(center: [number, number], radiusInMeters: number = 50000) {
    const [safeLat, safeLng] = truncateCoordinates(center[0], center[1]);
    return geohashQueryBounds([safeLat, safeLng], radiusInMeters);
}

/**
 * Calculates if a scanned QR code contains a valid Jefis Spatial Node.
 */
export function parseSpatialNode(scannedText: string): { geohash: string, nodeId: string } | null {
    if (scannedText.startsWith('jefis_node://')) {
        const parts = scannedText.replace('jefis_node://', '').split('/');
        if (parts.length === 2) {
            return { geohash: parts[0], nodeId: parts[1] };
        }
    }
    return null;
}
