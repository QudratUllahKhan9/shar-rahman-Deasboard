import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../api.js';
import { PAGE_DOC_LABEL, PAGE_COURSES, cleanBase } from '../coursePages.js';

// QR payload: bas ek number.
//
//   .../VerifyECertifictae?id=90901   ->  pehla certificate (BLS)
//   .../VerifyECertifictae?id=90902   ->  doosra certificate (HSFA)
//
// Purane links jo `&c=2` ya `&page=red2` le kar aate hain wo bhi chalenge —
// hum unhe ignore kar dete hain, kyunki number khud bata deta hai kaunsa
// certificate kholna hai.
export default function VerifyPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const qrId = cleanBase(searchParams.get('id') || id || '');

  const [certs, setCerts] = useState([]);
  const [meta, setMeta] = useState({ id: '', kind: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inputId, setInputId] = useState('');

  const lookup = async (value) => {
    const wanted = cleanBase(value);
    if (!wanted) return;
    setLoading(true);
    setError('');
    setCerts([]);
    try {
      const { data } = await api.get(`/api/certificates/${encodeURIComponent(wanted)}`);
      const list = Array.isArray(data?.certificates) && data.certificates.length
        ? data.certificates
        : (data?.certificate ? [data.certificate] : [data]);
      setCerts(list);
      setMeta({ id: cleanBase(data?.id || wanted), kind: data?.kind || '' });
    } catch {
      setError('Certificate not found. Please check the ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (qrId) lookup(qrId); }, [qrId]);

  const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const pageLabel = (kind) => (kind === 'id2' ? 'Page 2 · Page 4' : 'Page 1 · Page 3');

  return (
    <div className="verify-page">
      <div className="card verify-card">
        <h2>🔎 Certificate Verification</h2>

        {loading && <p>Loading…</p>}
        {error && !loading && <p className="err">{error}</p>}

        {!loading && certs.map((cert, i) => (
          <table className="verify-table" key={`${cert.eCertificateID}-${i}`}>
            <tbody>
              <tr><th>Certificate Holder Name</th><td>{cert.holderName}</td></tr>
              <tr><th>Course Name</th><td className="course-value">{cert.courseName}</td></tr>
              {Array.isArray(cert.documents) && cert.documents.length > 0 && (
                <tr><th>Document(s)</th><td>{cert.documents.join(' · ')}</td></tr>
              )}
              <tr><th>Training Center</th><td>{cert.trainingCenter}</td></tr>
              <tr><th>Certificate Valid From</th><td>{fmt(cert.validFrom)}</td></tr>
              <tr><th>Certificate Expiry Date</th><td>{fmt(cert.expiryDate)}</td></tr>
              <tr>
                <th>Certificate Status</th>
                <td><span className={`pill ${String(cert.status).toLowerCase()}`}>{cert.status}</span></td>
              </tr>
              <tr><th>eCertificate ID</th><td className="mono">{cleanBase(cert.eCertificateID)}</td></tr>
              {cert.registrationId && <tr><th>Registration ID</th><td className="mono">{cert.registrationId}</td></tr>}
            </tbody>
          </table>
        ))}

        {!loading && !error && meta.id && (
          <p className="hint small">
            ID <b className="mono">{meta.id}</b> — {pageLabel(meta.kind)} par chhapa certificate.
          </p>
        )}

        <div className="manual-lookup">
          <label htmlFor="cert-id-input">Enter eCertificate ID</label>
          <div className="lookup-row">
            <input
              id="cert-id-input"
              value={inputId}
              placeholder="90901"
              onChange={(e) => setInputId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && lookup(inputId)}
            />
            <button className="btn primary" onClick={() => lookup(inputId)} disabled={loading || !inputId.trim()}>
              {loading ? 'Checking…' : 'Verify'}
            </button>
          </div>
        </div>

        <Link to="/" className="back-link">← Back to dashboard</Link>
      </div>
    </div>
  );
}
