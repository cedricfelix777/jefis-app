import { geohashForLocation, geohashQueryBounds, distanceBetween } from 'geofire-common';

/**
 * @fileOverview Jefis Spatial Security & GIS Logic.
 * Protects user privacy by truncating coordinates and utilizing geohashes.
 * Hardened with validation logic for the global ecosystem.
 */

/**
 * Truncates latitude and longitude to 3 decimal places.
 * Provides a "broad spatial bounding box" (~110m accuracy) to protect privacy.
 * This ensures public maps show neighborhood-level data rather than exact pins.
 */
export function truncateCoordinates(lat: number, lng: number): [number, number] {
    return [
        Math.round(lat * 1000) / 1000,
        Math.round(lng * 1000) / 1000
    ];
}

/**
 * Generates a geohash for a given location.
 * Used for Firestore spatial indices.
 */
export function generateGeohash(lat: number, lng: number): string {
    const [safeLat, safeLng] = truncateCoordinates(lat, lng);
    return geohashForLocation([safeLat, safeLng]);
}

/**
 * Calculates if a scanned QR code contains a valid Jefis Spatial Node.
 * Signature format: jefis_node://{geohash}/{nodeId}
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

/**
 * Provides broad bounding box bounds for spatial queries.
 * @param center [lat, lng]
 * @param radiusInMeters
 */
export function getBroadSpatialBounds(center: [number, number], radiusInMeters: number) {
    const [safeLat, safeLng] = truncateCoordinates(center[0], center[1]);
    return geohashQueryBounds([safeLat, safeLng], radiusInMeters);
}

/**
 * Validates that coordinates meet the Jefis Privacy Standard.
 */
export function validateCoordinatePrivacy(lat: number, lng: number): boolean {
    const [tLat, tLng] = truncateCoordinates(lat, lng);
    return lat === tLat && lng === tLng;
}
