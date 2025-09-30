export function getActiveRentWhereClause(stayStart: Date = new Date(), stayEnd: Date = new Date()) {
  return {
    validFrom: { lte: stayEnd },
    OR: [{ validUntil: null }, { validUntil: { gte: stayStart } }],
  }
}