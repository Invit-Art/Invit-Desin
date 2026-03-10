import React, { useState, useEffect, useRef, useMemo } from "react";
import imagenesXV from "../assets/imagenesXV";
import imagenes from "../assets/imagenes.js"
import "./Galery.css";
import CanvaPhotoEditor from "./CanvaPhotoEditor";

const GaleriaSimple = ({ previewImages, showEditButton = false }) => {
  const imageKeys = [
    "img1", "img2",
    "img3", "img4",
    "img5", "img6",
    "img7", "img8",
    "img9",
  ];

  const [modalOpen, setModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [animacion, setAnimacion] = useState("");
  const [isEditingMode, setIsEditingMode] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [galeriaVisible, setGaleriaVisible] = useState(false);
  const containerRef = useRef(null);
  const prevScrollY = useRef(0);

  // Estado local para los ajustes de cada imagen en la galería
  const [ajustes, setAjustes] = useState({});

  // Cargar ajustes iniciales si vienen en las imágenes (desde Firebase o Formulario)
  useEffect(() => {
    if (previewImages && previewImages.length > 0) {
      const newAjustes = {};
      previewImages.forEach((img, index) => {
        if (img && img.ajuste) {
          newAjustes[index] = img.ajuste;
        } else {
          newAjustes[index] = { x: 0, y: 0, zoom: 1 };
        }
      });
      setAjustes(newAjustes);
    }
  }, [previewImages]);

  // Bloquear scroll al abrir modal
  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [modalOpen]);

  const abrirModal = (index) => {
    // Solo abrir modal si NO estamos en modo edición
    if (!isEditingMode) {
      setCurrentIndex(index);
      setModalOpen(true);
    }
  };

  const cerrarModal = () => setModalOpen(false);

  // Para el GRID: mantener exactamente 9 slots con los valores en su posición original
  // Esto es CRÍTICO para que el nth-child del CSS funcione correctamente.
  const gridImages = useMemo(() => {
    const TOTAL_SLOTS = 9;
    if (previewImages && previewImages.length > 0) {
      const mapped = previewImages.map(img => {
        if (!img) return null;
        return (typeof img === 'string' ? img : (img.preview || img.url || null));
      });
      // Rellenar hasta 9 slots con null si hacen falta
      while (mapped.length < TOTAL_SLOTS) mapped.push(null);
      return mapped.slice(0, TOTAL_SLOTS);
    }
    // Modo demo: usar imágenes de assets
    return imageKeys.map(key => imagenes[key] || null);
  }, [previewImages]);

  // Para el MODAL lightbox: solo las imágenes válidas (sin nulls)
  const displayImages = useMemo(() => {
    return gridImages.filter(src => src !== null && src !== undefined && typeof src === 'string' && src.trim() !== "");
  }, [gridImages]);

  // Precarga agresiva con decodificación
  useEffect(() => {
    if (displayImages.length > 0) {
      displayImages.forEach((src) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().catch(() => { });
        }
      });
    }
  }, [displayImages]);

  // IntersectionObserver para animar items individualmente al hacer scroll
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const currentY = window.scrollY;
        const scrollingDown = currentY >= prevScrollY.current;
        prevScrollY.current = currentY;

        if (entry.isIntersecting && scrollingDown) {
          // Entra al viewport al hacer scroll hacia abajo → activar animación
          setGaleriaVisible(true);
        } else if (!entry.isIntersecting) {
          // Si sale por ABAJO (boundingClientRect.top > 0), reseteamos para que vuelva a animar al bajar
          if (entry.boundingClientRect.top > 0) {
            setGaleriaVisible(false);
          }
          // Si sale por ARRIBA, no hacemos nada, dejándolo activo para que al bajar de nuevo esté fijo.
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Usar una referencia para la imagen actual para evitar parpadeos
  const imagenActual = displayImages[currentIndex] || "";

  const [prevIndex, setPrevIndex] = useState(null);

  const siguienteImagen = (e) => {
    e.stopPropagation();
    if (animacion) return;

    setPrevIndex(currentIndex);
    setAnimacion("animate-left-out");

    // Cambiamos el índice de la imagen principal inmediatamente
    const nextIdx = (currentIndex + 1) % displayImages.length;
    setCurrentIndex(nextIdx);

    // Pequeño delay solo para activar la animación de entrada
    setTimeout(() => {
      setAnimacion("animate-in");
    }, 10);

    // Limpiar estado de animación después de terminar
    setTimeout(() => {
      setAnimacion("");
      setPrevIndex(null);
    }, 250);
  };

  const imagenAnterior = (e) => {
    e.stopPropagation();
    if (animacion) return;

    setPrevIndex(currentIndex);
    setAnimacion("animate-right-out");

    const prevIdx = currentIndex === 0 ? displayImages.length - 1 : currentIndex - 1;
    setCurrentIndex(prevIdx);

    setTimeout(() => {
      setAnimacion("animate-in-left");
    }, 10);

    setTimeout(() => {
      setAnimacion("");
      setPrevIndex(null);
    }, 250);
  };


  useEffect(() => {
    if (animacion === "animate-in" || animacion === "animate-in-left") {
      const timeout = setTimeout(() => setAnimacion(""), 300);
      return () => clearTimeout(timeout);
    }
  }, [animacion]);

  // Cuando se sale del modo edición, cerrar cualquier edición activa
  const handleToggleEditMode = () => {
    if (isEditingMode) {
      // Saliendo del modo edición
      setEditingIndex(null);
    }
    setIsEditingMode(!isEditingMode);
  };

  const handlePhotoClick = (index) => {
    if (isEditingMode) {
      // En modo edición, empezar a editar esta foto específica
      setEditingIndex(index);
    } else {
      // Fuera de modo edición, abrir modal
      abrirModal(index);
    }
  };

  const handleEditEnd = () => {
    // Cuando termina la edición de una foto, limpiar el índice
    setEditingIndex(null);
  };

  return (
    <>
      {showEditButton && (
        <div style={{
          textAlign: 'center',
          marginBottom: '20px',
          marginTop: '10px',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <button
            className="boton-editar-galeria"
            onClick={handleToggleEditMode}
            style={{
              background: isEditingMode ? '#ff4757' : '#2ed573',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '25px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
              zIndex: 100,
              position: 'relative',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            {isEditingMode ? "✓ Terminar Edición" : "✎ Editar Álbum"}
          </button>
        </div>
      )}
      <div
        ref={containerRef}
        className={`galeria-container${galeriaVisible ? ' galeria-visible' : ''}`}
      >
        {gridImages.map((src, index) => (
          <div key={index} className="galeria-item" style={{ zIndex: editingIndex === index ? 100 : 5 }}>
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              {src ? (
                <CanvaPhotoEditor
                  key={`galery-${index}-${src}-${JSON.stringify(ajustes[index] || {})}`}
                  src={src}
                  alt={`Imagen ${index + 1}`}
                  className="galeria-thumb"
                  isCircle={false}
                  readOnly={!isEditingMode}
                  isEditing={editingIndex === index}
                  initialAjuste={ajustes[index] || { x: 0, y: 0, zoom: 1 }}
                  onSave={(newAjuste) => {
                    setAjustes(prev => ({ ...prev, [index]: newAjuste }));
                    setEditingIndex(null);
                  }}
                  onEditEnd={handleEditEnd}
                  onPhotoClick={() => handlePhotoClick(index)}
                />
              ) : (
                <div className="empty-slot-placeholder" style={{ width: '100%', height: '100%', background: 'transparent' }}></div>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={cerrarModal} style={{ cursor: 'zoom-out' }}>
          <div className="modal" style={{ cursor: 'default' }}>
            <span className="close-btn" onClick={cerrarModal}>
              &times;
            </span>
            <span className="prev-btn" onClick={(e) => { e.stopPropagation(); imagenAnterior(e); }}>
              ‹
            </span>
            {/* Renderizado persistente (Keep-Alive) de TODAS las imágenes */}
            {displayImages.map((src, index) => {
              const isCurrent = index === currentIndex;
              const isPrev = index === prevIndex;

              return (
                <img
                  key={index}
                  className={`modal-img ${isCurrent ? (animacion.includes('in') ? animacion : 'active') : (isPrev ? (animacion.includes('out') ? animacion : 'inactive') : 'inactive')}`}
                  src={src}
                  alt={`Imagen ${index + 1}`}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    zIndex: isCurrent ? 10 : 5,
                    opacity: isCurrent || isPrev ? 1 : 0,
                    visibility: isCurrent || isPrev ? 'visible' : 'hidden',
                    transition: 'opacity 0.2s ease',
                    pointerEvents: isCurrent ? 'auto' : 'none'
                  }}
                  decoding="sync"
                />
              );
            })}
            <span className="next-btn" onClick={(e) => { e.stopPropagation(); siguienteImagen(e); }}>
              ›
            </span>
          </div>
        </div>
      )}
    </>
  );
};

export default GaleriaSimple;
