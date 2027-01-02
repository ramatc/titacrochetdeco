import type { Photo } from "@/types/catalog";

export type PatternLevel = "Principiante" | "Intermedio" | "Avanzado";

/** A crochet pattern sold as a PDF. */
export type Pattern = {
  slug: string;
  /** Short name, also the title shown in Mercado Pago and in the email. */
  name: string;
  /** Descriptive H1 and <title>, e.g. "Patrón de conejo amigurumi en PDF". */
  headline: string;
  description: string;
  /** Final price in ARS: this is the amount charged. */
  price: number;
  level: PatternLevel;
  /** What the buyer needs, e.g. "Hilo de algodón, aguja de 2,5 mm". */
  materials?: string;
  /** Size of the finished piece, e.g. "20 cm de alto aprox." */
  finishedSize?: string;
  pages?: number;
  images: Photo[];
  /** Path of the PDF in the private Blob store, never under /public. */
  pdf: string;
  /** Test entry: disappears from the site once `patternsPublished` is on. */
  draft?: boolean;
};
