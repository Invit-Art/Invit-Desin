const Places = ({ titulo, direccion, hora, imagen, link }) => (
      <a className="ubicacionBD" href={link} target="_blank" rel="noopener noreferrer">
        <div>
          <img className="fotoBD aparecerBD" src={imagen} alt={`Ubicación: ${titulo}`} />
          <p className="lugarBD">{titulo}</p>
          <span className="direccionBD">{direccion}</span>
          <span className="horaBD aparecerBD">{hora}</span>
          {/* <div className="botonBD aparecerBD">Ir al Mapa</div> */}
        </div>
      </a>
    );

export default Places;