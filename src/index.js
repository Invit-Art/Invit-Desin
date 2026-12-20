import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Routes, Route, useParams, Navigate, useNavigate } from 'react-router-dom';
import { db } from './Firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

// Components
import Loader from './Component/Loader';
import initSecurity from './Security';
import ApiLocations from './Component/APIS/ApiLocations';

// Lazy loading templates
const RoseGarden2 = lazy(() => import('./XV/RoseGarden2'));
const VanGogh = lazy(() => import('./XV/VanGogh'));
const GodGarden = lazy(() => import('./Bautizo/GodGarden'));
const NuvoleBlu = lazy(() => import('./Bautizo/NuvoleBlu'));
const FormularioMaestro = lazy(() => import('./FormClient/FormularioMaestro'));
const App = lazy(() => import('./App'));
const Hostess = lazy(() => import('./ClientUser/Hostess/Hostess'));
const Salon = lazy(() => import('./ClientUser/Salon/Salon'));

const TEMPLATES_MAP = {
  "RoseGarden": RoseGarden2,
  "VanGogh": VanGogh,
  "GodGarden": GodGarden,
  "NuvoleBlu": NuvoleBlu
};

/**
 * Domain-based design restrictions mapping.
 */
const DOMAIN_RESTRICTIONS = {
  'invitdesingart-btzo.web.app': ['GodGarden', 'NuvoleBlu'],
  'invitdesingart-xv.web.app': ['RoseGarden', 'VanGogh'],
  // Allow all during local development
  'localhost': ['GodGarden', 'NuvoleBlu', 'RoseGarden', 'VanGogh']
};

/**
 * Dynamic Invitation & Admin Loader
 * This component validates access via ConfigAccesos and dynamically loads the required component.
 */
const DynamicLoader = ({ mode }) => {
  const { tipoInvitacion, slug, token, slugToken } = useParams();
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const validar = async () => {
      setLoading(true);
      setError(false);

      let currentSlug = slug;
      let currentToken = token;

      // Logic for /InvitForm/slug-token
      if (mode === 'admin' && slugToken) {
        const lastDashIndex = slugToken.lastIndexOf("-");
        if (lastDashIndex !== -1) {
          currentSlug = slugToken.substring(0, lastDashIndex);
          currentToken = slugToken.substring(lastDashIndex + 1);
        } else {
          // Fallback if no dash is present
          currentSlug = slugToken;
          currentToken = "";
        }
      }

      if (!currentSlug || !currentToken) {
        if (mode !== 'invitacion' || (!slug || !token)) {
          // If we don't have slug/token and it's not a direct param match, error out
        }
      }

      // Domain-Based Security Check
      if (mode === 'invitacion') {
        const hostname = window.location.hostname;
        const allowedDesigns = DOMAIN_RESTRICTIONS[hostname] || [];
        
        // If the design is NOT allowed for this domain AND it's not localhost, error out
        if (hostname !== 'localhost' && !allowedDesigns.includes(tipoInvitacion)) {
           console.warn(`Access denied: Design '${tipoInvitacion}' is not allowed for domain '${hostname}'`);
           setError(true);
           setLoading(false);
           return;
        }
      }

      try {
        const q = query(
          collection(db, "ConfigAccesos"),
          where("slug", "==", currentSlug),
          where("token", "==", currentToken)
        );
        const snap = await getDocs(q);

        if (!snap.empty) {
          const docData = snap.docs[0].data();

          // Validation: The template type must match the URL
          if (mode === 'invitacion') {
            if (docData.tipoInvitacion === tipoInvitacion) {
              setData({ ...docData, id: snap.docs[0].id });
            } else {
              console.warn("Template mismatch:", docData.tipoInvitacion, "vs", tipoInvitacion);
              setError(true);
            }
          } else {
            // Admin/Form mode doesn't necessarily need title validation but we keep the data
            setData({ ...docData, id: snap.docs[0].id });
          }
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Validation error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    validar();
  }, [slug, token, tipoInvitacion, slugToken, mode]);

  if (error) return <Navigate to="/404" replace />;
  if (loading || !data) return <Loader />;

  if (mode === 'invitacion') {
    const Componente = TEMPLATES_MAP[tipoInvitacion];
    if (!Componente) return <Navigate to="/404" replace />;

    return (
      <Suspense fallback={<Loader />}>
        <Componente idCliente={data.idCliente} />
      </Suspense>
    );
  }

  if (mode === 'admin') {
    return (
      <Suspense fallback={<Loader />}>
        <FormularioMaestro idCliente={data.idCliente} tipoEvento={data.tipoEvento} />
      </Suspense>
    );
  }

  return <Navigate to="/404" replace />;
};

/**
 * Localhost-only preview loader so templates can be styled/edited without a Firestore ConfigAccesos entry.
 */
const LocalPreviewLoader = () => {
  const { tipoInvitacion } = useParams();
  if (window.location.hostname !== 'localhost') {
    return <Navigate to="/404" replace />;
  }

  const Componente = TEMPLATES_MAP[tipoInvitacion];
  if (!Componente) return <Navigate to="/404" replace />;

  return (
    <Suspense fallback={<Loader />}>
      <Componente />
    </Suspense>
  );
};

/**
 * NotFoundPage Component
 * Handles the error view when a route is invalid or metadata doesn't match.
 */
const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="loader-container" style={{ background: '#0d0d0d', color: '#C5A059', textAlign: 'center' }}>
      <div className="loader-content">
        <h1 style={{ fontSize: '5rem', margin: '0', opacity: '0.2' }}>404</h1>
        <h2 style={{ fontFamily: 'Playfair Display, serif' }}>Invitación No Encontrada</h2>
        <p style={{ maxWidth: '300px', opacity: '0.7', fontSize: '0.9rem' }}>El enlace es inválido o el diseño no corresponde a esta invitación.</p>
        <button
          onClick={() => navigate(-1)}
          style={{
            color: '#C5A059',
            textDecoration: 'underline',
            marginTop: '20px',
            display: 'inline-block',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            fontFamily: 'inherit',
            fontSize: '1rem'
          }}>
          Volver a la página
        </button>
      </div>
    </div>
  );
};

// Initialize security protections
initSecurity();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <Routes>
      {/* Client Dashboard / Login */}
      <Route path="/" element={<Suspense fallback={<Loader />}><App /></Suspense>} />

      {/* Localhost-only design preview without Firestore ConfigAccesos */}
      <Route path="/preview/:tipoInvitacion" element={<LocalPreviewLoader />} />

      {/* Route for Invitations: site.com/RoseGarden/mi-invitacion/TOKEN/inv?id=GUESTID */}
      <Route path="/:tipoInvitacion/:slug/:token" element={<DynamicLoader mode="invitacion" />} />
      <Route path="/:tipoInvitacion/:slug/:token/inv" element={<DynamicLoader mode="invitacion" />} />

      {/* Route for Forms (Admin): site.com/InvitForm/slug-token */}
      <Route path="/InvitForm/:slugToken" element={<DynamicLoader mode="admin" />} />

      {/* Fallback route for legacy form links: site.com/Design/slug-token */}
      <Route path="/:tipoInvitacion/:slugToken" element={<DynamicLoader mode="admin" />} />

      {/* Fallback for details */}
      <Route path="/detalles/:id" element={<ApiLocations />} />

      {/* Hostess Route */}
      <Route path="/Hostess/:idSalon/:token" element={<Suspense fallback={<Loader />}><Hostess /></Suspense>} />

      {/* Salon Route */}
      <Route path="/SalonADM/:idSalon/:token" element={<Suspense fallback={<Loader />}><Salon /></Suspense>} />

      {/* 404 Page Route */}
      <Route path="/404" element={<NotFoundPage />} />

      {/* Catch-all route to redirect all unknown URLs to 404 */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  </BrowserRouter>
);

reportWebVitals();

