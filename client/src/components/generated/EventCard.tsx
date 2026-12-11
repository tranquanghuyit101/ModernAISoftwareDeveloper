import { useState } from "react";
import {
  Calendar,
  CloudSun,
  Eye,
  MapPin,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { api, EventItem, WeatherAdvisory } from "../../api";
import { getEventCoverUrl } from "../../lib/event-covers";

interface EventCardProps {
  event: EventItem;
  currentUserId: number | null;
  onViewDetails: (eventId: number) => void;
  onRsvp: (eventId: number, status: "GOING" | "INTERESTED") => void;
  onCancelRsvp: (eventId: number) => void;
  onEdit: (event: EventItem) => void;
  onDelete: (eventId: number) => void;
}

export function EventCard({
  event,
  currentUserId,
  onViewDetails,
  onRsvp,
  onCancelRsvp,
  onEdit,
  onDelete,
}: EventCardProps) {
  const [weather, setWeather] = useState<WeatherAdvisory | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const isOwner = currentUserId !== null && event.ownerId === currentUserId;
  const isFull = event.goingCount >= event.capacity;
  const fillPct = Math.min(100, Math.round((event.goingCount / event.capacity) * 100));

  async function handleCheckWeather() {
    if (weather) {
      setWeather(null);
      return;
    }
    setWeatherLoading(true);
    try {
      const data = await api.getWeather(event.id);
      setWeather(data);
    } finally {
      setWeatherLoading(false);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <button
        type="button"
        onClick={() => onViewDetails(event.id)}
        className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-teal-500 text-left"
        aria-label={`View details for ${event.title}`}
      >
        {!imgFailed && (
          <img
            src={getEventCoverUrl(event.imageUrl, event.category)}
            alt={`${event.title} cover`}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-blue-600/90 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur">
            {event.category}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-slate-800 backdrop-blur">
            {event.isOutdoor ? "Outdoor" : "Indoor"}
          </span>
        </div>
        <span className="absolute bottom-2.5 right-3 rounded-md bg-slate-900/70 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
          Host: {event.ownerName}
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="text-lg font-bold leading-snug text-slate-900">
            <button
              type="button"
              onClick={() => onViewDetails(event.id)}
              className="text-left transition hover:text-blue-700"
            >
              {event.title}
            </button>
          </h2>
        </div>

        <div className="space-y-1 text-xs text-slate-600">
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-blue-600" />
            <span>{event.eventDate}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-600" />
            <span className="truncate">
              {event.location} ({event.city})
            </span>
          </p>
        </div>

        {event.description && (
          <p className="line-clamp-2 text-sm text-slate-600">{event.description}</p>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
              <Users className="h-3.5 w-3.5 text-blue-600" />
              {event.goingCount}/{event.capacity} going
            </span>
            <span className="text-slate-500">{event.interestedCount} interested</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                isFull ? "bg-amber-500" : "bg-blue-600"
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        {weather && (
          <div
            className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900"
            role="status"
          >
            <strong>Weather ({weather.city}):</strong>{" "}
            {weather.available && weather.tempMinC !== null
              ? `${weather.tempMinC}–${weather.tempMaxC}°C, rain ${weather.rainProbability}% — `
              : ""}
            {weather.advisory}
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={isFull && event.myRsvpStatus !== "GOING"}
            onClick={() =>
              event.myRsvpStatus === "GOING"
                ? onCancelRsvp(event.id)
                : onRsvp(event.id, "GOING")
            }
            className={`inline-flex items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              event.myRsvpStatus === "GOING"
                ? "bg-teal-700 text-white hover:bg-teal-800"
                : "bg-blue-700 text-white hover:bg-blue-800"
            }`}
          >
            {event.myRsvpStatus === "GOING"
              ? "Going (Cancel)"
              : isFull
                ? "Full"
                : "RSVP Going"}
          </button>

          <button
            type="button"
            onClick={() =>
              event.myRsvpStatus === "INTERESTED"
                ? onCancelRsvp(event.id)
                : onRsvp(event.id, "INTERESTED")
            }
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {event.myRsvpStatus === "INTERESTED" ? "Interested ✓" : "Interested"}
          </button>

          <button
            type="button"
            onClick={() => onViewDetails(event.id)}
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
          </button>

          {event.isOutdoor && (
            <button
              type="button"
              onClick={handleCheckWeather}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-800 transition hover:bg-sky-100"
            >
              <CloudSun className="h-3.5 w-3.5" />
              {weatherLoading ? "Loading..." : weather ? "Hide Weather" : "Weather"}
            </button>
          )}

          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
