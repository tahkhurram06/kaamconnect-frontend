# Notes for the backend developer

The frontend is finished and runs on LocalStorage. Everything it reads or writes goes through ONE file:
`src/context/AppContext.jsx` (state in `db`, actions on the object `A`). To connect a real backend,
replace the body of each action with an API call and load `db` from the server. The pages do not need to change.

## Data shapes (see `src/data/seed.js` for full examples)
- **User**: id, role (customer | worker | driver | admin), name, email, phone, address, gender, blocked, available, joinedAt,
  savedAddresses[{id,label,address}], vehicle{type,reg,capacity} (drivers),
  verification{status: Not Submitted | Pending Review | Verified | Rejected, submittedAt, note, data{fullName,cnic,phone,address,licence,vehicleReg,vehicleType,selfie,cnicFront,cnicBack,vehiclePhotos}}
- **Booking**: id (KC-1001), customerId, pickup, pickupFloor, dropoff, dropFloor, distanceKm, houseSize, services[ids], femaleOnly, date, time,
  inventory[{name,category,qty,fragile,units,boxes}], vehicle, workersNeeded, estimate{lines[{label,amount}],subtotal,fee,total},
  status (Pending | Confirmed | Assigned | In Progress | Completed | Cancelled), workers[userIds], driverId, declined[userIds], reviewed, createdAt
- **Item** (one QR tag per unit): id (KC-1001-01), bookingId, name, category, fragile, stage 0..3 (Not Packed, Packed, Loaded, Delivered),
  damage{status: Reported | Under Review | Resolved | Rejected, note, before, after, reportedAt} | null
- **Review**: id, bookingId, toId, fromName, stars 1-5, comment, at
- **Notification**: id, userId, title, body, read, at
- **Complaint**: id, userId, bookingId|null, subject, message, status (Open | In Review | Resolved), at
- **Message** (contact form): id, name, email, message, at
- **Service**: id, name, price, active, desc. **Settings**: platformFeePct, perKm

## Action to endpoint map (suggested)
| Frontend action | Suggested endpoint |
|---|---|
| login / signup / logout | POST /auth/login, /auth/signup, /auth/logout |
| updateUser, toggleBlock | PATCH /users/:id, POST /users/:id/block (admin) |
| addAddress / removeAddress | POST/DELETE /users/me/addresses |
| createBooking | POST /bookings (server recomputes estimate and creates items) |
| setBookingStatus | PATCH /bookings/:id/status |
| assign (admin) | POST /bookings/:id/assign {workers[], driverId} |
| acceptJob / rejectJob | POST /bookings/:id/accept, /decline |
| addReview | POST /bookings/:id/reviews |
| updateItem (stage) | PATCH /items/:id |
| reportDamage | POST /items/:id/damage (multipart for photos) |
| submitVerification / reviewVerification | POST /verification, POST /verification/:userId/review (admin) |
| addComplaint / updateComplaint | POST /complaints, PATCH /complaints/:id (admin) |
| addMessage | POST /contact |
| markRead / markAllRead / broadcast | PATCH /notifications/:id, POST /notifications/read-all, POST /notifications/broadcast (admin) |
| updateService / updateSettings | PATCH /services/:id, PATCH /settings (admin) |

## Things the server must own (the frontend only simulates them)
- **Authentication and roles**: logins are checked in the browser against salted SHA-256 hashes kept in LocalStorage (customers/partners) and in `src/data/admins.js` (founders). This only hides passwords; it is not server security. Use real auth (bcrypt/argon2, tokens) and enforce roles on every endpoint. Route guards in `components/Role.jsx` are UI only. The admin screen lives at `/staff`; keep it unlinked and protect it server-side.
- **Price estimate**: calculated in `src/services/pricing.js`. Recompute on the server and ignore client totals.
- **Notifications**: created inside the frontend by the `note()` helper. Create them server-side on each event.
- **Images**: photos are stored as small base64 strings. Switch to file upload and store URLs.
- **Privacy**: workers only see the area (before the first comma) until they accept a job; customer phone is shown only to assigned partners and admin. Keep this rule in the API.
- **Verification**: no real CNIC or licence check happens in the frontend.
- **Role names**: internal keys are customer | worker | driver | admin. The UI shows worker as "Crew Member" (`ROLE_LABEL`).
- **Loading states**: `hooks/useFakeLoad.js` is a placeholder delay. Replace with real loading flags.
