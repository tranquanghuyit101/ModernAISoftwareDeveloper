export interface User {
  id: number;
  email: string;
  name: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  category: string;
  location: string;
  city: string;
  eventDate: string;
  capacity: number;
  isOutdoor: boolean;
  imageUrl: string;
  ownerId: number;
  ownerName: string;
  goingCount: number;
  interestedCount: number;
  myRsvpStatus: "GOING" | "INTERESTED" | null;
}

export interface EventAttendee {
  name: string;
  status: string;
}

export interface EventDetail extends EventItem {
  attendees: EventAttendee[];
}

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

export interface EventPayload {
  title: string;
  description: string;
  category: string;
  location: string;
  city: string;
  eventDate: string;
  capacity: number;
  isOutdoor: boolean;
  imageUrl?: string;
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  register: (payload: { email: string; name: string; password: string }) =>
    request<{ token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: (token: string) =>
    request<{ user: User }>("/api/auth/me", { method: "GET" }, token),

  listEvents: (params: { q?: string; category?: string }, token?: string | null) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.category && params.category !== "All") {
      search.set("category", params.category);
    }
    const qs = search.toString();
    return request<{ items: EventItem[] }>(
      `/api/events${qs ? `?${qs}` : ""}`,
      { method: "GET" },
      token
    );
  },

  getEvent: (id: number, token?: string | null) =>
    request<EventDetail>(`/api/events/${id}`, { method: "GET" }, token),

  createEvent: (payload: EventPayload, token: string) =>
    request<EventItem>(
      "/api/events",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  updateEvent: (id: number, payload: Partial<EventPayload>, token: string) =>
    request<EventItem>(
      `/api/events/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      token
    ),

  deleteEvent: (id: number, token: string) =>
    request<void>(`/api/events/${id}`, { method: "DELETE" }, token),

  rsvp: (eventId: number, status: "GOING" | "INTERESTED", token: string) =>
    request<{ goingCount: number; interestedCount: number }>(
      `/api/events/${eventId}/rsvp`,
      { method: "POST", body: JSON.stringify({ status }) },
      token
    ),

  cancelRsvp: (eventId: number, token: string) =>
    request<{ goingCount: number; interestedCount: number }>(
      `/api/events/${eventId}/rsvp`,
      { method: "DELETE" },
      token
    ),

  getWeather: (eventId: number) =>
    request<WeatherAdvisory>(`/api/events/${eventId}/weather`, { method: "GET" }),
};
