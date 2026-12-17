// Add a language by copying the English block and translating the values.
const STRINGS = {
  en: {
    dashboard: 'Home', animals: 'Animals', health: 'Health', feeding: 'Feeding', milk: 'Milk',
    breeding: 'Breeding', finance: 'Money', schemes: 'Schemes', market: 'Market', community: 'Community',
    reminders: 'Reminders and alerts', noReminders: 'Nothing due this week. Good work!', profit: 'Profit so far',
  },
  hi: {
    dashboard: 'होम', animals: 'पशु', health: 'स्वास्थ्य', feeding: 'चारा', milk: 'दूध',
    breeding: 'प्रजनन', finance: 'हिसाब', schemes: 'योजनाएँ', market: 'बाज़ार', community: 'समुदाय',
    reminders: 'याद दिलाने वाली बातें', noReminders: 'इस हफ्ते कुछ बाकी नहीं है। बढ़िया!', profit: 'अब तक का मुनाफ़ा',
  },
};

let lang = localStorage.getItem('livestock-lang') || 'en';

export const getLang = () => lang;

export function setLang(next) {
  lang = next;
  localStorage.setItem('livestock-lang', next);
}

export const t = (key) => STRINGS[lang]?.[key] || STRINGS.en[key] || key;
