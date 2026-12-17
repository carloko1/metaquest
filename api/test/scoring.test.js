import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scorePpeSequence } from '../src/lib/scoring.js';
import { validateRut } from '../src/lib/rut.js';

const expected = ['casco', 'lentes', 'protector_auditivo', 'guantes'];

test('secuencia perfecta = 100', () => {
  assert.equal(scorePpeSequence({ expected, actual: expected }).score, 100);
});

test('item faltante descuenta 20', () => {
  const r = scorePpeSequence({ expected, actual: ['casco', 'lentes', 'guantes'] });
  assert.deepEqual(r.missing, ['protector_auditivo']);
  assert.equal(r.score, 80);
});

test('orden incorrecto e item prohibido', () => {
  const r = scorePpeSequence({ expected, actual: ['lentes', 'casco', 'protector_auditivo', 'guantes', 'guantes_latex'], forbidden: ['guantes_latex'] });
  assert.equal(r.orderErrors, 1);
  assert.deepEqual(r.wrongItems, ['guantes_latex']);
  assert.equal(r.score, 80);
});

test('validacion RUT modulo 11', () => {
  assert.equal(validateRut('11.111.111-1'), true);
  assert.equal(validateRut('11.111.111-2'), false);
  assert.equal(validateRut('12.345.678-5'), true);
});
