export type Card = {
  nl: string;
  pt: string[];
  note?: string;
  category?: string;
};

export type ModeId = "slang" | "words" | "lists" | "phrases";

export type ModeMeta = {
  id: ModeId;
  title: string;
  subtitle: string;
  accent: string;
};
