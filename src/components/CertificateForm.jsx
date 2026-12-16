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
          <span className="id-tag">{ID_LABEL[item.idKind]} par chhapta hai</span>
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
  form, setField, onGenerate, onSaveReg, onSaveCourses, onAutoIds, busy, editing, onCancelEdit,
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

      <h3 className="section-title">🔢 eCertificate ID — do certificate, do number</h3>
      <div className="id-pair">
        <div>
          <label htmlFor="f-id1">ID 1 — page 1 red + page 3 blue</label>
          <input
            id="f-id1"
            value={form.eCertificateID || ''}
            onChange={(e) => setField('eCertificateID', e.target.value)}
            placeholder="90901"
          />
        </div>
        <div>
          <label htmlFor="f-id2">ID 2 — page 2 red + page 4 yellow</label>
          <input
            id="f-id2"
            value={form.eCertificateID2 || ''}
            onChange={(e) => setField('eCertificateID2', e.target.value)}
            placeholder="90902"
          />
        </div>
      </div>
      <div className="quick-pick">
        <button type="button" className="btn tiny" onClick={onAutoIds}>
          🔁 Next free numbers
        </button>
        <span className="hint small">
          Khali chhodo to save karte waqt server khud agle do number de dega.
        </span>
      </div>
      <p className="hint small">
        Har copy ka <b>apna plain number</b>. QR me bas yahi jaata hai:
        <br />
        <code>…/VerifyECertifictae?id={form.eCertificateID || '90901'}</code>
        <br />
        <code>…/VerifyECertifictae?id={form.eCertificateID2 || '90902'}</code>
        <br />
        Koi <b>-BLS / -HSFA</b> suffix nahi, koi <b>&amp;c=2</b> nahi.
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
