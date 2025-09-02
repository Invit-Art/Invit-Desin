    import React, { useState, useEffect, useCallback, useMemo } from "react";
    import { useLocation,useParams  } from "react-router-dom";
    import { getDoc, doc } from "firebase/firestore"; // ✅ Import correcto
    import { db } from "./Database/firebaseConfig";
    import "./InvBoda.css";
    import imagenes from "./assets/imagenes";
    import Galeria from "./invit-deluxe/Galeria";
    import Itinerario from "./invit-deluxe/Itinerario";
    import Countdown from "./invit-deluxe/Countdown";
    import AnimacionScroll from "./invit-deluxe/AnimacionScroll";
    import FotoSection from "./FotoSection";
    import Confirmacion from "./invit-deluxe/Confirmacion";
    import AudioController from "./invit-deluxe/AudioController";
    import FechaDelux from "./componentes/FechaDelux";
    import GoodWhises from "./componentes/GoodWhises";
    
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
    
    const Separador3Bd = () => (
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
    
    const SepTitleBoda = () => (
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
    
    const ImageSepBd = ( )=> (
    <div className="imagensepa">
      <img className="decoracion imagen-v" src={imagenes.img11} alt="Decoración" />
    </div>
    )
    
    const cuenta = " xxxxxxxxxxxx"; // Número de cuenta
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
    const UbicacionBD = ({ titulo, direccion, hora, imagen, link }) => (
      <a className="ubicacionBD" href={link} target="_blank" rel="noopener noreferrer">
        <div>
            <img className="fotoBD aparecerBD" src={imagen} alt={`Ubicación: ${titulo}`} />
          <p className="lugarBD">{titulo}</p>
          <span className="direccionBD">{direccion}</span>
          <span className="horaBD aparecerBD">{hora}</span>
          <div className="botonBD aparecerBD">Ir al Mapa</div>
        </div>
      </a>
    );
    
    const ConfirmacionMemo = React.memo(Confirmacion);
    
    function InvBoda({ totalInvitadosInvitacion }) {
      const [sobreAbierto, setSobreAbierto] = useState(false);
      const [mostrarSobre, setMostrarSobre] = useState(true);
      const [mostrarBoton, setMostrarBoton] = useState(true);
    
      const { cliente } = useParams();
      const location = useLocation();
      const query = new URLSearchParams(location.search);
      const idInvitacion = useMemo(() => query.get("id")?.trim().toLowerCase() || "", [query]);
    
      const [nombreInvitacion, setNombreInvitacion] = useState(() => {
        return localStorage.getItem("nombreInvitado") || "Querido invitado";
      });
    
      const nombreNormalizado = nombreInvitacion.trim().toLowerCase();
      const esNombreGenerico = [
        "estas invitado",
        "invitado no registrado",
        "invitado desconocido",
        "querido invitado"
      ].includes(nombreNormalizado);
    
      
    
        useEffect(() => {
        // Solo consultar Firestore si NO hay nombre en localStorage
        if (localStorage.getItem("nombreInvitado")) return;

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
            localStorage.setItem("nombreInvitado", nombre || "Invitado especial");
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
      <>
        <div className="InvBoda">
        <AudioController />
        {mostrarSobre && (
          <div className={`sobreBD ${sobreAbierto ? "abierto" : ""}`} translate="no">
            <div className="upBD" id="sobre_hoja1"></div>
              <button className={`blasonBD ${!mostrarBoton ? "oculto" : ""}`}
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
                      <div className={esNombreGenerico ? "nombre-centradoBD" : ""} translate="no">
                        {nombreInvitacion}
                        <br />
                        {!esNombreGenerico && <h4 className="portadaBD">Estás invitado</h4>}
                      </div>
                    ),
                  }}
                />
                <h5 className="clickBD">¡Haz Click aqui!</h5>
                <img className="selloBD" src={imagenes.SelloCera} alt="Sello de cera" />
              </button>
    
            <div className="downBD" id="sobre_hoja2"></div>
          </div>
        )}
    
        {/* Contenido cargado desde el inicio pero oculto hasta abrir el sobre */}
        <div
          className="contenidoBD InvBoda-tema" translate="no"
          style={{
            opacity: sobreAbierto ? 1 : 0,
            pointerEvents: sobreAbierto ? "auto" : "none",
            transition: "opacity 0.5s ease"
            
          }}
        >
          {<div className="contenidoBD fondoElegante" style={{ backgroundImage: `url(${imagenes.blancodorado2})` }} translate="no">
              {/* MARK: Decoraciones */}
              <div className="extremosBD">
                <div className="topBD">
                  <img className="top-imgBD" src={imagenes.flor1} alt="Decoración superior" />
                </div>
                <div className="bottomBD">
                  <img className="bottom-imgBD" src={imagenes.flor2} alt="Decoración inferior" />
                </div>
              </div>
    
              {/* MARK: Nombre */}
              <div className="encabezadoBD">
                <h1 className="eventoBD">Nuestra Boda</h1>
                <SepTitleBoda/>
                <h2 className="nombre-principalBD">Juan Pablo <br/>y <br/> Aranza</h2>
              </div>
    
              {/* MARK: Foto */}
              <div className="fotoBD aparecerBD">
                <img className="principalBD" src={imagenes.XV} alt="Foto de la festejada" />
                <img className="aro-fotoBD" src={imagenes.AroFlor} alt="Aro decorativo" />
              </div>
    
              <div className="DateMD">
                <FechaDelux
                  colorMes="#ba8100"
                  colorNumero="#000"
                  colorExtra="#000"
                  colorDia="#ba8100"
                  colorLineas="#000"
                  fondo="#fdfdfd07"
                />
              </div>
    
              <h1 className="relojBD">¡Solo Faltan!</h1>
              <Countdown day={0} month={"diciembre"} year={0} time={"0"} />
              <Separador3Bd />
    
              {/* MARK: Frases */}
              <AnimacionScroll className="fraseBD show-p-y">
                <h1 className="invitBD">Estan invitado a<br/> nuestra Boda</h1>
                "Hoy quiero invitarte a un día que marcará nuestras vidas para siempre. 
                Una celebración de amor, unión y esperanza, rodeados de quienes más queremos. 
                Nuestra boda no es solo un evento, es el inicio de una historia compartida, y no sería 
                completa sin tu presencia, tu alegría y tu cariño.
                Acompáñanos en este momento único, donde cada mirada, cada abrazo y cada sonrisa 
                serán parte de un recuerdo que guardaremos por siempre en el corazón."
              </AnimacionScroll>
    
              <Separador3Bd />
    
              {/* MARK: Ubicaciones */}
              <AnimacionScroll className="iglesiaBD show-p-x">
              <UbicacionBD
                titulo="Rectoría Nuestra Señora Del Refugio"
                direccion="Av. Insurgentes Manzana 001, Capula, 54603 Tepotzotlán, Méx."
                hora="3:45 PM"
                imagen={imagenes.iglesia}
                link="https://maps.app.goo.gl/vYWZwYKARzAEtoH59"
              />
              </AnimacionScroll>
    
              <AnimacionScroll className="recepcionBD show-n-x">
              <UbicacionBD
                titulo="Jardín El Paraíso"
                direccion="Av Ignacio Zaragoza 9, Sta Maria Tianguistengo, 54710 Cuautitlán Izcalli, Méx."
                hora="5:10 PM"
                imagen={imagenes.Salon22}
                link="https://maps.app.goo.gl/j22ygmXXVu367w5u5"
              />
              </AnimacionScroll>
    
              <ImageSepBd />
    
              {/* MARK: Familia*/}
              <div className="familiaBD">
                <AnimacionScroll className="PadresBD show-n-x">
                  <h1 className="frase2BD">Con la bendicion de Dios<br/>&<br/> de nuestros padres:</h1>
                  <h1 className="nombreBD">Padres de la Novia</h1>
                  <Separador3Bd />
                  <p className="parentBD textoBD">Angel Ortega Paredez<br />&<br />Jazmin Vazquez</p>
                </AnimacionScroll>
                <AnimacionScroll className="PadrinosBD show-p-x">
                  <h1 className="nombreBD">Padres del Novio</h1>
                  <Separador3Bd />
                  <p className="parentBD textoBD">Jose Miguel Monroy<br />&<br />Aracely Ortega Paredez</p>
                </AnimacionScroll>
                <AnimacionScroll className="PadresBD show-n-x">
                <h1 className="frase2BD">Y la compañia de nuestros<br/> padrinos:</h1>
                <h1 className="nombreBD">Padrinios de Velación</h1>
                <Separador3Bd />
                <p className="parentBD textoBD">Jose Miguel Monroy<br />&<br />Aracely Ortega Paredez</p>
                </AnimacionScroll>
                <AnimacionScroll className="PadresBD show-p-x">
                <h1 className="nombreBD">Damas de Honor</h1>
                <Separador3Bd />
                <p className="parentBD textoBD">Jose Miguel Monroy<br />&<br />Aracely Ortega Paredez</p>
                </AnimacionScroll>
              </div>
    
              {/* MARK: SPI */}
              <div className="imagensepaBD">
                <img className="decoracionBD imagen-vBD" src={imagenes.img12} alt="Decoración" />
              </div>
    
              {/* MARK: Separador*/}
              <h2 className="AlbumBD ith2BD">Album de Fotos</h2>
              <Separador3Bd />
              <Galeria />
              <Separador3Bd />
    
              {/* MARK: SPI */}
              <div className="imagensepaBD">
                <img className="decoracionBD imagen-vBD" src={imagenes.img12} alt="Decoración" />
              </div>
    
              <h2 className="ith2BD">Programa del Evento</h2>
              <Separador3Bd />
              <Itinerario />
              <Separador3Bd />
    
              {/* MARK: SPI */}
              <div className="imagensepaBD">
                <img className="decoracionBD imagen-vBD" src={imagenes.img12} alt="Decoración" />
              </div>
    
              {/* MARK: Regalos */}
              <AnimacionScroll className="MesaRegalosBD show-n-y">
                <h2 className="ith2BD textstyleBD">Mesa de Regalos</h2>
                <Separador3Bd/>
                <p>Gracias por ser parte de este momento único. Si deseas regalarme algo
                  pero no tienes algo en mente aquí te dejamos algunas opciones disponibles:
                </p>
                <div className="OpcionesBD">
                  <div className="EfectivoBD">
                    <img src={imagenes.Efectivo}></img>
                    <p>Efectivo</p>
                  </div>
                  <div className="RegaloBD">
                    <img src={imagenes.regalo}></img>
                    <p>Regalo</p>
                  </div>
                </div>
                <p className="NotaBD">Si deseas regalar efectivo, en el evento habrá una pequeña cajita con sobres
                  donde podrás dejar un gesto especial.
                </p>
    
            
                
                <h2 className="ith2BD textstyle">Datos Bancarios</h2>
                {/* <Separador3Bd/>
                <p>No es necesario estar cerca para hacer sentir el amor y cariño.
                    Si lo prefieres, puedes hacer una transferencia bancaria como regalo 
                    a la siguiente cuenta:
                </p> */}
                <div className="tarjetasBD" data-icono="tarjetas"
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
                        <button className="boton-copiarBD" onClick={copiarCuenta}>Copiar</button>
                        <p><span className="label">CLABE Interbancaria:</span>{ClabeInter}</p>
                        <button className="boton-copiarBD" onClick={copiarClabeInter}>Copiar</button>
                        <p><span className="label">Banco:</span> Nombre del Banco</p>
                        <p><span className="label">Titular:</span> [Nombre del Titular]</p>
                    </div>
                </div>
              </AnimacionScroll>

              {/* MARL: GoodWhises */}
              <h1 className="ith1BD">GoodWhises</h1>
              <Separador3Bd/>
              <GoodWhises
                colorFondo="#fff"
                colorTexto="#ba8100"
                colorBoton="#ba8100"
                colorBotonTexto="#ffffff"
              />


              {/* MARK: Confirmacion */}
              <AnimacionScroll className="fraseBD show-p-y">
              <h2 className="ith2BD">¡Confirma tu Asistencia!</h2>
              </AnimacionScroll>
              <div className="extraBD">
                <h1 className="informacionBD" >Favor de confirmar su asistencia antes del 10 de Diciembre</h1>
              </div>
              
              <Confirmacion
                buttonText11="Confirmar asistencia"
                buttonLink11="https://api.whatsapp.com/send?phone=+5619060019&text=Con gusto estaré presente para compartir este momento tan especial."
                buttonText22="No puedo asistir"
                buttonLink22="https://api.whatsapp.com/send?phone=+5619060019&text=Gracias por la invitación. Me encantaría estar presente, pero esta vez no será posible."
                
              />
              {/* <Separador3Bd/> */}
            </div>}
        </div>
        </div>
      </>
    );
    
    }
    
export default InvBoda;
    