import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { getDoc, doc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../Database/firebaseConfig";
import "../Bautizo/NuvoleBlu.css";
import imagenesNuvoleBlu, { nbGaleriaDefault } from "../assets/imagenesNuvoleBlu";
import AnimacionScroll from "../Component/AnimacionScroll";
import Places from "../Component/Places";
import FechaDelux from "../Component/FechaDelux";
import Countdown from "../Component/Countdown";
import Confirmacion from "../Component/Confirmacion";
import CarouselAlbum from "../Component/CarouselAlbum";
import AudioController from "../Component/AudioController";

const NB_MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const NB_DIAS = [
  "DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO",
];

const NB_TEMA_COLORES = {
  fechaMes: "#997852",
  fechaNumero: "#997852",
  fechaExtra: "#997852",
  fechaDia: "#997852",
  fechaLineas: "#997852",
  fechaFondo: "transparent",
};

const NB_DEFAULTS = {
  invitado: "Estas Invitado",
  nombreBebe: "Lucca Solis",
  musica: "/Songs/Bautizo_Default.mp3",
  fecha: {
    diaSemana: "SÁBADO",
    diaNumero: "6",
    mesNombre: "Febrero",
    anio: 2025,
    horaCountdown: "12:00pm",
    horaFechaDelux: "15:00HRS",
  },
  familia: {
    padres: "Agustin Solís Delgadillo & Alison Karla Rosales Torrijos",
    padrinos: "Carlos Baruch Moreno Quijada & Dalia Solís Delgadillo",
    mostrarPadrinos: true,
  },
  ubicacion: {
    nombreLugar: "Eventos La FE",
    direccion: "Calle Pablo Neruda S/N, San Jose el Bajo, 54650 Tepotzotlán, Méx.",
    urlMapa: "https://maps.app.goo.gl/HiHvBEZAT9YWvCie7",
    hora: "16:00 HRS",
    imagen: null,
  },
};

const nbFormatTime = (timeStr) => {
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
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return `${h}:${minutes} ${ampm}`;
  }
  return timeStr;
};

const nbResolverPadres = (data) => {
  if (data.padresbaby && data.madresbaby) {
    return `${data.padresbaby} & ${data.madresbaby}`;
  }
  if (data.padresNovia && data.padresNovio) {
    return `${data.padresNovia} & ${data.padresNovio}`;
  }
  return data.padresbaby || data.madresbaby || data.padresNovia || data.padresNovio || "";
};

const nbResolverPadrinos = (data) => {
  if (data.padrinobaby && data.madrinababy) {
    return `${data.padrinobaby} & ${data.madrinababy}`;
  }
  return data.madrinababy || data.padrinobaby || data.nombresPadrinos || "";
};

const NbConfirmacionMemo = React.memo(Confirmacion);

const NbSeparador = () => (
  <div
    className="nb-separador"
    data-icono="nb-ornamento"
    style={{
      maskImage: `url(${imagenesNuvoleBlu.ornamento})`,
      WebkitMaskImage: `url(${imagenesNuvoleBlu.ornamento})`,
    }}
  />
);

function NuvoleBlu({ idCliente, previewData }) {
  const [nbSobreAbierto, setNbSobreAbierto] = useState(false);
  const [nbMostrarSobre, setNbMostrarSobre] = useState(true);
  const [nbMostrarBoton, setNbMostrarBoton] = useState(true);

  const [nbDatosInvitado, setNbDatosInvitado] = useState(null);
  const [nbNombreInvitado, setNbNombreInvitado] = useState(NB_DEFAULTS.invitado);
  const [nbNombreBebe, setNbNombreBebe] = useState(NB_DEFAULTS.nombreBebe);
  const [nbFechaEvento, setNbFechaEvento] = useState(NB_DEFAULTS.fecha);
  const [nbFamilia, setNbFamilia] = useState(NB_DEFAULTS.familia);
  const [nbUbicacion, setNbUbicacion] = useState(NB_DEFAULTS.ubicacion);
  const [nbImagenes, setNbImagenes] = useState({
    portada: null,
    album: [],
  });
  const [nbMusica, setNbMusica] = useState(NB_DEFAULTS.musica);

  const { slug, token, cliente: nbParamsCliente } = useParams();
  const nbLocation = useLocation();
  const nbQueryParams = useMemo(
    () => new URLSearchParams(nbLocation.search),
    [nbLocation.search]
  );
  const nbIdInvitacion = useMemo(
    () => nbQueryParams.get("id")?.trim().toLowerCase() || "",
    [nbQueryParams]
  );
  const nbClienteId = idCliente || nbParamsCliente || slug;

  useEffect(() => {
    if (previewData) {
      setNbNombreBebe(previewData.nombreNino || "Nombre");

      if (previewData.fechaEvento) {
        const nbDate = new Date(previewData.fechaEvento);
        if (!isNaN(nbDate.getTime())) {
          setNbFechaEvento({
            diaSemana: NB_DIAS[nbDate.getDay()] || NB_DEFAULTS.fecha.diaSemana,
            diaNumero: nbDate.getDate().toString(),
            mesNombre: NB_MESES[nbDate.getMonth()] || NB_DEFAULTS.fecha.mesNombre,
            anio: nbDate.getFullYear() || NB_DEFAULTS.fecha.anio,
            horaCountdown: nbFormatTime(previewData.fechaEvento),
            horaFechaDelux: nbFormatTime(previewData.fechaEvento).toUpperCase(),
          });
        }
      }

      setNbFamilia({
        padres: nbResolverPadres(previewData),
        padrinos: nbResolverPadrinos(previewData),
        mostrarPadrinos: Boolean(previewData.mostrarPadrinos),
      });

      const horaCer = nbFormatTime(previewData.fechaCeremonia || previewData.fechaEvento);
      setNbUbicacion({
        nombreLugar: previewData.lugarCeremonia || previewData.lugarEvento || "Residencia",
        direccion: previewData.direccionCeremonia || previewData.direccionEvento || "",
        urlMapa: previewData.urlCeremonia || previewData.mapsUrlCeremonia || previewData.urlEvento || previewData.mapsUrlEvento || "",
        hora: horaCer ? `${horaCer} HRS` : NB_DEFAULTS.ubicacion.hora,
        imagen: previewData.fotoCeremonia || previewData.fotoEvento || null,
      });

      const portadaPreview =
        previewData.portada && previewData.portada.length > 0
          ? previewData.portada[0].preview || previewData.portada[0].url || previewData.portada[0]
          : null;

      setNbImagenes({
        portada: portadaPreview,
        album: previewData.album || [],
      });

      if (previewData.urlCancionFondo) {
        setNbMusica(previewData.urlCancionFondo);
      }
      return;
    }

    if (nbIdInvitacion && nbClienteId) {
      const nbCargarInvitado = async () => {
        try {
          const catRef = doc(db, "Clientes", "Categorias", "Bautizos", nbClienteId);
          const catSnap = await getDoc(catRef);
          if (catSnap.exists()) {
            const invRef = doc(db, "Bautizos", nbClienteId, "invitaciones", nbIdInvitacion);
            const invSnap = await getDoc(invRef);
            if (invSnap.exists()) {
              const invData = invSnap.data();
              setNbDatosInvitado(invData);
              setNbNombreInvitado(invData.nombre || NB_DEFAULTS.invitado);
            }
          }
        } catch (err) {
          console.error("[NuvoleBlu] Error cargando invitado:", err);
        }
      };
      nbCargarInvitado();
    }

    const nbCargarEvento = async () => {
      try {
        let idFormulario = null;
        if (slug && token) {
          const qAcceso = query(
            collection(db, "ConfigAccesos"),
            where("slug", "==", slug),
            where("token", "==", token)
          );
          const snapAcceso = await getDocs(qAcceso);
          if (!snapAcceso.empty) {
            idFormulario = snapAcceso.docs[0].data().idFormulario;
          }
        }

        if (!idFormulario && nbClienteId) {
          const qForm = query(
            collection(db, "Form_Bautizos"),
            where("IDcliente", "==", nbClienteId)
          );
          const snapForm = await getDocs(qForm);
          if (!snapForm.empty) {
            idFormulario = snapForm.docs[0].id;
          }
        }

        if (idFormulario) {
          const formRef = doc(db, "Form_Bautizos", idFormulario);
          const formSnap = await getDoc(formRef);
          if (formSnap.exists()) {
            const data = formSnap.data();
            setNbNombreBebe(data.nombreNino || NB_DEFAULTS.nombreBebe);

            if (data.fechaEvento) {
              const nbDate = new Date(data.fechaEvento);
              if (!isNaN(nbDate.getTime())) {
                setNbFechaEvento({
                  diaSemana: NB_DIAS[nbDate.getDay()],
                  diaNumero: nbDate.getDate().toString(),
                  mesNombre: NB_MESES[nbDate.getMonth()],
                  anio: nbDate.getFullYear(),
                  horaCountdown: nbFormatTime(data.fechaEvento),
                  horaFechaDelux: nbFormatTime(data.fechaEvento).toUpperCase(),
                });
              }
            }

            setNbFamilia({
              padres: nbResolverPadres(data),
              padrinos: nbResolverPadrinos(data),
              mostrarPadrinos: Boolean(data.mostrarPadrinos),
            });

            const horaCer = nbFormatTime(data.fechaCeremonia || data.fechaEvento);
            setNbUbicacion({
              nombreLugar: data.lugarCeremonia || data.lugarEvento || "Residencia",
              direccion: data.direccionCeremonia || data.direccionEvento || "",
              urlMapa: data.urlCeremonia || data.mapsUrlCeremonia || data.urlEvento || data.mapsUrlEvento || "",
              hora: horaCer ? `${horaCer} HRS` : NB_DEFAULTS.ubicacion.hora,
              imagen: data.fotoCeremonia || data.fotoEvento || null,
            });

            const portadaGuardada =
              data.portada && data.portada.length > 0
                ? data.portada[0].url || data.portada[0]
                : null;

            setNbImagenes({
              portada: portadaGuardada,
              album: data.album || [],
            });

            if (data.urlCancionFondo) {
              setNbMusica(data.urlCancionFondo);
            }
          }
        }
      } catch (err) {
        console.error("[NuvoleBlu] Error cargando evento:", err);
      }
    };

    nbCargarEvento();
  }, [nbIdInvitacion, nbClienteId, slug, token, previewData]);

  const nbNombreNormalizado = nbNombreInvitado.trim().toLowerCase();
  const nbEsNombreGenerico = [
    "estas invitado",
    "invitado no registrado",
    "invitado desconocido",
    "estas invitada",
  ].includes(nbNombreNormalizado);

  const nbPrimerNombreBebe = nbNombreBebe.split(" ")[0] || nbNombreBebe;

  return (
    <div className="nuvoleblu-theme" data-template="NuvoleBlu">
      <AudioController audioFile={nbMusica} />

      {nbMostrarSobre && (
        <div
          className={`nb-sobre ${nbSobreAbierto ? "nb-sobre-abierto" : ""}`}
          translate="no"
        >
          <div className="nb-sobre-arriba" id="nb_sobre_hoja1" />
          <button
            className={`nb-blason ${!nbMostrarBoton ? "nb-oculto" : ""}`}
            onClick={() => {
              window.dispatchEvent(new Event("reproducir-audio"));
              setTimeout(() => setNbMostrarBoton(false), 500);
              setNbSobreAbierto(true);
              setTimeout(() => setNbMostrarSobre(false), 3400);
            }}
          >
            <NbConfirmacionMemo
              invitacion={{
                nombre: (
                  <div className={nbEsNombreGenerico ? "nombre-centrado" : ""} translate="no">
                    {nbNombreInvitado}
                    <br />
                    {!nbEsNombreGenerico && (
                      <h4 className="nb-portada-invitado">Estás invitado</h4>
                    )}
                  </div>
                ),
              }}
            />
            <h5 className="nb-click-texto">¡Haz Click aqui!</h5>
            <img
              className="nb-sello"
              src={imagenesNuvoleBlu.selloCera}
              alt="Sello de cera"
            />
          </button>
          <div className="nb-sobre-abajo" id="nb_sobre_hoja2" />
        </div>
      )}

      <div
        className="nb-contenido"
        translate="no"
        style={{
          opacity: nbSobreAbierto ? 1 : 0,
          pointerEvents: nbSobreAbierto ? "auto" : "none",
          transition: "opacity 0.5s ease",
        }}
      >
        <div
          className="nb-lienzo nb-fondo"
          style={{ backgroundImage: `url(${imagenesNuvoleBlu.fondo})` }}
          translate="no"
        >
          <div className="nb-flores">
            <div className="nb-flor-arriba">
              <img src={imagenesNuvoleBlu.hojaSuperior} alt="Decoración superior" />
            </div>
            <div className="nb-flor-abajo">
              <img src={imagenesNuvoleBlu.hojaInferior} alt="Decoración inferior" />
            </div>
            <div className="nb-flor-izq">
              <img src={imagenesNuvoleBlu.hojaSuperior} alt="Decoración izquierda" />
            </div>
            <div className="nb-flor-der">
              <img src={imagenesNuvoleBlu.hojaInferior} alt="Decoración derecha" />
            </div>
          </div>

          <section className="nb-hero">
            <h1 className="nb-titulo">Mi Bautizo</h1>
            <h2 className="nb-subtitulo">De Nuestro Hijo</h2>
            <h1 className="nb-nombre-bebe">{nbNombreBebe}</h1>
            <div className="nb-marco-foto">
              <div className="nb-circulo">
                <img src={imagenesNuvoleBlu.aro} alt="Aro decorativo" className="nb-aro" />
                <img
                  src={nbImagenes.portada || imagenesNuvoleBlu.fotoBebe}
                  alt="Fotografía principal"
                  className="nb-foto-bebe"
                />
              </div>
              <div className="nb-detalles">
                <div className="nb-cruz-dorada">
                  <img src={imagenesNuvoleBlu.cruzDorada} alt="Cruz dorada" />
                </div>
                <div className="nb-cruz-flor">
                  <img src={imagenesNuvoleBlu.cruzFlor} alt="Cruz floral" />
                </div>
                <div className="nb-paloma">
                  <img src={imagenesNuvoleBlu.paloma} alt="Paloma" />
                </div>
              </div>
            </div>
          </section>

          <section className="nb-oracion">
            <NbSeparador />
            <h1 className="nb-texto-oracion">
              &quot;Con amor y fe, celebramos el primer paso espiritual de nuestro pequeño{" "}
              {nbPrimerNombreBebe}. Acompáñanos en este día tan especial para nuestra familia.&quot;
            </h1>
            <NbSeparador />
          </section>

          <section className="nb-contador-seccion">
            <AnimacionScroll className="show-p-x">
              <h2 className="nb-titulo-seccion">Solo Falta</h2>
              <NbSeparador />
              <AnimacionScroll className="show-n-x">
                <Countdown
                  day={parseInt(nbFechaEvento.diaNumero, 10)}
                  month={nbFechaEvento.mesNombre.toLowerCase()}
                  year={nbFechaEvento.anio}
                  time={nbFechaEvento.horaCountdown}
                />
              </AnimacionScroll>
              <AnimacionScroll className="show-p-y">
                <div className="nb-fecha">
                  <FechaDelux
                    mes={nbFechaEvento.mesNombre}
                    numero={nbFechaEvento.diaNumero}
                    extra={nbFechaEvento.diaSemana}
                    dia={nbFechaEvento.horaFechaDelux}
                    colorMes={NB_TEMA_COLORES.fechaMes}
                    colorNumero={NB_TEMA_COLORES.fechaNumero}
                    colorExtra={NB_TEMA_COLORES.fechaExtra}
                    colorDia={NB_TEMA_COLORES.fechaDia}
                    colorLineas={NB_TEMA_COLORES.fechaLineas}
                    fondo={NB_TEMA_COLORES.fechaFondo}
                  />
                </div>
              </AnimacionScroll>
            </AnimacionScroll>
          </section>

          <section className="nb-familia">
            <AnimacionScroll className="nb-padres show-p-y">
              <h1 className="nb-frase">
                Con la gracia de Dios
                <br />
                &amp;
                <br />
                en compañía de:
              </h1>
              <AnimacionScroll className="show-n-x">
                <h1 className="nb-etiqueta-familia">Mis Padres</h1>
              </AnimacionScroll>
              <NbSeparador />
              <AnimacionScroll className="show-p-x">
                <p className="nb-nombres-familia">
                  {nbFamilia.padres || NB_DEFAULTS.familia.padres}
                </p>
              </AnimacionScroll>
            </AnimacionScroll>

            {nbFamilia.mostrarPadrinos && (
              <AnimacionScroll className="nb-padrinos show-p-y">
                <AnimacionScroll className="show-n-x">
                  <h1 className="nb-frase-secundaria">
                    Con inmensa felicidad, {nbPrimerNombreBebe} recibirá el bautismo. Para
                    acompañarlo y guiarlo en este camino
                  </h1>
                  <h1 className="nb-etiqueta-padrinos">Presentamos a sus padrinos</h1>
                </AnimacionScroll>
                <NbSeparador />
                <AnimacionScroll className="show-p-x">
                  <p className="nb-nombres-familia">{nbFamilia.padrinos}</p>
                  <img
                    src={imagenesNuvoleBlu.fotoMadrina}
                    alt="Padrinos"
                    className="nb-foto-circular"
                  />
                </AnimacionScroll>
              </AnimacionScroll>
            )}
          </section>

          <section className="nb-ubicacion">
            <AnimacionScroll className="show-n-x">
              <h2 className="nb-titulo-seccion">Ubicación</h2>
              <NbSeparador />
              <AnimacionScroll className="show-p-x">
                <Places
                  titulo={nbUbicacion.nombreLugar}
                  direccion={nbUbicacion.direccion}
                  hora={nbUbicacion.hora}
                  imagen={nbUbicacion.imagen || imagenesNuvoleBlu.lugarCeremonia}
                  link={nbUbicacion.urlMapa}
                />
              </AnimacionScroll>
            </AnimacionScroll>
          </section>

          <section className="nb-album">
            <AnimacionScroll className="show-p-y">
              <h2 className="nb-titulo-seccion">Álbum de Fotos</h2>
              <NbSeparador />
              <AnimacionScroll className="show-n-x">
                <CarouselAlbum
                  album={nbImagenes.album}
                  fallbackImages={nbGaleriaDefault}
                />
              </AnimacionScroll>
            </AnimacionScroll>
          </section>

          {nbIdInvitacion && nbDatosInvitado && (
            <section className="nb-boleto">
              <AnimacionScroll className="show-p-y">
                <h2 className="nb-titulo-seccion">Tu Boleto Digital</h2>
                <NbSeparador />
                <div className="nb-boleto-card">
                  <div className="nb-boleto-info">
                    <h3>Mesa Asignada</h3>
                    <div className="nb-mesa-numero">
                      {nbDatosInvitado.mesaAsignada || "Pendiente"}
                    </div>
                    <p className="nb-boleto-invitado">{nbNombreInvitado}</p>
                    <p>Pases: {nbDatosInvitado.totalInvitados || 1}</p>
                  </div>
                  <div className="nb-qr-contenedor">
                    <QRCodeCanvas value={window.location.href} size={150} />
                  </div>
                  <small className="nb-qr-nota">
                    Presenta este código al ingresar al evento.
                  </small>
                </div>
              </AnimacionScroll>
            </section>
          )}

          <AnimacionScroll className="nb-despedida show-p-x">
            <NbSeparador />
            <h1 className="nb-texto-oracion">
              Con mucha ilusión y cariño, los esperamos para compartir este momento tan especial.
            </h1>
            <NbSeparador />
          </AnimacionScroll>
        </div>
      </div>
    </div>
  );
}

export default NuvoleBlu;
