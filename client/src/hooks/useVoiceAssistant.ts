import { useState } from "react";

interface VoiceAssistantProps {
  stylists: string[];
  activeServices: string[];
  onBookingConfirmed: (data: any) => Promise<void>;
}

interface BookingData {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  stylist?: string;
  date?: string;
  time?: string;
  special_request?: string;
}

export default function useVoiceAssistant({
  stylists,
  activeServices,
  onBookingConfirmed,
}: VoiceAssistantProps) {
  const [messages, setMessages] = useState<
    { sender: "user" | "assistant"; text: string }[]
  >([]);
  const [isListening, setIsListening] = useState(false);
  const [bookingData, setBookingData] = useState<BookingData>({});
  const [step, setStep] = useState(0);

  const synth = window.speechSynthesis;
  const recognition =
    "webkitSpeechRecognition" in window
      ? new (window as any).webkitSpeechRecognition()
      : null;

  // --- Basic speech recognition ---
  const startListening = () => {
    if (!recognition) return;
    setIsListening(true);
    recognition.start();
  };
  const stopListening = () => {
    if (!recognition) return;
    recognition.stop();
    setIsListening(false);
  };

  // --- Helper Functions ---
  const speak = (text: string) => {
    const utter = new SpeechSynthesisUtterance(text);
    synth.speak(utter);
  };

  const extractInfoFromSentence = (input: string): Partial<BookingData> => {
    const data: Partial<BookingData> = {};
    const lower = input.toLowerCase();

    // name (simple heuristic)
    const nameMatch = input.match(/(?:i'?m|my name is|for)\s+([A-Z][a-z]+)/i);
    if (nameMatch) data.name = nameMatch[1];

    // phone
    const phoneMatch = input.match(/(\d{8,15})/);
    if (phoneMatch) data.phone = phoneMatch[1];

    // email
    const emailMatch = input.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i);
    if (emailMatch) data.email = emailMatch[0];

    // stylist
    const stylistMatch = stylists.find((s) => lower.includes(s.toLowerCase()));
    if (stylistMatch) data.stylist = stylistMatch;

    // service
    const serviceMatch = activeServices.find((s) =>
      lower.includes(s.toLowerCase())
    );
    if (serviceMatch) data.service = serviceMatch;

    // date
    const dateMatch = input.match(
      /(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}\/\d{1,2}\/\d{4})/i
    );
    if (dateMatch) data.date = dateMatch[0];

    // time
    const timeMatch = input.match(/(\d{1,2}(:\d{2})?\s?(am|pm)?)/i);
    if (timeMatch) data.time = timeMatch[0];

    return data;
  };

  const askNextQuestion = (data: BookingData) => {
    const questions = [
      "What is your name?",
      "Please provide your phone number.",
      "What is your email address?",
      "Which service would you like?",
      "Who is your preferred stylist?",
      "What date and time would you like the appointment?",
      "Do you have any special requests?",
    ];

    const fields: (keyof BookingData)[] = [
      "name",
      "phone",
      "email",
      "service",
      "stylist",
      "date",
      "special_request",
    ];

    const next = fields.find((f) => !data[f]);
    if (next) {
      const question = questions[fields.indexOf(next)];
      setMessages((prev) => [...prev, { sender: "assistant", text: question }]);
      speak(question);
      return question;
    } else {
      confirmBooking(data);
      return null;
    }
  };

  const confirmBooking = async (data: BookingData) => {
    const confirmMsg = `Thanks ${data.name || ""}! Confirming your ${
      data.service
    } with ${data.stylist || "our stylist"} on ${
      data.date || "the selected date"
    } at ${data.time || "the chosen time"}.`;
    setMessages((prev) => [
      ...prev,
      { sender: "assistant", text: confirmMsg },
    ]);
    speak(confirmMsg);

    await onBookingConfirmed(data);
  };

  // --- Handle voice or text input ---
  const handleVoiceInput = async (input: string) => {
    const extracted = extractInfoFromSentence(input);
    const updatedData = { ...bookingData, ...extracted };

    setBookingData(updatedData);
    setMessages((prev) => [...prev, { sender: "user", text: input }]);

    // Ask next question
    askNextQuestion(updatedData);
  };

  // --- Start first prompt ---
  const startConversation = () => {
    setMessages([
      {
        sender: "assistant",
        text: "Hello! I can help you book an appointment. What is your name?",
      },
    ]);
    speak("Hello! I can help you book an appointment. What is your name?");
  };

  return {
    messages,
    setMessages,
    isListening,
    startListening,
    stopListening,
    handleVoiceInput,
    startConversation,
  };
}
