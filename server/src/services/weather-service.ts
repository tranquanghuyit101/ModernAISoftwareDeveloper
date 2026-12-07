import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/error-handler.js";

export interface WeatherAdvisory {
  available: boolean;
  city: string;
  isOutdoor: boolean;
  forecastDate: string | null;
  tempMinC: number | null;
  tempMaxC: number | null;
  rainProbability: number | null;
  advisory: string;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function getEventWeatherAdvisory(eventId: number): Promise<WeatherAdvisory> {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (!event.isOutdoor) {
    return {
      available: true,
      city: event.city,
      isOutdoor: false,
      forecastDate: event.eventDate.slice(0, 10),
      tempMinC: null,
      tempMaxC: null,
      rainProbability: null,
      advisory: "Indoor event — weather will not affect this session.",
    };
  }

  try {
    const geo = await fetchJsonWithTimeout<{
      results?: { name: string; latitude: number; longitude: number }[];
    }>(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(event.city)}`
    );

    const place = geo.results?.[0];
    if (!place) {
      return {
        available: false,
        city: event.city,
        isOutdoor: true,
        forecastDate: null,
        tempMinC: null,
        tempMaxC: null,
        rainProbability: null,
        advisory: `Could not resolve coordinates for "${event.city}". Check local weather before heading out.`,
      };
    }

    const forecast = await fetchJsonWithTimeout<{
      daily?: {
        time: string[];
        temperature_2m_min: number[];
        temperature_2m_max: number[];
        precipitation_probability_max: number[];
      };
    }>(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=auto`
    );

    const targetDate = event.eventDate.slice(0, 10);
    const idx = forecast.daily?.time.indexOf(targetDate) ?? -1;
    const useIdx = idx >= 0 ? idx : 0;

    const tempMinC = forecast.daily?.temperature_2m_min[useIdx] ?? null;
    const tempMaxC = forecast.daily?.temperature_2m_max[useIdx] ?? null;
    const rainProb = forecast.daily?.precipitation_probability_max[useIdx] ?? null;
    const forecastDate = forecast.daily?.time[useIdx] ?? null;

    let advisory = "Good outdoor conditions expected.";
    if (rainProb !== null && rainProb >= 60) {
      advisory = "High rain chance (>= 60%). Prepare umbrellas or a backup indoor room.";
    } else if (rainProb !== null && rainProb >= 30) {
      advisory = "Moderate rain chance. Consider bringing a light raincoat.";
    } else if (tempMaxC !== null && tempMaxC >= 35) {
      advisory = "Hot weather expected (>= 35°C). Bring drinking water and sun protection.";
    }

    return {
      available: true,
      city: place.name,
      isOutdoor: true,
      forecastDate,
      tempMinC,
      tempMaxC,
      rainProbability: rainProb,
      advisory,
    };
  } catch {
    return {
      available: false,
      city: event.city,
      isOutdoor: true,
      forecastDate: null,
      tempMinC: null,
      tempMaxC: null,
      rainProbability: null,
      advisory: "Weather service temporarily unavailable. Please verify local forecast manually.",
    };
  }
}
