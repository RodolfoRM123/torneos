import React, { useState } from "react";

import { FaFilter, FaTimes, FaEraser, FaChevronDown } from "react-icons/fa";

export default function FilterButtonSelect({ inline, isOpen, setIsOpen, partidos = [], selectedPartidos,
  setSelectedPartidos, selectedCategorias,
  setSelectedCategorias }) {

  const [openCategories, setOpenCategories] = useState({}); // Para controlar cada categoría expandida

  // Obtener categorías únicas, seguro si partidos está vacío
  const categorias = [...new Set((partidos || []).map((p) => p.categoria_nombre))];

  const toggleCategory = (categoria) => {
    setOpenCategories((prev) => ({
      ...prev,
      [categoria]: !prev[categoria],
    }));
  };
  const handleCategoryClick = (categoria) => {
    if (selectedCategorias.includes(categoria)) {
      setSelectedCategorias(selectedCategorias.filter(c => c !== categoria));
    } else {
      setSelectedCategorias([...selectedCategorias, categoria]);
    }

    // expandir la categoría
    setOpenCategories(prev => ({ ...prev, [categoria]: true }));
  };

  const handlePartidoClick = (partido) => {
    if (selectedPartidos.some(p => p.id === partido.id)) {
      setSelectedPartidos(selectedPartidos.filter(p => p.id !== partido.id));
    } else {
      setSelectedPartidos([...selectedPartidos, partido]);
    }
  };


  const clearAll = () => {
    setSelectedPartidos([]);
    setOpenCategories({});
  };

  return (
    <div className={`${inline ? "relative" : "w-full max-full mx-auto relative"}`}>
      {/* Botón de filtro pegado a la derecha */}



      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:border-gray-300 transition-all min-w-[140px] justify-between"
      >
        <div className="flex items-center gap-2">
          <FaFilter className={`text-lg ${selectedCategorias.length > 0 || selectedPartidos.length > 0 ? 'text-green-600' : 'text-gray-400'}`} />
          <div className="flex flex-col items-start leading-none">
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Filtros</span>
            <span className="text-xs text-gray-800 font-semibold mt-0.5">
              {selectedCategorias.length + selectedPartidos.length > 0
                ? `${selectedCategorias.length + selectedPartidos.length} Activos`
                : "Seleccionar"}
            </span>
          </div>
        </div>
        {isOpen ? <FaTimes className="text-gray-400 text-xs" /> : <FaChevronDown className="text-gray-400 text-xs" />}
      </button>

      {isOpen && (
        <div className={`${inline ? "absolute mt-1 right-0" : "absolute right-0 mt-12"} border border-gray-200 rounded-lg bg-white shadow-xl z-50 w-64 max-h-80 overflow-y-auto`}>

          {/* Header / Clear */}
          {(selectedPartidos.length > 0 || selectedCategorias.length > 0) && (
            <div className="sticky top-0 bg-gray-50 p-2 border-b border-gray-200 flex justify-end">
              <button
                onClick={clearAll}
                className="text-xs text-red-600 font-bold hover:underline"
              >
                Borrar filtros
              </button>
            </div>
          )}

          <div className="p-1">
            {categorias.map((cat) => (
              <div key={cat} className="mb-1">
                {/* Category Row */}
                <div className="flex items-center justify-between px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer group" onClick={() => handleCategoryClick(cat)}>
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${selectedCategorias.includes(cat) ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                      {selectedCategorias.includes(cat) && <FaTimes className="text-white text-[10px]" style={{ transform: 'rotate(45deg)' }} />}
                      {/* Mocking a checkmark with rotated plus/times or just use simpler icon */}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{cat}</span>
                  </div>
                  <FaChevronDown className={`text-gray-400 text-xs transition-transform ${openCategories[cat] ? 'rotate-180' : ''}`}
                    onClick={(e) => { e.stopPropagation(); toggleCategory(cat); }}
                  />
                </div>

                {/* Sub-list (Matches) */}
                {openCategories[cat] && (
                  <div className="pl-9 pr-2 pb-2 space-y-1">
                    {(partidos || [])
                      .filter((p) => p.categoria_nombre === cat)
                      .map((partido) => {
                        const isSelected = selectedPartidos.some(
                          (s) => (s?.type === "partido" && s.id === partido.id) || s?.id === partido.id
                        );
                        return (
                          <div
                            key={partido.id}
                            onClick={() => handlePartidoClick(partido)}
                            className="flex items-center gap-2 py-1 cursor-pointer"
                          >
                            <div className={`w-3 h-3 rounded-sm border flex items-center justify-center ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                            </div>
                            <span className={`text-xs ${isSelected ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                              {partido.nombre_local} vs {partido.nombre_visitante}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
