import { useCallback, useEffect, useState } from "react";
import { api, EventItem, EventPayload, User } from "./api";
import { AuthModal } from "./components/AuthModal";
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

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="brand-title">UniEvent</h1>
          <p className="brand-subtitle">Campus Club Events &amp; Smart RSVP Hub</p>
        </div>

        <div className="header-actions">
          {user ? (
            <>
              <span aria-label="Signed in user">Hi, {user.name}</span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingEvent(null);
                  setEventModalOpen(true);
                }}
              >
                + New Event
              </button>
              <button type="button" className="btn" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => setAuthModalMode("login")}
              >
                Sign in
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setAuthModalMode("register")}
              >
                Register
              </button>
            </>
          )}
        </div>
      </header>

      <main>
        <EventFiltersBar
          query={query}
          category={category}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
        />

        {bannerError && (
          <div className="alert-error" role="alert">
            {bannerError}
          </div>
        )}

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p>No upcoming events match your filter.</p>
        ) : (
          <div className="event-grid">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                currentUserId={user?.id ?? null}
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
