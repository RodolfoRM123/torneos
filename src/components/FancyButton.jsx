"use client";
import React, { useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { FaTrophy } from "react-icons/fa"; // ícono de copa
import AllStarNHLChallenge from "./AllStarNHLChallenge"; // importa tu componente

export default function FancyButtonWithModal({ idTorneo }) {
  const [isOpen, setIsOpen] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const gradientX = useTransform(x, [-50, 50], ["0%", "100%"]);
  const gradientY = useTransform(y, [-50, 50], ["0%", "100%"]);

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(true)}
        className="relative w-28 h-[50px] flex items-center justify-center rounded-2xl font-bold text-white text-2xl cursor-pointer overflow-hidden shadow-2xl"
        initial={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          x.set(e.clientX - rect.left - rect.width / 2);
          y.set(e.clientY - rect.top - rect.height / 2);
        }}
      >
        {/* Fondo tipo llamas */}
        <motion.div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: `linear-gradient(120deg, #d70000ff, #ff8c00, #ffd700, #842d87ff)`,
            backgroundSize: "400% 400%",
            filter: "blur(25px) brightness(1.2)",
            mixBlendMode: "screen",
          }}
          animate={{
            backgroundPosition: ["0% 50%", "50% 100%", "100% 50%", "0% 50%"],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <span className="relative z-10 text-black/80">
          <FaTrophy />
        </span>

        <motion.div
          className="absolute inset-0 rounded-3xl blur-2xl opacity-50"
          style={{
            background: "radial-gradient(circle, #ffaf00, transparent 70%)",
            mixBlendMode: "screen",
          }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          animate={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.8) 2%, transparent 20%)",
            backgroundSize: "20px 20px",
          }}
          style={{ mixBlendMode: "screen", filter: "blur(2px)" }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        />
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm  "
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-[#1a1d21] w-full max-w-full h-full overflow-auto rounded-3xl relative no-scrollbar"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              {/* Botón cerrar */}
              <button
                className="absolute top-4 right-4 text-white text-xl font-bold z-[100]"
                onClick={() => setIsOpen(false)}
              >
                ✕
              </button>

              {/* Contenido del modal */}
              <AllStarNHLChallenge idTorneo={idTorneo} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
