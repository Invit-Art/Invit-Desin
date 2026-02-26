import React, { useState } from 'react';
import FechaDelux from '../Component/FechaDelux';
import Countdown from '../Component/Countdown';

function ClasicParty() {

return (
    <section>
        <h1>Estas invitado a</h1>
        <h2> mi Cumpleaños </h2>
        <h2>Juan Monroy</h2>
        <p>Celebra conmigo en este día tan especial</p>
        <FechaDelux 
            colorMes="#4A90E2"
            colorNumero="#D0021B"
            colorExtra="#7B8D93"
            colorDia="#4A90E2"
            colorLineas="#000"
            fondo="#E6F0FA"
        />
        <h1>Solo faltan</h1>
        <Countdown day={28} month={"diciembre"} year={2025} time={"12:00pm"} />

        <p>Mensaje especial</p>
        <button>Abrir Ubicación</button>
        <button>Confirmar Asistencia</button>


    </section>
  );
};

export default ClasicParty;