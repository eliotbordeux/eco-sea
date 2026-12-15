type P = { size?: number };
const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }) as const;

export const IconCarte = ({ size = 26 }: P) => (<svg {...base(size)}><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" /></svg>);
export const IconDeclarer = ({ size = 26 }: P) => (<svg {...base(size)}><rect x="5" y="4" width="14" height="17" rx="3" /><path d="M9 4.5V3.5h6v1M9 13l2.2 2.2L15.5 11" /></svg>);
export const IconSignaler = ({ size = 26 }: P) => (<svg {...base(size)}><path d="M12 3.5 2.6 19.6a1 1 0 0 0 .9 1.4h17a1 1 0 0 0 .9-1.4z" /><path d="M12 10v4M12 17.2h.01" /></svg>);
export const IconImpact = ({ size = 26 }: P) => (<svg {...base(size)}><path d="M4 20V11M10 20V4M16 20v-7M22 20H2" /></svg>);
export const IconCheck = ({ size = 18, anime = false }: P & { anime?: boolean }) => (<svg {...base(size)} strokeWidth={3}><path className={anime ? 'coche-trace' : undefined} d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const IconAlerte = ({ size = 18 }: P) => (<svg {...base(size)} strokeWidth={3}><path d="M12 6v7M12 18h.01" /></svg>);
export const IconFeuille = ({ size = 22 }: P) => (<svg {...base(size)} strokeWidth={2.2}><path d="M5 19c0-8 4-13 14-14 0 9-4 14-12 14" /><path d="M5 19c2-5 5-8 9-10" /></svg>);
export const IconPin = ({ size = 22 }: P) => (<svg {...base(size)}><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>);
export const IconCalendrier = ({ size = 22 }: P) => (<svg {...base(size)}><rect x="3.500" y="5" width="17" height="15.500" rx="3" /><path d="M3.500 10h17M8 3v4M16 3v4" /></svg>);
export const IconHorloge = ({ size = 22 }: P) => (<svg {...base(size)}><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></svg>);
export const IconPersonne = ({ size = 22 }: P) => (<svg {...base(size)}><circle cx="12" cy="8" r="3.500" /><path d="M5 20c.8-3.600 3.500-5.500 7-5.500s6.200 1.900 7 5.500" /></svg>);
export const IconGroupe = ({ size = 22 }: P) => (<svg {...base(size)}><circle cx="9" cy="8.500" r="3.200" /><path d="M3 19.500c.7-3.200 3-5 6-5s5.300 1.800 6 5M16 5.600a3.200 3.200 0 0 1 0 5.800M18 14.800c1.700.7 2.700 2.200 3 4.700" /></svg>);
export const IconPlus = ({ size = 20 }: P) => (<svg {...base(size)} strokeWidth={2.600}><path d="M12 5v14M5 12h14" /></svg>);
export const IconRetour = ({ size = 22 }: P) => (<svg {...base(size)} strokeWidth={2.600}><path d="m15 5-7 7 7 7" /></svg>);
export const IconCible = ({ size = 22 }: P) => (<svg {...base(size)}><circle cx="12" cy="12" r="3.500" /><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3" /></svg>);
