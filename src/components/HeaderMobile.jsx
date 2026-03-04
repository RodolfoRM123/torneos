import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function HeaderMobile({
  onSelectTorneo,
  onSelectTorneoNombre,
  onOpenFilters,
  activeFiltersCount
}) {
  const [torneos, setTorneos] = useState([]);
  const [torneo, setTorneo] = useState(false);
  const [torneoId, setTorneoId] = useState(""); // ← NUEVO
  const frase = torneo ? `${torneo}` : `Seleccione un torneo`;

  useEffect(() => {
    const fetchTorneos = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/test`);
        const data = await response.json();

        setTorneos(data.torneos || []);

        // ⬅️ Seleccionar automáticamente el primer torneo
        if (data.torneos && data.torneos.length > 0) {
          const primero = data.torneos[0];
          console.log("torneo 2")
          console.log(primero.id)
          onSelectTorneo(primero.id);
          onSelectTorneoNombre(primero.Nombre);
          setTorneo(primero.Nombre);
          setTorneoId(primero.id); // ← PARA QUE EL SELECT SE ACTUALICE
        }

      } catch (error) {
        console.error("Error al obtener los torneos:", error);
        setTorneos([]);
      }
    };
    fetchTorneos();
  }, []);

  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.2 * i,
      },
    }),
  };

  const child = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 12, stiffness: 50 },
    },
  };

  return (
    <motion.header
      className="flex items-center justify-between shadow-md px-3 md:px-4 relative h-20 md:h-14"
    >
      {/* Logo responsivo */}
      {/* Logo responsivo */}
      <img src="/img/logo.png" alt="Logo" className="h-10 md:h-12 font-bold" />

      {/* Frase centrada */}
      <div className="absolute left-1/2 -translate-x-1/2 text-center">
        {/* Versión simple móvil */}
        <h2 className="text-lg md:text-qxl font-bold block md:hidden">

        </h2>

        {/* Versión animada desktop */}
        <h2
          key={frase}
          className="text-2xl md:text-2xl font-bold flex flex-wrap justify-center hidden md:flex"
          variants={container}
          initial="hidden"
          animate="visible"
        >

        </h2>
      </div>

      {/* Right Group: Filtro + Select */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenFilters}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-md shadow-blue-600/20 transition-all active:scale-95 text-xs md:text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          <span className="hidden md:inline">Filtros</span>
          {activeFiltersCount > 0 && (
            <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </button>

        <div className="relative w-40 md:w-60">
          <select
            className="w-full border-2 border-black px-3 py-2 rounded-md text-sm md:text-base bg-white"
            value={torneoId}
            onChange={(e) => {
              const id = e.target.value;
              const seleccionado = torneos.find(t => t.id == id);

              if (seleccionado) {
                onSelectTorneo(seleccionado.id);
                onSelectTorneoNombre(seleccionado.Nombre);
                setTorneo(seleccionado.Nombre);
                setTorneoId(seleccionado.id);
              }
            }}
          >
            <option value="">Torneos</option>

            {torneos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.Nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.header>
  );
}
