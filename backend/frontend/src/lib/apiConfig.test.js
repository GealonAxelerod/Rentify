import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApiConfig } from './apiConfig.js';

test('uses the live API by default, including in development', () => {
  assert.deepEqual(resolveApiConfig({ dev: true }), {
    apiBaseUrl: 'http://localhost:5080',
    demoMode: false,
  });
});

test('enables demo mode only when explicitly requested', () => {
  assert.deepEqual(resolveApiConfig({
    apiBaseUrl: 'https://api.example.test/',
    demoMode: 'true',
    dev: false,
  }), {
    apiBaseUrl: 'https://api.example.test',
    demoMode: true,
  });
});
