import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../api.js';
import {
  courseForPage, PAGE_DOC_LABEL, PAGE_COURSES, PAGE_KIND_BY_NUM, cleanBase,
} from '../coursePages.js';

// QR payload ab SIRF plain number hai:
//
//   ?id=123&c=1   page 1 red certificate        (BLS)
//   ?id=123&c=2   page 2 red certificate (2nd)  (HSFA)
//   ?id=123&c=3   page 3 blue BLS card          (BLS)
//   ?id=123&c=4   page 4 yellow card            (HSFA)
//
// `c` = page number. Wahi decide karta hai ki us person ka kaunsa certificate
// dikhana hai. Alag number (124) = alag person = alag data.
export default function VerifyPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const qrId = searchParams.get('id');
  const pageKey = (searchParams.get('page') || '').toLowerCase();
  const pageNum = (searchParams.get('c') || '').trim();

  // suffix aa jaye to bhi kaat do — lookup hamesha base number se
  const activeId = cleanBase(qrId || id || '');

  const [certs, setCerts] = useState([]);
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

      const all = Array.isArray(data?.certificates) && data.certificates.length
        ? data.certificates
        : [{ ...data, kind: PAGE_KIND_BY_NUM[pageNum] || 'bls' }];

      // page number -> us page ka certificate
      const wantKind = PAGE_KIND_BY_NUM[pageNum] || '';
      const only = wantKind ? all.filter((c) => c.kind === wantKind) : all;
      const list = only.length ? only : all;

      const known = PAGE_COURSES.some((p) => p.key === pageKey);

      setCerts(list.map((c) => ({
        ...c,
        // QR / page par sirf plain number
        eCertificateID: cleanBase(c.eCertificateID || wanted),
        // scanned page ka apna course title (blue page -> courseBlue, etc.)
        courseName: known ? courseForPage(c, pageKey) : c.courseName,
      })));
    } catch {
      setError('Certificate not found. Please check the ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (activeId) lookup(activeId); }, [activeId]);

  const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const knownPage = PAGE_COURSES.some((p) => p.key === pageKey);

  return (
    <div className="verify-page">
      <div className="card verify-card">
        <h2>🔎 Certificate Verification</h2>

        {loading && <p>Loading…</p>}
        {error && !loading && <p className="err">{error}</p>}

        {!loading && certs.map((cert, i) => (
          <table className="verify-table" key={`${cert.eCertificateID}-${i}`}>
            <tbody>
              <tr><th>Certificate</th><td>{i + 1} of {certs.length} · {cert.label || ''}</td></tr>
              <tr><th>Certificate Holder Name</th><td>{cert.holderName}</td></tr>
              <tr><th>Course Name</th><td className="course-value">{cert.courseName}</td></tr>
              {Array.isArray(cert.documents) && (
                <tr><th>Document(s)</th><td>{cert.documents.join(' · ')}</td></tr>
              )}
              {knownPage && <tr><th>Scanned</th><td>{PAGE_DOC_LABEL[pageKey]}</td></tr>}
              <tr><th>Training Center</th><td>{cert.trainingCenter}</td></tr>
              <tr><th>Certificate Valid From</th><td>{fmt(cert.validFrom)}</td></tr>
              <tr><th>Certificate Expiry Date</th><td>{fmt(cert.expiryDate)}</td></tr>
              <tr>
                <th>Certificate Status</th>
                <td><span className={`pill ${String(cert.status).toLowerCase()}`}>{cert.status}</span></td>
              </tr>
              <tr><th>eCertificate ID</th><td className="mono">{cert.eCertificateID}</td></tr>
              {cert.registrationId && <tr><th>Registration ID</th><td className="mono">{cert.registrationId}</td></tr>}
            </tbody>
          </table>
        ))}

        <div className="manual-lookup">
          <label htmlFor="cert-id-input">Enter eCertificate ID</label>
          <div className="lookup-row">
            <input
              id="cert-id-input"
              value={inputId}
              placeholder="123"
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
