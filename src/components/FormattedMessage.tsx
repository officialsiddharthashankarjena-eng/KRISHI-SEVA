import { ReactNode } from 'react';

export function renderInlineFormatting(line: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#14532D]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={i} className="px-1.5 py-0.5 rounded bg-[#14532D]/8 font-mono text-xs text-[#14532D]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function isTableRow(line: string): boolean {
  return line.startsWith('|') && line.endsWith('|') && line.includes('|');
}

function isTableSeparator(line: string): boolean {
  return /^\|[\s:|-]+\|$/.test(line);
}

export function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: ReactNode[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx].trim();

    if (!line) {
      blocks.push(<div key={`sp-${idx}`} className="h-1" />);
      continue;
    }

    if (line === '---' || line === '***') {
      blocks.push(<hr key={`hr-${idx}`} className="border-[#14532D]/12 my-2" />);
      continue;
    }

    // Markdown table block
    if (isTableRow(line)) {
      const tableRows: string[][] = [];
      let ptr = idx;
      while (ptr < lines.length && isTableRow(lines[ptr].trim())) {
        const rowLine = lines[ptr].trim();
        if (!isTableSeparator(rowLine)) {
          tableRows.push(
            rowLine
              .slice(1, -1)
              .split('|')
              .map((cell) => cell.trim())
          );
        }
        ptr++;
      }
      idx = ptr - 1;

      if (tableRows.length > 0) {
        const [header, ...body] = tableRows;
        blocks.push(
          <div key={`tbl-${idx}`} className="overflow-x-auto my-2 rounded-xl border border-[#14532D]/15 bg-white">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#E7EFE3] text-[#14532D] font-semibold">
                <tr>
                  {header.map((cell, cIdx) => (
                    <th key={cIdx} className="px-3 py-2 border-b border-[#14532D]/12">
                      {renderInlineFormatting(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-[#14532D]/8 last:border-b-0">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-[#1F2937]/90">
                        {renderInlineFormatting(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
    }

    if (/^#{1,4}\s+/.test(line)) {
      const cleanHeading = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '');
      blocks.push(
        <h4 key={`h-${idx}`} className="font-display font-bold text-[#14532D] text-sm sm:text-base pt-1.5">
          {cleanHeading}
        </h4>
      );
      continue;
    }

    const numMatch = /^(\d+)[.)]\s+(.+)$/.exec(line);
    if (numMatch) {
      blocks.push(
        <div key={`ol-${idx}`} className="flex items-start gap-2 pl-1">
          <span className="text-[#14532D] font-mono font-semibold text-xs pt-0.5 min-w-[1.25rem]">
            {numMatch[1]}.
          </span>
          <span className="flex-1">{renderInlineFormatting(numMatch[2])}</span>
        </div>
      );
      continue;
    }

    if (/^[*-]\s+/.test(line)) {
      blocks.push(
        <div key={`ul-${idx}`} className="flex items-start gap-2 pl-1">
          <span className="text-[#65A30D] font-bold leading-5" aria-hidden="true">
            •
          </span>
          <span className="flex-1">{renderInlineFormatting(line.replace(/^[*-]\s+/, ''))}</span>
        </div>
      );
      continue;
    }

    blocks.push(<p key={`p-${idx}`}>{renderInlineFormatting(line)}</p>);
  }

  return <div className="space-y-1.5 leading-relaxed">{blocks}</div>;
}
