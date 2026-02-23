import { renderHook, act } from "@testing-library/react";
import {useCalendarData} from "../hooks/useCalendarData";
import { describe, it, expect, vi } from "vitest";


describe("useCalendarData", () => {
  it("fetches appointments and maps them into events", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        json: () =>
          Promise.resolve([
            { id: 1, name: "John", service: "Haircut", start_date: "2025-10-13T09:00:00", end_date: "2025-10-13T10:00:00" },
          ]),
      })
    ) as any;

    const { result } = renderHook(() => useCalendarData());

    await act(async () => {
      // simulate initial load
      await new Promise((r) => setTimeout(r, 0));
    });

    expect(result.current.events.length).toBeGreaterThan(0);
    expect(result.current.events[0].title).toContain("Haircut");
  });

  it("creates a past overlay event", () => {
    const { result } = renderHook(() => useCalendarData());
    const overlays = result.current.getPastOverlayEvents();
    expect(Array.isArray(overlays)).toBe(true);
    expect(overlays[0]).toHaveProperty("display", "background");
  });
});
