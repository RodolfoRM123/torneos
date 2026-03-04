import HeaderMobile from './components/HeaderMobile';
import PartidoDestacado from './components/PartidoDestacado';
import NavbarInferior from './components/NavbarInferior';
import TiltCard from './components/TiltCard';
import React, { useState, useEffect } from "react";
import AlertMotion from './components/AlertMotion';
import BannerPublicidad from './components/BannerPublicidad';
import CategoriasTabs from './components/CategoriasTabs';
import HistoriasCarrusel from './components/HistoriasCarrusel';
import TablaResultados from './components/TablaResultados';
import BookmarkTableGen from './components/BookmarkTableGen';
import FilterBar from './components/FilterBar';
import FancyButton from './components/FancyButton';

export default function App() {
  const [nombreTorneo, setNombreTorneoSeleccionado] = useState(null);
  const [categorias, setCategorias] = useState(null);

  const [torneoSeleccionado, setTorneoSeleccionado] = useState(null);
  const [tableroGeneral, setTableroGeneral] = useState(null);
  const [categoriaAlert, setCategoriaAlert] = useState(null);
  const [alertShown, setAlertShown] = React.useState(false);
  const [verTableros, setVerTableros] = useState(true);
  const [id_partida, setIDpartida] = useState(null);
  const [partidoSeleccionado, setPartidoSeleccionado] = useState(null);
  const [verpartido, setVerSeleccionado] = useState(false);

  // Global Filter State
  const [filters, setFilters] = useState({ date: '', category: '', team: '', jornada: '', status: '', cancha: '' });
  const [availableFilters, setAvailableFilters] = useState({ categories: [], teams: [], jornadas: [], canchas: [] });
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const activeFiltersCount = Object.entries(filters).filter(([k, v]) => v && k !== 'date').length + (filters.date ? 1 : 0);

  const handleFiltersLoaded = (data) => {
    setAvailableFilters(prev => {
      const newCategories = [...new Set([...prev.categories, ...(data.categories || [])])].sort();
      const newTeams = [...new Set([...prev.teams, ...(data.teams || [])])].sort();
      const newJornadas = [...new Set([...prev.jornadas, ...(data.jornadas || [])])].sort((a, b) => a - b);
      const newCanchas = [...new Set([...prev.canchas, ...(data.canchas || [])])].sort();

      if (
        newCategories.length !== prev.categories.length ||
        newTeams.length !== prev.teams.length ||
        newJornadas.length !== prev.jornadas.length ||
        newCanchas.length !== prev.canchas.length
      ) {
        return { categories: newCategories, teams: newTeams, jornadas: newJornadas, canchas: newCanchas };
      }
      return prev;
    });
  };


  const handleVerTablero = () => {
    if (categoriaAlert == null) {
      setAlertShown(true);
      return;
    }

  };
  React.useEffect(() => {
    if (torneoSeleccionado) console.log("Torneo seleccionado:", torneoSeleccionado);
  }, [torneoSeleccionado]);

  React.useEffect(() => {
    if (nombreTorneo) console.log("Torneo:", nombreTorneo);
  }, [nombreTorneo]);
  // <PartidoDestacado />
  return (
    <div className=" pb-20">
      <HeaderMobile
        onSelectTorneo={setTorneoSeleccionado}
        onSelectTorneoNombre={setNombreTorneoSeleccionado}
        onOpenFilters={() => setIsFilterModalOpen(true)}
        activeFiltersCount={activeFiltersCount}
      />
      <br></br>
      <BannerPublicidad />

      {/* Global Filter Bar */}
      <FilterBar
        filters={filters}
        setFilters={setFilters}
        availableFilters={availableFilters}
        isModalOpen={isFilterModalOpen}
        setIsModalOpen={setIsFilterModalOpen}
        activeFiltersCount={activeFiltersCount}
        className="mb-4 -mt-2"
      >
        <div className="transform scale-90 sm:scale-100">
          <FancyButton idTorneo={torneoSeleccionado} />
        </div>
      </FilterBar>

      <HistoriasCarrusel
        idTorneo={torneoSeleccionado}
        setIDpartida={setIDpartida}
        partidoSeleccionado={partidoSeleccionado}
        setPartidoSeleccionado={setPartidoSeleccionado}
        setVerTableros={setVerTableros}
        setVerSeleccionado={setVerSeleccionado}
        globalFilters={filters}
        onFiltersLoaded={handleFiltersLoaded}
      />
      <TablaResultados
        idTorneo={torneoSeleccionado}
        setIDpartida={setIDpartida}
        partidoSeleccionado={partidoSeleccionado}
        setPartidoSeleccionado={setPartidoSeleccionado}
        setVerTableros={setVerTableros}
        setVerSeleccionado={setVerSeleccionado}
        globalFilters={filters}
        onFiltersLoaded={handleFiltersLoaded}
        onOpenFilters={() => setIsFilterModalOpen(true)}
        activeFiltersCount={activeFiltersCount}
      />
      <BookmarkTableGen
        setTableroGeneral={setTableroGeneral} partidoSeleccionado={partidoSeleccionado}
        setVerTableros={setVerTableros} categorias={categorias} torneoSeleccionado={torneoSeleccionado}
        setCategorias={setCategorias} />
    </div>
  );
}
