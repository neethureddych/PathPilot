import React from 'react';

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="mono"
          style={{
            padding: '0.1rem 0.38rem',
            borderRadius: '6px',
            background: 'rgba(148, 163, 184, 0.16)',
            fontSize: '0.88em',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function RichText({ text = '' }) {
  const blocks = String(text)
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n');
        const isList = lines.every((l) => /^[-*•]\s+/.test(l.trim()) || /^\d+\.\s+/.test(l.trim()));
        if (isList) {
          return (
            <ul
              key={bIdx}
              style={{
                margin: 0,
                paddingInlineStart: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.3rem',
              }}
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{renderInline(line.trim().replace(/^([-*•]|\d+\.)\s+/, ''))}</li>
              ))}
            </ul>
          );
        }

        if (block.startsWith('### ')) {
          return (
            <h4 key={bIdx} style={{ fontSize: '0.98rem', marginTop: '0.2rem' }}>
              {renderInline(block.slice(4))}
            </h4>
          );
        }

        return (
          <p key={bIdx} style={{ margin: 0 }}>
            {lines.map((line, lIdx) => (
              <React.Fragment key={lIdx}>
                {lIdx > 0 && <br />}
                {renderInline(line)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
