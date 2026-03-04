import React, { useState, useMemo, useEffect } from "react";

export default function BookmarkTable({
  setVerTablero,
  partidoSeleccionado,
  setPartidoSeleccionado,
  setVerSeleccionado,
  tipoEquipo,
}) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("nombre");
  const [sortOrder, setSortOrder] = useState("asc");
  const [loading, setLoading] = useState(true);

  // Calcula id_equipo directamente, no como estado
  const id_equipo =
    tipoEquipo === "local" ? partidoSeleccionado.id_local : partidoSeleccionado.id_visitante;

  useEffect(() => {
    setLoading(true);
    fetch(
      `${process.env.REACT_APP_PLAYMAKERS_URL}/api/obtenerEstadisticas/${partidoSeleccionado.id_torneo}/${id_equipo}/${partidoSeleccionado.id_categoria}/${partidoSeleccionado.jornada}/${partidoSeleccionado.id}`
    )
      .then((res) => res.json())
      .then((json) => {
        const lista = json.estadisticas || [];

        const formatted = lista.map((item) => ({
          id: item.id,
          nombre: item.nombre,
          equipo: `Equipo #${item.id_equipo}`,
          jersey: item.numero_camisa,
          puntos: item.puntos,
          pases_completos: item.pases_completos,
          pases_anotacion: item.pases_anotacion,
          pases_atrapados: item.pases_atrapados,
          tacleos: item.tacleos,
          intercepcion: item.intercepcion,
          sacks: item.sacks,
          asistencias: item.asistencias,
          date: new Date(item.fecha_creacion).toISOString().split("T")[0],
        }));

        setData(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error al cargar datos:", err);
        setLoading(false);
      });
  }, [partidoSeleccionado, id_equipo]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredData = useMemo(() => {
    const filtered = data.filter((b) =>
      b.nombre.toLowerCase().includes(search.toLowerCase())
    );

    return filtered.sort((a, b) => {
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
  }, [search, sortField, sortOrder, data]);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 h-[90%] w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <input
          type="text"
          placeholder="🔍 Buscar jugador..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black/10 transition w-full sm:w-1/2"
        />
        <div className="flex justify-end">
          <button
            onClick={() => {
              setVerTablero(false);
              setPartidoSeleccionado(partidoSeleccionado);
              setVerSeleccionado(true);
            }}
            className="text-gray-500 hover:text-blue-500 text-2xl font-bold leading-none"
          >
            Regresar
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[380px] overflow-y-auto ">
        {loading ? (
          <p className="text-center text-gray-400 py-6">Cargando datos...</p>
        ) : (
          <table className="min-w-full text-sm ">
            <thead>
              <tr className="text-left text-gray-500 uppercase text-xs border-b">
                {[
                  { key: "nombre", label: "Jugador" },
                  { key: "jersey", label: "Jersey" },
                  { key: "puntos", label: "Puntos" },
                  { key: "pases_completos", label: "Pases Completos" },
                  { key: "pases_anotacion", label: "Pases Anotación" },
                  { key: "pases_atrapados", label: "Pases Atrapados" },
                  { key: "tacleos", label: "Tacleos" },
                  { key: "intercepcion", label: "Intercepción" },
                  { key: "sacks", label: "Sacks" },
                  { key: "asistencias", label: "Asistencias" },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 cursor-pointer hover:underline"
                  >
                    {col.label}{" "}
                    {sortField === col.key && (sortOrder === "asc" ? "▲" : "▼")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-gray-50 transition-colors border-b last:border-none"
                  >
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {row.nombre}
                    </td>
                    <td className="px-4 py-3">{row.jersey || "Sin Jersey"}</td>
                    <td className="px-4 py-3">{row.puntos}</td>
                    <td className="px-4 py-3">{row.pases_completos}</td>
                    <td className="px-4 py-3">{row.pases_anotacion}</td>
                    <td className="px-4 py-3">{row.pases_atrapados}</td>
                    <td className="px-4 py-3">{row.tacleos}</td>
                    <td className="px-4 py-3">{row.intercepcion}</td>
                    <td className="px-4 py-3">{row.sacks}</td>
                    <td className="px-4 py-3">{row.asistencias}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="12"
                    className="px-4 py-6 text-center text-gray-400"
                  >
                    No se encontraron resultados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
