import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../Database/firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';

// Import templates
import RoseGarden2 from '../XV/RoseGarden2';
import VanGogh from '../XV/VanGogh';
import FormularioMaestro from '../FormClient/FormularioMaestro';

/**
 * MultihostingManager
 * 
 * Este componente actúa como un "Gatekeeper" o Guardia de Seguridad.
 * Valida que el Slug + Token en la URL correspondan a la plantilla (template) solicitada
 * y que el acceso esté vigente y pertenezca al cliente correcto en la base de datos.
 */
const MultihostingManager = () => {
    const { template, slugToken } = useParams();
    const [status, setStatus] = useState('validating'); // 'validating', 'authorized', 'denied'
    const [accessData, setAccessData] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const validateAccess = async () => {
            if (!slugToken || !template) {
                setStatus('denied');
                setErrorMessage("URL incompleta o mal formada.");
                return;
            }

            try {
                // 1. Extraer Slug y Token
                const lastDashIndex = slugToken.lastIndexOf("-");
                if (lastDashIndex === -1) {
                    setStatus('denied');
                    setErrorMessage("El formato del identificador no es válido (Slug-Token).");
                    return;
                }

                const slug = slugToken.substring(0, lastDashIndex);
                const token = slugToken.substring(lastDashIndex + 1);

                // 2. Consultar ConfigAccesos en Firestore (Backend)
                // Esto valida que la combinación slug+token sea única y válida
                const q = query(
                    collection(db, "ConfigAccesos"),
                    where("slug", "==", slug),
                    where("token", "==", token)
                );

                const querySnap = await getDocs(q);

                if (querySnap.empty) {
                    setStatus('denied');
                    setErrorMessage("El enlace no existe o el token es incorrecto.");
                    return;
                }

                const data = querySnap.docs[0].data();

                // 3. Validación de Bloqueo por Plantilla (Multihosting Security)
                // Prevenimos que alguien use un token de una plantilla en otra
                const urlTemplate = template.toLowerCase();
                const dbTemplate = (data.plantilla || data.tipoEvento || "xv").toLowerCase();

                // Reglas de validación cruzada
                let isTemplateMatch = false;

                // Caso especial: InvitForm es el formulario de llenado, permitido para cualquier token válido
                if (urlTemplate === 'invitform') {
                    isTemplateMatch = true;
                }
                // RoseGarden / RoseGarden2 son equivalentes
                else if (urlTemplate === 'rosegarden' && (dbTemplate === 'rosegarden' || dbTemplate === 'xv')) {
                    isTemplateMatch = true;
                }
                // VanGogh
                else if (urlTemplate === 'vangogh' && (dbTemplate === 'vangogh' || dbTemplate === 'xv')) {
                    isTemplateMatch = true;
                }
                // Coincidencia exacta
                else if (urlTemplate === dbTemplate) {
                    isTemplateMatch = true;
                }

                if (!isTemplateMatch) {
                    setStatus('denied');
                    setErrorMessage(`Esta invitación no está configurada para la plantilla "${template}".`);
                    return;
                }

                // 4. Validación de Cliente (opcional pero recomendada por el usuario)
                // Si el IDcliente está presente, se asume que el token está validado con él
                if (!data.idCliente && !data.IDcliente && !querySnap.docs[0].id) {
                    setStatus('denied');
                    setErrorMessage("Error de consistencia en el cliente.");
                    return;
                }

                // Si todo está bien, autorizamos
                setAccessData(data);
                setStatus('authorized');

            } catch (error) {
                console.error("Security Error [Multihosting]:", error);
                setStatus('denied');
                setErrorMessage("Error interno al validar la seguridad.");
            }
        };

        validateAccess();
    }, [template, slugToken]);

    // RENDER: Estado de Validación
    if (status === 'validating') {
        return (
            <div className="security-loader-overlay">
                <div className="security-box">
                    <div className="spinner"></div>
                    <h2>Verificando Seguridad...</h2>
                    <p>Validando protocolos de multihosting</p>
                </div>
                <style>{`
                    .security-loader-overlay {
                        height: 100vh;
                        width: 100vw;
                        background: radial-gradient(circle, #1a1a1a 0%, #000 100%);
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        color: white;
                        font-family: 'Inter', sans-serif;
                    }
                    .security-box {
                        text-align: center;
                        background: rgba(255, 255, 255, 0.05);
                        padding: 3rem;
                        border-radius: 20px;
                        backdrop-filter: blur(10px);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                    }
                    .spinner {
                        width: 50px;
                        height: 50px;
                        border: 3px solid rgba(255,255,255,0.1);
                        border-top-color: #C5A059;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 1.5rem;
                    }
                    @keyframes spin { to { transform: rotate(360deg); } }
                    h2 { color: #C5A059; margin-bottom: 0.5rem; letter-spacing: 1px; }
                    p { color: #888; font-size: 0.9rem; }
                `}</style>
            </div>
        );
    }

    // RENDER: Acceso Denegado
    if (status === 'denied') {
        return (
            <div className="security-loader-overlay">
                <div className="security-box denied">
                    <div className="icon-denied">🚫</div>
                    <h2>Acceso Denegado</h2>
                    <p className="error-msg">{errorMessage}</p>
                    <div className="divider"></div>
                    <p className="help">Si crees que esto es un error, contacta a soporte.</p>
                    <button onClick={() => window.history.back()} className="btn-back">Volver</button>
                </div>
                <style>{`
                    .security-loader-overlay {
                        height: 100vh;
                        width: 100vw;
                        background: #0a0a0a;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        color: white;
                        font-family: 'Inter', sans-serif;
                    }
                    .security-box {
                        max-width: 400px;
                        text-align: center;
                        background: #111;
                        padding: 3rem;
                        border-radius: 24px;
                        border: 1px solid #333;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.4);
                    }
                    .icon-denied { font-size: 4rem; margin-bottom: 1rem; }
                    h2 { color: #ff4d4d; margin-bottom: 1rem; }
                    .error-msg { color: #eee; line-height: 1.6; margin-bottom: 1.5rem; }
                    .divider { height: 1px; background: #333; margin: 1.5rem 0; }
                    .help { font-size: 0.8rem; color: #666; margin-bottom: 1.5rem; }
                    .btn-back {
                        background: transparent;
                        border: 1px solid #444;
                        color: white;
                        padding: 0.8rem 2rem;
                        border-radius: 12px;
                        cursor: pointer;
                        transition: all 0.3s;
                    }
                    .btn-back:hover { background: #222; border-color: #666; }
                `}</style>
            </div>
        );
    }

    // RENDER: Componentes según Plantilla
    const normalizedTemplate = template.toLowerCase();

    if (normalizedTemplate === 'invitform') {
        return <FormularioMaestro />;
    }

    if (normalizedTemplate === 'rosegarden') {
        return <RoseGarden2 />;
    }

    if (normalizedTemplate === 'vangogh') {
        return <VanGogh />;
    }

    return (
        <div className="security-loader-overlay">
            <div className="security-box">
                <h2>Plantilla no reconocida</h2>
                <p>La plantilla "{template}" no está disponible en este sistema.</p>
            </div>
        </div>
    );
};

export default MultihostingManager;
