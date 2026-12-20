import React, { useState } from 'react';
import imagenesBtzo from '../assets/imagenesBtzo';
import './CarouselAlbum.css';

const GaleriaBtzo = [
  "Picture8", "Picture2", "Picture3", "Picture4", "Picture5",
  "Picture6", "Picture7", "Picture1", "Picture9"
];

const CarouselAlbum = ({ album, fallbackImages }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Determine which images to use: dynamic album, custom fallbackImages, or static GaleriaBtzo
  const hasDynamicAlbum = Array.isArray(album) && album.length > 0;
  const hasCustomFallback = Array.isArray(fallbackImages) && fallbackImages.length > 0;
  const images = hasDynamicAlbum
    ? album.map(img => (typeof img === 'string' ? img : img.url || img.preview))
    : hasCustomFallback
      ? fallbackImages
      : GaleriaBtzo.map(key => imagenesBtzo[key]);

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  if (images.length === 0) return null;

  return (
    <div className="carousel-wrapper">
      {/* Recuadro con imágenes */}
      <div className="carousel-box">
        <div
          className="carousel-track"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {images.map((src, index) => (
            <div className="carousel-slide" key={index}>
              <img src={src} alt={`Foto ${index + 1}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Botones debajo */}
      <div className="controls">
        <button onClick={prevSlide}>❮</button>
        <button onClick={nextSlide}>❯</button>
      </div>
    </div>
  );
};

export default CarouselAlbum;
