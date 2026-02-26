import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import "./CanvaPhotoEditor.css";

const CanvaPhotoEditor = ({
    src,
    onSave,
    initialAjuste = { x: 0, y: 0, zoom: 1 },
    className = "",
    isCircle = true,
    alt = "Foto",
    onPhotoClick,
    externalEditMode = false,
    readOnly = false,
    isEditing = false,
    onEditEnd
}) => {
    const containerRef = useRef(null);
    const [editMode, setEditMode] = useState(externalEditMode || isEditing);

    // Normalize coordinates: if they look like pixels (> 2 or < -2), we might need to handle them,
    // but for now let's assume normalized fractions (-1 to 1) for best responsiveness.
    // Normalize coordinates: if they look like pixels (> 2 or < -2), convert to fractions
    // assuming a 300px reference if we don't know the size, or just zero them out.
    // Normalize coordinates: only if they look like pixels (> 5), convert to fractions.
    // Otherwise keep as is, assuming they are normalized fractions (-1 to 1).
    const normalize = (val) => (Math.abs(val) > 5 ? val / 300 : val);

    const [ajuste, setAjuste] = useState({
        ...initialAjuste,
        x: normalize(initialAjuste.x || 0),
        y: normalize(initialAjuste.y || 0)
    });
    const [tempAjuste, setTempAjuste] = useState(ajuste);

    // Sync with external edit props (isEditing from AlbumGrid or externalEditMode from Portada)
    useEffect(() => {
        const isActuallyEditing = (isEditing || externalEditMode) && !readOnly;

        if (isActuallyEditing) {
            if (!editMode) {
                setEditMode(true);
                setTempAjuste(ajuste);
            }
        } else if (editMode) {
            // Si el modo edición se desactiva externamente (ej. seleccionando otra foto)
            // sin haber llamado a saveChanges(), reiniciamos el encuadre visual.
            setEditMode(false);
            setTempAjuste(ajuste);
        }
    }, [isEditing, externalEditMode, readOnly, editMode, ajuste]);

    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });

    useEffect(() => {
        const normX = normalize(initialAjuste.x || 0);
        const normY = normalize(initialAjuste.y || 0);
        if (normX !== ajuste.x || normY !== ajuste.y || initialAjuste.zoom !== ajuste.zoom) {
            const newA = { ...initialAjuste, x: normX, y: normY };
            setAjuste(newA);
            setTempAjuste(newA);
        }
    }, [initialAjuste]);

    const handleMouseDown = (e) => {
        if (!editMode || readOnly) return;
        if (e.target.closest('.edit-controls')) return;

        e.preventDefault();
        e.stopPropagation();

        const container = containerRef.current;
        if (!container) return;

        setIsDragging(true);
        dragStartRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            initialX: tempAjuste.x,
            initialY: tempAjuste.y
        };
    };

    const handleMouseMove = (e) => {
        if (!isDragging || !editMode) return;
        const container = containerRef.current;
        if (!container) return;

        const dx = (e.clientX - dragStartRef.current.startX) / container.offsetWidth;
        const dy = (e.clientY - dragStartRef.current.startY) / container.offsetHeight;

        setTempAjuste(prev => ({
            ...prev,
            x: dragStartRef.current.initialX + dx,
            y: dragStartRef.current.initialY + dy
        }));
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleZoomChange = (e) => {
        const newZoom = parseFloat(e.target.value);
        setTempAjuste(prev => ({ ...prev, zoom: newZoom }));
    };

    const saveChanges = (e) => {
        if (e) e.stopPropagation();
        setAjuste(tempAjuste);
        setEditMode(false);
        if (onSave) onSave(tempAjuste);
        if (onEditEnd) onEditEnd();
    };

    const cancelChanges = (e) => {
        if (e) e.stopPropagation();
        setTempAjuste(ajuste);
        setEditMode(false);
        if (onEditEnd) onEditEnd();
    };

    useEffect(() => {
        if (editMode && isDragging) {
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
        }
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [editMode, isDragging]);

    // Touch support
    const handleTouchStart = (e) => {
        if (!editMode || readOnly) return;
        if (e.target.closest('.edit-controls')) return;

        const container = containerRef.current;
        if (!container) return;

        setIsDragging(true);
        const touch = e.touches[0];
        dragStartRef.current = {
            startX: touch.clientX,
            startY: touch.clientY,
            initialX: tempAjuste.x,
            initialY: tempAjuste.y
        };
    };

    const handleTouchMove = (e) => {
        if (!isDragging || !editMode) return;
        const container = containerRef.current;
        if (!container) return;

        const touch = e.touches[0];
        const dx = (touch.clientX - dragStartRef.current.startX) / container.offsetWidth;
        const dy = (touch.clientY - dragStartRef.current.startY) / container.offsetHeight;

        setTempAjuste(prev => ({
            ...prev,
            x: dragStartRef.current.initialX + dx,
            y: dragStartRef.current.initialY + dy
        }));
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
    };

    const handleContainerClick = (e) => {
        if (editMode) return;
        if (onPhotoClick) {
            e.stopPropagation();
            onPhotoClick(e);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`canva-photo-container ${editMode ? "edit-mode" : ""} ${isCircle ? "is-circle" : ""} ${className}`}
            onClick={handleContainerClick}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <div className="mask-wrapper">
                <img
                    src={src}
                    alt={alt}
                    className="canva-img"
                    style={{
                        transform: `translate(${tempAjuste.x * 100}%, ${tempAjuste.y * 100}%) scale(${tempAjuste.zoom})`,
                        cursor: editMode ? "move" : "default",
                        objectFit: "cover"
                    }}
                />
                {editMode && <div className="overlay-outside"></div>}
            </div>

            {editMode && createPortal(
                <div className="edit-controls"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                >
                    <div className="zoom-slider-container">
                        <span>-</span>
                        <input
                            type="range"
                            min="0.1"
                            max="5"
                            step="0.05"
                            value={tempAjuste.zoom}
                            onChange={handleZoomChange}
                        />
                        <span>+</span>
                    </div>
                    <div className="action-buttons">
                        <button className="cancel-btn" onClick={cancelChanges}>Cancelar</button>
                        <button className="save-btn" onClick={saveChanges}>Listo</button>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default CanvaPhotoEditor;
