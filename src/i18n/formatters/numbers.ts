const ukrainianIntegerFormat = new Intl.NumberFormat('uk', { maximumFractionDigits: 0 })

/** «600 000» — Ukrainian digit grouping (a narrow no-break space). */
export function formatInteger(count: number): string {
  return ukrainianIntegerFormat.format(count)
}
