import React, { useEffect, useState } from "react";
import DatePicker from "react-datepicker";

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  onDelete?: (id: number) => void;
  existingData?: any;
  prefillDate?: { start_date: Date; end_date: Date };
  stylists: string[];
  services: string[];
}

const defaultStylists = [
  "Mr. Samuel",
  "Rachel",
  "Aarav",
  "Emily",
  "Jordan",
  "Sophia",
  "Unassigned",
];

const defaultServices = [
  "Haircut",
  "Massage",
  "Hair Dye",
  "Hair Style",
  "Facial",
];

const ONE_HOUR_MS = 60 * 60 * 1000;

const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  existingData,
  prefillDate,
  stylists,
  services,
}) => {
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [stylist, setStylist] = useState("Unassigned");
  const [specialRequest, setSpecialRequest] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ phone?: string; email?: string }>({});

  const mergedStylists =
    stylists && stylists.length ? stylists : defaultStylists;
  const mergedServices =
    services && services.length ? services : defaultServices;

  useEffect(() => {
  // Editing an existing appointment (has a real id)
  if (existingData && existingData.id) {
    const s = existingData.start_date ? new Date(existingData.start_date) : null;
    const e = existingData.end_date
      ? new Date(existingData.end_date)
      : s
      ? new Date(s.getTime() + ONE_HOUR_MS)
      : null;

    // fill all values safely
    setName(
      existingData.name ||
      existingData.extendedProps?.name ||
      ""
    );
    setService(existingData.service || "");
    setStartDate(s);
    setEndDate(e);
    setStylist(existingData.stylist || "Unassigned");
    setSpecialRequest(existingData.special_request || "");
    setPhone(existingData.phone || "");
    setEmail(existingData.email || "");

  } 
  // New appointment (from calendar slot)
  else if (prefillDate) {
    const s = prefillDate.start_date ? new Date(prefillDate.start_date) : null;
    const e = prefillDate.end_date ? new Date(prefillDate.end_date) : null;

    setName("");
    setService("");
    setStartDate(s);
    setEndDate(e);
    setStylist(existingData?.stylist || "Unassigned");
    setSpecialRequest("");
    setPhone("");
    setEmail("");

  } 
  // No data (initial empty state)
  else {
    setName("");
    setService("");
    setStartDate(null);
    setEndDate(null);
    setStylist("");
    setSpecialRequest("");
    setPhone("");
    setEmail("");
  }
}, [existingData, prefillDate]);

  const onStartChange = (date: Date | null) => {
    setStartDate(date);
    if (date && (!endDate || endDate <= date)) {
      setEndDate(new Date(date.getTime() + ONE_HOUR_MS));
    }
  };

  const onEndChange = (date: Date | null) => setEndDate(date);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !service || !startDate || !endDate) {
      alert("Please fill all required fields.");
      return;
    }

    if (startDate < new Date()) {
      alert("Cannot book in the past!");
      return;
    }

    if (endDate <= startDate) {
      alert("End time must be after start time.");
      return;
    }

    const phoneRegex = /^[0-9+\-()\s]{7,20}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const newErrors: { phone?: string; email?: string } = {};
    if (!phone.trim()) newErrors.phone = "Phone number is required.";
    else if (!phoneRegex.test(phone)) newErrors.phone = "Invalid phone format.";

    if (email && !emailRegex.test(email)) newErrors.email = "Invalid email address.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return; // stop submission
    }

    onSave({
      name,
      service,
      start_date: startDate,
      end_date: endDate,
      stylist,
      special_request: specialRequest,
      phone,
      email,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md relative">
        <h2 className="text-2xl font-bold mb-4 text-indigo-600 text-center">
          {existingData && existingData.id ? "Edit Appointment" : "Add Appointment"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Client Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client Name<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Enter client's name"
            />
          </div>
          {/* Phone */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Phone<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`w-full border rounded-md p-2 ${
                errors.phone ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter phone number"
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full border rounded-md p-2 ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter email (optional)"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Service */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Service<span className="text-red-500">*</span>
            </label>
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">Select a service</option>
              {mergedServices.map((srv) => (
                <option key={srv} value={srv}>
                  {srv}
                </option>
              ))}
            </select>
          </div>

          {/* Date-Time Pickers */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time<span className="text-red-500">*</span>
              </label>
              <DatePicker
                selected={startDate}
                onChange={onStartChange}
                showTimeSelect
                timeFormat="hh:mm aa"
                timeIntervals={15}
                dateFormat="MMM d, yyyy h:mm aa"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholderText="Select start date & time"
                minDate={new Date()}
                selectsStart
                startDate={startDate}
                endDate={endDate || undefined}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time<span className="text-red-500">*</span>
              </label>
              <DatePicker
                selected={endDate}
                onChange={onEndChange}
                showTimeSelect
                timeFormat="hh:mm aa"
                timeIntervals={15}
                dateFormat="MMM d, yyyy h:mm aa"
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholderText="Select end date & time"
                minDate={startDate || new Date()}
                selectsEnd
                startDate={startDate}
                endDate={endDate || undefined}
              />
            </div>
          </div>

          {/* Stylist */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stylist
            </label>
            <select
              value={stylist}
              onChange={(e) => setStylist(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">Select stylist</option>
              {mergedStylists.map((sty) => (
                <option key={sty} value={sty}>
                  {sty}
                </option>
              ))}
            </select>
          </div>

          {/* Special Request */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Special Request
            </label>
            <textarea
              value={specialRequest}
              onChange={(e) => setSpecialRequest(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              rows={3}
              placeholder="Add any special notes or requests..."
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-between items-center mt-6">
            {existingData && onDelete && existingData.id && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Are you sure you want to delete this appointment?")) {
                    onDelete(existingData.id);
                    onClose();
                  }
                }}
                className="text-red-600 hover:text-red-800 font-semibold"
              >
                Delete
              </button>
            )}
            <div className="flex space-x-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-medium"
              >
                {existingData ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentModal;
