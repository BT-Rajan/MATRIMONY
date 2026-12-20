import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';

// Notice shown every time Home, Mangala Santhippu or Contact is opened (Tamil text, English when the language is switched).
export default function NoticePopup() {
  const { t } = useI18n();
  const [open, setOpen] = useState(true);
  const btn = useRef(null);

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    btn.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;
  return (
    <div className="notice-overlay" onClick={close}>
      <div className="notice-box" role="dialog" aria-modal="true" aria-labelledby="notice-ttl" onClick={(e) => e.stopPropagation()}>
        <h2 id="notice-ttl">{t('notice_title')}</h2>
        <p className="notice-closed">{t('notice_closed')}</p>
        <p>{t('verify_notice_1')}</p>
        <p><strong>{t('verify_notice_2')}</strong></p>
        <button ref={btn} type="button" className="btn accent" onClick={close}>{t('ok')}</button>
      </div>
    </div>
  );
}
