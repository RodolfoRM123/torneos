import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CountUp from "react-countup";
import MultiSelect from './MultiSelect';
import FilterButtonDate from './FilterButtonDate';
import { io } from "socket.io-client";
import { FaFilter, FaRedo, FaCheckCircle, FaClock } from "react-icons/fa";
import FancyButton from "./FancyButton";

const socket = io(process.env.REACT_APP_SOCKET_URL, {
  transports: ["websocket"],
  withCredentials: true,
});

socket.on("connect", () => console.log("✅ Conectado:", socket.id));
socket.on("actualizacion_resultado", data => console.log("Evento recibido:", data));

function segundosAHora(segundos) {
  const date = new Date(segundos * 1000); // milisegundos
  const horas = date.getUTCHours().toString().padStart(2, "0");
  const minutos = date.getUTCMinutes().toString().padStart(2, "0");
  return `${horas}:${minutos}`;
}

const getTodayTijuana = () => {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Tijuana",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date()).replace(/\//g, "-");
};

// --- Sub-componente memoizado EXTERNO para evitar re-renders innecesarios ---
const MatchCard = React.memo(({ p, onClick, isFirst, isLast }) => {
  const isToday = p.fecha === getTodayTijuana();

  return (
    <motion.div
      whileHover={{ backgroundColor: "#fbfcfd" }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onClick(p)}
      className={`
        relative flex-shrink-0 w-[260px] sm:w-[260px] 
        snap-start cursor-pointer 
        bg-white border-y border-r border-gray-100
        ${isFirst ? "border-l rounded-l-xl" : ""}
        ${isLast ? "rounded-r-xl" : ""}
        p-3 transition-colors overflow-hidden 
      `}
    >
      {/* Status Badge */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
        {isToday ? (
          <div className="flex items-center gap-1 bg-red-50 text-red-600 px-2 py-1 rounded-full ring-1 ring-red-100 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider">
              Live
            </span>
          </div>
        ) : (
          <div className={`px-2 py-1 rounded-full shadow-sm flex items-center gap-1 ${p.estatus === 2 ? "bg-gray-100 text-gray-600 ring-1 ring-gray-200" : "bg-blue-50 text-blue-600 ring-1 ring-blue-100"}`}>
            {p.estatus === 2 ? <FaCheckCircle className="text-[10px]" /> : <FaClock className="text-[10px]" />}
            <span className="text-[9px] font-bold uppercase tracking-wider">
              {p.estatus === 2 ? "Finalizado" : "Programado"}
            </span>
          </div>
        )}
      </div>

      {/* Category & Date */}
      <div className="mb-2 ">
        <p className="text-[13px] font-bold text-blue-800 uppercase tracking-tight opacity-90">
          <span className="text-black">Cat</span> {p.categoria_nombre}
        </p>
        <p className="text-[13px] text-gray-600 font-bold">
          {new Date(p.fecha + "T00:00:00").toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
          })} · {segundosAHora(p.hora)}
        </p>
      </div>

      {/* Scoreboard Style */}
      <div className="space-y-2 mb-3">
        {/* Local */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 p-0.5 overflow-hidden">
              <img
                src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${p.imagen_local}`}
                alt={p.nombre_local}
                className="w-full h-full object-contain"
                draggable="false"
              />
            </div>
            <span className="text-xs font-bold text-gray-700 truncate max-w-[100px] sm:max-w-[120px]">
              {p.nombre_local}
            </span>
          </div>
          <span className="text-sm font-black text-gray-900 tabular-nums">
            <CountUp start={0} end={p.puntos_local} duration={1.5} />
          </span>
        </div>

        {/* Visitor */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center border border-gray-50 p-0.5 overflow-hidden">
              <img
                src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${p.imagen_visitante}`}
                alt={p.nombre_visitante}
                className="w-full h-full object-contain"
                draggable="false"
              />
            </div>
            <span className="text-xs font-bold text-gray-700 truncate max-w-[100px] sm:max-w-[120px]">
              {p.nombre_visitante}
            </span>
          </div>
          <span className="text-sm font-black text-gray-900 tabular-nums">
            <CountUp start={0} end={p.puntos_visitante} duration={1.5} />
          </span>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-50">

        <div className="flex flex-col text-[13px] text-black leading-tight">
          <span className="font-bold">Jornada <span className="text-blue-800">{p.jornada}</span></span>
          <span className="font-bold">
            Campo <span className="text-blue-800">{p.cancha || "Por definir"}</span>
          </span>
        </div>

        <div className="w-1 h-1 rounded-full bg-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </motion.div >
  );
});
MatchCard.displayName = "MatchCard";

export default function CarruselPartidos({
  idTorneo,
  setIDpartida,
  partidoSeleccionado,
  setPartidoSeleccionado,
  setVerTableros,
  setVerSeleccionado,
  globalFilters = {},
  onFiltersLoaded,
}) {
  const getInitialDate = () => {
    return getTodayTijuana();
  };

  // If global date is set, use it. Otherwise default to today.
  const effectiveDate = globalFilters.date || getInitialDate();

  const [fechaSeleccionada, setFechaSeleccionada] = useState(effectiveDate);

  // Sync local state if global changes (optional, or just use effectiveDate directly)
  useEffect(() => {
    if (globalFilters.date) setFechaSeleccionada(globalFilters.date);
  }, [globalFilters.date]);


  const [isOpenDate, setIsOpenDate] = useState(false);
  const [selectedPartidos, setSelectedPartidos] = useState([]);
  const [partidos, setPartidos] = useState([]);
  const [ready, setReady] = useState(false);
  const [animatingId, setAnimatingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  // const [fechaFiltro, setFechaFiltro] = useState("");
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [selectedCategorias, setSelectedCategorias] = useState([]);
  const [verModal, setVerModal] = useState(false);
  const [vista, setVista] = useState('resumen');
  const [estadisticas, setEstadisticas] = useState(null);
  const [estadisticasJugador, setEstadisticasJugador] = useState(null);
  const [idPatida, setidPatida] = useState(null);
  const [search, setSearch] = useState("");
  const [hayStream, setHayStream] = useState(false);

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
        // Use effectiveDate for fetching
        const res = await fetch(
          `${process.env.REACT_APP_PLAYMAKERS_URL}/api/getPartidos/${idTorneo}/${effectiveDate}/${effectiveDate}/null`
        );
        const data = await res.json();
        setPartidos(data.partidos || []);
      } catch (error) {
        console.error("Error cargando partidos:", error);
        setPartidos([]);
      } finally {
        setReady(true);
      }
    }
    fetchPartidos();
  }, [idTorneo, effectiveDate]);

  useEffect(() => {
    const handler = (actualizacion) => {
      const { partido_id, puntos_local, puntos_visitante } = actualizacion;
      const pid = Number(partido_id);

      // Actualizamos la lista de partidos
      setPartidos((prev) =>
        prev.map((p) =>
          p.id === pid ? { ...p, puntos_local, puntos_visitante } : p
        )
      );

      // Actualizamos el modal si el partido seleccionado es el mismo
      setPartidoSeleccionado((prev) =>
        prev && prev.id === pid
          ? { ...prev, puntos_local, puntos_visitante }
          : prev
      );

      // Animación si quieres
      setAnimatingId(pid);
      setTimeout(() => setAnimatingId(null), 2000);
    };

    socket.on("actualizacion_resultado", handler);
    return () => socket.off("actualizacion_resultado", handler);
  }, []);




  const jugadoresLocal = Array.from({ length: 14 }, (_, i) => ({
    nombre: `Local #${i + 1}`,
    puntos: Math.floor(Math.random() * 20),
    touchdowns: Math.floor(Math.random() * 3),
  }));

  const jugadoresVisitante = Array.from({ length: 14 }, (_, i) => ({
    nombre: `Visitante #${i + 1}`,
    puntos: Math.floor(Math.random() * 20),
    touchdowns: Math.floor(Math.random() * 3),
  }));

  useEffect(() => {
    if (verModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Función de limpieza para asegurar que el scroll se habilite al desmontar el componente
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [verModal]);


  // Se mueve la llamada a esta función a donde ocurre el clic del usuario.
  const fetchEstadisticas = React.useCallback(async (idPartida) => {
    try {
      const res = await fetch(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/partida/${idPartida}/estadisticas`);
      const data = await res.json();

      // Validación real de que sí trajo datos
      if (data?.estadisticas?.length > 0) {
        console.log("✔ Sí trajo estadísticas");
      } else {
        setUrlEnVivo(null);

      }

      setEstadisticas(data.estadisticas);
      setEstadisticasJugador(data.estadisticas);
      setidPatida(data.id_partida);

    } catch (error) {
      console.error("Error cargando estadísticas:", error);
      setEstadisticas(null);
      setEstadisticasJugador(null);
      setidPatida(null);
    }
  }, []);


  // Función para sumar todos los campos numéricos de un array de objetos
  const sumarStats = (rows) => {
    if (!rows) return null; // Asegura que las filas existan antes de sumar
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

  // Calcula los totales solo si 'estadisticas' existe y tiene los datos
  const totalLocal = estadisticas ? sumarStats(estadisticas.local) : null;
  const totalVisitante = estadisticas ? sumarStats(estadisticas.visitante) : null;
  const [sortConfig, setSortConfig] = useState({ key: "puntos", direction: "desc" });

  const sortedJugadoresV = estadisticasJugador?.visitante
    ? [...estadisticasJugador.visitante].sort((a, b) => {
      const { key, direction } = sortConfig;
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    })
    : [];

  const sortedJugadores = estadisticasJugador?.local
    ? [...estadisticasJugador.local].sort((a, b) => {
      const { key, direction } = sortConfig;
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    })
    : [];

  // Un helper para generar las celdas de las estadísticas, para evitar repetir código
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
  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        // Si clicas la misma columna, cambia dirección
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      } else {
        // Si clicas otra columna, empieza descendente
        return { key, direction: "desc" };
      }
    });

  };

  // Filtrar visitantes ya ordenados
  const filteredJugadoresV = sortedJugadoresV.filter((jugador) =>
    `${jugador.id_jugador} ${jugador.nombre} ${jugador.apellido}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Filtrar locales ya ordenados
  const filteredJugadores = sortedJugadores.filter((jugador) =>
    `${jugador.id_jugador} ${jugador.nombre} ${jugador.apellido}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );
  //----------------
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroEquipo, setFiltroEquipo] = useState("");
  const [filtroJornada, setFiltroJornada] = useState("");
  const [filtroCancha, setFiltroCancha] = useState("");
  const [filtroEstatus, setFiltroEstatus] = useState("");

  // Listas únicas (still useful for internal logic or if I want to re-expose them later)
  const categorias = [...new Set(partidos.map(p => p.categoria_nombre))];
  const equipos = [...new Set(partidos.map(p => [p.nombre_local, p.nombre_visitante]).flat())];
  const jornadas = [...new Set(partidos.map(p => p.jornada))];
  const canchas = [...new Set(partidos.map(p => p.cancha).filter(Boolean))];

  const partidosFiltrados = partidos.filter(p => {
    // Global category filter
    if (globalFilters.category && p.categoria_nombre !== globalFilters.category) return false;

    // Team filter
    if (globalFilters.team &&
      p.nombre_local !== globalFilters.team &&
      p.nombre_visitante !== globalFilters.team)
      return false;

    // Jornada filter - Use string comparison to be safe against number/string mismatches
    if (globalFilters.jornada && String(p.jornada) !== String(globalFilters.jornada)) return false;

    // Status filter
    if (globalFilters.status) {
      const isFinished = p.estatus === 2;
      if (globalFilters.status === '1' && isFinished) return false;
      if (globalFilters.status === '2' && !isFinished) return false;
    }

    // Cancha filter
    if (globalFilters.cancha && p.cancha !== globalFilters.cancha) return false;

    return true;
  });

  const limpiarFiltros = () => {
    setFiltroCategoria("");
    setFiltroEquipo("");
    setFiltroJornada("");
    setFiltroCancha("");
    setFiltroEstatus("");
    setFechaSeleccionada(getInitialDate());
  };

  const shouldAnimate = partidosFiltrados.length > 1;
  const scrollRef = useRef(null);
  const isMouseDown = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const wasDragged = useRef(false);

  const handleMouseDown = (e) => {
    // Only handle left click
    if (e.button !== 0) return;

    isMouseDown.current = true;
    startXRef.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeftRef.current = scrollRef.current.scrollLeft;
    wasDragged.current = false;

    // Temporarily disable smooth scroll and snap for fluid dragging
    const originalStyle = scrollRef.current.style.scrollBehavior;
    const originalSnap = scrollRef.current.style.scrollSnapType;
    scrollRef.current.style.scrollBehavior = 'auto';
    scrollRef.current.style.scrollSnapType = 'none';

    const handleMouseMove = (em) => {
      if (!isMouseDown.current) return;
      const x = em.pageX - scrollRef.current.offsetLeft;
      const walk = (x - startXRef.current);

      if (Math.abs(walk) > 5) {
        wasDragged.current = true;
      }

      if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollLeftRef.current - walk;
      }
    };

    const handleMouseUp = () => {
      isMouseDown.current = false;
      // Restore original behavior
      if (scrollRef.current) {
        scrollRef.current.style.scrollBehavior = originalStyle;
        scrollRef.current.style.scrollSnapType = originalSnap;
      }
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  // ... (rest of simple logic)

  useEffect(() => {
    if (!scrollRef.current || !ready) return;

    const el = scrollRef.current;

    // Colocar el scroll al inicio del contenido
    // Solo lo hacemos cuando los datos están listos o cambian los filtros globales.
    requestAnimationFrame(() => {
      if (el) {
        el.scrollLeft = 0;
      }
    });
  }, [ready, effectiveDate, globalFilters.category, globalFilters.team, globalFilters.jornada, globalFilters.status]);



  //---
  const [verEnVivo, setVerEnVivo] = useState(false);
  const [urlEnVivo, setUrlEnVivo] = useState("");

  useEffect(() => {
    const fetchStream = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/getStreamsPartida?id_partida=${idPatida}`);
        const data = await res.json();
        if (data.streams?.length > 0) {
          const rawUrl = data.streams[0].url_en_vivo;
          setUrlEnVivo(getEmbedUrl(rawUrl));
        } else {
          setUrlEnVivo(null);
        }
      } catch (e) {
        console.error("Error obteniendo stream", e);
      }
    };

    fetchStream();
  }, [idPatida]);

  const getEmbedUrl = (url) => {
    if (!url) return "";

    let cleanUrl = url.trim();
    cleanUrl = cleanUrl.split("#")[0];   // quitar #
    cleanUrl = cleanUrl.split("?")[0];   // quitar parámetros extra

    // YouTube largo
    if (cleanUrl.includes("youtube.com/watch?v=")) {
      const videoId = cleanUrl.split("v=")[1];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`;
    }

    // YouTube short
    if (cleanUrl.includes("youtu.be/")) {
      const videoId = cleanUrl.split("youtu.be/")[1];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`;
    }

    // Facebook
    if (cleanUrl.includes("facebook.com")) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(cleanUrl)}&show_text=0&width=560&autoplay=1`;
    }

    return cleanUrl;
  };




  const [pipPos, setPipPos] = useState({ x: 50, y: 50 });
  const [pipSize, setPipSize] = useState({ width: 350, height: 220 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const pipRef = useRef(null);

  // Arrastre fluido con límites
  const startDrag = (e, isTouch = false) => {
    e.preventDefault();
    const startX = isTouch ? e.touches[0].clientX : e.clientX;
    const startY = isTouch ? e.touches[0].clientY : e.clientY;

    const initialX = pipPos.x;
    const initialY = pipPos.y;

    pipRef.current.querySelector("iframe").style.pointerEvents = "none";

    const onMove = (moveEvent) => {
      const currentX = isTouch ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const currentY = isTouch ? moveEvent.touches[0].clientY : moveEvent.clientY;

      const dx = currentX - startX;
      const dy = currentY - startY;

      // Limites para que no se salga de la pantalla
      const newX = Math.max(0, Math.min(window.innerWidth - pipSize.width, initialX + dx));
      const newY = Math.max(0, Math.min(window.innerHeight - pipSize.height, initialY + dy));

      setPipPos({ x: newX, y: newY });
    };

    const stopDrag = () => {
      document.removeEventListener(isTouch ? "touchmove" : "mousemove", onMove);
      document.removeEventListener(isTouch ? "touchend" : "mouseup", stopDrag);
      pipRef.current.querySelector("iframe").style.pointerEvents = "auto";
    };

    document.addEventListener(isTouch ? "touchmove" : "mousemove", onMove, { passive: false });
    document.addEventListener(isTouch ? "touchend" : "mouseup", stopDrag, { once: true });
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      setPipPos({ x: 0, y: 0 });
      setPipSize({ width: window.innerWidth, height: window.innerHeight });
    } else {
      setPipPos({ x: 50, y: 50 });
      setPipSize({ width: 350, height: 220 });
    }
    setIsFullscreen(!isFullscreen);
  };

  const handleCardClick = React.useCallback((p) => {
    if (wasDragged.current) return;
    setPartidoSeleccionado(p);
    setVerTableros(false);
    setVerSeleccionado(true);
    setVerModal(true);
    fetchEstadisticas(p.id);
    setEstadisticas(null);
    setVista("resumen");
  }, [fetchEstadisticas, setPartidoSeleccionado, setVerTableros, setVerSeleccionado, setVerModal, setEstadisticas, setVista]);





  return (
    <>
      {verEnVivo && (
        <div>
          <button onClick={() => setVerEnVivo(true)}>Abrir PIP</button>

          {verEnVivo && (
            <div
              ref={pipRef}
              className="fixed bg-white shadow-2xl border border-gray-300 rounded-xl overflow-hidden z-[99999]"
              style={{
                top: pipPos.y,
                left: pipPos.x,
                width: pipSize.width,
                height: pipSize.height,
                minWidth: "260px",
                minHeight: "160px",
                maxWidth: "100vw",
                maxHeight: "100vh",
                resize: "both",
                overflow: "hidden",
              }}
            >
              {/* Barra de arrastre */}
              <div
                className="w-full h-8 bg-gray-800 text-white flex items-center px-2 select-none cursor-grab"
                onMouseDown={(e) => startDrag(e)}
                onTouchStart={(e) => startDrag(e, true)}
              >
                ⠿
                <button className="ml-auto px-2" onClick={toggleFullscreen}>
                  ⛶
                </button>
                <button className="ml-2" onClick={() => setVerEnVivo(false)}>
                  ✕
                </button>
              </div>


              <iframe
                src={urlEnVivo}
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                  overflow: "hidden",
                }}
                scrolling="no"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; encrypted-media; picture-in-picture"
              />


            </div>
          )}
        </div>
      )}

      {/* Local filters removed - moved to global FilterBar */}

      {ready && (
        <div className="w-full max-w-7xl px-4 py-4 mx-auto overflow-hidden">
          {partidosFiltrados.length > 0 ? (
            <div className="relative group/carousel">
              {/* Scroll Indicators (Gradients) */}
              <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-gray-50/30 to-transparent z-10 pointer-events-none opacity-0 group-hover/carousel:opacity-100 transition-opacity" />
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-gray-50/30 to-transparent z-10 pointer-events-none opacity-0 group-hover/carousel:opacity-100 transition-opacity" />

              <div
                ref={scrollRef}
                onMouseDown={handleMouseDown}
                className="
                  flex gap-0 pb-3 
                  overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar
                  cursor-grab active:cursor-grabbing select-none
                "
                style={{
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                  WebkitOverflowScrolling: "touch",
                }}
              >
                {partidosFiltrados.map((p, i) => (
                  <MatchCard
                    key={p.id + "-" + i}
                    p={p}
                    isFirst={i === 0}
                    isLast={i === partidosFiltrados.length - 1}
                    onClick={handleCardClick}
                  />
                ))}
              </div>


            </div>
          ) : (
            <div className="p-12 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <p className="text-gray-500 font-medium">No se encontraron partidos para estos filtros</p>
            </div>
          )}

          <AnimatePresence>
            {verModal && partidoSeleccionado && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/70 flex items-center justify-center p-0 z-50 overflow-hidden"

                onClick={() => setVerModal(false)}
              >
                {/* Se ajusta la altura máxima y se permite el scroll solo dentro de este contenedor */}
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
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-12 mt-1">
                          <div className="flex sm:hidden justify-center gap-2">
                            <img
                              src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado.imagen_local}`}
                              alt={partidoSeleccionado.nombre_local}
                              className="w-16 h-16 object-cover rounded-full border-2 border-white shadow"
                            />
                            <img
                              src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado.imagen_visitante}`}
                              alt={partidoSeleccionado.nombre_visitante}
                              className="w-16 h-16 object-cover rounded-full border-2 border-white shadow"
                            />
                          </div>

                          <div className="flex sm:hidden justify-center gap-2 mt-0">
                            <h2 className="text-center font-semibold text-xs truncate max-w-[70px]">
                              {partidoSeleccionado.nombre_local}
                            </h2>
                            <h2 className="text-center font-semibold text-xs truncate max-w-[70px]">
                              {partidoSeleccionado.nombre_visitante}
                            </h2>
                          </div>

                          <div className="flex sm:hidden items-center justify-center gap-1 mt-0">
                            <p className="text-2xl font-bold text-gray-900">
                              {partidoSeleccionado.puntos_local}
                            </p>
                            <span className="text-lg font-light text-gray-400">&mdash;</span>
                            <p className="text-2xl font-bold text-gray-900">
                              {partidoSeleccionado.puntos_visitante}
                            </p>
                          </div>

                          {/* VISTA ORIGINAL SOLO EN DESKTOP/TABLET */}
                          <div className="hidden sm:flex flex-row items-center justify-center gap-6 sm:gap-12">
                            <div className="flex flex-col items-center w-24 sm:w-32">
                              <img
                                src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado.imagen_local}`}
                                alt={partidoSeleccionado.nombre_local}
                                className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full border-4 border-white shadow-lg"
                              />
                              <h2 className="mt-2 text-center font-bold text-lg sm:text-xl truncate max-w-full">
                                {partidoSeleccionado.nombre_local}
                              </h2>
                            </div>

                            <div className="flex items-center gap-4 sm:gap-6">
                              <p className="text-5xl sm:text-7xl font-black text-gray-900">
                                {partidoSeleccionado.puntos_local}
                              </p>
                              <span className="text-3xl sm:text-5xl font-light text-gray-400">&mdash;</span>
                              <p className="text-5xl sm:text-7xl font-black text-gray-900">
                                {partidoSeleccionado.puntos_visitante}
                              </p>
                            </div>

                            <div className="flex flex-col items-center w-24 sm:w-32">
                              <img
                                src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado.imagen_visitante}`}
                                alt={partidoSeleccionado.nombre_visitante}
                                className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-full border-4 border-white shadow-lg"
                              />
                              <h2 className="mt-2 text-center font-bold text-lg sm:text-xl truncate max-w-full">
                                {partidoSeleccionado.nombre_visitante}
                              </h2>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 sm:mt-8 flex flex-wrap justify-center gap-4 text-gray-700">
                          <div className="flex items-center gap-2">
                            <span className="text-xl sm:text-2xl" role="img" aria-label="Calendario">📅</span>
                            <span className="font-semibold text-sm sm:text-base">
                              {new Date(partidoSeleccionado.fecha + "T00:00:00").toLocaleDateString("es-ES", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl sm:text-2xl" role="img" aria-label="Balón de fútbol americano">🏈</span>
                            <span className="font-semibold text-sm sm:text-base">Jornada {partidoSeleccionado.jornada}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl sm:text-2xl" role="img" aria-label="Reloj">🕛</span>
                            <span className="font-semibold text-sm sm:text-base">{segundosAHora(partidoSeleccionado.hora)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl sm:text-2xl" role="img" aria-label="Estadio">🏟</span>
                            <span className="font-semibold text-sm sm:text-base">{partidoSeleccionado.cancha}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between w-full  py-5 gap-2">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 flex-1">
                            Tabla de Posiciones
                          </h3>
                          {urlEnVivo && (
                            <button
                              onClick={() => setVerEnVivo(true)}
                              className="bg-red-600 text-white px-4 py-2 rounded-lg shadow hover:bg-red-700 transition font-bold flex items-center gap-2"
                            >
                              🔴 En vivo
                            </button>
                          )}


                          <button
                            onClick={() => { setVista('jugador'); fetchEstadisticas(idPatida); }}
                            className="bg-blue-600 text-white font-semibold py-3 px-4 sm:px-8 rounded-lg shadow-lg hover:bg-blue-700 transition-colors text-sm sm:text-base ml-2"
                          >
                            Ver estadísticas por jugador
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          {estadisticas ? (
                            <table className="w-full text-left border-collapse bg-gray-50 rounded-xl overflow-hidden shadow-sm text-sm sm:text-base">
                              <thead className="bg-gray-200">
                                <tr>
                                  <th className="py-2 px-2 cursor-pointer">
                                    <span className="hidden sm:inline">Nombre</span>
                                    <span className="inline sm:hidden">Nom.</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer">
                                    <span className="hidden sm:inline">Puntos</span>
                                    <span className="inline sm:hidden">PU</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer">
                                    <span className="hidden sm:inline">Pases Completos</span>
                                    <span className="inline sm:hidden">PC</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer" >
                                    <span className="hidden sm:inline">Pases Anotación</span>
                                    <span className="inline sm:hidden">PTD</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer" >
                                    <span className="hidden sm:inline">Pases Atrapados</span>
                                    <span className="inline sm:hidden">PA</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer">
                                    <span className="hidden sm:inline">Tacleos</span>
                                    <span className="inline sm:hidden">T</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer">
                                    <span className="hidden sm:inline">Intercepciones</span>
                                    <span className="inline sm:hidden">INT</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer" >
                                    <span className="hidden sm:inline">Sacks</span>
                                    <span className="inline sm:hidden">S</span>
                                  </th>
                                  <th className="py-2 px-2 text-center cursor-pointer" >
                                    <span className="hidden sm:inline">Asistencias</span>
                                    <span className="inline sm:hidden">AST</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-t border-gray-200 transition-colors hover:bg-white">
                                  <td className="py-3 px-4 sm:px-6 font-medium text-gray-800">{partidoSeleccionado.nombre_local}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.puntos}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.pases_completos}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.pases_anotacion}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.pases_atrapados}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.tacleos}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.intercepcion}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.sacks}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalLocal.asistencias}</td>
                                </tr>
                                <tr className="border-t border-gray-200 transition-colors hover:bg-white">
                                  <td className="py-3 px-4 sm:px-6 font-medium text-gray-800">{partidoSeleccionado.nombre_visitante}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.puntos}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.pases_completos}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.pases_anotacion}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.pases_atrapados}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.tacleos}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.intercepcion}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.sacks}</td>
                                  <td className="py-3 px-4 text-center text-gray-700">{totalVisitante.asistencias}</td>
                                </tr>
                              </tbody>
                            </table>
                          ) : (
                            <p className="text-center text-gray-500 py-8">Cargando estadísticas...</p>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {vista === 'jugador' && estadisticas && (
                      <motion.div
                        key="jugador"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="p-4 sm:p-6" // Contenedor principal con padding
                      >
                        <h3 className="text-xl sm:text-2xl font-bold mb-6 text-gray-900 text-center">
                          Estadísticas por Jugador
                        </h3>
                        <div className="flex flex-col gap-4">
                          {/* Tabla del equipo local */}
                          <div className="w-full">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-2">
                              <h4 className="text-lg sm:text-xl font-bold text-gray-800">
                                {partidoSeleccionado.nombre_local}
                              </h4>

                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-2">
                                <input
                                  type="text"
                                  placeholder="Buscar jugador..."
                                  value={search}
                                  onChange={(e) => setSearch(e.target.value)}
                                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm sm:text-base w-full sm:w-64 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500"
                                />
                                <button
                                  onClick={() => { setVista('resumen'); fetchEstadisticas(idPatida); }}
                                  className="bg-gray-800 text-white font-semibold py-1 px-3 rounded-lg shadow-lg hover:bg-gray-700 transition-colors text-sm sm:text-base"
                                >
                                  Regresar
                                </button>
                              </div>

                            </div>

                            <div className="w-full overflow-x-auto max-h-64 rounded-xl">
                              <table className="w-max min-w-full table-fixed text-left text-xs sm:text-sm">
                                <thead className="bg-gray-200 sticky top-0 text-gray-700">
                                  <tr>
                                    <th className="py-2 px-2 w-16">Foto</th>
                                    <th className="py-2 px-2 cursor-pointer" onClick={() => handleSort("nombre")}>
                                      <span className="hidden sm:inline">Nombre</span>
                                      <span className="inline sm:hidden">Nom.</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("puntos")}>
                                      <span className="hidden sm:inline">Puntos</span>
                                      <span className="inline sm:hidden">PU</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("pases_completos")}>
                                      <span className="hidden sm:inline">Pases Completos</span>
                                      <span className="inline sm:hidden">PC</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("pases_anotacion")}>
                                      <span className="hidden sm:inline">Pases Anotación</span>
                                      <span className="inline sm:hidden">PTD</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("pases_atrapados")}>
                                      <span className="hidden sm:inline">Pases Atrapados</span>
                                      <span className="inline sm:hidden">PA</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("tacleos")}>
                                      <span className="hidden sm:inline">Tacleos</span>
                                      <span className="inline sm:hidden">T</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("intercepcion")}>
                                      <span className="hidden sm:inline">Intercepciones</span>
                                      <span className="inline sm:hidden">INT</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("sacks")}>
                                      <span className="hidden sm:inline">Sacks</span>
                                      <span className="inline sm:hidden">S</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("asistencias")}>
                                      <span className="hidden sm:inline">Asistencias</span>
                                      <span className="inline sm:hidden">AST</span>
                                    </th>
                                  </tr>
                                </thead>


                                <tbody>
                                  {filteredJugadores.map((jugador, index) => (
                                    <tr
                                      key={index}
                                      className={`border-t border-gray-200 transition-colors hover:bg-gray-100 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                        }`}
                                    >
                                      <td className="py-1 px-2 text-center align-middle w-16">
                                        <img
                                          src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${jugador.foto || jugador.imagen_equipo}`}
                                          alt={jugador.nombre}
                                          className="w-10 h-10 object-cover rounded-full border-2 border-gray-200 shadow-sm mx-auto"
                                        />

                                      </td>
                                      <td className="py-1 px-2 font-medium text-gray-800 align-middle text-[10px] sm:text-xs">
                                        {jugador.nombre} {jugador.apellido}
                                      </td>
                                      {renderStatsCells(jugador)}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                          </div>

                          {/* Tabla del equipo visitante */}
                          <div className="w-full">
                            <h4 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">{partidoSeleccionado.nombre_visitante}</h4>
                            <div className="w-full overflow-x-auto max-h-64 rounded-xl">
                              <table className="w-max min-w-full table-fixed text-left text-xs sm:text-sm">
                                <thead className="bg-gray-200 sticky top-0 text-gray-700">
                                  <tr>
                                    <th className="py-2 px-2 w-16">Foto</th>
                                    <th className="py-2 px-2 cursor-pointer" onClick={() => handleSort("nombre")}>
                                      <span className="hidden sm:inline">Nombre</span>
                                      <span className="inline sm:hidden">Nom.</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("puntos")}>
                                      <span className="hidden sm:inline">Puntos</span>
                                      <span className="inline sm:hidden">PU</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("pases_completos")}>
                                      <span className="hidden sm:inline">Pases Completos</span>
                                      <span className="inline sm:hidden">PC</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("pases_anotacion")}>
                                      <span className="hidden sm:inline">Pases Anotación</span>
                                      <span className="inline sm:hidden">PTD</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("pases_atrapados")}>
                                      <span className="hidden sm:inline">Pases Atrapados</span>
                                      <span className="inline sm:hidden">PA</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("tacleos")}>
                                      <span className="hidden sm:inline">Tacleos</span>
                                      <span className="inline sm:hidden">T</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("intercepcion")}>
                                      <span className="hidden sm:inline">Intercepciones</span>
                                      <span className="inline sm:hidden">INT</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("sacks")}>
                                      <span className="hidden sm:inline">Sacks</span>
                                      <span className="inline sm:hidden">S</span>
                                    </th>
                                    <th className="py-2 px-2 text-center cursor-pointer" onClick={() => handleSort("asistencias")}>
                                      <span className="hidden sm:inline">Asistencias</span>
                                      <span className="inline sm:hidden">AST</span>
                                    </th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {filteredJugadoresV.map((jugador, index) => (
                                    <tr
                                      key={index}
                                      className={`border-t border-gray-200 transition-colors hover:bg-gray-100 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                        }`}
                                    >
                                      <td className="py-1 px-2 text-center align-middle w-16">
                                        <img
                                          src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${jugador.foto || jugador.imagen_equipo}`}
                                          alt={jugador.nombre}
                                          className="w-10 h-10 object-cover rounded-full border-2 border-gray-200 shadow-sm mx-auto"
                                        />

                                      </td>

                                      <td className="py-1 px-2 font-medium text-gray-800 align-middle text-[10px] sm:text-xs">
                                        {jugador.nombre} {jugador.apellido}
                                      </td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.puntos}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.pases_completos}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.pases_anotacion}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.pases_atrapados}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.tacleos}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.intercepcion}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.sacks}</td>
                                      <td className="py-1 px-2 text-center text-[10px] sm:text-xs">{jugador.asistencias}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}