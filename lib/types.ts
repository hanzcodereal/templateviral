export type Template = {
  id: string;
  title: string;
  app: string;
  ratio: string;
  duration: number | null;
  slots: number | null;
  cover: string;
  preview: string | null;
  page: string;
};

export type Detail = Template & {
  author: string;
  songs: string[];
  related: Template[];
  sizes: string[];
  texts: string[];
};

export type Catalog = { next: number | null; items: Template[] };

export type Preset = { id: string; title: string; app: string; link: string; found: string };
