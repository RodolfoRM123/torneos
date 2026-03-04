import React, { useState, useEffect } from "react";
import useMeasure from "react-use-measure";

import BookmarkTable from './BookmarkTable';
import BannerPublicidad from './BannerPublicidad';
import BookmarkTableGen from './BookmarkTableGen';
import {
    useDragControls,
    useMotionValue,
    useAnimate,
    motion,
} from "framer-motion";

const DragCloseDrawerExample = ({ open, setOpen, categorias, torneoSeleccionado, nombre_categoria,
    verTableros, setVerTableros, tableroGeneral, setCategoriaAlert, setTableroGeneral }) => {

    const [partidoSeleccionado, setPartidoSeleccionado] = useState(null);
    const [verTablero, setVerTablero] = useState(false);
    const [verpartido, setVerSeleccionado] = useState(false);
    const [tipoEquipo, setTipoEquipo] = useState(null);

    React.useEffect(() => {
        if (open) {
            setTableroGeneral(null);
        }
    }, [open]);
    React.useEffect(() => {
        setPartidoSeleccionado(null);
        setVerSeleccionado(false);
        setVerTablero(false);
    }, [tableroGeneral]);

    return (
        <DragCloseDrawer open={open} setOpen={setOpen} nombre_categoria={nombre_categoria}
            setPartidoSeleccionado={setPartidoSeleccionado} setVerTablero={setVerTablero} setVerSeleccionado={setVerSeleccionado}
            setCategoriaAlert={setCategoriaAlert}>
            {verpartido && (
                <>
                    <motion.div initial={{ opacity: 0, y: -30 }}
                        animate={{ opacity: 1, y: 0 }} className="rounded-2xl shadow-sm p-6  w-full">
                        <div className="flex justify-end">
                            <button
                                onClick={() => { setVerSeleccionado(false); }}
                                className="text-gray-500 hover:text-blue-500 text-2xl font-bold leading-none"
                            >
                                Regresar
                            </button>
                        </div>
                        <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-lg font-sans">
                            <h2 className="text-center text-3xl font-bold mb-8 text-gray-900">
                                Selecciona un equipo
                            </h2>
                            <div className="flex flex-col md:flex-row justify-center gap-6 md:gap-8 mb-10">
                                <button
                                    key={partidoSeleccionado?.nombre_local}
                                    onClick={() => { setVerTablero(true); setVerSeleccionado(false); setTipoEquipo("local"); }}
                                    className={`flex flex-col items-center gap-2 px-6 py-3 rounded-lg  transition
                                            focus:outline-none focus:ring-4 focus:ring-blue-300
                                            transform transition-transform duration-300
                                            w-full md:w-auto
                                            `}
                                >
                                    <img
                                        src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado?.imagen_local}`}
                                        alt={`${partidoSeleccionado?.nombre_local} logo`}
                                        className="w-16 h-16 md:w-20 md:h-20 object-contain rounded-full"
                                        loading="lazy"
                                    />
                                    <span className="text-lg font-semibold text-center">{partidoSeleccionado?.nombre_local}</span>
                                </button>
                                <button
                                    key={partidoSeleccionado?.nombre_visitante}
                                    onClick={() => { setVerTablero(true); setVerSeleccionado(false); setTipoEquipo("visitante"); }}
                                    className={`flex flex-col items-center gap-2 px-6 py-3 rounded-lg  transition
                                            focus:outline-none focus:ring-4 focus:ring-blue-300
                                            transform transition-transform duration-300
                                            w-full md:w-auto
                                            `}
                                >
                                    <img
                                        src={`${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/${partidoSeleccionado?.imagen_visitante}`}
                                        alt={`${partidoSeleccionado?.nombre_visitante} logo`}
                                        className="w-16 h-16 md:w-20 md:h-20 object-contain rounded-full"
                                        loading="lazy"
                                    />
                                    <span className="text-lg font-semibold text-center">{partidoSeleccionado?.nombre_visitante}</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}

            {verTablero && (
                <BookmarkTable
                    setVerTablero={setVerTablero} partidoSeleccionado={partidoSeleccionado}
                    setPartidoSeleccionado={setPartidoSeleccionado} setVerSeleccionado={setVerSeleccionado} tipoEquipo={tipoEquipo} />
            )}
            {(verTableros || partidoSeleccionado) && (
                <BannerPublicidad />
            )}
            {tableroGeneral && open && (
                <BookmarkTableGen
                    setTableroGeneral={setTableroGeneral} partidoSeleccionado={partidoSeleccionado}
                    setVerTableros={setVerTableros} categorias={categorias} torneoSeleccionado={torneoSeleccionado} />
            )}

        </DragCloseDrawer>
    );
};

const DragCloseDrawer = ({ open, setOpen, children, nombre_categoria, setPartidoSeleccionado, setVerTablero, setVerSeleccionado, setCategoriaAlert }) => {
    const [scope, animate] = useAnimate();
    const [drawerRef, { height }] = useMeasure();

    const y = useMotionValue(0);
    const controls = useDragControls();

    const handleClose = async () => {
        animate(scope.current, {
            opacity: [1, 0],
        });

        const yStart = typeof y.get() === "number" ? y.get() : 0;

        await animate("#drawer", {
            y: [yStart, height],
        });

        setOpen(false);
        setPartidoSeleccionado(null);
        setVerTablero(false);
        setVerSeleccionado(false);
        setCategoriaAlert(null);
    };

    return (
        <>
            {open && (
                <motion.div
                    ref={scope}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={handleClose}
                    className="fixed inset-0 z-50 bg-neutral-950/70 w-full"
                >
                    <div className="flex items-center justify-between mt-5 text-white text-3xl font-semibold w-full px-4">
                        <p className="flex-1 text-center">{nombre_categoria}</p>
                        <button
                            onClick={() => setVerTablero(false)}
                            className="text-white hover:text-red-500 text-3xl font-bold leading-none"
                        >
                            &times;
                        </button>
                    </div>

                    <motion.div
                        id="drawer"
                        ref={drawerRef}
                        onClick={(e) => e.stopPropagation()}
                        initial={{ y: "100%" }}
                        animate={{ y: "0%" }}
                        transition={{
                            ease: "easeInOut",
                        }}
                        className="absolute bottom-0 h-[90vh] w-full overflow-hidden rounded-t-3xl bg-neutral-900"
                        style={{ y }}
                        drag="y"
                        dragControls={controls}
                        onDragEnd={() => {
                            if (y.get() >= 100) {
                                handleClose();
                            }
                        }}
                        dragListener={false}
                        dragConstraints={{
                            top: 0,
                            bottom: 0,
                        }}
                        dragElastic={{
                            top: 0,
                            bottom: 0.5,
                        }}
                    >
                        <div className="absolute left-0 right-0 top-0 z-10 flex justify-center bg-neutral-900 p-4">
                            <button
                                onPointerDown={(e) => {
                                    controls.start(e);
                                }}
                                className="h-2 w-14 cursor-grab touch-none rounded-full bg-neutral-700 active:cursor-grabbing"
                            ></button>
                        </div>
                        <div className="relative z-0 h-full overflow-y-scroll w-full p-4 pt-12 no-scrollbar ">
                            {children}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </>
    );
};

export default DragCloseDrawerExample;
