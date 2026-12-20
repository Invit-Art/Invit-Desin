import React, { useState, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { db } from "../Database/firebaseConfig";
import { collection, doc, setDoc, updateDoc, onSnapshot, query, deleteDoc } from "firebase/firestore";
import { compartirPorWhatsApp } from "../Component/component";
import "./FormGen.css";

const FormGen = ({ actualizarDatos, idCliente, categoriaEvento, setLinkPrevisualizacion }) => {
  const [nombreInvitado, setNombreInvitado] = useState("");
  const [adultos, setAdultos] = useState(1);
  const [niños, setNiños] = useState(0);
  const [incluirNiños, setIncluirNiños] = useState(false);
  const [permitirExtra, setPermitirExtra] = useState(false);
  const [view, setView] = useState("create"); 
  const [invitaciones, setInvitaciones] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!idCliente || !categoriaEvento) return;
    const timeout = setTimeout(() => { if (loading) setLoading(false); }, 5000);

    const invitRef = collection(db, categoriaEvento, idCliente, "invitaciones");
    const unsubInvit = onSnapshot(invitRef, (snap) => {
      setInvitaciones(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const mesasRef = collection(db, categoriaEvento, idCliente, "Mesas");
    const unsubMesas = onSnapshot(mesasRef, async (snap) => {
      if (snap.empty) {
        const initial = Array.from({ length: 15 }, (_, i) => ({
          id: `mesa-${i + 1}`, numero: i + 1, tipo: "redonda", capacidad: 10, invitados: []
        }));
        for (const m of initial) { await setDoc(doc(db, categoriaEvento, idCliente, "Mesas", m.id), m); }
      } else {
        setMesas(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
      setLoading(false);
      clearTimeout(timeout);
    });

    return () => { unsubInvit(); unsubMesas(); clearTimeout(timeout); };
  }, [idCliente, categoriaEvento]);

  const handleCreate = (e) => {
    e.preventDefault();
    const total = adultos + (incluirNiños ? niños : 0);
    actualizarDatos(nombreInvitado, nombreInvitado, adultos, niños, incluirNiños, permitirExtra, total);
    setNombreInvitado("");
  };

  const handleEliminar = async (id) => {
    if (window.confirm("¿Confirmar eliminación absoluta?")) {
      await deleteDoc(doc(db, categoriaEvento, idCliente, "invitaciones", id));
    }
  };

  const assignMesa = async (invitId, mesaId) => {
    const mesaS = mesas.find(m => m.id === mesaId);
    const invitS = invitaciones.find(i => i.id === invitId);
    const mesaRef = doc(db, categoriaEvento, idCliente, "Mesas", mesaId);
    const nuovi = [...mesaS.invitados, { id: invitS.id, nombre: invitS.nombre, total: invitS.totalInvitados }];
    await updateDoc(mesaRef, { invitados: nuovi });
    await updateDoc(doc(db, categoriaEvento, idCliente, "invitaciones", invitId), { mesaAsignada: mesaS.numero });
  };

  const totalN = invitaciones.reduce((t, i) => t + (i.invitadosNiños || 0), 0);
  const totalA = invitaciones.reduce((t, i) => t + (i.invitadosAdultos || 0), 0);

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader-glass">
          <div className="spinner-gold"></div>
          <h2>Conectando Anfitrión...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper glass">
      {/* 🚀 HEADER PREMIUM */}
      <header className="dashboard-header-pro">
        <div className="brand-zone">
          <h1>Anfitrión <span>Admin</span></h1>
          <div className="event-pill">{categoriaEvento} • {idCliente}</div>
        </div>
        <nav className="tab-switcher glass">
          <button className={view === "create" ? "active" : ""} onClick={() => setView("create")}><i className="fa-solid fa-plus"></i> Invitados</button>
          <button className={view === "tables" ? "active" : ""} onClick={() => setView("tables")}><i className="fa-solid fa-chair"></i> Mesas</button>
          <button className={view === "stats" ? "active" : ""} onClick={() => setView("stats")}><i className="fa-solid fa-chart-simple"></i> Datos</button>
        </nav>
      </header>

      <main className="dashboard-content">
        {view === "create" && (
          <div className="view-vertical">
            {/* 📝 SECCIÓN SUPERIOR: CREACIÓN */}
            <section className="creation-section-glass glass gold-glow">
              <div className="section-title">
                <h3>Crear Nueva Invitación Digital</h3>
                <p>Define los pases y activa preferencias para tus invitados.</p>
              </div>
              <form onSubmit={handleCreate} className="creation-form-pro">
                <div className="input-group">
                  <label>Nombre del Invitado/Familia</label>
                  <input type="text" value={nombreInvitado} onChange={e => setNombreInvitado(e.target.value)} placeholder="Ej: Familia López Rodríguez" required />
                </div>
                <div className="row">
                  <div className="input-group">
                    <label>Adultos</label>
                    <input type="number" value={adultos} onChange={e => setAdultos(parseInt(e.target.value))} min="1" />
                  </div>
                  {incluirNiños && (
                    <div className="input-group">
                      <label>Niños</label>
                      <input type="number" value={niños} onChange={e => setNiños(parseInt(e.target.value))} min="0" />
                    </div>
                  )}
                </div>
                <div className="toggles-grid">
                  <label className="toggle-label"><input type="checkbox" checked={incluirNiños} onChange={e => setIncluirNiños(e.target.checked)} /> <span>Incluir Niños</span></label>
                  <label className="toggle-label"><input type="checkbox" checked={permitirExtra} onChange={e => setPermitirExtra(e.target.checked)} /> <span>Solicitud de Pases Extra</span></label>
                </div>
                <button type="submit" className="btn-generate-gold">Generar e Insertar</button>
              </form>
            </section>

            {/* 📋 SECCIÓN INFERIOR: LISTADO */}
            <section className="list-section-glass glass">
               <div className="list-header">
                  <div className="text">
                    <h3>Invitaciones Gestionadas</h3>
                    <div className="mini-stats">
                      <span>Ad: <strong>{totalA}</strong></span>
                      <span>Niñ: <strong>{totalN}</strong></span>
                      <span className="total">Total: <strong>{totalA + totalN}</strong></span>
                    </div>
                  </div>
                  <div className="badge-count">
                    <span>{invitaciones.length} Registros</span>
                  </div>
               </div>

               <div className="table-container-pro">
                  <table className="invitation-table-pro">
                    <thead>
                      <tr>
                        <th>Beneficiario</th>
                        <th>Asistencia</th>
                        <th>Ubicación</th>
                        <th>Vista QR</th>
                        <th>Gestión</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invitaciones.map(invit => (
                        <tr key={invit.id}>
                          <td className="guest-name">
                             <strong>{invit.nombre}</strong>
                             <span>{invit.idPedido || "Invitación Activa"}</span>
                          </td>
                          <td>
                            <div className="pases-pills">
                              <span className="pill adult">{invit.invitadosAdultos} Ad.</span>
                              {invit.invitadosNiños > 0 && <span className="pill child">{invit.invitadosNiños} Niñ.</span>}
                            </div>
                          </td>
                          <td>
                            <div className={`mesa-pill ${invit.mesaAsignada ? "assigned" : "pending"}`}>
                              {invit.mesaAsignada ? `Mesa ${invit.mesaAsignada}` : "⚠️ Pendiente"}
                            </div>
                          </td>
                          <td>
                            <div className="qr-preview-interaction" onClick={() => setLinkPrevisualizacion(invit.link)}>
                              <QRCodeCanvas value={invit.link || "N/A"} size={35} />
                              <i className="fa-solid fa-eye"></i>
                            </div>
                          </td>
                          <td className="management-actions">
                            <button className="btn-pro zap" title="Compartir vía WhatsApp" onClick={() => compartirPorWhatsApp(invit.link, invit.nombre)}>📱</button>
                            <button className="btn-pro del" title="Eliminar" onClick={() => handleEliminar(invit.id)}>❌</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </section>
          </div>
        )}

        {view === "tables" && (
          <div className="mesas-view-container view-fade-in">
            <div className="mesas-grid-pro">
              {mesas.map(mesa => (
                <div key={mesa.id} className={`mesa-card-pro ${mesa.tipo} ${mesa.invitados.length >= mesa.capacidad ? "mesa-full" : ""}`}>
                  <div className="mesa-shape-pro glass-gold" onClick={async () => {
                    const next = mesa.tipo === "redonda" ? "cuadrada" : "redonda";
                    await updateDoc(doc(db, categoriaEvento, idCliente, "Mesas", mesa.id), { tipo: next });
                  }}>
                    <span className="m-num">{mesa.numero}</span>
                    <span className="m-cap">{mesa.invitados.length}/{mesa.capacidad}</span>
                  </div>
                  <select className="mesa-assign-select" onChange={e => assignMesa(e.target.value, mesa.id)} defaultValue="">
                    <option value="" disabled>➕ Sentar Familia</option>
                    {invitaciones.filter(i => !i.mesaAsignada).map(i => (
                      <option key={i.id} value={i.id}>{i.nombre} ({i.totalInvitados})</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "stats" && (
          <div className="stats-view-container view-fade-in">
             <div className="master-stats">
               <div className="blob shadow-gold">
                 <small>Confirmados Adultos</small>
                 <h2>{totalA}</h2>
               </div>
               <div className="blob shadow-gold">
                 <small>Confirmados Niños</small>
                 <h2>{totalN}</h2>
               </div>
               <div className="blob highlight shadow-gold">
                 <small>Asistencia Proyectada</small>
                 <h2>{totalA + totalN}</h2>
               </div>
             </div>
             <div className="dashboard-occupancy glass">
                <h3>Ocupación Geográfica del Salón</h3>
                <div className="progress-track"><div className="fill" style={{ width: `${(mesas.filter(m => m.invitados.length > 0).length / mesas.length) * 100}%` }}></div></div>
                <p>Se han utilizado <strong>{mesas.filter(m => m.invitados.length > 0).length}</strong> mesas de <strong>{mesas.length}</strong> disponibles.</p>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FormGen;
