# Dining Reservation App

A full-stack dining reservation and live floor management app built with React, Tailwind CSS, Express, and MongoDB (Mongoose).

## Features
- **Guest Tab**: Pick a date, time slot, and party size to view available tables, select a table, and confirm a reservation.
- **Host Tab**: View live floor status (`Available`, `Reserved`, `Seated`) for any date and slot, mark parties as **Arrived**, or **Clear** tables (auto-refreshes every 5 seconds).
- **Double-Booking Prevention**: Enforced via a unique partial MongoDB index on `{ tableId, date, slot }` for `active: true` reservations, returning `409 Conflict` on duplicate bookings.

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI
npm run seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
