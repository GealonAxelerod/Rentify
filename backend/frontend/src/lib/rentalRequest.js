function toDateOnly(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Choose a valid rental date range.');
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildRentalRequest(paymentMethod, items, startDate, endDate) {
  return {
    paymentMethod,
    items: items.map(item => ({
      itemId: item.id,
      startDate: toDateOnly(startDate),
      endDate: toDateOnly(endDate),
    })),
  };
}
