import { ALL_FIELDS, GENDERS, MARITAL_STATUS, fromRecord } from '../fields';

// Name, date of birth and mobile are printed in bold.
const BOLD = new Set(['full_name', 'dob', 'phone']);
const OPTIONS = { gender: GENDERS, marital_status: MARITAL_STATUS };

function value(f, v) {
  if (v === '' || v === null || v === undefined) return '—';
  if (OPTIONS[f.k]) return OPTIONS[f.k].find((o) => o.v === v)?.ta ?? v;
  if (f.k === 'payment_amount') return Number(v); // the label already says (ரூ.)
  return v;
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
              {ALL_FIELDS.map((f) => (
                <div className={BOLD.has(f.k) ? 'print-row b' : 'print-row'} key={f.k}>
                  <span>{f.ta}:</span>
                  <span className="print-value">{value(f, v[f.k])}</span>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
