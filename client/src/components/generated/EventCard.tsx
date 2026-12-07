import { useState } from "react";
import { api, EventItem, WeatherAdvisory } from "../../api";

interface EventCardProps {
  event: EventItem;
  currentUserId: number | null;
  onRsvp: (eventId: number, status: "GOING" | "INTERESTED") => void;
  onCancelRsvp: (eventId: number) => void;
  onEdit: (event: EventItem) => void;
  onDelete: (eventId: number) => void;
}

export function EventCard({
  event,
  currentUserId,
  onRsvp,
  onCancelRsvp,
  onEdit,
  onDelete,
}: EventCardProps) {
  const [weather, setWeather] = useState<WeatherAdvisory | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const isOwner = currentUserId !== null && event.ownerId === currentUserId;
  const isFull = event.goingCount >= event.capacity;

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
    <article className="event-card">
      <div className="event-card-top">
        <h2 className="event-title">{event.title}</h2>
        <span className="badge">{event.category}</span>
      </div>

      <p className="event-meta">
        Date: {event.eventDate} · {event.location} ({event.city})
      </p>
      <p className="event-meta">
        Host: {event.ownerName} · {event.isOutdoor ? "Outdoor" : "Indoor"} ·{" "}
        <strong>
          {event.goingCount}/{event.capacity} going
        </strong>{" "}
        ({event.interestedCount} interested)
      </p>

      {event.description && <p className="event-desc">{event.description}</p>}

      {weather && (
        <div className="weather-box" role="status">
          <strong>Weather ({weather.city}):</strong>{" "}
          {weather.available && weather.tempMinC !== null
            ? `${weather.tempMinC}–${weather.tempMaxC}°C, rain ${weather.rainProbability}% — `
            : ""}
          {weather.advisory}
        </div>
      )}

      <div className="card-actions">
        <button
          type="button"
          className={event.myRsvpStatus === "GOING" ? "btn btn-accent" : "btn btn-primary"}
          disabled={isFull && event.myRsvpStatus !== "GOING"}
          onClick={() =>
            event.myRsvpStatus === "GOING"
              ? onCancelRsvp(event.id)
              : onRsvp(event.id, "GOING")
          }
        >
          {event.myRsvpStatus === "GOING"
            ? "Going (Cancel)"
            : isFull
              ? "Full"
              : "RSVP Going"}
        </button>

        <button
          type="button"
          className="btn"
          onClick={() =>
            event.myRsvpStatus === "INTERESTED"
              ? onCancelRsvp(event.id)
              : onRsvp(event.id, "INTERESTED")
          }
        >
          {event.myRsvpStatus === "INTERESTED" ? "Interested ✓" : "Interested"}
        </button>

        {event.isOutdoor && (
          <button type="button" className="btn" onClick={handleCheckWeather}>
            {weatherLoading ? "Loading..." : weather ? "Hide Weather" : "Weather"}
          </button>
        )}

        {isOwner && (
          <>
            <button type="button" className="btn" onClick={() => onEdit(event)}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => onDelete(event.id)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
