import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApiConfig } from './apiConfig.js';

test('uses frontend-only mode', () => {
  assert.deepEqual(resolveApiConfig({ dev: true }), {
    apiBaseUrl: '',
    demoMode: true,
  });
});

test('ignores legacy API configuration', () => {
  assert.deepEqual(resolveApiConfig({
    apiBaseUrl: 'https://api.example.test/',
    demoMode: 'true',
    dev: false,
  }), {
    apiBaseUrl: '',
    demoMode: true,
  });
});
