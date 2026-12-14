import React, { useState, useEffect } from 'react';
import api from './api.js';
import CertificateForm from './components/CertificateForm.jsx';
import LivePreview from './components/LivePreview.jsx';
import CertificateTable from './components/CertificateTable.jsx';
import { emptyForm } from './emptyForm.js';
import { getRegId, setRegId, hydrateRegIds } from './regStore.js';
import { getPageCourses, setPageCourses, hydratePageCourses } from './courseStore.js';
import { PAGE_COURSES, PAGE_COURSE_DEFAULTS } from './coursePages.js';

const PAGE_FIELDS = PAGE_COURSES.map((p) => p.field);
const coursesOf = (src) => ({
  red1: src.courseRed1 || '',
  red2: src.courseRed2 || '',
  blue: src.courseBlue || '',
  yellow: src.courseYellow || '',
});

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [certs, setCerts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [notice, setNotice] = useState('');

  const loadCerts = async () => {
    try {
      const { data } = await api.get('/api/certificates');
      setCerts(hydratePageCourses(hydrateRegIds(data)));
    } catch {
      setMsg('⚠ Backend not reachable — is the server running on port 5000?');
    }
  };

  useEffect(() => { loadCerts(); }, []);

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (PAGE_FIELDS.includes(k)) setNotice('');
    if (k === 'registrationId') {
      setRegId(form.eCertificateID, v);
      setNotice('');
    }
    // picking an eCertificateID that already has saved values restores them
    if (k === 'eCertificateID') {
      const saved = getPageCourses(v) || {};
      const reg = getRegId(v);
      setForm((f) => ({
        ...f,
        eCertificateID: v,
        registrationId: reg || f.registrationId,
        courseRed1: saved.red1 || f.courseRed1,
        courseRed2: saved.red2 || f.courseRed2,
        courseBlue: saved.blue || f.courseBlue,
        courseYellow: saved.yellow || f.courseYellow,
      }));
    }
  };

  const saveRegId = () => {
    if (!form.eCertificateID.trim()) {
      setMsg('⚠ eCertificateID pehle daalein — Registration ID usi record ke saath save hoti hai.');
      return;
    }
    setRegId(form.eCertificateID, form.registrationId);
    setNotice(`✅ Registration ID "${form.registrationId}" saved for ${form.eCertificateID.trim()}`);
  };

  const saveCourses = () => {
    if (!form.eCertificateID.trim()) {
      setMsg('⚠ eCertificateID pehle daalein — course names usi record ke saath save hote hain.');
      return;
    }
    setPageCourses(form.eCertificateID, coursesOf(form));
    setNotice(`✅ Course names saved for ${form.eCertificateID.trim()}`);
  };

  const handleGenerate = async () => {
    if (!form.eCertificateID.trim()) {
      setMsg('⚠ eCertificateID is required.');
      return;
    }
    setBusy(true);
    setMsg('');
    const payload = { ...form };
    try {
      try {
        const tmpl = JSON.parse(localStorage.getItem('certTemplates') || '{}');
        tmpl[form.eCertificateID.trim()] = form.template;
        localStorage.setItem('certTemplates', JSON.stringify(tmpl));
      } catch {}
      setRegId(form.eCertificateID, form.registrationId);
      setPageCourses(form.eCertificateID, coursesOf(form));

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
    const saved = getPageCourses(c.eCertificateID) || {};
    setForm({
      holderName: c.holderName,
      courseName: c.courseName,
      courseRed1: c.courseRed1 || saved.red1 || PAGE_COURSE_DEFAULTS.red1,
      courseRed2: c.courseRed2 || saved.red2 || PAGE_COURSE_DEFAULTS.red2,
      courseBlue: c.courseBlue || saved.blue || PAGE_COURSE_DEFAULTS.blue,
      courseYellow: c.courseYellow || saved.yellow || PAGE_COURSE_DEFAULTS.yellow,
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
      {notice && <div className="alert ok">{notice}</div>}

      <div className="workspace">
        <div className="col-form">
          <CertificateForm
            form={form}
            setField={setField}
            onGenerate={handleGenerate}
            onSaveReg={saveRegId}
            onSaveCourses={saveCourses}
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
