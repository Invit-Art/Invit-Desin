import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getDoc, doc } from "firebase/firestore"; // ✅ Import correcto
import { db } from "../Database/firebaseConfig";
import "../XV/VanGogh.css";
import imagenes from "../assets/imagenes";
import Galeria from "../Component/Galeria";
import Itinerario from "../Component/Itinerario";
import Countdown from "../Component/Countdown";
import AnimacionScroll from "../Component/AnimacionScroll";
import FotoSection from "../FotoSection";
import Confirmacion from "../Component/Confirmacion";
import AudioController from "../Component/AudioController";
import FechaDelux from "../Component/FechaDelux";
import GoodWhises from "../Component/GoodWhises";
import imagenesXV from "../assets/imagenesXV";

const Separador = () => (
  <div className="icono-inv" data-icono="ornamento2"
    style={{
      marginTop: "3%",
      marginBottom: "-5%",
      width: "100%",
      maskImage: `url(${imagenes.ornamentos})`,
      WebkitMaskImage: `url(${imagenes.ornamentos})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

const Separador3 = () => (
  <div className="icono-inv" data-icono="ornamento3"
    style={{
      marginTop: "5%",
      marginBottom: "5%",
      width: "85%",
      maskImage: `url(${imagenes.ornamento3})`,
      WebkitMaskImage: `url(${imagenes.ornamento3})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

const SepTitle = () => (
  <div className="icono-title" data-icono="Separador2"
    style={{
      marginTop: "2%",
      marginBottom: "-5%",
      width: "100%",
      maskImage: `url(${imagenes.Separador2})`,
      WebkitMaskImage: `url(${imagenes.Separador2})` // ✅ Para compatibilidad en Chrome/Safari
    }}
  ></div>
)

const ImageSep = () => (
  <div className="vangogh-theme">
    <div className="imagensepa">
      <img className="decoracion imagen-v" src={imagenes.img11} alt="Decoración" />
    </div>
  </div>
)

const cuenta = "651651618681"; // Número de cuenta
const copiarCuenta = () => {
  navigator.clipboard.writeText(cuenta)
    .then(() => alert("Número de cuenta copiado 📋"))
    .catch((err) => console.error("Error al copiar: ", err));
};

const ClabeInter = " xxxxxxxxxxxxxxxxxx"; // Número de cuenta
const copiarClabeInter = () => {
  navigator.clipboard.writeText(ClabeInter)
    .then(() => alert("Número de CLABE Interbancaria copiada 📋"))
    .catch((err) => console.error("Error al copiar: ", err));
};

// Componente Ubicacion
const Ubicacion = ({ titulo, direccion, hora, imagen, link }) => (
  <div className="vangogh-theme">
    <a className="ubicacion" href={link} target="_blank" rel="noopener noreferrer">
      <div>
        <img className="foto aparecer" src={imagen} alt={`Ubicación: ${titulo}`} />
        <p className="lugar">{titulo}</p>
        <span className="direccion">{direccion}</span>
        <span className="hora aparecer">{hora}</span>
        <div className="boton aparecer">Ir al Mapa</div>
      </div>
    </a>
  </div>
);

const ConfirmacionMemo = React.memo(Confirmacion);

function VanGogh({ totalInvitadosInvitacion }) {
  const [sobreAbierto, setSobreAbierto] = useState(false);
  const [mostrarSobre, setMostrarSobre] = useState(true);
  const [mostrarBoton, setMostrarBoton] = useState(true);


  const { cliente } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const idInvitacion = useMemo(() => query.get("id")?.trim().toLowerCase() || "", [query]);

  const [nombreInvitacion, setNombreInvitacion] = useState("Querido invitado");

  const nombreNormalizado = nombreInvitacion.trim().toLowerCase();
  const esNombreGenerico = [
    "estas invitado",
    "invitado no registrado",
    "invitado desconocido",
    "querido invitado"
  ].includes(nombreNormalizado);



  useEffect(() => {
    // Solo consultar Firestore si NO hay nombre en localStorage
    if (!/^[a-zA-Z0-9_-]{3,}$/.test(idInvitacion)) {
      console.warn("ID inválido detectado");
      setNombreInvitacion("Estas invitado");
      return;
    }

    const obtenerNombre = async () => {
      if (!idInvitacion || !cliente) return;

      try {
        const categorias = ["XV Años", "Eventos Empresariales", "Bodas"]; // ajusta según tu sistema

        let categoriaEvento = null;

        for (const categoria of categorias) {
          const ref = doc(db, "Clientes", "Categorias", categoria, cliente);
          const snap = await getDoc(ref);

          if (snap.exists()) {
            categoriaEvento = categoria;
            break;
          }
        }

        if (!categoriaEvento) {
          console.warn("❌ Cliente no encontrado en Firestore.");
          setNombreInvitacion("Invitado no registrado");
          return;
        }

        const invitacionRef = doc(db, categoriaEvento, cliente, "invitaciones", idInvitacion);
        const invitacionSnap = await getDoc(invitacionRef);

        if (invitacionSnap.exists()) {
          const nombre = invitacionSnap.data()?.nombre;
          setNombreInvitacion(nombre || "Invitado especial");
        } else {
          setNombreInvitacion("Invitado no registrado");
        }
      } catch (error) {
        console.error("❌ Error al recuperar el nombre:", error);
        setNombreInvitacion("Invitado desconocido");
      }
    };

    obtenerNombre();
  }, [idInvitacion, cliente]);


  return (
    <div className="vangogh-theme">
      <div className="invitacion3">
        <AudioController audioFile="./Songs/TaylorSwift Enchanted.mp3" />
        {mostrarSobre && (
          <div className={`sobre ${sobreAbierto ? "abierto" : ""}`} translate="no">
            <div className="up" id="sobre_hoja1"></div>
            <button className={`blason ${!mostrarBoton ? "oculto" : ""}`}
              onClick={() => {
                window.dispatchEvent(new Event("reproducir-audio"));
                setTimeout(() => setMostrarBoton(false), 500); // ⏱️ Aplica clase 'oculto' tras 1s
                setSobreAbierto(true);
                setTimeout(() => setMostrarSobre(false), 3400);
              }}
            >
              <ConfirmacionMemo
                invitacion={{
                  nombre: (
                    <div className={esNombreGenerico ? "nombre-centrado" : ""} translate="no">
                      {nombreInvitacion}
                      <br />
                      {!esNombreGenerico && <h4 className="portada">Estás invitado</h4>}
                    </div>
                  ),
                }}
              />
              <h5 className="click">¡Haz Click aqui!</h5>
              <img className="sello" src={imagenes.lunaButton3} alt="Sello de cera" />

            </button>

            <div className="down" id="sobre_hoja2"></div>
          </div>
        )}

        {/* Contenido cargado desde el inicio pero oculto hasta abrir el sobre */}
        <div
          className="contenido invitacion3-tema" translate="no"
          style={{
            opacity: sobreAbierto ? 1 : 0,
            pointerEvents: sobreAbierto ? "auto" : "none",
            transition: "opacity 0.5s ease"

          }}
        >
          {<div className="contenido fondoEleganteXV" style={{ backgroundImage: `url(${imagenesXV.FondoVnGh4})` }} translate="no">
            {/* MARK: Decoraciones */}
            <div className="extremos">
              <div className="top">
                <img className="top-img" src={imagenesXV.Encabezado2} alt="Decoración superior" />
              </div>
              <div className="bottom">
                <img className="bottom-img" src={imagenesXV.Footer2} alt="Decoración inferior" />
              </div>
            </div>

            {/* MARK: Nombre */}
            <div className="encabezado">
              <h1 className="Title">XV</h1>
              <h1 className="evento">Años</h1>
              <SepTitle />
              <h2 className="nombre-principal">Angeles Barreto</h2>
            </div>

            {/* MARK: Foto */}
            <div className="foto aparecer">
              <div className="circle">
                <img className="principal" src={imagenesXV.Foto2} alt="Foto de la festejada" />
                <img className="aro-foto" src={imagenesXV.aro44} alt="Aro decorativo" />
              </div>
            </div>


            <div className="Date">
              <FechaDelux
                mes="SÁBADO"
                numero="31"
                extra="ENERO"
                dia="12:30HRS"
                colorMes="#fff"
                colorNumero="#fff"
                colorExtra="#fff"
                colorDia="#fff"
                colorLineas="#fff"
                fondo="transparent"
              />
            </div>

            <h1 className="reloj">¡Solo Falta!</h1>
            <Countdown day={31} month={"enero"} year={2026} time={"12:30pm"} />
            <Separador3 />

            {/* MARK: Frases */}
            <AnimacionScroll className="frase show-p-y">
              <h1 className="invit">Estas invitado a mis<br />XV años</h1>
              "Con gran alegría y respeto, tengo el honor de invitarle a la celebración de mis XV años.
              Este día representa un momento único en mi vida, y será un privilegio compartirlo contigo y
              con quienes me acompañan en esta ocasión tan significativa."
            </AnimacionScroll>


            {/* MARK: Ubicaciones */}
            <h2 className="ith2">Ceremonia Religiosa</h2>
            <Separador3 />
            <AnimacionScroll className="iglesia show-p-x">
              <Ubicacion
                titulo="Parroquia Nuestra Señora de los Ángeles"
                direccion="Calle S/N de C.P, 54650, Hidalgo Ó Hermenegildo Galeana, Cañada de Cisneros, Méx."
                hora="13:00 HRS"
                imagen={imagenesXV.IglesiaXV}
                link="https://maps.app.goo.gl/RAByTbAVybZg9bmD9"
              />
            </AnimacionScroll>

            {/* <AnimacionScroll className="iglesia show-p-x">
            <div className="extra">
              <h1 className="ImportantINF">Información Importante</h1>
              <h1 className="informacion" >Les invitamos a acompañarnos en la misa, 
                que tendrá lugar en el salón de fiestas como parte de nuestra celebración.</h1>
              <p className="hora2">Hora: 14:30 pm</p>
            </div>
          </AnimacionScroll> */}

            <h2 className="ith2">Recepción </h2>
            <Separador3 />
            <AnimacionScroll className="recepcion show-n-x">
              <Ubicacion
                titulo="Jardin las palmeras"
                direccion="Capilla de San José El Alto, Manzana 040, 54650 Cañada de Cisneros, Méx."
                hora="14:30 PM"
                imagen={imagenesXV.evento2}
                link="https://maps.app.goo.gl/Bj2MbnBCExX8GRnF8?g_st=ipc"
              />
            </AnimacionScroll>

            {/* MARK: SPI */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesXV.Foto8} alt="Decoración" />
            </div>

            {/* MARK: Familia*/}
            <div className="familia">
              <AnimacionScroll className="Padres show-p-y">
                <h1 className="frase2">Con la bendicion de Dios<br />&<br />en compañia de:</h1>

                <AnimacionScroll className="show-n-x">
                  <h1 className="nombre">Mis Padres</h1>
                </AnimacionScroll>

                <Separador3 />

                <AnimacionScroll className="show-p-x">
                  <p className="parent texto">Jorge Barreto Barreto<br />&<br />Elizabeth Rodríguez Vega</p>
                </AnimacionScroll>

              </AnimacionScroll>

              <AnimacionScroll className="Padrinos show-p-y">
                <AnimacionScroll className="show-n-x">
                  <h1 className="nombre">Mis Padrinos</h1>
                </AnimacionScroll>

                <Separador3 />

                <AnimacionScroll className="show-p-x">
                  <p className="parent texto">Omar Ponciano Martinez<br />&<br />Tomasa Rodríguez Vega</p>
                </AnimacionScroll>

              </AnimacionScroll>
            </div>

            {/* MARK: SPI */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesXV.Foto6} alt="Decoración" />
            </div>

            {/* MARK: Album*/}
            <AnimacionScroll className="show-p-y">
              <h2 className="Album ith2">Album de Fotos</h2>
            </AnimacionScroll>
            <Separador3 />
            <Galeria />
            <Separador3 />

            {/* MARK: SPI */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesXV.Foto5} alt="Decoración" />
            </div>
            {/* MARK: Itinerario */}
            {/* <AnimacionScroll className="show-p-y">
            <h2 className="ith2">Programa del Evento</h2>
          </AnimacionScroll>
          <Separador3 />
          <Itinerario />
          <Separador3 /> */}


            {/* MARK: Regalos */}
            <AnimacionScroll className="MesaRegalos show-n-y">
              <h2 className="ith2 textstyle">Mesa de Regalos</h2>
              <Separador3 />
              <p className="shadowtext">Gracias por ser parte de este momento único. Si deseas regalarme algo
                pero no tienes algo en mente aquí te dejamos algunas opciones disponibles:
              </p>
              <div className="Opciones">
                <AnimacionScroll className="Efectivo show-n-x">
                  <img src={imagenesXV.Efectivo}></img>
                  <p className="shadowtext">Efectivo</p>
                </AnimacionScroll>
                <AnimacionScroll className="Regalo show-p-x">
                  <img src={imagenesXV.regalo}></img>
                  <p className="shadowtext">Regalo</p>
                </AnimacionScroll>
              </div>
              <AnimacionScroll className="show-p-x">
                <p className="Nota shadowtext">Tu presencia es mi mejor regalo, pero si quieres tener
                  un detalle conmigo y si no sabes que, no te preocupes, también puedes hacerlo en una
                  lluvia de sobres
                </p>
              </AnimacionScroll>

              <AnimacionScroll className="iglesia show-p-x">
                <div className="extra">
                  <h1 className="ImportantINF">Información Importante</h1>
                  <h1 className="informacion" >Con mucho cariño les pedimos evitar obsequios o postres con chocolate asi como peluches,
                    debido a que nuestra festejada es alérgica. Agradecemos su comprensión.</h1>
                  {/* <p className="hora2">Hora: 14:30 pm</p> */}
                </div>
              </AnimacionScroll>


              {/* <AnimacionScroll className="show-p-y">
            <h2 className="ith2 textstyle">Datos Bancarios</h2>
            </AnimacionScroll>
            <Separador3/>
            <p className="shadowtext">No es necesario estar cerca para hacer sentir el amor y cariño.
                Si lo prefieres, puedes hacer una transferencia bancaria como regalo 
                a la siguiente cuenta:
            </p>
            <div className="tarjetas" data-icono="tarjetas"
            style={{
                marginTop: "5%",
                marginBottom: "5%",
                width: "85%",
                maskImage: `url(${imagenes.tarjetas})`,
                WebkitMaskImage: `url(${imagenes.tarjetas})` // ✅ Para compatibilidad en Chrome/Safari
            }}
            ></div>
            <div className="cash-card">
                <h2 className="cash-title">Datos Bancarios</h2>
                <div className="cash-details">
                    <p><span className="label">Número de Cuenta:</span>{cuenta}</p>
                    <button className="boton-copiar" onClick={copiarCuenta}>Copiar</button>
                    <p><span className="label">CLABE Interbancaria:</span>{ClabeInter}</p>
                    <button className="boton-copiar" onClick={copiarClabeInter}>Copiar</button>
                    <p><span className="label">Banco:</span> Nombre del Banco</p>
                    <p><span className="label">Titular:</span> [Nombre del Titular]</p>
                </div>
            </div> */}
            </AnimacionScroll>


            {/* MARK: SPI */}
            <div className="imagensepa">
              <img className="decoracion imagen-v" src={imagenesXV.Foto1} alt="Decoración" />
            </div>

            {/* MARK: GoodWhises */}
            <AnimacionScroll className="show-p-y">
              <h1 className="ith1">GoodWhises</h1>
            </AnimacionScroll>
            <Separador3 />
            <GoodWhises
              colorFondo="#fff"
              colorTexto="#af8113ff"
              colorBoton="#bb871fff"
              colorBotonTexto="#ffffff"
            />


            {/* MARK: MSG final */}
            <AnimacionScroll className="MSGfinal show-p-y">
              <Separador3 />
              <div className="extra">
                <h1 className="informacion">Con mucha ilusión y cariño, los esperamos
                  para compartir este momento tan especial.</h1>
              </div>
              <Separador3 />
            </AnimacionScroll>

            {/* MARK: Confirmacion */}
            {/* <AnimacionScroll className="show-p-y">
          <h2 className="ith2">Confirme su Asistencia</h2>
          </AnimacionScroll>
          <Separador3/>
          <div className="extra">
            <h1 className="informacion" >Favor de confirmar su asistencia antes del 10 de Diciembre</h1>
          </div>
          
          <Confirmacion
            buttonText11="Confirmar asistencia"
            buttonLink11="https://api.whatsapp.com/send?phone=+5569600772&text=Con gusto estaré presente para compartir este momento tan especial."
            buttonText22="No puedo asistir"
            buttonLink22="https://api.whatsapp.com/send?phone=+5569600772&text=Gracias por la invitación. Me encantaría estar presente, pero esta vez no será posible."
            
          /> */}
            {/* <Separador3/> */}

          </div>}
        </div>
      </div>
    </div>
  );

}

export default VanGogh;
