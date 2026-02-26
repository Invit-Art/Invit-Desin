import React from 'react';
import { SectionHeader, FormInput, ImageUploadSection, CheckboxGroup } from './SeccionesCompartidas';

const FormularioBoda = ({ state, handleChange, handleBlur, handleImageAdd, handleImageRemove }) => {
    return (
        <div className="form-flow">
            <section>
                <SectionHeader title="Datos de la Boda" subtitle="Información de los Novios" />

                <FormInput
                    label="Nombres de la Pareja"
                    name="nombresPareja"
                    value={state.nombresPareja}
                    onChange={handleChange}
                    placeholder="Ej: Maria & José"
                    description="Como aparecerá en el encabezado"
                    required
                />
                <FormInput label="Fecha del Evento" type="datetime-local" name="fechaEvento" value={state.fechaEvento} onChange={handleChange} required />
                <FormInput label="Lugar del Festejo" name="lugarEvento" value={state.lugarEvento} onChange={handleChange} placeholder="Ej: Palacio de Cristal" required />
                <FormInput label="URL del Lugar (Maps)" name="urlEvento" value={state.urlEvento} onChange={handleChange} onBlur={handleBlur} placeholder="https://maps.app.goo.gl/..." required />
            </section>

            <section>
                <SectionHeader title="La Familia" subtitle="Nombres de los Padres" />

                <CheckboxGroup
                    label="¿Desea incluir los nombres de los padres en la invitación?"
                    name="mostrarPadres"
                    checked={state.mostrarPadres}
                    onChange={handleChange}
                />

                {state.mostrarPadres && (
                    <div className="form-sub-group">
                        <FormInput label="Padres de la Novia" name="padresNovia" placeholder="Nombres completos" value={state.padresNovia} onChange={handleChange} required />
                        <FormInput label="Padres del Novio" name="padresNovio" placeholder="Nombres completos" value={state.padresNovio} onChange={handleChange} required />
                    </div>
                )}
            </section>

            <section>
                <SectionHeader title="Galería y Fotos" subtitle="Capturando el Amor" />

                <ImageUploadSection
                    title="Imagen de Portada"
                    max={1}
                    imagenes={state.portada}
                    onAdd={handleImageAdd}
                    onRemove={handleImageRemove}
                    name="portada"
                />

                <ImageUploadSection
                    title="Álbum de Recuerdos"
                    max={10}
                    imagenes={state.album}
                    onAdd={handleImageAdd}
                    onRemove={handleImageRemove}
                    name="album"
                />
            </section>
        </div>
    );
};

export default FormularioBoda;
