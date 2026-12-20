import React, { useState, useEffect } from "react";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "../Database/firebaseConfig";
import { compartirPorWhatsApp } from "../Component/component";
import "./MostrarInvitaciones.css";

const MostrarInvitaciones = ({ CATEGORIA_EVENTO, NOMBRE_CLIENTE, setListaInvitaciones, setLinkPrevisualizacion }) => {
  const [invitaciones, setInvitaciones] = useState([]);

  useEffect(() => {
    if (!CATEGORIA_EVENTO || !NOMBRE_CLIENTE) return;

    const invitacionesRef = collection(db, CATEGORIA_EVENTO, NOMBRE_CLIENTE, "invitaciones");
    const unsubscribe = onSnapshot(invitacionesRef, (querySnapshot) => {
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setInvitaciones(data);
      if (setListaInvitaciones) setListaInvitaciones(data);
    });
    return () => unsubscribe();
  }, [CATEGORIA_EVENTO, NOMBRE_CLIENTE]);

  const eliminarInvitacion = async (id) => {
    if (!window.confirm("¿Seguro que quieres eliminar esta invitación?")) return;
    try {
      const docRef = doc(db, CATEGORIA_EVENTO, NOMBRE_CLIENTE, "invitaciones", id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Error al eliminar:", error);
    }
  };

  const totalN = invitaciones.reduce((t, i) => t + (i.invitadosNiños || 0), 0);
  const totalA = invitaciones.reduce((t, i) => t + (i.invitadosAdultos || 0), 0);
  const totalG = totalN + totalA;

  return (
    <div className="admin-tables-container glass">
      <section className="stats-cards">
        <div className="stat-item glass gold-border">
          <span className="stat-label">👥 Adultos</span>
          <span className="stat-value">{totalA}</span>
        </div>
        <div className="stat-item glass gold-border">
          <span className="stat-label">👶 Niños</span>
          <span className="stat-value">{totalN}</span>
        </div>
        <div className="stat-item glass highlight">
          <span className="stat-label">✨ Total General</span>
          <span className="stat-value">{totalG}</span>
        </div>
      </section>

      <section className="invitations-table-section glass">
        <div className="table-header">
          <h2>Lista de Invitaciones Guardadas</h2>
          <span className="count-badge">{invitaciones.length} Registros</span>
        </div>

        <div className="table-responsive">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Invitado</th>
                <th>Pases</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {invitaciones.length > 0 ? (
                invitaciones.map((invit) => (
                  <tr key={invit.id}>
                    <td className="col-name">
                      <strong>{invit.nombre}</strong>
                      {invit.mesaAsignada && <span className="mesa-tag">Mesa {invit.mesaAsignada}</span>}
                    </td>
                    <td>
                      <div className="pases-info">
                        <span>{invit.invitadosAdultos} Ad.</span>
                        {invit.invitadosNiños > 0 && <span>{invit.invitadosNiños} Niñ.</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${invit.confirmado ? "confirmed" : "pending"}`}>
                        {invit.confirmado ? "Confirmado" : "Pendiente"}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button className="btn-actions view" title="Ver" onClick={() => setLinkPrevisualizacion(invit.link)}>👁️ Ver</button>
                      <button className="btn-actions zap" title="WhatsApp" onClick={() => compartirPorWhatsApp(invit.link, invit.nombre)}>📱 Compartir</button>
                      <button className="btn-actions del" title="Eliminar" onClick={() => eliminarInvitacion(invit.id)}>❌</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty-msg">No hay invitaciones registradas todavía.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default MostrarInvitaciones;
