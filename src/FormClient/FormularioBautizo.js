import React from 'react';
import { SectionHeader, FormInput, ImageUploadSection, CheckboxGroup } from './SeccionesCompartidas';

const FormularioBautizo = ({ state, handleChange, handleBlur, handleImageAdd, handleImageRemove, handleImageUpdate }) => {
    return (
        <div className="form-flow">
            <section>
                <SectionHeader title="Datos del Bautizo" subtitle="Información del Sacramento" />

                <FormInput
                    label="Nombre del Niño(a)"
                    name="nombreNino"
                    placeholder="Nombre completo"
                    description="Como aparecerá en la invitación"
                    required
                    value={state.nombreNino}
                    onChange={handleChange}
                />
            </section>

            {/* MARK: Familia */}
            <section>
                <SectionHeader title="Datos de la familia" subtitle="Nombre(s) de los padres y padrinos" />

                <div className="form-grid">
                    <FormInput
                        label="Nombre del Padre"
                        name="padresbaby"
                        placeholder="Ingrese el nombre del padre"
                        value={state.padresbaby}
                        onChange={handleChange}
                    />
                    <FormInput
                        label="Nombre de la Madre"
                        name="madresbaby"
                        placeholder="Ingrese el nombre de la madre"
                        value={state.madresbaby}
                        onChange={handleChange}
                    />
                </div>

                <div style={{ marginTop: '20px' }}>
                    <CheckboxGroup
                        label="¿Desea incluir nombres de los padrinos?"
                        name="mostrarPadrinos"
                        checked={state.mostrarPadrinos}
                        onChange={handleChange}
                    />

                    {state.mostrarPadrinos && (
                        <div className="form-sub-group">
                            <FormInput
                                label="Nombre del Padrino"
                                name="padrinobaby"
                                placeholder="Ingrese el nombre del padrino"
                                value={state.padrinobaby}
                                onChange={handleChange}
                            />
                            <FormInput
                                label="Nombre de la Madrina"
                                name="madrinababy"
                                placeholder="Ingrese el nombre de la madina"
                                value={state.madrinababy}
                                onChange={handleChange}
                            />
                        </div>
                    )}
                </div>
            </section>

            {/* MARK: CEREMONIA Y EVENTOS --- */}
            <section id="evento-section">
                <SectionHeader title="Misa y Recepción" subtitle="Detalles de los lugares y horarios" />

                <CheckboxGroup
                    label="¿La misa será en el mismo lugar que el festejo?"
                    name="ceremoniaMismoLugar"
                    checked={state.ceremoniaMismoLugar}
                    onChange={handleChange}
                />

                {!state.ceremoniaMismoLugar && (
                    <CheckboxGroup
                        label="Agregar dirección de la misa (Ceremonia)"
                        name="mostrarCeremonia"
                        checked={state.mostrarCeremonia}
                        onChange={handleChange}
                    />
                )}

                {(state.mostrarCeremonia || state.ceremoniaMismoLugar) && (
                    <div className="form-sub-group">
                        {!state.ceremoniaMismoLugar ? (
                            <>
                                <FormInput label="Nombre de la Iglesia / Parroquia" name="lugarCeremonia" placeholder="Ej: Parroquia de San Juan" value={state.lugarCeremonia} onChange={handleChange} required />
                                <FormInput label="Fecha y Hora de la Misa" type="datetime-local" name="fechaCeremonia" value={state.fechaCeremonia} onChange={handleChange} required />
                                <FormInput
                                    label="URL del Lugar de la Misa (Maps)"
                                    name="urlCeremonia"
                                    placeholder="https://maps.app.goo.gl/..."
                                    value={state.urlCeremonia}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    description="Por favor, asegúrese de ingresar la URL exacta de la iglesia."
                                />
                            </>
                        ) : (
                            <div style={{ background: 'rgba(197, 160, 89, 0.05)', padding: '15px', borderRadius: '8px', border: '1px dashed #C5A059', marginBottom: '20px' }}>
                                <p style={{ color: '#C5A059', fontWeight: 'bold', margin: 0, fontSize: '0.9rem' }}>La misa se llevará a cabo en el lugar del festejo.</p>
                                <div style={{ marginTop: '15px' }}>
                                    <FormInput
                                        label="Hora de la Misa"
                                        type="time"
                                        name="horaCeremoniaMismoLugar"
                                        value={state.horaCeremoniaMismoLugar}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
                <h4 className="form-subtitle-inner" style={{ marginTop: '20px' }}>Evento (Recepción)</h4>

                <FormInput
                    label="Lugar del Evento"
                    name="lugarEvento"
                    placeholder="Ej: Jardín de eventos"
                    required
                    value={state.lugarEvento}
                    onChange={handleChange}
                />
                <FormInput
                    label="Fecha y Hora del Evento"
                    type="datetime-local"
                    name="fechaEvento"
                    required
                    value={state.fechaEvento}
                    onChange={handleChange}
                />
                <FormInput
                    label="URL del Lugar del Evento (Maps)"
                    name="urlEvento"
                    placeholder="https://maps.app.goo.gl/..."
                    value={state.urlEvento}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    description="Ingrese la ubicación exacta del salón o jardín."
                />
            </section>

            <section>
                <SectionHeader title="Álbum & Fotos" subtitle="Fotografías" />

                <ImageUploadSection
                    title="Foto Principal del Niño(a)"
                    max={1}
                    imagenes={state.portada}
                    onAdd={handleImageAdd}
                    onRemove={handleImageRemove}
                    onUpdate={handleImageUpdate}
                    name="portada"
                    description="Esta foto es la cara de tu invitación. Después de subirla, presiona 'Ajustar Encuadre' para centrarla dentro del círculo."
                />

                <ImageUploadSection
                    title="Galería de Fotos (Álbum)"
                    description="Suba hasta 9 fotos para la galería."
                    max={9}
                    imagenes={state.album}
                    onAdd={handleImageAdd}
                    onRemove={handleImageRemove}
                    onUpdate={handleImageUpdate}
                    name="album"
                />
            </section>
        </div>
    );
};

export default FormularioBautizo;

