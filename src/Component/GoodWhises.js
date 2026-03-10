import React, { useState } from 'react';
import AnimacionScroll from "./AnimacionScroll";


const GoodWhises = ({
  colorFondo = '#ffffff',
  colorTexto = '#a47301ff',
  colorBoton = '#BA8100',
  colorBotonTexto = '#ffffff',
}) => {
  const [mensaje, setMensaje] = useState('');

  const enviarPorWhatsApp = () => {
    const textoCodificado = encodeURIComponent(mensaje);
    const numeroDestino = '5646271416';
    const url = numeroDestino
      ? `https://wa.me/${numeroDestino}?text=${textoCodificado}`
      : `https://wa.me/?text=${textoCodificado}`;
    window.open(url, '_blank');
  };

  const estilos = {
    seccion: {
      textAlign: 'center',
      padding: '2rem',
      backgroundColor: colorFondo,
      borderRadius: '1rem',
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      width: '90%',
      maxWidth: '220px',
      marginBottom: '5rem',
      margin: '0 auto 5rem auto',
    },
    titulo: {
      fontSize: '1rem',
      marginBottom: '1rem',
      color: colorTexto,
    },
    input: {
      width: '80%',
      padding: '0.75rem',
      fontSize: '0.75rem',
      borderRadius: '8px',
      border: '1px solid #ccc',
      marginBottom: '1rem',
    },
    boton: {
      padding: '0.6rem 0.5rem',
      fontSize: '1rem',
      backgroundColor: colorBoton,
      color: colorBotonTexto,
      border: 'none',
      borderRadius: '20px',
      cursor: 'pointer',
    },
  };

  return (
    <AnimacionScroll className="show-p-x">
      <section style={estilos.seccion}>
        <h2 style={estilos.titulo}>
          ¿Te gustaría dejarme unas palabras bonitas?<br />
          puedes escribirlo aquí:
        </h2>
        <input
          type="text"
          placeholder="Escribe tu mensaje aquí..."
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          style={estilos.input}
        />
        <button onClick={enviarPorWhatsApp} style={estilos.boton}>
          Enviar Mensaje
        </button>
      </section>
    </AnimacionScroll>
  );
};

export default GoodWhises;

