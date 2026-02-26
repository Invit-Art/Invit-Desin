import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../Firebase";
import "../../XV/RoseGarden.css";
import imagenes from "../../assets/imagenes";

// Componente Ubicacion reutilizado de RoseGarden2
const Ubicacion = ({ titulo, direccion, hora, imagen, link }) => (
    <div className="rosegarden-theme">
        <a className="ubicacion" href={link} target="_blank" rel="noopener noreferrer">
            <div>
                {imagen && <img className="foto aparecer" src={imagen} alt={`Ubicación: ${titulo}`} />}
                <p className="lugar">{titulo}</p>
                <span className="direccion">{direccion}</span>
                {hora && <span className="hora aparecer">{hora}</span>}
                <div className="boton aparecer">Ir al Mapa</div>
            </div>
        </a>
    </div>
);

const Separador3 = () => (
    <div className="icono-inv" data-icono="ornamento3"
        style={{
            marginTop: "5%",
            marginBottom: "5%",
            width: "85%",
            marginLeft: "auto",
            marginRight: "auto",
            maskImage: `url(${imagenes.ornamento3})`,
            WebkitMaskImage: `url(${imagenes.ornamento3})`
        }}
    ></div>
);

const ApiLocations = () => {
    const { id } = useParams();
    const [eventData, setEventData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Estado para datos enriquecidos (desde nuestra Cloud Function)
    const [enrichedCeremonia, setEnrichedCeremonia] = useState(null);
    const [enrichedEvento, setEnrichedEvento] = useState(null);

    useEffect(() => {
        const fetchEventData = async () => {
            if (!id) {
                setError("ID de invitación no proporcionado.");
                setLoading(false);
                return;
            }

            try {
                // 1. Obtener datos básicos de Firestore
                let data = null;
                const coleccionesAProbado = [
                    "invitaciones",
                    "Form_XV",
                    "Form_Bodas",
                    "Form_Bautizos",
                    "Form_Cumpleanos",
                    "Form_BabyShower"
                ];

                for (const col of coleccionesAProbado) {
                    try {
                        const docRef = doc(db, col, id);
                        const docSnap = await getDoc(docRef);
                        if (docSnap.exists()) {
                            data = docSnap.data();
                            console.log(`[ApiLocations] Documento encontrado en colección: ${col}`);
                            break;
                        }
                    } catch (e) {
                        console.warn(`[ApiLocations] No se encontró en ${col}:`, e.message);
                    }
                }

                if (!data) {
                    setError("Invitación no encontrada en ninguna de nuestras bases de datos actuales.");
                    setLoading(false);
                    return;
                }

                setEventData(data);

                // 2. Enriquecer datos usando nuestra Cloud Function (/api/search)

                // Función auxiliar para buscar detalles si faltan o si queremos la foto segura
                const enrichData = async (lugar, direccionOriginal, fotoOriginal, mapsUrlOriginal) => {
                    if (!lugar) return null;

                    // Si ya tenemos todo y es una URL directa de foto, usamos lo que tenemos
                    if (direccionOriginal && fotoOriginal && !fotoOriginal.startsWith("/")) {
                        return {
                            name: lugar,
                            address: direccionOriginal,
                            photoUrl: fotoOriginal,
                            mapUrl: mapsUrlOriginal || "#"
                        };
                    }

                    // Si falta algo o queremos foto segura, buscamos en el backend
                    try {
                        const response = await fetch(`/api/search?q=${encodeURIComponent(lugar)}&url=${encodeURIComponent(mapsUrlOriginal || "")}`);
                        if (response.ok) {
                            const result = await response.json();
                            return {
                                name: result.name || lugar,
                                address: result.address || direccionOriginal, // Preferimos la address oficial
                                photoUrl: result.photoUrl || fotoOriginal || imagenes.Salon22, // Foto proxy o original o default
                                mapUrl: result.mapUrl || mapsUrlOriginal || "#"
                            };
                        }
                    } catch (err) {
                        console.error("Error searching place details:", err);
                    }

                    // Fallback a datos originales si falla la búsqueda
                    return {
                        name: lugar,
                        address: direccionOriginal,
                        photoUrl: fotoOriginal || imagenes.Salon22,
                        mapUrl: mapsUrlOriginal || "#"
                    };
                };

                // Enriquecer Ceremonia
                if (data.lugarCeremonia) {
                    enrichData(
                        data.lugarCeremonia,
                        data.direccionCeremonia,
                        data.fotoCeremonia,
                        data.mapsUrlCeremonia
                    ).then(setEnrichedCeremonia);
                }

                // Enriquecer Evento
                if (data.lugarEvento) {
                    enrichData(
                        data.lugarEvento,
                        data.direccionEvento,
                        data.fotoEvento,
                        data.mapsUrlEvento
                    ).then(setEnrichedEvento);
                }

            } catch (err) {
                console.error("Error fetching invitation:", err);
                setError("Error al cargar los detalles.");
            } finally {
                setLoading(false);
            }
        };

        fetchEventData();
    }, [id]);

    if (loading) return <div className="rosegarden-theme"><h2 style={{ textAlign: 'center', marginTop: '100px' }}>Cargando...</h2></div>;
    if (error) return <div className="rosegarden-theme"><h2 style={{ textAlign: 'center', marginTop: '100px', color: 'red' }}>{error}</h2></div>;
    if (!eventData) return null;

    return (
        <div className="rosegarden-theme">
            <div className="contenido fondoEleganteXV" style={{ backgroundImage: `url(${imagenes.FondRose})`, minHeight: '100vh', paddingBottom: '50px' }}>

                <h1 className="ith2" style={{ paddingTop: '50px' }}>Detalles del Evento</h1>
                <Separador3 />

                {/* Sección Ceremonia */}
                {(eventData.lugarCeremonia || enrichedCeremonia) && (
                    <>
                        <h2 className="ith2">Ceremonia Religiosa</h2>
                        <div style={{ padding: '0 20px' }}>
                            <Ubicacion
                                titulo={enrichedCeremonia?.name || eventData.lugarCeremonia}
                                direccion={enrichedCeremonia?.address || eventData.direccionCeremonia}
                                hora={eventData.horaCeremonia || ""}
                                imagen={enrichedCeremonia?.photoUrl || imagenes.iglesia}
                                link={enrichedCeremonia?.mapUrl || eventData.mapsUrlCeremonia || "#"}
                            />
                        </div>
                        <Separador3 />
                    </>
                )}

                {/* Sección Recepción/Evento */}
                {(eventData.lugarEvento || enrichedEvento) && (
                    <>
                        <h2 className="ith2">Recepción</h2>
                        <div style={{ padding: '0 20px' }}>
                            <Ubicacion
                                titulo={enrichedEvento?.name || eventData.lugarEvento}
                                direccion={enrichedEvento?.address || eventData.direccionEvento}
                                hora={eventData.horaEvento || ""}
                                imagen={enrichedEvento?.photoUrl || imagenes.Salon22}
                                link={enrichedEvento?.mapUrl || eventData.mapsUrlEvento || "#"}
                            />
                        </div>
                    </>
                )}

                <div style={{ height: '50px' }}></div>
            </div>
        </div>
    );
};

export default ApiLocations;
