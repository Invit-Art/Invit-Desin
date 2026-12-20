import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { db } from "../../Database/firebaseConfig";
import { collection, onSnapshot, query, where, getDocs, doc } from "firebase/firestore";
import "./Salon.css";

const Salon = () => {
  const { idSalon, token } = useParams();
  const [mesas, setMesas] = useState([]);
  const [eventConfig, setEventConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!idSalon || !token) {
        setErrorMsg("URL incompleta.");
        setLoading(false);
        return;
    }
    
    const fetchEvent = async () => {
      try {
        const qConfig = query(collection(db, "ConfigAccesos"), where("idSalon", "==", idSalon));
        const snapConfig = await getDocs(qConfig);

        if (!snapConfig.empty) {
          const configData = snapConfig.docs[0].data();
          if (configData.token === token) {
            setEventConfig(configData);
            const { idCliente, categoria } = configData;

            // Path: [Categoria]/[idCliente]/Mesas
            const mesasRef = collection(db, categoria || "XV Años", idCliente, "Mesas");
            const unsubscribe = onSnapshot(mesasRef, (snapshot) => {
               setMesas(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
               setLoading(false);
            }, (err) => {
               setErrorMsg("Error al obtener las actualizaciones de mesas.");
               setLoading(false);
            });

            return () => unsubscribe();
          } else {
            setErrorMsg("Token de salón incorrecto.");
            setLoading(false);
          }
        } else {
          setErrorMsg("ID de salón no reconocido.");
          setLoading(false);
        }
      } catch (err) {
        setErrorMsg("Error de conexión con el salón.");
        setLoading(false);
      }
    };

    fetchEvent();
  }, [idSalon, token]);

  if (loading) return <div className="loader-box">📊 Cargando estadísticas del salón...</div>;
  if (errorMsg) return <div className="error-acceso">🚫 {errorMsg}</div>;

  const totalAdultos = mesas.reduce((acc, current) => acc + current.invitados.reduce((a, b) => a + (b.adultos || b.total), 0), 0);
  const totalNiños = mesas.reduce((acc, current) => acc + current.invitados.reduce((a, b) => a + (b.niños || 0), 0), 0);
  const totalGeneral = totalAdultos + totalNiños;

  return (
    <div className="salon-container glass">
      <header className="salon-header glass">
        <h1>Salón ADM</h1>
        <p>Salón Referencia: {idSalon}</p>
      </header>
      
      <section className="stats-panel">
        <div className="stat-card glass">
          <h3>Total Invitados</h3>
          <span className="stat-value">{totalGeneral}</span>
          <div className="stat-sub">
            <span>{totalAdultos} Adultos</span>
            <span>{totalNiños} Niños</span>
          </div>
        </div>
        <div className="stat-card glass">
           <h3>OCUPACIÓN</h3>
           <span className="stat-value">{mesas.filter(m => m.invitados.length >= m.capacidad).length} / {mesas.length}</span>
           <p>Mesas Llenas</p>
        </div>
      </section>

      <section className="floor-plan">
        <h2>Distribución Real de Mesas</h2>
        <div className="map-grid">
           {mesas.map(mesa => (
             <div key={mesa.id} className={`mesa-item ${mesa.tipo} glass`}>
                <div className="mesa-circle glass">
                   <span>Mesa {mesa.numero}</span>
                   <small>{mesa.invitados.length} Pax</small>
                </div>
                <div className="mesa-details">
                   <ul>
                      {mesa.invitados.map((i, idx) => <li key={idx}>{i.nombre} ({i.total} pases)</li>)}
                   </ul>
                </div>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
};

export default Salon;
