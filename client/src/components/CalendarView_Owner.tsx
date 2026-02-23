import React, { useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimeGridPlugin from "@fullcalendar/resource-timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import AppointmentModal from "./AppointmentModal";
import { useCalendarData } from "../hooks/useCalendarData";

const CalendarView_Owner: React.FC = () => {
  const {
    calendarRef,
    filteredEvents,
    stylists,
    selectedStylist,
    setSelectedStylist,

    activeServices,
    toggleServiceFilter,
    serviceColors,

    isModalOpen,
    setIsModalOpen,
    selectedEvent,
    selectedDate,

    handleSelect,
    handleEventClick,
    handleSaveAppointment,
    handleDeleteAppointment,

    eventDidMount,
    getPastOverlayEvents,
    fetchAppointments,
    setSelectedEvent,
  } = useCalendarData();

  const [contextMenu, setContextMenu] = React.useState<{ x: number; y: number; event: any } | null>(null);
  const [viewMode, setViewMode] = React.useState<"day" | "week">("day");

  const visibleStylists = selectedStylist === "All" ? stylists : [selectedStylist];
  const resources = visibleStylists.map((s) => ({ id: s, title: s }));

  useEffect(() => {
    const cal = calendarRef.current?.getApi();
    if (cal) cal.scrollToTime("07:00:00");
  }, [viewMode, isModalOpen]);
  
  // Rerender calendar after modal closes to clear header duplication
  useEffect(() => {
    if (!isModalOpen) {
      const cal = calendarRef.current?.getApi();
      if (cal) {
        setTimeout(() => cal.render(), 200);
      }
    }
  }, [isModalOpen]);

  // dynamic column width (no horizontal scroll if single stylist)
  const requiresScroll = viewMode === "week" && visibleStylists.length > 1;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-soft">
      {/* Filters */}
      <div className="flex flex-wrap justify-center items-center gap-4 mb-4">
        <div>
          <label className="text-gray-700 font-semibold min-w-[70px] text-left">Stylist</label>
          <select
            className="border p-2 rounded-md"
            value={selectedStylist}
            onChange={(e) => setSelectedStylist(e.target.value)}
          >
            <option value="All">All</option>
            {stylists.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <a
          href="http://localhost:5000/api/appointments/export-ics"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Export (.ics)
        </a>
        {/* View Toggle */}
        <div>
          <label className="text-gray-700 font-semibold mr-2">View:</label>
          <select
            className="border p-2 rounded-md"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as "day" | "week")}
          >
            <option value="day">Daily View</option>
            <option value="week">Weekly View</option>
          </select>
        </div>

        {/* Service Filters */}
        <div className="flex flex-wrap justify-center items-center gap-3">
          <button
            onClick={() => toggleServiceFilter("All" as any)}
            className={`flex items-center space-x-2 border rounded-full px-3 py-1 text-sm font-medium transition ${
              activeServices.length === 0
                ? "border-indigo-600 bg-indigo-50"
                : "border-gray-200 hover:bg-gray-100"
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
                activeServices.includes(service)
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-gray-200 hover:bg-gray-100"
              }`}
            >
              <span className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
              <span>{service}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable weekly view only when needed */}
      <div
        style={{
          overflowX: requiresScroll ? "auto" : "visible",
          overflowY: "auto",
          whiteSpace: "nowrap",
          maxHeight: "85vh",
        }}
      >
        <div
          style={{
            minWidth:
              requiresScroll && visibleStylists.length > 1
                ? `${visibleStylists.length * 380}px`
                : "auto",
          }}
        >
          <FullCalendar
            key={`${viewMode}-${filteredEvents.length}`}
            ref={calendarRef}
            plugins={[resourceTimeGridPlugin, interactionPlugin]}
            initialView={viewMode === "day" ? "resourceTimeGridDay" : "resourceTimeGridWeek"}
            scrollTime="06:00:00"
            slotMinTime="06:00:00"
            slotMaxTime="22:00:00"
            slotDuration="00:30:00"
            slotLabelInterval="01:00"
            slotLabelFormat={{ hour: "numeric", minute: "2-digit", hour12: true }}
            resourceAreaWidth="150px"
            dayHeaderFormat={{
              weekday: 'short',
              day: 'numeric',
              month: 'short'
            }}
            selectable
            resources={resources}
            events={[...filteredEvents, ...getPastOverlayEvents()] as any}
            select={handleSelect}
            eventClick={handleEventClick}
            eventDidMount={(info) => {
              eventDidMount(info);
              info.el.addEventListener("contextmenu", (e) => {
                e.preventDefault();

                const rect = info.el.getBoundingClientRect();
                const x = rect.right + 5; // few px to the right of the event
                const y = rect.top + window.scrollY; // keep aligned with scroll

                setContextMenu({
                  x,
                  y,
                  event: info.event,
                });
              });
            }}
            editable
            schedulerLicenseKey="GPL-My-Project-Is-Open-Source"
            contentHeight="auto"
            expandRows={false}
            handleWindowResize
            views={{
              resourceTimeGridWeek: {
                type: "resourceTimeGridWeek",
                duration: { days: 7 },
                buttonText: "Week",
              },
            }}
            eventDrop={async (info) => {
              const { event } = info;
              const updated = {
                name:
                  event.extendedProps.name ||
                  (event.title?.split(" - ")[0] || ""),
                service: event.extendedProps.service,
                stylist:
                  event.getResources?.()[0]?.id ||
                  event.getResourceId() ||
                  "Unassigned",
                special_request: event.extendedProps.special_request,
                start_date: event.start,
                end_date: event.end,
              };
              try {
                await fetch(`http://localhost:5000/api/appointments/${event.id}`, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(updated),
                });
                await fetchAppointments();
                calendarRef.current?.getApi().rerenderEvents();
                setTimeout(() => {
                  const cal = calendarRef.current?.getApi();
                  if (cal) {
                    cal.getEvents().forEach((ev: any) => {
                      eventDidMount({ event: ev, el: ev.el });
                    });
                  }
                }, 200);
              } catch (err) {
                console.error("Failed to update appointment:", err);
                info.revert();
              }
            }}
            height="auto"
          />
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="absolute bg-white border shadow-lg rounded-lg text-sm"
          style={{ top: contextMenu.y, left: contextMenu.x, zIndex: 9999 }}
          onMouseLeave={() => setContextMenu(null)}
        >
          <button
            className="block w-full text-left px-4 py-2 hover:bg-gray-100"
            onClick={() => {
              setIsModalOpen(true);
              setContextMenu(null);
              setSelectedEvent({
                id: contextMenu.event.id,
                name:
                  contextMenu.event.extendedProps.name ||
                  (contextMenu.event.title?.split(" - ")[0] || ""),
                service: contextMenu.event.extendedProps.service,
                stylist: contextMenu.event.extendedProps.stylist,
                special_request: contextMenu.event.extendedProps.special_request,
                start_date: contextMenu.event.start,
                end_date: contextMenu.event.end,
              });
            }}
          >
            Move / Reschedule
          </button>
        </div>
      )}

      {/* Appointment Modal */}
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

export default CalendarView_Owner;
