import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import VerifyPage from './pages/VerifyPage.jsx';
import './styles.css';
import './sha-templates.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      {/* QR verification route — matches QR URL: /Certificates/VerifyECertifictae?id=<eCertificateID> */}
      <Route path="/Certificates/VerifyECertifictae" element={<VerifyPage />} />
      {/* keep dashboard route */}
      <Route path="/verify/:id" element={<VerifyPage />} />
    </Routes>
  </BrowserRouter>
);
