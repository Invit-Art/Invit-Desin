import React from 'react';
import { SectionHeader, FormInput, ImageUploadSection, CheckboxGroup, FormSelect } from './SeccionesCompartidas';
import AlbumGrid from './AlbumGrid';

const FormularioXV = ({ state, handleChange, handleBlur, handleImageAdd, handleImageRemove, handleImageUpdate, onEditingModeChange }) => {
  return (
    <div className="form-flow">
      {/* MARK:DATOS PRINCIPALES --- */}
      <section id="datos">
        <SectionHeader title="Datos de XV años" subtitle="Información general de la invitación" />

        <FormInput
          label="Nombre de la Quinceañera"
          name="nombreQuinceanera"
          placeholder="Ingrese nombre del festejado"
          description={`Por favor, ingrese únicamente los nombres o un nombre y un apellido. Caracteres: ${(state.nombreQuinceanera || '').length}/22`}
          required
          value={state.nombreQuinceanera}
          onChange={(e) => {
            const { value } = e.target;
            if (value.length > 22) {
              alert("⚠️ El nombre no puede exceder los 22 caracteres para mantener el diseño de la invitación.");
              return;
            }
            handleChange(e);
          }}
        />
      </section>

      {/* MARK:FAMILIARES --- */}
      <section id="familiares">
        <SectionHeader title="Datos de la familia" subtitle="Información opcional sobre los familiares" />
        <div className="form-sub-group">
          <FormInput label="Nombre de la Madre" name="padresNovia" placeholder="Ingrese nombre de la madre" value={state.padresNovia} onChange={handleChange} required />
          <FormInput label="Nombre del Padre" name="padresNovio" placeholder="Ingrese nombre del padre" value={state.padresNovio} onChange={handleChange} required />

          <CheckboxGroup
            label="Agregar Madrina y Padrino"
            name="mostrarPadrinos"
            checked={state.mostrarPadrinos}
            onChange={handleChange}
          />

          {state.mostrarPadrinos && (
            <div className="form-sub-group">
              <FormInput label="Nombre de la Madrina" name="nombresMadrina" placeholder="Ingrese nombre de la madrina" value={state.nombresMadrina || ''} onChange={handleChange} required />
              <FormInput label="Nombre del Padrino" name="nombresPadrino" placeholder="Ingrese nombre del padrino" value={state.nombresPadrino || ''} onChange={handleChange} required />
            </div>
          )}
        </div>
      </section>

      {/* MARK:EVENTO --- */}
      <section id="evento-section">
        <SectionHeader title="Ceremonia y Eventos" subtitle="Detalles de los lugares y horarios" />

        <CheckboxGroup
          label="¿La ceremonia será en el mismo lugar que la recepción?"
          name="ceremoniaMismoLugar"
          checked={state.ceremoniaMismoLugar}
          onChange={handleChange}
        />

        {!state.ceremoniaMismoLugar && (
          <CheckboxGroup
            label="Agregar sección de ceremonia"
            name="mostrarCeremonia"
            checked={state.mostrarCeremonia}
            onChange={handleChange}
          />
        )}

        {(state.mostrarCeremonia || state.ceremoniaMismoLugar) && (
          <div className="form-sub-group">
            {!state.ceremoniaMismoLugar ? (
              <>
                <FormInput label="Nombre del lugar de la Ceremonia" name="lugarCeremonia" placeholder="Parroquia de San Pedro" value={state.lugarCeremonia} onChange={handleChange} required />
                <FormInput label="Fecha y Hora de la Ceremonia" type="datetime-local" name="fechaCeremonia" value={state.fechaCeremonia} onChange={handleChange} required />
                <FormInput
                  label="URL del Lugar (Maps)"
                  name="urlCeremonia"
                  placeholder="https://maps.app.goo.gl/..."
                  value={state.urlCeremonia}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  description="Por favor, asegúrese de ingresar la URL exacta del lugar. Si se coloca una diferente, la ubicación podría no coincidir con la del evento."
                />
              </>
            ) : (
              <div style={{ background: '#ffffffff', padding: '15px', borderRadius: '5px', boxSizing: 'border-box', width: '100%' }}>
                <p style={{ color: '#D4AF37', fontWeight: 'bold' }}>La ceremonia se llevará a cabo en el lugar del evento.</p>
                <FormInput
                  label="Hora de la Ceremonia"
                  type="time"
                  name="horaCeremoniaMismoLugar"
                  value={state.horaCeremoniaMismoLugar}
                  onChange={handleChange}
                  required
                />
              </div>
            )}
          </div>
        )}

        <FormInput label="Nombre del lugar del Evento" name="lugarEvento" placeholder="Salón de Eventos El Jardín" required value={state.lugarEvento} onChange={handleChange} />
        <FormInput label="Fecha y Hora del evento" type="datetime-local" name="fechaEvento" required value={state.fechaEvento} onChange={handleChange} />
        <FormInput
          label="URL del Lugar del Evento (Maps)"
          name="urlEvento"
          placeholder="https://maps.app.goo.gl/..."
          value={state.urlEvento}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          description="Por favor, asegúrese de ingresar la URL exacta del lugar. Si se coloca una diferente, la ubicación podría no coincidir con la del evento."
        />
      </section>

      {/* MARK:MULTIMEDIA --- */}
      <section id="fotos-section">
        <SectionHeader title="Álbum y Fotos" subtitle="Sube las imágenes que lucirán en tu invitación" />

        <ImageUploadSection
          title="Foto de Portada"
          max={1}
          imagenes={state.portada}
          onAdd={handleImageAdd}
          onRemove={handleImageRemove}
          onUpdate={handleImageUpdate}
          name="portada"
          description="Esta foto es la cara de tu invitación. Después de subirla, presiona 'Ajustar Encuadre' para centrarla dentro del círculo."
        />
        <ImageUploadSection
          title="Separadores"
          description="Estas 5 fotos aparecerán como separadores elegantes a lo largo de la invitación."
          max={5}
          imagenes={state.separadores}
          onAdd={handleImageAdd}
          onRemove={handleImageRemove}
          onUpdate={handleImageUpdate}
          name="separadores"
        />

        <div id="upload-section-album" className="section-container" style={{ borderLeft: 'none', padding: 0, boxShadow: 'none', marginTop: '30px' }}>
          <SectionHeader
            title="Fotos Álbum / Collage"
            subtitle="Sigue estos pasos para configurar tu álbum:"
          />

          <div className="instrucciones-album" style={{
            background: '#f8f9fa',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '20px',
            border: '1px solid #e9ecef',
            fontSize: '0.9rem',
            color: '#495057',
            boxSizing: 'border-box'
          }}>
            <p style={{ marginBottom: '10px', fontWeight: 'bold', color: '#D4AF37' }}>¿Cómo funciona el álbum?</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ marginBottom: '8px' }}><strong>1. Sube fotos:</strong> Usa el botón <strong>"+ Agregar Fotos"</strong> (máximo 9).</li>
              <li style={{ marginBottom: '8px' }}><strong>2. Ordena:</strong> Arrastra fotos a los cuadros (1-9). Solo se mueven fuera del modo edición.</li>
              <li style={{ marginBottom: '8px' }}><strong>3. Edita:</strong> Pulsa el botón verde <strong>"Editar Posiciones del Álbum"</strong> para ajustar zoom y encuadre.</li>
              <li style={{ marginBottom: '8px' }}><strong>4. Guarda fotos:</strong> En modo edición, ajusta cada foto y pulsa <strong>"Listo"</strong> para salvar cada cambio.</li>
              <li style={{ marginBottom: '8px' }}><strong>5. Termina:</strong> Presiona el botón rojo <strong>"Guardar y Terminar Edición"</strong> para aplicar todo y poder enviar.</li>
            </ul>
          </div>

          <AlbumGrid
            images={state.albumRaw || []}
            gridState={state.albumGrid || Array(9).fill(null)}
            onGridChange={(newGrid, newThumbnails) => {
              handleChange({ target: { name: 'albumGrid', value: newGrid } });
              handleChange({ target: { name: 'albumRaw', value: newThumbnails } });
            }}
            onRemoveThumbnail={(index) => handleImageRemove('albumRaw', index)}
            onAddThumbnail={handleImageAdd}
            onEditingModeChange={onEditingModeChange}
          />
        </div>
      </section>

      {/* MARK:MESA DE REGALOS */}
      <section id="mesa-regalos-section">
        <SectionHeader title="Mesa de Regalos" subtitle="Elige cómo prefieres recibir tus obsequios" />
        <CheckboxGroup
          label="¿Desea agregar mesa de regalos?"
          name="agregarMesaRegalos"
          checked={state.agregarMesaRegalos}
          onChange={handleChange}
        />

        {state.agregarMesaRegalos && (
          <div className="form-sub-group">
            <FormSelect
              label="Tipo de Mesa de Regalos"
              name="tipoMesaRegalo"
              value={state.tipoMesaRegalo}
              onChange={handleChange}
              options={[
                { label: "Wishlist (Amazon, Liverpool, etc.)", value: "wishlist" },
                { label: "Transferencia Bancaria", value: "transferencia" },
                { label: "Efectivo (Sobres)", value: "efectivo" },
                { label: "No quiero mesa de regalo", value: "none" },
                { label: "Otro", value: "otro" }
              ]}
              description="Seleccione la modalidad de su preferencia"
              required
            />

            <FormInput
              label="Notas:(Opcional)"
              name="regalosNota"
              placeholder="Ej: Tendremos un buzón de sobres en la entrada..."
              value={state.regalosNota}
              onChange={handleChange}
            />

            {state.tipoMesaRegalo === 'wishlist' && (
              <div className="form-sub-group">
                <FormSelect
                  label="¿Cómo deseas tu Wishlist?"
                  name="metodoWishlist"
                  value={state.metodoWishlist}
                  onChange={handleChange}
                  options={[
                    { label: "Agregar mi propia wishlist (Amazon, Liverpool, etc.)", value: "propio" },
                    { label: "Crearemos la lista por ti", value: "sistema" }
                  ]}
                  description="Elige si ya tienes una cuenta o prefieres que nosotros la gestionemos"
                  required
                />

                {state.metodoWishlist === 'propio' && (
                  <div className="form-sub-group" style={{ borderLeftColor: 'var(--gold-secondary)' }}>
                    <FormInput
                      label="URL de su Wishlist"
                      name="urlWishlist"
                      placeholder="https://www.amazon.com.mx/..."
                      description="Pegue aquí el enlace a su mesa de regalos existente"
                      value={state.urlWishlist}
                      onChange={handleChange}
                      required
                    />
                  </div>
                )}

                {state.metodoWishlist === 'sistema' && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontStyle: 'italic', paddingLeft: '20px', borderLeft: '2px solid var(--gold-secondary)', marginTop: '10px', boxSizing: 'border-box' }}>
                    ¡Perfecto! Te contactaremos y nosotros generaremos un espacio en tu invitación para que los invitados vean tu lista de regalos sugerida.
                  </p>
                )}
              </div>
            )}

            {state.tipoMesaRegalo === 'transferencia' && (
              <div className="form-sub-group">
                <FormInput label="Banco" name="bancoTransferencia" placeholder="Ej: BBVA, Santander..." value={state.bancoTransferencia} onChange={handleChange} required />
                <FormInput label="Número de cuenta / CLABE" name="cuentaTransferencia" placeholder="Ingrese los 18 dígitos de la CLABE" value={state.cuentaTransferencia} onChange={handleChange} required />
                <FormInput label="Nombre del Titular" name="titularTransferencia" placeholder="Nombre completo del titular" value={state.titularTransferencia} onChange={handleChange} required />
              </div>
            )}

            {state.tipoMesaRegalo === 'efectivo' && (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontStyle: 'italic', paddingLeft: '20px', borderLeft: '2px solid var(--gold-light)' }}>
                Se indicará a los invitados que el regalo será en efectivo (sugerencia de sobres).
              </p>
            )}

            {state.tipoMesaRegalo === 'otro' && (
              <div className="form-sub-group">
                <FormInput label="Especificar preferencia" name="otroRegalo" placeholder="Ej: Agradecemos su apoyo para nuestro viaje..." description="Escriba libremente su preferencia de regalo" value={state.otroRegalo} onChange={handleChange} required />
              </div>
            )}
          </div>
        )}
      </section>

      {/* MARK:ASISTENCIA --- */}
      <section id="confirmacion-section">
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
            <FormInput label="Día límite de Confirmaciones" type="date" name="diaConfirmacion" description="Fecha máxima para confirmar asistencia" value={state.diaConfirmacion} onChange={handleChange} required />
          </div>
        )}
      </section>

      {/* MARK: GoodWishes */}
      <section>
        <SectionHeader title="GoodWishes" subtitle="GoodWishes es un buzón especial de mensajes donde la quinceañera recibirá buenos deseos directamente en su WhatsApp." />

        <CheckboxGroup label="¿Desea agregar GoodWishes?" name="incluirGoodWishes" checked={state.incluirGoodWishes} onChange={handleChange} />

        {state.incluirGoodWishes && (
          <div className="form-sub-group">
            <FormInput label="Número de WhatsApp para GoodWishes" type="text" name="telefonoGoodWishes" placeholder="Ej: +52 55 1234 5678" value={state.telefonoGoodWishes} onChange={handleChange} required />
          </div>
        )}
      </section>

      {/* MARK:FRASES --- */}
      <section id="frases-section">
        <SectionHeader title="Frases Motivadoras" subtitle="Agrega un toque inspirador a tu invitación" />

        <CheckboxGroup label="¿Desea agregar frases motivadoras?" name="incluirFrases" checked={state.incluirFrases} onChange={handleChange} />

        {state.incluirFrases && (
          <div className="form-sub-group">
            <FormInput
              label="Frase 1"
              name="frase1"
              placeholder="Ej: El éxito no es el final..."
              description="Esta frase aparecerá en la parte superior, debajo del cronómetro."
              value={state.frase1}
              onChange={handleChange}
              required
            />
            <FormInput
              label="Frase 2"
              name="frase2"
              placeholder="Ej: Con mucha ilusión y cariño..."
              description="Esta frase aparecerá al final de la invitación, como mensaje de cierre."
              value={state.frase2}
              onChange={handleChange}
            />
          </div>
        )}
      </section>

      {/* MARK:ITINERARIO --- */}
      {false && (
        <section id="itinerario-section">
          <SectionHeader title="Itinerario" subtitle="Define los momentos clave de tu evento" />
          <CheckboxGroup
            label="¿Desea agregar itinerario?"
            name="mostrarItinerario"
            checked={state.mostrarItinerario}
            onChange={handleChange}
          />

          {state.mostrarItinerario && (
            <div className="form-sub-group">
              {/* Botones de Acceso Rápido */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px', width: '100%', boxSizing: 'border-box' }}>
                {[
                  { label: 'Misa', icono: 'iglesia2' },
                  { label: 'Recepción', icono: 'recepcion2' },
                  { label: 'Banquete', icono: 'comida' },
                  { label: 'Baile', icono: 'baile' },
                  { label: 'Vals', icono: 'vals' },
                  { label: 'Fin del Evento', icono: 'fin' },
                  { label: 'Otro', icono: 'EventGeneral' }
                ].map((btn, i) => (
                  <button
                    key={i}
                    type="button"
                    className="btn-outline-gold"
                    style={{ fontSize: '0.8rem', padding: '5px 10px' }}
                    onClick={() => {
                      const newItinerary = [...(state.itinerario || []), { nombre: btn.label, hora: '', icono: btn.icono }];
                      handleChange({ target: { name: 'itinerario', value: newItinerary } });
                    }}
                  >
                    + {btn.label}
                  </button>
                ))}
              </div>

              <div className="itinerary-items-container">
                {state.itinerario && state.itinerario.map((item, index) => (
                  <div key={index} className="form-sub-group" style={{ borderLeftColor: 'var(--gold-main)', position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const newItinerary = [...state.itinerario];
                        newItinerary.splice(index, 1);
                        handleChange({ target: { name: 'itinerario', value: newItinerary } });
                      }}
                      style={{
                        position: 'absolute',
                        top: '5px',
                        right: '5px',
                        background: 'var(--error)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                        zIndex: 10
                      }}
                    >
                      &times;
                    </button>
                    <FormInput
                      label="Nombre del Evento"
                      value={item.nombre}
                      onChange={(e) => {
                        const newItinerary = [...state.itinerario];
                        newItinerary[index].nombre = e.target.value;
                        handleChange({ target: { name: 'itinerario', value: newItinerary } });
                      }}
                      placeholder="Ej: Misa, Recepción, Vals..."
                      required
                    />
                    <FormInput
                      label="Hora"
                      type="time"
                      value={item.hora}
                      onChange={(e) => {
                        const newItinerary = [...state.itinerario];
                        newItinerary[index].hora = e.target.value;
                        handleChange({ target: { name: 'itinerario', value: newItinerary } });
                      }}
                      required
                    />

                    {/* Icono automático basado en el nombre */}
                    {(() => {
                      const name = (item.nombre || '').toLowerCase();
                      let icon = 'EventGeneral'; // Default general si no coincide nada
                      if (name.includes('misa') || name.includes('iglesia') || name.includes('religios')) icon = 'iglesia2';
                      else if (name.includes('recep') || name.includes('salon') || name.includes('festejo')) icon = 'recepcion2';
                      else if (name.includes('comida') || name.includes('banquete') || name.includes('cena')) icon = 'comida';
                      else if (name.includes('baile') || name.includes('fiesta')) icon = 'baile';
                      else if (name.includes('vals')) icon = 'vals';
                      else if (name.includes('fin') || name.includes('termin')) icon = 'fin';

                      // Actualizar el estado del icono si cambió (sin causar loop infinito)
                      if (item.icono !== icon) {
                        const newItinerary = [...state.itinerario];
                        newItinerary[index].icono = icon;
                        setTimeout(() => handleChange({ target: { name: 'itinerario', value: newItinerary } }), 0);
                      }

                      return null;
                    })()}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="btn-outline-gold"
                onClick={() => {
                  const newItinerary = [...(state.itinerario || []), { nombre: '', hora: '', icono: 'EventGeneral' }];
                  handleChange({ target: { name: 'itinerario', value: newItinerary } });
                }}
                style={{ marginTop: '10px' }}
              >
                + Agregar personalizado
              </button>
            </div>
          )}
        </section>
      )}

      {/* MARK:Vestimenta --- */}
      <section id="CodeVest-section">
        <SectionHeader title="Código de Vestimenta" subtitle="Guía a tus invitados sobre el atuendo" />
        <CheckboxGroup
          label="¿Desea agregar código de vestimenta?"
          name="agregarCodigoVestimenta"
          checked={state.agregarCodigoVestimenta}
          onChange={handleChange}
        />

        {state.agregarCodigoVestimenta && (
          <div className="form-sub-group">
            <FormSelect
              label="Tipo de Vestimenta"
              name="codigoVestimenta"
              value={state.codigoVestimenta}
              onChange={handleChange}
              options={[
                { label: "Formal de gala", value: "Formal de gala" },
                { label: "Casual-formal", value: "Casual-formal" },
                { label: "Coctel", value: "Coctel" },
                { label: "Casual-elegante", value: "Casual-elegante" },
                { label: "Temático", value: "Temático" }
              ]}
              required
            />

            {/* Mostrar descripción automática según la selección */}
            {(() => {
              const descriptions = {
                "Formal de gala": "Mujeres: vestido largo elegante, tacones. Hombres: traje oscuro con corbata o moño.",
                "Semi-formal": "Mujeres: vestido corto o midi, zapatos de tacón o sandalias elegantes. Hombres: pantalón de vestir con camisa y saco opcional.",
                "Coctel": "Mujeres: vestido coctel (arriba de la rodilla), accesorios discretos. Hombres: pantalón de vestir, camisa y blazer ligero.",
                "Casual elegante": "Mujeres: jumpsuit o vestido sencillo con accesorios llamativos. Hombres: pantalón chino, camisa de botones, zapatos cerrados.",
                "Temático": "Atuendo acorde al tema elegido por la quinceañera."
              };
              if (state.codigoVestimenta && descriptions[state.codigoVestimenta]) {
                return (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontStyle: 'italic', padding: '10px', background: '#f9f9f9', borderRadius: '5px', marginTop: '10px', boxSizing: 'border-box' }}>
                    <strong>Sugerencia para invitados:</strong> {descriptions[state.codigoVestimenta]}
                  </p>
                );
              }
              return null;
            })()}

            {/* Campo condicional para Temático */}
            {state.codigoVestimenta === 'Temático' && (
              <FormInput
                label="Especifique la Temática"
                name="codigoVestimentaDetalle"
                placeholder="Ej: Vintage, Blanco y Negro, Estilo Boho..."
                value={state.codigoVestimentaDetalle || ''}
                onChange={handleChange}
                required
              />
            )}
          </div>
        )}
      </section>

      {/* MARK:Anuncio --- */}
      <section id="anuncio-section">
        <SectionHeader title="Información Importante" subtitle="Mensajes adicionales para tus invitados" />
        <CheckboxGroup
          label="¿Desea agregar avisos o anuncios?"
          name="agregarAnuncio"
          checked={state.agregarAnuncio}
          onChange={handleChange}
        />

        {state.agregarAnuncio && (
          <div className="form-sub-group">
            <FormInput
              label="Anuncio Principal"
              type="text"
              name="anuncio"
              placeholder="Ej: Contaremos con valet parking"
              value={state.anuncio}
              onChange={handleChange}
              required
            />
            <FormInput
              label="Anuncio Secundario / Nota"
              type="text"
              name="anuncio2"
              placeholder="Opcional: información adicional"
              value={state.anuncio2}
              onChange={handleChange}
            />
          </div>
        )}
      </section>
    </div>
  );
};

export default FormularioXV;
