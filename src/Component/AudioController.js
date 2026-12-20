import React, { useRef, useState, useEffect } from "react";
import imagenes from "../assets/imagenes";
import "../XV/RoseGarden.css";

const AudioController = ({ audioFile }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sincronizar estado con eventos nativos del audio
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay  = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("play",  onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      audio.removeEventListener("play",  onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  // Escuchar evento externo para arrancar audio (cuando se abre el sobre)
  useEffect(() => {
    const handlePlayRequest = () => {
      const audio = audioRef.current;
      if (!audio || !audio.paused) return; // ya está sonando, no hacer nada
      audio.play().catch((err) => {
        if (err.name !== "AbortError") {
          console.warn("No se pudo reproducir el audio desde evento externo:", err);
        }
      });
    };

    window.addEventListener("reproducir-audio", handlePlayRequest);
    return () => window.removeEventListener("reproducir-audio", handlePlayRequest);
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Error al reproducir el audio:", err);
        }
      });
    } else {
      audio.pause();
    }
    // El estado se actualiza via los eventos 'play' / 'pause', no manualmente
  };

  return (
    <section id="fixed-items">
      <button id="toggleButton" className="btn-music" onClick={toggleMusic}>
        <img
          id="soundIcon"
          src={isPlaying ? imagenes.soundOnIcon : imagenes.muteIcon}
          alt="Sound Icon"
          className="print"
        />
      </button>
      <audio ref={audioRef} id="music" loop preload="auto" src={audioFile}>
        Tu navegador no soporta la reproducción de audio.
      </audio>
    </section>
  );
};

export default AudioController;
