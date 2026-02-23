import express from 'express';
import { pool } from '../db.js';
import ics from "ics";

// Basic validation patterns
const phoneRegex = /^[0-9+\-()\s]{7,20}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const router = express.Router();

/**
 * Columns used:
 *  - id (serial pk)
 *  - name (varchar)
 *  - service (varchar)
 *  - start_date (timestamptz)
 *  - end_date (timestamptz)
 *  - stylist (varchar)
 *  - special_request (text)
 */

// List all appointments
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, service, phone, email, start_date, end_date, stylist, special_request
       FROM appointments
       ORDER BY start_date ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching appointments:", err);
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

// Create new appointment
router.post("/", async (req, res) => {
  try {
    const { name, service, start_date, end_date, stylist, special_request, phone, email } = req.body;

    if (!name || !service || !start_date || !end_date || !stylist || !phone) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ error: "Invalid phone number format." });
    }

    if (email && !emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    const newAppt = await pool.query(
      `INSERT INTO appointments 
       (name, service, start_date, end_date, stylist, special_request, phone, email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, service, start_date, end_date, stylist, special_request, phone, email]
    );

    res.json(newAppt.rows[0]);
  } catch (err) {
    console.error("Error creating appointment:", err.message);
    res.status(500).send("Server error.");
  }
});


// Update appointment
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, service, start_date, end_date, stylist, special_request, phone, email } = req.body;

    if (!phone) {
      return res.status(400).json({ error: "Phone number is required." });
    }

    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ error: "Invalid phone number format." });
    }

    if (email && !emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    const result = await pool.query(
      `UPDATE appointments
       SET name=$1, service=$2, start_date=$3, end_date=$4, stylist=$5, special_request=$6, phone=$7, email=$8
       WHERE id=$9 RETURNING *`,
      [name, service, start_date, end_date, stylist, special_request, phone, email, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: "Appointment not found." });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating appointment:", err.message);
    res.status(500).send("Server error.");
  }
});


// Delete appointment
router.delete('/:id', async (req, res) => {
  try {
    await pool.query(`DELETE FROM appointments WHERE id=$1`, [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error("Error deleting appointment:", err);
    res.status(500).json({ error: "Failed to delete appointment" });
  }
});

// Export all appointments as .ics file
router.get("/export-ics", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, service, start_date, end_date, stylist, special_request
       FROM appointments
       ORDER BY start_date ASC`
    );

    const events = rows.map((a) => ({
      start: [
        new Date(a.start_date).getFullYear(),
        new Date(a.start_date).getMonth() + 1,
        new Date(a.start_date).getDate(),
        new Date(a.start_date).getHours(),
        new Date(a.start_date).getMinutes(),
      ],
      end: [
        new Date(a.end_date).getFullYear(),
        new Date(a.end_date).getMonth() + 1,
        new Date(a.end_date).getDate(),
        new Date(a.end_date).getHours(),
        new Date(a.end_date).getMinutes(),
      ],
      title: `${a.name} - ${a.service}`,
      description: a.special_request || "",
      location: "Zarlini Salon",
      organizer: { name: "Zarlini Salon", email: "info@zarlini.com" },
    }));

    const { error, value } = ics.createEvents(events);

    if (error) {
      console.error("ICS generation error:", error);
      return res.status(500).send("Failed to generate calendar export");
    }

    res.setHeader("Content-Type", "text/calendar");
    res.setHeader("Content-Disposition", "attachment; filename=zarlini-appointments.ics");
    res.send(value);
  } catch (err) {
    console.error("Error exporting appointments:", err);
    res.status(500).json({ error: "Failed to export appointments" });
  }
});
export default router;
