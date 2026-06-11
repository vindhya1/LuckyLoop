import type { GeoCoordinates, WeatherSnapshot } from "@/types/recommendation";

interface GeocodeResult {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodeResponse {
  results?: GeocodeResult[];
}

interface ForecastResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    precipitation_probability: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
  };
}

export async function getWeatherForLocation(location: string, coordinates?: GeoCoordinates): Promise<WeatherSnapshot> {
  const cleanLocation = location.trim();

  if (!cleanLocation && !coordinates) {
    throw new Error("Location is required.");
  }

  const place = coordinates
    ? {
        name: cleanLocation || "Current location",
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      }
    : await getCoordinatesForLocation(cleanLocation);

  const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
  forecastUrl.searchParams.set("latitude", String(place.latitude));
  forecastUrl.searchParams.set("longitude", String(place.longitude));
  forecastUrl.searchParams.set(
    "current",
    "temperature_2m,apparent_temperature,precipitation_probability,wind_speed_10m,weather_code,is_day"
  );
  forecastUrl.searchParams.set("temperature_unit", "fahrenheit");
  forecastUrl.searchParams.set("wind_speed_unit", "mph");
  forecastUrl.searchParams.set("precipitation_unit", "inch");

  const forecastResponse = await fetch(forecastUrl);

  if (!forecastResponse.ok) {
    throw new Error("Could not fetch the weather.");
  }

  const forecast = (await forecastResponse.json()) as ForecastResponse;
  const locationName =
    "admin1" in place ? [place.name, place.admin1, place.country].filter(Boolean).join(", ") : place.name;

  return {
    locationName,
    temperatureF: forecast.current.temperature_2m,
    apparentTemperatureF: forecast.current.apparent_temperature,
    precipitationProbability: forecast.current.precipitation_probability,
    windSpeedMph: forecast.current.wind_speed_10m,
    weatherCode: forecast.current.weather_code,
    isDay: forecast.current.is_day === 1
  };
}

async function getCoordinatesForLocation(location: string): Promise<GeocodeResult> {
  const geocodeUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geocodeUrl.searchParams.set("name", location);
  geocodeUrl.searchParams.set("count", "1");
  geocodeUrl.searchParams.set("language", "en");
  geocodeUrl.searchParams.set("format", "json");

  const geocodeResponse = await fetch(geocodeUrl);

  if (!geocodeResponse.ok) {
    throw new Error("Could not search for that location.");
  }

  const geocode = (await geocodeResponse.json()) as GeocodeResponse;
  const place = geocode.results?.[0];

  if (!place) {
    throw new Error("No matching location was found.");
  }

  return place;
}
