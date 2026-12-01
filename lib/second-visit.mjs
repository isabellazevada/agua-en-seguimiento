import { caseDateLabel, validCaseDate } from './rules.mjs';

export const secondVisitActions = {
  '': 'Solicitar segunda visita al técnico',
  requested: 'Dar seguimiento a la confirmación del técnico',
  confirmed: 'Dar seguimiento a la visita programada y registrar la nueva reparación',
};

const generatedActions = new Set([
  ...Object.values(secondVisitActions),
  'Solicitar segunda visita',
  'Confirmar resultado con el hogar',
]);

export function suggestSecondVisitAction(previous, status) {
  const action = previous.trim();
  return !action || generatedActions.has(action) ? secondVisitActions[status] : previous;
}

export function secondVisitFieldIssues(form) {
  if (form.id !== 'demo-2' || !form.secondVisitNeeded || form.visitStatus !== 'confirmed') return {};
  const issues = {};
  if (!form.visitTechnician?.trim()) issues.visitTechnician = ['Registra el técnico que aceptó realizar la segunda visita.'];
  if (!validCaseDate(form.visitDate)) issues.visitDate = ['Ingresa una fecha acordada válida para la segunda visita.'];
  for (const key of ['repair_date', 'check_date', 'household_date']) {
    // The continuing-leak report precedes the visit and is not closure evidence.
    if (key === 'household_date' && form.household_result !== 'confirmed') continue;
    if (validCaseDate(form.visitDate) && validCaseDate(form[key]) && form[key] < form.visitDate) {
      issues[key] = ['La ' + caseDateLabel(key, form) + ' no puede ser anterior a la segunda visita confirmada.'];
    }
  }
  return issues;
}

export function secondVisitIssues(form, today = new Date().toISOString().slice(0, 10)) {
  if (form.id !== 'demo-2' || !form.secondVisitNeeded) return { save: [], close: [] };
  if (form.visitStatus !== 'confirmed') return { save: [], close: ['Segunda visita confirmada'] };

  const save = Object.values(secondVisitFieldIssues(form)).flat();
  const futureVisit = validCaseDate(form.visitDate) && form.visitDate > today;
  const close = futureVisit
    ? [...save, 'La segunda visita está programada para una fecha futura. El caso debe permanecer abierto hasta que se realice.']
    : save;
  return { save, close };
}
