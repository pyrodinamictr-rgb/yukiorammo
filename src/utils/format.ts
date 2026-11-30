export function safeDescription(text: string, maxLen = 3900): string {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 35) + '\n\n*(...içerik sığmadığı için kısaltıldı)*';
}
