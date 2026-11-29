import { Fragment, type ReactNode } from 'react';

/** Render a chemical formula with proper subscripts and a muted physical state. */
export function Formula({ f }: { f: string }) {
  const stateMatch = f.match(/\((s|l|g|aq)\)$/);
  const body = stateMatch ? f.slice(0, -stateMatch[0].length) : f;
  const out: ReactNode[] = [];
  let i = 0;
  // leading coefficient
  const coef = body.match(/^\d+/);
  if (coef) {
    out.push(<span key="c" className="coef">{coef[0]}</span>);
    i = coef[0].length;
  }
  let afterDot = false;
  while (i < body.length) {
    const ch = body[i];
    if (/\d/.test(ch)) {
      let j = i;
      while (j < body.length && /\d/.test(body[j])) j++;
      const digits = body.slice(i, j);
      const prev = body[i - 1];
      if (afterDot || prev === '·' || prev === '.') out.push(<span key={i}>{digits}</span>);
      else out.push(<sub key={i}>{digits}</sub>);
      afterDot = false;
      i = j;
    } else if (ch === '·' || ch === '.') {
      out.push(<span key={i} className="hydrate-dot">·</span>);
      afterDot = true;
      i++;
    } else {
      out.push(<Fragment key={i}>{ch}</Fragment>);
      afterDot = false;
      i++;
    }
  }
  return (
    <span className="formula">
      {out}
      {stateMatch && <span className="state">({stateMatch[1]})</span>}
    </span>
  );
}

/** Render text with [[formula]] and **bold** markup. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[\[.+?\]\]|\*\*.+?\*\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('[[') && p.endsWith(']]')) return <Formula key={i} f={p.slice(2, -2)} />;
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}><Rich text={p.slice(2, -2)} /></strong>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

/** Render a plain equation string like "2H2 + O2 -> 2H2O" with formulas. */
export function PlainEquation({ eq }: { eq: string }) {
  const [l, r] = eq.split(/\s*(?:->|→|=)\s*/);
  const side = (s: string) =>
    s.split(/\s*\+\s*/).map((t, i) => (
      <Fragment key={i}>
        {i > 0 && <span className="plus"> + </span>}
        <Formula f={t.trim()} />
      </Fragment>
    ));
  return (
    <span className="equation">
      {side(l)}
      <span className="arrow"> → </span>
      {r && /no reaction/i.test(r) ? <span className="nr">no reaction</span> : r ? side(r) : null}
    </span>
  );
}
