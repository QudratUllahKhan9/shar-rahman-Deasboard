import React, { useState, useEffect, useCallback } from 'react';
import api from './api.js';
import CertificateForm from './components/CertificateForm.jsx';
import LivePreview from './components/LivePreview.jsx';
import CertificateTable from './components/CertificateTable.jsx';
import { emptyForm } from './emptyForm.js';
import { getRegId, setRegId, hydrateRegIds } from './regStore.js';
import { normalizeCourse } from './courseMap.js';

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [certs, setCerts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [regSaved, setRegSaved] = useState('');

  const loadCerts = async () => {
    try {
      const { data } = await api.get('/api/certificates');
      setCerts(hydrateRegIds(data));
    } catch (e) {
      setMsg('⚠ Backend not reachable — is the server running on port 5000?');
    }
  };

  useEffect(() => { loadCerts(); }, []);

  // Every field change is applied to the live preview instantly. Registration
  // ID additionally goes straight into the local store, so a reload (or a
  // backend that ignores the field) never loses it.
  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k === 'registrationId') {
      setRegId(form.eCertificateID, v);
      setRegSaved('');
    }
    if (k === 'eCertificateID') {
      const saved = getRegId(v);
      if (saved) setForm((f) => ({ ...f, registrationId: saved }));
    }
  };

  // Explicit "save" button in the form.
  const saveRegId = () => {
    if (!form.eCertificateID.trim()) {
      setMsg('⚠ eCertificateID pehle daalein — Registration ID usi record ke saath save hoti hai.');
      return;
    }
    setRegId(form.eCertificateID, form.registrationId);
    setRegSaved(`✅ Registration ID "${form.registrationId}" saved for ${form.eCertificateID.trim()}`);
  };

  const handleGenerate = async () => {
    if (!form.eCertificateID.trim()) {
      setMsg('⚠ eCertificateID is required.');
      return;
    }
    setBusy(true);
    setMsg('');
    const payload = { ...form, courseName: normalizeCourse(form.courseName) };
    try {
      // Remember design + Registration ID locally: the backend may drop them,
      // but preview, PDF and Edit must stay consistent.
      try {
        const tmpl = JSON.parse(localStorage.getItem('certTemplates') || '{}');
        tmpl[form.eCertificateID.trim()] = form.template;
        localStorage.setItem('certTemplates', JSON.stringify(tmpl));
      } catch {}
      setRegId(form.eCertificateID, form.registrationId);

      if (editingId) {
        await api.put(`/api/certificates/${editingId}`, payload);
        setMsg('✅ Record updated.');
        setEditingId(null);
      } else {
        await api.post('/api/certificates', payload);
        setMsg('✅ Generated! QR + PDF stored on Cloudinary, record saved in MongoDB.');
      }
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
      registrationId: c.registrationId || getRegId(c.eCertificateID) || '',
      validFrom: String(c.validFrom).slice(0, 10),
      expiryDate: String(c.expiryDate).slice(0, 10),
      status: c.status,
      eCertificateID: c.eCertificateID,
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
      {regSaved && <div className="alert ok">{regSaved}</div>}

      <div className="workspace">
        <div className="col-form">
          <CertificateForm
            form={form}
            setField={setField}
            onGenerate={handleGenerate}
            onSaveReg={saveRegId}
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
