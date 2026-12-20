import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { getDoc, doc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../Database/firebaseConfig";
import "../Bautizo/GodGarden.css";
import imagenesBtzo from "../assets/imagenesBtzo";
import AnimacionScroll from "../Component/AnimacionScroll";
import Places from "../Component/Places";
import FechaDelux from "../Component/FechaDelux";
import Countdown from "../Component/Countdown";
import Confirmacion from "../Component/Confirmacion";
import CarouselAlbum from "../Component/CarouselAlbum";
import AudioController from "../Component/AudioController";
import Galeria from "../Component/Galeria";

const helperFormatTime = (timeStr) => {
  if (!timeStr) return "";
  let cleanTime = timeStr;
  if (timeStr.includes("T")) {
    cleanTime = timeStr.split("T")[1];
  }
  if (cleanTime.toLowerCase().includes("am") || cleanTime.toLowerCase().includes("pm")) {
    return cleanTime;
  }
  const [hours, minutes] = cleanTime.split(":");
  if (hours && minutes) {
    let h = parseInt(hours);
    const ampm = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return `${h}:${minutes} ${ampm}`;
  }
  return timeStr;
};

const helperFormatDate = (dateStr) => {
  if (!dateStr) return "";
  if (dateStr.includes("T")) {
    const [datePart] = dateStr.split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return `${d} de ${meses[m - 1]} de ${y}`;
  }
  if (dateStr.includes("-")) {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const [y, m, d] = parts.map(Number);
      const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      return `${d} de ${meses[m - 1]} de ${y}`;
    }
  }
  return dateStr;
};

const ConfirmacionMemo = React.memo(Confirmacion);

const SeparadorBtzo = () => (
  <div className="icono-Btzo" data-icono="OrnamentoBtzo"
    style={{
      marginTop: "5%",
      marginBottom: "5%",
      width: "100%",
      maskImage: `url(${imagenesBtzo.OrnamentoBtzo})`,
      WebkitMaskImage: `url(${imagenesBtzo.OrnamentoBtzo})`
    }}
  ></div>
)

function GodGarden({ idCliente, previewData }) {
  const [sobreAbierto, setSobreAbierto] = useState(false);
  const [mostrarSobre, setMostrarSobre] = useState(true);
  const [mostrarBoton, setMostrarBoton] = useState(true);
  
  // State for data
  const [datosInvitacion, setDatosInvitacion] = useState(null);
  const [nombreInvitacion, setNombreInvitacion] = useState("Estas Invitado");
  const [nombreNino, setNombreNino] = useState("Liam Jasir");
  const [fechaEvento, setFechaEvento] = useState({
    diaSemana: "SÁBADO",
    diaNumero: "15",
    mesNombre: "Noviembre",
    anio: 2025,
    horaCountdown: "12:00pm",
    horaFechaDelux: "15:00HRS"
  });
  const [familia, setFamilia] = useState({
    padres: "Angel Solís Quijada & Jocelyne Ortega Vázquez",
    madrina: "Mayte Ortega Vázquez",
    mostrarPadrinos: true
  });
  const [notas, setNotas] = useState({
    ceremonia: "Residencia familiar",
    direccionCeremonia: "Calle Orquideas #7, Santa Cruz, Tepotzotlán, Méx.",
    urlCeremonia: "https://maps.app.goo.gl/UoQ5FoNxwC9FRgtNA",
    horaCeremonia: "15:00 HRS"
  });
  const [imagenesDinamicas, setImagenesDinamicas] = useState({
    portada: null,
    album: []
  });
  const [musicaC, setMusicaC] = useState("/Songs/Bautizo_Default.mp3");

  const { slug, token, cliente: paramsCliente } = useParams();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const idInvitacion = useMemo(() => queryParams.get("id")?.trim().toLowerCase() || "", [queryParams]);
  const cliente = idCliente || paramsCliente || slug;

  useEffect(() => {
    if (previewData) {
      setNombreNino(previewData.nombreNino || "Nombre");
      if (previewData.fechaEvento) {
        const date = new Date(previewData.fechaEvento);
        const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
        const dias = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
        setFechaEvento({
          diaSemana: dias[date.getDay()] || "SÁBADO",
          diaNumero: date.getDate()?.toString() || "15",
          mesNombre: meses[date.getMonth()] || "Noviembre",
          anio: date.getFullYear() || 2025,
          horaCountdown: helperFormatTime(previewData.fechaEvento),
          horaFechaDelux: helperFormatTime(previewData.fechaEvento).toUpperCase()
        });
      }
      setFamilia({
        padres: (previewData.padresNovia && previewData.padresNovio) ? `${previewData.padresNovia} & ${previewData.padresNovio}` : (previewData.padresNovia || previewData.padresNovio || ""),
        madrina: previewData.nombresPadrinos || "",
        mostrarPadrinos: previewData.mostrarPadrinos
      });
      setNotas({
        ceremonia: previewData.lugarCeremonia || "Residencia",
        direccionCeremonia: previewData.direccionCeremonia || "",
        urlCeremonia: previewData.urlCeremonia || "",
        horaCeremonia: helperFormatTime(previewData.fechaCeremonia || previewData.fechaEvento) + " HRS"
      });
      setImagenesDinamicas({
        portada: (previewData.portada && previewData.portada.length > 0) ? (previewData.portada[0].preview || previewData.portada[0].url) : null,
        album: previewData.album || []
      });
      if (previewData.urlCancionFondo) setMusicaC(previewData.urlCancionFondo);
      return;
    }

    // Fetch Guest Name
    if (idInvitacion && cliente) {
      const fetchGuest = async () => {
        try {
          const catRef = doc(db, "Clientes", "Categorias", "Bautizos", cliente); // Assuming Bautizos category
          const catSnap = await getDoc(catRef);
          if (catSnap.exists()) {
             const invRef = doc(db, "Bautizos", cliente, "invitaciones", idInvitacion);
             const invSnap = await getDoc(invRef);
              if (invSnap.exists()) {
                const data = invSnap.data();
                setDatosInvitacion(data);
                setNombreInvitacion(data.nombre || "Estas Invitado");
              }
          }
        } catch (e) { console.error(e); }
      };
      fetchGuest();
    }

    // Fetch Event Data
    const fetchData = async () => {
      try {
        let idFormulario = null;
        if (slug && token) {
          const q = query(collection(db, "ConfigAccesos"), where("slug", "==", slug), where("token", "==", token));
          const snap = await getDocs(q);
          if (!snap.empty) idFormulario = snap.docs[0].data().idFormulario;
        }

        if (!idFormulario && cliente) {
          const q = query(collection(db, "Form_Bautizos"), where("IDcliente", "==", cliente));
          const snap = await getDocs(q);
          if (!snap.empty) idFormulario = snap.docs[0].id;
        }

        if (idFormulario) {
          const formRef = doc(db, "Form_Bautizos", idFormulario);
          const formSnap = await getDoc(formRef);
          if (formSnap.exists()) {
            const data = formSnap.data();
            setNombreNino(data.nombreNino || "Liam Jasir");
            if (data.fechaEvento) {
              const date = new Date(data.fechaEvento);
              const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
              const dias = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
              setFechaEvento({
                diaSemana: dias[date.getDay()],
                diaNumero: date.getDate().toString(),
                mesNombre: meses[date.getMonth()],
                anio: date.getFullYear(),
                horaCountdown: helperFormatTime(data.fechaEvento),
                horaFechaDelux: helperFormatTime(data.fechaEvento).toUpperCase()
              });
            }
            setFamilia({
              padres: (data.padresbaby && data.madresbaby) ? `${data.padresbaby} & ${data.madresbaby}` : 
                      (data.padresNovia && data.padresNovio) ? `${data.padresNovia} & ${data.padresNovio}` : 
                      (data.padresbaby || data.madresbaby || data.padresNovia || data.padresNovio || ""),
              madrina: data.madrinababy || data.padrinobaby || data.nombresPadrinos || "",
              mostrarPadrinos: data.mostrarPadrinos
            });
            setNotas({
              ceremonia: data.lugarCeremonia || "Residencia",
              direccionCeremonia: data.direccionCeremonia || "",
              urlCeremonia: data.urlCeremonia || data.urlEvento || "",
              horaCeremonia: helperFormatTime(data.fechaCeremonia || data.fechaEvento) + " HRS"
            });
            setImagenesDinamicas({
              portada: (data.portada && data.portada.length > 0) ? (data.portada[0].url || data.portada[0]) : null,
              album: data.album || []
            });
            if (data.urlCancionFondo) setMusicaC(data.urlCancionFondo);
          }
        }
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, [idInvitacion, cliente, slug, token, previewData]);

  const nombreNormalizado = nombreInvitacion.trim().toLowerCase();
  const esNombreGenerico = [
    "estas invitado",
    "invitado no registrado",
    "invitado desconocido",
    "estas invitada",
  ].includes(nombreNormalizado);

  return (
    <>
      <div className="GodGarden">
        <AudioController audioFile={musicaC} />
        {mostrarSobre && (
          <div className={`sobre ${sobreAbierto ? "abierto" : ""}`} translate="no">
            <div className="up" id="sobre_hoja1"></div>
            <button className={`blason ${!mostrarBoton ? "oculto" : ""}`}
              onClick={() => {
                window.dispatchEvent(new Event("reproducir-audio"));
                setTimeout(() => setMostrarBoton(false), 500);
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
          <div className="Contendo-BlueArt FondMarmol" style={{ backgroundImage: `url(${imagenesBtzo.FondMarmol})` }} translate="no">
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
              <h1 className="NameBaby">{nombreNino}</h1>
              <div className="details-wrapper">
                <div className="main-photo">
                  <div className="circleBtzo">
                    <img src={imagenesBtzo.Aro} alt="Aro" className="Aro" />
                    <img src={imagenesDinamicas.portada || imagenesBtzo.Baby} alt="PhotoFirst" className="Baby" />
                  </div>
                </div>
                <div className="details">
                  <div className="PositonCruz"><img src={imagenesBtzo.CruzDorada} alt="CruzDorada" className="CruzDorada" /></div>
                  <div className="PositonCruzFlor"><img src={imagenesBtzo.CruzFlor} alt="CruzFlor" className="CruzFlor" /></div>
                  <div className="PositonPaloma"><img src={imagenesBtzo.Paloma} alt="Paloma" className="Paloma" /></div>
                </div>
              </div>
            </section>

            <section className="Oracion">
              <SeparadorBtzo />
              <h1 className="TextOracion">"Con amor y fe, celebramos el primer paso espiritual de nuestro pequeño {nombreNino.split(' ')[0]}.
                Acompáñanos en este día tan especial para nuestra familia."
              </h1>
              <SeparadorBtzo />
            </section>

            <section className="Countdown">
              <AnimacionScroll className="countdownBtzo show-p-x">
                <h2 className="SectionsTitle">Solo Falta</h2>
                <SeparadorBtzo />
                <AnimacionScroll className="show-n-x">
                  <Countdown day={parseInt(fechaEvento.diaNumero)} month={fechaEvento.mesNombre.toLowerCase()} year={fechaEvento.anio} time={fechaEvento.horaCountdown} />
                </AnimacionScroll>
                <AnimacionScroll className="show-p-y">
                  <div className="Fecha">
                    <FechaDelux
                      mes={fechaEvento.mesNombre}
                      numero={fechaEvento.diaNumero}
                      extra={fechaEvento.diaSemana}
                      dia={fechaEvento.horaFechaDelux}
                      colorMes="#997852" colorNumero="#997852" colorExtra="#997852" colorDia="#997852" colorLineas="#997852"
                      fondo="transparent"
                    />
                  </div>
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            <section className="Family">
              <AnimacionScroll className="Padres show-p-y">
                <h1 className="Phrase">Con la gracia de Dios<br />&<br />en compañia de:</h1>
                <AnimacionScroll className="show-n-x"><h1 className="Name">Mis Padres</h1></AnimacionScroll>
                <SeparadorBtzo />
                <AnimacionScroll className="show-p-x">
                  <p className="parents texto">{familia.padres || "Angel Solís Quijada & Jocelyne Ortega Vázquez"}</p>
                </AnimacionScroll>
              </AnimacionScroll>

              {familia.mostrarPadrinos && (
                <AnimacionScroll className="GodParent show-p-y">
                  <AnimacionScroll className="show-n-x">
                    <h1 className="Phrase2">Con inmensa felicidad, {nombreNino.split(' ')[0]} recibirá el bautismo. Para acompañarlo y guiarlo en este camino </h1>
                    <h1 className="Name2">Presentamos a su madrina</h1>
                  </AnimacionScroll>
                  <SeparadorBtzo />
                  <AnimacionScroll className="show-p-x">
                    <p className="parents texto">{familia.madrina}</p>
                    <img src={imagenesBtzo.ImgMay} alt="FotoCircular" className="FotoCircular" />
                  </AnimacionScroll>
                </AnimacionScroll>
              )}
            </section>

            <section className="Places">
              <AnimacionScroll className="ChurchBtzo show-n-x">
                <h2 className="SectionsTitle">Ubicación</h2>
                <SeparadorBtzo />
                <AnimacionScroll className="show-p-x">
                  <Places
                    titulo={notas.ceremonia}
                    direccion={notas.direccionCeremonia}
                    hora={notas.horaCeremonia}
                    imagen={imagenesBtzo.Hause}
                    link={notas.urlCeremonia}
                  />
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            <section className="Photo-Album">
              <AnimacionScroll className="show-p-y">
                <h2 className="SectionsTitle">Album de Fotos</h2>
                <SeparadorBtzo />
                <AnimacionScroll className="show-n-x">
                  <CarouselAlbum album={imagenesDinamicas.album} />
                </AnimacionScroll>
              </AnimacionScroll>
            </section>

            {idInvitacion && datosInvitacion && (
              <section className="TicketDigital">
                <AnimacionScroll className="show-p-y">
                  <h2 className="SectionsTitle">Tu Boleto Digital</h2>
                  <SeparadorBtzo />
                  <div className="ticket-card-guest glass">
                    <div className="ticket-info">
                      <h3>Mesa Asignada</h3>
                      <div className="mesa-number-guest">{datosInvitacion.mesaAsignada || "Pendiente"}</div>
                      <p className="guest-name">{nombreInvitacion}</p>
                      <p>Pases: {datosInvitacion.totalInvitados || 1}</p>
                    </div>
                    <div className="qr-wrapper-guest">
                      <QRCodeCanvas value={window.location.href} size={150} />
                    </div>
                    <small className="qr-note">Presenta este código al ingresar al evento.</small>
                  </div>
                </AnimacionScroll>
              </section>
            )}

            <AnimacionScroll className="Despedida show-p-x">
              <SeparadorBtzo />
              <h1 className="TextOracion">Con mucha ilusión y cariño, los esperamos para compartir este momento tan especial.</h1>
              <SeparadorBtzo />
            </AnimacionScroll>
          </div>
        </div>
      </div>
    </>
  );
}

export default GodGarden;