import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../api.js';
import { courseForPage, PAGE_DOC_LABEL, PAGE_COURSES } from '../coursePages.js';

export default function VerifyPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  // ?id= from QR URL (…/Certificates/VerifyECertifictae?id=123&page=blue)
  const qrId = searchParams.get('id');
  const pageKey = (searchParams.get('page') || '').toLowerCase();
  const activeId = qrId || id;

  const [cert, setCert] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inputId, setInputId] = useState('');

  const lookup = async (value) => {
    if (!value || !value.trim()) return;
    setLoading(true);
    setError('');
    setCert(null);
    try {
      const { data } = await api.get(`/api/certificates/${encodeURIComponent(value.trim())}`);
      setCert(data);
    } catch {
      setError('Certificate not found. Please check the ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (activeId) lookup(activeId); }, [activeId]);

  const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // THIS page's own course — the whole point: the blue card's QR must show the
  // blue card's course, the yellow card's QR the yellow one, and so on.
  const shownCourse = cert ? courseForPage(cert, pageKey) : '';
  const docLabel = PAGE_DOC_LABEL[pageKey] || '';
  const knownPage = PAGE_COURSES.some((p) => p.key === pageKey);

  return (
    <div className="verify-page">
      <div className="card verify-card">
        <h2>🔎 Certificate Verification</h2>

        {loading && <p>Loading…</p>}

        {error && !loading && <p className="err">{error}</p>}

        {cert && !loading && (
          <table className="verify-table">
            <tbody>
              <tr><th>Certificate Holder Name</th><td>{cert.holderName}</td></tr>
              <tr>
                <th>Course Name</th>
                <td className="course-value">{shownCourse}</td>
              </tr>
              {knownPage && (
                <tr><th>Document</th><td>{docLabel}</td></tr>
              )}
              <tr><th>Training Center</th><td>{cert.trainingCenter}</td></tr>
              <tr><th>Certificate Valid From</th><td>{fmt(cert.validFrom)}</td></tr>
              <tr><th>Certificate Expiry Date</th><td>{fmt(cert.expiryDate)}</td></tr>
              <tr>
                <th>Certificate Status</th>
                <td><span className={`pill ${String(cert.status).toLowerCase()}`}>{cert.status}</span></td>
              </tr>
              <tr><th>eCertificate ID</th><td className="mono">{cert.eCertificateID}</td></tr>
              {cert.registrationId && (
                <tr><th>Registration ID</th><td className="mono">{cert.registrationId}</td></tr>
              )}
            </tbody>
          </table>
        )}

        {/* Manual lookup — enter any eCertificate ID to verify */}
        <div className="manual-lookup">
          <label htmlFor="cert-id-input">Enter eCertificate ID</label>
          <div className="lookup-row">
            <input
              id="cert-id-input"
              value={inputId}
              placeholder="e.g. 112290"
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
