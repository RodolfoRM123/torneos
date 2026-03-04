import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import CountUp from "react-countup";


const socket = io(process.env.REACT_APP_SOCKET_URL, {
  transports: ["websocket"],
  withCredentials: true,
});

socket.on("connect", () => console.log("✅ TablaResultados Conectado:", socket.id));

export default function TablaResultados({
  idTorneo,
  setIDpartida,
  partidoSeleccionado,
  setPartidoSeleccionado,
  setVerTableros,
  setVerSeleccionado,
  globalFilters = {},
  onFiltersLoaded,
  onOpenFilters,
  activeFiltersCount,
}) {

  console.log("idTorneo")
  console.log(idTorneo)
  const [partidos, setPartidos] = useState([]);
  const [ready, setReady] = useState(false);
  const [animatingId, setAnimatingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [verModal, setVerModal] = useState(false);
  const [vista, setVista] = useState('resumen');
  const [estadisticas, setEstadisticas] = useState(null);
  const [estadisticasJugador, setEstadisticasJugador] = useState(null);
  const [idPatida, setidPatida] = useState(null);
  const [search, setSearch] = useState("");
  // const [fechaFiltro, setFechaFiltro] = useState(""); // Removed in favor of global date
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [fechaHora, setFechaHora] = useState(new Date());
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const [puntosPartida, setPuntosPartida] = useState(null);
  const hoy = new Date();

  // Fecha actual en Tijuana (formato YYYY-MM-DD)
  const fecha = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Tijuana",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(hoy);

  // Fecha menos 7 días en Tijuana
  const fechaMenos7 = new Date(hoy);
  fechaMenos7.setDate(hoy.getDate() - 7);

  const fechaMenos7Dias = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Tijuana",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(fechaMenos7);

  const fechaMas7 = new Date(hoy);
  fechaMas7.setDate(hoy.getDate() + 7);

  const fechaMas7Dias = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Tijuana",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(fechaMas7);

  const [selectedPartidos, setSelectedPartidos] = useState([]);

  // Update metatada (cats, teams, jornadas) when matches change
  useEffect(() => {
    if (partidos.length > 0 && onFiltersLoaded) {
      const categories = [...new Set(partidos.map((p) => p.categoria_nombre))];
      const teams = [...new Set(partidos.map(p => [p.nombre_local, p.nombre_visitante]).flat())];
      const jornadas = [...new Set(partidos.map((p) => p.jornada))];
      const canchas = [...new Set(partidos.map((p) => p.cancha).filter(Boolean))];

      onFiltersLoaded({ categories, teams, jornadas, canchas });
    }
  }, [partidos, onFiltersLoaded]);

  useEffect(() => {
    async function fetchPartidos() {
      try {
        setReady(false);
        // Use global date filter or fall back to week range
        const fechaIni = globalFilters.date || fechaMenos7Dias;
        const fechaFin = globalFilters.date || fechaMas7Dias;

        console.log(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/getPartidos/${idTorneo}/${fechaIni}/${fechaFin}/${fecha}`)
        const res = await fetch(
          `${process.env.REACT_APP_PLAYMAKERS_URL}/api/getPartidos/${idTorneo}/${fechaIni}/${fechaFin}/${fecha}`
        );
        const data = await res.json();
        setPartidos(data.partidos || []);
      } catch (error) {
        console.error("Error cargando partidos:", error);
      } finally {
        setReady(true);
      }
    }
    fetchPartidos();
  }, [idTorneo, globalFilters.date]); // Depend on globalFilters.date instead of local state

  useEffect(() => {
    const handler = (actualizacion) => {
      const { partido_id, puntos_local, puntos_visitante } = actualizacion;
      const pid = Number(partido_id);

      setPartidos((prev) =>
        prev.map((p) =>
          p.id === pid ? { ...p, puntos_local, puntos_visitante } : p
        )
      );

      // Si el partido seleccionado es el que se actualizó, también lo actualizamos
      setPartidoSeleccionado((prev) =>
        prev && prev.id === pid
          ? { ...prev, puntos_local, puntos_visitante }
          : prev
      );

      setAnimatingId(pid);
      setTimeout(() => setAnimatingId(null), 2000);
    };

    socket.on("actualizacion_resultado", handler);
    return () => socket.off("actualizacion_resultado", handler);
  }, [setPartidoSeleccionado]);

  function segundosAHora(segundos) {
    const date = new Date(segundos * 1000); // milisegundos
    const horas = date.getUTCHours().toString().padStart(2, "0");
    const minutos = date.getUTCMinutes().toString().padStart(2, "0");
    return `${horas}:${minutos}`;
  }

  const fetchEstadisticas = async (idPartida) => {
    try {
      const res = await fetch(
        `${process.env.REACT_APP_PLAYMAKERS_URL}/api/partida/${idPartida}/estadisticas`
      );
      const data = await res.json();

      setEstadisticas(data.estadisticas);
      setEstadisticasJugador(data.estadisticas);
      setPuntosPartida(data.puntos); // 👈 ESTA ES LA CLAVE
      setidPatida(data.id_partida);

    } catch (error) {
      console.error("Error cargando estadísticas:", error);
      setEstadisticas(null);
      setEstadisticasJugador(null);
      setPuntosPartida(null);
    }
  };

  const sumarStats = (rows) => {
    if (!rows) return null;
    return rows.reduce(
      (acc, item) => ({
        puntos: acc.puntos + (item.puntos || 0),
        pases_completos: acc.pases_completos + (item.pases_completos || 0),
        pases_anotacion: acc.pases_anotacion + (item.pases_anotacion || 0),
        pases_atrapados: acc.pases_atrapados + (item.pases_atrapados || 0),
        tacleos: acc.tacleos + (item.tacleos || 0),
        intercepcion: acc.intercepcion + (item.intercepcion || 0),
        sacks: acc.sacks + (item.sacks || 0),
        asistencias: acc.asistencias + (item.asistencias || 0),
      }),
      {
        puntos: 0,
        pases_completos: 0,
        pases_anotacion: 0,
        pases_atrapados: 0,
        tacleos: 0,
        intercepcion: 0,
        sacks: 0,
        asistencias: 0,
      }
    );
  };

  const totalLocal = estadisticas ? sumarStats(estadisticas.local) : null;
  const totalVisitante = estadisticas ? sumarStats(estadisticas.visitante) : null;

  const [sortConfig, setSortConfig] = useState({ key: "puntos", direction: "desc" });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "desc" ? "asc" : "desc",
    }));
  };

  const getSortedJugadores = (jugadores) => {
    if (!jugadores) return [];
    return [...jugadores].sort((a, b) => {
      const { key, direction } = sortConfig;
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });
  };

  const renderStatsCells = (jugador) => (
    <>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.puntos}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.pases_completos}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.pases_anotacion}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.pases_atrapados}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.tacleos}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.intercepcion}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.sacks}</td>
      <td className="py-2 px-3 text-center text-gray-700">{jugador.asistencias}</td>
    </>
  );

  const filterJugadores = (jugadores) => {
    return getSortedJugadores(jugadores).filter((j) =>
      `${j.nombre} ${j.apellido}`.toLowerCase().includes(search.toLowerCase())
    );
  };

  // Función para obtener fecha sin desfase, en formato YYYY-MM-DD
  function soloFechaUTC(fechaStr) {
    const d = new Date(fechaStr);
    if (isNaN(d)) return null;
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  const partidosFiltrados = partidos.filter((p) => {
    const texto = searchText.toLowerCase();

    const textoCoincide =
      p.cancha?.toLowerCase().includes(texto) ||
      p.categoria_nombre?.toLowerCase().includes(texto) ||
      p.nombre_local?.toLowerCase().includes(texto) ||
      p.nombre_visitante?.toLowerCase().includes(texto) ||
      p.nombre?.toLowerCase().includes(texto) ||
      p.jornada?.toString().includes(texto);

    if (!textoCoincide) return false;

    // Filter by global category
    if (globalFilters.category && p.categoria_nombre !== globalFilters.category) {
      return false;
    }

    // Team filter
    if (globalFilters.team &&
      p.nombre_local !== globalFilters.team &&
      p.nombre_visitante !== globalFilters.team)
      return false;

    // Jornada filter
    if (globalFilters.jornada && p.jornada !== parseInt(globalFilters.jornada)) return false;

    // Status filter
    if (globalFilters.status) {
      // Match status logic: 
      // In HistoriasCarrusel: 1 = En Vivo/Pendiente, 2 = Finalizado
      // Let's assume same logic here.
      const isLiveOrPending = p.estatus === 1;
      const isFinished = p.estatus === 2;

      if (globalFilters.status === '1' && !isLiveOrPending) return false;
      if (globalFilters.status === '2' && !isFinished) return false;
    }

    // Note: Date filtering is handled by the API fetch for the most part, 
    // but if we were strictly filtering client side, we could double check here.
    // However, if globalFilters.date is set, the fetch already narrowed it down to that day.

    // Cancha filter
    if (globalFilters.cancha && p.cancha !== globalFilters.cancha) return false;

    if (selectedPartidos.length > 0 && !selectedPartidos.some(sp => sp.id === p.id))
      return false;

    return true;
  });


  // Limit matches shown if not 'showAll'
  const partidosAMostrar = mostrarTodos ? partidosFiltrados : partidosFiltrados.slice(0, 5);

  return (
    <>
      <div className="flex items-center justify-between px-4 sm:px-7 mt-4 mb-2">
        <h2 className="text-2xl font-bold text-gray-800">
          Resultados
        </h2>
        <button
          onClick={onOpenFilters}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/25 transition-all active:scale-95 text-xs sm:text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          <span>Filtros</span>
          {activeFiltersCount > 0 && (
            <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full tabular-nums">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {ready && (
        <div className="flex flex-col gap-3 px-4 py-4 overflow-y-auto max-h-[calc(100vh-220px)] pb-20 scrollbar-hide bg-gray-100 rounded-3xl mx-2 border border-gray-200">
          {partidosFiltrados.length === 0 ? (
            <div className="text-center py-12 text-gray-500 italic font-medium">
              No hay partidos disponibles
            </div>
          ) : (
            partidosAMostrar.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  setPartidoSeleccionado(p);
                  setVerTableros(false);
                  setVerSeleccionado(true);
                  setVerModal(true);
                  fetchEstadisticas(p.id);
                  setEstadisticas(null);
                  setVista("resumen");
                }}
                className={`
                  flex items-center justify-between bg-white rounded-xl px-3 py-2 cursor-pointer border transition-colors
                  ${partidoSeleccionado?.id === p.id
                    ? 'border-green-500 ring-1 ring-green-500'
                    : 'border-white hover:bg-gray-50'
                  }
                `}
              >

                {/* LOGO + NOMBRE LOCAL */}
                <div className="flex flex-col items-center w-[70px] text-center">
                  <img
                    src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${p.imagen_local}`}
                    alt={p.nombre_local}
                    className="w-12 h-12 object-contain rounded-lg"
                  />
                  <span className="text-[10px] font-bold text-gray-800 mt-1 leading-tight truncate w-full">
                    {p.nombre_local}
                  </span>
                </div>

                {/* CENTRO OPTIMIZADO */}
                <div className="flex flex-col items-center flex-1 px-2">

                  <div className="flex items-center justify-center w-full">

                    {(p.estatus === 1 || p.estatus === 2) && (
                      <div className="flex-1 text-right text-xl font-extrabold text-gray-900 pr-2">
                        <CountUp start={0} end={p.puntos_local} duration={1} />
                      </div>
                    )}

                    <div className="flex-1 text-center">
                      {p.estatus === 1 ? (
                        <span className="text-[9px] font-bold text-gray-500 uppercase">

                        </span>
                      ) : p.estatus === 2 ? (
                        <span className="text-[9px] font-bold text-gray-500 uppercase">
                          Finalizado
                        </span>
                      ) : (
                        <span className="text-[9px] text-gray-400 font-bold uppercase">
                          {new Date(p.fecha + "T00:00:00").toLocaleDateString("es-ES", {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      )}
                    </div>

                    {(p.estatus === 1 || p.estatus === 2) && (
                      <div className="flex-1 text-left text-xl font-extrabold text-gray-900 pl-2">
                        <CountUp start={0} end={p.puntos_visitante} duration={1} />
                      </div>
                    )}

                  </div>

                  <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left gap-2 sm:gap-3">

                    {/* Fecha + Hora */}
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="text-xs font-semibold text-gray-900 uppercase tracking-wide">
                        {new Date(p.fecha + "T00:00:00").toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>

                      <span className="text-xs font-semibold text-gray-900">
                        {segundosAHora(p.hora)}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="flex flex-wrap justify-center sm:justify-start items-center gap-x-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      <span>{p.categoria_nombre}</span>
                      <span>J{p.jornada}</span>
                      {p.cancha && <span>{p.cancha}</span>}
                    </div>

                  </div>

                </div>

                {/* LOGO + NOMBRE VISITANTE */}
                <div className="flex flex-col items-center w-[70px] text-center">
                  <img
                    src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${p.imagen_visitante}`}
                    alt={p.nombre_visitante}
                    className="w-12 h-12 object-contain rounded-lg"
                  />
                  <span className="text-[10px] font-bold text-gray-800 mt-1 leading-tight truncate w-full">
                    {p.nombre_visitante}
                  </span>
                </div>

              </div>
            ))
          )}

          {partidosFiltrados.length > 5 && (
            <button
              onClick={() => setMostrarTodos(!mostrarTodos)}
              className="mt-2 py-3 px-4 bg-white border border-gray-200 rounded-xl text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors shadow-sm active:scale-95"
            >
              {mostrarTodos ? "Ver menos" : `Ver todos (${partidosFiltrados.length})`}
            </button>
          )}
        </div>
      )}

      {/* Modal de Estadísticas */}
      <AnimatePresence>
        {verModal && partidoSeleccionado && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center p-0 z-50 overflow-hidden"
            onClick={() => setVerModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="bg-white w-full h-full p-4 sm:p-6 relative overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setVerModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 transition-colors text-3xl font-light"
                aria-label="Cerrar modal"
              >
                &times;
              </button>

              <AnimatePresence mode="wait">
                {vista === 'resumen' && (
                  <motion.div
                    key="resumen"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-1">
                      <div className="flex flex-col items-center w-24 sm:w-32">
                        <img
                          src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado.imagen_local}`}
                          alt={partidoSeleccionado.nombre_local}
                          className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full border-4 border-white shadow-lg"
                        />
                        <h2 className="mt-2 text-center font-bold text-lg sm:text-xl">{partidoSeleccionado.nombre_local}</h2>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-5xl sm:text-7xl font-black text-gray-900">{partidoSeleccionado.puntos_local}</p>
                        <span className="text-3xl sm:text-5xl font-light text-gray-400">&mdash;</span>
                        <p className="text-5xl sm:text-7xl font-black text-gray-900">{partidoSeleccionado.puntos_visitante}</p>
                      </div>
                      <div className="flex flex-col items-center w-24 sm:w-32">
                        <img
                          src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado.imagen_visitante}`}
                          alt={partidoSeleccionado.nombre_visitante}
                          className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full border-4 border-white shadow-lg"
                        />
                        <h2 className="mt-2 text-center font-bold text-lg sm:text-xl">{partidoSeleccionado.nombre_visitante}</h2>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap justify-center gap-6 text-gray-700">
                      <div className="flex items-center gap-2"><span>📅</span> <strong>{new Date(partidoSeleccionado.fecha + "T00:00:00").toLocaleDateString("es-ES", { day: 'numeric', month: 'long', year: 'numeric' })}</strong></div>
                      <div className="flex items-center gap-2"><span>🏈</span> <strong>Jornada {partidoSeleccionado.jornada}</strong></div>
                      <div className="flex items-center gap-2"><span>🕛</span> <strong>{segundosAHora(partidoSeleccionado.hora)}</strong></div>
                      <div className="flex items-center gap-2"><span>🏟</span> <strong>{partidoSeleccionado.cancha}</strong></div>
                    </div>

                    <div className="mt-10">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-900">Estadísticas Generales</h3>
                        <button
                          onClick={() => { setVista('jugador'); fetchEstadisticas(partidoSeleccionado.id); }}
                          className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow hover:bg-blue-700 transition"
                        >
                          Ver por Jugador
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        {estadisticas ? (
                          <table className="w-full text-left border-collapse bg-gray-50 rounded-xl overflow-hidden shadow-sm">
                            <thead className="bg-gray-200 text-[10px] uppercase font-bold text-gray-600">
                              <tr>
                                <th className="py-3 px-4">Equipo</th>
                                <th className="py-3 px-2 text-center">PTS</th>
                                <th className="py-3 px-2 text-center">PC</th>
                                <th className="py-3 px-2 text-center">TD</th>
                                <th className="py-3 px-2 text-center">PA</th>
                                <th className="py-3 px-2 text-center">T</th>
                                <th className="py-3 px-2 text-center">INT</th>
                                <th className="py-3 px-2 text-center">S</th>
                                <th className="py-3 px-2 text-center">AST</th>
                              </tr>
                            </thead>
                            <tbody className="text-sm">
                              <tr className="border-t border-gray-200 bg-white">
                                <td className="py-3 px-4 font-bold">{partidoSeleccionado.nombre_local}</td>
                                <td className="text-center">
                                  {(totalLocal?.puntos || 0) + (puntosPartida?.local || 0)}
                                </td>
                                <td className="text-center">{totalLocal.pases_completos}</td>
                                <td className="text-center">{totalLocal.pases_anotacion}</td>
                                <td className="text-center">{totalLocal.pases_atrapados}</td>
                                <td className="text-center">{totalLocal.tacleos}</td>
                                <td className="text-center">{totalLocal.intercepcion}</td>
                                <td className="text-center">{totalLocal.sacks}</td>
                                <td className="text-center">{totalLocal.asistencias}</td>
                              </tr>
                              <tr className="border-t border-gray-200 bg-white">
                                <td className="py-3 px-4 font-bold">{partidoSeleccionado.nombre_visitante}</td>
                                <td className="text-center">
                                  {(totalVisitante?.puntos || 0) + (puntosPartida?.visitante || 0)}
                                </td>
                                <td className="text-center">{totalVisitante.pases_completos}</td>
                                <td className="text-center">{totalVisitante.pases_anotacion}</td>
                                <td className="text-center">{totalVisitante.pases_atrapados}</td>
                                <td className="text-center">{totalVisitante.tacleos}</td>
                                <td className="text-center">{totalVisitante.intercepcion}</td>
                                <td className="text-center">{totalVisitante.sacks}</td>
                                <td className="text-center">{totalVisitante.asistencias}</td>
                              </tr>
                            </tbody>
                          </table>
                        ) : (
                          <div className="py-10 text-center text-gray-400">Cargando datos del partido...</div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {vista === 'jugador' && estadisticas && (
                  <motion.div
                    key="jugador"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex flex-col h-full"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-gray-900">Estadísticas por Jugador</h3>
                      <button
                        onClick={() => setVista('resumen')}
                        className="bg-gray-800 text-white py-2 px-6 rounded-lg font-bold"
                      >
                        Regresar
                      </button>
                    </div>

                    <div className="mb-4">
                      <input
                        type="text"
                        placeholder="Buscar jugador..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-4 py-2"
                      />
                    </div>

                    <div className="space-y-8 overflow-y-auto pb-10">
                      {[
                        { name: partidoSeleccionado.nombre_local, data: estadisticas.local },
                        { name: partidoSeleccionado.nombre_visitante, data: estadisticas.visitante }
                      ].map((team, idx) => (
                        <div key={idx}>
                          <h4 className="text-lg font-bold text-blue-600 mb-3 uppercase tracking-wider">{team.name}</h4>
                          <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
                            <table className="w-full text-left text-xs sm:text-sm">
                              <thead className="bg-gray-100 text-gray-600 uppercase text-[10px] font-bold">
                                <tr>
                                  <th className="py-3 px-2">Jugador</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("puntos")}>PTS</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("pases_completos")}>PC</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("pases_anotacion")}>TD</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("pases_atrapados")}>PA</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("tacleos")}>T</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("intercepcion")}>INT</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("sacks")}>S</th>
                                  <th className="py-3 px-1 text-center cursor-pointer" onClick={() => handleSort("asistencias")}>AST</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filterJugadores(team.data).map((jugador, i) => (
                                  <tr key={i} className="border-t border-gray-50 hover:bg-blue-50/30 transition-colors">
                                    <td className="py-2 px-2 flex items-center gap-2">
                                      <img
                                        src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${jugador.foto}`}
                                        className="w-8 h-8 rounded-full object-cover border border-gray-200"
                                        alt=""
                                      />
                                      <span className="font-bold text-gray-800">
                                        {jugador.nombre} {jugador.apellido}
                                      </span>
                                    </td>
                                    {renderStatsCells(jugador)}
                                  </tr>
                                ))}

                                {/* 🔥 FILA EXTRA DE PUNTOS OFICIALES */}
                                <tr className="border-t-2 border-blue-400 bg-blue-50 font-bold">
                                  <td className="py-2 px-2 text-blue-700">
                                    PUNTOS OFICIALES
                                  </td>

                                  <td className="text-center text-blue-700">
                                    {team.name === partidoSeleccionado.nombre_local
                                      ? puntosPartida?.local || 0
                                      : puntosPartida?.visitante || 0}
                                  </td>

                                  {/* Celdas vacías para mantener estructura */}
                                  <td className="text-center">—</td>
                                  <td className="text-center">—</td>
                                  <td className="text-center">—</td>
                                  <td className="text-center">—</td>
                                  <td className="text-center">—</td>
                                  <td className="text-center">—</td>
                                  <td className="text-center">—</td>
                                </tr>

                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
