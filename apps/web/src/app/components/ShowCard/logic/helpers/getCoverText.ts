export function getCoverText(title: string) {
  const words = title.trim().split(/\s+/u);

  return (
    words[0].match(/^\d+/u)?.[0] ??
    words
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join('')
      .toLocaleUpperCase()
  );
}
