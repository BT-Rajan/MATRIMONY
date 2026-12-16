import { ALL_FIELDS, fromRecord } from '../fields';

// Name, date of birth and mobile are printed in bold.
const BOLD = new Set(['full_name', 'dob', 'phone']);
// Left off the printed profile (still kept in the form and admin views).
const HIDDEN = new Set(['gender', 'marital_status', 'email', 'payment_ref', 'payment_date', 'payment_amount', 'payment_bank', 'monthly_income', 'father_occupation', 'mother_occupation']);
const PRINTED = ALL_FIELDS.filter((f) => !HIDDEN.has(f.k));

function value(v) {
  return v === '' || v === null || v === undefined ? '—' : v;
}

// Printed only while the dashboard print action runs (see styles.css @media print).
export default function PrintProfiles({ data }) {
  return (
    <div className="print-root">
      {['male', 'female'].flatMap((g) => data[g] ?? []).map((rec) => {
        const v = fromRecord(rec);
        return (
          <section className="print-profile" key={rec.serial}>
            <h2>{rec.serial}</h2>
            <div className="print-rows">
              {PRINTED.map((f) => (
                <div className={BOLD.has(f.k) ? 'print-row b' : 'print-row'} key={f.k}>
                  <span>{f.ta}:</span>
                  <span className="print-value">{value(v[f.k])}</span>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
