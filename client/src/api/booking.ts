// --- booking.ts ---
// Handles API requests related to appointments / bookings

import axios from "axios";

const BASE_URL = "http://localhost:5000/api/appointments";

export const saveBooking = async (data: any) => {
  try {
    const res = await axios.post(BASE_URL, data);
    console.log("Booking saved:", res.data);
    return res.data;
  } catch (err: any) {
    console.error("Error saving booking:", err.message || err);
    throw err;
  }
};

export const fetchBookings = async () => {
  try {
    const res = await axios.get(BASE_URL);
    return res.data;
  } catch (err: any) {
    console.error("Error fetching bookings:", err.message || err);
    return [];
  }
};
