# Problem Statement – Team ByteCraft

> One page maximum. Due end of Session 1 (M0). Committed as `docs/problem-statement.md`.

## Team
| Name | Student ID | Starting role (S1–S5) | Rotated role (S6–S10) |
|------|-----------|-----------------------|-----------------------|
| Nguyen Minh Anh | SE180101 | Product/Spec owner | Reviewer |
| Tran Quoc Huy | SE180102 | Tech lead | Security & DevOps lead |
| Le Hoang Nam | SE180103 | QA/Test lead | Product/Spec owner |
| Pham Thu Ha | SE180104 | Security & DevOps lead | Tech lead |
| Vo Duc Thinh | SE180105 | Reviewer | QA/Test lead |

## 1. Who is the user?
University club organizers and undergraduate students (especially 1st- and 2nd-year students living on or near campus) who run or attend 2–5 student club events per week.

## 2. What is their pain?
Today, club events are announced across scattered Facebook groups, Zalo chats, and Google Forms. Students miss deadlines because posts get buried in chat threads, and club leads have to manually copy Google Form responses into spreadsheets to track seat capacity. Based on informal interviews with 6 students and 2 club presidents on campus, 5 out of 6 students missed at least one workshop last month due to scattered links, and club leads spent 30–45 minutes per event reconciling RSVP lists and checking weather for outdoor activities.

## 3. Proposed solution
**UniEvent** is a lightweight web app where club organizers publish campus events in one searchable feed and students RSVP in two clicks. Each event shows live seat capacity, ownership-protected editing, and an integrated weather forecast advisory (powered by Open-Meteo) for outdoor events so organizers and attendees can prepare ahead of time.

## 4. Why now / why us?
A focused event + RSVP hub with weather advisory fits cleanly into a 9-week part-time schedule using React, Express, Prisma, and SQLite/PostgreSQL without paid APIs. Our team already has members active in campus tech and English clubs who can pilot UniEvent immediately, and the product can expand into EXE101 as a multi-campus student community platform.

## 5. First guess at the main user flow
1. Student signs up or logs in with campus email and password.
2. Student browses or searches upcoming events by keyword or category.
3. Student opens an event, checks seat availability and weather forecast, and clicks **RSVP (Going / Interested)**.
4. Club organizer creates, edits, or deletes their own event and sees the real-time attendee list.

## 6. Risks and open questions
- **Scope creep:** Avoid building ticketing payments, chat, or club billing in v1.
- **External API reliability:** Open-Meteo weather lookup could time out; we must handle failures gracefully with a fallback message rather than breaking event pages.
- **Adoption:** How do we ensure guest users can browse public events before signing up? (Decided: Guests can read events; Member sign-in is required to create events or RSVP.)
