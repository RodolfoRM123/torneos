import React, { useEffect, useState } from 'react';
import TiltCard from './TiltCard';
import { motion } from "framer-motion";
import DragCloseDrawerExample from './DragCloseDrawerExample';
import { FaVenus, FaMars, FaUsers } from "react-icons/fa";

export default function CategoriasTabsChicho({ torneoSeleccionado, tableroGeneral, setCategoriaAlert,
  setTableroGeneral, verTableros, setVerTableros, categorias, setCategorias }) {

  const [open, setOpen] = useState(false);
  const [id_categoria, setId_Categoria] = useState(null);
  const [nombre_categoria, setNombre_Categoria] = useState(null);
  const [loading, setLoading] = useState(false); // estado para loader

  const gradientByGenero = {
    Masculino: 'from-gray-700 to-gray-900',
    Femenino: 'from-gray-600 to-gray-800',
    Mixto: 'from-indigo-700 to-blue-900',
  };
  const iconByGenero = {
    Masculino: <FaMars className="text-white text-lg" />,
    Femenino: <FaVenus className="text-white text-lg" />,
    Mixto: <FaUsers className="text-white text-lg" />,
  };

  useEffect(() => {
    if (!torneoSeleccionado) return;

    setLoading(true); // empieza el loader
    fetch(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/getCategorias/${torneoSeleccionado}`)
      .then((res) => res.json())
      .then((data) => {
        const categoriasProcesadas = data.categorias.map((cat) => {
          const partes = cat.nombre.split(" ");
          const nombre = partes[0];
          const genero = partes[1] || 'Mixto';
          const id = cat.id;
          return { nombre, genero, id };
        });
        setCategorias(categoriasProcesadas);
      })
      .catch((error) => {
        console.error("Error al obtener categorías:", error);
      })
      .finally(() => setLoading(false)); // termina el loader
  }, [torneoSeleccionado]);

  return (
    <div className="w-full overflow-x-auto py-2 mb-5">
      {/* Loader */}
      {loading && (
        <div className="flex justify-center items-center py-6">
          <div className="w-8 h-8 border-4 border-t-transparent border-white rounded-full animate-spin"></div>
          <span className="ml-3 text-white">Cargando categorías...</span>
        </div>
      )}

      {/* Si no hay loader y no hay categorías */}
      {!loading && categorias.length === 0 && (
        <div className="text-center text-gray-400 py-6">
          No se encontraron categorías.
        </div>
      )}

      {/* Lista de categorías */}
      {/* Lista de categorías */}
      {!loading && categorias.length > 0 && (
        <div className="flex justify-center">
          <div className="flex flex-col md:flex-row gap-6 flex-wrap md:flex-nowrap px-4 items-center md:items-stretch">
            {categorias.map((cat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <TiltCard>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(true);
                      setId_Categoria(cat.id);
                      setCategoriaAlert(cat.id);
                      setNombre_Categoria(cat.nombre);
                      setVerTableros(true);

                    }}
                    className={`
                min-w-[240px] rounded-2xl shadow-lg bg-gradient-to-br ${gradientByGenero[cat.genero]}
                transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:-rotate-1
                text-white p-5 flex items-center gap-4 relative overflow-hidden
              `}
                  >
                    {/* Badge número */}
                    <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-sm rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>

                    {/* Icono género */}
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-white/30 flex items-center justify-center shadow-inner">
                      {iconByGenero[cat.genero]}
                    </div>

                    {/* Info */}
                    <div className="flex flex-col text-left">
                      <span className="text-lg font-semibold drop-shadow-md">{cat.nombre}</span>
                      <span className="text-sm opacity-90">
                        {cat.genero === 'Mixto'
                          ? 'Categoría combinada'
                          : `Categoría ${cat.genero.toLowerCase()}`}
                      </span>
                    </div>
                  </button>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
