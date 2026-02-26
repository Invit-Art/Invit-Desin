import React from 'react';
import { SectionHeader, FormInput, ImageUploadSection, CheckboxGroup } from './SeccionesCompartidas';

const FormularioBabyShower = ({ state, handleChange, handleBlur, handleImageAdd, handleImageRemove }) => {
    return (
        <div className="form-flow">
            <section>
                <SectionHeader title="Baby Shower" subtitle="¡Baby en camino!" />

                <FormInput label="Nombre del Bebé (o de los papás)" name="nombreBebe" placeholder="Ej: Bebé García / Sofía & Carlos" description="Nombre que aparecerá en la invitación" required value={state.nombreBebe} onChange={handleChange} />
                <FormInput label="Fecha y Hora" type="datetime-local" name="fechaEvento" required value={state.fechaEvento} onChange={handleChange} />
                <FormInput label="Lugar del Evento" name="lugarEvento" placeholder="Ej: Casa de los abuelos" required value={state.lugarEvento} onChange={handleChange} />
                <FormInput label="URL del Lugar (Maps)" name="urlEvento" placeholder="https://maps.app.goo.gl/..." value={state.urlEvento} onChange={handleChange} onBlur={handleBlur} required />
            </section>

            <section>
                <SectionHeader title="Mesa de Regalos" subtitle="Sugerencias" />

                <CheckboxGroup
                    label="¿Incluir sugerencia de regalos o link de mesa?"
                    name="incluirSugerenciaRegalos"
                    checked={state.incluirSugerenciaRegalos}
                    onChange={handleChange}
                />

                {state.incluirSugerenciaRegalos && (
                    <div className="form-sub-group">
                        <FormInput label="Detalles o Enlace" name="detalleRegalos" placeholder="Ej: Ropa talla 3m / Link de Amazon" value={state.detalleRegalos} onChange={handleChange} required />
                    </div>
                )}
            </section>

            <section>
                <SectionHeader title="Multimedia" subtitle="Portada de la Invitación" />

                <ImageUploadSection title="Foto de Portada" max={1} imagenes={state.portada} onAdd={handleImageAdd} onRemove={handleImageRemove} name="portada" />
            </section>
        </div>
    );
};

export default FormularioBabyShower;
