import React, { useState, useEffect } from "react";
import AppointmentModal from "../components/AppointmentModal";
import { useCalendarData } from "../hooks/useCalendarData";

// Pastel service colors
const serviceColors: Record<string, string> = {
  Haircut: "#F9C6C9",
  "Hair Dye": "#F6E2B3",
  Massage: "#C3E6CB",
  "Hair Style": "#BFD7ED",
  Facial: "#EAD1DC",
  Default: "#D6D6D6",
};

const CalendarView_Client: React.FC = () => {
  const {
    events,
    stylists,
    handleSaveAppointment,
  } = useCalendarData();

  const [selectedStylist, setSelectedStylist] = useState("All");
  const [selectedService, setSelectedService] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [prefillData, setPrefillData] = useState<any>(null);

  // Generate dummy available slots based on current events
  useEffect(() => {
    if (!selectedDate) return;
    const date = new Date(selectedDate);
    const slots: any[] = [];

    // salon open 9am–6pm every 1 hour
    for (let h = 9; h < 18; h++) {
      const start = new Date(date);
      start.setHours(h, 0, 0, 0);
      const end = new Date(date);
      end.setHours(h + 1, 0, 0, 0);

      stylists.forEach((sty) => {
        const overlaps = events.some(
          (e) =>
            e.resourceId === sty &&
            new Date(e.start) < end &&
            new Date(e.end) > start
        );
        if (!overlaps) {
          slots.push({ start, end, stylist: sty });
        }
      });
    }
    setAvailableSlots(slots);
  }, [selectedDate, stylists, events]);

  const handleBook = (slot: any) => {
    setPrefillData({
      start_date: slot.start,
      end_date: slot.end,
      stylist: slot.stylist,
    });
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Toolbar */}
      <div className="flex justify-between items-center p-4 bg-white border-b shadow-sm">
        <div className="flex gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded-md px-2 py-1"
          />
          <select
            className="border rounded-md px-2 py-1"
            value={selectedStylist}
            onChange={(e) => setSelectedStylist(e.target.value)}
          >
            <option value="All">All Stylists</option>
            {stylists.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="border rounded-md px-2 py-1"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
          >
            <option value="All">All Services</option>
            {Object.keys(serviceColors).map((srv) => (
              <option key={srv}>{srv}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Slots */}
      <div className="p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 overflow-y-auto">
        {selectedDate ? (
          availableSlots
            .filter(
              (s) =>
                selectedStylist === "All" || s.stylist === selectedStylist
            )
            .map((slot, i) => (
              <div
                key={i}
                className="bg-white p-4 rounded-lg shadow-sm border hover:shadow-md transition"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-indigo-600">
                    {slot.stylist}
                  </h3>
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor:
                        serviceColors[selectedService] || serviceColors.Default,
                    }}
                  ></span>
                </div>
                <p className="text-sm text-gray-700">
                  {slot.start.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  –{" "}
                  {slot.end.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <button
                  onClick={() => handleBook(slot)}
                  className="mt-3 w-full py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Book Now
                </button>
              </div>
            ))
        ) : (
          <div className="text-gray-500 text-center col-span-full mt-10">
            Please select a date to view available slots.
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAppointment}
        prefillDate={prefillData || undefined}
        stylists={stylists}
        services={Object.keys(serviceColors)}
      />
    </div>
  );
};

export default CalendarView_Client;
