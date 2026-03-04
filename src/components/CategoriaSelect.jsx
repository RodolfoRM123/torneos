import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CategoriaSelect({ torneoSeleccionado, setCategoriaSeleccionada, categoriaSeleccionada }) {
  const [categorias, setCategorias] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!torneoSeleccionado) return;

    fetch(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/getCategorias/${torneoSeleccionado}`)
      .then((res) => res.json())
      .then((data) => {
        const fetchedCats = data.categorias || [];
        setCategorias(fetchedCats);

        // Autoselect first category if none is selected OR if the current selection doesn't exist in the new list
        const exists = fetchedCats.some(c => c.id == categoriaSeleccionada);
        if (fetchedCats.length > 0 && (!categoriaSeleccionada || !exists)) {
          setCategoriaSeleccionada(fetchedCats[0].id);
        }
      })
      .catch((err) => console.error("Error al cargar categorías:", err));
  }, [torneoSeleccionado, categoriaSeleccionada, setCategoriaSeleccionada]);

  const handleSelect = (categoria) => {
    setCategoriaSeleccionada(categoria.id);
    setOpen(false);
  };

  return (
    <div className="relative w-64">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left bg-white border border-gray-200 pl-4 pr-10 py-3 rounded-2xl text-sm font-medium text-gray-700 hover:bg-gray-50 focus:bg-white focus:border-indigo-400 outline-none transition-all flex justify-between items-center shadow-sm"
      >
        <span className="truncate">
          {categorias.find(c => c.id === categoriaSeleccionada)?.nombre || "Selecciona categoría"}
        </span>
        <span className="ml-2 text-gray-400">▼</span>
      </button>

      <motion.ul
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: open ? 1 : 0, y: open ? 0 : -10 }}
        transition={{ duration: 0.2 }}
        className={`absolute z-[100] w-full mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-y-auto max-h-60 no-scrollbar ${open ? "block" : "hidden"
          }`}

      >
        {categorias.map((cat) => (
          <li
            key={cat.id}
            onClick={() => handleSelect(cat)}
            className={`px-4 py-3 cursor-pointer text-sm font-medium transition-all ${cat.id === categoriaSeleccionada ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50 hover:text-indigo-500'}`}
          >
            {cat.nombre}
          </li>
        ))}
      </motion.ul>
    </div>
  );
}
