import React from 'react';
import { SectionHeader, FormInput, ImageUploadSection, CheckboxGroup } from './SeccionesCompartidas';

const FormularioBautizo = ({ state, handleChange, handleBlur, handleImageAdd, handleImageRemove }) => {
    return (
        <div className="form-flow">
            <section>
                <SectionHeader title="Datos del Bautizo" subtitle="Información del Sacramento" />

                <FormInput label="Nombre del Niño(a)" name="nombreNino" placeholder="Nombre completo" description="Como aparecerá en la invitación" required value={state.nombreNino} onChange={handleChange} />
                <FormInput label="Fecha y Hora" type="datetime-local" name="fechaEvento" required value={state.fechaEvento} onChange={handleChange} />
            </section>

            <section>
                <SectionHeader title="Lugares" subtitle="Ceremonia y Festejo" />

                <FormInput label="Lugar de la Misa" name="lugarCeremonia" placeholder="Ej: Parroquia de San Juan" value={state.lugarCeremonia} onChange={handleChange} />
                <FormInput label="URL de la Misa (Maps)" name="urlCeremonia" placeholder="https://maps.app.goo.gl/..." value={state.urlCeremonia} onChange={handleChange} onBlur={handleBlur} />
                <div style={{ margin: '15px 0' }} />
                <FormInput label="Lugar del Festejo" name="lugarEvento" placeholder="Ej: Jardín de eventos" value={state.lugarEvento} onChange={handleChange} />
                <FormInput label="URL del Festejo (Maps)" name="urlEvento" placeholder="https://maps.app.goo.gl/..." value={state.urlEvento} onChange={handleChange} onBlur={handleBlur} />
            </section>

            <section>
                <SectionHeader title="Guías Espirituales" subtitle="Los Padrinos" />

                <CheckboxGroup
                    label="¿Desea incluir nombres de los padrinos?"
                    name="mostrarPadrinos"
                    checked={state.mostrarPadrinos}
                    onChange={handleChange}
                />

                {state.mostrarPadrinos && (
                    <div className="form-sub-group">
                        <FormInput label="Nombres de los Padrinos" name="nombresPadrinos" placeholder="Ej: Juan Pérez y María López" value={state.nombresPadrinos} onChange={handleChange} required />
                    </div>
                )}
            </section>

            <section>
                <SectionHeader title="Multimedia" subtitle="Álbum de Fotos" />

                <ImageUploadSection title="Foto Principal" max={1} imagenes={state.portada} onAdd={handleImageAdd} onRemove={handleImageRemove} name="portada" />
                <ImageUploadSection title="Galería" description="Máximo 10 imágenes" max={10} imagenes={state.album} onAdd={handleImageAdd} onRemove={handleImageRemove} name="album" />
            </section>
        </div>
    );
};

export default FormularioBautizo;
