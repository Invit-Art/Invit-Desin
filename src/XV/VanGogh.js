import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getDoc, doc, collection, query, where, getDocs } from "firebase/firestore"; // ✅ Import corregido
import { db } from "../Database/firebaseConfig";
import "../XV/VanGogh.css";
import imagenes from "../assets/imagenes";
import Galeria from "../Component/Galeria";
import Itinerario from "../Component/Itinerario";
import Countdown from "../Component/Countdown";
import AnimacionScroll from "../Component/AnimacionScroll";
import FotoSection from "../FotoSection";
import Confirmacion from "../Component/Confirmacion";
import AudioController from "../Component/AudioController";
import FechaDelux from "../Component/FechaDelux";
import GoodWhises from "../Component/GoodWhises";
import CanvaPhotoEditor from "../Component/CanvaPhotoEditor";
import imagenesXV from "../assets/imagenesXV";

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

  // Si contiene 'T', es un datetime-local (YYYY-MM-DDTHH:mm)
  if (dateStr.includes("T")) {
    const [datePart, timePart] = dateStr.split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    const [h, min] = timePart.split(":").map(Number);

    const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const h12 = h % 12 || 12;
    const ampm = h >= 12 ? "PM" : "AM";

    return `${d} de ${meses[m - 1]} de ${y} a las ${h12}:${min.toString().padStart(2, '0')} ${ampm}`;
  }

  // Si no contiene 'T', tratamos de ver si es YYYY-MM-DD (nuevo formato date)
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



const Separador = () => (
  <div className="icono-inv" data-icono="ornamento2"
    style={{
      marginTop: "3%",
      marginBottom: "-5%",
      width: "100%",
      maskImage: `url(${imagenes.ornamentos})`,
      WebkitMaskImage: `url(${imagenes.ornamentos})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

const Separador3 = () => (
  <div className="icono-inv" data-icono="ornamento3"
    style={{
      marginTop: "5%",
      marginBottom: "5%",
      width: "85%",
      margin: "5% auto", // Added auto margin for centering
      maskImage: `url(${imagenes.ornamento3})`,
      WebkitMaskImage: `url(${imagenes.ornamento3})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

const SepTitle = () => (
  <div className="icono-title" data-icono="Separador2"
    style={{
      marginTop: "2%",
      marginBottom: "-5%",
      width: "100%",
      maskImage: `url(${imagenes.Separador2})`,
      WebkitMaskImage: `url(${imagenes.Separador2})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

const ImageSep = () => (
  <div className="vangogh-theme">
    <div className="imagensepa">
      <img className="decoracion imagen-v" src={imagenes.img11} alt="Decoración" />
    </div>
  </div>
)

const cuenta = "651651618681"; // Número de cuenta
const copiarCuenta = () => {
  navigator.clipboard.writeText(cuenta)
    .then(() => alert("Número de cuenta copiado 📋"))
    .catch((err) => console.error("Error al copiar: ", err));
};

const ClabeInter = " xxxxxxxxxxxxxxxxxx"; // Número de cuenta
const copiarClabeInter = () => {
  navigator.clipboard.writeText(ClabeInter)
    .then(() => alert("Número de CLABE Interbancaria copiada 📋"))
    .catch((err) => console.error("Error al copiar: ", err));
};

// Componente Ubicacion
const Ubicacion = ({ titulo, direccion, hora, imagen, link }) => {
  const srcImagenInicial = Array.isArray(imagen) && imagen.length > 0
    ? (imagen[0]?.url || imagen[0])
    : imagen;

  const [imgSrc, setImgSrc] = React.useState(srcImagenInicial);
  const [imgVisible, setImgVisible] = React.useState(true);
  const [finalTitulo, setFinalTitulo] = React.useState(titulo);
  const [finalDireccion, setFinalDireccion] = React.useState(direccion);
  const hasFetchedRef = React.useRef(false);

  const fetchFromApi = React.useCallback(async () => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    try {
      const CF_BASE = 'https://us-central1-invitdesingart-invitations.cloudfunctions.net';
      const response = await fetch(`${CF_BASE}/api/search?q=${encodeURIComponent(titulo || '')}&url=${encodeURIComponent(link || '')}`);
      if (response.ok) {
        const result = await response.json();
        if (result.photoUrl) {
          const absolutePhotoUrl = result.photoUrl.startsWith('/')
            ? `${CF_BASE}${result.photoUrl}`
            : result.photoUrl;
          setImgSrc(absolutePhotoUrl);
          setImgVisible(true);
        } else {
          setImgVisible(false);
        }
        if (result.name) setFinalTitulo(result.name);
        if (result.address) setFinalDireccion(result.address);
      } else {
        setImgVisible(false);
      }
    } catch (err) {
      console.error("Error fetching map photo:", err);
      setImgVisible(false);
    }
  }, [titulo, link]);

  React.useEffect(() => {
    hasFetchedRef.current = false;
    const hasValidImage = srcImagenInicial && typeof srcImagenInicial === 'string'
      && srcImagenInicial.startsWith('http')
      && !srcImagenInicial.includes('maps.googleapis.com');

    if (hasValidImage) {
      setImgSrc(srcImagenInicial);
      setImgVisible(true);
    } else if (titulo || link) {
      fetchFromApi();
    } else {
      setImgVisible(false);
    }
  }, [titulo, link, srcImagenInicial, fetchFromApi]);

  return (
    <div className="vangogh-theme">
      <a className="ubicacion" href={link || "#"} target="_blank" rel="noopener noreferrer">
        <div>
          {imgVisible && imgSrc && (
            <img
              className="foto aparecer"
              src={imgSrc}
              alt={`Ubicación: ${finalTitulo}`}
              onError={() => {
                // La imagen inicial falló → intentar con el API
                setImgVisible(false);
                fetchFromApi();
              }}
            />
          )}
          <p className="lugar">{finalTitulo || "Ubicación"}</p>
          <span className="direccion">{finalDireccion}</span>
          <span className="hora aparecer">{hora}</span>
          <div className="boton aparecer">Ir al Mapa</div>
        </div>
      </a>
    </div>
  );
};

const ConfirmacionMemo = React.memo(Confirmacion);

function VanGogh({ totalInvitadosInvitacion, previewData, idCliente }) {
  const [sobreAbierto, setSobreAbierto] = useState(false);
  const [mostrarSobre, setMostrarSobre] = useState(true);
  const [mostrarBoton, setMostrarBoton] = useState(true);


  const [nombreInvitacion, setNombreInvitacion] = useState("Querido invitado");
  const [nombreQuinceanera, setNombreQuinceanera] = useState("Briseyda");
  const [frases, setFrases] = useState({ mostrar: false, frase1: "", frase2: "", frase3: "" });
  const [regalos, setRegalos] = useState({ mostrar: false, tipo: "", datos: {} });
  const [mostrarGoodWishes, setMostrarGoodWishes] = useState(false);
  const [confirmacion, setConfirmacion] = useState({
    habilitada: true,
    fechaLimite: "10 de Diciembre",
    telefono: "+5569600772"
  });
  const [fechaEvento, setFechaEvento] = useState({
    diaSemana: "SÁBADO",
    diaNumero: "20",
    mesNombre: "DICIEMBRE",
    anio: 2025,
    horaCountdown: "12:00pm",
    horaFechaDelux: "2:30 PM",
    ceremoniaMismoLugar: false
  });
  const [familia, setFamilia] = useState({
    padresNovia: "",
    padresNovio: "",
    mostrarPadrinos: false,
    nombresMadrina: "",
    nombresPadrino: ""
  });

  const [notas, setNotas] = useState({
    ceremonia: "",
    recepcion: "",
    regalos: ""
  });

  const [anuncios, setAnuncios] = useState({
    mostrar: false,
    anuncio1: "",
    anuncio2: "",
    ubicacion: "importante"
  });

  const [codigoVestimenta, setCodigoVestimenta] = useState({
    mostrar: false,
    tipo: "",
    detalle: ""
  });

  const [mostrarItinerario, setMostrarItinerario] = useState(false);
  const [itinerarioData, setItinerarioData] = useState([]);
  const [imagenesDinamicas, setImagenesDinamicas] = useState({
    portada: null,
    album: [],
    separadores: []
  });
  const [musicaC, setMusicaC] = useState("/Songs/TaylorSwift_Enchanted.mp3");

  // Estado para ajustes de Canva de la portada (usado solo en modo Live/Firebase)
  const [ajustePortadaLive, setAjustePortadaLive] = useState({ x: 0, y: 0, zoom: 1 });

  // Derivar el ajuste de portada (prioridad a previewData)
  const currentAjustePortada = useMemo(() => {
    if (previewData) {
      if (Array.isArray(previewData.portada) && previewData.portada.length > 0 && previewData.portada[0].ajuste) {
        return previewData.portada[0].ajuste;
      }
      return previewData.ajustePortada || { x: 0, y: 0, zoom: 1 };
    }
    return ajustePortadaLive;
  }, [previewData, ajustePortadaLive]);

  // LOG de monitoreo para cambios en notas (API de Ubicación)
  useEffect(() => {
    if (notas.fotoCeremonia || notas.fotoEvento) {
      console.log("📸 [VanGogh] Fotos de ubicación actualizadas:", {
        ceremonia: notas.fotoCeremonia,
        evento: notas.fotoEvento
      });
    }
  }, [notas.fotoCeremonia, notas.fotoEvento]);

  const { slug, token, cliente: paramsCliente } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const idInvitacion = searchParams.get("id")?.trim().toLowerCase() || "";

  const cliente = idCliente || paramsCliente || slug; // Soporte para ambos nombres de parámetro

  const nombreNormalizado = nombreInvitacion.trim().toLowerCase();
  const esNombreGenerico = [
    "estas invitado",
    "invitado no registrado",
    "invitado desconocido",
    "querido invitado"
  ].includes(nombreNormalizado);



  useEffect(() => {
    // MODO PREVIEW: Si recibimos datos desde el Formulario, usarlos directamente
    if (previewData) {
      console.log("🎨 [VanGogh] Modo Preview Activo", previewData);

      // LOGS para depuración de fotos
      console.log("📍 Foto Ceremonia:", previewData.fotoCeremonia, previewData.fotoCeremoniaRaw);
      console.log("📍 Foto Evento:", previewData.fotoEvento, previewData.fotoEventoRaw);
      console.log("🎞️ Separadores (Raw):", previewData.separadores);

      setNombreQuinceanera(previewData.nombreQuinceanera || "Nombre");

      if (previewData.fechaEvento) {
        const date = new Date(previewData.fechaEvento);
        if (!isNaN(date.getTime())) {
          const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
          const dias = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
          const horas = date.getHours();
          const minutos = date.getMinutes().toString().padStart(2, '0');
          const ampm = horas >= 12 ? 'pm' : 'am';
          const horas12 = (horas % 12) || 12;

          setFechaEvento({
            diaSemana: dias[date.getDay()] || "SÁBADO",
            diaNumero: date.getDate() ? date.getDate().toString() : "20",
            mesNombre: date.getMonth() !== undefined ? meses[date.getMonth()].toUpperCase() : "DICIEMBRE",
            mesNombreMin: date.getMonth() !== undefined ? meses[date.getMonth()] : "diciembre",
            anio: date.getFullYear() || 2025,
            horaCountdown: isNaN(horas) ? "12:00pm" : `${horas12}:${minutos}${ampm}`,
            horaFechaDelux: isNaN(horas) ? "2:30 PM" : `${horas12}:${minutos} ${ampm.toUpperCase()}`,
            ceremoniaMismoLugar: previewData.ceremoniaMismoLugar === true || previewData.ceremoniaMismoLugar === "true"
          });
        }
      } else {
        setFechaEvento(prev => ({ ...prev, ceremoniaMismoLugar: previewData.ceremoniaMismoLugar === true || previewData.ceremoniaMismoLugar === "true" }));
      }

      setFamilia({
        padresNovia: previewData.padresNovia || "",
        padresNovio: previewData.padresNovio || "",
        mostrarPadrinos: previewData.mostrarPadrinos,
        nombresMadrina: previewData.nombresMadrina || "",
        nombresPadrino: previewData.nombresPadrino || ""
      });

      setFrases({
        mostrar: previewData.incluirFrases === true || previewData.incluirFrases === "true",
        frase1: previewData.frase1 || "",
        frase2: previewData.frase2 || "",
        frase3: previewData.frase3 || ""
      });

      setRegalos({
        mostrar: previewData.agregarMesaRegalos || false,
        tipo: previewData.tipoMesaRegalo || "",
        datos: {
          banco: previewData.bancoTransferencia,
          cuenta: previewData.cuentaTransferencia,
          titular: previewData.titularTransferencia,
          url: previewData.urlWishlist,
          otro: previewData.otroRegalo
        }
      });

      setMostrarGoodWishes(previewData.incluirGoodWishes || false);

      if (Array.isArray(previewData.portada) && previewData.portada.length > 0 && previewData.portada[0].ajuste) {
        setAjustePortadaLive(previewData.portada[0].ajuste);
      } else if (previewData.ajustePortada) {
        setAjustePortadaLive(previewData.ajustePortada);
      }

      const newImagenes = {
        portada: (previewData.portada && previewData.portada.length > 0) ? (previewData.portada[0].preview || previewData.portada[0].url) : null,
        album: previewData.albumGrid ? (previewData.albumGrid) : (previewData.album || []).filter(img => img !== null),
        separadores: (previewData.separadores || []).map(img => img.preview || img.url || img)
      };
      setImagenesDinamicas(newImagenes);

      let horaCeremoniaF = "";
      const sourceTime = previewData.ceremoniaMismoLugar ? previewData.horaCeremoniaMismoLugar : previewData.fechaCeremonia;
      if (sourceTime) {
        horaCeremoniaF = helperFormatTime(sourceTime);
      }

      // Priorizar datos de la API si vienen en previewData (mapsUrl, photoUrl)
      setNotas(prev => ({
        ...prev,
        ceremonia: previewData.ceremoniaNota || "",
        recepcion: previewData.lugarEventoNota || "",
        regalos: previewData.regalosNota || "",
        lugarEvento: previewData.lugarEvento,
        direccionEvento: previewData.direccionEvento,
        fotoEvento: (previewData.fotoEventoRaw && previewData.fotoEventoRaw.length > 0)
          ? previewData.fotoEventoRaw[0].preview
          : (previewData.fotoEvento || prev.fotoEvento || ""),
        mapsUrlEvento: previewData.mapsUrlEvento || previewData.urlEvento || "",
        lugarCeremonia: previewData.lugarCeremonia,
        direccionCeremonia: previewData.direccionCeremonia,
        fotoCeremonia: (previewData.fotoCeremoniaRaw && previewData.fotoCeremoniaRaw.length > 0)
          ? previewData.fotoCeremoniaRaw[0].preview
          : (previewData.fotoCeremonia || prev.fotoCeremonia || ""),
        mapsUrlCeremonia: previewData.mapsUrlCeremonia || previewData.urlCeremonia || "",
        horaCeremonia: horaCeremoniaF
      }));

      setAnuncios({
        mostrar: previewData.agregarAnuncio,
        anuncio1: previewData.anuncio || "",
        anuncio2: previewData.anuncio2 || "",
        ubicacion: previewData.anuncioUbicacion || "importante"
      });

      setCodigoVestimenta({
        mostrar: previewData.agregarCodigoVestimenta,
        tipo: previewData.codigoVestimenta || "",
        detalle: previewData.codigoVestimentaDetalle || ""
      });

      setMostrarItinerario(previewData.mostrarItinerario);
      setItinerarioData(previewData.itinerario || []);

      setConfirmacion({
        habilitada: previewData.confirmacionWhatsApp === true || previewData.confirmacionWhatsApp === "true",
        fechaLimite: helperFormatDate(previewData.diaConfirmacion) || "10 de Diciembre",
        telefono: previewData.telefonoConfirmacion || "+5569600772"
      });

      return;
    }

    if (idInvitacion && /^[a-zA-Z0-9_-]{3,}$/.test(idInvitacion)) {
      const obtenerNombre = async () => {
        try {
          const categorias = ["XV Años", "Eventos Empresariales", "Bodas"];
          let categoriaEvento = null;

          for (const categoria of categorias) {
            const ref = doc(db, "Clientes", "Categorias", categoria, cliente);
            const snap = await getDoc(ref);
            if (snap.exists()) {
              categoriaEvento = categoria;
              break;
            }
          }

          if (categoriaEvento) {
            const invitacionRef = doc(db, categoriaEvento, cliente, "invitaciones", idInvitacion);
            const invitacionSnap = await getDoc(invitacionRef);
            if (invitacionSnap.exists()) {
              setNombreInvitacion(invitacionSnap.data()?.nombre || "Invitado especial");
            }
          }
        } catch (error) {
          console.error("❌ Error al recuperar el nombre del invitado:", error);
        }
      };
      obtenerNombre();
    }

    const obtenerDatosEvento = async () => {
      try {
        let idFormulario = null;
        if (slug && token) {
          const q = query(collection(db, "ConfigAccesos"), where("slug", "==", slug), where("token", "==", token));
          const querySnap = await getDocs(q);
          if (!querySnap.empty) {
            idFormulario = querySnap.docs[0].data().idFormulario;
          }
        }

        if (!idFormulario && cliente) {
          const q = query(collection(db, "Form_XV"), where("IDcliente", "==", cliente));
          const querySnap = await getDocs(q);
          if (!querySnap.empty) {
            const data = querySnap.docs[0].data();
            console.log("✅ Datos del evento cargados (Opción B):", data);

            setNombreQuinceanera(data.nombreQuinceanera || "Barreto");

            if (data.fechaEvento) {
              const date = new Date(data.fechaEvento);
              if (!isNaN(date.getTime())) {
                const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
                const dias = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
                const horas = date.getHours();
                const minutos = date.getMinutes().toString().padStart(2, '0');
                const ampm = horas >= 12 ? 'pm' : 'am';
                const horas12 = (horas % 12) || 12;

                setFechaEvento({
                  diaSemana: dias[date.getDay()],
                  diaNumero: date.getDate().toString(),
                  mesNombre: meses[date.getMonth()].toUpperCase(),
                  mesNombreMin: meses[date.getMonth()],
                  anio: date.getFullYear(),
                  horaCountdown: `${horas12}:${minutos}${ampm}`,
                  horaFechaDelux: `${horas12}:${minutos} ${ampm.toUpperCase()}`,
                  ceremoniaMismoLugar: data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true"
                });
              }
            }

            const tieneMadrina = data.nombresMadrina && data.nombresMadrina.trim().length > 0;
            const tienePadrino = data.nombresPadrino && data.nombresPadrino.trim().length > 0;
            const mostrarPadrinosCalc = (data.mostrarPadrinos === true || data.mostrarPadrinos === "true") || (tieneMadrina || tienePadrino);

            setFamilia({
              padresNovia: data.padresNovia || "",
              padresNovio: data.padresNovio || "",
              mostrarPadrinos: mostrarPadrinosCalc,
              nombresMadrina: data.nombresMadrina || "",
              nombresPadrino: data.nombresPadrino || ""
            });

            setFrases({
              mostrar: data.incluirFrases === true || data.incluirFrases === "true",
              frase1: data.frase1 || "",
              frase2: data.frase2 || "",
              frase3: data.frase3 || ""
            });

            setRegalos({
              mostrar: data.agregarMesaRegalos === true || data.agregarMesaRegalos === "true",
              tipo: data.tipoMesaRegalo || "",
              datos: {
                banco: data.bancoTransferencia,
                cuenta: data.cuentaTransferencia,
                titular: data.titularTransferencia,
                url: data.urlWishlist,
                otro: data.otroRegalo
              }
            });

            setMostrarGoodWishes(data.incluirGoodWishes === true || data.incluirGoodWishes === "true");

            let horaCeremoniaF = "";
            const sourceTime = (data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true") ? data.horaCeremoniaMismoLugar : data.fechaCeremonia;
            if (sourceTime) {
              horaCeremoniaF = helperFormatTime(sourceTime);
            }

            setNotas({
              ceremonia: data.ceremoniaNota || "",
              recepcion: data.lugarEventoNota || "",
              regalos: data.regalosNota || "",
              lugarEvento: data.lugarEvento,
              direccionEvento: data.direccionEvento,
              fotoEvento: data.fotoEvento,
              mapsUrlEvento: data.mapsUrlEvento,
              lugarCeremonia: data.lugarCeremonia,
              direccionCeremonia: data.direccionCeremonia,
              fotoCeremonia: data.fotoCeremonia,
              mapsUrlCeremonia: data.mapsUrlCeremonia,
              horaCeremonia: horaCeremoniaF
            });

            setAnuncios({
              mostrar: data.agregarAnuncio === true || data.agregarAnuncio === "true",
              anuncio1: data.anuncio || "",
              anuncio2: data.anuncio2 || "",
              ubicacion: data.anuncioUbicacion || "importante"
            });

            setCodigoVestimenta({
              mostrar: data.agregarCodigoVestimenta === true || data.agregarCodigoVestimenta === "true",
              tipo: data.codigoVestimenta || "",
              detalle: data.codigoVestimentaDetalle || ""
            });

            setMostrarItinerario(data.mostrarItinerario === true || data.mostrarItinerario === "true");
            setItinerarioData(data.itinerario || []);

            setConfirmacion({
              habilitada: data.confirmacionWhatsApp === true || data.confirmacionWhatsApp === "true",
              fechaLimite: helperFormatDate(data.diaConfirmacion) || "10 de Diciembre",
              telefono: data.telefonoConfirmacion || "+5569600772"
            });

            if (data.portada && data.portada.length > 0 && data.portada[0].ajuste) {
              setAjustePortadaLive(data.portada[0].ajuste);
            }

            setImagenesDinamicas({
              portada: (data.portada && data.portada.length > 0) ? (data.portada[0].url || data.portada[0]) : null,
              album: data.album || [],
              separadores: (data.separadores || []).map(img => img.url || img)
            });

            if (data.urlCancionFondo) {
              setMusicaC(data.urlCancionFondo);
            }

            return;
          }
        }

        if (idFormulario) {
          const formRef = doc(db, "Form_XV", idFormulario);
          const formSnap = await getDoc(formRef);
          if (formSnap.exists()) {
            const data = formSnap.data();
            setNombreQuinceanera(data.nombreQuinceanera || "Angeles Barreto");

            if (data.fechaEvento) {
              const date = new Date(data.fechaEvento);
              if (!isNaN(date.getTime())) {
                const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
                const dias = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
                const horas = date.getHours();
                const minutos = date.getMinutes().toString().padStart(2, '0');
                const ampm = horas >= 12 ? 'pm' : 'am';
                const horas12 = (horas % 12) || 12;

                setFechaEvento({
                  diaSemana: dias[date.getDay()],
                  diaNumero: date.getDate().toString(),
                  mesNombre: meses[date.getMonth()].toUpperCase(),
                  mesNombreMin: meses[date.getMonth()],
                  anio: date.getFullYear(),
                  horaCountdown: `${horas12}:${minutos}${ampm}`,
                  horaFechaDelux: `${horas12}:${minutos} ${ampm.toUpperCase()}`,
                  ceremoniaMismoLugar: data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true"
                });
              }
            }

            const tieneMadrina = data.nombresMadrina && data.nombresMadrina.trim().length > 0;
            const tienePadrino = data.nombresPadrino && data.nombresPadrino.trim().length > 0;
            const mostrarPadrinosCalc = (data.mostrarPadrinos === true || data.mostrarPadrinos === "true") || (tieneMadrina || tienePadrino);

            setFamilia({
              padresNovia: data.padresNovia || "",
              padresNovio: data.padresNovio || "",
              mostrarPadrinos: mostrarPadrinosCalc,
              nombresMadrina: data.nombresMadrina || "",
              nombresPadrino: data.nombresPadrino || ""
            });

            setFrases({
              mostrar: data.incluirFrases === true || data.incluirFrases === "true",
              frase1: data.frase1 || "",
              frase2: data.frase2 || "",
              frase3: data.frase3 || ""
            });

            setRegalos({
              mostrar: data.agregarMesaRegalos === true || data.agregarMesaRegalos === "true",
              tipo: data.tipoMesaRegalo || "",
              datos: {
                banco: data.bancoTransferencia,
                cuenta: data.cuentaTransferencia,
                titular: data.titularTransferencia,
                url: data.urlWishlist,
                otro: data.otroRegalo
              }
            });

            setMostrarGoodWishes(data.incluirGoodWishes === true || data.incluirGoodWishes === "true");

            let horaCeremoniaF = "";
            const sourceTime = (data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true") ? data.horaCeremoniaMismoLugar : data.fechaCeremonia;
            if (sourceTime) {
              const dateC = new Date(sourceTime);
              if (!isNaN(dateC.getTime())) {
                const options = { hour: 'numeric', minute: 'numeric', hour12: true };
                horaCeremoniaF = dateC.toLocaleTimeString('es-MX', options);
              } else {
                horaCeremoniaF = helperFormatTime(sourceTime);
              }
            }

            setNotas({
              ceremonia: data.ceremoniaNota || "",
              recepcion: data.lugarEventoNota || "",
              regalos: data.regalosNota || "",
              lugarEvento: data.lugarEvento,
              direccionEvento: data.direccionEvento,
              fotoEvento: data.fotoEvento,
              mapsUrlEvento: data.mapsUrlEvento,
              lugarCeremonia: data.lugarCeremonia,
              direccionCeremonia: data.direccionCeremonia,
              fotoCeremonia: data.fotoCeremonia,
              mapsUrlCeremonia: data.mapsUrlCeremonia,
              horaCeremonia: horaCeremoniaF
            });

            setAnuncios({
              mostrar: data.agregarAnuncio === true || data.agregarAnuncio === "true",
              anuncio1: data.anuncio || "",
              anuncio2: data.anuncio2 || "",
              ubicacion: data.anuncioUbicacion || "importante"
            });

            setCodigoVestimenta({
              mostrar: data.agregarCodigoVestimenta === true || data.agregarCodigoVestimenta === "true",
              tipo: data.codigoVestimenta || "",
              detalle: data.codigoVestimentaDetalle || ""
            });

            setMostrarItinerario(data.mostrarItinerario === true || data.mostrarItinerario === "true");
            setItinerarioData(data.itinerario || []);

            setConfirmacion({
              habilitada: data.confirmacionWhatsApp === true || data.confirmacionWhatsApp === "true",
              fechaLimite: helperFormatDate(data.diaConfirmacion) || "10 de Diciembre",
              telefono: data.telefonoConfirmacion || "+5569600772"
            });

            if (data.portada && data.portada.length > 0 && data.portada[0].ajuste) {
              setAjustePortadaLive(data.portada[0].ajuste);
            } else if (data.portada && data.portada.length > 0) {
              setAjustePortadaLive({ x: 0, y: 0, zoom: 1 });
            }

            setImagenesDinamicas({
              portada: (data.portada && data.portada.length > 0) ? (data.portada[0].url || data.portada[0]) : null,
              album: data.album || [],
              separadores: (data.separadores || []).map(img => img.url || img)
            });

            if (data.urlCancionFondo) {
              setMusicaC(data.urlCancionFondo);
            }
          }
        }
      } catch (error) {
        console.error("❌ Error al recuperar datos del evento:", error);
      }
    };

    obtenerDatosEvento();
  }, [idInvitacion, cliente, slug, token, previewData]);


  return (
    <div className="vangogh-theme">
      <div className="invitacion3">
        <AudioController key={musicaC} audioFile={musicaC} />
        {mostrarSobre && (
          <div className={`sobre ${sobreAbierto ? "abierto" : ""}`} translate="no">
            <div className="up" id="sobre_hoja1"></div>
            <button className={`blason ${!mostrarBoton ? "oculto" : ""}`}
              onClick={() => {
                const audioEl = document.getElementById("music");
                if (audioEl) audioEl.play().catch(e => console.log(e));
                window.dispatchEvent(new Event("reproducir-audio"));
                setTimeout(() => setMostrarBoton(false), 500); // ⏱️ Aplica clase 'oculto' tras 1s
                setSobreAbierto(true);
                setTimeout(() => setMostrarSobre(false), 3400);
              }}
            >
              <h5 className="click">¡Toca el sello para abrir!</h5>
              <img className="sello" src={imagenes.lunaButton3} alt="Sello de cera" />

            </button>

            <div className="down" id="sobre_hoja2"></div>
          </div>
        )}

        {/* Contenido cargado desde el inicio pero oculto hasta abrir el sobre */}
        <div
          className="contenido invitacion3-tema" translate="no"
          style={{
            opacity: sobreAbierto ? 1 : 0,
            pointerEvents: sobreAbierto ? "auto" : "none",
            transition: "opacity 0.5s ease"

          }}
        >
          {<div className="contenido fondoEleganteXV" style={{ backgroundImage: `url(${imagenesXV.FondoVnGh4})` }} translate="no">
            {/* MARK: Decoraciones */}
            <div className="extremos">
              <div className="top">
                <img className="top-img" src={imagenesXV.Encabezado2} alt="Decoración superior" />
              </div>
              <div className="bottom">
                <img className="bottom-img" src={imagenesXV.Footer2} alt="Decoración inferior" />
              </div>
            </div>

            {/* MARK: Nombre */}
            <div className="encabezado">
              <h1 className="Title">XV</h1>
              <h1 className="evento">Años</h1>
              <SepTitle />
              <h2 className="nombre-principal">{nombreQuinceanera}</h2>
            </div>

            {/* MARK: Foto */}
            <div className="foto aparecer">
              <div className="circle">
                <CanvaPhotoEditor
                  key={`portada-${imagenesDinamicas.portada}-${JSON.stringify(currentAjustePortada)}`}
                  src={imagenesDinamicas.portada || previewData?.fotoPerfil || imagenesXV.Foto2}
                  className="principal"
                  isCircle={true}
                  initialAjuste={currentAjustePortada}
                  onSave={(nuevoAjuste) => setAjustePortadaLive(nuevoAjuste)}
                  alt="Foto de la festejada"
                  readOnly={true} // Disable editing in invitation
                />
                <img className="aro-foto" src={imagenesXV.aro44} alt="Aro decorativo" />
              </div>
            </div>

            <div className="Date">
              <FechaDelux
                mes={fechaEvento.diaSemana || "SÁBADO"}
                numero={fechaEvento.diaNumero || "31"}
                extra={fechaEvento.mesNombre || "ENERO"}
                dia={fechaEvento.horaFechaDelux || "12:30HRS"}
                colorMes="#fff"
                colorNumero="#fff"
                colorExtra="#fff"
                colorDia="#fff"
                colorLineas="#fff"
                fondo="transparent"
              />
            </div>

            <h1 className="reloj">¡Solo Falta!</h1>
            {fechaEvento.diaNumero && fechaEvento.mesNombreMin && fechaEvento.anio && fechaEvento.horaCountdown && (
              <Countdown
                day={parseInt(fechaEvento.diaNumero)}
                month={fechaEvento.mesNombreMin}
                year={fechaEvento.anio}
                time={fechaEvento.horaCountdown}
              />
            )}

            {/* MARK: Frases (Opcionales del Formulario) */}
            <AnimacionScroll className="frase show-p-y">
              <Separador3 />
              <h1 className="invit">Estas invitado a mis<br />XV años</h1>
              {(frases.mostrar && frases.frase1) ? (
                <p style={{ fontStyle: 'italic' }}>"{frases.frase1}"</p>
              ) : (
                <p style={{
                  fontFamily: 'var(--subtitulos-fuente)',
                  fontSize: '4.5vw',
                  color: '#fff',
                  width: '85%',
                  margin: 'auto',
                  marginBottom: (frases.mostrar && frases.frase1) ? '0%' : '20%',
                  lineHeight: '1.4',
                  fontStyle: 'italic'
                }}>
                  "Con gran alegria y respeto, tengo el honor de invitarte a la celebración de mis XV años. Este día representa un momento único en mi vida y será un privilegio compartirlo contigo y con quienes me acompañan en esta ocasión tan significativa"
                </p>
              )}
            </AnimacionScroll>

            {/* MARK: Ubicaciones */}
            {(fechaEvento.ceremoniaMismoLugar || notas.lugarCeremonia) && (
              <AnimacionScroll className="iglesia show-p-x">
                <h2 className="ith2">Ceremonia Religiosa</h2>
                <Separador3 />
                {fechaEvento.ceremoniaMismoLugar ? (
                  <div className="extra" style={{ textAlign: 'center', marginTop: '20px' }}>
                    <h1 className="ImportantINF" style={{ color: '#fff' }}>Información Importante</h1>
                    <h1 className="informacion" style={{ padding: '10px 20px', color: '#fff', fontStyle: 'italic' }}>
                      Les invitamos a acompañarnos en la misa, que tendrá lugar en el salón de fiestas como parte de nuestra celebración.
                    </h1>
                    <h1 className="informacion" style={{ fontWeight: 'bold', marginTop: '5px', color: '#fff' }}>
                      Hora: {notas.horaCeremonia || "13:00 HRS"}
                    </h1>
                  </div>
                ) : (
                  <>
                    <Ubicacion
                      titulo={notas.lugarCeremonia}
                      direccion={notas.direccionCeremonia || ""}
                      hora={notas.horaCeremonia || ""}
                      imagen={notas.fotoCeremonia || previewData?.fotoCeremonia || imagenesXV.IglesiaXV}
                      link={notas.mapsUrlCeremonia || "#"}
                    />
                    {notas.ceremonia && (
                      <div className="extra" style={{ marginTop: '20px' }}>
                        <h1 className="informacion" style={{ color: '#fff' }}>{notas.ceremonia}</h1>
                      </div>
                    )}
                  </>
                )}
              </AnimacionScroll>
            )}

            <h2 className="ith2 Reception">Recepción </h2>
            <Separador3 />
            <AnimacionScroll className="recepcion show-n-x">
              {notas.lugarEvento ? (
                <Ubicacion
                  titulo={notas.lugarEvento}
                  direccion={notas.direccionEvento || ""}
                  hora={fechaEvento.horaFechaDelux || "14:30 PM"}
                  imagen={notas.fotoEvento || previewData?.fotoEvento || imagenesXV.evento2}
                  link={notas.mapsUrlEvento || "#"}
                />
              ) : (
                <Ubicacion
                  titulo="Jardín las Palmeras"
                  direccion="Capilla de San José El Alto, Manzana 040, 54650 Cañada de Cisneros, Méx."
                  hora="14:30 PM"
                  imagen={imagenesXV.evento2}
                  link="https://maps.app.goo.gl/Bj2MbnBCExX8GRnF8?g_st=ipc"
                />
              )}
              {notas.recepcion && (
                <div className="extra" style={{ marginTop: '20px' }}>
                  <h1 className="informacion" style={{ color: '#fff' }}>{notas.recepcion}</h1>
                </div>
              )}
            </AnimacionScroll>

            {/* MARK: SPI 1 */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[0] || imagenesXV.Foto8} alt="Decoración" />
            </div>

            {/* MARK: Familia*/}
            <div className="familia">
              <AnimacionScroll className="Padres show-p-y">
                <h1 className="frase2">Con la bendicion de Dios<br />&<br />en compañia de:</h1>

                <AnimacionScroll className="show-n-x">
                  <h1 className="nombre">Mis Padres</h1>
                </AnimacionScroll>

                <Separador3 />

                <AnimacionScroll className="show-p-x">
                  <p className="parent texto">
                    {familia.padresNovia}
                    {familia.padresNovia && familia.padresNovio && <><br />&<br /></>}
                    {familia.padresNovio}
                  </p>
                </AnimacionScroll>

              </AnimacionScroll>

              {familia.mostrarPadrinos && (
                <AnimacionScroll className="Padrinos show-p-y">
                  <AnimacionScroll className="show-n-x">
                    <h1 className="nombre">Mis Padrinos</h1>
                  </AnimacionScroll>

                  <Separador3 />

                  <AnimacionScroll className="show-p-x">
                    <p className="parent texto">
                      {familia.nombresMadrina}
                      {familia.nombresMadrina && familia.nombresPadrino && <><br />&<br /></>}
                      {familia.nombresPadrino}
                    </p>
                  </AnimacionScroll>

                </AnimacionScroll>
              )}
            </div>

            {/* MARK: SPI 2 */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[1] || imagenesXV.Foto6} alt="Decoración" />
            </div>

            <AnimacionScroll className="show-p-y">
              <h2 className="Album ith2">Álbum de Fotos</h2>
            </AnimacionScroll>
            <Separador3 />
            <Galeria previewImages={imagenesDinamicas.album} />
            <Separador3 />

            {/* MARK: SPI 3 */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[2] || imagenesXV.Foto5} alt="Decoración" />
            </div>

            {/* MARK: Itinerario */}
            {false && mostrarItinerario && (
              <>
                <AnimacionScroll className="show-p-y">
                  <h2 className="ith2">Programa del Evento</h2>
                </AnimacionScroll>
                <Separador3 />
                <Itinerario eventos={itinerarioData} />
                <Separador3 />
              </>
            )}

            {/* MARK: Regalos */}
            {regalos.mostrar && regalos.tipo !== 'none' && (
              <AnimacionScroll className="MesaRegalos show-n-y">
                <h2 className="ith2 textstyle">Mesa de Regalos</h2>
                <Separador3 />

                {/* OPCION 1: EFECTIVO (SOBRES) */}
                {regalos.tipo === 'efectivo' && (
                  <>
                    <p className="shadowtext" style={{ color: '#fff' }}>Gracias por ser parte de este momento único. Si deseas regalarme algo
                      pero no tienes algo en mente aquí te dejamos algunas opciones disponibles:
                    </p>
                    <div className="Opciones">
                      <AnimacionScroll className="Efectivo show-n-x">
                        <img src={imagenesXV.Efectivo} alt="Sobre de efectivo"></img>
                        <p className="shadowtext" style={{ color: '#fff' }}>Efectivo</p>
                      </AnimacionScroll>
                      <AnimacionScroll className="Regalo show-p-x">
                        <img src={imagenesXV.regalo} alt="Caja de regalo"></img>
                        <p className="shadowtext" style={{ color: '#fff' }}>Regalo</p>
                      </AnimacionScroll>
                    </div>
                    <AnimacionScroll className="show-p-x">
                      <p className="Nota shadowtext" style={{ color: '#fff' }}>Si deseas regalar efectivo, en el evento habrá una pequeña cajita con sobres
                        donde podrás dejar un gesto especial.
                      </p>
                    </AnimacionScroll>
                  </>
                )}

                {/* OPCION 2: TRANSFERENCIA */}
                {regalos.tipo === 'transferencia' && (
                  <div className="transferencia-section" style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <p className="shadowtext" style={{ color: '#fff' }}>Tu presencia es nuestro mejor regalo<br />
                      Si deseas obsequiarnos algo y no sabes qué elegir, también puedes hacerlo a través de una transferencia.</p>
                    <div style={{ marginTop: '15px' }}>
                      <AnimacionScroll className="Efectivo show-p-y">
                        <img src={imagenes.tarjetas} alt="Transferencia" style={{ width: '80px' }}></img>
                        <p className="shadowtext" style={{ color: '#fff' }}>Transferencia</p>
                      </AnimacionScroll>
                    </div>
                    <div className="cash-card" style={{ padding: '20px', background: 'rgba(255, 255, 255, 0.9)', borderRadius: '15px', display: 'inline-block', minWidth: '300px', border: '3px solid #c99335', textAlign: 'center' }}>
                      <div className="cash-details">
                        {regalos.datos.banco && <p className="shadowtext" style={{ fontSize: '1rem', margin: '10px 0', color: '#fff', fontWeight: 'bold' }}>{regalos.datos.banco}</p>}

                        {regalos.datos.cuenta && (
                          <div style={{ margin: '15px 0' }}>
                            <p className="shadowtext" style={{ fontSize: '0.9rem', color: '#fff' }}><span style={{ fontWeight: 'bold' }}>Cuenta/CLABE: </span><br />{regalos.datos.cuenta}</p>
                            <button
                              className="boton-copiar"
                              style={{ padding: '15px 20px', minWidth: '240px', fontSize: '0.9rem', marginTop: '10px', cursor: 'pointer', background: '#c99335', color: '#fff', border: 'none', borderRadius: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', fontWeight: 'bold', textAlign: 'center', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
                              onClick={() => {
                                navigator.clipboard.writeText(regalos.datos.cuenta);
                                alert("Número copiado 📋");
                              }}
                            >
                              Copiar Cuenta
                            </button>
                          </div>
                        )}

                        {regalos.datos.titular && (
                          <div style={{ margin: '15px 0' }}>
                            <p className="shadowtext" style={{ fontSize: '0.9rem', color: '#fff' }}><span style={{ fontWeight: 'bold' }}>Titular: </span><br />{regalos.datos.titular}</p>
                            <button
                              className="boton-copiar"
                              style={{ padding: '15px 20px', minWidth: '240px', fontSize: '0.9rem', marginTop: '10px', cursor: 'pointer', background: '#c99335', color: '#fff', border: 'none', borderRadius: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', fontWeight: 'bold', textAlign: 'center', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
                              onClick={() => {
                                navigator.clipboard.writeText(regalos.datos.titular);
                                alert("Nombre copiado 📋");
                              }}
                            >
                              Copiar Titular
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* OPCION 3: WISHLIST */}
                {regalos.tipo === 'wishlist' && (
                  <div className="wishlist-section" style={{ textAlign: 'center', padding: '10px 0 20px 0' }}>
                    <AnimacionScroll className="Regalo show-p-y">
                      <img src={imagenesXV.regalo} alt="Caja de regalo" style={{ width: '80px', marginBottom: '15px' }}></img>
                    </AnimacionScroll>
                    <p className="shadowtext" style={{ marginBottom: '20px', padding: '0 20px', color: '#fff' }}>
                      Si deseas regalarme algo de mi lista de deseos, puedes verla aquí:
                    </p>
                    {regalos.datos.url && (
                      <a
                        href={regalos.datos.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          padding: '15px 20px',
                          minWidth: '240px',
                          marginBottom: '2rem',
                          background: '#c99335',
                          color: '#fff',
                          textDecoration: 'none',
                          borderRadius: '30px',
                          fontSize: '0.9rem',
                          fontWeight: 'bold',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                          textAlign: 'center'
                        }}
                      >
                        Ver lista de deseos
                      </a>
                    )}
                  </div>
                )}

                {/* OPCION 4: OTRO */}
                {regalos.tipo === 'otro' && (
                  <div className="otro-regalo-section" style={{ textAlign: 'center', padding: '10px 20px 20px 20px' }}>
                    <AnimacionScroll className="Regalo show-p-y">
                      <img src={imagenesXV.regalo} alt="Caja de regalo" style={{ width: '80px', marginBottom: '15px' }}></img>
                    </AnimacionScroll>
                    <p className="shadowtext" style={{ fontStyle: 'italic', color: '#fff' }}>
                      {regalos.datos.otro}
                    </p>
                  </div>
                )}

                {notas.regalos && (
                  <div style={{ width: '100%', marginTop: '-50px', marginBottom: '40px' }}>
                    <p className="shadowtext" style={{ padding: '0 10px', textAlign: 'center', color: '#fff' }}>
                      <span style={{ fontWeight: 'bold' }}>Nota: </span>{notas.regalos}
                    </p>
                    <Separador3 />
                  </div>
                )}
              </AnimacionScroll>
            )}



            {/* MARK: SPI 4 (Entre Itinerario/Álbum y Vestimenta) */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[3] || imagenesXV.Foto7} alt="Decoración" />
            </div>


            {/* MARK: GoodWhises */}
            {mostrarGoodWishes && (
              <>
                <AnimacionScroll className="show-p-y">
                  <h1 className="ith1">GoodWhises</h1>
                </AnimacionScroll>
                <Separador3 />
                <GoodWhises
                  colorFondo="#fff"
                  colorTexto="#af8113ff"
                  colorBoton="#bb871fff"
                  colorBotonTexto="#ffffff"
                />
              </>
            )}


            {/* MARK: Codigo de Vestimenta */}
            {codigoVestimenta.mostrar && (
              <AnimacionScroll className="vestimenta show-p-y">
                <h2 className="ith2 textstyle" style={{ marginTop: '20%' }}>Código de Vestimenta</h2>
                <Separador3 />
                <div className="Opciones">
                  <div className="VestimentaItem" style={{ textAlign: 'center', width: '100%' }}>
                    <div className="vestimenta-icon-wrapper">
                      <img src={imagenes.vestimenta2} alt="Código de vestimenta" className="vestimenta-icon" />
                    </div>
                    <h1 className="vestimenta-tipo">{codigoVestimenta.tipo}</h1>
                    {(() => {
                      const descriptions = {
                        "Formal de gala": "Mujeres: vestido largo elegante, tacones. Hombres: traje oscuro con corbata o moño.",
                        "Gala": "Mujeres: vestido largo elegante, tacones. Hombres: traje oscuro con corbata o moño.",
                        "Traje": "Hombres: Traje completo con corbata. Mujeres: Vestido de noche o sastre.",
                        "Casual-formal": "Mujeres: vestido corto o midi, zapatos de tacón o sandalias elegantes. Hombres: pantalón de vestir con camisa y saco opcional.",
                        "Semi-formal": "Mujeres: vestido corto o midi, zapatos de tacón o sandalias elegantes. Hombres: pantalón de vestir con camisa y saco opcional.",
                        "Coctel": "Mujeres: vestido coctel (arriba de la rodilla), accesorios discretos. Hombres: pantalón de vestir, camisa y blazer ligero.",
                        "Casual-elegante": "Mujeres: jumpsuit o vestido sencillo con accesorios llamativos. Hombres: pantalón chino, camisa de botones, zapatos cerrados.",
                        "Temático": codigoVestimenta.detalle || "Atuendo acorde al tema elegido por la quinceañera."
                      };
                      const desc = descriptions[codigoVestimenta.tipo] || codigoVestimenta.detalle || "Por favor, asista con el atuendo adecuado para la ocasión.";
                      return <p className="vestimenta-desc" style={{ color: '#fff' }}>{desc}</p>;
                    })()}
                  </div>
                </div>
                <Separador3 />
              </AnimacionScroll>
            )}

            {/* MARK: Anuncios Generales */}
            {anuncios.mostrar && anuncios.ubicacion === 'importante' && (
              <>
                <Separador3 />
                <AnimacionScroll className="show-p-y">
                  <h2 className="ith2">Información Importante</h2>
                </AnimacionScroll>
                <Separador3 />
                <div className="extra">
                  {anuncios.anuncio1 && <h1 className="informacion" style={{ color: '#fff' }}>{anuncios.anuncio1}</h1>}
                  {anuncios.anuncio2 && (
                    <p className="hora2" style={{ marginTop: '10px', color: '#fff' }}>
                      <span style={{ fontWeight: 'bold' }}>Nota: </span> {anuncios.anuncio2}
                    </p>
                  )}
                </div>
                <div className="imagensepa">
                  <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[5] || imagenesXV.Foto9 || imagenes.img7} alt="Decoración" />
                </div>
              </>
            )}

            {/* MARK: SPI 5 (Entre Vestimenta y Regalos) */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[4] || imagenesXV.Foto4} alt="Decoración" />
            </div>


            {/* MARK: MSG final y Confirmacion */}
            <AnimacionScroll className={`MSGfinal show-p-y ${!confirmacion.habilitada ? 'MSGfinal-full' : ''}`}>

              {confirmacion.habilitada ? (
                <>
                  <h2 className="ith2">Confirme su Asistencia</h2>
                  <Separador3 />
                  <div className="extra">
                    <h1 className="informacion" >Favor de confirmar su asistencia antes del {confirmacion.fechaLimite}</h1>
                  </div>
                  <Confirmacion
                    invitacion={nombreInvitacion === "Querido invitado" ? null : { nombre: nombreInvitacion }}
                    buttonText11="Confirmar asistencia"
                    buttonLink11={`https://api.whatsapp.com/send?phone=${confirmacion.telefono.replace(/\s+/g, '')}&text=Hola! Con gusto confirmo mi asistencia a los XV años de ${nombreQuinceanera}. Nombre: ${nombreInvitacion}`}
                    buttonText22="No podré asistir"
                    buttonLink22={`https://api.whatsapp.com/send?phone=${confirmacion.telefono.replace(/\s+/g, '')}&text=Hola! Muchas gracias por la invitación a los XV años de ${nombreQuinceanera}, lamentablemente no podré asistir. Saludos!`}
                  />
                </>
              ) : (
                <div style={{ width: "100%", alignSelf: "stretch", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <Separador3 />
                  <div className="extra">
                    <h1 className="informacion" style={{ fontStyle: 'italic' }}>
                      {(frases.mostrar && frases.frase2) ? frases.frase2 : "Con mucha ilusión y cariño, los esperamos para compartir este momento tan especial."}
                    </h1>
                  </div>
                  <Separador3 />
                </div>
              )}
            </AnimacionScroll>
          </div>}
        </div>
      </div>
    </div>
  );

}

export default VanGogh;
