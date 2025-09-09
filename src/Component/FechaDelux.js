import React from 'react';
import './FechaDelux.css';

const FechaDelux = ({
  colorMes = '#BA8100',
  colorNumero = '#333',
  colorExtra = '#888',
  colorDia = '#BA8100',
  colorLineas = '#000',
  fondo = 'trasparent',
  mes = 'OCTUBRE',
  numero = '28',
  extra = 'DICIEMBRE',
  dia = 'SÁBADO',
}) => {
  const estilos = {
    container: {
      backgroundColor: fondo,
    },
    linea: {
      backgroundColor: colorLineas,
    },
    mes: {
      color: colorMes,
    },
    numero: {
      color: colorNumero,
    },
    extra: {
      color: colorExtra,
    },
    dia: {
      color: colorDia,
    },
  };

  return (
    <div className="fecha-container" style={estilos.container}>
      <div className="bloque-fecha">
        <hr className="linea-decorativa" style={estilos.linea} />
        <div className="fecha-mes" style={estilos.mes}>{mes}</div>
        <hr className="linea-decorativa" style={estilos.linea} />
      </div>

      <div className="fecha-central">
        <div className="fecha-numero" style={estilos.numero}>{numero}</div>
        <div className="fecha-extra" style={estilos.extra}>{extra}</div>
      </div>

      <div className="bloque-fecha">
        <hr className="linea-decorativa" style={estilos.linea} />
        <div className="fecha-dia" style={estilos.dia}>{dia}</div>
        <hr className="linea-decorativa" style={estilos.linea} />
      </div>
    </div>
  );
};

export default FechaDelux;
