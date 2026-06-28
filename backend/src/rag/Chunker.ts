export class Chunker {
  constructor(private size = 1000, private overlap = 200) {}

  split(text: string) {
    const normalized = text.replace(/\s+/g, ' ').trim();
    const chunks: string[] = [];
    let start = 0;
    while (start < normalized.length) {
      chunks.push(normalized.slice(start, start + this.size));
      start += this.size - this.overlap;
    }
    return chunks.filter(Boolean);
  }
}
