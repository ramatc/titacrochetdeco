import type { Product } from "@/types/catalog";

const ars = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

/** Plain ARS amount, e.g. "$ 12.500". */
export function formatAmount(amount: number): string {
  return ars.format(amount);
}

export function formatPrice(product: Pick<Product, "price" | "priceFrom">): string {
  if (product.price === null) return "Consultar precio";
  const amount = formatAmount(product.price);
  return product.priceFrom ? `Desde ${amount}` : amount;
}
