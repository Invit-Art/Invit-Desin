import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { db } from "../../Database/firebaseConfig";
import { collection, query, where, getDocs, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { Html5QrcodeScanner } from "html5-qrcode";
import "./Hostess.css";

const Hostess = () => {
  const { idSalon, token } = useParams();
  const [eventConfig, setEventConfig] = useState(null);
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeMesa, setActiveMesa] = useState(null);

  useEffect(() => {
    if (!idSalon || !token) {
        setErrorMsg("URL incompleta.");
        setLoading(false);
        return;
    }

    const fetchConfig = async () => {
      try {
        const q = query(collection(db, "ConfigAccesos"), where("idSalon", "==", idSalon));
        const snap = await getDocs(q);
        
        if (!snap.empty) {
          const configData = snap.docs[0].data();
          if (configData.token === token) {
            setEventConfig(configData);
            const { idCliente, categoria } = configData;
            
            // Path: [Categoria]/[idCliente]/Mesas
            const mesasRef = collection(db, categoria || "XV Años", idCliente, "Mesas");
            const unsubscribeMesas = onSnapshot(mesasRef, (snapshot) => {
               setMesas(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
               setLoading(false);
            }, (err) => {
               console.error("Error tables stream:", err);
               setErrorMsg("Error al conectar con las mesas.");
               setLoading(false);
            });

            return () => unsubscribeMesas();
          } else {
            setErrorMsg("Token inválido.");
            setLoading(false);
          }
        } else {
          setErrorMsg("Evento no encontrado.");
          setLoading(false);
        }
      } catch (err) {
        setErrorMsg("Error de conexión.");
        setLoading(false);
      }
    };

    fetchConfig();
  }, [idSalon, token]);

  // Manejar el escaneo de QR
  useEffect(() => {
    let scanner = null;
    const element = document.getElementById("reader");
    
    const initScanner = () => {
      if (element && !loading && eventConfig) {
        scanner = new Html5QrcodeScanner("reader", { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true
        });
        
        scanner.render((decodedText) => {
           try {
             const url = new URL(decodedText);
             const idInvit = url.searchParams.get("id");
             if (idInvit) {
               const mesa = mesas.find(m => m.invitados.some(i => i.id === idInvit));
               if (mesa) {
                 setActiveMesa(mesa);
               } else alert("Invitado reconocido pero no tiene mesa asignada.");
             }
           } catch(e) { console.error("QR no válido"); }
        }, (err) => {});
      }
    };

    const timer = setTimeout(initScanner, 500);
    return () => {
      clearTimeout(timer);
      if (scanner) scanner.clear().catch(e => {});
    };
  }, [loading, eventConfig, mesas]);

  if (loading) return <div className="loader-box">Cargando Hostess...</div>;
  if (errorMsg) return <div className="error-acceso">🚫 {errorMsg}</div>;

  return (
    <div className="hostess-app">
      <header className="glass">
        <h1>Hostess Portal</h1>
        <p>Referencia: {idSalon}</p>
      </header>
      
      <div className="scanner-section glass">
        <div id="reader"></div>
        <p className="scanner-text">Escanee el QR del invitado para ver su mesa</p>
      </div>

      <section className="tables-map">
        <h2>Mapa de Distribución</h2>
        <div className="map-grid">
          {mesas.map(mesa => (
            <div key={mesa.id} className={`mesa-item ${mesa.tipo} ${activeMesa?.id === mesa.id ? "active" : ""}`} onClick={() => setActiveMesa(mesa)}>
              <div className="mesa-circle glass">
                <span>{mesa.numero}</span>
                <small>{mesa.invitados.length} / {mesa.capacidad}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {activeMesa && (
        <div className="modal-mesa glass" onClick={() => setActiveMesa(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Mesa {activeMesa.numero} ({activeMesa.invitados.length}/{activeMesa.capacidad})</h3>
            <ul className="guest-list">
               {activeMesa.invitados.map((i, idx) => <li key={idx}>{i.nombre} ({i.total} pases)</li>)}
            </ul>
            <button className="btn-close" onClick={() => setActiveMesa(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Hostess;
