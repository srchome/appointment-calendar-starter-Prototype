import { render, screen, fireEvent } from "@testing-library/react";
import AppointmentModal from "../components/AppointmentModal";
import { describe, it, expect, vi } from "vitest";


describe("AppointmentModal", () => {
  it("renders with default fields", () => {
    render(
      <AppointmentModal
        isOpen={true}
        onClose={() => {}}
        onSave={() => {}}
        existingData={null}
      />
    );

    expect(screen.getByLabelText(/Client Name/i)).toBeInTheDocument();
    expect(screen.getByText(/Save/i)).toBeInTheDocument();
  });

  it("calls onSave with valid data", () => {
    const onSave = vi.fn();
    render(
      <AppointmentModal
        isOpen={true}
        onClose={() => {}}
        onSave={onSave}
        existingData={null}
      />
    );

    fireEvent.change(screen.getByLabelText(/Client Name/i), {
      target: { value: "John Doe" },
    });
    fireEvent.click(screen.getByText(/Save/i));

    expect(onSave).toHaveBeenCalled();
  });
});
