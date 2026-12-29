import type { Address, Coordinates } from "@/app/types";
import axios from "axios";

type CoordinatesResponse = Coordinates;
type AddressResponse = {
  address: Address;
};

class AddressService {
  async getIPCoordinates(ip: string): Promise<CoordinatesResponse> {
    const encodedIp = encodeURIComponent(ip);

    // Primary: ipwho.is (HTTPS, CORS *, no strict rate limit)
    try {
      const response = await axios.get<{
        success?: boolean;
        latitude?: number;
        longitude?: number;
        country_code?: string;
      }>(`https://ipwho.is/${encodedIp}`);
      if (
        response.data?.success !== false &&
        Number.isFinite(Number(response.data?.latitude)) &&
        Number.isFinite(Number(response.data?.longitude))
      ) {
        return {
          latitude: Number(response.data.latitude),
          longitude: Number(response.data.longitude),
          countryCode: response.data.country_code?.toUpperCase(),
        };
      }
    } catch {
      // Fall through to GeoJS
    }

    // Fallback 1: GeoJS (HTTPS, CORS *)
    try {
      const response = await axios.get<{
        latitude?: string | number;
        longitude?: string | number;
        country_code?: string;
      }>(`https://get.geojs.io/v1/ip/geo/${encodedIp}.json`);
      if (
        Number.isFinite(Number(response.data?.latitude)) &&
        Number.isFinite(Number(response.data?.longitude))
      ) {
        return {
          latitude: Number(response.data.latitude),
          longitude: Number(response.data.longitude),
          countryCode: response.data.country_code?.toUpperCase(),
        };
      }
    } catch {
      // Fall through to ipapi.co
    }

    // Fallback 2: ipapi.co
    const response = await axios.get<{
      latitude?: number;
      longitude?: number;
      country_code?: string;
    }>(`https://ipapi.co/${encodedIp}/json/`);
    return {
      latitude: Number(response.data.latitude),
      longitude: Number(response.data.longitude),
      countryCode: response.data.country_code?.toUpperCase(),
    };
  }

  async getRandomAddress(coordinates: Coordinates): Promise<Address> {
    const response = await axios.get<AddressResponse>(
      `/api/geocode?mode=reverse&lat=${encodeURIComponent(
        String(coordinates.latitude)
      )}&lon=${encodeURIComponent(String(coordinates.longitude))}`
    );
    return response.data.address;
  }

  async getCoordinates(
    country: string,
    state: string,
    city: string
  ): Promise<Coordinates> {
    try {
      const query = `${city},${state},${country}`;
      const response = await axios.get<Coordinates>(
        `/api/geocode?mode=search&q=${encodeURIComponent(query)}`
      );
      return {
        latitude: Number(response.data.latitude),
        longitude: Number(response.data.longitude),
      };
    } catch (error) {
      if (error instanceof Error) {
        console.error(
          `获取地理坐标失败(${city}, ${state}, ${country}):`,
          error.message
        );
      }
      throw error;
    }
  }

  getGoogleMapUrl(address: Address): string {
    const addressString = [
      address.road,
      address.city,
      address.state,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      addressString
    )}`;
  }
}

export const addressService = new AddressService();
