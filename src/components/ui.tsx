import { useId, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle, ChevronDown } from 'lucide-react';
import { PixelIcon, type PixelIconName } from './PixelIcon';
import { Rich } from './Chem';
import type { FinalAnswer, Line, Step, StepKind } from '../chem/solution';
import { ChemError } from '../chem/formula';

export function Panel({
  title,
  icon,
  children,
  className = '',
  actions,
  tone = 'wood',
}: {
  title: ReactNode;
  icon?: PixelIconName;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
  tone?: 'wood' | 'stone';
}) {
  return (
    <section className={`panel ${className}`}>
      <header className={`panel-head ${tone}`}>
        {icon && <PixelIcon name={icon} size={28} />}
        <h2>{title}</h2>
        {actions && <div className="panel-actions">{actions}</div>}
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}

export function PageHeader({ icon, title, subtitle, topics }: { icon: PixelIconName; title: string; subtitle: string; topics?: string[] }) {
  return (
    <div className="page-header">
      <div className="page-header-icon">
        <PixelIcon name={icon} size={48} />
      </div>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        {topics && (
          <div className="topic-tags">
            {topics.map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function Field({ label, hint, children, error }: { label: string; hint?: ReactNode; children: (id: string) => ReactNode; error?: string }) {
  const id = useId();
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function BlockButton({
  children,
  onClick,
  variant = 'green',
  type = 'button',
  disabled,
  small,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'green' | 'gold' | 'stone';
  type?: 'button' | 'submit';
  disabled?: boolean;
  small?: boolean;
}) {
  return (
    <button type={type} className={`block-btn ${variant} ${small ? 'small' : ''}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  const msg = error instanceof Error ? error.message : String(error);
  const hint = error instanceof ChemError ? error.hint : undefined;
  return (
    <div className="msg error" role="alert">
      <XCircle size={20} />
      <div>
        <strong>{msg}</strong>
        {hint && <div className="msg-hint">{hint}</div>}
      </div>
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'ok' | 'error'; children: ReactNode }) {
  const Icon = tone === 'warn' ? AlertTriangle : tone === 'ok' ? CheckCircle2 : tone === 'error' ? XCircle : Info;
  return (
    <div className={`msg ${tone}`}>
      <Icon size={18} />
      <div>{children}</div>
    </div>
  );
}

const KIND_LABEL: Record<StepKind, string> = {
  given: 'Given',
  required: 'Required',
  principle: 'Principle',
  formula: 'Formula / Equation',
  substitution: 'Substitution',
  calculation: 'Calculation',
  answer: 'Answer',
  explanation: 'Explanation',
  check: 'Check',
};

function LineView({ line }: { line: Line }) {
  switch (line.type) {
    case 'text':
      return <p className="ln-text"><Rich text={line.text} /></p>;
    case 'note':
      return <Notice tone={line.tone}><Rich text={line.text} /></Notice>;
    case 'equation':
      return (
        <div className="ln-equation">
          <Rich text={line.equation} />
        </div>
      );
    case 'math':
      return (
        <div className="ln-math">
          {line.parts.map((p, i) =>
            typeof p === 'string' ? (
              <span key={i}><Rich text={p} /></span>
            ) : (
              <span key={i} className="frac">
                <span className="num"><Rich text={p.frac[0]} /></span>
                <span className="den"><Rich text={p.frac[1]} /></span>
              </span>
            ),
          )}
        </div>
      );
    case 'table':
      return (
        <div className="table-wrap">
          <table className="data">
            {line.head.some((h) => h) && (
              <thead>
                <tr>{line.head.map((h, i) => <th key={i}>{h}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {line.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className={`al-${line.align?.[j] ?? 'l'} ${/NOT equal|✗/.test(c) ? 'bad' : /✓/.test(c) ? 'good' : ''}`}>
                      <Rich text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={i} className={`step kind-${s.kind}`} style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
          <div className="step-rail">
            <span className="step-num">{i + 1}</span>
          </div>
          <div className="step-body">
            <div className="step-head">
              <span className={`kind-badge kb-${s.kind}`}>{KIND_LABEL[s.kind]}</span>
              <h3><Rich text={s.title} /></h3>
            </div>
            {s.lines.map((l, j) => (
              <LineView key={j} line={l} />
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function AnswerBox({ answers, title = 'Final Answer' }: { answers: FinalAnswer[]; title?: string }) {
  return (
    <div className="answer-box" aria-live="polite">
      <div className="answer-title">
        <PixelIcon name="check" size={22} /> {title}
      </div>
      <div className="answer-grid">
        {answers.map((a, i) => (
          <div className={`answer-item ${a.value.replace(/\[\[|\]\]|\*\*/g, '').length > 26 ? 'wide' : ''}`} key={i}>
            <div className="answer-label">{a.label}</div>
            <div className="answer-value"><Rich text={a.value} /></div>
            {a.raw && <div className="answer-raw">unrounded: {a.raw}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Collapsible({ title, children, defaultOpen = false }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`collapsible ${open ? 'open' : ''}`}>
      <button type="button" className="collapsible-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <ChevronDown size={18} className="chev" /> {title}
      </button>
      {open && <div className="collapsible-body">{children}</div>}
    </div>
  );
}

export function ExamplePicker({ examples, onPick, label = 'Load an example' }: { examples: { label: string; note?: string }[]; onPick: (i: number) => void; label?: string }) {
  return (
    <div className="example-picker">
      <span className="example-label">{label}:</span>
      <div className="example-chips">
        {examples.map((e, i) => (
          <button type="button" key={i} className="chip" onClick={() => onPick(i)} title={e.note}>
            <Rich text={e.label} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Two-column calculator layout: inputs left, solution right. */
export function CalcLayout({ inputs, output }: { inputs: ReactNode; output: ReactNode }) {
  return (
    <div className="calc-layout">
      <div className="calc-inputs">{inputs}</div>
      <div className="calc-output">{output}</div>
    </div>
  );
}

export function EmptyOutput({ text }: { text: string }) {
  return (
    <div className="empty-output">
      <PixelIcon name="flask" size={56} />
      <p>{text}</p>
    </div>
  );
}
