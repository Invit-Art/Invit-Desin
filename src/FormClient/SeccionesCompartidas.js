import React, { useState } from 'react';
import CanvaPhotoEditor from '../Component/CanvaPhotoEditor';
import imagenes from '../assets/imagenes';

export const SectionHeader = ({ title, subtitle }) => (
    <div className="section-header">
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
);

export const CheckboxGroup = ({ label, name, checked, onChange, description }) => (
    <div className="form-group">
        <div className="checkbox-group" onClick={() => onChange({ target: { name, type: 'checkbox', checked: !checked } })}>
            <input
                type="checkbox"
                name={name}
                checked={checked}
                onChange={onChange}
            />
            <span className="checkbox-label">{label}</span>
        </div>
        {description && <p>{description}</p>}
    </div>
);

export const FormInput = ({ label, type = "text", name, value, onChange, placeholder, required, description, onBlur }) => (
    <div className="form-group">
        <span>{label}</span>
        {description && <p>{description}</p>}
        <input
            className="form-input"
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
        />
    </div>
);

export const FormSelect = ({ label, name, value, onChange, options, description, required }) => (
    <div className="form-group">
        <span>{label}</span>
        {description && <p>{description}</p>}
        <select
            className="form-input"
            name={name}
            value={value}
            onChange={onChange}
            required={required}
        >
            <option value="">Seleccione una opción...</option>
            {options.map((opt, i) => (
                <option key={i} value={opt.value}>{opt.label}</option>
            ))}
        </select>
    </div>
);

export const ImageUploadSection = ({ title, max, imagenes: imagenesProp, onAdd, onRemove, name, description, totalActual, onUpdate }) => {
    const fileInputRef = React.useRef(null);
    const [editModeIndex, setEditModeIndex] = useState(null);

    const handleFileChange = (e) => {
        let files = Array.from(e.target.files);
        const currentCount = totalActual !== undefined ? totalActual : imagenesProp.length;
        const remaining = max - currentCount;

        if (remaining <= 0) {
            alert(`Solo se permiten ${max} fotos.`);
            e.target.value = ''; // Reset
            return;
        }

        if (files.length > remaining) {
            alert(`Solo se permiten ${max} fotos.`);
            files = files.slice(0, remaining);
        }

        files.forEach((file, i) => {
            const preview = URL.createObjectURL(file);
            onAdd(name, {
                file,
                preview,
                pos: currentCount + i + 1
            });
        });

        // Reset input para permitir volver a seleccionar los mismos archivos si se desea
        e.target.value = '';
    };

    return (
        <div className="form-group" id={`upload-section-${name}`}>
            <span className="label-title">{title} (Máx {max})</span>
            {description && <p>{description}</p>}

            <div className="custom-file-upload">
                <input
                    type="file"
                    accept="image/*"
                    multiple={max > 1}
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    id={`file-${name}`}
                    ref={fileInputRef}
                />
                <label htmlFor={`file-${name}`} className="btn-upload-custom">
                    Seleccionar Imágenes
                </label>
            </div>

            <div className={`upload-preview-container ${name === 'portada' ? 'portada-mode' : ''}`}>
                {imagenesProp.map((img, i) => (
                    <div key={i} className="preview-box">
                        {name === 'portada' ? (
                            <div className="portada-preview-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', overflow: 'visible' }}>
                                <div className="circle-frame" style={{ width: '180px', height: '180px', marginBottom: '40px', position: 'relative', zIndex: 10 }}>
                                    <CanvaPhotoEditor
                                        src={img.preview}
                                        isCircle={true}
                                        initialAjuste={img.ajuste || { x: 0, y: 0, zoom: 1 }}
                                        onSave={(nuevoAjuste) => {
                                            onUpdate(name, i, { ...img, ajuste: nuevoAjuste });
                                            setEditModeIndex(null);
                                        }}
                                        onEditEnd={() => setEditModeIndex(null)}
                                        externalEditMode={editModeIndex === i}
                                        readOnly={false}
                                    />
                                    <img
                                        src={imagenes.AroFlor}
                                        alt="Aro decorativo"
                                        style={{
                                            position: 'absolute',
                                            borderRadius: '50%',
                                            width: '135%',
                                            height: '135%',
                                            objectFit: 'contain',
                                            transform: 'rotate(340deg)',
                                            left: '-21%',
                                            top: '-14%',
                                            pointerEvents: 'none',
                                            zIndex: 1500
                                        }}
                                    />
                                </div>
                                <div className="btn-group-edit" style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        type="button"
                                        className="btn-outline-gold"
                                        style={{ fontSize: '0.8rem', padding: '5px 15px' }}
                                        onClick={() => setEditModeIndex(i)} // Triggers externalEditMode={true}
                                    >
                                        📷 Ajustar Encuadre
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-remove-alt"
                                        style={{ color: 'var(--error)', background: 'none', border: '1px solid var(--error)', borderRadius: '20px', padding: '5px 15px', fontSize: '0.8rem' }}
                                        onClick={() => onRemove(name, i)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <img src={img.preview} alt={`Upload ${i}`} />
                                <button type="button" className="remove-btn" onClick={() => onRemove(name, i)}>&times;</button>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
