# travel-planning-platform-SW-M1
# Travel Planning and Booking Platform

Software Project I, Winter 2026. Flight and hotel booking, itinerary planning and budgeting, and a travel blog.

**Stack:** NestJS (backend), MongoDB Atlas, Next.js (frontend, Milestone 2).

## Setup (Milestone 1, backend)

1. Copy `.env.example` to `backend/.env` and fill in the values:
   - `MONGODB_URI`: the Atlas connection string (shared privately, never commit it)
   - `JWT_SECRET`, `JWT_ACCESS_EXPIRES_MINUTES` (15), `JWT_REFRESH_EXPIRES_MINUTES` (30)
   - `PORT`, `FRONTEND_URL`, `NODE_ENV`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: used by the seed script to create the admin account
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `DEFAULT_CURRENCY` (payments)
   - `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM` (optional, email for password reset and notification copies, ACC-07 and GEN-01-B; a free Ethereal test inbox works, and if `MAIL_HOST` is empty, emails are skipped with a warning)
   - `FXRATES_API_KEY` (exchange rates)
2. `cd backend` then `npm install`
3. Seed the database: `npm run seed`. It creates the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and loads countries, cities, airports and attractions. It is safe to run more than once (upserts).
4. `npm run start:dev`
5. Swagger UI: http://localhost:3000/api/docs

To test protected endpoints in Swagger, call `POST /api/auth/login` first. The JWT is stored in httpOnly cookies and sent automatically.

## Git workflow
- Long-lived branches: `main` (milestone releases) and `develop` (integration). Never push directly to either.
- Create feature branches from the latest `develop`:
  `feature/<requirement-id>-<description>`, `fix/<requirement-id>-<description>`, `refactor/<description>`, `docs/<description>`
  Example: `feature/ACC-01-user-registration`
- Commit style (Conventional Commits): `feat(auth): implement registration`, `fix(hotels): prevent double booking`
- Open a pull request into `develop`. Reference requirement IDs in the title or description, include only related changes, never commit `.env` or secrets.
- The team leader reviews every PR. Resolve review comments before merging.
- Sync your branch with `develop` regularly.
- At the milestone release: `develop` into `main`.

## Frontend (Milestone 2)

**Stack:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, shadcn/ui. Runs on port 3001 and talks to the backend on port 3000.

### Run it
1. Start the backend first (see Setup above).
2. `cd frontend`, then `npm install`
3. Copy `frontend/.env.example` to `frontend/.env.local`. `BACKEND_URL` defaults to `http://localhost:3000`; `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is the Stripe test publishable key, needed only for the payment pages.
4. `npm run dev`, then open http://localhost:3001
5. Checks before pushing: `npx eslint <your files>`, `npx tsc --noEmit`, `npm run build`

### How it fits together
- **Same-origin API:** `next.config.ts` rewrites `/api/*` and `/uploads/*` to the backend, so the httpOnly cookies stay on one origin and no CORS setup is needed in the browser.
- **API client:** all calls go through `lib/api.ts` (client) or `lib/api.server.ts` (server components). Errors are thrown as `ApiError` with a `messages[]` array. A 401 triggers one silent refresh and a retry.
- **Session:** `AuthProvider` loads the user from `/api/auth/me`; pages read it with `useAuth()` (`user`, `role`, `loading`, `refresh`, `logout`). Tokens live only in httpOnly cookies. Nothing is stored in localStorage or sessionStorage.
- **Route protection:** `proxy.ts` redirects guests to `/login?returnTo=...` and sends a wrong role to its own home. This is a UX gate only; the backend enforces all authorization. Login-only pages live under `/my`, `/bookings`, `/checkout`, `/profile`, `/notifications`, `/change-password` or `/dashboard/<role>`.
- **Mandatory password change:** users with a temporary password (admin-created moderators, admin password reset) are redirected to `/change-password` from every page until they change it.
- **Design system:** the five-colour palette is defined as tokens in `app/globals.css` (`brand-navy`, `brand-steel`, `brand-tan`, `brand-coffee`, `brand-maroon`). Use the tokens, never hardcoded hex values. Shared components are in `components/ui` (pagination, empty, loading and error states, confirm dialog, form field, image uploader, toast, status badge, countdown).

### Pages by Member 1
| Route | What it does | Requirements |
| :--- | :--- | :--- |
| `/` | Home page | GEN-17 |
| `/login`, `/register` | Sign in and sign up, redirect back to `returnTo` | ACC-01, ACC-04, ACC-10 |
| `/forgot-password`, `/reset-password` | Request a reset link by email and set a new password from the emailed link | ACC-07 (bonus) |
| `/verify-email` | Confirms the email link; a banner under the navbar blocks booking until verified and offers Resend | ACC-02 (bonus) |
| `/change-password` | Change password and the mandatory change screen | ACC-08, ACC-13, ACC-07a |
| `/profile` | Edit name, phone and preferred currency; deactivate account with confirmation | ACC-09, ACC-12 |
| `/notifications` | Paginated list, All and Unread tabs, mark one or all as read; navbar bell shows the unread count | GEN-01, GEN-04, GEN-05 |
| Navbar and footer | Role-aware menus, mobile menu, logout | ACC-06, GEN-16, GEN-17 |

### Team rules
Use `lib/api.ts` instead of `fetch`, use design tokens, use `ConfirmDialog` for every delete or cancel, and show loading, error and empty states. Lists return `{ items, total, page, limit }`, except flights (`{ data, page, limit, total, totalPages }`) and blog (`{ data, meta }`).

### Deploying: cookies and domains

- The browser only talks to the frontend domain. `next.config.ts` rewrites `/api/*` and `/uploads/*` to `BACKEND_URL`, so the auth cookies (`access_token`, `refresh_token`) are first-party cookies of the frontend domain. No CORS or cross-site cookie setup is needed.
- Set `BACKEND_URL` to the deployed backend URL on the frontend host **before running `npm run build`** (Next resolves rewrites at build time).
- Cookies are `httpOnly`, `Secure`, `SameSite=Lax`, so the deployed frontend must be served over HTTPS. Plain `http://localhost` is the only exception.
- The backend must not set a `Domain` attribute on the cookies, so they stay host-only on the frontend domain. The refresh cookie keeps `Path=/api/auth`.
- `proxy.ts` (route gate) only checks that the cookie exists. The backend still enforces all auth and roles.

## Auth, accounts and admin (Member 1)
- **Auth** (`/api/auth`): register (ACC-01), login (ACC-04), refresh and logout (ACC-06), change password (ACC-08), current user (`/me`, ACC-19). Access and refresh tokens live only in httpOnly cookies, never in the response body.
- **Lockout** (ACC-05): 5 failed logins lock the account for 15 minutes.
- **Profile** (`/api/users/me`): get (ACC-11), edit name, phone and preferred currency (ACC-09), deactivate own account (ACC-12).
- **Admin** (`/api/admin`, admin role only): create moderator accounts (ACC-13), reset a user's password with a one-time temporary password (ACC-07a), audit logs with filters (GEN-07). A user with a temporary password can only call change-password, logout and `/me` until the password is changed.
- **Notifications** (`/api/notifications`): list, mark one read, mark all read; users only see their own (GEN-01).
- **Errors:** every error returns `{ statusCode, message, error, timestamp, path }`.
- **Sessions:** the user is loaded from the database on every request, so suspended or deactivated accounts are blocked immediately.
- **Bonus, forgot password by email** (ACC-07): `POST /api/auth/forgot-password` and `POST /api/auth/reset-password`. The emailed token is single use, expires after 30 minutes, and only its hash is stored.
- **Bonus, email verification** (ACC-02): new accounts get a verification email (`POST /api/auth/verify-email`, `POST /api/auth/resend-verification`). The link is single use, expires after 24 hours, and only its hash is stored. Unverified users get 403 on flight hold and hotel booking. Accounts created before this feature count as verified.
- **Bonus, email notifications** (GEN-01-B): every in-app notification also sends an email copy. Email problems never break the action that triggered the notification.

### Frontend & Integration (Milestone 2)
- **Foundation**: Built the Next.js App Router scaffold, `lib/api.ts` (with 401 silent refresh and retry logic), `lib/api.server.ts` (for SSR), and `AuthProvider` / `useAuth()` (with no localStorage).
- **Route Protection**: Implemented `proxy.ts` middleware to protect `/my`, `/bookings`, `/checkout`, `/profile`, `/notifications`, and `/dashboard/*`, using `returnTo` redirects for guests (ACC-10).
- **Shared Components Exported**: `<Pagination />`, `<EmptyState />`, `<LoadingState />`, `<ErrorState />`, `<ConfirmDialog />`, `<FormField />`, `<ImageUploader />`, `<Toast />`, `<StatusBadge />`, `<Countdown />`, `formatInZone()`.
- **Pages Implemented**: Register (with terms checkbox), Login, Role-based landing, Forgot/Reset Password, Email Verification banner, Change Password (forced), Profile (with account deactivation confirm), Notifications (paginated, tabs, mark as read), Navbar (role-aware), Footer.
- **Cross-Team Testing (T1)**: Tested the Flights module (Member 2) during final QA. Verified airline dashboard CRUD, flight search, filters, time zones, and details pages. Reported bugs and verified fixes.

## Airlines & Flights (Member 2)

- **Airlines** (`/api/airlines`): An admin creates an airline (FLT-01). Its moderator edits the name and code and uploads one logo, JPG or PNG up to 5 MB, where a new logo replaces the old one (FLT-01, GEN-08). Public list and details.
- **Policies**: Baggage with `PUT /api/airlines/:id/baggage-policy`, giving the extra-bag price and max extra bags per passenger (FLT-08). Cancellation tiers with `PUT /api/airlines/:id/cancellation-policy` (FLT-09): the refund uses the highest tier not above the days left before departure, or 0% if none applies.
- **Airports** (`GET /api/airports`, public): Read-only seeded airports with search, country and city filters (FLT-02).
- **Flights** (`/api/flights`): The airline's moderator (or an admin with `airlineId`) creates a flight in each airport's **local time**; it is stored in UTC (FLT-03). Departure must be in the future, arrival after departure, and a flight number cannot repeat for the same airline on the same date. Edit times of a Scheduled flight; airports are locked once any seat is held or booked (FLT-05). Cancel a Scheduled flight (FLT-06): the bookings module cancels its bookings with a 100% refund and notifies passengers.
- **Cabins** (`/api/flights/:id/cabins`): Economy, Premium Economy, Business and First, each at most once per flight, with seats, price, free bags and max kg per bag (FLT-04). Seats can never go below held plus booked seats, and price changes never affect existing bookings (FLT-05).
- **Search** (`GET /api/flights/search`, public): One-way or round trip; adults (12+), children (2-11) and infants (under 2, pay 10%, take no seat, at most one per adult); cabin, airline and price filters; sort by price, duration or departure time; 10 results per page (FLT-11, FLT-12, FLT-15). Only Scheduled flights of active airlines with enough free seats are shown.
- **Details** (`GET /api/flights/:id`, public): Local departure and arrival times, duration, cabins with seats left, baggage and cancellation policies (FLT-17).
- **Moderator view**: `GET /api/flights/:id/bookings` lists the flight's bookings and seats left per cabin, and `GET /api/flights/:id/passengers/export` downloads the passenger list as CSV (FLT-29). Own airline only.
- **Status**: A flight becomes `Departed` automatically once its departure time passes (FLT-30).
- **Time zones** (GEN-06): Every flight time is returned as UTC, local time and the airport's time zone.
- **Seat inventory**: Holding, confirming and releasing seats is atomic, so held plus booked seats can never exceed a cabin's capacity. Member 3's bookings use these methods.

### Frontend & Integration (Milestone 2)
* **Airline Dashboard (`/dashboard/airline/flights`)**: Interactive UI for moderators to view all their flights, filter by status (Scheduled, Cancelled, Departed), and see seat availability.
* **Flight Management**: Forms to create new flights, manage cabins (Economy, Business, etc.), and cancel scheduled flights. Includes baggage and cancellation policy forms.
* **Bookings & Export**: A dedicated page to view passenger bookings for a flight and download the passenger list as a CSV file (FLT-29).
* **Public Pages**: 
  * `/flights`: Dynamic SSR search page with passenger counts, cabin class, price filter, and sorting.
  * `/flights/[id]`: Flight details page showing local times, baggage, and policies.
* **Shared Components Exported**: `<FlightSearchForm />` and `<FlightResults />` (accepting `defaultValues` for Member 6's ITN-26 integration).
* **Cross-Team Testing (T2)**: Tested the Flight Booking and My Bookings flow (Member 3) during final QA. Verified passenger forms, 10-minute holds, Stripe checkout redirects, e-ticket downloads, and cancellations.


## Flight Bookings & Itinerary Budgeting (Member 3)

- **Flight bookings** (`/api/flight-bookings`): Booking summary before payment (FLT-19, FLT-21), atomic 10-minute seat hold so seats can never be overbooked, with a job that releases expired holds (FLT-22). After booking is `Confirmed` with a unique reference and a PDF e-ticket (FLT-23). The user can list their bookings as Upcoming, Past and Cancelled (FLT-25) and cancel one after seeing the refund from the airline's tiers (FLT-26). Ownership is enforced (other users get 404).
- **Budget** (`/api/itineraries/:id/...`): Budget entries per day (ITN-14), intercity transport costs (ITN-16), and `GET /api/itineraries/:id/budget-summary?currency=` for totals by category and by day. Amounts without an exchange rate are listed under `unconverted`, never guessed.
- **Exchange rates** (`/api/fx-rates`): FXRatesAPI rates are fetched once a day and cached; the last cached rates are used if the API is down (ITN-18). The API key stays on the server.
- **Sharing** (`/api/shared-itineraries`): Public or private visibility (ITN-20), public search and read-only view for guests, and cloning into a private copy that credits the author (ITN-21).
- **Bonus, seat selection** (FLT-28): `GET` and `PATCH /api/flight-bookings/:id/seat`. Up to 3 picks per passenger, closes 24 hours before departure, remaining seats are auto-assigned.
- **Bonus, change flight** (FLT-27): `change-options`, `PATCH` and `DELETE /api/flight-bookings/:id/change-flight`. Same price or cheaper is applied at once (cheaper is refunded). A more expensive flight waits 10 minutes for payment of the difference.

### Frontend (Milestone 2)

All pages live in `frontend/features/flight-bookings` and call the API only through `lib/api.ts`.

* **Booking Wizard** (`/flights/book/[flightId]`): A step bar (Passengers › Review › Payment) guides the user through booking. The Passengers step shows one card per adult, child and infant with name, date of birth (checked against the age group) and passport/ID fields, plus an extra-bags picker per passenger. The Review step shows each flight leg (outbound and return for round trips) with local departure and arrival times, passengers, baggage and the full price breakdown. Confirming holds the seats for 10 minutes and moves to Stripe checkout (FLT-19, FLT-21, FLT-22, GEN-06).
* **My Flight Bookings** (`/bookings/flights`): Upcoming, Past and Cancelled tabs. Each booking is a card with the route, dates, reference and a colour-coded status badge (Pending Payment, Confirmed, Completed, Expired, Cancelled). Friendly empty states per tab and pagination kept in the URL (FLT-25, GEN-11).
* **Booking Details & Confirmation** (`/bookings/flights/[id]`): The page checkout returns to after payment. Shows the booking reference, e-ticket number with a **Download e-ticket (PDF)** button, every flight leg, passengers and baggage. A Pending Payment booking shows a live hold countdown with a **Resume payment** button, and a clear message once the hold expires (FLT-23, FLT-25, FLT-22, PAY-01).
* **Cancel Booking** (on the details page): **Cancel booking** first loads the refund from the airline's tiers, then a confirmation dialog (**Cancel this booking** / **Keep booking**). Cancelled bookings show who cancelled, when, and the refund status (FLT-26, GEN-03, PAY-03).
* **Bonus, Change Flight** (`/bookings/flights/[id]/change`): The user picks which flight to change and an optional new date, then sees a list of other flights on the same route and cabin. Each option is tagged **Same price**, **Refund …** or **Pay …**. Cheaper or same-price changes apply at once; a pricier one opens an embedded Stripe payment for the difference. Past changes are listed on the booking page (FLT-27).
* **Bonus, Seat Selection** (`/bookings/flights/[id]/seats`): An interactive seat map per cabin. Pick a passenger, then tap a free seat; taken seats are greyed out and the chosen seat is highlighted. Up to 3 picks per passenger, closes 24 hours before departure, and any passenger without a seat is auto-assigned (FLT-28).
* **States**: Every page has loading skeletons, error screens with a retry, and empty states; every cancel uses the shared `ConfirmDialog`.

### Cross-Team Bug Fixes (Final T3 Testing)
During final testing, Member 3 was assigned to test the Hotels module (Member 4). Fixed all 9 bugs found:
- Fixed the search price and price filter to use the cheapest room that can actually hold the guests, not just the cheapest room in the hotel (HTL-12).
- Rejected a minimum price greater than the maximum price, so the API returns 400 with a clear message instead of an empty list (HTL-12).
- Fixed "Back to search" on the hotel page to return to the same results: city, dates, guests, rooms and filters are now kept through the hotel page, the change-dates form and the booking page (GEN-14).
- Replaced the technical "Provide a cityId or a countryCode" error with a friendly "Choose a city or a country to search." message (HTL-11).
- Showed hotel moderators a clear message when the admin deactivates their hotel, instead of a bare "Page Not Found" on the dashboard (ACC-15).
- Added clear messages for empty cancellation tiers ("Fill in or remove this tier.", "Enter the number of days.", "Enter the refund percent.") (HTL-10).
- Made the bookable-date fields go back to the saved range when the backend rejects an edit, instead of keeping the rejected dates until refresh (HTL-04, HTL-05).
- Documented every error response (400, 401, 403, 404, 409, 413) of the hotel and hotel-booking endpoints in Swagger, which were showing as "Undocumented" .
- Removed the test-only `test-confirm` and `test-complete` hotel-booking routes before submission, as agreed with the team.

## Hotels & Hotel Booking (Member 4)

- **Hotels** (`/api/hotels`): An admin creates a hotel and its moderator edits the profile and check-in and check-out times (HTL-01, HTL-09). The city must be in the seeded city list (GEN-12). Public details page (HTL-02). Photos with `POST` and `DELETE /api/hotels/:id/photos`, JPG or PNG, 5 MB, at most 5 (GEN-08). Tiers with `PUT /api/hotels/:id/policies` (HTL-10).
- **Rooms** (`/api/hotels/:id/rooms/...`): Add, edit, set bookable date ranges, block dates, deactivate or delete a room. Changes that touch a Confirmed or Pending reservation are rejected (HTL-03 to HTL-06). `GET /api/hotels/:id/availability` shows each room as Available, Booked (with reference) or Blocked (HTL-08).
- **Search** (`GET /api/hotels/search`, public): City or country, dates, guests, rooms, price and rating filters and sorting (HTL-11, HTL-12). `GET /api/hotels/:id/rooms/available` lists free rooms with the stay price (HTL-15).
- **Hotel bookings** (`/api/hotel-bookings`): Book several rooms in one reservation (HTL-16). A unique room-and-night lock prevents double booking. Rooms are held for 10 minutes and a job releases expired holds (HTL-18). Payments confirms the booking with a unique `HTL-` reference (HTL-17). Upcoming, Past and Cancelled lists (HTL-20).
- **Cancellation** (`GET .../refund-preview`, `POST .../cancel`): The user sees the refund, then cancels before check-in. The rooms are released and Payments creates the refund (HTL-21).
- **Moderator view** (`GET /api/hotels/:id/reservations`): Reservations of the moderator's own hotel only (HTL-22).
- **Reviews** (`/api/hotel-bookings/:id/review`, `/api/hotels/:id/reviews`): After a Completed stay, the guest rates it 1 to 5 with an optional review and can edit or delete it (HTL-23). The hotel page shows the average rating and the reviews, newest first (HTL-24). The hotel's moderator can reply (`POST /api/reviews/:id/reply`, HTL-26, bonus).
- **Bonus:** Link a booking to an itinerary day (ITN-27, `/api/itineraries/:id/days/:dayId/bookings`) and favourites (BON-02, `/api/favourites`).
- **Frontend pages** (`frontend/features/hotels`):
  - `/hotels` and `/hotels/[id]`: search with filters, hotel details, free rooms, reviews and the favourite button (HTL-02, HTL-11, HTL-12, HTL-15).
  - `/hotels/book`, `/bookings/hotels` and `/bookings/hotels/[id]`: guests per room, 10-minute hold with countdown, confirmation, reservation lists, cancellation with refund preview (HTL-16 to HTL-18, HTL-20, HTL-21).
  - `/dashboard/hotel`: the moderator's profile, times, photos and cancellation tiers; `rooms`, `status`, `reservations` and `reviews` tabs (HTL-01, HTL-03 to HTL-06, HTL-08 to HTL-10, HTL-22, GEN-08).
  - Other features can reuse `<HotelSearchResults cityId checkIn checkOut />` (ITN-25).

## Payments & Refunds (Member 5)

- **Payments** (`/api/payments`): Accept booking policies (PAY-01), create a payment 
  and Stripe PaymentIntent for a flight or hotel booking (PAY-02), retry a failed 
  payment (PAY-03), get a payment by id. Stripe webhook (`/api/payments/webhook`) 
  confirms bookings on successful payment and never trusts client-reported status.
- **Refunds** (`/api/refunds`): Get a refund by id (PAY-04). Refunds are issued 
  automatically on booking cancellation, respecting each booking's cancellation-tier 
  policy, and never require manual admin action.
- **Bonus, flight-change payments** (FLT-27 payment integration): 
  `POST /api/payments/flight-change` pays the fare difference when a confirmed flight 
  booking is changed to a pricier flight. A fare drop refunds automatically with no 
  payment step. An abandoned or expired pending change cancels its Stripe PaymentIntent. 
  Cancelling a booking with more than one payment (an original payment plus one or more 
  flight-change payments) splits the refund across all of them correctly.
- **Idempotency**: all Stripe PaymentIntent/Refund calls use per-flow idempotency keys 
  to prevent duplicate charges or refunds on retry or webhook redelivery.

### Frontend & Integration (Milestone 2)
- **Checkout Flow (`/checkout/[type]/[id]`)**: 
  - Displays provider policies (cancellation/baggage/hotel rules) with a mandatory "I accept" checkbox.
  - Integrates Stripe Elements for secure card entry (no card data hits the backend).
  - Shows a live 10-minute hold countdown and handles expired holds.
  - Provides a result page that polls the backend until the webhook confirms the booking.
- **Payments & Refunds**: 
  - Payment details page (`/payments/[id]`).
  - Exported `<RefundStatusBadge />` (shows Pending, Refunded, Failed) used across flight and hotel booking pages.
- **Reviews (`/hotels/[id]`)**: 
  - Exported `<ReviewForm />` and `<HotelReviews />` for Member 4's hotel details page.
  - Allows one rating (1-5) and a 1000-char review per Completed reservation, with edit/delete functionality and average rating recalculation.
- **Admin Dashboard (`/dashboard/admin`)**:
  - **Accounts**: Table with search, role/status filters, and pagination. Suspend/reactivate buttons, and password reset.
  - **Providers**: Create airlines and hotels, create moderators tied to them, and deactivate/reactivate.
  - **Bookings**: Read-only list of all flight and hotel bookings with type/status/date filters.
  - **Reports & Audit**: Quick links to Member 7's admin pages.
- **Cross-Team Testing (T5)**: Tested the Itineraries and Budgeting module (Member 6) during final QA. Verified day reordering, budget conversions, image uploads, PDF exports, and public cloning.

## Itineraries, Activities & Integration (Member 6)

### Backend API (Milestone 1)
- **Itinerary CRUD** (`/api/itineraries`): Create, list, edit, and delete itineraries (ITN-01, ITN-03). Private by default. Enforces strict ownership (non-owners get 404).
- **Days Management** (`/api/itineraries/:id/days`): Add days (max 60), edit city/notes, delete days (auto-renumbers), and reorder days (ITN-05, 07, 08). Calendar dates are automatically calculated based on the itinerary start date.
- **Grouping & Budget Subtotals** (ITN-09): Groups consecutive days in the same city and calculates `groupDayCount` and `groupBudgetSubtotal` by integrating with Member 3's `ItineraryBudgetService`.
- **Activities** (`/api/itineraries/:id/days/:dayId/activities`): Add, edit, and delete activities with optional costs (ITN-10). Requires a currency if a cost is provided.
- **Images** (`/api/itineraries/:id/days/:dayId/activities/:activityId/images`): Upload and remove JPG/PNG images for activities (ITN-12, GEN-08).
- **Integration Search**:
  - `GET /api/itineraries/:id/flights`: Search flights from Day 1's city, calculating round-trip default dates (ITN-26).
  - `GET /api/itineraries/:id/hotels`: Search hotels for a specific contiguous city group's dates (ITN-25).
- **Admin Moderation**: Added the `isHidden` boolean field (default false) to the Itinerary schema for Member 7's admin dashboard (GEN-10).

### Frontend (Milestone 2)
- **My Itineraries (`/itineraries`)**: Dynamic SSR page with pagination, empty states, and API integration to list, create, and delete private trips (ITN-01, ITN-03).
- **Itinerary Editor (`/itineraries/[id]/edit`)**: A massive interactive Client Component featuring:
  - Day management (add, delete, reorder using Up/Down buttons for ITN-08).
  - Visual grouping of consecutive same-city days (ITN-09).
  - Full Activity CRUD with optional image uploads using Member 1's shared `<ImageUploader />` (ITN-10, ITN-12).
  - Daily Budget and Transport cost forms, dynamically recalculating the Trip Budget Summary via Member 3's backend (ITN-14, ITN-16, ITN-18).
  - A Public/Private visibility toggle (ITN-20).
  - Mobile-responsive layout (GEN-16) and an **Export PDF** button (ITN-28 Bonus).
- **Integration Pages**: 
  - `/itineraries/[id]/hotels`: Reuses Member 4's `<HotelSearchResults />`.
  - `/itineraries/[id]/flights`: Reuses Member 2's `<AirportPicker />` to search flights.
- **Public Explore (`/explore` & `/explore/[id]`)**: 
  - Dynamic SSR search page for public itineraries (ITN-21).
  - ISR read-only detail page to view public trips.
  - Implemented the **Clone** feature to copy a public trip into the user's private account.
- **Shared Components Built**: 
  - `<ItineraryCard />`: Upgraded to support a `variant="public"` prop (used by Member 7 on the Author Page).
  - `<CloneButton />`
  - `<AdminModerationButtons />`: A reusable UI component for direct admin hiding/deleting across posts, comments, and itineraries (GEN-10).

### Cross-Team Bug Fixes (Final T6 Testing)
During final testing, Member 6 was assigned to test the Blog/Community module (Member 7) and ended up taking over and fixing all 9 major bugs found:
- Fixed the image uploader to correctly support up to 5 images and handle removals (BLG-10).
- Added frontend ownership checks so users cannot edit other users' posts (BLG-04).
- Fixed guest redirects (`returnTo`) for comments and reports (ACC-10).
- Fixed the Author Profile page to correctly fetch and filter public itineraries using the new `variant="public"` card (BLG-12).
- Added direct Admin Hide/Delete buttons to posts, comments, and itineraries (GEN-10).
- Fixed the backend data consistency bug where admin comment deletion did not decrement the Post's `commentCount` (GEN-10).
- Updated the backend to hide deactivated users' posts from the public feed and mask their names as "Deleted user" in comments (ACC-12).
- Fixed the "Attach Itinerary" dropdown on the Edit Post page (BLG-13).
- Added the missing Favourite/Save button to public itineraries (BON-02).


## Blog and Community (Member 7)

- **Posts** (`/api/posts`): Create a post (BLG-01), get published posts with pagination/tag/keyword search (BLG-02), get own posts including drafts (BLG-03), update/delete own posts (BLG-04).
- **Comments** (`/api/posts/:id/comments`, `/api/comments`): Add a comment (BLG-05), edit/delete own comments (BLG-07).
- **Likes** (`/api/posts/:id/like`): Like/unlike a post (BLG-06).
- **Tags** (`/api/tags/:tag/posts`): Get posts by tag (BLG-08).
- **Rules**: Max 5 tags per post (max 30 chars each). Interaction score determines search ranking. Ownership checks prevent editing others' content.
- **Authors** (`/api/authors/:id`): Public author page with name, join date, published posts, and public itineraries (BLG-12).
- **Images** (`/api/posts/:id/images`): Upload/delete images for a post (GEN-08, BLG-10). Max 5 JPG/PNG images, 5MB each. Shared `UploadsService` is available for other modules.
- **Reports & Moderation** (`/api/reports`, `/api/admin/reports`): Users can report content once (GEN-09). Admins can view open reports and resolve them by dismissing, hiding, or deleting the content (GEN-10). Admin actions are audited (GEN-07) and authors are notified.
- **Bonus (BLG-13)**: Attach an itinerary to a post (`PATCH /api/posts/:id/itinerary`).

### Frontend & Integration (Milestone 2)
- **Blog Pages**: 
  - `/blog` (Dynamic SSR with tag filter and search) (BLG-02, BLG-09).
  - `/blog/[id]` (ISR post detail with images, likes, comments, metadata) (BLG-02, BLG-05, BLG-06).
  - `/tags/[tag]` (Filtered view of all posts with a specific tag) (BLG-08).
  - `/authors/[id]` (Author profile with their posts and public itineraries) (BLG-12).
- **Post Management**: 
  - `/my/posts` (dashboard with drafts/published, hover tooltips, solid SVG icons) (BLG-03).
  - `/my/posts/create` and `/my/posts/[id]/edit` (with tag management, image uploads via shared `<ImageUploader />`, and itinerary attachment) (BLG-01, BLG-04, BLG-08, BLG-10).
- **Moderation & Reporting**: 
  - Exported `<ReportButton />` used across posts, comments, reviews, and itineraries (GEN-09).
  - Admin dashboard pages for Reports (`/dashboard/admin/reports`) with custom confirmation modals, and Audit Logs (`/dashboard/admin/audit-logs`) (GEN-07, GEN-10).
- **Bonus (BON-02)**: Built the Favourites page (`/favourites`) and the reusable `<FavouriteButton />` used on hotels and public itineraries.
- **Cross-Team Testing (T7)**: Tested the Accounts, Auth, Profile, and Notifications modules (Member 1) during final QA. Verified registration, lockouts, email verification, forced password changes, and role-based redirects.

