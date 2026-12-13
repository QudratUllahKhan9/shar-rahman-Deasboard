import React, { useState, useEffect } from 'react';
import api from './api.js';
import CertificateForm from './components/CertificateForm.jsx';
import LivePreview from './components/LivePreview.jsx';
import CertificateTable from './components/CertificateTable.jsx';
import { emptyForm } from './emptyForm.js';

const API = import.meta.env.VITE_API_URL || 'https://shacpr-rahman-backend.vercel.app/';

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [certs, setCerts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const loadCerts = async () => {
    try {
      const { data } = await api.get('/api/certificates');
      setCerts(data);
    } catch (e) {
      setMsg('⚠ Backend not reachable — is the server running on port 5000?');
    }
  };

  useEffect(() => { loadCerts(); }, []);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleGenerate = async () => {
    if (!form.eCertificateID.trim()) {
      setMsg('⚠ eCertificateID is required.');
      return;
    }
    setBusy(true);
    setMsg('');
    try {
      // Remember the selected design locally: the backend currently drops the
      // `template` field, so this cache keeps preview/PDF/Edit consistent.
      try {
        const cache = JSON.parse(localStorage.getItem('certTemplates') || '{}');
        cache[form.eCertificateID.trim()] = form.template;
        localStorage.setItem('certTemplates', JSON.stringify(cache));
      } catch {}

      if (editingId) {
        await api.put(`/api/certificates/${editingId}`, form);
        setMsg('✅ Record updated.');
        setEditingId(null);
      } else {
        await api.post('/api/certificates', form);
        setMsg('✅ Generated! QR + PDF stored on Cloudinary, record saved in MongoDB.');
      }
      // Keep the selected design after reset so the preview does NOT
      // jump back to the first design ("SHA Original Certificate").
      setForm({ ...emptyForm, template: form.template, eCertificateID: '' });
      loadCerts();
    } catch (e) {
      setMsg('❌ ' + (e.response?.data?.error || e.message));
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (c) => {
    setEditingId(c._id);
    setForm({
      holderName: c.holderName,
      courseName: c.courseName,
      trainingCenter: c.trainingCenter,
      registrationId: c.registrationId || '',
      validFrom: String(c.validFrom).slice(0, 10),
      expiryDate: String(c.expiryDate).slice(0, 10),
      status: c.status,
      eCertificateID: c.eCertificateID,
      // backend does not persist `template` yet — fall back to the
      // design that was selected when this record was generated
      template: c.template || (() => {
        try {
          return JSON.parse(localStorage.getItem('certTemplates') || '{}')[c.eCertificateID] || 'sha_original';
        } catch { return 'sha_original'; }
      })(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this certificate record?')) return;
    await api.delete(`/api/certificates/${id}`);
    loadCerts();
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">🎓</span>
          <div>
            <h1>Certificate Management Dashboard</h1>
            <p>Training Center certificate issuing &amp; verification system</p>
          </div>
        </div>
      </header>

      {msg && <div className="alert">{msg}</div>}

      <div className="workspace">
        <div className="col-form">
          <CertificateForm
            form={form}
            setField={setField}
            onGenerate={handleGenerate}
            busy={busy}
            editing={!!editingId}
            onCancelEdit={() => { setEditingId(null); setForm({ ...emptyForm, eCertificateID: '' }); }}
          />
        </div>
        <div className="col-preview">
          <LivePreview form={form} />
        </div>
      </div>

      <CertificateTable certs={certs} onEdit={handleEdit} onDelete={handleDelete} />
    </div>
  );
}
