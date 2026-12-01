import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyCase, missingEvidence, computedStatus, validateCase } from '../lib/rules.mjs';
import { secondVisitIssues } from '../lib/second-visit.mjs';

const ready = {
  ...emptyCase, id: 'demo-2', code: 'H-002', description: 'Fuga', responsible: 'Coordinadora',
  secondVisitNeeded: true, visitStatus: 'confirmed', visitTechnician: 'Técnico',
  visitDate: '2026-11-29', repair_note: 'Conexión sustituida', repair_date: '2026-11-29',
  check_person: 'Técnico', check_date: '2026-11-29', check_method: 'Inspección con agua',
  check_result: 'passed', supply_suitable: true, household_result: 'confirmed',
  household_date: '2026-11-30', household_channel: 'WhatsApp',
};

test('una visita solicitada conserva el caso sin cierre y permite guardar seguimiento', () => {
  assert.deepEqual(secondVisitIssues({...ready, visitStatus:'requested'}), {
    save: [], close: ['Segunda visita confirmada'],
  });
});

test('la confirmación requiere técnico y fecha de visita válida', () => {
  for (const fields of [{visitTechnician:' '}, {visitDate:''}, {visitDate:'2026-11-31'}]) {
    const issues = secondVisitIssues({...ready, ...fields});
    assert.equal(issues.save.length, 1);
    assert.deepEqual(issues.close, issues.save);
  }
});

test('cada campo de evidencia anterior a la visita bloquea el guardado y el cierre', () => {
  for (const key of ['repair_date', 'check_date', 'household_date']) {
    const issues = secondVisitIssues({...ready, [key]:'2026-11-25'});
    assert.equal(issues.save.length, 1);
    assert.deepEqual(issues.close, issues.save);
  }
});

test('el aviso de fuga persistente puede preceder la visita confirmada', () => {
  const reopened = {...ready, repair_date:'', check_date:'', household_result:'continued', household_date:'2026-11-26'};
  assert.deepEqual(secondVisitIssues(reopened), {save:[], close:[]});
  assert.equal(computedStatus(reopened, true), 'reopened');
});

test('la visita confirmada y la evidencia nueva permiten el cierre válido', () => {
  assert.deepEqual(secondVisitIssues(ready), {save:[], close:[]});
  assert.deepEqual(missingEvidence(ready), []);
  const status = computedStatus(ready, true);
  assert.equal(status, 'verified');
  assert.deepEqual(validateCase({...ready, status}).errors, []);
});

test('la regla se limita al ciclo de segunda visita ficticio de H-002', () => {
  for (const fields of [{id:'demo-3'}, {secondVisitNeeded:false}]) {
    assert.deepEqual(secondVisitIssues({...ready, ...fields, visitStatus:'requested'}), {save:[], close:[]});
  }
});
