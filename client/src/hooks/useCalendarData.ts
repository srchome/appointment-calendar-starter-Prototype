import { useEffect, useRef, useState } from "react";
import axios from "axios";
import tippy from "tippy.js";

const serviceColors: Record<string, string> = {
  Haircut: "#A7C7E7",
  "Hair Dye": "#D7BCE8",
  Massage: "#C9E4C5",
  "Hair Style": "#FFE1A8",
  Facial: "#FFB5C2",
  Default: "#E5E7EB",
};

export const useCalendarData = () => {
  const calendarRef = useRef<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<any[]>([]);
  const [stylists, setStylists] = useState<string[]>([
    "Mr. Samuel",
    "Rachel",
    "Aarav",
    "Emily",
    "Jordan",
    "Sophia",
    "Unassigned",
  ]);

  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);

  // ✅ Fetch all appointments
  const fetchAppointments = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/appointments");
      const mapped = res.data.map((item: any) => {
        const colorKey =
          Object.keys(serviceColors).find(
            (key) => key.toLowerCase() === (item.service || "").toLowerCase()
          ) || "Default";
        return {
          id: item.id,
          title: `${item.name} - ${item.service}`,
          start: item.start_date,
          end: item.end_date,
          resourceId: item.stylist || "Unassigned",
          stylist: item.stylist,
          service: item.service,
          name: item.name,
          phone: item.phone || "",
          email: item.email || "",
          special_request: item.special_request || "",
          backgroundColor: serviceColors[colorKey],
          borderColor: "#fff",
        };
      });
      setEvents(mapped);
      setFilteredEvents(mapped);
    } catch (err) {
      console.error("Error fetching appointments:", err);
    }
  };

  // ✅ Save or update appointment
  const handleSaveAppointment = async (data: any) => {
    try {
      const payload = {
        name: data.name?.trim(),
        phone: data.phone?.trim(),
        email: data.email?.trim(),
        service: data.service?.trim(),
        stylist: data.stylist?.trim(),
        special_request: data.special_request?.trim() || "",
        start_date: new Date(data.start_date).toISOString(),
        end_date: new Date(data.end_date).toISOString(),
      };

      if (data.id) {
        await axios.put(
          `http://localhost:5000/api/appointments/${data.id}`,
          payload
        );
      } else {
        await axios.post("http://localhost:5000/api/appointments", payload);
      }
      await fetchAppointments();
    } catch (err) {
      console.error("Error saving appointment:", err);
    }
  };

  // ✅ Delete appointment
  const handleDeleteAppointment = async (id: string) => {
    try {
      await axios.delete(`http://localhost:5000/api/appointments/${id}`);
      await fetchAppointments();
    } catch (err) {
      console.error("Error deleting appointment:", err);
    }
  };

  // ✅ Edit appointment (fixes blank form issue)
  const handleEventClick = (info: any) => {
    const ev = info.event.extendedProps;
    setSelectedEvent({
      id: info.event.id,
      name: ev.name || "",
      phone: ev.phone || "",
      email: ev.email || "",
      service: ev.service || "",
      stylist: ev.stylist || "",
      start_date: new Date(info.event.start!),
      end_date: new Date(info.event.end!),
      special_request: ev.special_request || "",
    });
  };

  // ✅ Tooltip (now includes all fields)
  const eventDidMount = (info: any) => {
    if (info.el._tippy) info.el._tippy.destroy();
    const ev = info.event.extendedProps;

    const tooltip = `
      <strong>${ev.name || "No Name"}</strong><br/>
      Service: ${ev.service || "N/A"}<br/>
      Stylist: ${ev.stylist || "N/A"}<br/>
      📞 ${ev.phone || "N/A"}<br/>
      ✉️ ${ev.email || "N/A"}<br/>
      ${ev.special_request ? `💬 ${ev.special_request}` : ""}
    `;

    tippy(info.el, {
      content: tooltip,
      allowHTML: true,
      theme: "light-border",
      placement: "top",
    });
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  return {
    calendarRef,
    events,
    filteredEvents,
    stylists,
    selectedEvent,
    setSelectedEvent,
    fetchAppointments,
    handleSaveAppointment,
    handleDeleteAppointment,
    handleEventClick,
    eventDidMount,
  };
};
