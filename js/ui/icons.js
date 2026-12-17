const SV=b=>`<svg viewBox="0 0 48 48" stroke="#1b1f3b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;
export const ICON={
  raio:SV('<path d="M8 40l14-14" stroke="#33c6ef" stroke-width="7"/><circle cx="29" cy="19" r="10" fill="#e6fdff"/>'),
  estrelas:SV('<circle cx="24" cy="24" r="15" fill="none" stroke="#9fb3d9" stroke-dasharray="4 5"/><circle cx="24" cy="24" r="5" fill="#3d6bff"/><path d="M24 2l2.5 5.5 6 .6-4.5 4 1.3 6-5.3-3-5.3 3 1.3-6-4.5-4 6-.6z" fill="#ffd23f" stroke-width="2.4"/><path d="M10 31l2 4.4 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z" fill="#ffd23f" stroke-width="2.4"/>'),
  trovao:SV('<path d="M27 4L11 27h11l-4 17 18-25H25z" fill="#ffd23f"/>'),
  aura:SV('<path d="M24 44c-9 0-15-6-15-14 0-8 7-12 8-20 4 4 5 8 5 11 2-3 3-6 2-10 7 4 15 11 15 19 0 8-6 14-15 14z" fill="#ff8a3d"/><path d="M24 42c-4 0-7-3-7-7 0-4 4-6 5-10 4 3 9 6 9 10s-3 7-7 7z" fill="#ffd23f" stroke-width="2"/>'),
  gelo:SV('<circle cx="24" cy="24" r="15" fill="#bfefff"/><path d="M24 12v24M13.6 18l20.8 12M13.6 30l20.8-12" stroke="#2a8fc0" stroke-width="3"/>'),
  meteoro:SV('<path d="M6 6l16 16" stroke="#ff8a3d" stroke-width="6"/><path d="M14 4l10 14" stroke="#ffd23f" stroke-width="4"/><circle cx="30" cy="30" r="12" fill="#a8642f"/><circle cx="26" cy="27" r="3" fill="#7a4520" stroke-width="2"/>'),
  escudo:SV('<path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z" fill="#7fd6ff"/><path d="M24 12v24" stroke="#fff" stroke-width="3"/>'),
  cadeia:SV('<path d="M6 10l10 8-6 6 12 6-6 8 22-14-12-4 6-8z" fill="#33d6ff"/>'),
  botas:SV('<path d="M15 6h12v19l11 5c3 1.4 4 3.4 4 6v4H8v-7l7-5z" fill="#3d6bff"/><path d="M8 40h34"/><path d="M2 20h8M4 28h6" stroke="#9fb3d9"/>'),
  coracao:SV('<path d="M24 42S6 31 6 18c0-6 4-10 9.5-10 4 0 6.5 2.5 8.5 5.5 2-3 4.5-5.5 8.5-5.5C38 8 42 12 42 18c0 13-18 24-18 24z" fill="#ff4d5e"/>'),
  ima:SV('<path d="M9 8v16a15 15 0 0 0 30 0V8h-10v16a5 5 0 0 1-10 0V8z" fill="#ff4d5e"/><path d="M9 8h10v8H9zM29 8h10v8H29z" fill="#e8ecf5"/>'),
  poder:SV('<path d="M24 3l5.5 15.5L45 24l-15.5 5.5L24 45l-5.5-15.5L3 24l15.5-5.5z" fill="#9b5cff"/><circle cx="24" cy="24" r="4" fill="#fff" stroke-width="2"/>'),
  recarga:SV('<circle cx="24" cy="26" r="16" fill="#fff"/><path d="M24 26V16M24 26l7 5" stroke-width="3.5"/><path d="M18 4h12" stroke-width="4"/>'),
  armadura:SV('<path d="M10 10h28l-2 22-12 12-12-12z" fill="#b4bec8"/><path d="M24 10v34" stroke="#8a95a3"/>'),
  sorte:SV('<path d="M24 22c-6-10-18-6-14 2 3 6 14-2 14-2zm0 0c10-6 6-18-2-14-6 3 2 14 2 14zm0 0c6 10 18 6 14-2-3-6-14 2-14 2zm0 0c-10 6-6 18 2 14 6-3-2-14-2-14z" fill="#4ee08a"/>'),
  pocao:SV('<path d="M19 5h10v6l-1 3c7 2 11 8 11 15a15 15 0 0 1-30 0c0-7 4-13 11-15l-1-3z" fill="#ff6fb5"/><path d="M18 5h12"/><circle cx="19" cy="28" r="3" fill="#fff" stroke-width="2"/>'),
  meteoros:SV('<path d="M4 4l14 14M12 2l10 12M2 14l12 8" stroke="#ff8a3d" stroke-width="4"/><circle cx="30" cy="30" r="13" fill="#a8642f"/><circle cx="26" cy="26" r="3" fill="#7a4520" stroke-width="2"/>')
};
export const SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
export const SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
