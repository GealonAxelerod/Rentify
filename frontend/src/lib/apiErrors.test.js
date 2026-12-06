import assert from 'node:assert/strict';
import test from 'node:test';
import { getApiErrorMessage } from './apiErrors.js';

test('extracts validation errors returned by ASP.NET Core', async () => {
  const response = new Response(JSON.stringify({
    title: 'One or more validation errors occurred.',
    errors: {
      items: ['Add at least one item to the reservation.'],
    },
  }), {
    status: 400,
    headers: { 'Content-Type': 'application/problem+json' },
  });

  assert.equal(
    await getApiErrorMessage(response, 'Reservation failed.'),
    'Add at least one item to the reservation.',
  );
});
