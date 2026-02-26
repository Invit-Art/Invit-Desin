import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const IframeContent = ({ children, title }) => {
    const [contentRef, setContentRef] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false); // New state for loading
    const mountNode = contentRef?.contentWindow?.document?.body;

    useEffect(() => {
        if (!contentRef) return;
        const doc = contentRef.contentWindow.document;

        // 1. Limpiar head previo si hay re-renders
        doc.head.innerHTML = '';

        // 2. Copiar estilos con fragmento para eficiencia
        const fragment = doc.createDocumentFragment();
        const styles = document.head.querySelectorAll('style, link[rel="stylesheet"]');

        styles.forEach(style => {
            const clone = style.cloneNode(true);
            // Si es un link, podemos forzar que se cargue con prioridad alta si es crítico
            fragment.appendChild(clone);
        });
        doc.head.appendChild(fragment);

        // Reset de márgenes en el body del iframe
        doc.body.style.margin = '0';
        doc.body.style.padding = '0';
        doc.body.style.overflowX = 'hidden';
        doc.body.style.background = 'white';

        // Marcamos como cargado
        const timer = setTimeout(() => setIsLoaded(true), 100);
        return () => clearTimeout(timer);
    }, [contentRef]);

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            {!isLoaded && (
                <div className="loading-preview" style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'white', // Or a background color that matches your app
                    zIndex: 10, // Ensure it's above the iframe
                    transition: 'opacity 0.3s ease-in-out'
                }}>
                    <div className="spinner-gold"></div> {/* Assuming this is a CSS spinner */}
                    <span className="loading-text" style={{ marginTop: '10px', color: '#333' }}>Cargando diseño...</span>
                </div>
            )}
            <iframe
                title={title}
                ref={setContentRef}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    opacity: isLoaded ? 1 : 0,
                    transition: 'opacity 0.3s ease-in-out'
                }}
            >
                {mountNode && createPortal(children, mountNode)}
            </iframe>
        </div>
    );
};

export default IframeContent;
