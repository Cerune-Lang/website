// Each pair contains the Japanese and English text for the same entry.
type Text = [ja: string, en: string];

export interface Entry {
  id: string;
  name: Text;
  role: Text;
  // For a representation, describe where it comes from and what it holds.
  data?: true;
  input: Text;
  output: Text;
  cerune: Text;
  source: `${'src' | 'tests'}/${string}.rs#L${number}-L${number}`;
  guide: string;
  related: string[];
}
