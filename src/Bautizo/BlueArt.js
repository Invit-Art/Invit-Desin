import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getDoc, doc } from "firebase/firestore"; // ✅ Import correcto
import { db } from "../Database/firebaseConfig";
import "../Bautizo/BlueArt.css";
import imagenesBtzo from "../assets/imagenesBtzo";
import AnimacionScroll from "../Component/AnimacionScroll";
import Places from "../Component/Places";
import FechaDelux from "../Component/FechaDelux";
import Countdown from "../Component/Countdown";
import Confirmacion from "../Component/Confirmacion";
import CarouselAlbum from "../Component/CarouselAlbum";
import AudioController from "../Component/AudioController";

const ConfirmacionMemo = React.memo(Confirmacion);

const SeparadorBtzo = () => (
  <div className="icono-Btzo" data-icono="OrnamentoBtzo"
    style={{
      marginTop: "5%",
      marginBottom: "5%",
      width: "100%",
      maskImage: `url(${imagenesBtzo.OrnamentoBtzo})`,
      WebkitMaskImage: `url(${imagenesBtzo.OrnamentoBtzo})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

function BlueArt() {
  const [sobreAbierto, setSobreAbierto] = useState(false);
  const [mostrarSobre, setMostrarSobre] = useState(true);
  const [mostrarBoton, setMostrarBoton] = useState(true);
  const { cliente } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const idInvitacion = useMemo(() => query.get("id")?.trim().toLowerCase() || "", [query]);

  const [nombreInvitacion, setNombreInvitacion] = useState("Estas Invitado");



  const nombreNormalizado = nombreInvitacion.trim().toLowerCase();
  const esNombreGenerico = [
    "estas invitado",
    "invitado no registrado",
    "invitado desconocido",
    "estas invitada",
  ].includes(nombreNormalizado);


  return (
    <>
      <div className="BlueArt">
        <AudioController />
        {mostrarSobre && (
          <div className={`sobre ${sobreAbierto ? "abierto" : ""}`} translate="no">
            <div className="up" id="sobre_hoja1"></div>
            <button className={`blason ${!mostrarBoton ? "oculto" : ""}`}
              onClick={() => {
                window.dispatchEvent(new Event("reproducir-audio"));
                setTimeout(() => setMostrarBoton(false), 500); // ⏱️ Aplica clase 'oculto' tras 1s
                setSobreAbierto(true);
                setTimeout(() => setMostrarSobre(false), 3400);
              }}
            >
              <ConfirmacionMemo
                invitacion={{
                  nombre: (
                    <div className={esNombreGenerico ? "nombre-centrado" : ""} translate="no">
                      {nombreInvitacion}
                      <br />
                      {!esNombreGenerico && <h4 className="portada">Estás invitado</h4>}
                    </div>
                  ),
                }}
              />
              <h5 className="click">¡Haz Click aqui!</h5>
              <img className="sello" src={imagenesBtzo.SelloCera} alt="Sello de cera" />

            </button>

            <div className="down" id="sobre_hoja2"></div>
          </div>
        )}

        <div
          className="contenido invitacionBtzo" translate="no"
          style={{
            opacity: sobreAbierto ? 1 : 0,
            pointerEvents: sobreAbierto ? "auto" : "none",
            transition: "opacity 0.5s ease"

          }}
        >

          {/* MARK: Contenido */}
          {<div className="Contendo-BlueArt FondMarmol" style={{ backgroundImage: `url(${imagenesBtzo.FondMarmol})` }} translate="no">
            {/* MARK: Decoraciones */}
            <div className="flowers">
              <div className="above">
                <img className="above-img" src={imagenesBtzo.Hoja} alt="Decoración superior" />
              </div>
              <div className="blow">
                <img className="blowleft-img" src={imagenesBtzo.Hoja2} alt="Decoración inferior" />
              </div>
              <div className="left">
                <img className="left-img" src={imagenesBtzo.Hoja} alt="Decoración derecha" />
              </div>
              <div className="right">
                <img className="right-img" src={imagenesBtzo.Hoja2} alt="Decoración izquierda" />
              </div>
            </div>

            <section className="FirtSection">
              <h1 className="TitleBtzo">Mi Bautizo</h1>
              <h2 className="Caption">De Nuestro Hijo</h2>
              <h1 className="NameBaby">Liam Jasir</h1>
              <div className="details-wrapper">
                <div className="main-photo">
                  <div className="circleBtzo">
                    <img src={imagenesBtzo.Aro} alt="Aro" className="Aro" />
                    <img src={imagenesBtzo.Baby} alt="PhotoFirst" className="Baby" />
                  </div>
                </div>
                <div className="details">
                  <div className="PositonCruz">
                    <img src={imagenesBtzo.CruzDorada} alt="CruzDorada" className="CruzDorada" />
                  </div>

                  <div className="PositonCruzFlor">
                    <img src={imagenesBtzo.CruzFlor} alt="CruzFlor" className="CruzFlor" />
                  </div>

                  <div className="PositonPaloma">
                    <img src={imagenesBtzo.Paloma} alt="Paloma" className="Paloma" />
                  </div>
                </div>
              </div>
            </section>

            {/* MARK:Oracion */}
            <section className="Oracion">
              <SeparadorBtzo />
              <h1 className="TextOracion">"Con amor y fe, celebramos el primer paso espiritual de nuestro pequeño Liam.
                Acompáñanos en este día tan especial para nuestra familia.
              </h1>
              <SeparadorBtzo />
            </section>

            {/* MARK: Countdown */}
            <section className="Countdown">
              <AnimacionScroll className="countdownBtzo show-p-x">
                <h2 className="SectionsTitle">Solo Falta</h2>
                <SeparadorBtzo />
                <AnimacionScroll className="show-n-x">
                  <Countdown day={15} month={"noviembre"} year={2025} time={"12:00pm"} />
                </AnimacionScroll>
                <AnimacionScroll className="show-p-y">
                  <div className="Fecha">
                    <FechaDelux
                      mes="Noviembre"
                      numero="15"
                      extra="Sábado"
                      dia="15:00HRS"
                      colorMes="#997852"
                      colorNumero="#997852"
                      colorExtra="#997852"
                      colorDia="#997852"
                      colorLineas="#997852"
                      fondo="transparent"
                    />
                  </div>
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            {/* MARK:Family */}
            <section className="Family">
              <AnimacionScroll className="Padres show-p-y">
                <h1 className="Phrase">Con la gracia de Dios<br />&<br />en compañia de:</h1>

                <AnimacionScroll className="show-n-x">
                  <h1 className="Name">Mis Padres</h1>
                </AnimacionScroll>

                <SeparadorBtzo />

                <AnimacionScroll className="show-p-x">
                  <p className="parents texto">Angel Solís Quijada<br />&<br />Jocelyne Ortega Vázquez</p>
                </AnimacionScroll>

              </AnimacionScroll>

              <AnimacionScroll className="GodParent show-p-y">
                <AnimacionScroll className="show-n-x">
                  <h1 className="Phrase2">Con inmensa felicidad, Liam Jasir recibirá el bautismo.
                    Para acompañarlo y guiarlo en este camino </h1>
                  <h1 className="Name2">Presentamos a su madrina</h1>
                </AnimacionScroll>

                <SeparadorBtzo />

                <AnimacionScroll className="show-p-x">
                  <p className="parents texto">Mayte Ortega Vázquez</p>
                  <img
                    src={imagenesBtzo.ImgMay}
                    alt="FotoCircular"
                    className="FotoCircular"
                  />
                </AnimacionScroll>

              </AnimacionScroll>
            </section>

            {/* MARK: Places */}
            <section className="Places">
              <AnimacionScroll className="ChurchBtzo show-n-x">
                <h2 className="SectionsTitle">Ubicación</h2>
                <SeparadorBtzo />
                <AnimacionScroll className="show-p-x">
                  <Places
                    titulo="Residencia familiar"
                    direccion="Calle Orquideas #7,Santa Cruz, Tepotzotlán, Méx."
                    hora="15:00 HRS"
                    imagen={imagenesBtzo.Hause}
                    link="https://maps.app.goo.gl/UoQ5FoNxwC9FRgtNA"
                  />
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            {/* MARK: Photo-Album */}
            <section className="Photo-Album">
              <AnimacionScroll className="show-p-y">
                <h2 className="SectionsTitle">Album de Fotos</h2>
                <SeparadorBtzo />
                <AnimacionScroll className="show-n-x">
                  <CarouselAlbum />
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            {/* MARK: Despedida */}
            <AnimacionScroll className="Despedida show-p-x">
              <SeparadorBtzo />
              <h1 className="TextOracion">Con mucha ilusión y cariño, los esperamos
                para compartir este momento tan especial.</h1>
              <SeparadorBtzo />
            </AnimacionScroll>

          </div>}
        </div>
      </div>
    </>
  );
}

export default BlueArt;