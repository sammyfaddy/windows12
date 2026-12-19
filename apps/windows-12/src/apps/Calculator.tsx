/**
 * Calculator app
 */
import React, { useState, useCallback } from 'react';

function safeCalcEvaluate(expr: string): { ok: boolean; value?: number; error?: string } {
  const cleaned = String(expr || '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');
  if (!cleaned) return { ok: false, error: 'Empty expression' };
  if (!/^[0-9+\-*/%.()]+$/.test(cleaned)) return { ok: false, error: 'Invalid characters' };

  const tokens: { type: 'num' | 'op'; value: number | string }[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/[0-9.]/.test(ch)) {
      let num = '';
      let dots = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === '.') dots++;
        if (dots > 1) return { ok: false, error: 'Invalid number' };
        num += cleaned[i++];
      }
      tokens.push({ type: 'num', value: parseFloat(num) });
    } else if ('+-*/%()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
    } else {
      return { ok: false, error: 'Unexpected token' };
    }
  }

  let pos = 0;
  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  function parseExpr(): number {
    let left = parseTerm();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value as string;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
      const op = consume().value as string;
      const right = parseUnary();
      if (op === '*') left *= right as number;
      else if (op === '/') {
        if (right === 0) throw new Error('Cannot divide by zero');
        left /= right as number;
      } else {
        if (right === 0) throw new Error('Cannot divide by zero');
        left %= right as number;
      }
    }
    return left;
  }

  function parseUnary(): number {
    if (peek() && peek().type === 'op' && peek().value === '-') { consume(); return -parseUnary(); }
    if (peek() && peek().type === 'op' && peek().value === '+') { consume(); return parseUnary(); }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('Syntax error');
    if (tok.type === 'num') { consume(); return tok.value as number; }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const val = parseExpr();
      if (!peek() || peek().value !== ')') throw new Error('Missing )');
      consume();
      return val;
    }
    throw new Error('Syntax error');
  }

  try {
    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return { ok: false, error: 'Syntax error' };
    const rounded = Math.round(result * 1e10) / 1e10;
    return { ok: true, value: rounded };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Error' };
  }
}

export function App() {
  const [expr, setExpr] = useState('');
  const [entry, setEntry] = useState('0');
  const [fresh, setFresh] = useState(false);
  const [history, setHistory] = useState<Array<{ expr: string; result: string }>>([]);

  const press = useCallback((k: string) => {
    setEntry((prev) => {
      if (prev === 'Cannot divide by zero' && k !== 'C') return '0';
      if (/^[0-9]$/.test(k)) {
        setFresh(false);
        return (prev === '0' || fresh) ? k : prev + k;
      }
      if (k === '.') {
        if (fresh) { setFresh(false); return '0.'; }
        if (!prev.includes('.')) return prev + '.';
        return prev;
      }
      if (k === 'C') { setExpr(''); setFresh(false); return '0'; }
      if (k === 'CE') { setFresh(false); return '0'; }
      if (k === 'BS') { return prev.length > 1 ? prev.slice(0, -1) : '0'; }
      if (k === '±') {
        if (prev !== '0') return prev.startsWith('-') ? prev.slice(1) : `-${prev}`;
        return prev;
      }
      if (k === '%') {
        const res = safeCalcEvaluate(`${prev}/100`);
        if (res.ok) return String(res.value);
        return prev;
      }
      if (['+', '−', '×', '÷'].includes(k)) {
        setExpr((e) => (e ? `${e} ${prev} ${k}` : `${prev} ${k}`));
        setFresh(true);
        return prev;
      }
      if (k === '=') {
        const full = `${expr} ${prev}`;
        const res = safeCalcEvaluate(full);
        if (res.ok) {
          setHistory((h) => [{ expr: full, result: String(res.value) }, ...h].slice(0, 20));
          setExpr('');
          setFresh(true);
          return String(res.value);
        }
        setExpr('');
        setFresh(true);
        return res.error || 'Error';
      }
      return prev;
    });
  }, [expr]);

  return (
    <div className="calc-wrap">
      <div className="calc-main">
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn" data-act="hist-toggle" type="button">History</button>
        </div>
        <div className="calc-display">
          <div className="calc-expr">{expr}</div>
          <div className="calc-val">{entry}</div>
        </div>
        <div className="calc-keys">
          <button className="calc-key op" data-k="%" onClick={() => press('%')}>%</button>
          <button className="calc-key op" data-k="CE" onClick={() => press('CE')}>CE</button>
          <button className="calc-key op" data-k="C" onClick={() => press('C')}>C</button>
          <button className="calc-key op" data-k="BS" onClick={() => press('BS')}>&lt;</button>
          <button className="calc-key" data-k="7" onClick={() => press('7')}>7</button>
          <button className="calc-key" data-k="8" onClick={() => press('8')}>8</button>
          <button className="calc-key" data-k="9" onClick={() => press('9')}>9</button>
          <button className="calc-key op" data-k="÷" onClick={() => press('÷')}>÷</button>
          <button className="calc-key" data-k="4" onClick={() => press('4')}>4</button>
          <button className="calc-key" data-k="5" onClick={() => press('5')}>5</button>
          <button className="calc-key" data-k="6" onClick={() => press('6')}>6</button>
          <button className="calc-key op" data-k="×" onClick={() => press('×')}>×</button>
          <button className="calc-key" data-k="1" onClick={() => press('1')}>1</button>
          <button className="calc-key" data-k="2" onClick={() => press('2')}>2</button>
          <button className="calc-key" data-k="3" onClick={() => press('3')}>3</button>
          <button className="calc-key op" data-k="−" onClick={() => press('−')}>−</button>
          <button className="calc-key" data-k="±" onClick={() => press('±')}>±</button>
          <button className="calc-key" data-k="0" onClick={() => press('0')}>0</button>
          <button className="calc-key" data-k="." onClick={() => press('.')}>.</button>
          <button className="calc-key eq" data-k="=" onClick={() => press('=')}>=</button>
        </div>
      </div>
      <aside className="calc-hist">
        <div className="calc-hist-head">
          <span>History</span>
          <button className="btn" data-act="hist-clear" type="button" style={{ padding: '2px 6px', fontSize: 10.5 }}>Clear</button>
        </div>
        <div className="calc-hist-list">
          {history.length === 0 ? (
            <div style={{ padding: 10, fontSize: 11, color: 'var(--text-muted)' }}>No history yet</div>
          ) : (
            history.map((h, i) => (
              <button
                key={i}
                className="calc-hist-item"
                type="button"
                onClick={() => { setEntry(h.result); setExpr(''); setFresh(true); }}
              >
                <small>{h.expr} =</small>
                <strong>{h.result}</strong>
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
