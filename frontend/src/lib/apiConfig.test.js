import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveApiConfig } from './apiConfig.js';

test('defaults to real backend proxy (empty base URL, demo mode off)', () => {
  assert.deepEqual(resolveApiConfig({}), {
    apiBaseUrl: '',
    demoMode: false,
  });
});

test('enables demo mode via VITE_DEMO_MODE=true', () => {
  assert.deepEqual(resolveApiConfig({ VITE_DEMO_MODE: 'true' }), {
    apiBaseUrl: '',
    demoMode: true,
  });
  assert.deepEqual(resolveApiConfig({ VITE_DEMO_MODE: '1' }), {
    apiBaseUrl: '',
    demoMode: true,
  });
});

test('explicit VITE_API_BASE_URL overrides demo mode', () => {
  assert.deepEqual(resolveApiConfig({
    VITE_API_BASE_URL: 'https://api.example.test',
    VITE_DEMO_MODE: 'true',
  }), {
    apiBaseUrl: 'https://api.example.test',
    demoMode: false,
  });
});
