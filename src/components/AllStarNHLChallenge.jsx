import React, { useState, useEffect, useRef } from 'react';
import { LayoutGrid, Search, Plus, Trophy, X, User, Activity, Clock, CheckCircle, ChevronRight, Filter, Crown, Target, Zap, TrendingUp, Users, MapPin, Calendar, Hash } from 'lucide-react';
import ReactDOM from 'react-dom';

const AllStarNHLChallenge = ({ idTorneo }) => {
  const [tournamentData, setTournamentData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('8u');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeBubble, setActiveBubble] = useState(null);
  const [teamImagesMap, setTeamImagesMap] = useState({});
  const [stats, setStats] = useState({
    totalMatches: 0,
    completedMatches: 0,
    totalTeams: 0
  });
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const bubbleRef = useRef(null);

  // Cerrar burbuja al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setActiveBubble(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus en el input de búsqueda cuando se activa
  useEffect(() => {
    if (searchActive && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchActive]);

  // Posicionar burbuja cuando está activa
  useEffect(() => {
    if (activeBubble && bubbleRef.current) {
      const updatePosition = () => {
        const [matchId, teamName] = activeBubble.split('-');
        const buttonElement = document.querySelector(`[data-match-id="${matchId}"][data-team="${teamName}"]`);

        if (buttonElement && bubbleRef.current) {
          const rect = buttonElement.getBoundingClientRect();
          const bubble = bubbleRef.current;

          // Calcular posición
          const top = rect.top + window.scrollY - bubble.offsetHeight - 10;
          const left = rect.left + window.scrollX + (rect.width / 2) - (bubble.offsetWidth / 2);

          // Asegurar que no se salga de la pantalla
          const viewportWidth = window.innerWidth;
          const bubbleWidth = bubble.offsetWidth;

          let finalLeft = left;
          if (left < 10) finalLeft = 10;
          if (left + bubbleWidth > viewportWidth - 10) {
            finalLeft = viewportWidth - bubbleWidth - 10;
          }

          bubble.style.top = `${Math.max(10, top)}px`;
          bubble.style.left = `${finalLeft}px`;
        }
      };

      updatePosition();
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);

      return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
      };
    }
  }, [activeBubble]);

  // Consumir la API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${process.env.REACT_APP_PLAYMAKERS_URL}/api/getPartidasTorneo?id_torneo=${idTorneo}`
        );

        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        setTournamentData(data);

        // Crear mapa de imágenes de equipos
        const imagesMap = {};
        let totalMatches = 0;
        let completedMatches = 0;
        const teamSet = new Set();

        data.forEach(category => {
          category.rounds.forEach(round => {
            round.matches.forEach(match => {
              totalMatches++;
              if (match.estatus === 2) completedMatches++;

              // Mapear imágenes de equipos
              if (match.imagenes) {
                if (match.teams[0] && match.imagenes.local) {
                  imagesMap[match.teams[0]] = match.imagenes.local;
                  teamSet.add(match.teams[0]);
                }
                if (match.teams[1] && match.imagenes.visitante) {
                  imagesMap[match.teams[1]] = match.imagenes.visitante;
                  teamSet.add(match.teams[1]);
                }
              }

              // Agregar equipos al set
              match.teams.forEach(team => teamSet.add(team));
            });
          });
        });

        setTeamImagesMap(imagesMap);
        setStats({
          totalMatches,
          completedMatches,
          totalTeams: teamSet.size
        });

      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (idTorneo) {
      fetchData();
    }
  }, [idTorneo]);

  // Obtener las rondas de la categoría seleccionada
  const selectedCategoryData = tournamentData.find(cat => cat.category === selectedCategory);
  const rounds = selectedCategoryData ? selectedCategoryData.rounds : [];

  // Obtener todos los equipos únicos de todas las categorías
  const getAllTeams = () => {
    const teams = new Set();
    tournamentData.forEach(category => {
      category.rounds.forEach(round => {
        round.matches.forEach(match => {
          match.teams.forEach(team => teams.add(team));
        });
      });
    });
    return Array.from(teams).sort();
  };

  // Filtrar equipos basados en la búsqueda
  const filteredTeams = getAllTeams().filter(team =>
    team.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Verificar si un equipo ganó un partido específico
  const isTeamWinner = (match, team) => {
    return match.winner === team;
  };

  // Verificar si el equipo participó en el partido (para los bordes)
  const isTeamInMatch = (match, team) => {
    return selectedTeam ? match.teams.includes(selectedTeam) : false;
  };

  // Obtener el texto del estatus
  const getStatusText = (estatus) => {
    return estatus === 1 ? 'Pendiente' : 'Finalizado';
  };

  // Obtener el color del estatus
  const getStatusColor = (estatus) => {
    return estatus === 1 ? 'text-yellow-500' : 'text-green-500';
  };

  // Obtener el color de fondo del estatus
  const getStatusBgColor = (estatus) => {
    return estatus === 1 ? 'bg-yellow-500/10' : 'bg-green-500/10';
  };

  // Obtener el color del borde del estatus
  const getStatusBorderColor = (estatus) => {
    return estatus === 1 ? 'border-yellow-500/20' : 'border-green-500/20';
  };

  // Obtener el icono del estatus
  const getStatusIcon = (estatus) => {
    return estatus === 1 ? <Clock size={14} /> : <CheckCircle size={14} />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#15151e]">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-[#2a2e35] rounded-full"></div>
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-t-yellow-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-6 text-gray-400 font-medium tracking-wide">Cargando datos del torneo...</p>
          <p className="text-sm text-gray-600 mt-2">Preparando el escenario del campeonato</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#15151e]">
        <div className="text-center p-8 bg-[#1c1f24]/80 backdrop-blur-sm rounded-2xl border border-red-500/30 shadow-2xl shadow-red500/5 max-w-md">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <X size={32} className="text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Error de conexión</h3>
          <p className="text-gray-400 mb-6">No se pudieron cargar los datos: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-300 shadow-lg hover:shadow-yellow-500/25"
          >
            Reintentar conexión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#15151e] text-gray-400 font-sans relative">
      {/* Header superior fijo */}
      <header className="sticky top-0 z-50 bg-[#111315]/90 backdrop-blur-xl border-b border-gray-800/50">
        <div className="px-6 md:px-10 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl">
                <Trophy className="text-yellow-500" size={24} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  {tournamentData?.[0]?.torneo ?? 'Torneo'}
                </h1>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter size={16} className="text-gray-600" />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {tournamentData.map(category => (
                      <button
                        key={category.category}
                        onClick={() => setSelectedCategory(category.category)}
                        className={`px-4 py-1 rounded-xl transition-all duration-300 whitespace-nowrap ${selectedCategory === category.category
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold shadow-lg shadow-yellow-500/15'
                          : 'bg-[#1c1f24] text-gray-400 hover:bg-[#2a2e35] hover:text-white border border-gray-800'
                          }`}
                      >
                        {category.category}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-6">
                <StatBadge icon={<Trophy size={16} />} value={stats.completedMatches} label="Partidos Jugados" color="green" />
                <StatBadge icon={<Clock size={16} />} value={stats.totalMatches - stats.completedMatches} label="Pendientes" color="yellow" />
                <StatBadge icon={<Users size={16} />} value={stats.totalTeams} label="Equipos" color="blue" />
              </div>

              {searchActive ? (
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Buscar equipo..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-[#1c1f24] border border-gray-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 transition-all"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setSearchActive(false);
                      setSearchQuery('');
                    }}
                    className="p-2.5 bg-[#1c1f24] hover:bg-[#2a2e35] transition-all duration-300 rounded-xl border border-gray-800 hover:border-gray-700 "
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setSearchActive(true)}
                  className="p-2.5 bg-gradient-to-br from-[#1c1f24] to-[#25282c] hover:from-[#2a2e35] hover:to-[#30343a] transition-all duration-300 rounded-xl border border-gray-800 hover:border-gray-700 shadow-lg hover:shadow-xl"
                >
                  <Search size={20} />
                </button>
              )}
            </div>

          </div>
        </div>

      </header>

      {/* Contenido principal */}
      <main className="p-4 md:p-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Bracket principal */}
          <div className="flex-1 overflow-x-auto bg-gradient-to-br from-[#111315] to-[#0f1214] rounded-2xl border border-gray-800/50 p-6 shadow-2xl relative z-10">
            <div className="flex gap-8 md:gap-16 min-w-[800px] lg:min-w-0">
              {rounds.map((round, roundIdx) => (
                <div key={roundIdx} className="flex flex-col flex-1 items-center">
                  <div className="mb-8 text-center w-full">
                    <div className="relative">
                      <h3 className="text-lg font-bold text-white mb-2">{round.round}</h3>
                      <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent w-full"></div>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-yellow-500 rounded-full"></div>
                    </div>
                  </div>

                  <div className={`flex flex-col justify-around w-full h-[500px] md:h-[600px] gap-6`}>
                    {round.matches.map((match, matchIdx) => (
                      <div key={matchIdx} className="relative flex items-center justify-center group">
                        {/* Badge de estatus */}
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${getStatusBgColor(match.estatus)} border ${getStatusBorderColor(match.estatus)} shadow-lg backdrop-blur-sm`}>
                            {getStatusIcon(match.estatus)}
                            <span className={`text-xs font-bold ${getStatusColor(match.estatus)}`}>
                              {getStatusText(match.estatus)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 z-10 pt-4">
                          {match.teams.map((team, tIdx) => (
                            <div key={tIdx} className="relative">
                              <TeamCard
                                name={team}
                                isActive={selectedTeam === team}
                                isWinner={isTeamWinner(match, team)}
                                onClick={() => setActiveBubble(activeBubble === `${match.id}-${team}` ? null : `${match.id}-${team}`)}
                                isSelectedTeam={selectedTeam === team}
                                matchEstatus={match.estatus}
                                matchWinner={match.winner}
                                teamName={team}
                                images={{
                                  [match.teams[0]]: match.imagenes?.local,
                                  [match.teams[1]]: match.imagenes?.visitante
                                }}
                                score={match.score}
                                matchId={match.id}
                              />
                            </div>
                          ))}
                        </div>

                        {/* Líneas de conexión */}
                        {matchIdx < round.matches.length - 1 && (
                          <div className="absolute -right-4 md:-right-8 w-4 md:w-8 h-full flex items-center">
                            <div className={`
                              border-r-2 ${isTeamInMatch(match, selectedTeam) ? 'border-blue-500/60' : 'border-gray-800'} w-full
                              ${matchIdx % 2 === 0 ? 'h-1/2 translate-y-1/2 border-t-2 rounded-tr-xl' : 'h-1/2 -translate-y-1/2 border-b-2 rounded-br-xl'}
                              transition-all duration-300
                            `}></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar derecho */}
          <aside className="w-full lg:w-96 flex-shrink-0 space-y-6 relative z-10">
            {/* Sección de equipo seleccionado */}
            {selectedTeam && (
              <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-2xl border border-blue-500/30 p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Target size={20} className="text-blue-400" />
                    Equipo Seleccionado
                  </h3>
                  <button
                    onClick={() => setSelectedTeam(null)}
                    className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors"
                  >
                    <X size={18} className="text-gray-400 hover:text-white" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center overflow-hidden">
                    {teamImagesMap[selectedTeam] ? (
                      <img
                        src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${teamImagesMap[selectedTeam]}`}
                        alt={selectedTeam}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`absolute inset-0 flex items-center justify-center text-white font-bold text-xl ${teamImagesMap[selectedTeam] ? 'hidden' : ''}`}>
                      {selectedTeam.charAt(0)}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">{selectedTeam}</h4>
                    <p className="text-sm text-gray-400 mt-1">Haz clic en los partidos para ver estadísticas</p>
                  </div>
                </div>
              </div>
            )}

            {/* Estadísticas móviles */}
            <div className="lg:hidden grid grid-cols-3 gap-4">
              <StatBadge icon={<Trophy size={16} />} value={stats.completedMatches} label="Jugados" color="green" small />
              <StatBadge icon={<Clock size={16} />} value={stats.totalMatches - stats.completedMatches} label="Pendientes" color="yellow" small />
              <StatBadge icon={<Users size={16} />} value={stats.totalTeams} label="Equipos" color="blue" small />
            </div>

            {/* Lista de equipos */}
            <section className="bg-gradient-to-br from-[#111315] to-[#0f1214] rounded-2xl border border-gray-800/50 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users size={20} className="text-yellow-500" />
                  Equipos del Torneo
                </h3>
                <span className="text-xs font-semibold px-3 py-1 bg-gray-800/50 rounded-full">
                  {searchQuery ? filteredTeams.length : getAllTeams().length}
                </span>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                {searchQuery ? (
                  filteredTeams.length > 0 ? (
                    filteredTeams.map((team, index) => (
                      <TeamSearchResult
                        key={index}
                        team={team}
                        selectedTeam={selectedTeam}
                        setSelectedTeam={setSelectedTeam}
                        searchQuery={searchQuery}
                        teamImagesMap={teamImagesMap}
                      />
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Search size={32} className="text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-500">No se encontraron equipos</p>
                    </div>
                  )
                ) : (
                  getAllTeams().map((team, index) => (
                    <TeamSearchResult
                      key={index}
                      team={team}
                      selectedTeam={selectedTeam}
                      setSelectedTeam={setSelectedTeam}
                      teamImagesMap={teamImagesMap}
                    />
                  ))
                )}
              </div>

              {searchQuery && (
                <div className="mt-4 pt-4 border-t border-gray-800/50">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSearchActive(false);
                    }}
                    className="text-sm text-gray-500 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <X size={14} />
                    Limpiar búsqueda
                  </button>
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>

      {/* BURBUJA FLOTANTE - Renderizada como portal */}
      {activeBubble && ReactDOM.createPortal(
        <div
          ref={bubbleRef}
          className="fixed z-[9999] w-72 bg-gradient-to-br from-[#1c1f24] to-[#15181d] border border-gray-700/80 rounded-2xl shadow-2xl p-5 animate-in fade-in zoom-in duration-200 backdrop-blur-sm"
          style={{
            transformOrigin: 'bottom center'
          }}
        >
          {/* Flechita de la burbuja */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-gradient-to-br from-[#1c1f24] to-[#15181d] border-r border-b border-gray-700/80 rotate-45"></div>

          <MatchSummaryBubbleContent
            activeBubble={activeBubble}
            tournamentData={tournamentData}
            selectedCategory={selectedCategory}
            onClose={() => setActiveBubble(null)}
          />
        </div>,
        document.body
      )}

    </div>
  );
};

// Componente para badge de estadísticas
const StatBadge = ({ icon, value, label, color, small = false }) => {
  const colorClasses = {
    green: 'bg-green-500/10 text-green-500 border-green-500/20',
    yellow: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    blue: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  };

  return (
    <div className={`${small ? 'p-3' : 'p-2'} rounded-xl border ${colorClasses[color]} backdrop-blur-sm`}>
      <div className="flex items-center gap-3">
        <div className={`${small ? 'p-2' : 'p-2.5'} rounded-lg ${colorClasses[color].split(' ')[0]} border ${colorClasses[color].split(' ')[2]}`}>
          {icon}
        </div>
        <div>
          <div className={`${small ? 'text-xl' : 'text-2xl'} font-bold text-white`}>{value}</div>
          <div className={`${small ? 'text-xs' : 'text-sm'} font-medium mt-1`}>{label}</div>
        </div>
      </div>
    </div>
  );
};

// Componente para resultado de búsqueda de equipo
const TeamSearchResult = ({ team, selectedTeam, setSelectedTeam, searchQuery, teamImagesMap }) => {
  const highlightMatch = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, index) =>
      regex.test(part) ? (
        <span key={index} className="text-yellow-500 font-bold">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  // Obtener imagen del equipo
  const teamImage = teamImagesMap[team];

  return (
    <div
      onClick={() => setSelectedTeam(selectedTeam === team ? null : team)}
      className={`group flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-300 ${selectedTeam === team
        ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border-blue-500/40 shadow-lg shadow-blue-500/10'
        : 'bg-[#1c1f24] border-gray-800 hover:bg-[#25282c] hover:border-gray-700'
        }`}
    >
      {/* Imagen del equipo */}
      <div className="relative w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
        {teamImage ? (
          <img
            src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${teamImage}`}
            alt={team}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        <div className={`absolute inset-0 bg-gradient-to-br ${selectedTeam === team ? 'from-blue-500 to-indigo-600' : 'from-gray-800 to-gray-900'} flex items-center justify-center text-white font-bold ${teamImage ? 'hidden' : ''}`}>
          {team.charAt(0)}
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
      </div>

      {/* Nombre del equipo */}
      <span className={`flex-1 text-sm font-medium transition-all duration-300 ${selectedTeam === team ? 'text-blue-300' : 'text-gray-300'
        }`}>
        {searchQuery ? highlightMatch(team, searchQuery) : team}
      </span>

      {/* Botón de cerrar cuando está seleccionado */}
      {selectedTeam === team ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedTeam(null);
          }}
          className="p-1.5 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors flex-shrink-0"
        >
          <X size={14} className="text-red-400" />
        </button>
      ) : (
        <ChevronRight size={16} className={`flex-shrink-0 transition-all duration-300 ${selectedTeam === team ? 'text-blue-400 rotate-180' : 'text-gray-600 group-hover:text-gray-400'
          }`} />
      )}
    </div>
  );
};

// COMPONENTE CONTENIDO DE BURBUJA
const MatchSummaryBubbleContent = ({ activeBubble, tournamentData, selectedCategory, onClose }) => {
  const [matchId, teamName] = activeBubble.split('-');

  // Buscar el partido correspondiente
  let match = null;
  let team = teamName;

  if (tournamentData && tournamentData.length > 0) {
    const category = tournamentData.find(cat => cat.category === selectedCategory);
    if (category) {
      for (const round of category.rounds) {
        const foundMatch = round.matches.find(m => m.id == matchId);
        if (foundMatch) {
          match = foundMatch;
          break;
        }
      }
    }
  }

  if (!match) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-400">No se encontró información del partido</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
        >
          Cerrar
        </button>
      </div>
    );
  }

  const isWinner = match.winner === team;
  const isDraw = match.winner === 'Empate';

  return (
    <>
      {/* Header con botón de cerrar prominente */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h4 className="text-lg font-bold text-white tracking-tight">{team}</h4>
          <div className="flex items-center gap-2 mt-1">
            <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${match.estatus === 1
              ? 'bg-yellow-500/20 text-yellow-500'
              : 'bg-green-500/20 text-green-500'
              }`}>
              {match.estatus === 1 ? 'Pendiente' : 'Finalizado'}
            </div>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-xl transition-all duration-300 group"
        >
          <X size={18} className="text-red-400 group-hover:text-red-300" />
        </button>
      </div>

      {/* Contenido */}
      <div className="space-y-4 ">
        {/* Resultado - Compacto */}
        <div className="bg-black/30 p-3 rounded-xl border border-gray-800/50">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs uppercase font-bold text-gray-500 tracking-wider">Resultado</span>
            <span className="text-xl font-black text-white bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
              {match.score || '0-0'}
            </span>
          </div>
          <div className={`text-xs font-bold px-2 py-1.5 rounded-lg text-center ${isWinner ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            isDraw ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
              'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}>
            {isWinner ? '🏆 Ganador' : isDraw ? '⚖️ Empate' : '❌ No Ganador'}
          </div>
        </div>

        {/* Información detallada */}
        <div className="space-y-3">

          <div className="space-y-2">
            <InfoRow
              icon={<Trophy size={14} />}
              label="Estado"
              value={match.estatus === 1 ? 'Pendiente' : 'Finalizado'}
              valueColor={match.estatus === 1 ? 'text-yellow-500' : 'text-green-500'}
              compact
            />


          </div>
        </div>

        {/* Botón de cerrar - Compacto */}
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="w-full py-2 bg-gray-800/50 hover:bg-gray-800 rounded-lg text-xs font-medium text-gray-400 hover:text-white transition-all duration-300 flex items-center justify-center gap-1.5"
        >
          <X size={12} />
          Cerrar detalles
        </button>
      </div>
    </>
  );
};

// Componente auxiliar para tarjeta de información
const InfoCard = ({ icon, label, value, color = 'gray' }) => {
  const colorClasses = {
    gray: 'bg-gray-800/30 border-gray-700',
    blue: 'bg-blue-500/10 border-blue-500/30',
    green: 'bg-green-500/10 border-green-500/30',
    yellow: 'bg-yellow-500/10 border-yellow-500/30'
  };

  return (
    <div className={`p-3 rounded-xl border ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-1">
        <div className="text-gray-500">{icon}</div>
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <div className="text-sm font-medium text-white">{value}</div>
    </div>
  );
};

// Componente auxiliar para fila de información
const InfoRow = ({ icon, label, value, valueColor = 'text-white' }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-800/50 last:border-0">
    <div className="flex items-center gap-3">
      <div className="text-gray-500">{icon}</div>
      <span className="text-sm text-gray-400">{label}</span>
    </div>
    <span className={`text-sm font-medium ${valueColor}`}>{value}</span>
  </div>
);

// TeamCard actualizado con data attributes para posicionamiento
const TeamCard = ({
  name,
  isActive,
  isWinner,
  onClick,
  isSelectedTeam,
  matchEstatus,
  matchWinner,
  teamName,
  images,
  score,
  matchId
}) => {
  const showWinner = matchEstatus === 2 && isWinner;
  const isDraw = matchWinner === 'Empate';
  const isThisTeamWinner = matchWinner === teamName;
  const teamImage = images && images[name];

  // Extraer score para este equipo si está disponible
  const getTeamScore = () => {
    if (!score) return '';
    const scores = score.split('-');
    const teamIndex = name === Object.keys(images)[0] ? 0 : 1;
    return scores[teamIndex]?.trim() || '';
  };

  return (
    <div
      data-match-id={matchId}
      data-team={name}
      onClick={onClick}
      className={`
        group relative flex items-center p-4 w-48 rounded-xl transition-all duration-300 border cursor-pointer
        ${isSelectedTeam
          ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border-blue-500/40 shadow-lg shadow-blue-500/10'
          : isActive
            ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/40 shadow-lg shadow-yellow-500/10'
            : 'bg-gradient-to-br from-[#1c1f24] to-[#15181d] border-gray-800 hover:border-gray-700 hover:shadow-xl'}
        hover:scale-[1.02] active:scale-[0.98]
      `}
    >
      {/* Indicadores */}
      {showWinner && (
        <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center z-10 shadow-lg">
          <Crown size={14} className="text-white" />
        </div>
      )}

      {matchEstatus === 2 && isDraw && (
        <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-full flex items-center justify-center z-10 shadow-lg">
          <span className="text-white text-xs font-bold">E</span>
        </div>
      )}

      {/* Logo/avatar del equipo */}
      <div className="relative flex-shrink-0">
        <div className={`
          relative w-12 h-12 rounded-xl flex items-center justify-center mr-4 transition-all duration-300 overflow-hidden
          ${isSelectedTeam ? 'bg-gradient-to-br from-blue-500 to-indigo-600' :
            isActive ? 'bg-gradient-to-br from-yellow-500 to-orange-500' :
              showWinner ? 'bg-gradient-to-br from-green-500 to-emerald-600' :
                isDraw && matchEstatus === 2 ? 'bg-gradient-to-br from-yellow-500 to-amber-500' :
                  'bg-gradient-to-br from-gray-800 to-gray-900'}
        `}>
          {teamImage ? (
            <img
              src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${teamImage}`}
              alt={name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}

          <div className={`absolute inset-0 flex items-center justify-center ${teamImage ? 'hidden' : ''}`}>
            <Trophy
              size={18}
              className={`
                ${showWinner ? 'text-white' :
                  isSelectedTeam ? 'text-white' :
                    isActive ? 'text-white' :
                      isDraw && matchEstatus === 2 ? 'text-white' :
                        'text-gray-600'}
              `}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
        </div>
      </div>

      {/* Información del equipo */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className={`text-sm font-bold transition-all duration-300 truncate ${isSelectedTeam ? 'text-blue-300' :
            isActive ? 'text-white' :
              showWinner ? 'text-green-300' :
                isDraw && matchEstatus === 2 ? 'text-yellow-300' :
                  'text-gray-300'
            }`}>
            {name}
          </span>
          {getTeamScore() && (
            <span className={`ml-2 text-sm font-bold px-2 py-1 rounded-lg ${isThisTeamWinner ? 'bg-green-500/20 text-green-400' :
              'bg-gray-800 text-gray-400'
              }`}>
              {getTeamScore()}
            </span>
          )}
        </div>

        {matchEstatus === 2 && (
          <div className="flex items-center gap-1">
            <span className={`text-xs font-medium px-2 py-1 rounded ${isThisTeamWinner ? 'bg-green-500/20 text-green-400' :
              isDraw ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-gray-800/50 text-gray-400'
              }`}>
              {isThisTeamWinner ? '🏆 Ganador' : isDraw ? '⚖️ Empate' : 'Participante'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllStarNHLChallenge;