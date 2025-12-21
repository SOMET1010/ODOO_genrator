export function cleanText(text: string): string {
  const noisePatterns = [
    /authorization:\s*bearer\s*\{[^}]+\}/gi,
    /content-type:\s*application\/json/gi,
    /http[s]?:\/\/[^\s]+api[^\s]*/gi,
    /\{[^}]*token[^}]*\}/gi,
    /curl\s+-[^\n]+/gi,
    /[✅🔄🔴⚡🎯📊💡🚀⭐]/g,
    /Phase\s+\d+/gi,
    /Priorité\s*[:：]\s*(Critique|Haute|Moyenne|Basse)/gi,
  ];

  let cleaned = text;
  noisePatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  cleaned = cleaned.replace(/\s+/g, ' ').replace(/\n\s*\n\s*\n/g, '\n\n');

  return cleaned;
}
