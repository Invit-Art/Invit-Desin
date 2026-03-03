import React, { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import CanvaPhotoEditor from '../Component/CanvaPhotoEditor';
import './FormClient.css';

const AlbumGrid = ({ images, gridState, onGridChange, onRemoveThumbnail, onAddThumbnail, onEditingModeChange }) => {
    const [localGrid, setLocalGrid] = useState(gridState || Array(9).fill(null));
    const [thumbnails, setThumbnails] = useState(images || []);
    const [isEditingMode, setIsEditingMode] = useState(false); // Global edit mode state
    const [editingIndex, setEditingIndex] = useState(null); // Track which specific image is being edited
    const fileInputRef = useRef(null);

    useEffect(() => { setThumbnails(images); }, [images]);
    useEffect(() => { if (gridState) setLocalGrid(gridState); }, [gridState]);

    // Notificar al padre cuando cambia el modo edición
    useEffect(() => {
        if (onEditingModeChange) {
            onEditingModeChange(isEditingMode);
        }
    }, [isEditingMode, onEditingModeChange]);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const currentCount = localGrid.filter(x => x !== null).length + thumbnails.length;
        const totalMax = 9;
        const remaining = totalMax - currentCount;

        if (remaining <= 0) {
            alert(`Solo se permiten ${totalMax} fotos.`);
            e.target.value = '';
            return;
        }

        let filesToProcess = files;
        if (files.length > remaining) {
            alert(`Solo se permiten ${totalMax} fotos.`);
            filesToProcess = files.slice(0, remaining);
        }

        filesToProcess.forEach(file => {
            const preview = URL.createObjectURL(file);
            onAddThumbnail('albumRaw', {
                file,
                preview
            });
        });
        e.target.value = '';
    };

    const handleDragEnd = (result) => {
        if (!result.destination) return;
        const { source, destination } = result;

        // Reordenar miniaturas
        if (source.droppableId === 'thumbnails' && destination.droppableId === 'thumbnails') {
            const newThumbnails = Array.from(thumbnails);
            const [reorderedItem] = newThumbnails.splice(source.index, 1);
            newThumbnails.splice(destination.index, 0, reorderedItem);
            setThumbnails(newThumbnails);
            onGridChange(localGrid, newThumbnails);
            return;
        }

        // De miniaturas a Grid
        if (source.droppableId === 'thumbnails' && destination.droppableId.startsWith('slot-')) {
            const slotIndex = parseInt(destination.droppableId.split('-')[1]);
            if (localGrid[slotIndex]) return;

            const newThumbnails = Array.from(thumbnails);
            const [selectedImg] = newThumbnails.splice(source.index, 1);
            const newGrid = [...localGrid];
            newGrid[slotIndex] = selectedImg;

            setLocalGrid(newGrid);
            setThumbnails(newThumbnails);
            onGridChange(newGrid, newThumbnails);
            return;
        }

        // Entre slots del grid
        if (source.droppableId.startsWith('slot-') && destination.droppableId.startsWith('slot-')) {
            const sourceIndex = parseInt(source.droppableId.split('-')[1]);
            const destIndex = parseInt(destination.droppableId.split('-')[1]);
            if (sourceIndex === destIndex) return;

            const newGrid = [...localGrid];
            const temp = newGrid[destIndex];
            newGrid[destIndex] = newGrid[sourceIndex];
            newGrid[sourceIndex] = temp;

            setLocalGrid(newGrid);
            onGridChange(newGrid, thumbnails);
            return;
        }

        // Del grid a miniaturas
        if (source.droppableId.startsWith('slot-') && destination.droppableId === 'thumbnails') {
            const sourceIndex = parseInt(source.droppableId.split('-')[1]);
            const imgToReturn = localGrid[sourceIndex];
            const newGrid = [...localGrid];
            newGrid[sourceIndex] = null;
            const newThumbnails = [...thumbnails, imgToReturn];

            setLocalGrid(newGrid);
            setThumbnails(newThumbnails);
            onGridChange(newGrid, newThumbnails);
        }
    };

    const removeFromGrid = (index) => {
        const img = localGrid[index];
        if (!img) return;
        const newGrid = [...localGrid];
        newGrid[index] = null;
        const newThumbnails = [...thumbnails, img];
        setLocalGrid(newGrid);
        setThumbnails(newThumbnails);
        onGridChange(newGrid, newThumbnails);
    };

    const updateImageInGrid = (index, newData) => {
        const newGrid = [...localGrid];
        newGrid[index] = newData;
        setLocalGrid(newGrid);
        onGridChange(newGrid, thumbnails);
    };

    return (
        <div className="album-grid-container v2">
            <DragDropContext onDragEnd={handleDragEnd} disableInteractiveElementBlocking={true}>
                <div className="album-layout">
                    {/* Columna Lateral Unificada */}
                    <div className="thumbnails-column">
                        <h4 className="column-title">Fotos Disponibles</h4>

                        <div className="custom-file-upload album-upload-btn">
                            <input
                                type="file"
                                accept="image/*"
                                multiple={true}
                                onChange={handleFileChange}
                                style={{ display: 'none' }}
                                id="album-file-input"
                                ref={fileInputRef}
                            />
                            <label htmlFor="album-file-input" className="btn-upload-custom small">
                                + Agregar Fotos
                            </label>
                        </div>

                        <Droppable droppableId="thumbnails" direction="horizontal">
                            {(provided) => (
                                <div className="thumbnails-list horizontal" ref={provided.innerRef} {...provided.droppableProps}>
                                    {thumbnails.map((img, index) => (
                                        <Draggable key={`${img.file.name} -${index} `} draggableId={`thumb - ${index} `} index={index}>
                                            {(provided) => (
                                                <div className="thumb-item-v2 no-controls" ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                                                    <img src={img.preview} alt="preview" />
                                                    <button type="button" className="thumb-del-overlay" onClick={(e) => { e.stopPropagation(); onRemoveThumbnail(index); }}>×</button>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                    {thumbnails.length === 0 && localGrid.filter(x => x).length === 0 && (
                                        <p className="empty-text">Usa el botón de arriba para subir fotos</p>
                                    )}
                                </div>
                            )}
                        </Droppable>
                    </div>

                    {/* Grid Estilo Galeria.js */}
                    <div className="grid-main">
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '12px',
                            marginBottom: '20px',
                            width: '100%'
                        }}>
                            <h4 className="column-title" style={{
                                margin: 0,
                                width: '100%',
                                whiteSpace: 'normal',
                                lineHeight: '1.4'
                            }}>
                                Diseño de Galería (Arrastra aquí tus fotos)
                            </h4>
                            <button
                                type="button"
                                className="boton-editar-galeria"
                                onClick={() => {
                                    if (isEditingMode) {
                                        // Saliendo del modo edición, limpiar editingIndex
                                        setEditingIndex(null);
                                    }
                                    setIsEditingMode(!isEditingMode);
                                }}
                                style={{
                                    background: isEditingMode ? '#ff4757' : '#2ed573',
                                    color: 'white',
                                    border: 'none',
                                    padding: '16px 20px', /* Mas largo y ancho */
                                    borderRadius: '35px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '13px',
                                    boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                                    zIndex: 10,
                                    position: 'relative',
                                    transition: 'all 0.3s ease',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1.5px',
                                    width: '100%', /* A lo largo horizontal */
                                    maxWidth: '500px',
                                    textAlign: 'center'
                                }}
                            >
                                {isEditingMode ? "✓ Guardar y Terminar Edición" : "✎ Editar Posiciones del Álbum"}
                            </button>
                        </div>
                        <div className="galeria-layout-grid">
                            {localGrid.map((slot, index) => (
                                <Droppable key={index} droppableId={`slot-${index}`}>
                                    {(provided, snapshot) => (
                                        <div
                                            className={`galeria-slot slot-${index + 1} ${snapshot.isDraggingOver ? 'is-over' : ''} ${slot ? 'has-content' : 'is-empty'} ${editingIndex === index ? 'is-editing' : ''}`}
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                        >
                                            {slot ? (
                                                <Draggable draggableId={`grid-item-${index}`} index={0} isDragDisabled={editingIndex === index || isEditingMode}>
                                                    {(provided) => {
                                                        const isCurrentlyEditing = editingIndex === index;
                                                        return (
                                                            <div
                                                                className="slotted-content"
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...(isCurrentlyEditing ? {} : provided.dragHandleProps)}
                                                            >
                                                                <div className="photo-editor-wrapper" style={{ width: '100%', height: '100%', position: 'relative' }}>
                                                                    <CanvaPhotoEditor
                                                                        src={slot.preview}
                                                                        isCircle={false}
                                                                        readOnly={!isEditingMode}
                                                                        isEditing={editingIndex === index}
                                                                        initialAjuste={slot.ajuste || { x: 0, y: 0, zoom: 1 }}
                                                                        onSave={(nuevoAjuste) => {
                                                                            updateImageInGrid(index, { ...slot, ajuste: nuevoAjuste });
                                                                            setEditingIndex(null); // Terminar edición al guardar
                                                                        }}
                                                                        onEditEnd={() => setEditingIndex(null)}
                                                                        onPhotoClick={() => {
                                                                            if (isEditingMode) {
                                                                                // En modo edición, empezar a editar esta foto específica
                                                                                setEditingIndex(index);
                                                                            }
                                                                        }}
                                                                    />
                                                                    {editingIndex !== index && (
                                                                        <div className="slot-actions" style={{ position: 'absolute', top: '5px', right: '5px', display: 'flex', gap: '5px', zIndex: 20 }}>
                                                                            <button
                                                                                type="button"
                                                                                className="slot-delete-btn"
                                                                                onClick={() => removeFromGrid(index)}
                                                                                style={{ position: 'static', background: 'rgba(255,255,255,0.9)', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', color: 'red', fontWeight: 'bold', fontSize: '16px', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
                                                                                ×
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )
                                                    }
                                                    }
                                                </Draggable>
                                            ) : (
                                                <span className="slot-index">{index + 1}</span>
                                            )}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            ))}
                        </div>
                    </div>
                </div>
            </DragDropContext>
        </div>
    );
};

export default AlbumGrid;
