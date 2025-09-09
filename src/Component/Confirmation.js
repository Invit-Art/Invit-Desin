import React from 'react';
import AnimacionScroll from './AnimacionScroll'; // Asegúrate de tener este componente

const Confirmation = ({
  buttonTextFirst = 'Confirmar Asistencia',
  buttonLinkFirst,
  buttonColorFirst = '#FFA500',
  buttonTextSecond = 'No podré asistir',
  buttonLinkSecond,
  buttonColorSecond = '#666',
}) => {
  return (
    <div className="Box-botones">
      <AnimacionScroll className="show-n-x">
        {buttonTextFirst && buttonLinkFirst && (
          <button
            className="ConfirmarList"
            style={{ backgroundColor: buttonColorFirst }}
            onClick={() => window.open(buttonLinkFirst, '_blank')}
          >
            {buttonTextFirst}
          </button>
        )}
      </AnimacionScroll>

      <AnimacionScroll className="show-p-x">
        {buttonTextSecond && buttonLinkSecond && (
          <button
            className="No-asistirList"
            style={{ backgroundColor: buttonColorSecond }}
            onClick={() => window.open(buttonLinkSecond, '_blank')}
          >
            {buttonTextSecond}
          </button>
        )}
      </AnimacionScroll>
    </div>
  );
};

export default Confirmation;
