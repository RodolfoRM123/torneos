"use client";

import React, { useState, useEffect, useId } from "react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";

export default function ContainerImageFlip({
  interval = 9000,
  className,
  imageClassName,
  animationDuration = 700,
  imageSize = { height: 260 },
}) {
  const id = useId();
  const [images, setImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Llamada a la API
  useEffect(() => {
    const fetchAnuncios = async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const res = await fetch(
          `${process.env.REACT_APP_PLAYMAKERS_URL}/api/getAnuncios?hoy=${today}`
        );
        const data = await res.json();
        if (data.anuncios) {
          const baseUrl = `${process.env.REACT_APP_PLAYMAKERS_URL_IMG}/storage/`;
          setImages(
            data.anuncios.map((a) => ({
              id: a.id,
              imagen: baseUrl + a.imagen,
              url: a.url || "#",
            }))
          );

        }
      } catch (error) {
        console.error("Error cargando anuncios:", error);
      }
    };

    fetchAnuncios();
  }, []);

  // Cambiar imagen cada X segundos
  useEffect(() => {
    if (images.length === 0) return;

    const intervalId = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, interval);

    return () => clearInterval(intervalId);
  }, [images, interval]);

  const handleClick = async (banner) => {
    try {
      console.log("ID del banner:", banner.id);


      // Llamada a la API en snapnube
      await fetch(`${process.env.REACT_APP_PLAYMAKERS_URL}/api/clickAnuncio?id=${banner.id}&increment=1`)
        .then(res => {
          if (!res.ok) throw new Error("Error al registrar click");
          return res.json();
        })
        .then(data => console.log("Click registrado:", data));

      // Abrir URL del banner
      if (banner.url && banner.url !== "#") {
        window.open(banner.url, "_blank");
      }

    } catch (error) {
      console.error("Error al registrar click:", error);
    }
  };


  if (images.length === 0) {
    return (
      <div
        className="w-[100%] h-full flex items-center justify-center shadow-md rounded-lg bg-gray-200 "
        style={{ height: imageSize.height }}
      >
        <span className="text-gray-500">Cargando anuncios...</span>
      </div>
    );
  }

  const currentImage = images[currentImageIndex];

  return (
    <motion.div
      layout
      layoutId={`image-flip-${id}`}
      transition={{ duration: animationDuration / 2000 }}
      className={cn(
        "sticky top-0 w-[100%] overflow-hidden shadow-md rounded-lg",
        className
      )}
    >
      {/* Cambiamos <a> por <div> y manejamos click */}
      <motion.div
        onClick={() => handleClick(currentImage)}
        className={cn("w-full h-full cursor-pointer", imageClassName)}
      >
        <motion.img
          key={currentImage.imagen}
          src={currentImage.imagen}
          alt={`image-${currentImageIndex}`}
          initial={{ opacity: 0, filter: "blur(10px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: animationDuration / 1000 }}
          className="w-full h-full object-cover object-center"
        />
      </motion.div>
    </motion.div>
  );
}
