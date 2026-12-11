import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { EventFormModal } from "../components/EventFormModal";
import { EventCard } from "../components/generated/EventCard";

const originalFetch = globalThis.fetch;

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  globalThis.fetch = originalFetch;
});

describe("UniEvent Client UI", () => {
  it("renders events from API, filters label, and opens Event Detail modal", async () => {
    globalThis.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.endsWith("/api/events/1")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 1,
            title: "Cloud Workshop",
            description: "Hands-on Docker & Kubernetes lab for beginners",
            category: "Workshop",
            location: "Room B1",
            city: "Ho Chi Minh City",
            eventDate: "2026-12-20",
            capacity: 20,
            isOutdoor: false,
            imageUrl: "",
            ownerId: 1,
            ownerName: "Minh Anh",
            goingCount: 1,
            interestedCount: 0,
            myRsvpStatus: null,
            attendees: [{ name: "Quoc Huy", status: "GOING" }],
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: 1,
              title: "Cloud Workshop",
              description: "Hands-on Docker & Kubernetes lab for beginners",
              category: "Workshop",
              location: "Room B1",
              city: "Ho Chi Minh City",
              eventDate: "2026-12-20",
              capacity: 20,
              isOutdoor: false,
              imageUrl: "",
              ownerId: 1,
              ownerName: "Minh Anh",
              goingCount: 1,
              interestedCount: 0,
              myRsvpStatus: null,
            },
          ],
        }),
      };
    }) as unknown as typeof fetch;

    render(<App />);

    expect(screen.getByRole("heading", { name: "UniEvent" })).toBeInTheDocument();
    expect(screen.getByLabelText("Search events")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Cloud Workshop")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "View Details" }));

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("About this event")).toBeInTheDocument();
      expect(screen.getByText("Quoc Huy (Going)")).toBeInTheDocument();
    });
  });

  it("shows validation error when EventFormModal title is empty", async () => {
    const onSave = vi.fn();

    render(
      <EventFormModal editingEvent={null} onClose={vi.fn()} onSave={onSave} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Create event" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("disables RSVP Going button and shows Full when capacity is reached", () => {
    render(
      <EventCard
        event={{
          id: 5,
          title: "Full Event",
          description: "",
          category: "Social",
          location: "Cafeteria",
          city: "Ho Chi Minh City",
          eventDate: "2026-12-30",
          capacity: 10,
          isOutdoor: false,
          imageUrl: "",
          ownerId: 2,
          ownerName: "Host",
          goingCount: 10,
          interestedCount: 2,
          myRsvpStatus: null,
        }}
        currentUserId={1}
        onViewDetails={vi.fn()}
        onRsvp={vi.fn()}
        onCancelRsvp={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const btn = screen.getByRole("button", { name: "Full" });
    expect(btn).toBeDisabled();
  });
});
