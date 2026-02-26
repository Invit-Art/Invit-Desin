import React, { useState } from 'react';
import './Hallowen.css';
import FechaDelux from '../Component/FechaDelux';
import Countdown from '../Component/Countdown';
import PhotoParty from '../assets/PhotoParty.js';
import AnimacionScroll from '../Component/AnimacionScroll';
import Confirmation from '../Component/Confirmation';


function Hallowen() {

return (
    <section className="Hallowen" style={{ backgroundImage: `url(${PhotoParty.FondBlack})` }}>
        <div className="Box-Title">
            <img src={PhotoParty.Title} className="TitleImg"></img>
        </div>
        <h2 className="Type-event"> Party</h2>
        {/* <p className="phrase">Ven a pasar un dia increible</p> */}
        <div className="Box-Animation">
            <img className="Animacion2" src={PhotoParty.Animacion2}></img>
        </div>
        <FechaDelux
            mes="NOVIEMBRE"
            numero="1"
            extra="2025"
            dia="DOMINGO"
            colorMes="#ffa600ff"
            colorNumero="#fff"
            colorExtra="#fff"
            colorDia="#ffa600ff"
            colorLineas="#ffa600ff"
            fondo="#trasparent"
        />

        {/* <h2>1 y 2 de Noviembre</h2> */}
        <h2 className="Adress">Calle cualquiera 123, cualquier lugar · 18:00 hrs</h2>
        <Countdown day={1} month={"Noviembre"} year={2025} time={"06:00pm"} />

        <p>Mensaje especial</p>
        
        <AnimacionScroll className="fraseBD show-p-y">
            <h2 className="Ubicacion">¡Confirma tu Asistencia!</h2>
        </AnimacionScroll>
        <div className="InfExtra">
            <h1 className="notaExtra" >Favor de confirmar su asistencia antes del 10 de Diciembre</h1>
        </div>

        <Confirmation
            buttonTextFirst="Confirmar Asistencia"
            buttonLinkFirst="https://confirmar.com"
            buttonColorFirst="#28a745"
            buttonTextSecond="No podré asistir"
            buttonLinkSecond="https://noasistire.com"
            buttonColorSecond="#dc3545"
        />

        
        


    </section>
  );
};

export default Hallowen;