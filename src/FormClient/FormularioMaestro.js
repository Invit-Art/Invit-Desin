import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { db, storage } from '../Firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, doc, getDoc, updateDoc, setDoc, query, where, getDocs } from 'firebase/firestore';

import FormularioBoda from './FormularioBoda';
import FormularioXV from './FormularioXV';
import FormularioBautizo from './FormularioBautizo';
import FormularioCumple from './FormularioCumple';
import FormularioBabyShower from './FormularioBabyShower';
import ModalPrevisualizacion from './ModalPrevisualizacion';
import './FormClient.css';

const FormularioMaestro = ({ tipoEvento: propTipoEvento }) => {
    const { slugToken, tipoInvitacion } = useParams();
    const params = new URLSearchParams(window.location.search);
    const urlTipo = params.get("tipo");
    const [tipoEvento, setTipoEvento] = useState(null); // Empezamos en null para validar
    const [accessData, setAccessData] = useState(null);
    const [isValidating, setIsValidating] = useState(true);
    const [errorAccess, setErrorAccess] = useState(null);
    const [isExpired, setIsExpired] = useState(false);

    const [state, setState] = useState({
        // Campos comunes y de ubicación
        fechaEvento: '',
        lugarEvento: '',
        urlEvento: '',
        mostrarCeremonia: false,
        ceremoniaMismoLugar: false,
        fechaCeremonia: '',
        lugarCeremonia: '',
        urlCeremonia: '',
        fotoCeremonia: '',

        // Imágenes
        portada: [],
        album: [],
        separadores: [],
        albumRaw: [],      // Fotos subidas pero no asignadas al grid
        albumGrid: Array(9).fill(null), // El grid de 3x3

        // Boda
        nombresPareja: '',
        mostrarPadres: false,
        padresNovia: '',
        padresNovio: '',

        // XV
        nombreQuinceanera: '',
        incluirFrases: false,
        fraseBienvenida: '',
        frase1: '',
        frase2: '',
        frase3: '',
        mostrarPadrinos: false,
        nombresMadrina: '',
        nombresPadrino: '',

        // Itinerario
        mostrarItinerario: false,
        itinerario: [],

        // Mesa de Regalos (Avanzado)
        agregarMesaRegalos: false,
        tipoMesaRegalo: '', // wishlist, transferencia, efectivo, none, otro
        metodoWishlist: '', // 'propio' (agregar url) o 'sistema' (crear lista)
        urlWishlist: '',
        bancoTransferencia: '',
        cuentaTransferencia: '',
        titularTransferencia: '',
        otroRegalo: '',
        regalosNota: '',

        // Extras
        agregarMusica: false,
        urlCancionFondo: '',
        agregarCodigoVestimenta: false,
        codigoVestimenta: '',
        codigoVestimentaDetalle: '',
        agregarAnuncio: false,
        anuncio: '',
        anuncio2: '',
        anuncioUbicacion: 'importante',

        // Bautizo
        nombreNino: '',
        padresbaby: '',
        madresbaby: '',
        padrinobaby: '',
        madrinababy: '',
        lugarMisa: '',
        lugarFestejo: '',
        mostrarPadrinos: false,
        nombresPadrinos: '',

        // Cumple
        nombreFestejado: '',
        edadCumple: '',

        // Baby Shower
        nombreBebe: '',
        incluirSugerenciaRegalos: false,
        detalleRegalos: '',

        // Otros campos de DataForm
        telefono: '',
        mensaje: '',
        confirmacionWhatsApp: false,
        telefonoConfirmacion: '',
        diaConfirmacion: '',

        // Cache interna para no repetir búsquedas de mapas
        locationCache: {},

        // Fotos personalizadas de ubicaciones
        fotoCeremoniaRaw: [],
        fotoEventoRaw: []
    });

    const [showPreview, setShowPreview] = useState(false);
    const [previewEnrichedData, setPreviewEnrichedData] = useState({}); // Estado para datos enriquecidos (API) en preview
    const [isUploading, setIsUploading] = useState(false);
    const formRef = React.useRef(null);
    const submissionKey = `submitted_${params.get("id") || "default"}_${tipoEvento}`;
    const [isSubmitted, setIsSubmitted] = useState(localStorage.getItem(submissionKey) === 'true');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(""); // Feedback visual literal
    const [isAlbumEditing, setIsAlbumEditing] = useState(false); // Seguimiento del modo edición del álbum

    // UTILIDAD: Compresión de Imágenes (Canvas)
    const compressImage = async (file, maxWidth = 1200, quality = 0.7) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height = (maxWidth / width) * height;
                        width = maxWidth;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob((blob) => {
                        const compressedFile = new File([blob], file.name, {
                            type: 'image/jpeg',
                            lastModified: Date.now(),
                        });
                        resolve(compressedFile);
                    }, 'image/jpeg', quality);
                };
            };
        });
    };

    const validateGoogleMapsURL = (url) => {
        if (!url) return true; // Si es opcional
        const mapsRegex = /google\.com\/maps|maps\.app\.goo\.gl/;
        return mapsRegex.test(url);
    };

    // 1. VALIDACIÓN DE TOKEN AL MONTAR
    useEffect(() => {
        const validateAccess = async () => {
            const id = slugToken || params.get("id");
            if (!id) {
                setErrorAccess("No se identificó un acceso válido.");
                setIsValidating(false);
                return;
            }

            try {
                let docRef = doc(db, "ConfigAccesos", id);
                let docSnap = await getDoc(docRef);

                // FALLBACK: Si no lo encuentra por ID, buscar por campos slug y token
                if (!docSnap.exists()) {
                    const lastDashIndex = id.lastIndexOf("-");
                    if (lastDashIndex !== -1) {
                        const slug = id.substring(0, lastDashIndex);
                        const token = id.substring(lastDashIndex + 1);

                        const q = query(
                            collection(db, "ConfigAccesos"),
                            where("slug", "==", slug),
                            where("token", "==", token)
                        );

                        const querySnap = await getDocs(q);
                        if (!querySnap.empty) {
                            docSnap = querySnap.docs[0];
                        }
                    }
                }

                if (docSnap && docSnap.exists()) {
                    const data = docSnap.data();
                    const now = new Date();
                    const accessID = docSnap.id; // Usar el ID real del documento encontrado

                    // Lógica de Validación de Acceso
                    if (data.estado === "completado") {
                        const fechaExpiracion = data.fechaExpiracionToken?.toDate ? data.fechaExpiracionToken.toDate() : new Date(data.fechaExpiracionToken);
                        if (now >= fechaExpiracion) {
                            setErrorAccess("Acceso Expirado");
                            setIsExpired(true);
                            setIsValidating(false);
                            return;
                        } else {
                            setIsSubmitted(true);
                        }
                    } else if (data.estado !== "pendiente") {
                        setErrorAccess("Acceso inválido.");
                        setIsValidating(false);
                        return;
                    }

                    // Guardar ID real para el update posterior
                    setAccessData({ ...data, actualDocId: accessID });
                    // Detectar tipo de evento: Prioridad Firestore > URL Params > Default 'xv'
                    const templateParam = tipoInvitacion?.toLowerCase();
                    const urlType = (templateParam === 'bautizo' || templateParam === 'godgarden' || templateParam === 'nuvoleblu') ? 'bautizo' : 'xv';
                    const detectType = data.tipoEvento || urlType;
                    setTipoEvento(detectType);
                } else {
                    setErrorAccess("Acceso inválido.");
                }
            } catch (err) {
                console.error("Error validando acceso:", err);
                setErrorAccess("Error de conexión al validar acceso.");
            } finally {
                setIsValidating(false);
            }
        };

        validateAccess();
    }, [slugToken]);

    // 2. PERSISTENCIA: Cargar borrador al iniciar
    useEffect(() => {
        const id = slugToken || params.get("id") || "default";
        const draftKey = `draft_${id}`;
        const savedDraft = localStorage.getItem(draftKey);

        if (savedDraft) {
            try {
                const parsedDraft = JSON.parse(savedDraft);
                // Solo restaurar si no ha sido enviado aún
                if (!isSubmitted) {
                    setState(prev => ({
                        ...prev,
                        ...parsedDraft,
                        // No restauramos archivos/imágenes porque los objetos File se pierden al serializar
                        portada: prev.portada,
                        album: prev.album,
                        separadores: prev.separadores,
                        albumGrid: prev.albumGrid,
                        fotoCeremoniaRaw: prev.fotoCeremoniaRaw,
                        fotoEventoRaw: prev.fotoEventoRaw
                    }));
                }
            } catch (e) {
                console.error("Error cargando borrador:", e);
            }
        }
    }, [isSubmitted, slugToken]);

    // 3. PERSISTENCIA: Guardar borrador automáticamente cuando cambien los datos
    useEffect(() => {
        if (isSubmitted || isValidating) return;

        const id = slugToken || params.get("id") || "default";
        const draftKey = `draft_${id}`;

        // Filtramos campos que NO queremos guardar (archivos, cache, etc)
        const {
            portada, album, separadores, albumRaw, albumGrid,
            fotoCeremoniaRaw, fotoEventoRaw, locationCache, ...textFields
        } = state;

        localStorage.setItem(draftKey, JSON.stringify(textFields));
    }, [state, isSubmitted, isValidating, slugToken]);

    const handleChange = (e) => {
        const { name, type, checked, value } = e.target;
        setState(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleImageAdd = (name, imgData) => {
        setState(prev => ({
            ...prev,
            [name]: [...prev[name], imgData]
        }));
    };

    const handleImageRemove = (name, index) => {
        setState(prev => ({
            ...prev,
            [name]: prev[name].filter((_, i) => i !== index)
        }));
    };

    const handleImageUpdate = (name, index, newData) => {
        setState(prev => {
            const newList = [...prev[name]];
            newList[index] = newData;
            return {
                ...prev,
                [name]: newList
            };
        });
    };

    const handleBlur = async (e) => {
        const { name, value } = e.target;
        if ((name === 'urlEvento' || name === 'urlCeremonia') && value) {
            if (validateGoogleMapsURL(value)) {
                const type = name === 'urlEvento' ? 'Evento' : 'Ceremonia';
                const placeFieldName = name === 'urlEvento' ? 'lugarEvento' : 'lugarCeremonia';

                try {
                    const result = await fetchLocationDetails(state[placeFieldName], type, value);
                    if (result && result.name) {
                        setState(prev => ({
                            ...prev,
                            [placeFieldName]: prev[placeFieldName] || result.name,
                            [name === 'urlEvento' ? 'direccionEvento' : 'direccionCeremonia']: result.address,
                            [name === 'urlEvento' ? 'fotoEvento' : 'fotoCeremonia']: result.photoUrl
                        }));
                    }
                } catch (err) {
                    console.error("Error en búsqueda automática:", err);
                }
            }
        }
    };

    const uploadToStorage = async (file, path) => {
        const storageRef = ref(storage, path);
        const snapshot = await uploadBytes(storageRef, file);
        return await getDownloadURL(snapshot.ref);
    };

    const cleanData = (data, tipo) => {
        const cleaned = { ...data };

        // 1. Limpieza de Ceremonia
        if (!cleaned.mostrarCeremonia) {
            delete cleaned.fechaCeremonia;
            delete cleaned.lugarCeremonia;
            delete cleaned.urlCeremonia;
            delete cleaned.fotoCeremonia;
            delete cleaned.ceremoniaMismoLugar;
        } else if (cleaned.ceremoniaMismoLugar) {
            delete cleaned.lugarCeremonia;
            delete cleaned.urlCeremonia;
            delete cleaned.fotoCeremonia;
        }

        // 2. Limpieza de Padres/Familiares
        if (tipo === 'boda') {
            if (!cleaned.mostrarPadres) {
                delete cleaned.padresNovia;
                delete cleaned.padresNovio;
                delete cleaned.mostrarPadrinos;
                delete cleaned.nombresMadrina;
                delete cleaned.nombresPadrino;
            } else if (!cleaned.mostrarPadrinos) {
                delete cleaned.nombresMadrina;
                delete cleaned.nombresPadrino;
            }
        } else if (tipo === 'xv') {
            // En XV los padres suelen ser requeridos, no dependen de un toggle general
            if (!cleaned.mostrarPadrinos) {
                delete cleaned.nombresMadrina;
                delete cleaned.nombresPadrino;
            }
        } else if (tipo === 'bautizo') {
            if (!cleaned.mostrarPadrinos) {
                delete cleaned.nombresPadrinos;
            }
        }

        // 3. Limpieza de Mesa de Regalos
        if (!cleaned.agregarMesaRegalos) {
            delete cleaned.tipoMesaRegalo;
            delete cleaned.metodoWishlist;
            delete cleaned.urlWishlist;
            delete cleaned.bancoTransferencia;
            delete cleaned.cuentaTransferencia;
            delete cleaned.titularTransferencia;
            delete cleaned.otroRegalo;
            delete cleaned.regalosNota;
        } else {
            if (cleaned.tipoMesaRegalo !== 'wishlist') {
                delete cleaned.metodoWishlist;
                delete cleaned.urlWishlist;
            } else if (cleaned.metodoWishlist !== 'propio') {
                delete cleaned.urlWishlist;
            }
            if (cleaned.tipoMesaRegalo !== 'transferencia') {
                delete cleaned.bancoTransferencia;
                delete cleaned.cuentaTransferencia;
                delete cleaned.titularTransferencia;
            }
            if (cleaned.tipoMesaRegalo !== 'otro') {
                delete cleaned.otroRegalo;
            }
        }

        // 4. Limpieza de Extras
        if (!cleaned.incluirFrases) {
            delete cleaned.fraseBienvenida;
            delete cleaned.frase1;
            delete cleaned.frase2;
        }
        if (!cleaned.agregarMusica) delete cleaned.urlCancionFondo;
        if (!cleaned.agregarCodigoVestimenta) {
            delete cleaned.codigoVestimenta;
            delete cleaned.codigoVestimentaDetalle;
        }

        if (!cleaned.agregarAnuncio) {
            delete cleaned.anuncio;
            delete cleaned.anuncio2;
        }

        if (!cleaned.mostrarItinerario) {
            delete cleaned.itinerario;
        }

        // 5. Limpieza de Confirmación
        if (!cleaned.confirmacionWhatsApp) {
            delete cleaned.telefonoConfirmacion;
            delete cleaned.diaConfirmacion;
        }

        // 6. LIMPIEZA POR CATEGORÍA (Eliminar lo que no es del evento actual)
        if (tipo !== 'boda') {
            delete cleaned.nombresPareja;
        }
        if (tipo !== 'xv') {
            delete cleaned.nombreQuinceanera;
            delete cleaned.incluirFrases;
            delete cleaned.fraseBienvenida;
            delete cleaned.frase1;
            delete cleaned.frase2;
        }
        if (tipo !== 'bautizo') {
            delete cleaned.nombreNino;
            delete cleaned.padresbaby;
            delete cleaned.madresbaby;
            delete cleaned.padrinobaby;
            delete cleaned.madrinababy;
            delete cleaned.lugarMisa;
            delete cleaned.lugarFestejo;
            delete cleaned.mostrarPadrinos;
            delete cleaned.nombresPadrinos;
        }
        if (tipo !== 'cumple') {
            delete cleaned.nombreFestejado;
            delete cleaned.edadCumple;
        }
        if (tipo !== 'babyshower') {
            delete cleaned.nombreBebe;
            delete cleaned.incluirSugerenciaRegalos;
            delete cleaned.detalleRegalos;
        }

        // 7. Limpieza de Campos Internos/Binarios (archivos que ya se subieron por separado)
        delete cleaned.portada;
        delete cleaned.album;
        delete cleaned.separadores;
        delete cleaned.albumRaw;
        delete cleaned.albumGrid;

        return cleaned;
    };

    const fetchLocationDetails = async (placeName, type, url = "") => {
        if (!placeName && !url) return null;

        // 1. Revisar caché en estado para no repetir fetch
        const cacheKey = url || placeName;
        if (state.locationCache[cacheKey]) {
            return state.locationCache[cacheKey];
        }

        try {
            const res = await fetch(`/api/search?q=${encodeURIComponent(placeName || "")}&url=${encodeURIComponent(url || "")}`);
            if (res.ok) {
                const data = await res.json();
                const result = {
                    name: data.name,
                    address: data.address,
                    mapUrl: data.mapUrl,
                    photoUrl: data.photoUrl
                };

                // Guardar en caché del componente
                setState(prev => ({
                    ...prev,
                    locationCache: { ...prev.locationCache, [cacheKey]: result }
                }));

                return result;
            }
        } catch (e) {
            console.error(`[FormularioMaestro] Excepción fetch (${type}):`, e);
        }
        return { name: placeName, address: '', mapUrl: url || '', photoUrl: '' };
    };

    const handleEnviarClick = (e) => {
        if (e) e.preventDefault();

        // 0. Validar si el álbum está en modo edición
        if (isAlbumEditing) {
            alert("⚠️ Tienes una edición de fotos pendiente en el álbum. Por favor, haz clic en el botón rojo '✓ Guardar y Terminar Edición' antes de enviar el formulario.");
            document.getElementById('upload-section-album')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // 1. Validar campos visualmente (burbujas)
        if (formRef.current && !formRef.current.reportValidity()) return;

        // 2. Validar conteo de imágenes (Obligatorio para producción)
        const numPortada = state.portada.length;
        const numSeparadores = state.separadores.length;
        const numAlbum = (tipoEvento === 'xv')
            ? (state.albumGrid ? state.albumGrid.filter(f => f).length : 0)
            : state.album.length;

        if (numPortada < 1) {
            alert("⚠️ La foto de portada es obligatoria.");
            document.getElementById('upload-section-portada')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        if (tipoEvento === 'xv' && numSeparadores < 5) {
            alert(`⚠️ Faltan fotos de separadores. Debes subir las 5 fotos requeridas (llevas ${numSeparadores}/5).`);
            document.getElementById('upload-section-separadores')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        const requiredAlbumCount = (tipoEvento === 'xv') ? 9 : 3; // En Bautizo pedimos al menos 3
        if (numAlbum < requiredAlbumCount) {
            alert(`⚠️ El álbum debe tener al menos ${requiredAlbumCount} fotos (llevas ${numAlbum}).`);
            document.getElementById('upload-section-album')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // 3. Validar URLs de Maps específicamente
        if ((state.urlEvento && !validateGoogleMapsURL(state.urlEvento)) ||
            (state.urlCeremonia && !validateGoogleMapsURL(state.urlCeremonia))) {
            alert("⚠️ Una de las URLs de Google Maps parece no ser válida. Por favor, asegúrese de copiar el enlace completo desde Google Maps.");
            return;
        }

        setShowConfirmModal(true);
    };

    const handleActuallyEnviar = async () => {
        setShowConfirmModal(false);
        setIsUploading(true);
        setUploadStatus("Iniciando envío...");

        try {
            const accessID = slugToken || params.get("id") || "default";
            const idPedido = accessData?.idPedido || "INV";
            const idFormulario = `${idPedido}-FD`;

            // Filtrar datos antes de enviar
            const filteredData = cleanData(state, tipoEvento);

            // 1. Subir Portada (CON COMPRESIÓN)
            setUploadStatus("Optimizando foto de portada...");
            const portadaURLs = await Promise.all(
                state.portada.map(async (img) => {
                    const compressed = await compressImage(img.file, 1600, 0.8);
                    const url = await uploadToStorage(compressed, `invitations/${idFormulario}/portada/${img.file.name}`);
                    return { url, pos: 1, ajuste: img.ajuste || { x: 0, y: 0, zoom: 1 } };
                })
            );

            // 2. Subir Separadores (CON COMPRESIÓN)
            setUploadStatus("Procesando separadores...");
            const separadoresURLs = await Promise.all(
                state.separadores.map(async (img, i) => {
                    const compressed = await compressImage(img.file, 1200, 0.7);
                    const url = await uploadToStorage(compressed, `invitations/${idFormulario}/separadores/sep-${i + 1}-${img.file.name}`);
                    return { url, pos: i + 1 };
                })
            );

            // 3. Subir Álbum (CON COMPRESIÓN)
            let finalAlbum = [];
            if (tipoEvento === 'xv' && state.albumGrid) {
                const totalFotos = state.albumGrid.filter(f => f).length;
                let fotosProcesadas = 0;

                const albumURLs = await Promise.all(
                    state.albumGrid.map(async (img, i) => {
                        if (!img) return null;
                        fotosProcesadas++;
                        setUploadStatus(`Optimizando Álbum: ${fotosProcesadas}/${totalFotos}...`);

                        const compressed = await compressImage(img.file, 1200, 0.7);
                        const url = await uploadToStorage(compressed, `invitations/${idFormulario}/album/pos-${i + 1}-${img.file.name}`);
                        return { url, pos: i + 1, ajuste: img.ajuste || { x: 0, y: 0, zoom: 1 } };
                    })
                );
                finalAlbum = albumURLs;
            } else if (state.album && state.album.length > 0) {
                finalAlbum = await Promise.all(
                    state.album.map(async (img, i) => {
                        setUploadStatus(`Subiendo Álbum: ${i + 1}/${state.album.length}...`);
                        const compressed = await compressImage(img.file, 1200, 0.7);
                        const url = await uploadToStorage(compressed, `invitations/${idFormulario}/album/alb-${i + 1}-${img.file.name}`);
                        return { url, pos: i + 1 };
                    })
                );
            }

            setUploadStatus("Guardando información final...");

            // 4. Subir Fotos de Ubicaciones (si se subieron localmente)
            let finalFotoCeremonia = state.fotoCeremonia || '';
            let finalFotoEvento = state.fotoEvento || '';

            if (state.fotoCeremoniaRaw && state.fotoCeremoniaRaw.length > 0) {
                finalFotoCeremonia = await uploadToStorage(
                    state.fotoCeremoniaRaw[0].file,
                    `invitations/${idFormulario}/ubicaciones/ceremonia-${state.fotoCeremoniaRaw[0].file.name}`
                );
            }

            if (state.fotoEventoRaw && state.fotoEventoRaw.length > 0) {
                finalFotoEvento = await uploadToStorage(
                    state.fotoEventoRaw[0].file,
                    `invitations/${idFormulario}/ubicaciones/evento-${state.fotoEventoRaw[0].file.name}`
                );
            }

            // 5. Determinar Colección
            const colecciones = {
                boda: 'Form_Bodas',
                xv: 'Form_XV',
                bautizo: 'Form_Bautizos',
                cumple: 'Form_Cumpleanos',
                babyshower: 'Form_BabyShower'
            };

            // 4. Enriquecer datos de ubicación (si existen) via Backend
            // Inicializar con valores vacíos para asegurar que los campos existan en Firestore
            let locationData = {
                lugarEvento: '',
                direccionEvento: '',
                mapsUrlEvento: '',
                fotoEvento: '',
                lugarCeremonia: '',
                direccionCeremonia: '',
                mapsUrlCeremonia: '',
                fotoCeremonia: ''
            };



            // Buscar detalles del Evento (Recepción)
            if (filteredData.lugarEvento || filteredData.urlEvento) {
                const eventDetails = await fetchLocationDetails(filteredData.lugarEvento, 'Evento', filteredData.urlEvento);
                if (eventDetails) {
                    locationData.lugarEvento = eventDetails.name;
                    locationData.direccionEvento = eventDetails.address;
                    locationData.mapsUrlEvento = eventDetails.mapUrl;
                    locationData.fotoEvento = eventDetails.photoUrl;
                }
            }

            // Buscar detalles de la Ceremonia (si aplica)
            if (filteredData.lugarCeremonia || filteredData.urlCeremonia) {
                const ceremonyDetails = await fetchLocationDetails(filteredData.lugarCeremonia, 'Ceremonia', filteredData.urlCeremonia);
                if (ceremonyDetails) {
                    locationData.lugarCeremonia = ceremonyDetails.name;
                    locationData.direccionCeremonia = ceremonyDetails.address;
                    locationData.mapsUrlCeremonia = ceremonyDetails.mapUrl;
                    locationData.fotoCeremonia = ceremonyDetails.photoUrl;
                }
            }

            const docData = {
                idFormulario,
                IDcliente: accessData?.idCliente || accessID,
                idPedido: idPedido,
                tipoEvento,
                ...filteredData,
                ...locationData, // Sobrescribir con datos enriquecidos (Maps)
                itinerario: filteredData.mostrarItinerario ? filteredData.itinerario : [],
                fotoEvento: finalFotoEvento || locationData.fotoEvento, // Priorizar subida manual
                fotoCeremonia: finalFotoCeremonia || locationData.fotoCeremonia,
                portada: portadaURLs,
                separadores: separadoresURLs,
                album: finalAlbum,
                createdAt: new Date().toISOString()
            };

            await setDoc(doc(db, colecciones[tipoEvento] || 'Form_Generico', idFormulario), docData);

            // ACTUALIZAR DOCUMENTO EN CONFIGACCESOS
            const realAccessID = accessData?.actualDocId || accessID;
            if (realAccessID && realAccessID !== "default") {
                const docRef = doc(db, "ConfigAccesos", realAccessID);
                const fechaLlenado = new Date();
                const fechaExpiracionToken = new Date(fechaLlenado.getTime() + 24 * 60 * 60 * 1000);

                await updateDoc(docRef, {
                    estado: "completado",
                    idFormulario: idFormulario,
                    fechaLlenado: fechaLlenado,
                    fechaExpiracionToken: fechaExpiracionToken
                });
            }

            localStorage.setItem(submissionKey, 'true');
            // Limpiar el borrador al enviar con éxito
            localStorage.removeItem(`draft_${slugToken || params.get("id") || "default"}`);
            setIsSubmitted(true);
            alert("¡Formulario enviado con éxito!");
        } catch (error) {
            console.error("Error al enviar:", error);
            alert("Error al enviar el formulario.");
        } finally {
            setIsUploading(false);
        }
    };

    const renderForm = () => {
        const commonProps = {
            state,
            handleChange,
            handleBlur,
            handleImageAdd,
            handleImageRemove,
            handleImageUpdate,
            onEditingModeChange: setIsAlbumEditing
        };
        switch (tipoEvento) {
            case "boda": return <FormularioBoda {...commonProps} />;
            case "xv": return <FormularioXV {...commonProps} />;
            case "bautizo":
            case "Bautizo": // Fallback case insensitive
                return <FormularioBautizo {...commonProps} />;
            case "cumple": return <FormularioCumple {...commonProps} />;
            case "babyshower": return <FormularioBabyShower {...commonProps} />;
            default: return <div>Tipo de evento no soportado ({tipoEvento})</div>;
        }
    };

    if (isValidating) {
        return (
            <div className="uploading-overlay" style={{ alignItems: 'flex-start', paddingTop: '25vh' }}>
                <div className="uploading-box">
                    <h2 style={{ color: '#C5A059', fontFamily: 'Playfair Display, serif', fontSize: '1.8rem' }}>Validando acceso...</h2>
                </div>
            </div>
        );
    }

    if (errorAccess) {
        return (
            <div className="form-client-container" style={{ textAlign: 'center', padding: '50px 20px' }}>
                <div className="section-container" style={{ borderLeftColor: 'var(--error)' }}>
                    <h1 className="form-client-title" style={{ color: 'var(--error)' }}>Acceso Denegado</h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '30px' }}>
                        {errorAccess}
                    </p>
                    <p style={{ color: 'var(--text-light)' }}>
                        Si crees que esto es un error, por favor contactanos por WhatsApp.
                    </p>
                    <div className="btn-container" style={{ marginTop: '30px' }}>
                        <button
                            href="https://wa.me/5215561081682?text=Tengo%20un%20error%20al%20entrar%20al%20formulario"
                            target="_blank"
                            rel="noopener noreferrer"
                            type="button"
                            className="btn-outline-gold"
                            style={{ textDecoration: 'none', display: 'inline-block' }}
                        >
                            Contactar por WhatsApp
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (isSubmitted) {
        return (
            <div className="form-client-container" style={{ textAlign: 'center', padding: '50px 20px' }}>
                <div className="section-container">
                    <h1 className="form-client-title" style={{ fontSize: '2rem' }}>¡Registro Completado!</h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '30px' }}>
                        Tus respuestas han sido recibidas correctamente. Estamos trabajando en tu invitación personalizada.
                    </p>
                    <div className="form-sub-group" style={{ borderLeft: 'none', background: '#fdfdfd', padding: '20px' }}>
                        <p style={{ color: 'var(--text-light)', marginBottom: '20px' }}>
                            ¿Tienes alguna duda o necesitas hacer un cambio? Contáctanos directamente:
                        </p>
                        <a
                            href="https://wa.me/5215561081682"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gold"
                            style={{ textDecoration: 'none', display: 'inline-block' }}
                        >
                            Contactar por WhatsApp
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="form-client-container">
            <h1 className="form-client-title">Personaliza tu Invitación</h1>

            {/* Información del pedido (Solo Lectura) */}
            <div className="order-info-grid" style={{
                display: 'grid',
                width: '100%',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                gap: '20px',
                marginBottom: '40px',
                padding: '20px',
                background: 'rgba(197, 160, 89, 0.05)',
                borderRadius: '12px',
                border: '1px solid rgba(197, 160, 89, 0.2)',
                boxSizing: 'border-box'
            }}>
                <div className="info-item">
                    <label style={{
                        display: 'block',
                        color: '#C5A059',
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '8px',
                        fontWeight: '600'
                    }}>Categoría de Evento</label>
                    <input
                        type="text"
                        value={
                            tipoEvento === 'bautizo' ? 'Bautizo' :
                            tipoEvento === 'xv' ? 'XV Años' :
                            tipoEvento === 'boda' ? 'Boda' :
                            tipoEvento === 'cumple' ? 'Cumpleaños' :
                            tipoEvento === 'babyshower' ? 'Baby Shower' :
                            tipoEvento || 'XV Años'
                        }
                        readOnly
                        style={{
                            width: '100%',
                            padding: '12px 15px',
                            background: 'white',
                            border: '1px solid #e2e2e2',
                            borderRadius: '8px',
                            color: '#333',
                            fontSize: '1rem',
                            cursor: 'not-allowed',
                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>
                <div className="info-item">
                    <label style={{
                        display: 'block',
                        color: '#C5A059',
                        fontSize: '0.8rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '8px',
                        fontWeight: '600'
                    }}>Diseño Seleccionado</label>
                    <input
                        type="text"
                        value={accessData?.tipoInvitacion || tipoInvitacion || 'RoseGarden'}
                        readOnly
                        style={{
                            width: '100%',
                            padding: '12px 15px',
                            background: 'white',
                            border: '1px solid #e2e2e2',
                            borderRadius: '8px',
                            color: '#333',
                            fontSize: '1rem',
                            cursor: 'not-allowed',
                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>
            </div>

            <form ref={formRef} onSubmit={(e) => e.preventDefault()}>
                {renderForm()}

                <div className="btn-container">
                    <button type="button" className="btn-outline-gold" onClick={() => {
                        // 1. Abrir el modal de inmediato con los datos actuales
                        setShowPreview(true);

                        // 2. Enriquecimiento paralelo (NO bloquea la apertura del modal)
                        const enrichmentTask = async () => {
                            if (state.lugarEvento || state.urlEvento || state.lugarCeremonia || state.urlCeremonia) {
                                const [evt, cer] = await Promise.all([
                                    (state.lugarEvento || state.urlEvento) ? fetchLocationDetails(state.lugarEvento, 'Evento', state.urlEvento) : Promise.resolve(null),
                                    (state.lugarCeremonia || state.urlCeremonia) ? fetchLocationDetails(state.lugarCeremonia, 'Ceremonia', state.urlCeremonia) : Promise.resolve(null)
                                ]);

                                const enriched = {};
                                if (evt) {
                                    enriched.lugarEvento = evt.name;
                                    enriched.direccionEvento = evt.address;
                                    enriched.mapsUrlEvento = evt.mapUrl;
                                    enriched.fotoEvento = evt.photoUrl;
                                }
                                if (cer) {
                                    enriched.lugarCeremonia = cer.name;
                                    enriched.direccionCeremonia = cer.address;
                                    enriched.mapsUrlCeremonia = cer.mapUrl;
                                    enriched.fotoCeremonia = cer.photoUrl;
                                }
                                setPreviewEnrichedData(enriched);
                            }
                        };
                        enrichmentTask();
                    }}>
                        Previsualizar invitación
                    </button>
                    <button type="button" className="btn-gold" onClick={handleEnviarClick} disabled={isUploading}>
                        {isUploading ? 'Enviando...' : 'Enviar Formulario'}
                    </button>
                </div>
            </form>

            {/* MODAL DE CONFIRMACIÓN DE ENVÍO */}
            {showConfirmModal && (
                <div className="confirm-modal-overlay">
                    <div className="confirm-modal-box">
                        <div className="confirm-modal-icon">✉️</div>
                        <h3>¿Confirmas que quieres mandar el formulario?</h3>
                        <p>Una vez enviado, los datos serán procesados para tu invitación personalizada.</p>
                        <div className="confirm-modal-buttons">
                            <button className="btn-verify" onClick={() => setShowConfirmModal(false)}>
                                Verificar datos
                            </button>
                            <button className="btn-confirm-yes" onClick={handleActuallyEnviar}>
                                Sí, enviar ahora
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* OVERLAY DE CARGA CON PROGRESO */}
            {isUploading && (
                <div className="uploading-overlay">
                    <div className="uploading-box">
                        <div className="spinner-gold"></div>
                        <h3>Procesando Invitación</h3>
                        <p>{uploadStatus}</p>
                    </div>
                </div>
            )}

            {showPreview && (
                <ModalPrevisualizacion
                    onClose={() => setShowPreview(false)}
                    data={{
                        ...state,
                        ...previewEnrichedData,
                        tipoInvitacion: accessData?.tipoInvitacion,
                        diseño: accessData?.plantilla || accessData?.diseño
                    }}
                    tipoEvento={tipoEvento}
                />
            )}
        </div>
    );
};

export default FormularioMaestro;
