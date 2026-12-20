import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getDoc, doc, collection, query, where, getDocs } from "firebase/firestore"; // ✅ Import corregido
import { db } from "../Database/firebaseConfig";
import "../XV/RoseGarden.css"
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
            marginLeft: "auto",
            marginRight: "auto",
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
    <div className="rosegarden-theme">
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

    const [imgSrc, setImgSrc] = React.useState(srcImagenInicial || null);
    const [imgVisible, setImgVisible] = React.useState(true);
    const [finalTitulo, setFinalTitulo] = React.useState(titulo);
    const [finalDireccion, setFinalDireccion] = React.useState(direccion);
    const hasFetchedRef = React.useRef(false);

    const fetchFromApi = React.useCallback(async () => {
        if (hasFetchedRef.current) return;
        hasFetchedRef.current = true;
        try {
            const CF_BASE = 'https://us-central1-invitdesingart-invitations.cloudfunctions.net';
            const response = await fetch(
                `${CF_BASE}/api/search?q=${encodeURIComponent(titulo || '')}&url=${encodeURIComponent(link || '')}`
            );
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
            console.error('[RoseGarden2] Error obteniendo foto de ubicación:', err);
            setImgVisible(false);
        }
    }, [titulo, link]);

    React.useEffect(() => {
        hasFetchedRef.current = false;
        const isValidUrl = srcImagenInicial &&
            typeof srcImagenInicial === 'string' &&
            srcImagenInicial.startsWith('http') &&
            !srcImagenInicial.includes('maps.googleapis.com');

        if (isValidUrl) {
            setImgSrc(srcImagenInicial);
            setImgVisible(true);
        } else if (titulo || link) {
            fetchFromApi();
        } else {
            setImgVisible(false);
        }
    }, [titulo, link, srcImagenInicial, fetchFromApi]);

    return (
        <div className="rosegarden-theme">
            <a className="ubicacion" href={link} target="_blank" rel="noopener noreferrer">
                <div>
                    {imgVisible && imgSrc ? (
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
                    ) : (
                        <div className="foto aparecer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#e0e0e0' }} >
                            <span>🌍 Cargando Mapa...</span>
                        </div>
                    )}
                    <p className="lugar">{finalTitulo || titulo}</p>
                    <span className="direccion">{finalDireccion || direccion}</span>
                    <span className="hora aparecer">{hora}</span>
                    <div className="boton aparecer">Ir al Mapa</div>
                </div>
            </a>
        </div>
    );
};

const ConfirmacionMemo = React.memo(Confirmacion);

function RoseGarden({ totalInvitadosInvitacion, previewData }) { // Accept previewData
    const [sobreAbierto, setSobreAbierto] = useState(false);
    const [mostrarSobre, setMostrarSobre] = useState(true);
    const [mostrarBoton, setMostrarBoton] = useState(true);


    const [nombreInvitacion, setNombreInvitacion] = useState("Querido invitado");
    const [nombreQuinceanera, setNombreQuinceanera] = useState("Briseyda");
    const [frases, setFrases] = useState({ mostrar: false, frase1: "", frase2: "", frase3: "" });
    const [regalos, setRegalos] = useState({ mostrar: false, tipo: "efectivo", datos: {} });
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
        horaFechaDelux: "14:30HRS",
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
    const [musicaC, setMusicaC] = useState("/Songs/joansebastian-masalladeelsol.mp3");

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

    const { slug, token, cliente: paramsCliente } = useParams();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const idInvitacion = searchParams.get("id")?.trim().toLowerCase() || "";

    const cliente = paramsCliente || slug; // Soporte para ambos nombres de parámetro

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
            console.log("🎨 [RoseGarden2] Modo Preview Activo", previewData);
            console.log("🖼️ [RoseGarden2] Portada en Preview:", previewData.portada);
            console.log("📂 [RoseGarden2] Álbum en Preview:", previewData.albumGrid);
            console.log("🎞️ [RoseGarden2] Separadores en Preview:", previewData.separadores);

            setNombreQuinceanera(previewData.nombreQuinceanera || "Nombre");

            if (previewData.fechaEvento) {
                const date = new Date(previewData.fechaEvento);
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
                    horaFechaDelux: isNaN(horas) ? "14:30HRS" : `${horas.toString().padStart(2, '0')}:${minutos}HRS`,
                    ceremoniaMismoLugar: previewData.ceremoniaMismoLugar === true || previewData.ceremoniaMismoLugar === "true"
                });
            } else {
                // Actualizar bandera incluso si no hay fecha aún
                setFechaEvento(prev => ({ ...prev, ceremoniaMismoLugar: previewData.ceremoniaMismoLugar === true || previewData.ceremoniaMismoLugar === "true" }));
            }

            setFamilia({
                padresNovia: previewData.padresNovia || "",
                padresNovio: previewData.padresNovio || "",
                mostrarPadrinos: previewData.mostrarPadrinos === true || previewData.mostrarPadrinos === "true",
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
                mostrar: previewData.agregarMesaRegalos === true || previewData.agregarMesaRegalos === "true",
                tipo: previewData.tipoMesaRegalo || "efectivo",
                datos: {
                    banco: previewData.bancoTransferencia,
                    cuenta: previewData.cuentaTransferencia,
                    titular: previewData.titularTransferencia,
                    url: previewData.urlWishlist,
                    otro: previewData.otroRegalo
                }
            });

            setMostrarGoodWishes(previewData.incluirGoodWishes === true || previewData.incluirGoodWishes === "true");

            // Actualizar ajuste de portada (para compatibilidad, preferible usar currentAjustePortada)
            if (Array.isArray(previewData.portada) && previewData.portada.length > 0 && previewData.portada[0].ajuste) {
                setAjustePortadaLive(previewData.portada[0].ajuste);
            } else if (previewData.ajustePortada) {
                setAjustePortadaLive(previewData.ajustePortada);
            }

            // Procesar imágenes dinámicas (Preview)
            const newImagenes = {
                portada: (previewData.portada && previewData.portada.length > 0) ? (previewData.portada[0].preview || previewData.portada[0].url) : null,
                album: previewData.albumGrid ? (previewData.albumGrid) : (previewData.album || []).filter(img => img !== null),
                separadores: (previewData.separadores || []).map(img => img.preview || img.url || img)
            };
            setImagenesDinamicas(newImagenes);

            // Hora ceremonia
            let horaCeremoniaF = "";
            const sourceTime = previewData.ceremoniaMismoLugar ? previewData.horaCeremoniaMismoLugar : previewData.fechaCeremonia;
            if (sourceTime) {
                horaCeremoniaF = helperFormatTime(sourceTime);
            }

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
                mostrar: previewData.agregarAnuncio === true || previewData.agregarAnuncio === "true",
                anuncio1: previewData.anuncio || "",
                anuncio2: previewData.anuncio2 || "",
                ubicacion: previewData.anuncioUbicacion || "importante"
            });

            setCodigoVestimenta({
                mostrar: previewData.agregarCodigoVestimenta === true || previewData.agregarCodigoVestimenta === "true",
                tipo: previewData.codigoVestimenta || "",
                detalle: previewData.codigoVestimentaDetalle || ""
            });

            setMostrarItinerario(previewData.mostrarItinerario === true || previewData.mostrarItinerario === "true");
            setItinerarioData(previewData.itinerario || []);

            // RSVP (Preview)
            let fechaLimitePreview = helperFormatDate(previewData.diaConfirmacion) || "10 de Diciembre";

            setConfirmacion({
                habilitada: previewData.confirmacionWhatsApp === true || previewData.confirmacionWhatsApp === "true",
                fechaLimite: fechaLimitePreview,
                telefono: previewData.telefonoConfirmacion || "+5569600772"
            });

            // TODO: Manejar imágenes (Portada, Album) si RoseGarden2 las usa desde props o state global
            // En este archivo RoseGarden2 usa import imagenes from "../assets/imagenes" hardcoded para muchas cosas
            // Las fotos de la quinceañera (Portada) y Galería tendrían que pasarse diferente

            return; // 🛑 DETENER AQUÍ para no ejecutar fetch de Firebase
        }

        // 1. Obtener datos del GUEST (Invitado)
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

        // 2. Obtener datos del EVENTO (Quinceañera)
        const obtenerDatosEvento = async () => {
            try {
                let idFormulario = null;
                // Opción A: Buscar por slug y token (URL nueva/maestro)
                if (slug && token) {
                    const q = query(
                        collection(db, "ConfigAccesos"),
                        where("slug", "==", slug),
                        where("token", "==", token)
                    );
                    const querySnap = await getDocs(q);
                    if (!querySnap.empty) {
                        idFormulario = querySnap.docs[0].data().idFormulario;
                    }
                }

                // Opción B: Fallback o si solo tenemos cliente (ID del pedido o slug)
                if (!idFormulario && cliente) {
                    // Buscar en Form_XV donde IDcliente coincida
                    const q = query(collection(db, "Form_XV"), where("IDcliente", "==", cliente));
                    const querySnap = await getDocs(q);
                    if (!querySnap.empty) {
                        const data = querySnap.docs[0].data();
                        console.log("✅ Datos del evento cargados (Opción B):", data);

                        setNombreQuinceanera(data.nombreQuinceanera || "Briseyda");

                        if (data.fechaEvento) {
                            const date = new Date(data.fechaEvento);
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
                                horaFechaDelux: `${horas.toString().padStart(2, '0')}:${minutos}HRS`,
                                ceremoniaMismoLugar: data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true"
                            });
                        }

                        const tieneMadrina = data.nombresMadrina && data.nombresMadrina.trim().length > 0;
                        const tienePadrino = data.nombresPadrino && data.nombresPadrino.trim().length > 0;
                        // Mostrar si el flag es true O si hay nombres registrados (fallback robusto)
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

                        console.log("👪 Familia procesada (Opción B):", {
                            padresNovia: data.padresNovia,
                            mostrarPadrinos_Flag: data.mostrarPadrinos,
                            mostrarPadrinos_Calc: mostrarPadrinosCalc,
                            nombresMadrina: data.nombresMadrina
                        });

                        // Mesa de Regalos
                        setRegalos({
                            mostrar: data.agregarMesaRegalos === true || data.agregarMesaRegalos === "true",
                            tipo: data.tipoMesaRegalo || "efectivo",
                            datos: {
                                banco: data.bancoTransferencia,
                                cuenta: data.cuentaTransferencia,
                                titular: data.titularTransferencia,
                                url: data.urlWishlist,
                                otro: data.otroRegalo
                            }
                        });

                        setMostrarGoodWishes(data.incluirGoodWishes === true || data.incluirGoodWishes === "true");

                        // Extraer hora de ceremonia si existe
                        let horaCeremoniaF = "";
                        const sourceTime = (data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true") ? data.horaCeremoniaMismoLugar : data.fechaCeremonia;
                        if (sourceTime) {
                            horaCeremoniaF = helperFormatTime(sourceTime);
                        }

                        setNotas({
                            ceremonia: data.ceremoniaNota || "",
                            recepcion: data.lugarEventoNota || "",
                            regalos: data.regalosNota || "",
                            // Nuevos campos de ubicación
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


                        // RSVP
                        setConfirmacion({
                            habilitada: data.confirmacionWhatsApp === true || data.confirmacionWhatsApp === "true",
                            fechaLimite: helperFormatDate(data.diaConfirmacion) || "10 de Diciembre",
                            telefono: data.telefonoConfirmacion || "+5569600772"
                        });

                        // Procesar imágenes dinámicas (Live - Opción B)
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
                    } else {
                        console.warn("⚠️ No se encontró formulario en Form_XV para cliente:", cliente);
                    }
                }

                // Si encontramos idFormulario, traer los datos directamente
                if (idFormulario) {
                    console.log("🔍 Buscando formulario por ID:", idFormulario);
                    const formRef = doc(db, "Form_XV", idFormulario);
                    const formSnap = await getDoc(formRef);
                    if (formSnap.exists()) {
                        const data = formSnap.data();
                        console.log("✅ Datos del evento cargados (Opción C):", data);
                        setNombreQuinceanera(data.nombreQuinceanera || "Briseyda");

                        if (data.fechaEvento) {
                            const date = new Date(data.fechaEvento);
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
                                horaFechaDelux: `${horas.toString().padStart(2, '0')}:${minutos}HRS`
                            });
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

                        console.log("👪 Familia procesada (Opción C):", {
                            padresNovia: data.padresNovia,
                            mostrarPadrinos_Flag: data.mostrarPadrinos,
                            mostrarPadrinos_Calc: mostrarPadrinosCalc,
                            nombresMadrina: data.nombresMadrina
                        });

                        // Mesa de Regalos
                        setRegalos({
                            mostrar: data.agregarMesaRegalos === true || data.agregarMesaRegalos === "true",
                            tipo: data.tipoMesaRegalo || "efectivo",
                            datos: {
                                banco: data.bancoTransferencia,
                                cuenta: data.cuentaTransferencia,
                                titular: data.titularTransferencia,
                                url: data.urlWishlist,
                                otro: data.otroRegalo
                            }
                        });

                        setMostrarGoodWishes(data.incluirGoodWishes === true || data.incluirGoodWishes === "true");

                        // Extraer hora de ceremonia si existe
                        let horaCeremoniaF = "";
                        const sourceTime = (data.ceremoniaMismoLugar === true || data.ceremoniaMismoLugar === "true") ? data.horaCeremoniaMismoLugar : data.fechaCeremonia;
                        if (sourceTime) {
                            const dateC = new Date(sourceTime);
                            if (!isNaN(dateC.getTime())) {
                                const options = { hour: 'numeric', minute: 'numeric', hour12: true };
                                horaCeremoniaF = dateC.toLocaleTimeString('es-MX', options);
                            } else {
                                // Fallback para formatos hh:mm si Date falla
                                horaCeremoniaF = helperFormatTime(sourceTime);
                            }
                        }

                        setNotas({
                            ceremonia: data.ceremoniaNota || "",
                            recepcion: data.lugarEventoNota || "",
                            regalos: data.regalosNota || "",
                            // Nuevos campos de ubicación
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

                        // RSVP
                        setConfirmacion({
                            habilitada: data.confirmacionWhatsApp === true || data.confirmacionWhatsApp === "true",
                            fechaLimite: helperFormatDate(data.diaConfirmacion) || "10 de Diciembre",
                            telefono: data.telefonoConfirmacion || "+5569600772"
                        });

                        // Procesar imágenes dinámicas (Live - Opción C)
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

                    } else {
                        console.warn("⚠️ Documento Form_XV no existe para ID:", idFormulario);
                    }
                }
            } catch (error) {
                console.error("❌ Error al recuperar datos del evento:", error);
            }
        };

        obtenerDatosEvento();
    }, [idInvitacion, cliente, slug, token, previewData]);


    return (
        <div className="rosegarden-theme">
            <div className="invitacion3">
                <AudioController key={musicaC} audioFile={musicaC} />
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
                            {/* <ConfirmacionMemo
                                invitacion={{
                                    nombre: (
                                        <div className={esNombreGenerico ? "nombre-centrado" : ""} translate="no">
                                            {nombreInvitacion}
                                            <br />
                                            {!esNombreGenerico && <h4 className="portada">Estás invitado</h4>}
                                        </div>
                                    ),
                                }}
                            /> */}
                            <h5 className="click">¡Toca el sello para abrir!</h5>
                            <img className="sello" src={imagenes.SelloCera} alt="Sello de cera" />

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
                    {<div className="contenido fondoEleganteXV" style={{ backgroundImage: `url(${imagenes.FondRose})` }} translate="no">
                        {/* MARK: Decoraciones */}
                        <div className="extremos">
                            <div className="top">
                                <img className="top-img" src={imagenes.flor1} alt="Decoración superior" />
                            </div>
                            <div className="bottom">
                                <img className="bottom-img" src={imagenes.flor2} alt="Decoración inferior" />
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
                                    src={imagenesDinamicas.portada || previewData?.fotoPerfil || imagenes.img1}
                                    className="principal"
                                    isCircle={true}
                                    initialAjuste={currentAjustePortada}
                                    onSave={(nuevoAjuste) => setAjustePortadaLive(nuevoAjuste)}
                                    alt="Foto de la festejada"
                                    readOnly={true} // Disable editing in invitation
                                />
                                <img className="aro-foto" src={imagenes.AroFlor} alt="Aro decorativo" loading="lazy" />
                            </div>
                        </div>


                        <div className="Date">
                            <FechaDelux
                                mes={fechaEvento.diaSemana}
                                numero={fechaEvento.diaNumero}
                                extra={fechaEvento.mesNombre}
                                dia={fechaEvento.horaFechaDelux}
                                colorMes="#000"
                                colorNumero="#000"
                                colorExtra="#000"
                                colorDia="#000"
                                colorLineas="#000"
                                fondo="transparent"
                            />
                        </div>

                        <h1 className="reloj">¡Solo Falta!</h1>
                        <Countdown
                            day={parseInt(fechaEvento.diaNumero) || 20}
                            month={fechaEvento.mesNombreMin || "diciembre"}
                            year={fechaEvento.anio || 2025}
                            time={fechaEvento.horaCountdown || "12:00pm"}
                        />
                        <Separador3 />

                        {/* MARK: Frases */}
                        <AnimacionScroll className="frase show-p-y">
                            <h1 className="invit">Estás invitado a mis<br />XV años</h1>
                            {frases.mostrar ? (
                                <>
                                    {frases.frase1 && <p>"{frases.frase1}"</p>}
                                    {!frases.frase1 && (
                                        <>
                                            "Hoy quiero invitarte a un día lleno de alegría, música y celebración.
                                            Mis XV años son un momento que atesoraré para siempre, y quiero vivirlo contigo
                                            y en compañía de mis familiares."
                                        </>
                                    )}
                                </>
                            ) : (
                                <>
                                    "Hoy quiero invitarte a un día lleno de alegría, música y celebración.
                                    Mis XV años son un momento que atesoraré para siempre, y quiero vivirlo contigo
                                    y en compañía de mis familiares."
                                </>
                            )}
                        </AnimacionScroll>

                        {/* MARK: Ubicaciones */}
                        {(fechaEvento.ceremoniaMismoLugar || notas.lugarCeremonia) && (
                            <AnimacionScroll className="iglesia show-p-x">
                                <h2 className="ith2">Ceremonia Religiosa</h2>
                                <Separador3 />
                                {fechaEvento.ceremoniaMismoLugar ? (
                                    <div className="extra" style={{ textAlign: 'center', marginTop: '20px' }}>
                                        <h1 className="ImportantINF">Información Importante</h1>
                                        <h1 className="informacion" style={{ padding: '10px 20px' }}>
                                            Les invitamos a acompañarnos en la misa, que tendrá lugar en el salón de fiestas como parte de nuestra celebración.
                                        </h1>
                                        <h1 className="informacion" style={{ fontWeight: 'bold', marginTop: '5px' }}>
                                            Hora: {notas.horaCeremonia}
                                        </h1>
                                    </div>
                                ) : (
                                    <>
                                        <Ubicacion
                                            titulo={notas.lugarCeremonia}
                                            direccion={notas.direccionCeremonia || ""}
                                            hora={notas.horaCeremonia || ""}
                                            imagen={notas.fotoCeremonia || imagenes.iglesia}
                                            link={notas.mapsUrlCeremonia || "#"}
                                        />
                                        {notas.ceremonia && (
                                            <div className="extra" style={{ marginTop: '20px' }}>
                                                <h1 className="informacion">{notas.ceremonia}</h1>
                                            </div>
                                        )}
                                    </>
                                )}
                            </AnimacionScroll>
                        )}

                        <h2 className="ith2">Recepción</h2>
                        <Separador3 />
                        <AnimacionScroll className="recepcion show-n-x">
                            {notas.lugarEvento ? (
                                <Ubicacion
                                    titulo={notas.lugarEvento}
                                    direccion={notas.direccionEvento || ""}
                                    hora={(() => {
                                        const raw = fechaEvento.horaFechaDelux || "16:00HRS";
                                        const match = raw.match(/^(\d{1,2}):(\d{2})/);
                                        if (!match) return raw;
                                        let h = parseInt(match[1], 10);
                                        const m = match[2];
                                        const ampm = h >= 12 ? "PM" : "AM";
                                        h = h % 12 || 12;
                                        return `${h}:${m} ${ampm}`;
                                    })()}
                                    imagen={notas.fotoEvento || imagenes.Salon22}
                                    link={notas.mapsUrlEvento || "#"}
                                />
                            ) : (
                                <Ubicacion
                                    titulo="Jardín El Paraíso"
                                    direccion="Av Ignacio Zaragoza 9, Sta Maria Tianguistengo, 54710 Cuautitlán Izcalli, Méx."
                                    hora="16:00 PM"
                                    imagen={imagenes.Salon22}
                                    link="https://maps.app.goo.gl/j22ygmXXVu367w5u5"
                                />
                            )}

                            {notas.recepcion && (
                                <div className="extra" style={{ marginTop: '20px' }}>
                                    <h1 className="informacion">{notas.recepcion}</h1>
                                </div>
                            )}
                        </AnimacionScroll>

                        {/* MARK: SPI */}
                        <div className="imagensepa">
                            <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[0] || imagenes.img7} alt="Decoración" />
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

                        {/* MARK: SPI */}
                        <div className="imagensepa">
                            <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[1] || imagenes.img6} alt="Decoración" />
                        </div>

                        {/* MARK: Album*/}
                        <AnimacionScroll className="show-p-y">
                            <h2 className="Album ith2">Album de Fotos</h2>
                        </AnimacionScroll>
                        <Separador3 />
                        <Galeria previewImages={imagenesDinamicas.album} showEditButton={false} />
                        <Separador3 />

                        {/* MARK: SPI */}
                        <div className="imagensepa">
                            <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[2] || imagenes.img10} alt="Decoración" />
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
                                        <p className="shadowtext">Gracias por ser parte de este momento único. Si deseas regalarme algo
                                            pero no tienes algo en mente aquí te dejamos algunas opciones disponibles:
                                        </p>
                                        <div className="Opciones">
                                            <AnimacionScroll className="Efectivo show-n-x">
                                                <img src={imagenes.Efectivo} alt="Sobre de efectivo"></img>
                                                <p className="shadowtext">Efectivo</p>
                                            </AnimacionScroll>
                                            <AnimacionScroll className="Regalo show-p-x">
                                                <img src={imagenes.regalo} alt="Caja de regalo"></img>
                                                <p className="shadowtext">Regalo</p>
                                            </AnimacionScroll>
                                        </div>
                                        <AnimacionScroll className="show-p-x">
                                            <p className="Nota shadowtext">Si deseas regalar efectivo, en el evento habrá una pequeña cajita con sobres
                                                donde podrás dejar un gesto especial.
                                            </p>
                                        </AnimacionScroll>
                                    </>
                                )}

                                {/* OPCION 2: TRANSFERENCIA */}
                                {regalos.tipo === 'transferencia' && (
                                    <div className="transferencia-section" style={{ textAlign: 'center', marginBottom: '20px' }}>
                                        <p className="shadowtext" style={{ color: 'white' }}>Si deseas hacerme un regalo por transferencia bancaria, aquí te dejo los datos:</p>
                                        <div style={{ marginTop: '15px' }}>
                                            <AnimacionScroll className="Efectivo show-p-y">
                                                <img src={imagenes.tarjetas} alt="Transferencia" style={{ width: '80px' }}></img>
                                                <p className="shadowtext" style={{ color: 'white' }}>Transferencia</p>
                                            </AnimacionScroll>
                                        </div>
                                        <div className="cash-card" style={{ marginTop: '20px', padding: '20px', background: 'rgba(255,255,255,0.1)', borderRadius: '15px', display: 'inline-block', minWidth: '300px', border: '1px solid var(--gold-light)', textAlign: 'center' }}>
                                            <div className="cash-details">
                                                {regalos.datos.banco && <p className="shadowtext" style={{ fontSize: '1rem', margin: '10px 0', color: 'white', fontWeight: 'bold' }}>{regalos.datos.banco}</p>}

                                                {regalos.datos.cuenta && (
                                                    <div style={{ margin: '15px 0' }}>
                                                        <p className="shadowtext" style={{ fontSize: '0.9rem', color: 'white' }}><span style={{ fontWeight: 'bold' }}>Cuenta/CLABE: </span><br />{regalos.datos.cuenta}</p>
                                                        <button
                                                            className="boton-copiar"
                                                            style={{ padding: '15px 20px', minWidth: '240px', fontSize: '0.9rem', marginTop: '10px', cursor: 'pointer', background: '#ff829f', color: 'white', border: 'none', borderRadius: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)', fontWeight: 'bold', textAlign: 'center', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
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
                                                        <p className="shadowtext" style={{ fontSize: '0.9rem', color: 'white' }}><span style={{ fontWeight: 'bold' }}>Titular: </span><br />{regalos.datos.titular}</p>
                                                        <button
                                                            className="boton-copiar"
                                                            style={{ padding: '15px 20px', minWidth: '240px', fontSize: '0.9rem', marginTop: '10px', cursor: 'pointer', background: '#ff829f', color: 'white', border: 'none', borderRadius: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)', fontWeight: 'bold', textAlign: 'center', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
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
                                            <img src={imagenes.regalo} alt="Caja de regalo" style={{ width: '80px', marginBottom: '15px' }}></img>
                                        </AnimacionScroll>
                                        <p className="shadowtext" style={{ marginBottom: '20px', padding: '0 20px' }}>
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
                                                    background: '#ff829f',
                                                    color: 'white',
                                                    textDecoration: 'none',
                                                    borderRadius: '30px',
                                                    fontSize: '0.9rem',
                                                    fontWeight: 'bold',
                                                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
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
                                            <img src={imagenes.regalo} alt="Caja de regalo" style={{ width: '80px', marginBottom: '15px' }}></img>
                                        </AnimacionScroll>
                                        <p className="shadowtext" style={{ fontStyle: 'italic' }}>
                                            {regalos.datos.otro}
                                        </p>

                                    </div>
                                )}



                                {notas.regalos && (
                                    <div style={{ width: '100%', marginTop: '-50px', marginBottom: '40px' }}>
                                        <Separador3 />
                                        <p className="shadowtext" style={{ padding: '0 10px', textAlign: 'center' }}>
                                            <span style={{ fontWeight: 'bold' }}>Nota: </span>{notas.regalos}
                                        </p>
                                    </div>
                                )}
                            </AnimacionScroll>
                        )}


                        {/* <AnimacionScroll className="show-p-y">
            <h2 className="ith2 textstyle">Datos Bancarios</h2>
            </AnimacionScroll>
            <Separador3/>
            <p className="shadowtext">No es necesario estar cerca para hacer sentir el amor y cariño.
                Si lo prefieres, puedes hacer una transferencia bancaria como regalo 
                a la siguiente cuenta:
            </p>
            <div className="tarjetas" data-icono="tarjetas"
            style={{
                marginTop: "5%",
                marginBottom: "5%",
                width: "85%",
                maskImage: `url(${imagenes.tarjetas})`,
                WebkitMaskImage: `url(${imagenes.tarjetas})` // ✅ Para compatibilidad en Chrome/Safari
            }}
            ></div>
            <div className="cash-card">
                <h2 className="cash-title">Datos Bancarios</h2>
                <div className="cash-details">
                    <p><span className="label">Número de Cuenta:</span>{cuenta}</p>
                    <button className="boton-copiar" onClick={copiarCuenta}>Copiar</button>
                    <p><span className="label">CLABE Interbancaria:</span>{ClabeInter}</p>
                    <button className="boton-copiar" onClick={copiarClabeInter}>Copiar</button>
                    <p><span className="label">Banco:</span> Nombre del Banco</p>
                    <p><span className="label">Titular:</span> [Nombre del Titular]</p>
                </div>
            </div> 
                    </AnimacionScroll>*/}


                        {/* MARK: SPI */}
                        <div className="imagensepa">
                            <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[3] || imagenes.img1} alt="Decoración" />
                        </div>

                        {/* MARK: Anuncios Generales */}
                        {anuncios.mostrar && anuncios.ubicacion === 'importante' && (
                            <>
                                <AnimacionScroll className="show-p-y">
                                    <h2 className="ith2">Información Importante</h2>
                                </AnimacionScroll>
                                <Separador3 />
                                <div className="extra">
                                    {anuncios.anuncio1 && <h1 className="informacion">{anuncios.anuncio1}</h1>}
                                    {anuncios.anuncio2 && (
                                        <p className="hora2" style={{ marginTop: '10px' }}>
                                            <span style={{ fontWeight: 'bold' }}>Nota: </span> {anuncios.anuncio2}
                                        </p>
                                    )}
                                </div>
                                <div className="imagensepa">
                                    <img className="decoracion imagen-v" src={imagenes.img7} alt="Decoración" />
                                </div>
                            </>
                        )}

                        {/* MARK: GoodWhises */}
                        {mostrarGoodWishes && (
                            <>
                                <AnimacionScroll className="show-p-y">
                                    <h1 className="ith1">GoodWishes</h1>
                                </AnimacionScroll>
                                <Separador3 />
                                <GoodWhises
                                    colorFondo="#fff"
                                    colorTexto="#a74c4cff"
                                    colorBoton="#ff829f"
                                    colorBotonTexto="#ffffff"
                                />
                            </>
                        )}

                        {/* MARK: Codigo de Vestimenta */}
                        {codigoVestimenta.mostrar && (
                            <AnimacionScroll className="vestimenta show-p-y">
                                <h2 className="ith2 textstyle">Código de Vestimenta</h2>
                                <Separador3 />
                                <div className="Opciones">
                                    <div className="VestimentaItem" style={{ textAlign: 'center', width: '100%' }}>
                                        <img src={imagenes.vestimenta} alt="Código de vestimenta" style={{ width: '80px', marginBottom: '15px' }} />
                                        <h1 className="vestimenta-tipo">{codigoVestimenta.tipo}</h1>
                                        {(() => {
                                            const descriptions = {
                                                "Formal de gala": "Mujeres: vestido largo elegante, tacones. Hombres: traje oscuro con corbata o moño.",
                                                "Casual-formal": "Mujeres: vestido corto o midi, zapatos de tacón o sandalias elegantes. Hombres: pantalón de vestir con camisa y saco opcional.",
                                                "Coctel": "Mujeres: vestido coctel (arriba de la rodilla), accesorios discretos. Hombres: pantalón de vestir, camisa y blazer ligero.",
                                                "Casual-elegante": "Mujeres: jumpsuit o vestido sencillo con accesorios llamativos. Hombres: pantalón chino, camisa de botones, zapatos cerrados.",
                                                "Temático": codigoVestimenta.detalle || "Atuendo acorde al tema elegido por la quinceañera."
                                            };
                                            return <p className="vestimenta-desc">{descriptions[codigoVestimenta.tipo]}</p>;
                                        })()}
                                    </div>
                                </div>
                                <Separador3 />
                                <div className="imagensepa">
                                    <img className="decoracion imagen-v" src={imagenesDinamicas.separadores[4] || imagenes.img11} alt="Decoración" />
                                </div>
                            </AnimacionScroll>
                        )}


                        {/* MARK: Confirmacion */}
                        {confirmacion.habilitada ? (
                            <>
                                <AnimacionScroll className="show-p-y">
                                    <h2 className="ith2">Confirme su Asistencia</h2>
                                </AnimacionScroll>
                                <Separador3 />

                                <div className="extra">
                                    <h1 className="informacion" >Favor de confirmar su asistencia antes del {confirmacion.fechaLimite}</h1>
                                </div>

                                <Confirmacion
                                    buttonText11="Confirmar asistencia"
                                    buttonLink11={`https://api.whatsapp.com/send?phone=${confirmacion.telefono.replace(/\s+/g, '')}&text=Con gusto estaré presente para compartir este momento tan especial.`}
                                    buttonText22="No puedo asistir"
                                    buttonLink22={`https://api.whatsapp.com/send?phone=${confirmacion.telefono.replace(/\s+/g, '')}&text=Gracias por la invitación. Me encantaría estar presente, pero esta vez no será posible.`}
                                />
                            </>
                        ) : (
                            <>
                                <div style={{ height: '20dvh', width: '100%' }}></div>
                                <AnimacionScroll className="show-p-y" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                                    <Separador3 />
                                    <div className="extra">
                                        <h1 className="informacion">
                                            {frases.mostrar && frases.frase2 ? (
                                                `"${frases.frase2}"`
                                            ) : (
                                                `"Con mucha ilusión y cariño, los esperamos para compartir este momento tan especial."`
                                            )}
                                        </h1>
                                    </div>
                                    <Separador3 />
                                </AnimacionScroll>
                                <div style={{ height: '30dvh', width: '100%' }}></div>
                            </>
                        )}
                    </div>}
                </div>
            </div>
        </div>
    );
}

export default RoseGarden;
