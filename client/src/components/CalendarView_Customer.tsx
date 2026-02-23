import { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimeGridPlugin from "@fullcalendar/resource-timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import { saveBooking } from "../api/booking";
import { useCalendarData } from "../hooks/useCalendarData";
import AppointmentModal from "./AppointmentModal";
import axios from "axios";
import { CalendarApi } from "@fullcalendar/core";
export default function CalendarView_Customer() {
  
const calendarRef = useRef<CalendarApi | null>(null);

  // @ts-ignore
  //const calendarRef = useRef<FullCalendar | null>(null);
  const {
    stylists,
    activeServices,
    events,
    fetchAppointments,
    handleSaveAppointment,
    selectedEvent,
    setSelectedEvent, 
  } = useCalendarData();

  const [localEvents, setLocalEvents] = useState<any[]>(events);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const chatRef = useRef<HTMLDivElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  //const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<{ start_date: Date; end_date: Date } | null>(null);


  useEffect(() => setLocalEvents(events), [events]);

  const { messages, isListening, startListening, stopListening } = useVoiceAssistant({
    stylists,
    activeServices,
    onBookingConfirmed: async (data) => {
      const payload = {
        ...data,
        start_date: new Date(data.date).toISOString(),
        end_date: new Date(
          new Date(data.date).getTime() + 60 * 60 * 1000
        ).toISOString(),
      };
      await saveBooking(payload);
      await fetchAppointments(); // refresh bookings
    },
  });

  // Manual booking slot select
  const handleDateSelect = (info: any) => {
  const now = new Date();
  if (info.start < now) return;

  const resourceId = info.resource?.id || "Unassigned";

  const overlaps = events.some((e) => {
    if (e.resourceId !== resourceId) return false;
    const startA = new Date(e.start).getTime();
    const endA = new Date(e.end).getTime();
    const startB = info.start.getTime();
    const endB = info.end.getTime();
    return startA < endB && endA > startB;
  });

  if (overlaps) {
    alert("That slot is already booked for this stylist.");
    return;
  }
  const stylist = info.resource?.id || "Unassigned";
  
  // Prefill stylist and times before opening modal
  setSelectedEvent({
    id: null,
    name: "",
    service: "",
    stylist,
    special_request: "",
  });
  setSelectedDate({ start_date: info.start, end_date: info.end });
  setIsModalOpen(true);
};



  const handleSaveAppointmentLocal = async (data: any) => {
    //await handleSaveAppointment(data);
    const fixedData = {
      ...data,
      start_date: new Date(data.start_date).toISOString(),
      end_date: new Date(data.end_date).toISOString(),
    };
    //console.log("DATA being sent:", fixedData);
    await handleSaveAppointment(fixedData);

    await fetchAppointments();
    setIsModalOpen(false);
  };

  const getPastOverlayEvents = () => [];

  // Toggle chat visibility
  useEffect(() => {
    if (isListening) setIsCollapsed(false);
    else setTimeout(() => setIsCollapsed(true), 600);
  }, [isListening]);

  // Auto scroll chat to bottom
  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  // Event content styling
  const renderEventContent = (eventInfo: any) => {
    return (
      <div
        style={{
          backgroundColor: "#fbbf24",
          color: "#78350f",
          border: "1px solid #b45309",
          borderRadius: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        Booked
      </div>
    );
  };

  return (
    <div className="relative h-full bg-white rounded-2xl shadow-soft overflow-visible">
      {/* Legend */}
      <div className="flex justify-center gap-6 mb-4 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-white border border-green-500 rounded" />
          <span className="text-sm font-medium text-gray-700">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-amber-200 border border-amber-600 rounded" />
          <span className="text-sm font-medium text-gray-700">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded" />
          <span className="text-sm font-medium text-gray-700">Past Time</span>
        </div>
      </div>

      {/* Calendar */}
      <FullCalendar
        ref={calendarRef}
        plugins={[resourceTimeGridPlugin, interactionPlugin]}
        initialView="resourceTimeGridDay"
        timeZone="local"
        height="85vh"
        resources={stylists.map((s) => ({ id: s, title: s }))}
        selectable
        select={handleDateSelect}
        events={[
          ...localEvents.map((e) => ({
            ...e,
            title: "Booked",
            backgroundColor: "#fbbf24",
            borderColor: "#b45309",
            isTemporary: false,
          })),
          ...getPastOverlayEvents(),
        ]}
        eventContent={renderEventContent}
      />

      {/* Appointment Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAppointmentLocal}
        existingData={{
          id: null,
          stylist: selectedEvent?.stylist || "Unassigned",
          start_date: selectedDate?.start_date || null,
          end_date: selectedDate?.end_date || null,
        }}
        prefillDate={
          selectedDate
            ? {
                start_date: selectedDate.start_date,
                end_date: selectedDate.end_date,
              }
            : undefined
        }
        stylists={stylists}
        services={activeServices}
      />

     {/* Floating Voice Assistant */}
      <div
        className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end space-y-3"
        style={{ pointerEvents: "auto", position: "fixed" }}
      >
        {!isCollapsed && (
          <div
            ref={chatRef}
            className="bg-white border border-gray-300 shadow-lg rounded-2xl w-80 max-h-80 overflow-y-auto p-3 transition-all duration-300"
          >
            {messages.length === 0 && (
              <p className="text-sm text-gray-500 italic text-center">
                Voice assistant active
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`my-1 ${
                  m.sender === "bot"
                    ? "bg-gray-100 text-gray-800 self-start"
                    : "bg-blue-500 text-white self-end text-right"
                } px-3 py-2 rounded-2xl text-sm max-w-[85%]`}
              >
                {m.text}
              </div>
            ))}
          </div>
        )}

        <button
          onClick={isListening ? stopListening : startListening}
          className={`p-5 rounded-full shadow-xl border-4 transition-all duration-200 ${
            isListening
              ? "bg-red-500 animate-[pulse-glow_1.5s_ease-in-out_infinite]"
              : "bg-blue-500 hover:bg-blue-600"
          } text-white text-3xl`}
          aria-label="Voice Assistant Microphone"
        >
          🎤
        </button>
      </div>
    </div>
  );
}
