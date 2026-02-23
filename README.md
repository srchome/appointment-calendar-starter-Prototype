# Appointment Calendar Starter

A full-stack appointment scheduling application built with **React**, **TypeScript**, **FullCalendar**, **Node.js**, and **Express**. It provides both client and owner (admin) views for managing appointments, stylists, and services in a salon-like environment.

---

## Overview

This project demonstrates a modern appointment booking system with two interfaces:

- **Stylist View** – for stylists to view their available slots and book appointments.
- **Owner View** – for salon owners to view all stylists, manage appointments, and filter by stylist or service.

The app integrates a RESTful backend API with a React frontend using FullCalendar for interactive scheduling.

---

## Features

- Two role-based calendar views (Stylist and Owner)
- Color-coded services and stylist filters
- Tooltips displaying detailed appointment information
- Appointment modal for adding, editing, and deleting bookings
- Real-time event refresh and tooltip updates
- Persistent data storage via a Node.js and Express backend
- Unit tests using **Vitest** and **React Testing Library**
- Modular hook-based architecture with shared state management

---

## Tech Stack

### Frontend
- **React (TypeScript)**
- **FullCalendar v6.1.10**
- **Tailwind CSS**
- **Axios**
- **Vite** for fast development build
- **Vitest** and **@testing-library/react** for testing

### Backend
- **Node.js**
- **Express**
- **PostgreSQL** (lightweight DB for persistence)
- **Axios** for client-server communication

---

## Folder Structure

Below is a simplified structure of the main project directories:

```
appointment-calendar-starter/
│
├── client/                     # Frontend application (React + Vite)
│   ├── src/
│   │   ├── _tests_/            # Vitest test files (in progress)
|   |   ├── api/
|   |   |   └── booking.ts
│   │   ├── components/         # React components
│   │   │   ├── AppointmentModal.tsx
|   |   |   ├── CalendarView_Customer.tsx
│   │   │   ├── CalendarView_Owner.tsx
│   │   │   ├── CalendarView_Stylist.tsx
│   │   ├── hooks/              # Reusable custom hooks
│   │   │   └── useCalendarData.ts
|   |   |   └── useVoiceAssistant.ts
|   |   ├── utils/
|   |   |   └── textHelpers.ts
│   │   ├── App.tsx             # Main React component
│   │   ├── main.tsx            # Entry point
│   │   ├── index.css           # Global CSS
│   │   ├── setupTests.ts       # Vitest setup
│   │   └── vite.config.ts      # Vite configuration
│   │
│   ├── package.json            # Client dependencies
│   └── vitest.config.ts        # Vitest configuration (in progress)
│
├── server/                     # Backend (Express + SQLite)
│   ├── routes/
│   │   └── appointments.js     # Appointment routes (CRUD operations)
│   ├── db.js                   # SQLite database connection
│   ├── server.js               # Express server entry
│   ├── test-db.js              # DB testing utilities (in progress)
│   └── .env                    # Environment variables
│
├── node_modules/
├── package.json                # Root-level project dependencies
├── package-lock.json
└── README.md                   # Project documentation
```

---

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/systemsofintelligence/Appointment-Calendar.git
cd appointment-calendar-starter
```

### 2. Install dependencies

Install dependencies for both the client and server:

```bash
cd client
npm install
cd ../server
npm install
```

### 3. Start the backend server

```bash
cd server
npm start
```

By default, the server runs on `http://localhost:5000`.

### 4. Start the frontend

```bash
cd client
npm run dev
```

The frontend runs on `http://localhost:5173`.

---

## Testing

The project uses **Vitest** and **React Testing Library** for unit tests.

To run all tests (still not complete):

```bash
cd client
npm test
```

---

## API Endpoints

| Method | Endpoint | Description |
|---------|-----------|-------------|
| GET     | `/api/appointments` | Fetch all appointments |
| POST    | `/api/appointments` | Create new appointment |
| PUT     | `/api/appointments/:id` | Update appointment |
| DELETE  | `/api/appointments/:id` | Delete appointment |

---

## Developer Notes

- Both views share logic via the `useCalendarData` hook.
- Tooltip updates are handled using `eventDidMount` and `reloadAppointments()`.
- Ensure the backend server is running before interacting with the calendar UI.
- Compatible with Node.js v18+ and npm v9+.

---

## License

This project is licensed under the MIT License.
