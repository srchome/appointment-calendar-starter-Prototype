// --- textHelpers.ts ---
export const cleanText = (txt: string, type: string): string => {
  txt = txt.toLowerCase();

  const fillerWords = [
    "can i get",
    "could i get",
    "please",
    "with",
    "for",
    "to",
    "book me",
    "book an",
    "book a",
    "schedule",
    "appointment",
    "service",
    "a",
    "the",
  ];

  fillerWords.forEach((word) => {
    txt = txt.replace(new RegExp(`\\b${word}\\b`, "g"), "");
  });

  // Remove punctuation globally
  txt = txt.replace(/[.,!?;:]/g, "").trim();

  switch (type) {
    case "name":
      return txt.replace(/(my name is|i am|im|this is|it is|its)/g, "").trim().split(" ")[0];
    case "service":
      return txt.replace(/(i want|id like|i need|book|service|appointment)/g, "").trim();
    case "stylist":
      return txt.replace(/(with|by|from|can i get|please|for|to)/g, "").trim();
    case "request":
      return txt.replace(/(please|i would like to request|kindly)/g, "").trim();
    default:
      return txt.trim();
  }
};

// Parse a spoken or written date/time string to a Date ISO string
export function parseDateTime(input: string): string {
  try {
    let cleaned = input
      .trim()
      .toLowerCase()
      .replace(/(\d+)(st|nd|rd|th)/gi, "$1")     // remove "27th" suffixes
      .replace(/\b(at|on|about|around)\b/gi, "") // remove filler words
      .replace(/\s+/g, " ")
      .trim();

    const now = new Date();

    // --- Relative keywords ---
    if (cleaned.includes("tomorrow")) {
      const target = new Date(now);
      target.setDate(now.getDate() + 1);
      cleaned = cleaned.replace("tomorrow", target.toDateString());
    }

    const weekdayMap: Record<string, number> = {
      sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
      thursday: 4, friday: 5, saturday: 6,
    };

    const matchNext = cleaned.match(/next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i);
    if (matchNext) {
      const dayName = matchNext[1].toLowerCase();
      const dayIndex = weekdayMap[dayName];
      const diff = (dayIndex + 7 - now.getDay()) % 7 || 7; // always next week
      const target = new Date(now);
      target.setDate(now.getDate() + diff);
      cleaned = cleaned.replace(matchNext[0], target.toDateString());
    }

    // --- Ensure year and time normalization ---
    if (!/\b20\d{2}\b/.test(cleaned)) {
      cleaned += ` ${now.getFullYear()}`;
    }

    const normalized = cleaned
      .replace(/(\d{1,2})\s*(am|pm)/i, "$1:00 $2")
      .replace(/[^a-zA-Z0-9:\s]/g, " ")
      .trim();

    const parsed = new Date(normalized);

    if (isNaN(parsed.getTime())) {
      throw new Error(`Unrecognized date/time format: ${normalized}`);
    }

    console.log("Parsed datetime (normalized):", normalized, "→", parsed);
    return parsed.toISOString(); // always UTC ISO
  } catch (err) {
    console.warn("Failed to parse date, fallback to now()", err);
    return new Date().toISOString();
  }
}
