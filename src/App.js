import React, { useState, useEffect, useCallback } from "react";
import { db } from "./Database/firebaseConfig";
import { query, where, collection, doc, setDoc, getDocs } from "firebase/firestore";

import axios from "axios";
import FotoSection from "./FotoSection";
import FormGen from "./ClientUser/FormGen";
import Invitacion from "./Invitacion";
import XVDelux from "./XV/RoseGarden";
import imagenes from "./assets/imagenes";
import "./invit.css";
import SendInvitacion from "./Database/SendInvitacion";
import MostrarInvitaciones from "./Database/MostrarInvitaciones";
import RegistroCliente from "./Database/RegistroCliente";  // ajusta la ruta según dónde lo guardaste


import Login from "./Database/Login";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./Database/firebaseConfig";
import { signOut } from "firebase/auth";

const generarID = (nombreOriginal) => {
  return nombreOriginal
    .normalize("NFD")                   // separa los acentos
    .replace(/[\u0300-\u036f]/g, "")   // elimina los acentos
    .replace(/\s+/g, "")               // elimina espacios
    .toLowerCase();                    // convierte a minúsculas
};


const App = () => {
  const [nombre, setNombre] = useState(() => {
    return localStorage.getItem("nombreInvitado") || "Invitado";
  });
  const [invitadosAdultos, setInvitadosAdultos] = useState(() => {
    return parseInt(localStorage.getItem("invitadosAdultos")) || 1;
  });
  const [invitadosNiños, setInvitadosNiños] = useState(() => {
    return parseInt(localStorage.getItem("invitadosNiños")) || 0;
  });
  const [incluirNiños, setIncluirNiños] = useState(() => {
    return localStorage.getItem("incluirNiños") === "true";
  });
  const [totalInvitados, setTotalInvitados] = useState(1);
  const [linkGenerado, setLinkGenerado] = useState("");
  const [linkAcortado, setLinkAcortado] = useState("");
  const [mostrarMensaje, setMostrarMensaje] = useState(false);
  const [listaInvitaciones, setListaInvitaciones] = useState([]);
  const [nombreCliente, setNombreCliente] = useState("CIE-0014-EJHW"); // ID de prueba para el Salon
  const [categoriaEvento, setCategoriaEvento] = useState("XV Años");
  const [invitationConfig, setInvitationConfig] = useState({ slug: '', token: '', design: '' });
  // Guardar datos del remitente en tiempo real
  useEffect(() => {
    localStorage.setItem("nombreInvitado", nombre);
    localStorage.setItem("invitadosAdultos", invitadosAdultos);
    localStorage.setItem("invitadosNiños", invitadosNiños);
    localStorage.setItem("incluirNiños", incluirNiños);
  }, [nombre, invitadosAdultos, invitadosNiños, incluirNiños]);

  const [linkPrevisualizacion, setLinkPrevisualizacion] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState(null); 
  const [menuVisible, setMenuVisible] = useState(false);
  const [verificandoSesion, setVerificandoSesion] = useState(true); 

  // Manejo de Sesion
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUsuarioActual(user);
        setLinkPrevisualizacion(false);
      } else {
        setUsuarioActual(null);
      }
      setVerificandoSesion(false); // ✅ Ahora sí puedes renderizar
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    signOut(auth).then(() => {
      // 🔄 Limpiar todos los estados relacionados con la sesión anterior
      setUsuarioActual(null);
      setNombre("Invitado");
      setInvitadosAdultos(1);
      setInvitadosNiños(0);
      setIncluirNiños(false);
      setTotalInvitados(1);
      setLinkGenerado("");
      setLinkAcortado("");
      setLinkPrevisualizacion(false); // 👈 este es el importante
      setListaInvitaciones([]);
      setNombreCliente("Invitado");
      setCategoriaEvento("XV Años");
      setMostrarMensaje(false);
      setMenuVisible(false);

      // 🧹 Limpiar localStorage si lo deseas
      localStorage.removeItem("nombreInvitado");
      localStorage.removeItem(`tieneAcceso_${usuarioActual?.email}`);
      localStorage.removeItem(`fechaLimite_${usuarioActual?.email}`);
    });
  };


  // Mensaje Genrado y scroll
  useEffect(() => {
    if (linkGenerado) {
      setMostrarMensaje(true);

      // 📌 Ocultar el mensaje después de 5 segundos
      const timer = setTimeout(() => {
        setMostrarMensaje(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [linkGenerado]);

  useEffect(() => {
    const manejarScroll = () => {
      setMostrarMensaje(false); // 📌 Ocultar cuando el usuario hace scroll
    };

    window.addEventListener("scroll", manejarScroll);
    return () => window.removeEventListener("scroll", manejarScroll);
  }, []);


  // Validacion del Cliente y acceso por fecha 
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const cliente = urlParams.get("cliente") || "Invitado";  // ✅ Captura el cliente de la URL
    setNombreCliente(cliente);
  }, []);

  useEffect(() => {
    const obtenerDatosCliente = async () => {
      if (!usuarioActual?.email) return;

      try {
        const categoriasPosibles = ["XV Años", "Empresas", "Bodas", "Baby Shower", "Fiestas", "Bautizos"]; // añadimos Bautizos
        for (const categoria of categoriasPosibles) {
          const clientesRef = collection(db, "Clientes", "Categorias", categoria);
          const snapshot = await getDocs(clientesRef);

          for (const docSnap of snapshot.docs) {
            const data = docSnap.data();
            if (data.correo === usuarioActual.email) {
              const idFinal = docSnap.id;
              setNombreCliente(idFinal);
              setCategoriaEvento(categoria);

              // 🔍 Buscar Config de Invitación (Slug, Token, Diseño)
              try {
                const qConfig = query(collection(db, "ConfigAccesos"), where("idCliente", "==", idFinal));
                const snapConfig = await getDocs(qConfig);
                if (!snapConfig.empty) {
                  const configData = snapConfig.docs[0].data();
                  setInvitationConfig({
                    slug: configData.slug || '',
                    token: configData.token || '',
                    design: configData.tipoInvitacion || (categoria === "Bautizos" ? "GodGarden" : "RoseGarden")
                  });
                }
              } catch (e) {
                console.error("Error fetching config:", e);
              }
              return;
            }
          }
        }
      } catch (error) {
      }
    };

    obtenerDatosCliente();
  }, [usuarioActual]);

  const CATEGORIA_EVENTO = categoriaEvento;
  const NOMBRE_CLIENTE = nombreCliente;

  const actualizarDatos = async (nombreInvitado, nuevoNombre, nuevaCantidadAdultos, nuevaCantidadNiños, incluirNiños) => {
    if (!nombreInvitado || typeof nombreInvitado !== "string" || nombreInvitado.trim() === "") {
      console.error("❌ Error: `nombreInvitado` no tiene un valor válido.");
      return;
    }

    let nombreLimpio = nuevoNombre.replace(/\s+/g, " ").trim();
    const idInvitacion = generarID(nombreInvitado);
    
    // 🔗 Nueva estructura de Link: /Diseño/slug/token?id=idInvitacion
    const DOMAINS_MAP = {
      "Bautizos": "invitdesingart-btzo.web.app",
      "XV Años": "invitdesingart-xv.web.app"
    };

    const host = DOMAINS_MAP[CATEGORIA_EVENTO] || "invitdesingart-btzo.web.app";
    const design = invitationConfig.design || (CATEGORIA_EVENTO === "Bautizos" ? "GodGarden" : "RoseGarden");
    const slug = invitationConfig.slug || NOMBRE_CLIENTE;
    const token = invitationConfig.token || "guest";
    
    const nuevoLink = `https://${host}/${design}/${slug}/${token}/inv?id=${idInvitacion}`;
    const totalInvitadosCalculado = nuevaCantidadAdultos + (incluirNiños ? nuevaCantidadNiños : 0);

    // 📌 Corregir la asignación de estados
    setNombre(nombreInvitado);
    setInvitadosAdultos(nuevaCantidadAdultos);
    setInvitadosNiños(nuevaCantidadNiños);
    setTotalInvitados(totalInvitadosCalculado);
    setLinkGenerado(nuevoLink);
    setLinkPrevisualizacion(nuevoLink);
    setMostrarMensaje(true);
    setTimeout(() => setMostrarMensaje(false), 5000);

    try {
      const uid = auth.currentUser?.uid;  // 🔐 Obtén el UID del usuario logueado
      await setDoc(doc(db, CATEGORIA_EVENTO, NOMBRE_CLIENTE, "invitaciones", idInvitacion), {
        id: idInvitacion,
        nombre: nombreInvitado,
        invitadosAdultos: nuevaCantidadAdultos,
        invitadosNiños: nuevaCantidadNiños,
        totalInvitados: totalInvitadosCalculado,
        categoria: CATEGORIA_EVENTO,
        cliente: NOMBRE_CLIENTE,
        uidUsuario: uid,  // ✅ Lo agregas aquí
        link: nuevoLink,
        timestamp: new Date(),
      });

      const response = await axios.get(`https://tinyurl.com/api-create.php?url=${nuevoLink}`);
      setLinkAcortado(response.data);
    } catch (error) {
    }
  };

  const handleCompartir = () => {
    if (!linkGenerado) {
      alert("Primero genera la invitación antes de compartirla.");
      return;
    }

    // 📌 Copia el enlace al portapapeles
    navigator.clipboard.writeText(linkGenerado);

    // 📌 Enviar el enlace por WhatsApp
    const mensajeWhatsApp = `¡Hola! Te comparto la invitación: ${linkGenerado}`;
    const urlWhatsApp = `https://api.whatsapp.com/send?phone=+5619060019&text=${encodeURIComponent(mensajeWhatsApp)}`;

    window.open(urlWhatsApp, "_blank");
  };

  useEffect(() => {
    const validarAccesoPorFecha = async () => {
      if (!usuarioActual?.email) return;

      const keyCorreo = usuarioActual.email; // clave única por cuenta
      const accesoLocal = localStorage.getItem(`tieneAcceso_${keyCorreo}`);
      const fechaLocal = localStorage.getItem(`fechaLimite_${keyCorreo}`);

      const haExpiradoPorFecha = (fecha) => {
        const hoy = new Date().toISOString().split("T")[0];
        const limite = new Date(fecha).toISOString().split("T")[0];
        return hoy > limite;
      };

      if (accesoLocal !== null && fechaLocal !== null) {
        const haExpirado = haExpiradoPorFecha(fechaLocal);
        const tieneAcceso = !haExpirado;

        setUsuarioActual((prev) => ({
          ...prev,
          fechaLimite: fechaLocal,
          tieneAcceso,
        }));

        if (!tieneAcceso) {
        }

        return;
      }

      try {
        const categorias = ["XV Años", "Empresas", "Bodas", "Baby Shower", "Bautizos"];

        for (const categoria of categorias) {
          const clientesRef = collection(db, "Clientes", "Categorias", categoria);
          const q = query(clientesRef, where("correo", "==", usuarioActual.email));
          const snapshot = await getDocs(q);

          if (!snapshot.empty) {
            const docSnap = snapshot.docs[0];
            const data = docSnap.data();

            const fechaLimite = data.fechaLimite;
            const haExpirado = haExpiradoPorFecha(fechaLimite);
            const tieneAcceso = !haExpirado;

            const keyCorreo = usuarioActual.email; // o email del cliente desde Firestore
            localStorage.setItem(`fechaLimite_${keyCorreo}`, fechaLimite);
            localStorage.setItem(`tieneAcceso_${keyCorreo}`, tieneAcceso.toString());

            setUsuarioActual((prev) => ({
              ...prev,
              fechaLimite,
              tieneAcceso,
              rutaPersonalizada: data.rutaPersonalizada || "",
            }));

            setCategoriaEvento(categoria);
            return;
          }
        }

        setUsuarioActual((prev) => ({ ...prev, tieneAcceso: false }));
      } catch (error) {
        console.error("Error validando acceso:", error);
      }
    };

    validarAccesoPorFecha();
  }, [usuarioActual?.email]);

  return (
    <div className="fondo-app">
      {verificandoSesion ? (
        <div className="loader-contenedor">
          <span className="loader"></span>
          <p>Cargando...</p>
        </div>
      ) : !usuarioActual ? (
        <Login 
          setVerificandoSesion={setVerificandoSesion} 
          setUsuarioActual={setUsuarioActual} 
          onLogin={() => console.log("Login exitoso")} 
        />
      ) : (
        <div className="App">
          {mostrarMensaje && (
            <header className="invitacion-creada">
              <h1>🎉 Tu invitación ha sido creada 🎉</h1>
            </header>
          )}

          {menuVisible && (
            <div className="sidebar-overlay" onClick={() => setMenuVisible(false)}>
              <div className="admin-sidebar glass" onClick={e => e.stopPropagation()}>
                <div className="sidebar-header">
                  <div className="user-info">
                    <div className="avatar">🤴</div>
                    <div className="user-details">
                      <p className="user-email">{usuarioActual?.email || "Anfitrión"}</p>
                      <span className="event-tag">{categoriaEvento} - {nombreCliente}</span>
                    </div>
                  </div>
                  <button className="close-btn" onClick={() => setMenuVisible(false)}>×</button>
                </div>

                <ul className="sidebar-nav">
                  <li className="nav-item active" onClick={() => setMenuVisible(false)}>
                    <i className="fa-solid fa-gauge-high"></i>
                    <span>Dashboard Central</span>
                  </li>
                  <li className="nav-item" onClick={() => {
                    window.open(`/Hostess/XV-MI-KGZCFQ-SH/GJA9U6`, "_blank");
                    setMenuVisible(false);
                  }}>
                    <i className="fa-solid fa-qrcode"></i>
                    <span>Escáner Hostess</span>
                  </li>
                  <li className="nav-item" onClick={() => {
                    window.open(`/SalonADM/XV-MI-KGZCFQ-SH/GJA9U6`, "_blank");
                    setMenuVisible(false);
                  }}>
                    <i className="fa-solid fa-chart-line"></i>
                    <span>Vista Salón</span>
                  </li>
                  <li className="nav-divider"></li>
                  <li className="nav-item logout" onClick={handleLogout}>
                    <i className="fa-solid fa-power-off"></i>
                    <span>Cerrar Gestión</span>
                  </li>
                </ul>
                
                <div className="sidebar-footer">
                  <p>© 2026 Invit-Desin Art</p>
                  <small>Versión 2.5 Admin</small>
                </div>
              </div>
            </div>
          )}

          {!menuVisible && (
            <button className="hamburger-btn glass" onClick={() => setMenuVisible(true)}>
              <div className="bar"></div>
              <div className="bar"></div>
              <div className="bar"></div>
            </button>
          )}

          {/* ✅ Dashboard Central del Anfitrión (Todo en uno) */}
          <FormGen
            actualizarDatos={actualizarDatos}
            idCliente={nombreCliente} 
            categoriaEvento={categoriaEvento}
            setLinkPrevisualizacion={setLinkPrevisualizacion}
          />

          {linkPrevisualizacion && (
            <section className="contenedor-iframe">
              <h2 className="titulo-iframe">🔍 Vista previa de las invitaciones</h2>
              <iframe
                src={linkPrevisualizacion}
                title="Previsualización de las invitaciones"
                className="iframe-preview"
                allow="fullscreen"
                loading="lazy"
                sandbox="allow-scripts allow-same-origin"
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
