import { Fragment } from 'react';

function renderInlineFormatting(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} style={{ color: '#FFE285', fontWeight: 700 }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} style={{ color: '#9EC8FF', fontStyle: 'italic' }}>
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          style={{
            background: 'rgba(0, 102, 204, 0.28)',
            border: '1px solid rgba(242, 201, 76, 0.3)',
            color: '#FFE285',
            padding: '2px 7px',
            borderRadius: 6,
            fontSize: '0.88em'
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function RichContentRenderer({ content = '' }) {
  const lines = content.split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, lineHeight: 1.78 }}>
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) {
          return <div key={index} style={{ height: 4 }} />;
        }

        if (line === '---' || line === '***') {
          return (
            <hr
              key={index}
              style={{
                border: 'none',
                height: 2,
                background:
                  'linear-gradient(90deg, transparent, rgba(242, 201, 76, 0.7), rgba(36, 132, 255, 0.6), transparent)',
                margin: '8px 0'
              }}
            />
          );
        }

        if (line.startsWith('### ')) {
          return (
            <h4
              key={index}
              className="font-display"
              style={{ fontSize: '1.15rem', color: '#F2C94C', marginTop: 6 }}
            >
              {renderInlineFormatting(line.slice(4))}
            </h4>
          );
        }

        if (line.startsWith('## ') || line.startsWith('# ')) {
          const text = line.startsWith('## ') ? line.slice(3) : line.slice(2);
          return (
            <h3
              key={index}
              className="font-display"
              style={{ fontSize: '1.35rem', color: '#FFE285', marginTop: 8 }}
            >
              {renderInlineFormatting(text)}
            </h3>
          );
        }

        if (line.startsWith('> ')) {
          return (
            <blockquote
              key={index}
              className="font-editorial"
              style={{
                margin: '4px 0',
                padding: '12px 18px',
                borderLeft: '4px solid #F2C94C',
                background: 'rgba(242, 201, 76, 0.08)',
                borderRadius: '0 12px 12px 0',
                color: '#FFF5D6',
                fontStyle: 'italic',
                fontSize: '1.05rem'
              }}
            >
              {renderInlineFormatting(line.slice(2))}
            </blockquote>
          );
        }

        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                paddingLeft: 8
              }}
            >
              <span style={{ color: '#F2C94C', fontWeight: 800 }}>◆</span>
              <span>{renderInlineFormatting(line.slice(2))}</span>
            </div>
          );
        }

        return (
          <p key={index} style={{ margin: 0, color: '#D6E4FF', fontSize: '1rem' }}>
            {renderInlineFormatting(line)}
          </p>
        );
      })}
    </div>
  );
}
