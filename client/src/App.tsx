import React, { useState } from "react";
import CalendarView_Salon from "./pages/CalendarView_Salon";
import CalendarView_Client from "./pages/CalendarView_Client";

const App: React.FC = () => {
  const [activePage, setActivePage] = useState("Appointments");

  const renderPage = () => {
    switch (activePage) {
      case "Appointments":
        return <CalendarView_Salon />;
      case "Clients":
        return <CalendarView_Client />;
      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-500 text-lg">
            {activePage} page coming soon...
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Top Navigation Bar */}
      <header className="flex justify-between items-center bg-white shadow-md px-6 py-3">
        {/* Left side of header */}
        <div className="flex items-center gap-3">
          {/* Tailwind circle logo */}
          <div className="w-9 h-9 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
            Z
          </div>
          {/*<span className="text-xl font-semibold text-indigo-700">Zarlini Salon</span>*/}
        </div>

        <nav className="flex space-x-8">
          {["Appointments", "Clients", "Staff", "Products", "Services"].map((item) => (
            <button
              key={item}
              onClick={() => setActivePage(item)}
              className={`text-sm font-medium transition ${
                activePage === item
                  ? "text-indigo-600 border-b-2 border-indigo-600 pb-1"
                  : "text-gray-600 hover:text-indigo-500"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="flex items-center space-x-3">
          <button className="text-gray-600 hover:text-indigo-600">🔔</button>
          <button className="text-gray-600 hover:text-indigo-600">⚙️</button>
          <img
            src="/logo.png"
            alt="Profile"
            className="w-8 h-8 rounded-full border border-gray-300"
          />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 bg-gray-50 overflow-hidden">{renderPage()}</main>
    </div>
  );
};

export default App;
