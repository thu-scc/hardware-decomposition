// Keep the original RackLab line icons with the offline application.
const paths = {
  tools:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.7-3.7a6 6 0 0 1-7.7 7.7l-7.1 7.1a2.12 2.12 0 1 1-3-3l7.1-7.1a6 6 0 0 1 7.7-7.7Z"/>',
  compass:
    '<circle cx="12" cy="12" r="9.3"/><path d="m16.8 7.2-3 6.6-6.6 3 3-6.6z"/>',
  course: '<path d="m2 9 10-5 10 5-10 5zm4 2.2V17q6 5 12 0v-5.8M22 9v7"/>',
  reset: '<path d="M3.5 10a8.5 8.5 0 1 1 2 8M3.5 4.5V10H9"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  contract: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.5 9a2.6 2.6 0 1 1 4.3 2c-1.2 1-1.8 1-1.8 2.5m0 3v.1"/>',
  server:
    '<path d="M3 11.5 5.6 6A2 2 0 0 1 7.4 5h9.2a2 2 0 0 1 1.8 1L21 11.5M6.5 15h.1m3 0h.1m5 0h3"/><rect x="2.5" y="11" width="19" height="8" rx="2"/>',
  rack: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M5 9h14M5 15h14M8.5 6h.1m-.1 6h.1m-.1 6h.1"/>',
  cube: '<path d="m12 2.2 8.6 4.9V17L12 21.8 3.4 17V7.1zM3.7 7.3 12 12l8.3-4.7M12 12v9.6"/>',
  front:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h12m-8-4-4 4 4 4"/>',
  rear: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h12m-4-4 4 4-4 4"/>',
  top: '<path d="M4 4v16h16V4H4Zm8 3v10m-4-4 4 4 4-4"/>',
  layers:
    '<path d="m2.5 7.5 9.5-5 9.5 5-9.5 5zM2.5 12l9.5 5 9.5-5m-19 4.5 9.5 5 9.5-5"/>',
  label:
    '<path d="M5.5 12.5V5.6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5.8a2 2 0 0 1-2 2h-9L5 18.5"/><path d="M10 8.5h7"/><circle cx="4.5" cy="19.5" r="1.9"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  fit: '<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  focus:
    '<circle cx="12" cy="12" r="7.75"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4m10 6h-4m-6 10v-4M2 12h4"/>',
  drag: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9H5v-1q0-7 7-8" fill="currentColor"/>',
  pan: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9h7v-1q0-7-7-8" fill="currentColor"/>',
  scroll:
    '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4" stroke-width="2.8"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15h6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4.6 4.8L19 7.2"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  back: '<path d="m14.5 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  remove:
    '<path d="M12 15V3M7 8l5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  install:
    '<path d="M12 3v12m-5-5 5 5 5-5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  tip: '<path d="M9.5 20.5h5M9 16.5c0-3-3.7-3.5-3.7-8a6.7 6.7 0 0 1 13.4 0c0 4.5-3.7 5-3.7 8Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v.1m0 3.8V16"/>',
  play: '<path d="M7 4.5a1 1 0 0 1 1.55-.84l11 7.5a1 1 0 0 1 0 1.68l-11 7.5A1 1 0 0 1 7 19.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3.8"/>',
  hand: '<path d="M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-4-7a1.8 1.8 0 0 1 3-1.8l2 2.8"/>',
  graph: '<rect x="8.5" y="2" width="7" height="6" rx="1.2"/><path d="M12 8v4M5 16v-4h14v4"/><rect x="1.5" y="16" width="7" height="6" rx="1.2"/><rect x="15.5" y="16" width="7" height="6" rx="1.2"/>',
  warning: '<path d="M10.2 4a2.1 2.1 0 0 1 3.6 0l8 14a2.1 2.1 0 0 1-1.8 3H4a2.1 2.1 0 0 1-1.8-3Z"/><path d="M12 9v5m0 3v.1"/>',
  sliders: '<path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
}

export type Icon = keyof typeof paths

export function icon(name: Icon): string {
  return '<svg aria-hidden="true" class="icon icon-' + name + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>'
}
