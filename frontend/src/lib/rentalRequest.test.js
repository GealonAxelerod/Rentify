import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRentalRequest } from './rentalRequest.js';

test('builds the API rental payload from listing IDs and calendar dates only', () => {
  const startDate = new Date(2026, 11, 2);
  const endDate = new Date(2026, 11, 5);

  assert.deepEqual(buildRentalRequest('gcash', [
    { id: 21, title: 'Camera', price: 100 },
    { id: 22, title: 'Lens', price: 40 },
  ], startDate, endDate), {
    paymentMethod: 'gcash',
    items: [
      { itemId: 21, startDate: '2026-12-02', endDate: '2026-12-05' },
      { itemId: 22, startDate: '2026-12-02', endDate: '2026-12-05' },
    ],
  });
});
