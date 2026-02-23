import { render, screen } from "@testing-library/react";
import CalendarView from "../components/CalendarView";
import { describe, it, expect, vi } from "vitest";

describe("CalendarView", () => {
  it("renders calendar container", () => {
    render(<CalendarView />);
    expect(screen.getByText(/Appointment Calendar/i)).toBeInTheDocument();
  });

  it("shows stylist dropdown", () => {
    render(<CalendarView />);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });
});
