import React, { useState, useMemo, useEffect } from "react";
import CategoriaSelect from './CategoriaSelect';
import { motion } from "framer-motion";
import { Award, Search, Trophy, Star } from "lucide-react";
import { io } from "socket.io-client";

const BASE_URL = process.env.REACT_APP_PLAYMAKERS_URL;
const IMG_BASE_URL = process.env.REACT_APP_PLAYMAKERS_URL_IMG;
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL;

const socket = io(process.env.REACT_APP_SOCKET_URL, {
  transports: ["websocket"],
  withCredentials: true,
});

export default function BookmarkTableGen({
  categorias,
  torneoSeleccionado,
  setCategorias,
  partidoSeleccionado
}) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("equipos");
  const [statPodio, setStatPodio] = useState("puntos");
  const [refreshKey, setRefreshKey] = useState(0);
  const [mostrarTodos, setMostrarTodos] = useState(false);

  const STATS_CONFIG = {
    equipos: [
      { key: "puntos", label: "Puntos", short: "PTS" },
      { key: "juegos_jugados", label: "Juegos Jugados", short: "JJ" },
      { key: "juegos_ganados", label: "Ganados", short: "JG" },
      { key: "juegos_perdidos", label: "Perdidos", short: "JP" },
      { key: "puntos_recibidos", label: "Recibidos", short: "REC" },
      { key: "puntos_diferencia", label: "Diferencia", short: "DIFF" },
    ],
    jugadores: [
      { key: "puntos", label: "Puntos", short: "PTS" },
      { key: "pases_completos", label: "Pases Completos", short: "PC" },
      { key: "pases_anotacion", label: "Touchdowns", short: "TD" },
      { key: "pases_atrapados", label: "Atrapados", short: "PA" },
      { key: "tacleos", label: "Tacleos", short: "TC" },
      { key: "intercepcion", label: "Intercepciones", short: "INT" },
      { key: "sacks", label: "Sacks", short: "SK" },
      { key: "asistencias", label: "Asistencias", short: "AS" },
    ]
  };

  useEffect(() => {
    setStatPodio("puntos");
  }, [viewMode]);

  useEffect(() => {
    const handler = (actualizacion) => {
      console.log("Actualización recibida en Posiciones:", actualizacion);
      // Forzamos un refresco de los datos cuando hay una actualización de resultado
      setRefreshKey(prev => prev + 1);
    };

    socket.on("actualizacion_resultado", handler);
    return () => socket.off("actualizacion_resultado", handler);
  }, []);

  useEffect(() => {
    if (!torneoSeleccionado || !categorias) return;
    setLoading(true);

    const endpoint =
      viewMode === "equipos"
        ? `${BASE_URL}/api/estadisticas/${torneoSeleccionado}/${categorias}`
        : `${BASE_URL}/api/estadisticasJugador/${torneoSeleccionado}/${categorias}`;
    fetch(endpoint)
      .then((res) => res.json())
      .then((json) => {
        console.log("Raw API Data (Equipos):", json);
        let formatted;
        if (viewMode === "equipos") {
          formatted = json.map((item) => ({
            id: item.id,
            puntos: (item.puntos || 0) + (item.total_puntos || 0),
            juegos_jugados: item.juegos_jugados,
            juegos_ganados: item.juegos_ganados,
            juegos_perdidos: item.juegos_perdidos,
            puntos_anotados: item.puntos_anotados,
            puntos_recibidos: item.puntos_recibidos,
            puntos_diferencia: item.puntos_diferencia,
            nombre_equipo: `${item.nombre_equipo}`,
            imagen: item.imagen,
            total_puntos: item.total_puntos
          }));
        } else {
          formatted = json.map((item, index) => ({
            id: index,
            foto: item.foto,
            nombre: item.nombre,
            apellido: `${item.apellido} ${item.numero_camisa || ""}`,
            nombre_equipo: `${item.nombre_equipo} (${item.catnombre})`,
            puntos: item.puntos,
            pases_completos: item.pases_completos,
            pases_anotacion: item.pases_anotacion,
            pases_atrapados: item.pases_atrapados,
            tacleos: item.tacleos,
            intercepcion: item.intercepcion,
            sacks: item.sacks,
            asistencias: item.asistencias
          }));
        }
        setData(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error al cargar datos:", err);
        setLoading(false);
      });
  }, [partidoSeleccionado, viewMode, categorias, torneoSeleccionado, refreshKey]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const rankedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      let valA = a[statPodio] ?? 0;
      let valB = b[statPodio] ?? 0;
      return Number(valB) - Number(valA);
    });
    return sorted.map((item, i) => ({ ...item, ranking: i + 1 }));
  }, [data, statPodio]);

  const filteredData = useMemo(() => {
    let filtered = rankedData.filter((b) =>
      (viewMode === "equipos" ? b.nombre_equipo : `${b.nombre} ${b.apellido}`)
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    if (sortField) {
      filtered = [...filtered].sort((a, b) => {
        let valA = a[sortField] ?? "";
        let valB = b[sortField] ?? "";
        if (!isNaN(valA) && valA !== "") {
          valA = Number(valA);
          valB = Number(valB);
        }
        if (typeof valA === "string") {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }
        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
    }
    return filtered;
  }, [search, rankedData, viewMode, sortField, sortOrder]);

  const dataAMostrar = mostrarTodos ? filteredData : filteredData.slice(0, 5);

  const top3 = useMemo(() => rankedData.slice(0, 3), [rankedData]);

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1: return "bg-amber-100 text-amber-600 border-amber-200";
      case 2: return "bg-slate-100 text-slate-500 border-slate-200";
      case 3: return "bg-orange-100 text-orange-600 border-orange-200";
      default: return "bg-gray-50 text-gray-400 border-gray-100";
    }
  };

  return (
    <div className="bg-white min-h-full flex flex-col p-4 sm:p-6 space-y-8 rounded-[2rem] border border-gray-100 shadow-sm">
      {/* Header & Search */}
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 uppercase tracking-widest">
            {viewMode === "equipos" ? "Posiciones" : "Líderes"}
          </h2>
          <div className="flex p-1 bg-gray-100 rounded-xl border border-gray-200">
            <button onClick={() => { setViewMode("equipos"); setMostrarTodos(false); }} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'equipos' ? 'bg-white text-indigo-600 shadow-md' : 'text-gray-400'}`}>Equipos</button>
            <button onClick={() => { setViewMode("jugadores"); setMostrarTodos(false); }} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'jugadores' ? 'bg-white text-indigo-600 shadow-md' : 'text-gray-400'}`}>Jugadores</button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 relative z-[30]">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-3 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 pl-12 pr-4 py-3 rounded-2xl text-sm font-medium text-gray-700 placeholder:text-gray-400 focus:bg-white focus:border-indigo-400 outline-none transition-all"
            />
          </div>
          <CategoriaSelect torneoSeleccionado={torneoSeleccionado} setCategoriaSeleccionada={setCategorias} categoriaSeleccionada={categorias} />
        </div>
      </div>

      {/* Stats Selector Panel */}
      {!loading && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
            {STATS_CONFIG[viewMode].map((stat) => (
              <button
                key={stat.key}
                onClick={() => setStatPodio(stat.key)}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all border ${statPodio === stat.key
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100 scale-105"
                  : "bg-white text-gray-400 border-gray-100 hover:border-indigo-200 hover:text-indigo-500"
                  }`}
              >
                {stat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Simple Staircase Podium */}
      {!loading && !search && top3.length > 0 && (
        <div className="flex items-end justify-center gap-4 sm:gap-12 py-10 px-2 bg-gradient-to-t from-indigo-50/50 to-transparent rounded-[3rem] border border-indigo-50/30">
          {/* 2nd Place */}
          {top3[1] && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
              <div className="relative mb-3">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[3px] border-indigo-100 p-1 flex items-center justify-center bg-white shadow-xl overflow-hidden ring-4 ring-gray-50/50">
                  <img src={`${IMG_BASE_URL}/storage/${viewMode === 'equipos' ? top3[1].imagen : top3[1].foto}`} className="w-full h-full rounded-full object-cover" alt="" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-7 h-7 bg-indigo-400 text-white rounded-full flex items-center justify-center text-xs font-bold border-2 border-white shadow-md">2</div>
              </div>
              <p className="text-gray-800 text-xs font-bold uppercase tracking-tight text-center line-clamp-1 w-24 mb-1">{viewMode === 'equipos' ? top3[1].nombre_equipo : top3[1].nombre}</p>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-gray-100 shadow-sm transition-all">
                  <Star size={10} className="text-amber-500 fill-amber-500" />
                  <p className="text-[10px] font-black text-gray-500">
                    {top3[1][statPodio]} <span className="text-[8px] opacity-70 uppercase">{STATS_CONFIG[viewMode].find(s => s.key === statPodio)?.short}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* 1st Place */}
          {top3[0] && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center z-10 scale-110 sm:scale-125">
              <div className="relative mb-3">
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-amber-400">
                  <Trophy size={32} fill="currentColor" strokeWidth={1} className="drop-shadow-sm" />
                </div>
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-[4px] border-indigo-200 p-1 flex items-center justify-center bg-white shadow-2xl shadow-indigo-100 overflow-hidden ring-8 ring-indigo-50/30">
                  <img src={`${IMG_BASE_URL}/storage/${viewMode === 'equipos' ? top3[0].imagen : top3[0].foto}`} className="w-full h-full rounded-full object-cover" alt="" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-black border-2 border-white shadow-lg">1</div>
              </div>
              <p className="text-gray-900 text-sm font-black uppercase tracking-tight text-center line-clamp-1 w-28 mb-1">{viewMode === 'equipos' ? top3[0].nombre_equipo : top3[0].nombre}</p>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-indigo-200 shadow-md">
                  <Star size={10} className="text-amber-500 fill-amber-500" />
                  <p className="text-[11px] font-black text-indigo-600">
                    {top3[0][statPodio]} <span className="text-[8px] opacity-70 uppercase">{STATS_CONFIG[viewMode].find(s => s.key === statPodio)?.short}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3rd Place */}
          {top3[2] && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
              <div className="relative mb-3">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[3px] border-indigo-100 p-1 flex items-center justify-center bg-white shadow-xl overflow-hidden ring-4 ring-gray-50/50">
                  <img src={`${IMG_BASE_URL}/storage/${viewMode === 'equipos' ? top3[2].imagen : top3[2].foto}`} className="w-full h-full rounded-full object-cover" alt="" />
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-7 h-7 bg-indigo-300 text-white rounded-full flex items-center justify-center text-xs font-bold border-2 border-white shadow-md">3</div>
              </div>
              <p className="text-gray-800 text-xs font-bold uppercase tracking-tight text-center line-clamp-1 w-24 mb-1">{viewMode === 'equipos' ? top3[2].nombre_equipo : top3[2].nombre}</p>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-gray-100 shadow-sm transition-all">
                  <Star size={10} className="text-amber-500 fill-amber-500" />
                  <p className="text-[10px] font-black text-gray-500">
                    {top3[2][statPodio]} <span className="text-[8px] opacity-70 uppercase">{STATS_CONFIG[viewMode].find(s => s.key === statPodio)?.short}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Main Table List */}
      <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="overflow-x-auto overflow-y-auto no-scrollbar flex-1">
          {loading ? (
            <div className="p-20 text-center text-gray-400 uppercase text-[10px] font-black tracking-widest animate-pulse">Cargando datos...</div>
          ) : (
            <table className="min-w-full border-separate border-spacing-0">
              <thead className="bg-gray-50 sticky top-0 z-10 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">#</th>
                  {viewMode === "equipos" ? [
                    { key: "nombre_equipo", label: "Equipo" },
                    { key: "juegos_jugados", label: "JJ" },
                    { key: "juegos_ganados", label: "JG" },
                    { key: "juegos_perdidos", label: "JP" },
                    { key: "puntos_anotados", label: "PA" },
                    { key: "puntos_recibidos", label: "PR" },
                    { key: "puntos_diferencia", label: "AVG" }
                  ].map(col => (
                    <th key={col.key} onClick={() => handleSort(col.key)} className="px-3 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-indigo-600 transition-colors border-b border-gray-100">
                      <div className="flex items-center gap-1">{col.label}{sortField === col.key && (sortOrder === "asc" ? "▲" : "▼")}</div>
                    </th>
                  )) : [
                    { key: "nombre", label: "Atleta" },
                    { key: "nombre_equipo", label: "Equipo" },
                    { key: "puntos", label: "PTS" },
                    { key: "pases_completos", label: "PC" },
                    { key: "pases_anotacion", label: "TD" },
                    { key: "pases_atrapados", label: "PA" },
                    { key: "tacleos", label: "TC" },
                    { key: "intercepcion", label: "INT" },
                    { key: "sacks", label: "SK" },
                    { key: "asistencias", label: "AS" }
                  ].map(col => (
                    <th key={col.key} onClick={() => handleSort(col.key)} className="px-3 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-indigo-600 transition-colors border-b border-gray-100">
                      <div className="flex items-center gap-1">{col.label}{sortField === col.key && (sortOrder === "asc" ? "▲" : "▼")}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {dataAMostrar.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/80 transition-all group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[11px] font-black border transition-all group-hover:scale-110 shadow-sm ${row.ranking <= 3 ? getRankBadge(row.ranking) : 'bg-gray-50 text-gray-400 border-gray-100'
                        }`}>
                        {row.ranking}
                      </div>
                    </td>
                    {viewMode === "equipos" ? (
                      <>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 sm:gap-4">
                            <img src={`${IMG_BASE_URL}/storage/${row.imagen}`} className="w-10 h-10 rounded-full border-2 border-white shadow-xl object-cover bg-gray-50" alt="" />
                            <span className="text-sm font-bold text-gray-800 uppercase tracking-tight group-hover:text-indigo-600 transition-colors hidden sm:inline-block">{row.nombre_equipo}</span>
                          </div>
                        </td>
                        <td className="px-3 py-4 text-xs font-bold text-gray-400 tabular-nums">{row.juegos_jugados}</td>
                        <td className="px-3 py-4 text-xs font-bold text-emerald-600 tabular-nums">{row.juegos_ganados}</td>
                        <td className="px-3 py-4 text-xs font-bold text-rose-500 tabular-nums">{row.juegos_perdidos}</td>
                        <td className="px-3 py-4 text-xs font-bold text-gray-300 tabular-nums">{row.puntos_anotados}</td>
                        <td className="px-3 py-4 text-xs font-bold text-indigo-600 tabular-nums">{row.puntos_recibidos} </td>
                        <td className="px-3 py-4"><span className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${Number(row.puntos_diferencia) >= 0 ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-100' : 'bg-rose-500 text-white shadow-sm shadow-rose-100'}`}>{row.puntos_diferencia > 0 ? `+${row.puntos_diferencia}` : row.puntos_diferencia}</span></td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-4">
                            <img src={`${IMG_BASE_URL}/storage/${row.foto}`} className="w-10 h-10 rounded-full border-2 border-white shadow-xl object-cover bg-gray-50" alt="" />
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-gray-800 leading-tight group-hover:text-indigo-600 transition-colors">{row.nombre}</span>
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{row.apellido}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap"><span className="text-[10px] font-black text-indigo-500 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg uppercase">{row.nombre_equipo.split('(')[0]}</span></td>
                        <td className="px-3 py-4 text-xs font-bold text-gray-800 tabular-nums">{row.puntos}</td>
                        <td className="px-3 py-4 text-xs font-bold text-gray-400 tabular-nums">{row.pases_completos}</td>
                        <td className="px-3 py-4 text-xs font-bold text-emerald-600 tabular-nums">{row.pases_anotacion}</td>
                        <td className="px-3 py-4 text-xs font-bold text-orange-600 tabular-nums">{row.pases_atrapados}</td>
                        <td className="px-3 py-4 text-xs font-bold text-blue-600 tabular-nums">{row.tacleos}</td>
                        <td className="px-3 py-4 text-xs font-bold text-purple-600 tabular-nums">{row.intercepcion}</td>
                        <td className="px-3 py-4 text-xs font-bold text-red-600 tabular-nums">{row.sacks}</td>
                        <td className="px-3 py-4 text-xs font-bold text-indigo-400 tabular-nums">{row.asistencias}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!loading && filteredData.length > 5 && (
          <div className="p-4 border-t border-gray-100 flex justify-center">
            <button
              onClick={() => setMostrarTodos(!mostrarTodos)}
              className="py-2.5 px-6 bg-indigo-50 border border-indigo-100 rounded-xl text-xs font-black text-indigo-600 hover:bg-indigo-100 transition-all active:scale-95 uppercase tracking-widest shadow-sm"
            >
              {mostrarTodos ? "Ver menos" : `Ver todos (${filteredData.length})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
