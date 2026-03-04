import React, { useState } from "react";

import { FaTimes, FaRegCalendarAlt, FaChevronDown } from "react-icons/fa";

export default function FilterButtonDate({ inline, isOpen, setIsOpen, onDateSelect }) {
    const [selectedDate, setSelectedDate] = useState("");

    const clearAll = () => {
        setSelectedDate("");
        onDateSelect(""); // avisar que se limpió
    };

    const handleChange = (e) => {
        const fecha = e.target.value;
        setSelectedDate(fecha);
        onDateSelect(fecha); // avisar a TablaResultados
    };

    const formatDate = (date) => {
        if (!date) return "";
        const months = [
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        ];
        const [year, month, day] = date.split("-");
        return `${parseInt(day)} de ${months[parseInt(month) - 1]} ${year}`;
    };

    return (
        <div className={`${inline ? "relative" : "w-full max-full mx-auto relative"}`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:border-gray-300 transition-all min-w-[140px] justify-between"
            >
                <div className="flex items-center gap-2">
                    <FaRegCalendarAlt className={`text-lg ${selectedDate ? 'text-green-600' : 'text-gray-400'}`} />
                    <div className="flex flex-col items-start leading-none">
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Fecha</span>
                        <span className="text-xs text-gray-800 font-semibold mt-0.5 max-w-[100px] truncate">
                            {selectedDate ? selectedDate : "Todas"}
                        </span>
                    </div>
                </div>
                {isOpen ? <FaTimes className="text-gray-400 text-xs" /> : <FaChevronDown className="text-gray-400 text-xs" />}
            </button>

            {isOpen && (
                <div className={`${inline ? "absolute mt-1 right-0" : "absolute left-0 mt-2"} border border-gray-200 rounded-lg p-2 bg-white shadow-xl z-50 w-64`}>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {selectedDate && (
                        <button
                            onClick={clearAll}
                            className="w-full mt-2 text-xs text-red-500 hover:text-red-700 font-medium py-1 text-center border-t border-gray-100"
                        >
                            Limpiar fecha
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
