import * as THREE from "three";
import { geoContains } from "d3-geo";

export interface GeoFeature {
  type: string;
  id?: string;
  code: string;
  name: string;
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
  bbox?: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
}

export interface GeoFeatureCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

/**
 * Converts geographic latitude and longitude into 3D Cartesian coordinates on a sphere of radius R.
 * Aligned with Three.js standard SphereGeometry UV texture coordinates.
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number
): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

/**
 * Converts a 3D Cartesian hit point on the surface of a sphere of radius R back to lat/lon.
 */
export function vector3ToLatLon(
  point: THREE.Vector3,
  radius: number
): { lat: number; lon: number } {
  const lat =
    90 - Math.acos(Math.max(-1, Math.min(1, point.y / radius))) * (180 / Math.PI);
  let lon = Math.atan2(point.z, -point.x) * (180 / Math.PI) - 180;

  while (lon < -180) lon += 360;
  while (lon > 180) lon -= 360;

  return { lat, lon };
}

/**
 * Computes bounding box [minLon, minLat, maxLon, maxLat] for a GeoJSON feature to accelerate hit tests.
 */
export function computeFeatureBBox(
  feature: GeoFeature
): [number, number, number, number] {
  let minLon = 180,
    maxLon = -180,
    minLat = 90,
    maxLat = -90;

  function processRing(ring: number[][]) {
    for (const [lon, lat] of ring) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  }

  if (feature.geometry.type === "Polygon") {
    for (const ring of feature.geometry.coordinates as number[][][]) {
      processRing(ring);
    }
  } else if (feature.geometry.type === "MultiPolygon") {
    for (const poly of feature.geometry.coordinates as number[][][][]) {
      for (const ring of poly) {
        processRing(ring);
      }
    }
  }

  return [minLon, minLat, maxLon, maxLat];
}

/**
 * Finds the country containing the given (lat, lon) point using bounding boxes and d3.geoContains.
 */
export function findCountryAtPoint(
  lat: number,
  lon: number,
  features: GeoFeature[]
): GeoFeature | null {
  for (const feature of features) {
    if (feature.bbox) {
      const [minLon, minLat, maxLon, maxLat] = feature.bbox;
      // Handle antimeridian crossing if minLon > maxLon
      if (minLon <= maxLon) {
        if (lon < minLon || lon > maxLon || lat < minLat || lat > maxLat) {
          continue;
        }
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (geoContains(feature as any, [lon, lat])) {
      return feature;
    }
  }
  return null;
}

/**
 * Builds a THREE.BufferGeometry of line segments representing the borders of all features.
 */
export function buildBordersGeometry(
  features: GeoFeature[],
  radius: number
): THREE.BufferGeometry {
  const positions: number[] = [];

  function addRing(ring: number[][]) {
    for (let i = 0; i < ring.length - 1; i++) {
      const p1 = latLonToVector3(ring[i][1], ring[i][0], radius);
      const p2 = latLonToVector3(ring[i + 1][1], ring[i + 1][0], radius);
      positions.push(p1.x, p1.y, p1.z);
      positions.push(p2.x, p2.y, p2.z);
    }
  }

  for (const feature of features) {
    if (feature.geometry.type === "Polygon") {
      for (const ring of feature.geometry.coordinates as number[][][]) {
        addRing(ring);
      }
    } else if (feature.geometry.type === "MultiPolygon") {
      for (const poly of feature.geometry.coordinates as number[][][][]) {
        for (const ring of poly) {
          addRing(ring);
        }
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  return geometry;
}

/**
 * Builds line segments specifically for a single feature (e.g. for hover or selected highlight).
 */
export function buildFeatureBorderGeometry(
  feature: GeoFeature,
  radius: number
): THREE.BufferGeometry {
  return buildBordersGeometry([feature], radius);
}
