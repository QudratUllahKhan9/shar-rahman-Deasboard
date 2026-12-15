import React from 'react';
import { PAGE_COURSES, ID_LABEL } from '../coursePages.js';

const DESIGNS = [
  { value: 'sha_original',  label: '1 — SHA Original Certificate (red, full page)' },
  { value: 'sha_card',      label: '2 — SHA BLS Provider Card (blue)' },
  { value: 'sha_card_hsfa', label: '3 — SHA Heartsaver First Aid Card (yellow)' },
];

function CourseRow({ item, form, setField }) {
  return (
    <div className="course-row">
      <span className="course-chip" style={{ background: item.chip, color: item.tone }}>
        {item.page}
      </span>
      <div className="course-row-body">
        <label htmlFor={`f-${item.field}`}>
          {item.design}
          <span className="id-tag">{ID_LABEL[item.idKind]} ID</span>
        </label>
        <input
          id={`f-${item.field}`}
          value={form[item.field] || ''}
          onChange={(e) => setField(item.field, e.target.value)}
          placeholder={item.key}
        />
      </div>
    </div>
  );
}

export default function CertificateForm({
  form, setField, onGenerate, onSaveReg, onSaveCourses, busy, editing, onCancelEdit,
}) {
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

      <label htmlFor="f-tc">Training center</label>
      <input
        id="f-tc"
        value={form.trainingCenter}
        onChange={(e) => setField('trainingCenter', e.target.value)}
      />

      <label htmlFor="f-reg">Registration ID</label>
      <input
        id="f-reg"
        value={form.registrationId || ''}
        onChange={(e) => setField('registrationId', e.target.value)}
        placeholder="439462"
      />
      <div className="quick-pick">
        <button type="button" className="btn tiny" onClick={onSaveReg} disabled={!form.registrationId}>
          💾 Save Registration ID
        </button>
        <span className="hint small">Blue + yellow card dono par ye ID print hoti hai.</span>
      </div>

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

      <label htmlFor="f-ecert">Base eCertificate ID</label>
      <input
        id="f-ecert"
        value={form.eCertificateID}
        onChange={(e) => setField('eCertificateID', e.target.value)}
        placeholder="123"
      />
      <p className="hint small">
        Base likho (jaise <b>123</b>) — neeche dono ID khud ban jaati hain:
        <b> 123-HSFA</b> aur <b>123-BLS</b>.
      </p>

      <div className="id-pair">
        <div>
          <label htmlFor="f-ecert-hsfa">eCertificate ID — SHA HSFA CPR AED COURSE (required)</label>
          <input
            id="f-ecert-hsfa"
            value={form.eCertificateIDHsfa || ''}
            onChange={(e) => setField('eCertificateIDHsfa', e.target.value)}
            placeholder="123-HSFA"
          />
        </div>
        <div>
          <label htmlFor="f-ecert-bls">eCertificate ID — SHA BLS Provider (required)</label>
          <input
            id="f-ecert-bls"
            value={form.eCertificateIDBls || ''}
            onChange={(e) => setField('eCertificateIDBls', e.target.value)}
            placeholder="123-BLS"
          />
        </div>
      </div>
      <p className="hint small">
        Dono ID alag aur unique honi chahiye. HSFA ID → page 2 red + page 4 yellow ·
        BLS ID → page 1 red + page 3 blue. Data dono par same rehta hai.
      </p>

      <h3 className="section-title">🎨 Course name — har page ka apna</h3>
      <p className="hint small">
        Char pages, char alag course title. Jo box me likha hai wahi us page par
        chhapta hai — colour/design change nahi hota.
      </p>
      <div className="course-list">
        {PAGE_COURSES.map((item) => (
          <CourseRow key={item.key} item={item} form={form} setField={setField} />
        ))}
      </div>
      <div className="quick-pick">
        <button type="button" className="btn tiny" onClick={onSaveCourses}>
          💾 Save course names
        </button>
        <span className="hint small">Ye naamo ko record ke saath save karta hai.</span>
      </div>

      <label htmlFor="f-template">Preview design (single page)</label>
      <select
        id="f-template"
        value={form.template}
        onChange={(e) => setField('template', e.target.value)}
      >
        {DESIGNS.map((t) => (
          <option key={t.value} value={t.value}>{t.label}</option>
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
          <button className="btn ghost" onClick={onCancelEdit}>Cancel</button>
        )}
      </div>
    </div>
  );
}
