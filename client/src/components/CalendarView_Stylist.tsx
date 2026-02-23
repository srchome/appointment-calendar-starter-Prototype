import React from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import AppointmentModal from "./AppointmentModal";
import { useCalendarData } from "../hooks/useCalendarData";
import type { EventSourceInput } from "@fullcalendar/core";

const CalendarView_Stylist: React.FC = () => {
  const {
    calendarRef,
    filteredEvents,
    stylists,
    selectedStylist,
    setSelectedStylist,

    // service chips
    activeServices,
    toggleServiceFilter,
    serviceColors,

    // modal + selection
    isModalOpen,
    setIsModalOpen,
    selectedEvent,
    selectedDate,

    // handlers
    handleSelect,
    handleEventClick,
    handleSaveAppointment,
    handleDeleteAppointment,

    // tooltip
    eventDidMount,
    getPastOverlayEvents,
  } = useCalendarData();

  return (
    <div className="p-6 bg-white rounded-2xl shadow-soft">
      {/* Filters */}
      <div className="flex flex-wrap justify-center items-center gap-4 mb-4">
        <div>
          <label className="text-gray-700 font-semibold min-w-[70px] text-left sm:text-right">Stylist</label>
          <select
            className="border p-2 rounded-md"
            value={selectedStylist}
            onChange={(e) => setSelectedStylist(e.target.value)}
          >
            <option value="All">All</option>
            {stylists.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Legend with service chips */}
        <div className="flex flex-wrap justify-center items-center gap-3">
          <button
            onClick={() => toggleServiceFilter("All" as any)} // clears
            className={`flex items-center space-x-2 border rounded-full px-3 py-1 text-sm font-medium transition ${
              activeServices.length === 0 ? "border-indigo-600 bg-indigo-50" : "border-gray-200 hover:bg-gray-100"
            }`}
          >
            <span className="w-4 h-4 rounded bg-gray-400" />
            <span>All</span>
          </button>
          {Object.entries(serviceColors).map(([service, color]) => (
            <button
              key={service}
              onClick={() => toggleServiceFilter(service)}
              className={`flex items-center space-x-2 border rounded-full px-3 py-1 text-sm font-medium transition ${
                activeServices.includes(service) ? "border-indigo-600 bg-indigo-50" : "border-gray-200 hover:bg-gray-100"
              }`}
            >
              <span className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
              <span>{service}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Calendar */}
      <FullCalendar
        key={filteredEvents.length}
        ref={calendarRef}
        plugins={[timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        scrollTime="07:00:00"
        slotMinTime="00:00:00"
        slotMaxTime="24:00:00"
        selectable
        events={[...filteredEvents, ...getPastOverlayEvents()] as any}
        select={handleSelect}
        eventClick={handleEventClick}
        eventDidMount={eventDidMount}
        height="85vh"
      />

      {/* Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAppointment}
        onDelete={(id) => handleDeleteAppointment(id)}
        existingData={selectedEvent || undefined}
        prefillDate={selectedDate || undefined}
        stylists={stylists}
        services={activeServices}
      />
    </div>
  );
};

export default CalendarView_Stylist;
