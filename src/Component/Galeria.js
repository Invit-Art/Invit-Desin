import React, { useState, useEffect } from "react";
import imagenesXV from "../assets/imagenesXV";
import imagenes from "../assets/imagenes.js"
import "./Galery.css";
import AnimacionScroll from "./AnimacionScroll";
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
  const [isEditingMode, setIsEditingMode] = useState(false); // Global edit mode state
  const [editingIndex, setEditingIndex] = useState(null); // Track which specific photo is being edited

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

  const abrirModal = (index) => {
    // Solo abrir modal si NO estamos en modo edición
    if (!isEditingMode) {
      setCurrentIndex(index);
      setModalOpen(true);
    }
  };

  const cerrarModal = () => setModalOpen(false);

  // Determinar las imágenes a mostrar (Preview vs Live vs Default)
  const displayImages = (previewImages && previewImages.length > 0)
    ? previewImages.map(img => {
      if (!img) return null;
      return (typeof img === 'string' ? img : (img.preview || img.url));
    })
    : imageKeys.map(key => imagenes[key]);

  const imagenActual = displayImages[currentIndex];

  const siguienteImagen = (e) => {
    e.stopPropagation();
    setAnimacion("animate-left-out");
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % displayImages.length);
      setAnimacion("animate-in");
    }, 300);
  };

  const imagenAnterior = (e) => {
    e.stopPropagation();
    setAnimacion("animate-right-out");
    setTimeout(() => {
      setCurrentIndex((prev) =>
        prev === 0 ? displayImages.length - 1 : prev - 1
      );
      setAnimacion("animate-in-left");
    }, 300);
  };

  useEffect(() => {
    if (animacion === "animate-in") {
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
      <AnimacionScroll className="galeria-container show-p-x">
        {displayImages.map((src, index) => (
          <AnimacionScroll key={index} className="galeria-item show-p-x" style={{ zIndex: editingIndex === index ? 100 : 5 }}>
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
                    setEditingIndex(null); // Terminar edición al guardar
                  }}
                  onEditEnd={handleEditEnd}
                  onPhotoClick={() => handlePhotoClick(index)}
                />
              ) : (
                <div className="empty-slot-placeholder" style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.05)' }}></div>
              )}
            </div>
          </AnimacionScroll>
        ))}
      </AnimacionScroll>

      {modalOpen && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <span className="close-btn" onClick={cerrarModal}>
              &times;
            </span>
            <span className="prev-btn" onClick={imagenAnterior}>
              ‹
            </span>
            <img
              className={`modal-img ${animacion}`}
              src={imagenActual}
              alt="Imagen ampliada"
            />
            <span className="next-btn" onClick={siguienteImagen}>
              ›
            </span>
          </div>
        </div>
      )}
    </>
  );
};

export default GaleriaSimple;
