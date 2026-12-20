import React from 'react';
import RoseGarden2 from '../XV/RoseGarden2';
import VanGogh from '../XV/VanGogh'; 
import GodGarden from '../Bautizo/GodGarden';
import NuvoleBlu from '../Bautizo/NuvoleBlu';
import IframeContent from './IframeContent';

// Mapeo de componentes por diseño
const COMPONENTS_MAP = {
    'rosegarden': RoseGarden2,
    'RoseGarden': RoseGarden2,
    'vangogh': VanGogh,
    'VanGogh': VanGogh,
    'GodGarden': GodGarden,
    'godgarden': GodGarden,
    'NuvoleBlu': NuvoleBlu,
    'nuvoleblu': NuvoleBlu,
    'Nuvole Blu': NuvoleBlu,
    'nuvole-blu': NuvoleBlu,
};

const ModalPrevisualizacion = ({ onClose, data, tipoEvento }) => {
    // Buscamos tanto 'tipoInvitacion' como el antiguo 'diseño'
    const { portada, album, separadores, diseño, tipoInvitacion } = data;
    const template = tipoInvitacion || diseño || 'RoseGarden';

    // Lógica para determinar el componente de la invitación
    const getInvitationComponent = () => {
        // 1. Si hay un diseño explícito en los datos, usarlo
        if (template && COMPONENTS_MAP[template]) {
            const Component = COMPONENTS_MAP[template];
            return <Component previewData={data} />;
        }

        // Fallback para minúsculas
        if (template && COMPONENTS_MAP[template.toLowerCase()]) {
            const Component = COMPONENTS_MAP[template.toLowerCase()];
            return <Component previewData={data} />;
        }

        // 2. Lógica fallback basada en ID Cliente o Tipo
        if (tipoEvento === 'xv') return <RoseGarden2 previewData={data} />;
        if (tipoEvento === 'bautizo') return <GodGarden previewData={data} />;

        // Retornar un default genérico
        return <RoseGarden2 previewData={data} />;
    };

    const renderContent = () => {
        switch (tipoEvento) {
            case 'boda':
                return (
                    <div style={{ textAlign: 'center' }}>
                        <h3 style={{ color: '#D4AF37', fontFamily: 'serif' }}>Vista Boda: Carrusel</h3>
                        <div style={{ maxWidth: '400px', margin: '0 auto', border: '5px solid #D4AF37', padding: '10px' }}>
                            {portada[0] && <img src={portada[0].preview} alt="Portada" style={{ width: '100%' }} />}
                            <p style={{ marginTop: '10px', fontStyle: 'italic' }}>Simulando Carousel de Álbum ({album.length} fotos)</p>
                        </div>
                    </div>
                );
            case 'xv':
            case 'bautizo': // Expandir a otros tipos si tienen diseños complejos
            case 'boda_completa':
                return (
                    <div style={{ width: '100%', height: '100%' }}>
                        <IframeContent title={`Previsualización ${tipoEvento}`}>
                            {getInvitationComponent()}
                        </IframeContent>
                    </div>
                );
            default:
                return (
                    <div style={{ textAlign: 'center' }}>
                        <h3 style={{ color: '#D4AF37' }}>Previsualización General</h3>
                        {portada[0] && <img src={portada[0].preview} alt="Portada" style={{ maxWidth: '300px' }} />}
                        <p>Datos cargados correctamente.</p>
                    </div>
                );
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose} style={{
            zIndex: 9999,
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            <div
                className={(tipoEvento === 'xv' || tipoEvento === 'bautizo') ? "modal-fullscreen-isolated" : "modal-frame"}
                onClick={e => e.stopPropagation()}
                style={(tipoEvento === 'xv' || tipoEvento === 'bautizo') ? {
                    width: '100%',
                    height: '100%',
                    background: 'white',
                    overflow: 'hidden',
                    borderRadius: 0,
                    padding: 0,
                    position: 'relative'
                } : {}}
            >
                {(tipoEvento === 'xv' || tipoEvento === 'bautizo') && (
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute',
                            top: '20px',
                            right: '25px',
                            zIndex: 10001,
                            background: '#D4AF37',
                            color: 'white',
                            border: '2px solid white',
                            borderRadius: '50%',
                            width: '45px',
                            height: '45px',
                            cursor: 'pointer',
                            fontSize: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                        }}
                        title="Cerrar Previsualización"
                    >
                        &times;
                    </button>
                )}

                {(tipoEvento !== 'xv' && tipoEvento !== 'bautizo') && <span className="modal-close-icon" onClick={onClose}>&times;</span>}

                <div
                    style={(tipoEvento === 'xv' || tipoEvento === 'bautizo') ? { width: '100%', height: '100%' } : {}}
                    className={(tipoEvento === 'xv' || tipoEvento === 'bautizo') ? "iframe-container" : "modal-content"}
                >
                    {(tipoEvento !== 'xv' && tipoEvento !== 'bautizo') && (
                        <>
                            <h2 style={{ textAlign: 'center', color: '#D4AF37', fontFamily: 'serif', marginBottom: '20px' }}>Previsualización</h2>
                            <hr style={{ border: '0', borderTop: '1px solid #D4AF37', marginBottom: '20px' }} />
                        </>
                    )}

                    {renderContent()}

                    {(tipoEvento !== 'xv' && tipoEvento !== 'bautizo') && (
                        <div style={{ marginTop: '30px', textAlign: 'center' }}>
                            <button className="btn-gold" onClick={onClose}>Cerrar</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ModalPrevisualizacion;
