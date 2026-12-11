import { expect, test } from "@playwright/test";

test("main user flow: register -> create event -> view details -> RSVP -> cancel -> delete", async ({
  page,
}) => {
  const unique = Date.now();
  const email = `e2e-${unique}@university.edu`;
  const eventTitle = `E2E Campus Hackathon ${unique}`;
  const eventDescription = "Bring your laptop for a 3-hour AI coding sprint.";

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "UniEvent" })).toBeVisible();

  // Register a fresh student account
  await page.getByRole("button", { name: "Register" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Full name").fill("E2E Tester");
  await page.getByLabel("Password").fill("Password123!");
  await page.getByRole("dialog").getByRole("button", { name: "Register" }).click();

  await expect(page.getByText("Hi, E2E Tester")).toBeVisible();

  // Create a new event with a description
  await page.getByRole("button", { name: "+ New Event" }).click();
  await page.getByLabel("Title *").fill(eventTitle);
  await page.getByLabel("Location *").fill("Main Hall A");
  await page.getByLabel("Capacity *").fill("10");
  await page.getByLabel("Description").fill(eventDescription);
  await page.getByRole("button", { name: "Create event" }).click();

  const card = page.locator("article", { hasText: eventTitle });
  await expect(card).toBeVisible();
  await expect(card.getByText("0/10 going")).toBeVisible();

  // RSVP Going and verify count updates
  await card.getByRole("button", { name: "RSVP Going" }).click();
  await expect(card.getByText("1/10 going")).toBeVisible();

  // Open Event Detail modal and verify full description + attendee list
  await card.getByRole("button", { name: "View Details", exact: true }).click();
  const detailDialog = page.getByRole("dialog");
  await expect(detailDialog).toBeVisible();
  await expect(detailDialog.getByText(eventDescription)).toBeVisible();
  await expect(detailDialog.getByText("E2E Tester (Going)")).toBeVisible();
  await detailDialog.getByRole("button", { name: "Close event details" }).click();
  await expect(detailDialog).toHaveCount(0);

  // Cancel RSVP
  await card.getByRole("button", { name: "Going (Cancel)" }).click();
  await expect(card.getByText("0/10 going")).toBeVisible();

  // Delete the event
  await card.getByRole("button", { name: "Delete" }).click();
  await expect(card).toHaveCount(0);
});
