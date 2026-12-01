export const labels = {reported:'Reportado',repair_pending:'Reparación pendiente',verification_pending:'Verificación pendiente',verified:'Verificado',referred:'Referido · sin resolver',reopened:'Reabierto'};
export const emptyCase = {code:'',description:'',responsible:'',acceptance:'pending',acceptance_date:'',acceptance_source:'',next_action:'',follow_up:'',repair_note:'',repair_date:'',check_person:'',check_date:'',check_method:'',check_result:'pending',supply_suitable:false,household_result:'pending',household_date:'',household_channel:'',reopen_reason:'',status:'reported'};
export function changeCaseField(c,key,value){
 if(key==='responsible'&&value!==c.responsible)return {...c,responsible:value,acceptance:'pending',acceptance_date:'',acceptance_source:''};
 return {...c,[key]:value};
}
export function missingEvidence(c){return [!c.repair_note?.trim()&&'Descripción de la reparación',!c.repair_date&&'Fecha de reparación',!c.check_person?.trim()&&'Persona que verificó',!c.check_date&&'Fecha de verificación',!c.check_method?.trim()&&'Método de verificación',c.check_result!=='passed'&&'Prueba de funcionamiento satisfactoria',c.supply_suitable!==true&&'Suministro adecuado durante la prueba',c.household_result!=='confirmed'&&'Confirmación del hogar',!c.household_date&&'Fecha de confirmación del hogar',!c.household_channel?.trim()&&'Canal de confirmación'].filter(Boolean);}
export function computedStatus(c,close=false){if(c.household_result==='continued')return 'reopened';if(c.status==='referred')return 'referred';if(close&&missingEvidence(c).length===0)return 'verified';if(c.repair_date||c.repair_note?.trim())return 'verification_pending';return c.status==='repair_pending'?'repair_pending':'reported';}
const limits={acceptance_source:100,code:30,description:500,responsible:100,next_action:250,repair_note:1000,check_person:100,check_method:1000,household_channel:100,reopen_reason:1000};
const dateFields = {
 follow_up:'fecha de seguimiento',
 repair_date:'fecha de reparación',
 check_date:'fecha de verificación',
 household_date:'fecha de confirmación del hogar',
 acceptance_date:'fecha de respuesta del responsable',
};

export function validCaseDate(value) {
 return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
}

export function caseDateLabel(key, form) {
 if(key==='household_date' && form.household_result==='continued')return 'fecha del aviso de que la fuga sigue';
 if(key==='household_date' && form.household_result==='unreachable')return 'fecha del intento de contacto';
 return dateFields[key];
}

export function caseDateIssues(form, today=new Date().toISOString().slice(0,10)) {
 const issues={};
 for(const key of Object.keys(dateFields)){
  const date=form[key]??'';
  if(date==='')continue;
  const label=caseDateLabel(key,form);
  if(!validCaseDate(date))issues[key]=['Ingresa una '+label+' válida.'];
  else if(key!=='follow_up'&&date>today)issues[key]=['La '+label+' no puede ser posterior al día de hoy.'];
  else if(['check_date','household_date'].includes(key)&&validCaseDate(form.repair_date)&&date<form.repair_date){
   issues[key]=['La '+label+' no puede ser anterior a la reparación.'];
  }
 }
 return issues;
}

export function validateCase(input){
 const c={...emptyCase};const errors=[];
 if(!input||typeof input!=='object'||Array.isArray(input))return {errors:['Datos de caso inválidos'],value:c};
 for(const [k,max] of Object.entries(limits)){if(input[k]!==undefined&&typeof input[k]!=='string'){errors.push('Texto inválido: '+k);continue;}c[k]=(input[k]??'').trim();if(c[k].length>max)errors.push(k+': máximo '+max+' caracteres');}
 for(const k of Object.keys(dateFields)){const v=input[k]??'';if(typeof v==='string')c[k]=v;}
 errors.push(...Object.values(caseDateIssues(input)).flat());
 for(const k of ['code','description','responsible'])if(!c[k])errors.push('Campo obligatorio: '+({code:'código',description:'problema',responsible:'responsable'}[k]));
 for(const [k,allowed] of Object.entries({acceptance:['pending','accepted','declined'],status:Object.keys(labels),check_result:['pending','passed','failed','inconclusive'],household_result:['pending','confirmed','continued','unreachable']})){c[k]=input[k]??emptyCase[k];if(!allowed.includes(c[k]))errors.push('Opción inválida: '+k);}
 c.supply_suitable=input.supply_suitable===true;
 if(input.supply_suitable!==undefined&&typeof input.supply_suitable!=='boolean')errors.push('Condiciones de suministro inválidas');
 if(c.acceptance!=='pending'&&(!c.acceptance_date||!c.acceptance_source))errors.push('Indica fecha y canal de la respuesta del responsable');
 if(c.status==='verified'&&c.household_result==='continued')errors.push('La pérdida continúa: el caso debe quedar reabierto');
 if(c.household_result==='continued'&&c.status!=='reopened')errors.push('La pérdida continúa: guarda como reabierto');
 if(c.household_result==='continued'&&!c.reopen_reason)errors.push('Explica por qué continúa la pérdida');
 if(c.status!=='verified'&&(!c.next_action||!c.follow_up))errors.push('Indica siguiente acción y fecha de seguimiento');
 if(c.status==='verified'&&missingEvidence(c).length)errors.push('No se puede cerrar: '+missingEvidence(c).join(', '));
 return {errors,value:c};
}
