const partido = {
  torneo: 'Copa Nacional • Semifinal',
  equipoA: { nombre: 'Halcones', marcador: 102, logo: '/img/halcones.png', pos: '3°', record: '14-13' },
  equipoB: { nombre: 'Búfalos', marcador: 110, logo: '/img/bufalos.png', pos: '1°', record: '14-11' },
  fecha: 'Dom 10 Ago • Estadio Norte',
  resultado: 'BUF Avanza',
};

export default function PartidoDestacado() {
  return (
    <div className="bg-white rounded-2xl shadow-lg mx-4 my-4">
      <img src="/img/portada-bufalos.png" alt="Destacado" className="rounded-t-2xl" />
      <div className="px-4 py-3 space-y-2">
        <p className="text-gray-700 text-sm">{partido.torneo}</p>

        <div className="flex items-center justify-between">
          {/* Equipo A */}
          <div className="text-center">
            <img src={partido.equipoA.logo} alt={partido.equipoA.nombre} className="h-10 mx-auto" />
            <p className="text-sm">{partido.equipoA.nombre}</p>
            <p className="text-xs text-gray-500">{partido.equipoA.pos} • {partido.equipoA.record}</p>
          </div>

          {/* Marcador */}
          <div className="flex flex-col items-center">
            <p className="text-xl font-bold text-gray-900">{partido.equipoA.marcador} <span className="text-xs">FINAL</span> {partido.equipoB.marcador}</p>
            <p className="text-sm text-green-600 font-semibold">{partido.resultado}</p>
          </div>

          {/* Equipo B */}
          <div className="text-center">
            <img src={partido.equipoB.logo} alt={partido.equipoB.nombre} className="h-10 mx-auto" />
            <p className="text-sm">{partido.equipoB.nombre}</p>
            <p className="text-xs text-gray-500">{partido.equipoB.pos} • {partido.equipoB.record}</p>
          </div>
        </div>

        <button className="w-full text-sm mt-2 py-2 bg-yellow-400 rounded-xl text-black font-bold">
          🎥 Ver Replay
        </button>
      </div>
    </div>
  );
}
