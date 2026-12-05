import { useState } from 'react';
import SiteShell from '../../components/SiteShell';
import PageHero from '../../components/PageHero';
import { useI18n } from '../../i18n';
import { tx } from '../../content/site';
import { api, ApiError } from '../../api';

const L = {
  title: { ta: 'புதிய உறுப்பினர் பதிவு', en: 'New member registration' },
  sub: { ta: 'விவரங்களை முழுமையாக நிரப்பவும்.', en: 'Please fill in all the details.' },
  intro: { ta: '* குறியிட்ட விவரங்கள் அவசியம். இரண்டு கார்காத்தார் குறிப்பாளர்களின் கைபேசி எண்களைக் கொடுக்கவும்.', en: '* Required. Please give the mobile numbers of two Karkathar references.' },
  refs: { ta: 'குறிப்பாளர்கள் (கார்காத்தார்)', en: 'References (Karkathar)' },
  personal: { ta: 'தனிப்பட்ட விவரங்கள்', en: 'Personal details' },
  address: { ta: 'முகவரி', en: 'Address' },
  submit: { ta: 'பதிவு செய்யவும்', en: 'Submit registration' },
  busy: { ta: 'பதிவு செய்கிறது…', en: 'Submitting…' },
  summary: { ta: 'கீழே உள்ள பிழைகளைச் சரிசெய்யவும்.', en: 'Please correct the errors below.' },
  done_h: { ta: 'பதிவு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது', en: 'Registration submitted' },
  done_p: { ta: 'உங்கள் பதிவு பெறப்பட்டது. நன்றி.', en: 'Your registration has been received. Thank you.' },
  e_network: { ta: 'இணைய இணைப்பில் பிரச்சினை. மீண்டும் முயற்சிக்கவும்.', en: 'Network problem. Please try again.' },
  e_throttled: { ta: 'அதிக முயற்சிகள். சிறிது நேரம் கழித்து முயற்சிக்கவும்.', en: 'Too many attempts. Please try again later.' },
  e_server: { ta: 'ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.', en: 'Something went wrong. Please try again.' },
  err_required: { ta: 'இந்த விவரம் அவசியம்', en: 'This field is required' },
  err_invalid: { ta: 'சரியான விவரத்தை உள்ளிடவும்', en: 'Please enter a valid value' },
  err_too_long: { ta: 'அதிக நீளம்', en: 'Too long' },
  err_duplicate: { ta: 'இந்த எண் ஏற்கனவே பதிவாகியுள்ளது', en: 'This number is already registered' },
};

const FIELDS = [
  { group: 'personal', k: 'name', ta: 'பெயர்', en: 'Name', max: 120, req: 1, full: 1, auto: 'name' },
  { group: 'personal', k: 'phone', ta: 'தொலைபேசி எண்', en: 'Phone number', type: 'tel', max: 20, req: 1, auto: 'tel' },
  { group: 'personal', k: 'whatsapp', ta: 'வாட்ஸ்அப் எண்', en: 'WhatsApp number', type: 'tel', max: 20, req: 1, auto: 'tel' },
  { group: 'personal', k: 'gothram', ta: 'கோத்திரம்', en: 'Gothram', max: 80, req: 1 },
  { group: 'personal', k: 'native', ta: 'பூர்வீகம்', en: 'Native place', max: 120, req: 1 },
  { group: 'address', k: 'present_address', ta: 'தற்போதைய முகவரி', en: 'Present address', type: 'textarea', max: 500, req: 1, full: 1, auto: 'street-address' },
  { group: 'address', k: 'area', ta: 'பகுதி', en: 'Area', max: 120, req: 1 },
  { group: 'address', k: 'pin_code', ta: 'அஞ்சல் குறியீடு (PIN)', en: 'PIN code', max: 6, req: 1, numeric: 1, auto: 'postal-code' },
  { group: 'refs', k: 'ref1_name', ta: 'குறிப்பாளர் 1 — பெயர்', en: 'Reference 1 — name', max: 120, req: 1 },
  { group: 'refs', k: 'ref1_phone', ta: 'குறிப்பாளர் 1 — கைபேசி எண்', en: 'Reference 1 — mobile', type: 'tel', max: 20, req: 1 },
  { group: 'refs', k: 'ref2_name', ta: 'குறிப்பாளர் 2 — பெயர்', en: 'Reference 2 — name', max: 120, req: 1 },
  { group: 'refs', k: 'ref2_phone', ta: 'குறிப்பாளர் 2 — கைபேசி எண்', en: 'Reference 2 — mobile', type: 'tel', max: 20, req: 1 },
];

const GROUPS = [
  { id: 'personal', ta: 'தனிப்பட்ட விவரங்கள்', en: 'Personal details' },
  { id: 'address', ta: 'முகவரி', en: 'Address' },
  { id: 'refs', ta: 'குறிப்பாளர்கள் (கார்காத்தார்)', en: 'References (Karkathar)' },
];

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.k, '']));
const MOBILE_RE = /^(?:\+?91|0)?[6-9]\d{9}$/;

// Light client-side checks for quick feedback; the server re-checks everything.
function clientErrors(v) {
  const e = {};
  for (const f of FIELDS) {
    const x = String(v[f.k] ?? '').trim();
    if (!x) { if (f.req) e[f.k] = 'required'; continue; }
    if (f.max && x.length > f.max) { e[f.k] = 'too_long'; continue; }
    if (f.type === 'tel' && !MOBILE_RE.test(x.replace(/[\s\-()]/g, ''))) e[f.k] = 'invalid';
    if (f.k === 'pin_code' && !/^\d{6}$/.test(x)) e[f.k] = 'invalid';
  }
  if (!e.ref2_phone && v.ref1_phone && v.ref1_phone.replace(/\D/g, '').slice(-10) === v.ref2_phone.replace(/\D/g, '').slice(-10)) {
    e.ref2_phone = 'duplicate';
  }
  return e;
}

export default function MemberRegistration() {
  const { lang } = useI18n();
  const [v, setV] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [top, setTop] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [hp, setHp] = useState('');

  const set = (k, val) => setV((p) => ({ ...p, [k]: val }));

  async function submit(ev) {
    ev.preventDefault();
    const ce = clientErrors(v);
    if (Object.keys(ce).length) {
      setErrs(ce);
      setTop(tx(L.summary, lang));
      return;
    }
    setErrs({});
    setTop('');
    setBusy(true);
    try {
      await api.post('member-registrations', { ...v, website: hp });
      setDone(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      const fe = err instanceof ApiError ? err.errors || {} : {};
      setErrs(fe);
      if (Object.keys(fe).length) setTop(tx(L.summary, lang));
      else setTop(tx(L[`e_${err?.code}`] || L.e_server, lang));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell>
      <PageHero title={tx(L.title, lang)} sub={tx(L.sub, lang)} />
      <div className="wrap narrow">
        {done ? (
          <section className="card center" role="status">
            <h2>{tx(L.done_h, lang)}</h2>
            <p>{tx(L.done_p, lang)}</p>
          </section>
        ) : (
          <>
            <p className="hint">{tx(L.intro, lang)}</p>
            <form onSubmit={submit} noValidate lang={lang}>
              <div role="alert" aria-live="assertive">
                {top && <div className="alert bad">{top}</div>}
              </div>

              {GROUPS.map((g) => (
                <fieldset key={g.id}>
                  <legend>{tx(g, lang)}</legend>
                  <div className="grid">
                    {FIELDS.filter((f) => f.group === g.id).map((f) => {
                      const err = errs[f.k];
                      const common = {
                        id: f.k, name: f.k, value: v[f.k], 'aria-required': f.req ? 'true' : undefined,
                        'aria-invalid': err ? 'true' : undefined, 'aria-describedby': err ? `${f.k}-err` : undefined,
                        onChange: (e) => set(f.k, f.numeric ? e.target.value.replace(/\D/g, '') : e.target.value),
                        autoComplete: f.auto || 'off',
                      };
                      let control;
                      if (f.type === 'textarea') {
                        control = <textarea {...common} rows={3} maxLength={f.max} />;
                      } else {
                        control = (
                          <input
                            {...common}
                            type={f.type === 'tel' ? 'tel' : 'text'}
                            maxLength={f.max}
                            inputMode={f.type === 'tel' ? 'tel' : f.numeric ? 'numeric' : undefined}
                          />
                        );
                      }
                      return (
                        <div className={`field${f.full ? ' full' : ''}`} key={f.k}>
                          <label htmlFor={f.k}>
                            {tx(f, lang)}
                            {f.req ? <span aria-hidden="true"> *</span> : null}
                          </label>
                          {control}
                          {err && (
                            <p className="err" id={`${f.k}-err`}>
                              {tx(L[`err_${err}`] || L.err_invalid, lang)}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

              <div className="hp" aria-hidden="true">
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
              </div>

              <button type="submit" className="btn block" disabled={busy}>
                {busy ? tx(L.busy, lang) : tx(L.submit, lang)}
              </button>
            </form>
          </>
        )}
      </div>
    </SiteShell>
  );
}
