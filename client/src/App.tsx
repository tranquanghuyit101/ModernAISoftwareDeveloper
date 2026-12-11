import { useCallback, useEffect, useState } from "react";
import { CalendarDays, LogOut, Plus, Sparkles, Users } from "lucide-react";
import { api, EventItem, EventPayload, User } from "./api";
import { AuthModal } from "./components/AuthModal";
import { EventDetailModal } from "./components/EventDetailModal";
import { EventFormModal } from "./components/EventFormModal";
import { EventCard } from "./components/generated/EventCard";
import { EventFiltersBar } from "./components/generated/EventFiltersBar";

const TOKEN_STORAGE_KEY = "unievent_token";

export default function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [authModalMode, setAuthModalMode] = useState<"login" | "register" | null>(null);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listEvents({ q: query, category }, token);
      setEvents(res.items);
      setBannerError(null);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [query, category, token]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    api
      .me(token)
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
      });
  }, [token]);

  async function handleAuthSuccess(payload: {
    mode: "login" | "register";
    email: string;
    name: string;
    password: string;
  }) {
    const res =
      payload.mode === "register"
        ? await api.register({
            email: payload.email,
            name: payload.name,
            password: payload.password,
          })
        : await api.login({ email: payload.email, password: payload.password });

    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
    setAuthModalMode(null);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }

  async function handleSaveEvent(payload: EventPayload) {
    if (!token) {
      setAuthModalMode("login");
      return;
    }
    if (editingEvent) {
      await api.updateEvent(editingEvent.id, payload, token);
    } else {
      await api.createEvent(payload, token);
    }
    setEventModalOpen(false);
    setEditingEvent(null);
    await fetchEvents();
  }

  async function handleDeleteEvent(eventId: number) {
    if (!token) return;
    try {
      await api.deleteEvent(eventId, token);
      if (selectedEventId === eventId) setSelectedEventId(null);
      await fetchEvents();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  async function handleRsvp(eventId: number, status: "GOING" | "INTERESTED") {
    if (!token) {
      setAuthModalMode("login");
      return;
    }
    try {
      await api.rsvp(eventId, status, token);
      await fetchEvents();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "RSVP failed");
    }
  }

  async function handleCancelRsvp(eventId: number) {
    if (!token) return;
    try {
      await api.cancelRsvp(eventId, token);
      await fetchEvents();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Cancel RSVP failed");
    }
  }

  const totalRsvps = events.reduce((sum, ev) => sum + ev.goingCount, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-teal-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">UniEvent</h1>
              <p className="text-xs text-slate-500">Campus Club Events &amp; Smart RSVP Hub</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <>
                <span
                  aria-label="Signed in user"
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Hi, {user.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingEvent(null);
                    setEventModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-800 sm:text-sm"
                >
                  <Plus className="h-4 w-4" />
                  + New Event
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModalMode("login")}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalMode("register")}
                  className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <section className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-teal-700 p-6 text-white shadow-md">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                University Student Community
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Discover &amp; RSVP to Campus Events
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-blue-100">
                Browse club workshops, sports matches, and socials with live seat capacity and outdoor weather advisories.
              </p>
            </div>
            <div className="flex shrink-0 gap-3">
              <div className="rounded-xl bg-white/15 px-4 py-2.5 backdrop-blur">
                <p className="flex items-center gap-1 text-xs text-blue-100">
                  <CalendarDays className="h-3.5 w-3.5" /> Events
                </p>
                <p className="text-xl font-bold">{events.length}</p>
              </div>
              <div className="rounded-xl bg-white/15 px-4 py-2.5 backdrop-blur">
                <p className="flex items-center gap-1 text-xs text-blue-100">
                  <Users className="h-3.5 w-3.5" /> Going
                </p>
                <p className="text-xl font-bold">{totalRsvps}</p>
              </div>
            </div>
          </div>
        </section>

        <EventFiltersBar
          query={query}
          category={category}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
        />

        {bannerError && (
          <div
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {bannerError}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="mb-4 h-36 rounded-xl bg-slate-200" />
                <div className="mb-2 h-5 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-400" />
            <p className="text-base font-semibold text-slate-800">
              No upcoming events match your filter.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search or create a new campus event.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                currentUserId={user?.id ?? null}
                onViewDetails={(id) => setSelectedEventId(id)}
                onRsvp={handleRsvp}
                onCancelRsvp={handleCancelRsvp}
                onEdit={(target) => {
                  setEditingEvent(target);
                  setEventModalOpen(true);
                }}
                onDelete={handleDeleteEvent}
              />
            ))}
          </div>
        )}
      </main>

      {selectedEventId !== null && (
        <EventDetailModal
          eventId={selectedEventId}
          token={token}
          currentUserId={user?.id ?? null}
          onClose={() => setSelectedEventId(null)}
          onRsvp={handleRsvp}
          onCancelRsvp={handleCancelRsvp}
          onEdit={(target) => {
            setEditingEvent(target);
            setEventModalOpen(true);
          }}
          onDelete={handleDeleteEvent}
        />
      )}

      {authModalMode && (
        <AuthModal
          mode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {eventModalOpen && (
        <EventFormModal
          editingEvent={editingEvent}
          onClose={() => {
            setEventModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}
    </div>
  );
}
