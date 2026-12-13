import React from 'react';

// Simple controlled form for the certificate record.
// The design itself lives in components/templates/CertTemplate.jsx
// (exact SHA PDF replica). This form only feeds data into it.
export default function CertificateForm({
  form,
  setField,
  onGenerate,
  busy,
  editing,
  onCancelEdit,
}) {
  const input = (k, placeholder, type = 'text') => (
    <input
      type={type}
      value={form[k] ?? ''}
      placeholder={placeholder}
      onChange={(e) => setField(k, e.target.value)}
    />
  );

  return (
    <div className="card">
      <h2>{editing ? '✏️ Edit Certificate' : '➕ New Certificate'}</h2>

      <label>Certificate Holder Name</label>
      {input('holderName', 'ZAHEER AHMED NAZIR AHMED')}

      <label>Course Name</label>
      {input('courseName', 'SHA BLS PROVIDER')}

      <label>Registration ID</label>
      {input('registrationId', '439462')}

      <label>Training Center</label>
      {input('trainingCenter', 'EASTERN UNITED TRAINING CENTER')}

      <div className="form-row">
        <div>
          <label>Date of issue</label>
          {input('validFrom', '', 'date')}
        </div>
        <div>
          <label>Date of expiry</label>
          {input('expiryDate', '', 'date')}
        </div>
      </div>

      <div className="form-row">
        <div>
          <label>Status</label>
          <select
            value={form.status ?? 'Active'}
            onChange={(e) => setField('status', e.target.value)}
          >
            <option>Active</option>
            <option>Expired</option>
            <option>Revoked</option>
          </select>
        </div>
        <div>
          <label>eCertificateID</label>
          {input('eCertificateID', '751957122642')}
        </div>
      </div>

      <div className="form-actions">
        <button className="btn-primary" onClick={onGenerate} disabled={busy}>
          {busy ? 'Working…' : editing ? 'Save Changes' : 'Generate Certificate'}
        </button>
        {editing && (
          <button className="btn-ghost" onClick={onCancelEdit} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
