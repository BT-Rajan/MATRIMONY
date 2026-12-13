export const SITE = {
  fee: 800, // registration fee; event date, venue and bank details are admin-editable (see Settings)
  officers: [
    { role: { ta: 'தலைவர்', en: 'President' }, name: { ta: 'திரு பா.தியாகராஜன்', en: 'Thiru B. Thiyagarajan' }, tel: '+919944463333', phone: '+91 9944463333' },
    { role: { ta: 'செயலாளர்', en: 'Secretary' }, name: { ta: 'திரு ஜெ.தீபன்', en: 'Thiru J. Deepan' }, tel: '+919659632577', phone: '+91 9659632577' },
    { role: { ta: 'பொருளாளர்', en: 'Treasurer' }, name: { ta: 'திரு இரா.சந்திரகுமார்', en: 'Thiru R. Chandrakumar' }, tel: '+919444314601', phone: '+91 9444314601' },
  ],
};

// Event date ('DD-MM-YYYY') and time shown on the public pages (frontend constants; not read from the settings table).
export const EVENT_DATE = '27-12-2026';
export const EVENT_TIME = {
  ta: 'காலை 9.00 மணி முதல் மதியம் 12.00 மணி வரை',
  en: '9.00 am to 12.00 noon',
};

// Event venue shown on the public pages (frontend constant; not read from the settings table).
export const EVENT_VENUE = {
  ta: 'ஸ்ரீ கணபதி ஹால், மஹாலக்ஷ்மி பெட்ரோல் பங்க் அருகில், 11, ராஜேந்திர பிரசாத் ரோடு, நேரு நகர், குரோம்பேட்டை',
  en: 'Sri Ganapathi Hall, Near Mahalakshmi Petrol Bunk, 11, Rajendra Prasad Road, Nehru Nagar, Chrompet',
};

// Single source for the public address and social links (footer and Contact page).
// Set `facebook` to the page URL (currently a '#' placeholder).
export const CONTACT_INFO = {
  address: { ta: '#6, காந்தி தெரு, சிட்லபாக்கம், சென்னை - 600064', en: '#6, Gandhi Street, Chitlapakkam, Chennai - 600064' },
  facebook: '#', // placeholder: replace with the Facebook page URL
};
