'use client';
import { useEffect,useState,useRef } from 'react';
import { getBrowserClient } from '../../lib/supabase';
import {emptyCase,labels,missingEvidence,computedStatus,validateCase,changeCaseField,caseDateIssues} from '../../lib/rules.mjs';
import { secondVisitFieldIssues, secondVisitIssues, suggestSecondVisitAction } from '../../lib/second-visit.mjs';
const sample=()=>[
 {...emptyCase,id:'demo-1',code:'H-001',description:'Pérdida visible en una llave del patio.',responsible:'Equipo técnico de ejemplo',next_action:'Programar revisión de la llave',follow_up:'2026-11-04',status:'repair_pending'},
 {...emptyCase,id:'demo-2',...secondVisitFields,code:'H-002',description:'Fuga reportada en la conexión del lavadero.',responsible:'Coordinadora de ejemplo',next_action:'Confirmar resultado con el hogar',follow_up:'2026-11-03',repair_note:'Se reemplazó una conexión. Ejemplo ficticio.',repair_date:'2026-10-29',check_person:'Verificador de ejemplo',check_date:'2026-10-30',check_method:'Inspección visual con suministro activo.',check_result:'passed',supply_suitable:true,status:'verification_pending'},
 {...emptyCase,id:'demo-3',code:'H-003',description:'El hogar reporta que continúa la pérdida.',responsible:'Coordinadora de ejemplo',next_action:'Solicitar segunda revisión técnica',follow_up:'2026-11-02',household_result:'continued',reopen_reason:'La pérdida continúa después de la visita.',status:'reopened'}];
const secondVisitLabels = {
  requested: 'Visita solicitada · pendiente de confirmación',
  confirmed: 'Visita confirmada',
};
const secondVisitFields = {visitStatus:'',visitTechnician:'',visitDate:''};
function normalize(c){return {...emptyCase,...Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v??'']))};}
export default function Product(){
 const [mode,setMode]=useState('choose'),[session,setSession]=useState(null),[cases,setCases]=useState([]),[form,setForm]=useState(null),[filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false);
 const db=getBrowserClient();
 const detailHeading=useRef(null);
 const [detailOpenCount,setDetailOpenCount]=useState(0);
 useEffect(()=>{
  if(detailOpenCount)detailHeading.current?.focus();
 },[detailOpenCount]);
 const saving=useRef(false),demoHistory=useRef({}),historyRequest=useRef(0);
 const [history,setHistory]=useState([]),[historyError,setHistoryError]=useState(''),[demoEvents,setDemoEvents]=useState([]);
 const acceptanceLabels={pending:'Pendiente de aceptación',accepted:'Aceptó la tarea',declined:'No aceptó la tarea'};
 async function logEvent(case_id,event_type,reason=''){if(mode==='demo'){setDemoEvents(es=>[{case_id,event_type,reason,created_at:new Date().toISOString()},...es]);return;}await api('PUT',{case_id,event_type,reason});}
 async function showHistory(id){const request=++historyRequest.current;setHistory([]);setHistoryError('');if(!id)return;if(mode==='demo'){setHistory(demoHistory.current[id]||[]);setHistoryError('El historial de esta demo es temporal y se borra al salir o recargar.');return;}try{const result=await api('GET',null,'?history='+encodeURIComponent(id));if(request===historyRequest.current)setHistory(result.history);}catch(e){if(request===historyRequest.current)setHistoryError(e.message);}}
 useEffect(()=>{if(!db)return;let active=true;db.auth.getSession().then(({data,error})=>{if(!active)return;if(error)setError('No se pudo recuperar la sesión.');if(data.session){setSession(data.session);setMode('cloud');}});const {data}=db.auth.onAuthStateChange((_,s)=>{setSession(s);if(s)setMode('cloud');});return()=>{active=false;data.subscription.unsubscribe();};},[]);
 async function api(method,payload,suffix=''){const {data,error}=await db.auth.getSession();if(error||!data.session)throw new Error('Tu sesión terminó. Vuelve a iniciar sesión.');const r=await fetch('/api/cases'+suffix,{method,headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},...(payload?{body:JSON.stringify(payload)}:{})});const json=await r.json();if(!r.ok)throw new Error(json.error||'No se pudo completar la acción.');return json;}
 async function load(){setBusy(true);setError('');try{setCases((await api('GET')).cases);}catch(e){setError(e.message);}finally{setBusy(false);}}
 useEffect(()=>{if(mode==='cloud'&&session)load();},[mode,session?.user?.id]);
 useEffect(()=>{const handler=e=>{if(dirty){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',handler);return()=>window.removeEventListener('beforeunload',handler);},[dirty]);
 function open(c){if(dirty&&!window.confirm('Tienes cambios sin guardar. ¿Descartarlos?'))return;setForm(normalize(c));setDetailOpenCount(count=>count+1);setDirty(false);setError('');setMessage('');showHistory(c.id);if(c.id)logEvent(c.id,'case_opened').catch(()=>setHistoryError('No se pudo registrar la apertura del caso.'));}
 function change(k,v){
  setForm(f=>{
   const updated=changeCaseField(f,k,v);
   if(f.id==='demo-2'&&f.secondVisitNeeded&&k==='visitStatus'){
    return {...updated,next_action:suggestSecondVisitAction(f.next_action,v)};
   }
   if(f.id==='demo-2'&&f.secondVisitNeeded&&k==='household_result'&&f.household_result!==v&&v==='confirmed'){
    return {...updated,household_date:'',household_channel:''};
   }
   if(f.id!=='demo-2'||k!=='household_result'||v!=='continued'||f.household_result===v)return updated;
   return {
    ...updated,...secondVisitFields,secondVisitNeeded:true,
    repair_note:'',repair_date:'',check_person:'',check_date:'',check_method:'',
    check_result:'pending',supply_suitable:false,household_date:'',household_channel:'',
    next_action:suggestSecondVisitAction(f.next_action,''),
   };
  });
  setDirty(true);setMessage('');setError('');
 }
 async function save(close){
  if(saving.current)return;
  setError('');setMessage('');const candidate={...form,status:computedStatus(form,close)};const {errors,value}=validateCase(candidate);if(errors.length){setError(errors.join(' · '));return;}
  if(visitIssues.save.length){setError(visitIssues.save.join(' · '));return;}
  if(close&&missing.length){setError(missing.join(' · '));return;}
  saving.current=true;setBusy(true);try{let saved;if(mode==='demo'){saved={...value,...(form.id==='demo-2'?{
    secondVisitNeeded:form.secondVisitNeeded,
    visitStatus:form.visitStatus,
    visitTechnician:form.visitStatus==='confirmed'?form.visitTechnician.trim():'',
    visitDate:form.visitStatus==='confirmed'?form.visitDate:'',
   }:{}),id:form.id||'demo-'+crypto.randomUUID(),version:(form.version||1)+1};demoHistory.current[saved.id]=[{version:saved.version,snapshot:{...saved},recorded_at:new Date().toISOString()},...(demoHistory.current[saved.id]||[])];setHistory(demoHistory.current[saved.id]);const events=[close?'repair_verified':'verification_saved_pending'];if(!form.id||['acceptance','acceptance_date','acceptance_source'].some(k=>form[k]!==cases.find(c=>c.id===form.id)?.[k]))events.push('acceptance_recorded');if(!form.id||['next_action','follow_up'].some(k=>form[k]!==cases.find(c=>c.id===form.id)?.[k]))events.push('next_action_updated');if(form.repair_note&&['repair_note','repair_date'].some(k=>form[k]!==cases.find(c=>c.id===form.id)?.[k]))events.push('technician_report_recorded');if(['household_result','household_date','household_channel','reopen_reason'].some(k=>form[k]!==cases.find(c=>c.id===form.id)?.[k]))events.push('family_response_recorded');setDemoEvents(es=>[...events.map(event_type=>({case_id:saved.id,event_type,created_at:new Date().toISOString()})),...es]);setCases(cs=>cs.some(c=>c.id===saved.id)?cs.map(c=>c.id===saved.id?saved:c):[saved,...cs]);}else{saved=(await api('POST',{...value,...(form.id?{id:form.id,version:form.version}:{})})).case;setCases(cs=>cs.some(c=>c.id===saved.id)?cs.map(c=>c.id===saved.id?saved:c):[saved,...cs]);}
   if(mode==='cloud')showHistory(saved.id);setForm(normalize(saved));setDirty(false);setMessage(mode==='demo'?'Guardado en esta demo temporal. Se borra al recargar.':'Cambios guardados en Supabase.');
  }catch(e){setError(e.message);}finally{saving.current=false;setBusy(false);}
 }
 async function login(){setError('');if(!db){setError('Primero configura las dos variables públicas de Supabase en Vercel. La demo está disponible.');return;}setBusy(true);try{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/product'}});if(error)throw error;}catch{setError('No se pudo iniciar sesión con Google. Revisa la configuración del proveedor.');}finally{setBusy(false);}}
 async function logout(){if(dirty&&!window.confirm('¿Salir y descartar los cambios sin guardar?'))return;if(mode==='cloud'){const {error}=await db.auth.signOut();if(error){setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');return;}}setHistory([]);setHistoryError('');setDemoEvents([]);setMode('choose');setSession(null);setCases([]);setForm(null);setDirty(false);setMessage('');setError('');}
 function demo(){demoHistory.current=Object.fromEntries(sample().map(c=>[c.id,[{version:1,snapshot:{...c},recorded_at:new Date().toISOString()}]]));setHistory(demoHistory.current['demo-2']);setDemoEvents([]);setHistoryError('');setCases(sample());setMode('demo');setForm(normalize(sample()[1]));setDetailOpenCount(count=>count+1);setDirty(false);setError('');}
 const visible=cases.filter(c=>(filter==='all'||c.status===filter)&&(c.code+' '+c.responsible+' '+c.next_action).toLowerCase().includes(query.toLowerCase()));
 const visitIssues=form?secondVisitIssues(form):{save:[],close:[]};
 const dates=form?caseDateIssues(form):{};
 const visitFields=form?secondVisitFieldIssues(form):{};
 const householdRequired='Para cerrar el caso, necesitas registrar la confirmación del hogar.';
 const missing=form?[
  ...missingEvidence(form).map(item=>item==='Confirmación del hogar'?householdRequired:item),
  ...Object.values(dates).flat(),...visitIssues.close,
  ...(form.status==='referred'?['El caso referido debe volver a seguimiento antes de cerrar.']:[]),
 ]:[];
 const field=(key,label,type='text',required=false,help='')=>{
  const issues=[...(dates[key]??[]),...(visitFields[key]??[])];
  const id='case-'+key;
  const describedBy=[help&&id+'-help',issues.length&&id+'-error'].filter(Boolean).join(' ');
  return <div key={key}><label htmlFor={id}>{label}{required?' *':''}</label>
   <input id={id} value={form[key]} onChange={e=>change(key,e.target.value)} type={type}
    required={required} aria-invalid={issues.length>0} aria-describedby={describedBy||undefined}
    maxLength={({code:30,responsible:100,acceptance_source:100,next_action:250,check_person:100,household_channel:100})[key]||1000}/>
   {help&&<small className="micro" id={id+'-help'}>{help}</small>}
   {issues.length>0&&<div className="micro field-error" id={id+'-error'}>{issues.join(' ')}</div>}
  </div>;
 };
 return <main className="workspace"><div className="workspace-top"><div><div className="eyebrow">TU MESA DE SEGUIMIENTO</div><h1>Seguimiento de casos</h1><p>Una siguiente acción clara para cada hogar.</p></div><div className="workspace-actions">{mode!=='choose'&&<><span className="tag">{mode==='demo'?'Demo temporal':session?.user?.email||'Sesión activa'}</span><button className="button ghost small" onClick={logout}>Salir</button></>}</div></div>
 {mode==='choose'?<section className="entry panel"><div className="eyebrow">ELIGE CÓMO EXPLORAR</div><h2>Del pendiente al siguiente paso.</h2><p>Prueba el flujo con tres casos ficticios sin cuenta de Google. Solo necesitas iniciar sesión si quieres guardar casos en la nube.</p><div className="hero-actions"><button className="button" onClick={demo}>Probar demo ficticia →</button><button className="button ghost" disabled={busy} onClick={login}>Entrar con Google</button></div><p className="micro">La demo es temporal: los cambios se borran al recargar. No ingreses datos personales reales.</p>{!db&&<div className="note">Guardado en la nube pendiente de configuración de Supabase. Puedes explorar la demo.</div>}{error&&<div role="alert" className="alert">{error}</div>}</section>:<>
 <div className="demo-banner">{mode==='demo'?'DEMO · DATOS FICTICIOS · cambios solo en memoria, se borran al recargar.':'PILOTO ACADÉMICO · utiliza únicamente datos ficticios durante las pruebas.'}</div>
 <div className="stats">{[['Casos registrados',cases.length],['Verificación pendiente',cases.filter(c=>c.status==='verification_pending').length],['Verificados',cases.filter(c=>c.status==='verified').length]].map(([t,n])=><div key={t}><span>{t}</span><strong>{n.toString().padStart(2,'0')}</strong></div>)}</div>
 <div className="desk"><section className="case-list panel"><div className="list-top"><h2>Casos <span className="muted">/ {cases.length}</span></h2><button className="button small" disabled={busy} onClick={()=>open(emptyCase)}>+ Registrar caso</button></div><label className="search-label">Buscar por caso, responsable o acción<input placeholder="Buscar un caso…" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="filters">{[['all','Todos'],['verification_pending','Por verificar'],['reopened','Reabiertos'],['verified','Verificados']].map(([v,t])=><button className={filter===v?'active':''} key={v} onClick={()=>setFilter(v)}>{t}</button>)}</div><div className="table-scroll"><table><thead><tr><th>CASO / ESTADO</th><th>RESPONSABLE / SIGUIENTE PASO</th><th>SEGUIMIENTO</th></tr></thead><tbody>{visible.map(c=><tr className={form?.id===c.id?'selected':''} key={c.id}><td><button className="case-link" onClick={()=>open(c)}>{c.code} ↗</button><span className={'tag '+(c.status==='verified'?'green':'amber')}>{labels[c.status]}</span></td><td><strong>{c.responsible}</strong><small>{acceptanceLabels[c.acceptance||'pending']}</small><small>{c.next_action||'Sin acción pendiente'}</small></td><td>{c.follow_up||'—'}</td></tr>)}</tbody></table></div>{!visible.length&&<p className="empty">{busy?'Cargando…':'No hay casos en esta vista. Registra uno o cambia el filtro.'}</p>}{mode==='cloud'&&<button className="text-link" disabled={busy} onClick={load}>Actualizar lista ↻</button>}</section>
 <aside className="detail panel">{!form?<div className="empty"><h2>Todo empieza con un caso.</h2><p>Abre uno de la lista o registra un nuevo caso.</p></div>:<><div className="card-top"><span className="eyebrow">{form.id?'DETALLE DEL CASO':'NUEVO CASO'}</span><span className={'tag '+(form.status==='verified'?'green':'amber')}>{labels[form.status]}</span></div><h2 ref={detailHeading} tabIndex={-1}>{form.code||'Registrar caso'}</h2>{form.status==='verification_pending'&&form.check_result==='passed'&&form.supply_suitable&&<p className="note">La prueba técnica salió bien. Falta que el hogar confirme si la fuga paró.</p>}{dirty&&<p className="unsaved">● Cambios sin guardar</p>}
 <fieldset disabled={busy}><legend>01 / Caso y siguiente paso</legend><div className="fields">{field('code','Código del hogar','text',true)}{field('responsible','Responsable del seguimiento','text',true,'Persona encargada de coordinar el caso y dar seguimiento hasta que la reparación quede verificada. Puede ser el administrador o coordinador de mantenimiento.')}<div><label htmlFor="case-acceptance">Aceptación de la tarea</label><select id="case-acceptance" aria-describedby="acceptance-help" value={form.acceptance} onChange={e=>change('acceptance',e.target.value)}>{Object.entries(acceptanceLabels).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select><small id="acceptance-help" className="micro">Indica si la persona responsable del seguimiento ha aceptado hacerse cargo del caso.</small></div>{field('acceptance_date','Fecha de respuesta','date',form.acceptance!=='pending')}{field('acceptance_source','Canal o fuente de respuesta','text',form.acceptance!=='pending')}<label className="wide">Problema reportado *<textarea maxLength={500} value={form.description} onChange={e=>change('description',e.target.value)}/></label>{field('next_action','Siguiente acción','text',form.status!=='verified')}{field('follow_up','Fecha de seguimiento','date',form.status!=='verified')}</div><label>Situación del caso<select value={form.status==='verified'?'verified':form.status==='referred'?'referred':'active'} onChange={e=>change('status',e.target.value==='active'?'repair_pending':e.target.value)}>{form.status==='verified'&&<option value="verified">Verificado registrado</option>}<option value="active">En seguimiento</option><option value="referred">Referido · sin resolver</option></select></label></fieldset>
 {form.id==='demo-2'&&form.secondVisitNeeded&&<fieldset disabled={busy}>
 <legend>Segunda visita técnica</legend>
 <label htmlFor="case-visit-status">Estado de la segunda visita</label><select id="case-visit-status" aria-describedby="visit-help" value={form.visitStatus} onChange={e=>change('visitStatus',e.target.value)}>
 <option value="">Por solicitar</option>
 {Object.entries(secondVisitLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
 </select><small id="visit-help" className="micro">Indica si el técnico ha aceptado realizar la visita y si existe una fecha acordada.</small>
 {form.visitStatus==='requested'&&<p className="note">La segunda visita está pendiente de confirmación. El responsable del seguimiento debe contactar al técnico hasta recibir su respuesta y acordar una fecha.</p>}
 {form.visitStatus==='confirmed'&&<div className="fields">
 {field('visitTechnician','Técnico que aceptó realizar la segunda visita','text',true)}
 {field('visitDate','Fecha acordada','date',true)}
 </div>}
 </fieldset>}
 <details open={!!form.repair_note||!!form.secondVisitNeeded}><summary>02 / Reparación y prueba de funcionamiento</summary><fieldset disabled={busy}>
 {form.secondVisitNeeded&&<p className="note">Registra evidencia nueva después de la visita. Las fechas de reparación, verificación y confirmación del hogar deben ser iguales o posteriores a la segunda visita confirmada y no pueden ser posteriores al día de hoy.</p>}
 <div className="fields"><label className="wide">Trabajo realizado<textarea maxLength={1000} value={form.repair_note} onChange={e=>change('repair_note',e.target.value)}/></label>{field('repair_date','Fecha de reparación','date')}{field('check_person','Persona que verificó')}{field('check_date','Fecha de verificación','date')}<label>Resultado de la prueba<select value={form.check_result} onChange={e=>change('check_result',e.target.value)}><option value="pending">Pendiente</option><option value="passed">Satisfactoria</option><option value="failed">No satisfactoria</option><option value="inconclusive">No concluyente</option></select></label><label className="wide">Cómo se verificó<textarea maxLength={1000} value={form.check_method} onChange={e=>change('check_method',e.target.value)}/></label></div><label className="checkbox"><input type="checkbox" checked={form.supply_suitable} onChange={e=>change('supply_suitable',e.target.checked)}/>Hubo suministro adecuado para realizar la prueba</label></fieldset></details>
 <details open={!!form.repair_note||form.household_result==='continued'}><summary>03 / Confirmación del hogar</summary><fieldset disabled={busy}><label htmlFor="case-household-result">¿Qué reporta el hogar?</label><select id="case-household-result" aria-describedby={form.household_result!=='confirmed'?'household-closure-help':undefined} value={form.household_result} onChange={e=>change('household_result',e.target.value)}><option value="pending">Confirmación pendiente</option><option value="confirmed">Confirma que la pérdida se detuvo</option><option value="continued">La pérdida continúa</option><option value="unreachable">No fue posible contactar</option></select>{form.household_result!=='confirmed'&&<small className="micro" id="household-closure-help">{householdRequired}</small>}<div className="fields">{field('household_date',form.household_result==='continued'?'Fecha del aviso de que la fuga sigue':form.household_result==='unreachable'?'Fecha del intento de contacto':'Fecha de confirmación del hogar','date')}{field('household_channel','Canal: llamada, WhatsApp…')}</div>{form.household_result==='continued'&&<label>Qué continúa fallando *<textarea maxLength={1000} value={form.reopen_reason} onChange={e=>change('reopen_reason',e.target.value)}/></label>}</fieldset></details>
 {missing.length>0?<div className="note"><strong>Falta para cerrar</strong><button className="text-link" disabled={busy} onClick={()=>{setError('No se puede verificar todavía: revisa los requisitos pendientes.');if(form.id)logEvent(form.id,'verification_blocked',form.household_result==='continued'?'contradictory_reports':form.household_result!=='confirmed'?'missing_confirmation':'incomplete_evidence').catch(()=>setHistoryError('No se pudo registrar la revisión de requisitos.'));}}>Revisar bloqueo de verificación</button><ul>{[...new Set(missing)].map(m=><li key={m}>{m}</li>)}</ul></div>:<div className="note success">Evidencia registrada completa. Revisa los datos antes de confirmar el cierre.</div>}
 {form.household_result==='continued'&&(dirty||form.status!=='reopened')&&<div className="alert">La pérdida continúa. Al guardar, el caso quedará reabierto.</div>}
 {error&&<div className="alert" role="alert">{error}</div>}
 {message&&<div className="note success" role="status">
  {form.status==='reopened'&&form.household_result==='continued'&&<p><strong>Caso reabierto.</strong> El hogar reporta que la fuga sigue.</p>}
  {message}
 </div>}
 <details><summary>Historial de cambios</summary>{historyError&&<p role="status">{historyError}</p>}{!history.length&&!historyError&&<p>Abre y guarda un caso para consultar su historial.</p>}{history.map(h=><div className="note" key={h.id||h.version}><strong>Versión {h.version} · {h.recorded_at}</strong><p>Reporte técnico: {h.snapshot.repair_note||'Sin reporte'}</p><p>Reporte del hogar: {{pending:'Pendiente',confirmed:'Confirma que la pérdida se detuvo',continued:'La pérdida continúa',unreachable:'Sin contacto'}[h.snapshot.household_result]||h.snapshot.household_result} · {h.snapshot.household_date||'Sin fecha'}</p>{h.snapshot.visitStatus&&<p>Segunda visita: {secondVisitLabels[h.snapshot.visitStatus]}{h.snapshot.visitDate&&' · '+h.snapshot.visitTechnician+' · '+h.snapshot.visitDate}</p>}<p>Motivo: {h.snapshot.reopen_reason||'Sin observación adicional'}</p><p>Siguiente acción: {h.snapshot.next_action} · {h.snapshot.follow_up}</p></div>)}</details>{mode==='demo'&&<p className="micro">Registro de eventos temporal: {demoEvents.length} interacciones. No representa uso real.</p>}<div className="save-bar"><button className="button" disabled={busy} onClick={()=>save(false)}>{busy?'Guardando…':form.household_result==='continued'?'Guardar reabierto':missing.length>0?'Guardar pendiente':'Guardar seguimiento'}</button><button className="button ghost" disabled={busy||missing.length>0||form.status==='referred'} onClick={()=>{if(window.confirm('¿Confirmas que revisaste la evidencia y la confirmación del hogar?'))save(true);}}>Cerrar como verificado</button></div><p className="micro">Guardar seguimiento conserva el caso pendiente. El cierre requiere confirmación explícita. No hay diagnóstico ni verificación física automática.</p></>}</aside></div>{error&&!form&&<div role="alert" className="alert">{error}</div>}</>}
 </main>;
}
