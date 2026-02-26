import React from 'react';
import { SectionHeader, FormInput, ImageUploadSection, CheckboxGroup } from './SeccionesCompartidas';

const FormularioCumple = ({ state, handleChange, handleBlur, handleImageAdd, handleImageRemove }) => {
    return (
        <div className="form-flow">
            {/* --- DATOS PRINCIPALES --- */}
            <section id="datos-cumple">
                <SectionHeader title="Datos de Cumpleaños" subtitle="Información general de la invitación" />

                <FormInput label="Nombre del Festejado(a)" name="nombreFestejado" placeholder="Ingrese nombre del festejado" description="Este es el nombre que aparecerá en la invitación" required value={state.nombreFestejado} onChange={handleChange} />
                <FormInput label="Edad a Cumplir" type="number" name="edadCumple" placeholder="Ingrese edad a cumplir" description="Este es el que aparecerá en la invitación" required value={state.edadCumple} onChange={handleChange} />
            </section>

            {/* --- EVENTO --- */}
            <section id="evento-cumple">
                <SectionHeader title="Ceremonia y Eventos" subtitle="Detalles de los lugares y horarios" />

                <FormInput label="Nombre del lugar del Evento" name="lugarEvento" placeholder="Salón de Eventos El Jardín" required value={state.lugarEvento} onChange={handleChange} />
                <FormInput label="Fecha y Hora del evento" type="datetime-local" name="fechaEvento" required value={state.fechaEvento} onChange={handleChange} />
                <FormInput label="URL del Lugar del Evento (Maps)" name="urlEvento" placeholder="https://maps.app.goo.gl/..." value={state.urlEvento} onChange={handleChange} onBlur={handleBlur} />
                <FormInput label="Notas adicionales sobre el lugar" name="lugarEventoNota" placeholder="Ej: La ceremonia será en el mismo lugar..." value={state.lugarEventoNota} onChange={handleChange} />

                <CheckboxGroup
                    label="Agregar lugar de la ceremonia"
                    name="mostrarCeremonia"
                    checked={state.mostrarCeremonia}
                    onChange={handleChange}
                />

                {state.mostrarCeremonia && (
                    <div className="form-sub-group">
                        <FormInput
                            label="Nombre del lugar de la ceremonia"
                            name="lugarCeremonia"
                            placeholder="Parroquia de San Pedro"
                            value={state.lugarCeremonia}
                            onChange={handleChange}
                            required
                        />
                        <FormInput label="Fecha y Hora de la ceremonia" type="datetime-local" name="fechaCeremonia" required value={state.fechaCeremonia} onChange={handleChange} />
                        <FormInput label="URL de la Ceremonia (Maps)" name="urlCeremonia" placeholder="https://maps.app.goo.gl/..." value={state.urlCeremonia} onChange={handleChange} onBlur={handleBlur} />
                    </div>
                )}
            </section>

            {/* --- MULTIMEDIA --- */}
            <section id="fotos-cumple">
                <SectionHeader title="Álbum y Fotos" subtitle="Sube las imágenes que lucirán en tu invitación" />

                <ImageUploadSection title="Foto de Portada" max={1} imagenes={state.portada} onAdd={handleImageAdd} onRemove={handleImageRemove} name="portada" />
            </section>

            {/* --- ASISTENCIA --- */}
            <section id="confirmacion-cumple">
                <SectionHeader title="Asistencia" subtitle="Gestión de confirmaciones por WhatsApp" />

                <CheckboxGroup
                    label="¿Desea recibir confirmaciones por WhatsApp?"
                    name="confirmacionWhatsApp"
                    checked={state.confirmacionWhatsApp}
                    onChange={handleChange}
                />

                {state.confirmacionWhatsApp && (
                    <div className="form-sub-group">
                        <FormInput label="Número de WhatsApp para confirmaciones" type="text" name="telefonoConfirmacion" placeholder="Ej: +52 55 1234 5678" value={state.telefonoConfirmacion} onChange={handleChange} required />
                        <FormInput label="Día límite de Confirmaciones" type="datetime-local" name="diaConfirmacion" description="Fecha máxima para confirmar asistencia" value={state.diaConfirmacion} onChange={handleChange} required />
                    </div>
                )}
            </section>

            {/* --- FRASES --- */}
            <section id="frases-cumple">
                <SectionHeader title="Frases Motivadoras" subtitle="Agrega un toque inspirador" />
                <CheckboxGroup label="¿Desea agregar frases motivadoras?" name="incluirFrases" checked={state.incluirFrases} onChange={handleChange} />

                {state.incluirFrases && (
                    <div className="form-sub-group">
                        <FormInput label="Frase 1" name="frase1" placeholder="Ej: Un año más de vida..." value={state.frase1} onChange={handleChange} />
                        <FormInput label="Frase 2" name="frase2" placeholder="Ej: Gracias por venir..." value={state.frase2} onChange={handleChange} />
                    </div>
                )}
            </section>
        </div>
    );
};

export default FormularioCumple;
