const evidenceDates = [
  ['repair_date', 'La reparación'],
  ['check_date', 'La prueba de funcionamiento'],
  ['household_date', 'La confirmación del hogar'],
];

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

export function secondVisitIssues(form) {
  if (form.id !== 'demo-2' || !form.secondVisitNeeded) return { save: [], close: [] };
  if (form.visitStatus !== 'confirmed') return { save: [], close: ['Segunda visita confirmada'] };

  const save = [];
  if (!form.visitTechnician?.trim() || !validDate(form.visitDate)) {
    save.push('Registra el técnico que aceptó y la fecha acordada.');
  }

  // While the leak is still reported, household_date describes that report.
  const staleEvidence = evidenceDates
    .filter(([key]) => key !== 'household_date' || form.household_result === 'confirmed')
    .filter(([key]) => validDate(form.visitDate) && validDate(form[key]) && form[key] < form.visitDate)
    .map(([, label]) => label + ' debe tener fecha igual o posterior a la segunda visita.');
  return { save: [...save, ...staleEvidence], close: [...save, ...staleEvidence] };
}
