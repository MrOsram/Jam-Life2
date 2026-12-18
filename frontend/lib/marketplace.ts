/* Pure marketplace helpers shared by state and tests. */

export type PricedOption = { price: number };

/** Unit price including selected option surcharges. */
export function optionUnitPrice(base: number, options?: PricedOption[]): number {
  return base + (options || []).reduce((sum, option) => sum + (Number(option.price) || 0), 0);
}
