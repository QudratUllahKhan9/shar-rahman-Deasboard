import React from 'react';

const TEMPLATE_LABELS = [
  { value: 'sha_original',  label: '1 — SHA Original Certificate (full page)' },
  { value: 'sha_card',      label: '2 — SHA BLS Provider Card' },
  { value: 'sha_card_hsfa', label: '3 — SHA Heartsaver First Aid Card (yellow)' },
];

export default function CertificateForm({ form, setField, onGenerate, busy, editing, onCancelEdit }) {
  return (
    <div className="card">
      <h2>📝 Certificate Details</h2>

      <label htmlFor="f-holder">Holder name</label>
      <input
        id="f-holder"
        value={form.holderName}
        onChange={(e) => setField('holderName', e.target.value)}
        placeholder="ZAHEER AHMED NAZIR AHMED"
      />

      <label htmlFor="f-course">Course name</label>
      <input
        id="f-course"
        value={form.courseName}
        onChange={(e) => setField('courseName', e.target.value)}
        placeholder="SHA BLS PROVIDER"
      />

      <label htmlFor="f-tc">Training center</label>
      <input
        id="f-tc"
        value={form.trainingCenter}
        onChange={(e) => setField('trainingCenter', e.target.value)}
      />

      <label htmlFor="f-reg">Registration ID (card templates)</label>
      <input
        id="f-reg"
        value={form.registrationId || ''}
        onChange={(e) => setField('registrationId', e.target.value)}
        placeholder="439462"
      />

      <div className="row">
        <div>
          <label htmlFor="f-from">Valid from</label>
          <input
            id="f-from"
            type="date"
            value={form.validFrom}
            onChange={(e) => setField('validFrom', e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="f-exp">Expiry date</label>
          <input
            id="f-exp"
            type="date"
            value={form.expiryDate}
            onChange={(e) => setField('expiryDate', e.target.value)}
          />
        </div>
      </div>

      <label htmlFor="f-ecert">eCertificate ID (required)</label>
      <input
        id="f-ecert"
        value={form.eCertificateID}
        onChange={(e) => setField('eCertificateID', e.target.value)}
        placeholder="751957122642"
      />

      <label htmlFor="f-template">Certificate design</label>
      <select
        id="f-template"
        value={form.template}
        onChange={(e) => setField('template', e.target.value)}
      >
        {TEMPLATE_LABELS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <label htmlFor="f-status">Status</label>
      <select
        id="f-status"
        value={form.status}
        onChange={(e) => setField('status', e.target.value)}
      >
        <option value="Active">Active</option>
        <option value="Expired">Expired</option>
        <option value="Revoked">Revoked</option>
      </select>

      <div className="btn-row">
        <button className="btn primary" onClick={onGenerate} disabled={busy}>
          {editing ? '💾 Update Record' : '⚡ Generate Certificate'}
        </button>
        {editing && (
          <button className="btn ghost" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
