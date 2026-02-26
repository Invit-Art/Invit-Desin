import React, { useState } from 'react';
import imagenesBtzo from '../assets/imagenesBtzo';
import './CarouselAlbum.css';

const GaleriaBtzo = [
  "Picture8", "Picture2", "Picture3", "Picture4", "Picture5",
  "Picture6", "Picture7", "Picture1", "Picture9"
];

const CarouselAlbum = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? GaleriaBtzo.length - 1 : prev - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === GaleriaBtzo.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="carousel-wrapper">
      {/* Recuadro con imágenes */}
      <div className="carousel-box">
        <div
          className="carousel-track"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {GaleriaBtzo.map((key, index) => (
            <div className="carousel-slide" key={index}>
              <img src={imagenesBtzo[key]} alt={`Foto ${index + 1}`} />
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
