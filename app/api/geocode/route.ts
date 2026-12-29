import { NextRequest, NextResponse } from "next/server";

const USER_AGENT =
  "ip-geoaddress-generator/1.0 (https://github.com/GuooGaii/ip-geoaddress-generator)";

interface AddressPayload {
  road?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

function normalizeNominatimAddress(raw: Record<string, unknown>): AddressPayload {
  const str = (key: string) =>
    typeof raw[key] === "string" ? (raw[key] as string) : undefined;
  return {
    road: str("road") || str("pedestrian") || str("suburb") || str("neighbourhood"),
    city: str("city") || str("town") || str("village") || str("municipality") || str("county"),
    state: str("state") || str("region"),
    postcode: str("postcode"),
    country: str("country"),
  };
}

function normalizePhotonAddress(props: Record<string, unknown>): AddressPayload {
  const str = (key: string) =>
    typeof props[key] === "string" ? (props[key] as string) : undefined;
  const street = [str("housenumber"), str("street") || str("name")]
    .filter(Boolean)
    .join(" ");
  return {
    road: street || str("locality") || str("district"),
    city: str("city") || str("town") || str("county"),
    state: str("state"),
    postcode: str("postcode"),
    country: str("country"),
  };
}

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode");

  if (mode === "reverse") {
    const lat = request.nextUrl.searchParams.get("lat");
    const lon = request.nextUrl.searchParams.get("lon");
    if (!lat || !lon || Number.isNaN(Number(lat)) || Number.isNaN(Number(lon))) {
      return NextResponse.json(
        { error: "Invalid latitude or longitude" },
        { status: 400 }
      );
    }

    // Primary: Nominatim with proper User-Agent header
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lon)}&format=json&accept-language=en`;
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { address?: Record<string, unknown> };
        if (data.address && Object.keys(data.address).length > 0) {
          return NextResponse.json({
            address: normalizeNominatimAddress(data.address),
          });
        }
      }
    } catch {
      // Fall through to Photon
    }

    // Fallback: Photon (OpenStreetMap-based)
    try {
      const url = `https://photon.komoot.io/reverse?lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lon)}&lang=en`;
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          features?: Array<{ properties?: Record<string, unknown> }>;
        };
        const props = data.features?.[0]?.properties;
        if (props) {
          return NextResponse.json({
            address: normalizePhotonAddress(props),
          });
        }
      }
    } catch {
      // Handled below
    }

    return NextResponse.json(
      { error: "Unable to resolve address for coordinates" },
      { status: 502 }
    );
  }

  if (mode === "search") {
    const q = request.nextUrl.searchParams.get("q");
    if (!q || !q.trim()) {
      return NextResponse.json({ error: "Missing search query" }, { status: 400 });
    }

    // Primary: Nominatim search
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        q
      )}&format=json&limit=1`;
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as Array<{ lat?: string; lon?: string }>;
        if (data[0]?.lat && data[0]?.lon) {
          return NextResponse.json({
            latitude: Number(data[0].lat),
            longitude: Number(data[0].lon),
          });
        }
      }
    } catch {
      // Fall through to Photon
    }

    // Fallback: Photon search
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
        q
      )}&limit=1`;
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          features?: Array<{
            geometry?: { coordinates?: [number, number] };
          }>;
        };
        const coords = data.features?.[0]?.geometry?.coordinates;
        if (coords && coords.length === 2) {
          return NextResponse.json({
            latitude: Number(coords[1]),
            longitude: Number(coords[0]),
          });
        }
      }
    } catch {
      // Handled below
    }

    return NextResponse.json(
      { error: "Unable to resolve coordinates for address" },
      { status: 502 }
    );
  }

  return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
}
