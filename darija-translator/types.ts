
export type Language = 'English' | 'Darija' | 'French';

export interface TranslationMode {
  id: string;
  label: string;
  source: Language;
  target: Language;
}
