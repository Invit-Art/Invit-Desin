import React from "react";
import AnimacionScroll from "./AnimacionScroll"; // 🔥 Importamos la animación
import imagenes from "../assets/imagenes"; // ✅ Importamos el álbum de imágenes

const default_eventos = [
  { nombre: "Misa", hora: "2:30 PM", icono: "iglesia2" },
  { nombre: "Recepción", hora: "4:00 PM", icono: "recepcion2" },
  { nombre: "Comida", hora: "5:30 PM", icono: "comida" },
  { nombre: "Baile", hora: "6:30 PM", icono: "baile" },
  { nombre: "Vals", hora: "9:30 PM", icono: "vals" },
  { nombre: "Fin del Evento", hora: "12:00 AM", icono: "fin" }
];

const formatTime = (timeStr) => {
  if (!timeStr) return "";
  // Si ya tiene AM/PM, lo regresamos tal cual
  if (timeStr.toLowerCase().includes("am") || timeStr.toLowerCase().includes("pm")) {
    return timeStr;
  }

  // Si está en formato HH:mm (24h)
  const [hours, minutes] = timeStr.split(":");
  if (hours && minutes) {
    let h = parseInt(hours);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${minutes} ${ampm}`;
  }
  return timeStr;
};

const Itinerario = ({ eventos }) => {
  const listaEventos = (eventos && eventos.length > 0 ? eventos : default_eventos).map(e => ({
    ...e,
    hora: formatTime(e.hora)
  }));
  return (
    <AnimacionScroll className="itinerario show-p-y"> {/* 🔥 Envuelve todo el itinerario */}
      <div>
        {listaEventos.map((evento, index) => {
          const posicion = index % 2 === 0 ? "izquierda" : "derecha";
          return (
            <AnimacionScroll key={index} className={`evento ${posicion}`}>
              {posicion === "izquierda" ? (
                <>
                  <AnimacionScroll className="icono show-n-x">
                    <div className="circulo">
                      <div
                        className="icono-itinerario"
                        style={{
                          WebkitMaskImage: `url(${imagenes[evento.icono]})`,
                          maskImage: `url(${imagenes[evento.icono]})`,
                          backgroundColor: "#000",
                          width: "70%",
                          height: "70%"
                        }}
                      ></div>
                    </div>
                  </AnimacionScroll>
                  <AnimacionScroll className="item show-p-x">
                    <h4 className="nombre">{evento.nombre}</h4>
                    <p className="hora">{evento.hora}</p>
                  </AnimacionScroll>
                </>
              ) : (
                <>
                  <AnimacionScroll className="item show-n-x">
                    <h4 className="nombre">{evento.nombre}</h4>
                    <p className="hora">{evento.hora}</p>
                  </AnimacionScroll>
                  <AnimacionScroll className="icono show-p-x">
                    <div className="circulo">
                      <div
                        className="icono-itinerario"
                        style={{
                          WebkitMaskImage: `url(${imagenes[evento.icono]})`,
                          maskImage: `url(${imagenes[evento.icono]})`,
                          backgroundColor: "#000",
                          width: "70%",
                          height: "70%"
                        }}
                      ></div>
                    </div>
                  </AnimacionScroll>
                </>
              )}
            </AnimacionScroll>
          );
        })}
      </div>
    </AnimacionScroll>
  );
};

export default Itinerario;
