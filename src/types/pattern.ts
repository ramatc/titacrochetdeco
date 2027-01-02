import type { Photo } from "@/types/catalog";

export type PatternLevel = "Principiante" | "Intermedio" | "Avanzado";

type PatternBase = {
  slug: string;
  /** Short name. For sold patterns, also the title shown in Mercado Pago and in the email. */
  name: string;
  level: PatternLevel;
  /** What the buyer needs, e.g. "Hilo de algodón, aguja de 2,5 mm". */
  materials?: string;
  /** Size of the finished piece, e.g. "20 cm de alto aprox." */
  finishedSize?: string;
  pages?: number;
  /** Test entry: disappears once its switch is on (`patternsPublished` if free, `patternSalesOpen` if sold). */
  draft?: boolean;
};

/** A crochet pattern sold as a PDF. */
export type Pattern = PatternBase & {
  /** Descriptive H1 and <title>, e.g. "Patrón de conejo amigurumi en PDF". */
  headline: string;
  description: string;
  /** Final price in ARS: this is the amount charged. */
  price: number;
  images: Photo[];
  /** Path of the PDF in the private Blob store, never under /public. */
  pdf: string;
};

/** A pattern anyone can download. */
export type FreePattern = PatternBase & {
  image: Photo;
  /** Public path of the PDF, e.g. "/patrones-gratis/corazon.pdf". */
  file: string;
};
