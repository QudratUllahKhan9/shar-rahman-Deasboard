import React, { useState, useEffect } from 'react';
import api from './api.js';
import CertificateForm from './components/CertificateForm.jsx';
import LivePreview from './components/LivePreview.jsx';
import CertificateTable from './components/CertificateTable.jsx';
import { emptyForm } from './emptyForm.js';
import { getRegId, setRegId, hydrateRegIds } from './regStore.js';
import { getPageCourses, setPageCourses, hydratePageCourses } from './courseStore.js';
import { PAGE_COURSES, nextIdHint, cleanBase, resolveIds } from './coursePages.js';

const PAGE_FIELDS = PAGE_COURSES.map((p) => p.field);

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
      setMsg('⚠ Backend not reachable — API URL check karein (VITE_API_URL).');
    }
  };

  useEffect(() => { loadCerts(); }, []);

  const setField = (k, v) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      // ID 1 likho -> ID 2 khud agla number (90901 -> 90902)
      if (k === 'eCertificateID' && !String(f.eCertificateID2 || '').trim()) {
        next.eCertificateID2 = nextIdHint(v);
      }
      return next;
    });
    if (PAGE_FIELDS.includes(k)) setNotice('');
    if (k === 'registrationId') {
      setRegId(cleanBase(form.eCertificateID), v);
      setNotice('');
    }
  };

  // server se agle do free number
  const fillAutoIds = async () => {
    try {
      const { data } = await api.get('/api/certificates/next-id', {
        params: form.eCertificateID ? { start: cleanBase(form.eCertificateID) } : {},
      });
      setForm((f) => ({ ...f, eCertificateID: data.id1, eCertificateID2: data.id2 }));
      setNotice(`✅ Agle do number: ${data.id1} aur ${data.id2}`);
    } catch {
      setMsg('⚠ Next ID nahi mila — server check karein.');
    }
  };

  const payloadOf = (f) => {
    const ids = resolveIds(f);
    return {
      holderName: f.holderName,
      courseName: f.courseRed1 || 'SHA BLS PROVIDER',
      trainingCenter: f.trainingCenter,
      registrationId: f.registrationId || '',
      courseRed1: f.courseRed1 || '',
      courseRed2: f.courseRed2 || '',
      courseBlue: f.courseBlue || '',
      courseYellow: f.courseYellow || '',
      validFrom: f.validFrom,
      expiryDate: f.expiryDate,
      status: f.status || 'Active',
      template: f.template || 'sha_original',
      // do plain numbers — koi suffix nahi
      eCertificateID: ids.id1,
      eCertificateID2: ids.id2 === ids.id1 ? '' : ids.id2,
    };
  };

  const handleGenerate = async () => {
    setBusy(true); setMsg(''); setNotice('');
    const body = payloadOf(form);
    try {
      if (editingId) await api.put(`/api/certificates/${editingId}`, body);
      else await api.post('/api/certificates', body);
      setPageCourses(body.eCertificateID || body.eCertificateID2 || '', {
        red1: body.courseRed1, red2: body.courseRed2,
        blue: body.courseBlue, yellow: body.courseYellow,
      });
      setRegId(body.eCertificateID, body.registrationId);
      setNotice(
        `✅ Saved — ID 1 = ${body.eCertificateID || 'auto'}, ID 2 = ${body.eCertificateID2 || 'auto'}. ` +
        'Har QR me bas apna number jaata hai.'
      );
      setEditingId(null);
      await loadCerts();
    } catch (e) {
      setMsg('⚠ ' + (e?.response?.data?.error || e?.message || 'Save failed'));
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (c) => {
    const ids = resolveIds(c);
    setEditingId(c._id);
    setForm({
      holderName: c.holderName || '',
      courseName: c.courseName || '',
      courseRed1: c.courseRed1 || '',
      courseRed2: c.courseRed2 || '',
      courseBlue: c.courseBlue || '',
      courseYellow: c.courseYellow || '',
      trainingCenter: c.trainingCenter || '',
      registrationId: c.registrationId || '',
      validFrom: String(c.validFrom || '').slice(0, 10),
      expiryDate: String(c.expiryDate || '').slice(0, 10),
      status: c.status || 'Active',
      eCertificateID: ids.id1,
      eCertificateID2: ids.id2 === ids.id1 ? '' : ids.id2,
      template: c.template || 'sha_original',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditingId(null); setForm(emptyForm); };

  const remove = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/api/certificates/${id}`);
      await loadCerts();
    } catch {
      setMsg('⚠ Delete failed');
    }
  };

  const saveReg = () => {
    setRegId(cleanBase(form.eCertificateID), form.registrationId);
    setNotice('✅ Registration ID saved.');
  };

  const saveCourses = () => {
    setPageCourses(cleanBase(form.eCertificateID), {
      red1: form.courseRed1, red2: form.courseRed2,
      blue: form.courseBlue, yellow: form.courseYellow,
    });
    setNotice('✅ Course names saved.');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <h1>🎓 Certificate Management Dashboard</h1>
        <p className="hint small">
          2 certificates · 2 plain ID · 4 documents · har QR me sirf apna number
        </p>
      </header>

      {msg && <div className="alert">{msg}</div>}
      {notice && <div className="alert ok">{notice}</div>}

      <div className="workspace">
        <CertificateForm
          form={form}
          setField={setField}
          onGenerate={handleGenerate}
          onSaveReg={saveReg}
          onSaveCourses={saveCourses}
          onAutoIds={fillAutoIds}
          busy={busy}
          editing={Boolean(editingId)}
          onCancelEdit={cancelEdit}
        />
        <LivePreview form={form} />
      </div>

      <CertificateTable certs={certs} onEdit={startEdit} onDelete={remove} />
    </div>
  );
}
