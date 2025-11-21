const WORDS_PER_CHUNK = 700;
const WORD_OVERLAP = 100;

export function splitIntoChunks(text: string) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return [];
  }

  const chunks: string[] = [];
  let index = 0;

  while (index < words.length) {
    const chunkWords = words.slice(index, index + WORDS_PER_CHUNK);
    chunks.push(chunkWords.join(" ").trim());
    if (index + WORDS_PER_CHUNK >= words.length) {
      break;
    }
    index += WORDS_PER_CHUNK - WORD_OVERLAP;
  }

  return chunks;
}

