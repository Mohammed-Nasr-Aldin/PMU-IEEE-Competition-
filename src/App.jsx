import { useEffect, useMemo, useRef, useState, createContext, useContext } from 'react';

/* ---------- files: images from ../photos, PDFs from the repo root (next to /website) ---------- */
const IMG_GLOB = import.meta.glob('../photos/*.{png,jpg,jpeg,svg,webp}', { eager: true, query: '?url', import: 'default' });
const PDF_GLOB = import.meta.glob('../../*.pdf', { eager: true, query: '?url', import: 'default' });
const base = (p) => p.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase();
const PHOTOS = Object.fromEntries(Object.entries(IMG_GLOB).map(([p, u]) => [base(p), u]));
const PDFS = Object.entries(PDF_GLOB).map(([p, u]) => ({ name: decodeURIComponent(p.split('/').pop()), url: u }));
const REPORT = PDFS.find((d) => /design|showcase|evaluation|report/i.test(d.name));
const SLIDES = PDFS.find((d) => /result|present|slide/i.test(d.name)) || PDFS.find((d) => d !== REPORT);

const TEAM = [
  { name: 'Mohammed Nasr', href: 'https://www.linkedin.com/in/mohammed-nasreldin' },
  { name: 'Ahmed Habbal', href: 'https://www.linkedin.com/in/ahmed-habbal' },
  { name: 'Maryam Tamer', href: 'https://www.linkedin.com/in/maryam-tamer-03827b331' },
];

const NAV = [
  ['system', 'System'], ['bg', 'Bias generator'], ['game', 'Calibrate'], ['bgr', 'BGR'], ['ldo', 'LDO'],
  ['por', 'PoR'], ['dft', 'DFT'], ['top', 'Top level'], ['docs', 'Documents'], ['team', 'Team'],
];

/* ---------- data: results are shown as bounds only ---------- */
const SPECS = [
  { l: 'Supply', v: '1.1–1.3 V' },
  { l: 'Start-up', v: '< 5 ms' },
  { l: 'PSRR', v: '≥ 10 dB' },
  { l: 'Max current', v: '≤ 19.44 µA' },
  { l: 'Power-down', v: '≤ 1 nA' },
];

const RESULTS = [
  { b: 'PMU', t: 'Nominal current', spec: 'Report only', res: '< 10 µA', id: 'R.002' },
  { b: 'PMU', t: 'Maximum current', spec: '≤ 19.44 µA', res: '< 19.44 µA', id: 'R.009' },
  { b: 'PMU', t: 'Power-down current', spec: '≤ 1 nA', res: '< 1 nA', id: 'R.004' },
  { b: 'PMU', t: 'DFT leakage', spec: '≤ 100 pA', res: '< 100 pA', id: 'R.012' },
  { b: 'PMU', t: 'Start-up of the PMU', spec: '≤ 5 ms', res: '< 2 ms', id: 'R.032' },
  { b: 'PMU', t: 'Supply VDD', spec: '1.1 V to 1.3 V', res: '1.1–1.3 V', id: 'R.003' },
  { b: 'BG', t: 'IBIAS after trimming', spec: '100 nA', res: '100 nA, < 3 % error', id: 'R.022' },
  { b: 'BGR', t: 'VREF accuracy', spec: '1 V ± 0.5 %', res: '1 V ± 0.5 %', id: 'R.016' },
  { b: 'BGR', t: '1/PSRR at DC', spec: '≤ 5 mV/V', res: '< 1 mV/V', id: 'R.017' },
  { b: 'BGR', t: 'PSRR', spec: '≥ 10 dB', res: '> 11 dB', id: 'R.018' },
  { b: 'BGR', t: 'Phase margin', spec: '≥ 60°', res: '≥ 60°', id: 'Stability' },
  { b: 'BGR', t: 'Start-up of the BGR', spec: '≤ 1 ms', res: '< 1 ms', id: 'R.023' },
  { b: 'LDO', t: 'PSRR', spec: '≥ 10 dB', res: '> 10 dB', id: 'R.027' },
  { b: 'LDO', t: 'Load regulation', spec: '1.1–1.3 V', res: '< 5 mV', id: 'R.003' },
  { b: 'LDO', t: 'Phase margin', spec: '≥ 60°', res: '> 60°', id: 'Stability' },
  { b: 'LDO', t: 'Quiescent current', spec: 'Budget 3 µA', res: '< 3 µA', id: 'Budget' },
  { b: 'PoR', t: 'Vth,high', spec: '≤ 2.5 V', res: '< 2.5 V', id: 'R.034' },
  { b: 'PoR', t: 'Vth,low', spec: '≥ 2.3 V', res: '> 2.3 V', id: 'R.035' },
  { b: 'PoR', t: 'Hysteresis', spec: '≤ 200 mV', res: '< 200 mV', id: 'R.036' },
];
const FILTERS = ['All', 'PMU', 'BG', 'BGR', 'LDO', 'PoR'];

const BLOCKS = [
  { id: 'por', n: 'PoR', s: 'PoR', role: 'Keeps everything off until the battery is high enough.', alloc: 7.0, to: 'por' },
  { id: 'bg', n: 'Bias generator', s: 'Bias', role: 'Makes the 100 nA bias current and trims it per corner.', alloc: 1.8, to: 'bg' },
  { id: 'bgr', n: 'Bandgap (BGR)', s: 'BGR', role: 'Makes a 1 V reference that doesn’t move with temperature.', alloc: 7.1, to: 'bgr' },
  { id: 'ldo', n: 'LDO', s: 'LDO', role: 'Turns the battery into a clean 1.2 V supply for the sensor.', alloc: 3.1, to: 'ldo' },
  { id: 'dft', n: 'DFT', role: 'Switches to sense and force VREF and VDD from outside.', alloc: 0, to: 'dft' },
];

const PLAN = [
  ['Start-up sequence', 'Outputs settle in the right order, no latch-up'],
  ['VREF settling', '1 V ± 0.5 % in ≤ 1 ms'],
  ['IBIAS settling', '100 nA, no long ringing'],
  ['VDD settling', '1.2 V with no overshoot above 1.3 V'],
  ['PoR behavior', 'One clean edge per crossing'],
  ['VBG_OK', 'Asserted when VREF reaches 95 %'],
  ['Load 1 µA → 50 µA', 'VDD stays in 1.1–1.3 V, no oscillation'],
  ['Power-down', 'All outputs off, current ≤ 1 nA'],
  ['Test modes', 'Sense and Force, blocks isolated'],
  ['Battery current, DFT leakage', '≤ 19.44 µA, ≤ 100 pA'],
];

/* ---------- helpers ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const jump = (e) => {
  e.preventDefault();
  const el = document.getElementById(e.currentTarget.getAttribute('href').slice(1));
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function useInView(opts = { threshold: 0.15 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, opts);
    io.observe(el);
    return () => io.disconnect();
  }, []); // eslint-disable-line
  return [ref, seen];
}

function Reveal({ children, className = '', delay = 0, ...rest }) {
  const [ref, seen] = useInView();
  return <div ref={ref} className={`rv ${seen ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms` }} {...rest}>{children}</div>;
}

const LB = createContext(() => {});

function Lightbox({ item, close }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [close]);
  return (
    <div className="veil" onClick={close} role="dialog" aria-modal="true" aria-label={item.cap}>
      <button className="veil__x" onClick={close} aria-label="Close">×</button>
      <div className="veil__box" onClick={(e) => e.stopPropagation()}>
        <div className="veil__img"><img src={item.src} alt={item.cap} /></div>
        <p>{item.cap}</p>
      </div>
    </div>
  );
}

function Fig({ name, cap }) {
  const zoom = useContext(LB);
  const src = PHOTOS[name];
  if (!src) return <div className="fig fig--missing"><span>{name}</span></div>;
  return (
    <figure className="fig">
      <button className="fig__btn" onClick={() => zoom({ src, cap })} aria-label={`Enlarge: ${cap}`}>
        <img src={src} alt={cap} loading="lazy" decoding="async" />
        <i className="fig__zoom">⤢</i>
      </button>
      <figcaption>{cap}</figcaption>
    </figure>
  );
}

/* swipe carousel: native scroll-snap, tabs and dots follow the scroll */
function Gallery({ items }) {
  const rail = useRef(null);
  const [i, setI] = useState(0);
  const go = (n) => {
    const el = rail.current; if (!el) return;
    const k = clamp(n, 0, items.length - 1);
    el.scrollTo({ left: el.children[k].offsetLeft - el.offsetLeft, behavior: 'smooth' });
    setI(k);
  };
  const onScroll = () => {
    const el = rail.current; if (!el) return;
    const k = Math.round(el.scrollLeft / el.clientWidth);
    if (k !== i) setI(clamp(k, 0, items.length - 1));
  };
  return (
    <div className="gal">
      <div className="gal__tabs" role="tablist">
        {items.map((x, k) => <button key={x.name} role="tab" aria-selected={k === i} className={`pill ${k === i ? 'on' : ''}`} onClick={() => go(k)}>{x.label}</button>)}
      </div>
      <div className="gal__rail" ref={rail} onScroll={onScroll}>
        {items.map((x) => <div className="gal__slide" key={x.name}><Fig name={x.name} cap={x.cap} /></div>)}
      </div>
      <div className="gal__bar">
        <button className="arrow" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous">‹</button>
        <span className="dots">{items.map((x, k) => <i key={x.name} className={k === i ? 'on' : ''} />)}</span>
        <span className="gal__n mono">{i + 1} / {items.length}</span>
        <button className="arrow" onClick={() => go(i + 1)} disabled={i === items.length - 1} aria-label="Next">›</button>
      </div>
    </div>
  );
}

function Section({ id, no, title, lead, children }) {
  return (
    <section id={id} className="sec">
      <div className="wrap">
        <Reveal className="sec__head">
          <span className="sec__no mono">{no}</span>
          <h2>{title}</h2>
          {lead && <p className="lead">{lead}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

const Sub = ({ children }) => <h3 className="sub">{children}</h3>;

function Chips({ items }) {
  return <div className="chips">{items.map(([l, v]) => <div className="chip" key={l}><small>{l}</small><b>{v}</b></div>)}</div>;
}

/* ================================================================ NAV ===== */
function Nav() {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState(0);
  const [cur, setCur] = useState('');
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      setP(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
      let c = '';
      for (const [id] of NAV) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 140) c = id; }
      setCur(c);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { document.body.classList.toggle('lock', open); return () => document.body.classList.remove('lock'); }, [open]);
  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    const el = id === 'top-page' ? null : document.getElementById(id);
    const run = () => { if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0, behavior: 'smooth' }); };
    setTimeout(run, 30);
  };
  const logo = PHOTOS['si-clash-logo'];
  const ieee = PHOTOS['ieee-logo'];
  return (
    <>
      <div className="progress" style={{ '--p': p }} />
      <header className="nav">
        <div className="nav__in">
          <a className="brand" href="#top-page" onClick={(e) => go(e, 'top-page')}>
            {logo && <img src={logo} alt="SI-Clash" />}
            <span><b>SI-Clash</b><small>PMU · 2026</small></span>
          </a>
          <nav className={`links ${open ? 'open' : ''}`} aria-label="Sections">
            {NAV.map(([id, l]) => <a key={id} href={`#${id}`} className={cur === id ? 'on' : ''} onClick={(e) => go(e, id)}>{l}</a>)}
            {ieee && <img className="links__ieee" src={ieee} alt="IEEE" />}
          </nav>
          <button className={`burger ${open ? 'x' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu"><i /><i /><i /></button>
        </div>
      </header>
    </>
  );
}

/* ================================================================ HERO ===== */
const TR = [
  { k: 'VBAT', c: '#6B0F1A', d: 'M0 70 C40 70 70 6 120 6 L400 6', t: 0 },
  { k: 'POR', c: '#B08D57', d: 'M0 140 L120 140 C130 140 130 98 140 98 L400 98', t: 0.14 },
  { k: 'IBIAS', c: '#0070C0', d: 'M0 214 L150 214 C170 214 170 174 195 174 C210 174 215 166 235 168 L400 168', t: 0.26 },
  { k: 'VREF', c: '#C8102E', d: 'M0 286 L190 286 C220 286 225 248 270 244 C285 243 290 246 310 246 L400 246', t: 0.4 },
  { k: 'VDD', c: '#6B0F1A', d: 'M0 358 L260 358 C290 358 295 318 340 314 L400 314', t: 0.55 },
];
function HeroScope() {
  const [seed, setSeed] = useState(0);
  return (
    <div className="scope">
      <div className="scope__top"><span className="mono">start-up order</span><button className="btn btn--ghost" onClick={() => setSeed(seed + 1)}>↻ Replay</button></div>
      <svg key={seed} viewBox="0 0 400 380" className="svgbox" role="img" aria-label="Start-up order: battery, PoR, bias current, reference, supply">
        {[100, 200, 300].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="380" className="gl" />)}
        {TR.map((t) => (
          <g key={t.k}>
            <path d={t.d} pathLength="1" className="trace" style={{ stroke: t.c, animationDelay: `${t.t * 3}s` }} />
            <text x="6" y={parseInt(t.d.split(' ')[1], 10) + 18} className="tlabel" style={{ fill: t.c, animationDelay: `${t.t * 3}s` }}>{t.k}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Hero() {
  return (
    <header className="hero" id="top-page">
      <div className="wrap hero__in">
        <div className="hero__text">
          <span className="kicker mono">IEEE SI-Clash 2026 · Analog track</span>
          <h1>Ultra-low-power PMU for a biomedical sensor interface</h1>
          <p className="lead">A bias generator, a bandgap, an LDO and a power-on reset. All of it fits in a 19.44 µA battery budget.</p>
          <Chips items={SPECS.map((s) => [s.l, s.v])} />
          <div className="hero__cta">
            <a className="btn btn--solid" href="#game" onClick={jump}>Play the calibration game</a>
            <a className="btn btn--ghost" href="#system" onClick={jump}>Explore the system</a>
          </div>
        </div>
        <HeroScope />
      </div>
    </header>
  );
}

/* ================================================== SYSTEM / FLOW ===== */
function Flow() {
  const [on, setOn] = useState('bgr');
  const b = BLOCKS.find((x) => x.id === on);
  const res = RESULTS.filter((r) => r.b === { por: 'PoR', bg: 'BG', bgr: 'BGR', ldo: 'LDO', dft: 'PMU' }[on]).slice(0, 3);
  return (
    <div className="flow card">
      <div className="flow__row">
        <div className="flow__end"><b>Battery</b><small>3 V</small></div>
        {BLOCKS.slice(0, 4).map((x, i) => (
          <div className="flow__cell" key={x.id}>
            <i className="flow__wire" style={{ '--i': i }} />
            <button className={`node ${on === x.id ? 'on' : ''}`} onClick={() => setOn(x.id)}>{x.n}</button>
          </div>
        ))}
        <div className="flow__cell"><i className="flow__wire" style={{ '--i': 4 }} /><div className="flow__end flow__end--out"><b>Sensor</b><small>1.2 V</small></div></div>
      </div>
      <button className={`node node--dft ${on === 'dft' ? 'on' : ''}`} onClick={() => setOn('dft')}>DFT switches</button>
      <div className="flow__info" key={on}>
        <h4>{b.n}</h4>
        <p>{b.role}</p>
        {b.alloc > 0 && <p className="mono flow__b">Current budget: {b.alloc} µA</p>}
        <div className="flow__res">{res.map((r) => <span key={r.t} className="tag ok"><b>{r.res}</b> {r.t}</span>)}</div>
        <a className="link" href={`#${b.to}`} onClick={jump}>Open {b.n} ↓</a>
      </div>
    </div>
  );
}

function Budget() {
  const [k, setK] = useState(null);
  const bl = BLOCKS.filter((x) => x.alloc > 0);
  const tot = bl.reduce((a, x) => a + x.alloc, 0);
  const col = { por: '#0070C0', bg: '#C8102E', bgr: '#6B0F1A', ldo: '#B08D57' };
  return (
    <div className="card">
      <h3>Current budget</h3>
      <p className="dim">Each block gets a slice of the 19.44 µA limit. Tap a slice.</p>
      <div className="budget" role="list">
        {bl.map((x) => (
          <button key={x.id} role="listitem" className={`budget__s ${k === x.id ? 'on' : ''}`} style={{ flex: x.alloc, background: col[x.id] }} onClick={() => setK(k === x.id ? null : x.id)} aria-label={`${x.n} ${x.alloc} microamps`}>
            <span>{x.s || x.n}</span>
          </button>
        ))}
      </div>
      <p className="budget__note mono">{k ? `${bl.find((x) => x.id === k).n}: budget ${bl.find((x) => x.id === k).alloc} µA, uses less.` : `Total budget ${tot.toFixed(1)} µA. Nominal use is < 10 µA.`}</p>
    </div>
  );
}

/* ================================================== RESULT CARDS ===== */
function ResultBoard({ only }) {
  const [f, setF] = useState(only || 'All');
  const [open, setOpen] = useState(null);
  const list = RESULTS.filter((r) => f === 'All' || r.b === f);
  return (
    <div>
      {!only && (
        <div className="pills pills--scroll" role="tablist">
          {FILTERS.map((x) => <button key={x} role="tab" aria-selected={f === x} className={`pill ${f === x ? 'on' : ''}`} onClick={() => { setF(x); setOpen(null); }}>{x}</button>)}
        </div>
      )}
      <div className="rgrid">
        {list.map((r, i) => (
          <button key={r.b + r.t} className={`rc ${open === i ? 'open' : ''}`} onClick={() => setOpen(open === i ? null : i)} style={{ '--i': i }}>
            <span className="rc__b mono">{r.b}</span>
            <span className="rc__t">{r.t}</span>
            <b className="rc__v">{r.res}</b>
            <span className="rc__s">Spec: {r.spec}</span>
            <span className="rc__ok" aria-label="Passed">✓ Met</span>
            {open === i && <span className="rc__more mono">Requirement {r.id}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ================================================== CALIBRATION GAME ===== */
const CORNERS = {
  TT: { k: 3.17, n: 32, d: 'Typical silicon' },
  FF: { k: 4.85, n: 21, d: 'Fast silicon' },
  SS: { k: 2.35, n: 43, d: 'Slow silicon' },
};
const WEIGHTS = [32, 16, 8, 4, 2, 1];
const LINE_C = { TT: '#0070C0', FF: '#C8102E', SS: '#B08D57' };

function CalPlot({ corner, code, hide }) {
  const W = 360, H = 210, L = 34, B = 26, T = 10, R = 10;
  const x = (c) => L + (c / 63) * (W - L - R);
  const y = (v) => H - B - (v / 320) * (H - B - T);
  const ib = code * CORNERS[corner].k;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="svgbox" role="img" aria-label="IBIAS versus trim code">
      {[0, 100, 200, 300].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className={v === 100 ? 'tgt' : 'gl'} /><text x={L - 5} y={y(v) + 4} className="ax" textAnchor="end">{v}</text></g>)}
      {[0, 16, 32, 48, 63].map((c) => <text key={c} x={x(c)} y={H - 8} className="ax" textAnchor="middle">{c}</text>)}
      <text x={W - R} y={y(100) - 5} className="ax tgtl" textAnchor="end">100 nA target</text>
      {Object.entries(CORNERS).map(([c, v]) => (
        <line key={c} x1={x(0)} y1={y(0)} x2={x(63)} y2={y(63 * v.k)} stroke={LINE_C[c]} strokeWidth={c === corner ? 3 : 1.5} opacity={hide ? 0.12 : c === corner ? 1 : 0.28} strokeLinecap="round" />
      ))}
      <line x1={x(code)} x2={x(code)} y1={y(0)} y2={hide ? y(0) : y(ib)} className="cur" />
      <circle cx={x(code)} cy={hide ? y(0) : y(ib)} r="7" fill={ib >= 100 ? '#C8102E' : '#F3E9D6'} stroke="#6B0F1A" strokeWidth="2.5" className="dot" />
    </svg>
  );
}

function CalibrationGame() {
  const [mode, setMode] = useState('learn');
  const [corner, setCorner] = useState('TT');
  const [secret, setSecret] = useState('FF');
  const [code, setCode] = useState(32);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(null);
  const [run, setRun] = useState(false);
  const challenge = mode === 'challenge';
  const real = challenge ? secret : corner;
  const cfg = CORNERS[real];
  const ib = code * cfg.k;
  const led = ib < 100;
  const solved = challenge && code === cfg.n;

  useEffect(() => {
    if (!run) return undefined;
    const id = setInterval(() => setCode((c) => {
      const nx = c + 1;
      if (nx * cfg.k >= 100 || nx >= 63) { setRun(false); return Math.min(nx, 63); }
      return nx;
    }), 70);
    return () => clearInterval(id);
  }, [run, cfg.k]);

  useEffect(() => { if (solved) setBest((b) => (b === null ? moves : Math.min(b, moves))); }, [solved]); // eslint-disable-line

  const start = (m) => {
    setMode(m); setRun(false); setMoves(0);
    if (m === 'challenge') { const ks = Object.keys(CORNERS); setSecret(ks[Math.floor(Math.random() * 3)]); setCode(0); } else setCode(CORNERS[corner].n);
  };
  const again = () => { const ks = Object.keys(CORNERS).filter((k) => k !== secret); setSecret(ks[Math.floor(Math.random() * 2)]); setCode(0); setMoves(0); };
  const edit = (fn) => { setRun(false); setCode((c) => clamp(fn(c), 0, 63)); setMoves((m) => m + 1); };
  const pick = (c) => { setRun(false); setCorner(c); setCode(CORNERS[c].n); };
  const bin = code.toString(2).padStart(6, '0');
  const state = run ? 'Searching' : led ? 'Below 100 nA' : 'Locked';

  return (
    <div className="game card">
      <div className="game__head">
        <div className="seg" role="group" aria-label="Mode">
          <button className={!challenge ? 'on' : ''} onClick={() => start('learn')}>Explore</button>
          <button className={challenge ? 'on' : ''} onClick={() => start('challenge')}>Challenge</button>
        </div>
        {!challenge && (
          <div className="seg" role="group" aria-label="Process corner">
            {Object.keys(CORNERS).map((c) => <button key={c} className={corner === c ? 'on' : ''} onClick={() => pick(c)}>{c}</button>)}
          </div>
        )}
      </div>

      <p className="game__help">
        {challenge
          ? 'A chip with a hidden process corner. You only see the LED. Find the smallest code that turns it off, in as few moves as you can.'
          : `${cfg.d}. Flip the bits, or let the ramp search for the code where IBIAS reaches 100 nA.`}
      </p>

      <div className="game__body">
        <div className="game__plot">
          <CalPlot corner={real} code={code} hide={challenge && !solved} />
          <div className="readout">
            <div><small>Code</small><b className="mono">{code}</b><em className="mono">{bin}₂</em></div>
            <div><small>IBIAS</small><b className="mono">{challenge && !solved ? '? nA' : `${ib.toFixed(0)} nA`}</b></div>
            <div><small>Comparator</small><b className={`led ${run ? 'blink' : led ? 'on' : 'off'}`}><i />{state}</b></div>
          </div>
        </div>

        <div className="game__ctl">
          <div className="bits" role="group" aria-label="Trim bits">
            {WEIGHTS.map((w, k) => {
              const b = 5 - k; const v = (code >> b) & 1;
              return <button key={w} className={`bit ${v ? 'one' : ''}`} onClick={() => edit((c) => c ^ (1 << b))} aria-pressed={!!v}><small>b{b}</small><b>{v}</b><em>{w}×</em></button>;
            })}
          </div>
          <div className="game__row">
            <button className="btn btn--ghost" onClick={() => edit((c) => c - 1)}>− 1</button>
            <button className="btn btn--ghost" onClick={() => edit((c) => c + 1)}>+ 1</button>
            <button className="btn btn--ghost" onClick={() => { setRun(false); setCode(0); setMoves(0); }}>Reset</button>
            {!challenge && <button className="btn btn--solid" onClick={() => { setCode(0); setRun(true); }}>{run ? 'Sweeping…' : 'Auto-calibrate'}</button>}
          </div>
          {challenge && (
            <div className={`score ${solved ? 'win' : ''}`}>
              <span><small>Moves</small><b className="mono">{moves}</b></span>
              <span><small>Best</small><b className="mono">{best ?? '–'}</b></span>
              {solved
                ? <div className="score__msg"><b>Locked in {moves} {moves === 1 ? 'move' : 'moves'}.</b> {moves <= 6 ? 'Binary search level.' : 'Try halving the range each time.'} <button className="btn btn--solid" onClick={again}>New chip</button></div>
                : <div className="score__msg dim">LED on: IBIAS is below 100 nA, raise the code. LED off: you may have gone one step too far.</div>}
            </div>
          )}
        </div>
      </div>

      <details className="game__ckt" open>
        <summary>The circuit behind it</summary>
        <div className="ckt">
          <Fig name="bg-calibration" cap="Calibration loop: I→V converter, comparator, LED and a 6-bit ramp and ADC. The code freezes when the LED turns off." />
        </div>
      </details>
    </div>
  );
}

/* ================================================== BGR demo ===== */
function PtatCtat() {
  const [a, setA] = useState(0.4);
  const W = 400, H = 210, L = 12, R = 12;
  const pts = useMemo(() => {
    const out = [];
    for (let t = -40; t <= 125; t += 5) {
      const ctat = 0.75 - 0.0018 * (t - 27) - 0.0000012 * (t - 27) ** 2;
      const ptat = 0.00209 * (t + 273);
      out.push([t, ctat, ptat, ctat + a * ptat]);
    }
    return out;
  }, [a]);
  const vals = pts.map((p) => p[3]);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const mid = (lo + hi) / 2, span = Math.max(hi - lo, 0.02);
  const X = (t) => L + ((t + 40) / 165) * (W - L - R);
  const Y = (v) => H / 2 - ((v - mid) / span) * (H * 0.7);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[3]).toFixed(1)}`).join('');
  const flat = (hi - lo) / 165;
  const ok = flat < 0.00012;
  return (
    <div className="card">
      <h3>Cancel the temperature drift</h3>
      <p className="dim">VBE falls with temperature (CTAT). A scaled PTAT voltage rises. Add the right amount and the sum goes flat.</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="svgbox" role="img" aria-label="Reference voltage versus temperature">
        <line x1={L} x2={W - R} y1={H / 2} y2={H / 2} className="tgt" />
        <path d={path} className={`vline ${ok ? 'good' : ''}`} />
        <text x={L + 2} y="16" className="ax">−40 °C</text><text x={W - R} y="16" className="ax" textAnchor="end">125 °C</text>
      </svg>
      <label className="ctl"><span>PTAT gain</span>
        <input type="range" min="0" max="1" step="0.005" value={a} onChange={(e) => setA(+e.target.value)} aria-label="PTAT gain" />
      </label>
      <p className={`verdict ${ok ? 'ok' : ''}`}>{ok ? '✓ Flat. Drift is almost zero.' : pts[pts.length - 1][3] < pts[0][3] ? 'Too little PTAT: the voltage still falls.' : 'Too much PTAT: the voltage rises.'}</p>
    </div>
  );
}

/* ================================================== POR demo ===== */
function PorDemo() {
  const [v, setV] = useState(1.5);
  const [dir, setDir] = useState('up');
  const [out, setOut] = useState(0);
  const hi = 2.4, lo = 2.34;
  const upd = (nv) => {
    setDir(nv > v ? 'up' : 'down'); setV(nv);
    setOut((o) => (nv >= hi ? 1 : nv <= lo ? 0 : o));
  };
  const pct = (x) => `${((x - 1) / 2.5) * 100}%`;
  return (
    <div className="card">
      <h3>Drag the battery</h3>
      <p className="dim">The output only rises above the upper threshold and only falls below the lower one. The gap stops chatter. Thresholds shown are illustrative.</p>
      <div className="vb">
        <div className="vb__win" style={{ left: pct(2.3), width: `${(0.2 / 2.5) * 100}%` }}><small>2.3–2.5 V window</small></div>
        <i className="vb__th" style={{ left: pct(lo) }} /><i className="vb__th" style={{ left: pct(hi) }} />
        <i className="vb__pos" style={{ left: pct(v) }} />
      </div>
      <input className="range" type="range" min="1" max="3.5" step="0.005" value={v} onChange={(e) => upd(+e.target.value)} aria-label="Battery voltage" />
      <div className="por__out">
        <span className="mono">VBAT {v.toFixed(2)} V {dir === 'up' ? '↗' : '↘'}</span>
        <b className={`pill-out ${out ? 'on' : ''}`}>{out ? 'PMU enabled' : 'Held in reset'}</b>
      </div>
    </div>
  );
}

/* ================================================== DFT ===== */
const MODES = {
  Normal: { on: [], t: 'Blocks run on their own. The test switches are open.' },
  'Sense VREF': { on: ['Bandgap'], t: 'VREF is routed to the pad so you can measure it.' },
  'Sense VDD': { on: ['LDO'], t: 'The LDO output goes to the pad for measuring.' },
  'Force VREF': { on: ['Bandgap'], iso: true, t: 'You drive the reference from outside. The bandgap is isolated.' },
  'Force VDD': { on: ['LDO'], iso: true, t: 'You drive the supply from outside. The LDO is isolated.' },
};
function DftDemo() {
  const [m, setM] = useState('Normal');
  const d = MODES[m];
  return (
    <div className="card">
      <h3>Test modes</h3>
      <div className="pills pills--scroll">{Object.keys(MODES).map((x) => <button key={x} className={`pill ${m === x ? 'on' : ''}`} onClick={() => setM(x)}>{x}</button>)}</div>
      <div className="dft">
        {['LDO', 'Bandgap', 'Bias gen'].map((n) => (
          <div key={n} className={`dft__r ${d.on.includes(n) ? 'on' : ''}`}>
            <span className="dft__b">{n}</span>
            <i className="dft__sw"><u /></i>
            <span className="dft__p">{d.on.includes(n) ? (d.iso ? 'forced' : 'sensed') + ' · pad' : 'off'}</span>
          </div>
        ))}
      </div>
      <p className="verdict">{d.t}</p>
    </div>
  );
}

/* ================================================== SECTIONS ===== */
function Bg() {
  return (
    <Section id="bg" no="02" title="Bias generator" lead="It makes a 100 nA current for the other blocks. Process corners move that current, so a 6-bit trim code puts it back.">
      <Reveal className="grid grid--2">
        <div className="card">
          <h3>One code per corner</h3>
          <p>Each corner has its own slope in nA per code step. The trim picks the smallest code where IBIAS reaches 100 nA.</p>
          <div className="codes">
            {Object.entries(CORNERS).map(([c, v]) => <div key={c} className="code" style={{ '--c': LINE_C[c] }}><b>{c}</b><span className="mono">{v.n} ≡ ({v.n.toString(2).padStart(6, '0')})₂</span></div>)}
          </div>
        </div>
        <div className="card">
          <h3>What it achieves</h3>
          <Chips items={[['IBIAS', '100 nA'], ['Error', '< 3 %'], ['Trim', '6 bit']]} />
          <p className="dim">The remaining error is under one trim step.</p>
        </div>
      </Reveal>
      <Reveal><ResultBoard only="BG" /></Reveal>
      <Sub>Plots</Sub>
      <Reveal>
        <Gallery items={[
          { name: 'bg-code', label: 'Code vs IBIAS', cap: 'IBIAS versus trim code for TT, FF and SS. Each corner crosses 100 nA at a different code.' },
          { name: 'bg-temp', label: 'Temperature', cap: 'IBIAS versus temperature across corners' },
          { name: 'bg-supply', label: 'Supply', cap: 'IBIAS versus supply voltage' },
          { name: 'bg-load', label: 'Load', cap: 'IBIAS versus output voltage (compliance)' },
          { name: 'bg-transient', label: 'Start-up', cap: 'IBIAS settling after start-up' },
        ]} />
      </Reveal>
    </Section>
  );
}

function Game() {
  return (
    <Section id="game" no="03" title="Calibrate it yourself" lead="This is the trimming loop from the bias generator. Pick a corner, or take the challenge and calibrate a chip you can't see.">
      <Reveal><CalibrationGame /></Reveal>
    </Section>
  );
}

function Bgr() {
  return (
    <Section id="bgr" no="04" title="Bandgap reference" lead="It gives a 1 V reference by adding a falling and a rising voltage. A feedback amplifier with a start-up circuit keeps it accurate and stable.">
      <Reveal className="grid grid--2">
        <PtatCtat />
        <div className="card">
          <h3>Design steps</h3>
          <ul className="steps">
            <li><b>Initial design.</b> Flat VREF, but the supply noise went straight through and the start-up was slow.</li>
            <li><b>Final design.</b> A better amplifier and compensation raised the PSRR above the 10 dB limit and cut the start-up time.</li>
          </ul>
          <Chips items={[['PSRR', '> 11 dB'], ['Start-up', '< 1 ms'], ['PM', '≥ 60°']]} />
        </div>
      </Reveal>
      <Reveal><ResultBoard only="BGR" /></Reveal>
      <Sub>Schematics and plots</Sub>
      <Reveal>
        <Gallery items={[
          { name: 'bgr-core', label: 'Core', cap: 'Bandgap core: BJT pair and resistors' },
          { name: 'bgr-amplifier', label: 'Amplifier', cap: 'Feedback amplifier' },
          { name: 'bgr-vref-temp', label: 'VREF vs T', cap: 'VREF versus temperature' },
          { name: 'bgr-psrr-initial', label: 'PSRR, initial', cap: 'PSRR before the fix: too low' },
          { name: 'bgr-psrr', label: 'PSRR, final', cap: 'PSRR after the fix: above 10 dB' },
          { name: 'bgr-tran-initial', label: 'Start-up, initial', cap: 'Start-up of the first design' },
          { name: 'bgr-tran', label: 'Start-up, final', cap: 'Start-up of the final design' },
        ]} />
      </Reveal>
    </Section>
  );
}

function Ldo() {
  return (
    <Section id="ldo" no="05" title="Low-dropout regulator" lead="A two-stage PMOS-pass LDO. An OTA compares VBG with the feedback and holds 1.2 V while the load moves from 1 µA to 50 µA.">
      <Reveal className="grid grid--2">
        <div className="card">
          <h3>Why it stays calm</h3>
          <p>The OTA gives most of the gain. The pass device adds more. A small RC network keeps the loop stable across the load and output capacitor range.</p>
          <Chips items={[['Load', '1–50 µA'], ['PM', '> 60°'], ['PSRR', '> 10 dB']]} />
        </div>
        <Budget />
      </Reveal>
      <Reveal><ResultBoard only="LDO" /></Reveal>
      <Sub>Plots</Sub>
      <Reveal>
        <Gallery items={[
          { name: 'ldo-psrr', label: 'PSRR', cap: 'PSRR versus frequency, 1 Hz to 1 MHz' },
          { name: 'ldo-pm', label: 'Stability', cap: 'Phase margin versus output capacitor' },
          { name: 'ldo-load-step', label: 'Load step', cap: 'Load steps 1 → 50 µA and back, all corners' },
          { name: 'ldo-load-reg', label: 'Load regulation', cap: 'DC sweep of the load, all corners' },
        ]} />
      </Reveal>
    </Section>
  );
}

function Por() {
  return (
    <Section id="por" no="06" title="Power-on reset" lead="The PoR keeps the PMU off until the battery is high enough. It has its own reference, so it doesn't wait for the bandgap.">
      <Reveal className="grid grid--2">
        <PorDemo />
        <div className="card">
          <h3>Hysteresis on purpose</h3>
          <p>A diode and a resistor change the lower threshold only. That gives a gap between turning on and turning off, so noise on the battery can't make it chatter.</p>
          <Chips items={[['Vth,high', '< 2.5 V'], ['Vth,low', '> 2.3 V'], ['Vhyst', '< 200 mV']]} />
        </div>
      </Reveal>
      <Reveal><ResultBoard only="PoR" /></Reveal>
      <Sub>Design and plots</Sub>
      <Reveal>
        <Gallery items={[
          { name: 'por-core', label: 'Core', cap: 'PoR core: comparator, divider and Schmitt feedback' },
          { name: 'por-top', label: 'Top', cap: 'Reference, PoR core and reference-good supervisor' },
          { name: 'por-transient', label: 'Transient', cap: 'Rising and falling thresholds: one edge per crossing' },
          { name: 'por-pvt', label: 'PVT', cap: 'Thresholds across process, voltage and temperature' },
        ]} />
      </Reveal>
    </Section>
  );
}

function Dft() {
  return (
    <Section id="dft" no="07" title="Design for test" lead="Analog pads cost leakage. These switches let you measure or drive VREF and VDD from outside, and they leak less than 100 pA.">
      <Reveal className="grid grid--2">
        <DftDemo />
        <div className="card">
          <h3>Rules for the switches</h3>
          <ul className="steps">
            <li>Sense reads a node without disturbing it.</li>
            <li>Force drives a node and isolates its block.</li>
            <li>Leakage with the switches off stays under <b>100 pA</b>.</li>
          </ul>
        </div>
      </Reveal>
      <Reveal>
        <Gallery items={[
          { name: 'dft-sense', label: 'Sense', cap: 'Sense path: LDO, bandgap and bias generator to the test pad' },
          { name: 'dft-force', label: 'Force', cap: 'Force path with enable logic' },
          { name: 'dft-ibias', label: 'Waveforms', cap: 'Test-mode waveforms' },
        ]} />
      </Reveal>
    </Section>
  );
}

function Top() {
  const [k, setK] = useState(null);
  return (
    <Section id="top" no="08" title="Top level" lead="All blocks together on one test bench. The plan below checks what the whole PMU has to do.">
      <Reveal className="grid grid--2">
        <div className="card">
          <h3>Verification plan</h3>
          <ul className="acc">
            {PLAN.map(([t, d], i) => (
              <li key={t} className={k === i ? 'on' : ''}>
                <button onClick={() => setK(k === i ? null : i)} aria-expanded={k === i}><span className="mono">{String(i + 1).padStart(2, '0')}</span>{t}<i>＋</i></button>
                {k === i && <p>{d}</p>}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>System results</h3>
          <Chips items={[['Nominal current', '< 10 µA'], ['Max current', '< 19.44 µA'], ['Power-down', '< 1 nA'], ['Start-up', '< 2 ms']]} />
        </div>
      </Reveal>
      <Reveal><ResultBoard only="PMU" /></Reveal>
      <Sub>Waveforms</Sub>
      <Reveal>
        <Gallery items={[
          { name: 'top-circuit', label: 'Test bench', cap: 'Top-level connection of the blocks' },
          { name: 'top-startup-vref', label: 'VREF', cap: 'VREF start-up' },
          { name: 'top-startup-vdd', label: 'VDD', cap: 'VDD start-up' },
          { name: 'top-current', label: 'Current', cap: 'Battery current during a load step' },
        ]} />
      </Reveal>
    </Section>
  );
}

function System() {
  return (
    <Section id="system" no="01" title="The system" lead="Tap a block to see what it does and what it achieved.">
      <Reveal><Flow /></Reveal>
      <Reveal><Budget /></Reveal>
      <Reveal>
        <Gallery items={[
          { name: 'block-diagram', label: 'Block diagram', cap: 'PMU block diagram' },
          { name: 'system-symbol', label: 'Symbol', cap: 'PMU top-level symbol and pins' },
        ]} />
      </Reveal>
      <Sub>All results at a glance</Sub>
      <Reveal><ResultBoard /></Reveal>
    </Section>
  );
}

function Docs() {
  const Item = ({ d, t, s }) => d ? (
    <div className="doc">
      <h3>{t}</h3><p>{s}</p>
      <div className="doc__b"><a className="btn btn--solid" href={d.url} target="_blank" rel="noreferrer">Open PDF</a><a className="btn btn--ghost" href={d.url} download={d.name}>Download</a></div>
    </div>
  ) : <div className="doc doc--off"><h3>{t}</h3><p>Add the PDF next to the website folder.</p></div>;
  return (
    <Section id="docs" no="09" title="Documents" lead="The full report and the final presentation.">
      <Reveal className="grid grid--2">
        <Item d={REPORT} t="Design report" s="Design, simulation and evaluation of every block." />
        <Item d={SLIDES} t="Results presentation" s="The final slides with the results." />
      </Reveal>
    </Section>
  );
}

function Team() {
  return (
    <Section id="team" no="10" title="Team" lead="SI-Clash, IEEE.">
      <Reveal className="team">
        {TEAM.map((p) => <a key={p.name} className="member" href={p.href} target="_blank" rel="noreferrer"><b>{p.name}</b><span>LinkedIn ↗</span></a>)}
      </Reveal>
    </Section>
  );
}

export default function App() {
  const [item, setItem] = useState(null);
  /* in-page links never create history entries: back always leaves the site */
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      const id = a.getAttribute('href').slice(1);
      const el = id && id !== 'top-page' ? document.getElementById(id) : null;
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    };
    document.addEventListener('click', onClick, true);
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return (
    <LB.Provider value={setItem}>
      <Nav />
      <Hero />
      <main>
        <System />
        <Bg />
        <Game />
        <Bgr />
        <Ldo />
        <Por />
        <Dft />
        <Top />
        <Docs />
        <Team />
      </main>
      <footer className="foot"><div className="wrap">SI-Clash IEEE 2026 · Ultra-low-power PMU</div></footer>
      {item && <Lightbox item={item} close={() => setItem(null)} />}
    </LB.Provider>
  );
}
