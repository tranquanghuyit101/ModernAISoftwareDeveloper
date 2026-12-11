import { FormEvent, useEffect, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { EventItem, EventPayload } from "../api";
import { COVER_PRESETS, getEventCoverUrl } from "../lib/event-covers";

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
  const [imageUrl, setImageUrl] = useState(editingEvent?.imageUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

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
    const trimmedUrl = imageUrl.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setError("Image URL must start with http:// or https://");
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
        imageUrl: trimmedUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSaving(false);
    }
  }

  const previewUrl = getEventCoverUrl(imageUrl, category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 id="event-modal-title" className="text-lg font-bold text-slate-900">
            {editingEvent ? "Edit Event" : "New Event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            role="alert"
          >
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="event-title" className="mb-1 block text-xs font-semibold text-slate-700">
                Title *
              </label>
              <input
                id="event-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., AI Study Jam"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-category" className="mb-1 block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                id="event-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="Workshop">Workshop</option>
                <option value="Sports">Sports</option>
                <option value="Social">Social</option>
                <option value="Academic">Academic</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="event-date" className="mb-1 block text-xs font-semibold text-slate-700">
                Event date *
              </label>
              <input
                id="event-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-location" className="mb-1 block text-xs font-semibold text-slate-700">
                Location *
              </label>
              <input
                id="event-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Room B204 or Main Courtyard"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-city" className="mb-1 block text-xs font-semibold text-slate-700">
                City (for weather advisory)
              </label>
              <input
                id="event-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-capacity" className="mb-1 block text-xs font-semibold text-slate-700">
                Capacity *
              </label>
              <input
                id="event-capacity"
                type="number"
                min={1}
                max={1000}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-5">
              <input
                id="event-outdoor"
                type="checkbox"
                checked={isOutdoor}
                onChange={(e) => setIsOutdoor(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <label htmlFor="event-outdoor" className="text-sm font-medium text-slate-700">
                Outdoor event (weather advisory)
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label
              htmlFor="event-image-url"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <ImageIcon className="h-3.5 w-3.5 text-blue-600" />
              Cover Image URL (optional — or pick a preset below)
            </label>
            <input
              id="event-image-url"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    imageUrl === preset.url
                      ? "bg-blue-700 text-white"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
              <img
                src={previewUrl}
                alt="Cover preview"
                className="aspect-[16/7] w-full object-cover"
              />
            </div>
          </div>

          <div>
            <label htmlFor="event-description" className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="event-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should students know?"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingEvent ? "Save changes" : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
