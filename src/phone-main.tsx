import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import PhoneApp from '@/components/phone/PhoneApp';
import { isPhoneMessage, PHONE_POSTER, type PhonePoster, type PhoneState } from '@/components/phone/frame';
import { drawDom } from '@/components/liquid-glass/dom-snapshot';
import '@/components/phone/phone-document.css';

function initialState(): PhoneState {
  const params = new URLSearchParams(location.search);
  return { locale: params.get('lang') === 'en' ? 'en' : 'zh', dark: params.get('theme') === 'dark' };
}

/** The phone's document: it follows the language and theme the hero around it sends. */
function PhoneDocument() {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      if (!isPhoneMessage(event.data)) return;
      const { locale, dark } = event.data;
      setState((current) => (current.locale === locale && current.dark === dark ? current : { locale, dark }));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.dark);
    root.lang = state.locale === 'zh' ? 'zh-Hant' : 'en';
  }, [state]);

  return <PhoneApp locale={state.locale} dark={state.dark} />;
}

// A picture of this screen for the hero (frame.ts): drawn here, where the kit's dom-snapshot sees this document's own elements.
const poster: PhonePoster = (ctx, onStale) =>
  drawDom(ctx, document.body, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, onStale });
(window as unknown as Record<typeof PHONE_POSTER, PhonePoster>)[PHONE_POSTER] = poster;

createRoot(document.getElementById('phone')!).render(
  <StrictMode>
    <PhoneDocument />
  </StrictMode>
);
