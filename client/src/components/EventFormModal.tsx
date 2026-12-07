import { FormEvent, useState } from "react";
import { EventItem, EventPayload } from "../api";

interface EventFormModalProps {
  editingEvent: EventItem | null;
  onClose: () => void;
  onSave: (payload: EventPayload) => Promise<void>;
}

export function EventFormModal({ editingEvent, onClose, onSave }: EventFormModalProps) {
  const [title, setTitle] = useState(editingEvent?.title ?? "");
  const [description, setDescription] = useState(editingEvent?.description ?? "");
  const [category, setCategory] = useState(editingEvent?.category ?? "Workshop");
  const [location, setLocation] = useState(editingEvent?.location ?? "");
  const [city, setCity] = useState(editingEvent?.city ?? "Ho Chi Minh City");
  const [eventDate, setEventDate] = useState(
    editingEvent?.eventDate ?? new Date().toISOString().slice(0, 10)
  );
  const [capacity, setCapacity] = useState(String(editingEvent?.capacity ?? 30));
  const [isOutdoor, setIsOutdoor] = useState(editingEvent?.isOutdoor ?? false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!location.trim()) {
      setError("Location is required");
      return;
    }
    const parsedCap = Number(capacity);
    if (!Number.isInteger(parsedCap) || parsedCap < 1) {
      setError("Capacity must be at least 1");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        city: city.trim() || "Ho Chi Minh City",
        eventDate,
        capacity: parsedCap,
        isOutdoor,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="event-modal-title">{editingEvent ? "Edit Event" : "New Event"}</h2>
          <button type="button" className="btn" onClick={onClose} aria-label="Close dialog">
            Close
          </button>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="event-title">Title *</label>
            <input
              id="event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., AI Study Jam"
            />
          </div>

          <div className="field">
            <label htmlFor="event-category">Category</label>
            <select
              id="event-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Workshop">Workshop</option>
              <option value="Sports">Sports</option>
              <option value="Social">Social</option>
              <option value="Academic">Academic</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="event-location">Location *</label>
            <input
              id="event-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Room B204 or Main Courtyard"
            />
          </div>

          <div className="field">
            <label htmlFor="event-city">City (for weather advisory)</label>
            <input
              id="event-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="event-date">Event date *</label>
            <input
              id="event-date"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="event-capacity">Capacity *</label>
            <input
              id="event-capacity"
              type="number"
              min={1}
              max={1000}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>

          <div className="checkbox-row">
            <input
              id="event-outdoor"
              type="checkbox"
              checked={isOutdoor}
              onChange={(e) => setIsOutdoor(e.target.checked)}
            />
            <label htmlFor="event-outdoor">Outdoor event (show weather advisory)</label>
          </div>

          <div className="field">
            <label htmlFor="event-description">Description</label>
            <textarea
              id="event-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should students know?"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : editingEvent ? "Save changes" : "Create event"}
          </button>
        </form>
      </div>
    </div>
  );
}
