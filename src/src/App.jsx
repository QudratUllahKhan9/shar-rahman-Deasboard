import React, { useState, useEffect } from 'react';
import api from './api.js';
import CertificateForm from './components/CertificateForm.jsx';
import LivePreview from './components/LivePreview.jsx';
import CertificateTable from './components/CertificateTable.jsx';

const API = import.meta.env.VITE_API_URL || 'https://shacpr-rahman-backend.vercel.app/';

const emptyForm = {
  holderName: 'ZAHEER AHMED NAZIR AHMED',
  courseName: 'SHA BLS PROVIDER',
  registrationId: '439462',
  trainingCenter: 'EASTERN UNITED TRAINING CENTER',
  validFrom: '2026-11-04',
  expiryDate: '2028-11-04',
  status: 'Active',
  eCertificateID: '',
  template: 'classic',
};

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
      if (editingId) {
        await api.put(`/api/certificates/${editingId}`, form);
        setMsg('✅ Record updated (certificate design is never altered).');
        setEditingId(null);
      } else {
        await api.post('/api/certificates', form);
        setMsg('✅ Generated! QR + PDF stored on Cloudinary, record saved in MongoDB.');
      }
      setForm({ ...emptyForm, eCertificateID: '' });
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
      registrationId: c.registrationId || '439462',
      trainingCenter: c.trainingCenter,
      validFrom: String(c.validFrom).slice(0, 10),
      expiryDate: String(c.expiryDate).slice(0, 10),
      status: c.status,
      eCertificateID: c.eCertificateID,
      template: c.template || 'classic',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this certificate record?')) return;
    await axios.delete(`${API}/api/certificates/${id}`);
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
