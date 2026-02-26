import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getDoc, doc } from "firebase/firestore"; // ✅ Import correcto
import { db } from "../Database/firebaseConfig";
import "../Birthday/GoldenBirthday.css";
import imagenesBtzo from "../assets/imagenesBtzo";
import AnimacionScroll from "../Component/AnimacionScroll";
import Places from "../Component/Places";
import FechaDelux from "../Component/FechaDelux";
import Countdown from "../Component/Countdown";
import Confirmacion from "../Component/Confirmacion";
import CarouselAlbum from "../Component/CarouselAlbum";
import AudioController from "../Component/AudioController";

const ConfirmacionMemo = React.memo(Confirmacion);

const SeparadorBday = () => (
  <div className="icono-Bday" data-icono="OrnamentoBday"
    style={{
      marginTop: "5%",
      marginBottom: "5%",
      width: "100%",
      maskImage: `url(${imagenesBtzo.OrnamentoBtzo})`,
      WebkitMaskImage: `url(${imagenesBtzo.OrnamentoBtzo})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

function GoldenBirthday() {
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
      <div className="GoldenBirthday">
        <AudioController audioFile="./Songs/Los Tigres - PrisionDeAmor.mp3" />
        {mostrarSobre && (
          <div className={`sobreBday ${sobreAbierto ? "abierto" : ""}`} translate="no">
            <div className="upBday" id="sobre_hoja1"></div>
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

            <div className="downBday" id="sobre_hoja2"></div>
          </div>
        )}

        <div
          className="contenido invitacionBday" translate="no"
          style={{
            opacity: sobreAbierto ? 1 : 0,
            pointerEvents: sobreAbierto ? "auto" : "none",
            transition: "opacity 0.5s ease"

          }}
        >

          {/* MARK: Contenido */}
          {<div className="Contendo-GoldenBirthday FondMarmol" style={{ backgroundImage: `url(${imagenesBtzo.FondMarmol})` }} translate="no">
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
              <div className="PositonNumberOld">
                <img className="NumberOld" src={imagenesBtzo.years} alt="NumberOld" />
              </div>
              <div className="Positontype">
                <img className="type" src={imagenesBtzo.Congratulations} alt="Decoración izquierda" />
              </div>
              <h1 className="NameBaby">Alfredo Aranzolo</h1>
              <div className="details-wrapper">
                <div className="main-photo">
                  <div className="circleBday">
                    <img src={imagenesBtzo.Aro} alt="Aro" className="Aro" />
                    <img src={imagenesBtzo.FirstFoto} alt="PhotoFirst" className="Baby" />
                  </div>
                </div>
                <div className="details">
                  <div className="PositonCruzFlor">
                    <img src={imagenesBtzo.headding} alt="CruzFlor" className="CruzFlor" />
                  </div>

                  <div className="PositonPaloma">
                    <img src={imagenesBtzo.footer} alt="Paloma" className="Paloma" />
                  </div>
                </div>
              </div>
            </section>

            {/* MARK:Oracion */}
            <section className="Oracion">
              <SeparadorBday />
              <h1 className="TextOracion">"Será un honor compartir contigo esta ocasión tan significativa,
              </h1>
              <SeparadorBday />
            </section>

            {/* MARK: Countdown */}
            <section className="Countdown">
              <AnimacionScroll className="countdownBday show-p-x">
                <h2 className="SectionsTitle">Solo Falta</h2>
                <SeparadorBday />
                <AnimacionScroll className="show-n-x">
                  <Countdown day={10} month={"enero"} year={2026} time={"03:00pm"} />
                </AnimacionScroll>
                <AnimacionScroll className="show-p-y">
                  <div className="Fecha">
                    <FechaDelux
                      mes="SÁBADO"
                      numero="10"
                      extra="ENERO"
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

            {/* MARK: Places */}
            <section className="Places">
              <AnimacionScroll className="ChurchBtzo show-n-x">
                <h2 className="SectionsTitle">Ubicación</h2>
                <SeparadorBday />
                <AnimacionScroll className="show-p-x">
                  <Places
                    titulo="Residencia familiar Aranzolo Sánchez"
                    // direccion="Calle Orquideas #7,Santa Cruz, Tepotzotlán, Méx."
                    hora="15:00 HRS"
                    imagen={imagenesBtzo.Hause}
                  // link="https://maps.app.goo.gl/UoQ5FoNxwC9FRgtNA"
                  />
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            {/* MARK: Photo-Album */}
            <section className="Photo-Album">
              <AnimacionScroll className="show-p-y">
                <h2 className="SectionsTitle">Album de Fotos</h2>
                <SeparadorBday />
                <AnimacionScroll className="show-n-x">
                  <CarouselAlbum />
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            {/* MARK: Despedida */}
            <AnimacionScroll className="Despedida show-p-x">
              <SeparadorBday />
              <h1 className="TextOracion">Con mucha ilusión y cariño, los esperamos
                para compartir este momento tan especial.</h1>
              <SeparadorBday />
            </AnimacionScroll>

          </div>}
        </div>
      </div>
    </>
  );
}

export default GoldenBirthday;