export function renderInlineBold(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#14532D]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line === '---' || line === '***') {
          return <hr key={idx} className="border-[#14532D]/12 my-2" />;
        }
        if (/^#{1,4}\s+/.test(line)) {
          const cleanHeading = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '');
          return (
            <h4 key={idx} className="font-display font-bold text-[#14532D] text-sm sm:text-base pt-1.5">
              {cleanHeading}
            </h4>
          );
        }
        if (/^[*-]\s+/.test(line)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[#65A30D] font-bold leading-5" aria-hidden="true">
                •
              </span>
              <span className="flex-1">{renderInlineBold(line.replace(/^[*-]\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}
