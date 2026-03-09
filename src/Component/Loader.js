import React from 'react';
import './Loader.css';

const Loader = () => {
    return (
        <div className="loader-container">
            <div className="loader-content">
                <div className="gold-spinner"></div>
                <h2 className="loader-text">Cargando Experiencia...</h2>
            </div>
        </div>
    );
};

export default Loader;
