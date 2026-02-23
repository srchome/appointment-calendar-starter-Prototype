import React, { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimeGridPlugin from "@fullcalendar/resource-timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useCalendarData } from "../hooks/useCalendarData";
import useVoiceAssistant from "../hooks/useVoiceAssistant";

const formatForInput = (date: any) => {
  if (!date) return "";
  const d = new Date(date);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
};

const serviceColors: Record<string, string> = {
  Haircut: "#A7C7E7",
  Massage: "#C9E4C5",
  "Hair Dye": "#D7BCE8",
  "Hair Style": "#FFE1A8",
  Facial: "#FFB5C2",
  Default: "#E5E7EB",
};

const CalendarView_Salon: React.FC = () => {
  const {
    calendarRef,
    filteredEvents,
    stylists,
    selectedEvent,
    setSelectedEvent,
    handleEventClick,
    handleSaveAppointment,
    handleDeleteAppointment,
    eventDidMount,
  } = useCalendarData();

  const [isLeftOpen, setIsLeftOpen] = useState(false);
  const [isRightOpen, setIsRightOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedStylist, setSelectedStylist] = useState<string>("All Staff");
  const [currentView, setCurrentView] = useState<string>("day");
  const [userInput, setUserInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    setMessages,
    isListening,
    startListening,
    stopListening,
    handleVoiceInput,
  } = useVoiceAssistant({
    stylists,
    activeServices: Object.keys(serviceColors),
    onBookingConfirmed: async (data) => {
      const payload = {
        ...data,
        start_date: new Date(data.date).toISOString(),
        end_date: new Date(
          new Date(data.date).getTime() + 60 * 60 * 1000
        ).toISOString(),
      };
      await handleSaveAppointment(payload);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleDatesSet = (arg: any) => {
    const newDate = new Date(arg.start);
    if (newDate.toDateString() !== currentDate.toDateString())
      setCurrentDate(newDate);
  };

  const handleDateClick = (info: any) => {
    const now = new Date();
    if (new Date(info.date) < now) {
      alert("You cannot create appointments in the past.");
      return;
    }
    const start = new Date(info.date);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    setSelectedEvent({
      name: "",
      phone: "",
      email: "",
      service: "",
      stylist: info.resource?.id || "",
      start_date: start,
      end_date: end,
      special_request: "",
    });
    setIsLeftOpen(true);
  };

  const handleSave = async () => {
    if (!selectedEvent) return;
    const startTime = new Date(selectedEvent.start_date);
    if (startTime < new Date()) {
      alert("You cannot save or edit appointments in the past.");
      return;
    }
    await handleSaveAppointment(selectedEvent);
    setIsLeftOpen(false);
  };

  const handleUserSend = async () => {
    if (!userInput.trim()) return;
    const msg = { sender: "user", text: userInput.trim() };
    setMessages((prev) => [...prev, msg]);
    const reply = await handleVoiceInput(userInput.trim(), "text");
    if (reply && reply.text) {
      setMessages((prev) => [...prev, { sender: "bot", text: reply.text }]);
    }
    setUserInput("");
  };

  const visibleEvents =
    selectedStylist === "All Staff"
      ? filteredEvents
      : filteredEvents.filter((e) => e.stylist === selectedStylist);
  const visibleResources =
    selectedStylist === "All Staff"
      ? stylists.map((s) => ({ id: s, title: s }))
      : [{ id: selectedStylist, title: selectedStylist }];

  return (
    <div className="flex flex-1 h-[calc(100vh-70px)] bg-gray-50 overflow-hidden relative">
      {/* LEFT PANEL */}
      <div
        className={`fixed top-[70px] left-0 h-[calc(100vh-70px)] ${
          isLeftOpen ? "translate-x-0" : "-translate-x-full"
        } w-80 bg-white border-r shadow-md transform transition-transform duration-500 ease-in-out flex flex-col z-20`}
      >
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold text-indigo-600">
            {selectedEvent?.id ? "Edit Appointment" : "Add Appointment"}
          </h2>
          <button
            onClick={() => setIsLeftOpen(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="p-4 text-sm space-y-3 overflow-y-auto flex-1">
          {[
            { label: "Client Name", key: "name" },
            { label: "Phone", key: "phone" },
            { label: "Email", key: "email" },
          ].map(({ label, key }) => (
            <label key={key}>
              <span>{label}</span>
              <input
                className="w-full border rounded-md p-1 mt-1"
                value={(selectedEvent as any)?.[key] || ""}
                onChange={(e) =>
                  setSelectedEvent({ ...selectedEvent!, [key]: e.target.value })
                }
              />
            </label>
          ))}

          <label>
            <span>Service</span>
            <select
              className="w-full border rounded-md p-1 mt-1"
              value={selectedEvent?.service || ""}
              onChange={(e) =>
                setSelectedEvent({ ...selectedEvent!, service: e.target.value })
              }
            >
              <option value="">Select Service</option>
              {Object.keys(serviceColors).map((srv) => (
                <option key={srv}>{srv}</option>
              ))}
            </select>
          </label>

          <label>
            <span>Stylist</span>
            <select
              className="w-full border rounded-md p-1 mt-1"
              value={selectedEvent?.stylist || ""}
              onChange={(e) =>
                setSelectedEvent({ ...selectedEvent!, stylist: e.target.value })
              }
            >
              <option value="">Select Stylist</option>
              {stylists.map((sty) => (
                <option key={sty}>{sty}</option>
              ))}
            </select>
          </label>

          <label>
            <span>Start Time</span>
            <input
              type="datetime-local"
              step="900"
              min={formatForInput(new Date())}
              className="w-full border rounded-md p-1 mt-1"
              value={formatForInput(selectedEvent?.start_date)}
              onChange={(e) => {
                const start = new Date(e.target.value);
                const end = new Date(start.getTime() + 60 * 60 * 1000);
                setSelectedEvent({
                  ...selectedEvent!,
                  start_date: start,
                  end_date: end,
                });
              }}
            />
          </label>

          <label>
            <span>End Time</span>
            <input
              type="datetime-local"
              step="900"
              min={formatForInput(new Date())}
              className="w-full border rounded-md p-1 mt-1"
              value={formatForInput(selectedEvent?.end_date)}
              onChange={(e) =>
                setSelectedEvent({
                  ...selectedEvent!,
                  end_date: new Date(e.target.value),
                })
              }
            />
          </label>

          <label>
            <span>Special Request</span>
            <textarea
              className="w-full border rounded-md p-1 mt-1"
              value={selectedEvent?.special_request || ""}
              onChange={(e) =>
                setSelectedEvent({
                  ...selectedEvent!,
                  special_request: e.target.value,
                })
              }
            />
          </label>

          <button
            className="bg-indigo-600 text-white rounded-md py-2 w-full"
            onClick={handleSave}
          >
            Save Appointment
          </button>
          {selectedEvent?.id && (
            <button
              className="bg-red-500 text-white rounded-md py-2 w-full"
              onClick={async () => {
                await handleDeleteAppointment(selectedEvent.id);
                setIsLeftOpen(false);
              }}
            >
              Delete Appointment
            </button>
          )}
        </div>
      </div>

      {/* MAIN CALENDAR */}
      <div
        className={`flex-1 flex flex-col transition-all duration-500 ${
          isLeftOpen ? "ml-80" : ""
        } ${isRightOpen ? "mr-80" : ""}`}
      >
        <div className="flex justify-between px-6 py-3 bg-white border-b shadow-sm z-30 relative">
          <div className="flex gap-3">
            <select className="border rounded-md px-2 py-1">
              <option>Salon A</option>
            </select>
            <select
              className="border rounded-md px-2 py-1"
              value={selectedStylist}
              onChange={(e) => setSelectedStylist(e.target.value)}
            >
              <option>All Staff</option>
              {stylists.map((sty) => (
                <option key={sty}>{sty}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => calendarRef.current?.getApi().prev()}>‹</button>
            <span className="text-indigo-700 font-semibold min-w-[180px] text-center">
              &lt;{" "}
              {currentDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}{" "}
              &gt;
            </span>
            <button onClick={() => calendarRef.current?.getApi().next()}>›</button>
            <button onClick={() => calendarRef.current?.getApi().today()}>
              Today
            </button>
            <select
              value={currentView}
              onChange={(e) => setCurrentView(e.target.value)}
              className="border rounded-md px-2 py-1"
            >
              <option value="day">1 day</option>
              <option value="week">1 week</option>
            </select>
          </div>
        </div>

        <FullCalendar
          ref={calendarRef}
          plugins={[resourceTimeGridPlugin, interactionPlugin]}
          initialView={
            currentView === "day" ? "resourceTimeGridDay" : "resourceTimeGridWeek"
          }
          headerToolbar={false}
          datesSet={handleDatesSet}
          selectable
          resources={visibleResources}
          events={visibleEvents.map((e) => ({
            ...e,
            backgroundColor:
              serviceColors[e.service as keyof typeof serviceColors] ||
              serviceColors.Default,
            textColor: "#fff",
            borderColor: "#fff",
          }))}
          dateClick={handleDateClick}
          eventClick={(info) => {
            handleEventClick(info);
            setIsLeftOpen(true);
          }}
          eventDidMount={eventDidMount}
          slotDuration="00:15:00"
          slotMinTime="06:00:00"
          slotMaxTime="22:00:00"
          height="100%"
          validRange={{ start: new Date() }}
        />
      </div>

      {/* RIGHT PANEL */}
      <div
        className={`fixed top-[70px] right-0 h-[calc(100vh-70px)] ${
          isRightOpen ? "translate-x-0" : "translate-x-full"
        } w-80 bg-white border-l shadow-md transform transition-transform duration-500 ease-in-out flex flex-col z-20`}
      >
        <div className="flex justify-between items-center p-4 border-b bg-white">
          <h2 className="text-lg font-semibold text-indigo-600">Assistant</h2>
          <button
            onClick={() => setIsRightOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.length === 0 ? (
            <p className="text-gray-400 text-center">
              Hi! I can help you book appointments.
            </p>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded-xl max-w-[85%] shadow-sm ${
                  m.sender === "user"
                    ? "bg-[#E6D6FF] ml-auto text-gray-900"
                    : "bg-[#F3E8FF] text-gray-800"
                }`}
              >
                {m.text}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t p-3 bg-white">
          <div className="flex items-center bg-white rounded-full shadow-inner px-3 py-2 border">
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 bg-transparent focus:outline-none text-sm text-gray-700"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleUserSend()}
            />
            <button
              onClick={() => (isListening ? stopListening() : startListening())}
              className={`ml-2 w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-300 ${
                isListening
                  ? "bg-red-500 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              🎤
            </button>
            <button
              onClick={handleUserSend}
              className="ml-2 text-indigo-600 hover:text-indigo-800"
            >
              ➤
            </button>
          </div>
        </div>
      </div>

      {/* Assistant Toggle */}
      <button
        className="fixed top-1/2 right-0 transform -translate-y-1/2 bg-indigo-600 text-white px-2 py-1 rounded-l-md shadow-md hover:bg-indigo-700 z-30"
        onClick={() => setIsRightOpen((prev) => !prev)}
      >
        {isRightOpen ? ">" : "<"}
      </button>
    </div>
  );
};

export default CalendarView_Salon;
