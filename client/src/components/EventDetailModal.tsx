import { useEffect, useState } from "react";
import {
  Calendar,
  CloudSun,
  MapPin,
  Pencil,
  Trash2,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { api, EventDetail, EventItem, WeatherAdvisory } from "../api";
import { getEventCoverUrl } from "../lib/event-covers";

interface EventDetailModalProps {
  eventId: number;
  token: string | null;
  currentUserId: number | null;
  onClose: () => void;
  onRsvp: (eventId: number, status: "GOING" | "INTERESTED") => Promise<void>;
  onCancelRsvp: (eventId: number) => Promise<void>;
  onEdit: (event: EventItem) => void;
  onDelete: (eventId: number) => Promise<void>;
}

export function EventDetailModal({
  eventId,
  token,
  currentUserId,
  onClose,
  onRsvp,
  onCancelRsvp,
  onEdit,
  onDelete,
}: EventDetailModalProps) {
  const [detail, setDetail] = useState<EventDetail | null>(null);
  const [weather, setWeather] = useState<WeatherAdvisory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setImgFailed(false);

    api
      .getEvent(eventId, token)
      .then((ev) => {
        if (!active) return;
        setDetail(ev);
        if (ev.isOutdoor) {
          api
            .getWeather(ev.id)
            .then((w) => {
              if (active) setWeather(w);
            })
            .catch(() => {
              // Weather advisory is optional enhancement
            });
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load event details");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId, token]);

  async function refreshDetail() {
    try {
      const ev = await api.getEvent(eventId, token);
      setDetail(ev);
    } catch {
      // Ignore if deleted
    }
  }

  async function handleRsvpClick(status: "GOING" | "INTERESTED") {
    if (!detail) return;
    if (detail.myRsvpStatus === status) {
      await onCancelRsvp(detail.id);
    } else {
      await onRsvp(detail.id, status);
    }
    await refreshDetail();
  }

  async function handleDeleteClick() {
    if (!detail) return;
    await onDelete(detail.id);
    onClose();
  }

  const isOwner = detail !== null && currentUserId !== null && detail.ownerId === currentUserId;
  const isFull = detail !== null && detail.goingCount >= detail.capacity;
  const fillPct = detail ? Math.min(100, Math.round((detail.goingCount / detail.capacity) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close event details"
          className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/70 text-white backdrop-blur transition hover:bg-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading event details...</div>
        ) : error || !detail ? (
          <div className="p-6">
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
              {error || "Event not found"}
            </div>
          </div>
        ) : (
          <>
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-teal-600">
              {!imgFailed && (
                <img
                  src={getEventCoverUrl(detail.imageUrl, detail.category)}
                  alt={`${detail.title} cover`}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-blue-600/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {detail.category}
                    </span>
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                      {detail.isOutdoor ? "Outdoor" : "Indoor"}
                    </span>
                  </div>
                  <h2 id="event-detail-title" className="text-xl font-bold text-white sm:text-2xl">
                    {detail.title}
                  </h2>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Event Date</p>
                    <p className="text-sm font-semibold text-slate-900">{detail.eventDate}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Location</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {detail.location} ({detail.city})
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Organizer</p>
                    <p className="text-sm font-semibold text-slate-900">{detail.ownerName}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  About this event
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {detail.description || "No additional description provided by the organizer."}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <Users className="h-4 w-4 text-blue-600" />
                    Attendance ({detail.goingCount}/{detail.capacity} going · {detail.interestedCount} interested)
                  </span>
                  <span className="text-xs font-medium text-slate-500">{fillPct}% full</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isFull ? "bg-amber-500" : "bg-blue-600"
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>

                {detail.attendees.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {detail.attendees.map((a, idx) => (
                      <span
                        key={`${a.name}-${idx}`}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          a.status === "GOING"
                            ? "bg-teal-100 text-teal-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {a.name} ({a.status === "GOING" ? "Going" : "Interested"})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {detail.isOutdoor && weather && (
                <div
                  className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900"
                  role="status"
                >
                  <CloudSun className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                  <div>
                    <p className="font-semibold">Weather Advisory ({weather.city})</p>
                    <p className="mt-0.5 text-sky-800">
                      {weather.available && weather.tempMinC !== null
                        ? `${weather.tempMinC}–${weather.tempMaxC}°C · Rain chance ${weather.rainProbability}% — `
                        : ""}
                      {weather.advisory}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isFull && detail.myRsvpStatus !== "GOING"}
                    onClick={() => handleRsvpClick("GOING")}
                    className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      detail.myRsvpStatus === "GOING"
                        ? "bg-teal-700 text-white hover:bg-teal-800"
                        : "bg-blue-700 text-white hover:bg-blue-800"
                    }`}
                  >
                    {detail.myRsvpStatus === "GOING"
                      ? "Going (Cancel)"
                      : isFull
                        ? "Full"
                        : "RSVP Going"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRsvpClick("INTERESTED")}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {detail.myRsvpStatus === "INTERESTED" ? "Interested ✓" : "Interested"}
                  </button>
                </div>

                {isOwner && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEdit(detail);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteClick}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
