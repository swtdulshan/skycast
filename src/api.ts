import { GeoLocation, GeocodingResponse, WeatherResponse, TemperatureUnit } from "./types.js";

const GEOCODING_BASE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_BASE_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * Fetches geographic coordinates for a given city name.
 */
export async function fetchCoordinates(cityName: string): Promise<GeoLocation> {
  const params = new URLSearchParams({
    name: cityName.trim(),
    count: "1",
    language: "en",
    format: "json",
  });

  const response = await fetch(`${GEOCODING_BASE_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to connect to location service. Please try again.");
  }

  const data: GeocodingResponse = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName}" not found. Please check the spelling and try again.`);
  }

  return data.results[0];
}

/**
 * Fetches current weather and 7-day forecast using latitude & longitude.
 */
export async function fetchWeatherData(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit
): Promise<WeatherResponse> {
  const windUnit = unit === "celsius" ? "kmh" : "mph";

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    temperature_unit: unit,
    wind_speed_unit: windUnit,
    timezone: "auto",
  });

  const response = await fetch(`${WEATHER_BASE_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Unable to retrieve weather forecast data from Open-Meteo.");
  }

  const data: WeatherResponse = await response.json();
  return data;
}