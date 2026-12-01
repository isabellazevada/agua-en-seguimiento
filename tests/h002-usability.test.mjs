import test from 'node:test';
import assert from 'node:assert/strict';
import { caseDateIssues, emptyCase, validateCase } from '../lib/rules.mjs';
import { secondVisitFieldIssues, secondVisitIssues, suggestSecondVisitAction } from '../lib/second-visit.mjs';

test('date errors use Spanish field labels and preserve date bounds', () => {
  const form = {...emptyCase, repair_date:'2099-12-02', check_date:'2026-11-31',
    household_result:'continued', household_date:'2099-12-01', follow_up:'2099-12-03'};
  assert.deepEqual(caseDateIssues(form), {
    repair_date:['La fecha de reparación no puede ser posterior al día de hoy.'],
    check_date:['Ingresa una fecha de verificación válida.'],
    household_date:['La fecha del aviso de que la fuga sigue no puede ser posterior al día de hoy.'],
  });
  assert.match(validateCase(form).errors.join(' '), /fecha de reparación no puede ser posterior/);
});

test('stale evidence messages are tied to the corresponding date fields', () => {
  const form = {id:'demo-2', secondVisitNeeded:true, visitStatus:'confirmed',
    visitTechnician:'Técnico ficticio', visitDate:'2026-11-29', repair_date:'2026-11-25',
    check_date:'2026-11-26', household_result:'confirmed', household_date:'2026-11-28'};
  const issues = secondVisitFieldIssues(form);
  assert.match(issues.repair_date[0], /fecha de reparación.*segunda visita confirmada/);
  assert.match(issues.check_date[0], /fecha de verificación.*segunda visita confirmada/);
  assert.match(issues.household_date[0], /fecha de confirmación del hogar.*segunda visita confirmada/);
  assert.equal(secondVisitFieldIssues({...form,household_result:'continued'}).household_date, undefined);
});

test('a future second visit can be scheduled but keeps closure unavailable', () => {
  const form = {id:'demo-2', secondVisitNeeded:true, visitStatus:'confirmed',
    visitTechnician:'Técnico ficticio', visitDate:'2099-12-01'};
  const issues = secondVisitIssues(form,'2026-12-01');
  assert.deepEqual(issues.save, []);
  assert.match(issues.close[0], /fecha futura.*permanecer abierto/);
});

test('visit transitions update only empty or generated next actions', () => {
  const request = suggestSecondVisitAction('', '');
  assert.equal(request, 'Solicitar segunda visita al técnico');
  const waiting = suggestSecondVisitAction(request,'requested');
  assert.equal(waiting, 'Dar seguimiento a la confirmación del técnico');
  assert.equal(suggestSecondVisitAction(waiting,'confirmed'),
    'Dar seguimiento a la visita programada y registrar la nueva reparación');
  const custom = 'Avisar a la familia a las 15:00';
  for (const status of ['', 'requested', 'confirmed']) {
    assert.equal(suggestSecondVisitAction(custom,status), custom);
  }
});
