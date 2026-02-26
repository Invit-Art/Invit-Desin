import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import FormGen from "./ClientUser/FormGen"
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Invitacion2 from './Invitacion2';
import RoseGarden from './XV/RoseGarden';
import RoseGarden2 from './XV/RoseGarden2';
import InvBoda from './Boda/InvBoda';
import ClasicParty from "./Party/ClasicParty";
import Hallowen from './Party/Hallowen';
import BlueArt from './Bautizo/BlueArt';
import VanGogh from './XV/VanGogh';
import DataForm from './FormClient/FormularioXV';
import GoldenBirthday from './Birthday/GoldenBirthday';
import FormularioMaestro from './FormClient/FormularioMaestro';
import ApiLocations from './Component/APIS/ApiLocations';
import initSecurity from './Security';

// Initialize security protections
initSecurity();
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <Routes>
      <Route path="/:slugToken" element={<FormularioMaestro />} />
      <Route path="/RoseGarden/:slug/:token" element={<RoseGarden2 />} />
      <Route path="/detalles/:id" element={<ApiLocations />} />
    </Routes>
  </BrowserRouter>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();


// rm -rf node_modules/.cache
// npm run build
// npm start

// <BrowserRouter> 
//   <Routes> 
//     {/* Para ti: Generar invitaciones */} 
//     <Route path="/" element={<App />} /> 
    
//     {/* Para invitados: Ver la invitación con nombre */} 
//     <Route path="/:cliente/invitaciones" element={<Invitacion3 />} /> 
//   </Routes> 
// </BrowserRouter>
