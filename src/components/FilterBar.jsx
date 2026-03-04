import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FilterBar({
    filters,
    setFilters,
    availableFilters = { categories: [], teams: [], jornadas: [] },
    className = "",
    children,
    isModalOpen,
    setIsModalOpen,
    activeFiltersCount
}) {
    // Count is now passed as prop

    const handleRemoveFilter = (key) => {
        setFilters((prev) => ({ ...prev, [key]: '' }));
    };

    const formatDateLabel = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr + "T00:00:00");
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    };

    const FilterInputs = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Date */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Fecha</label>
                <input
                    type="date"
                    value={filters.date || ''}
                    onChange={(e) => {
                        setFilters(prev => ({ ...prev, date: e.target.value }));
                        setIsModalOpen(false);
                    }}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
                />
            </div>

            {/* 2. Category */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Categoría</label>
                <div className="relative">
                    <select
                        value={filters.category || ''}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, category: e.target.value }));
                            setIsModalOpen(false);
                        }}
                        className="appearance-none w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm cursor-pointer"
                    >
                        <option value="">Todas</option>
                        {availableFilters.categories?.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            </div>

            {/* 3. Team */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Equipo</label>
                <div className="relative">
                    <select
                        value={filters.team || ''}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, team: e.target.value }));
                            setIsModalOpen(false);
                        }}
                        className="appearance-none w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm cursor-pointer"
                    >
                        <option value="">Todos</option>
                        {availableFilters.teams?.map((team) => (
                            <option key={team} value={team}>{team}</option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            </div>

            {/* 4. Jornada */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Jornada</label>
                <div className="relative">
                    <select
                        value={filters.jornada || ''}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, jornada: e.target.value }));
                            setIsModalOpen(false);
                        }}
                        className="appearance-none w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm cursor-pointer"
                    >
                        <option value="">Todas</option>
                        {availableFilters.jornadas?.map((j) => (
                            <option key={j} value={j}>Jornada {j}</option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            </div>

            {/* 5. Cancha */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Cancha</label>
                <div className="relative">
                    <select
                        value={filters.cancha || ''}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, cancha: e.target.value }));
                            setIsModalOpen(false);
                        }}
                        className="appearance-none w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm cursor-pointer"
                    >
                        <option value="">Todas</option>
                        {availableFilters.canchas?.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            </div>

            {/* 5. Status */}
            <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-xs font-semibold text-gray-500 uppercase">Estatus</label>
                <div className="relative">
                    <select
                        value={filters.status || ''}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, status: e.target.value }));
                            setIsModalOpen(false);
                        }}
                        className="appearance-none w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm cursor-pointer"
                    >
                        <option value="">Todos</option>
                        <option value="1">En Vivo / Pendiente</option>
                        <option value="2">Finalizado</option>
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <div className={`w-full max-w-7xl mx-auto px-4 `}>


                {/* Header Tools (FancyButton) 
                    <div className="flex items-center gap-3">
                        {children}
                    </div>*/}

                {/* Active Filters Chips (Always Visible) */}
                <AnimatePresence>
                    {activeFiltersCount > 0 && (
                        <motion.div
                            initial={{ height: 0, opacity: 0, marginTop: 0 }}
                            animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                            exit={{ height: 0, opacity: 0, marginTop: 0 }}
                            className="flex flex-wrap gap-2 overflow-hidden border-t border-gray-100 pt-1"
                        >
                            {/* Chip Renderer Helper */}
                            {[{ k: 'date', label: 'Fecha', val: formatDateLabel(filters.date), color: 'blue' },
                            { k: 'category', label: 'Cat', val: filters.category, color: 'indigo' },
                            { k: 'team', label: 'Equipo', val: filters.team, color: 'purple' },
                            { k: 'jornada', label: 'Jornada', val: filters.jornada, color: 'emerald' },
                            { k: 'cancha', label: 'Cancha', val: filters.cancha, color: 'rose' },
                            { k: 'status', label: 'Estado', val: filters.status === '1' ? 'Pendiente' : 'Finalizado', color: 'orange' }]
                                .map(({ k, label, val, color }) => filters[k] ? (
                                    <motion.button
                                        key={k}
                                        layout
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.8, opacity: 0 }}
                                        onClick={() => handleRemoveFilter(k)}
                                        className={`group flex items-center gap-1.5 pl-3 pr-2 py-1 bg-${color}-50 text-${color}-700 text-xs font-semibold rounded-lg hover:bg-${color}-100 transition-colors border border-${color}-100`}
                                    >
                                        <span>{label}: {val}</span>
                                        <div className={`p-0.5 rounded-md hover:bg-${color}-200/50 transition-colors`}>
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </div>
                                    </motion.button>
                                ) : null)}

                            <button
                                onClick={() => setFilters({ date: '', category: '', team: '', jornada: '', status: '', cancha: '' })}
                                className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all ml-auto self-center"
                                title="Limpiar todo"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

            </div>

            {/* Filter Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
                            onClick={() => setIsModalOpen(false)}
                        />

                        {/* Modal Content */}
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="relative z-10 bg-white w-full max-w-lg mx-4 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto max-h-[90vh] flex flex-col"
                        >
                            {/* Modal Header */}
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                                    </svg>
                                    Filtrar Resultados
                                </h3>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>

                            {/* Modal Body (Inputs) */}
                            <div className="p-6 overflow-y-auto">
                                <FilterInputs />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
