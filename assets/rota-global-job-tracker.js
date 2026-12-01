/* Rota Global — acompanhamento real de vagas salvas por perfil */
(()=> {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const statuses=["Encontrada","Empresa verificada","Patrocínio confirmado","Candidatura enviada","Entrevista","Oferta recebida","Descartada / suspeita"];
 const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const getRows=()=>typeof window.loadGlobalJobLeads==="function"?window.loadGlobalJobLeads():[];
 const saveRows=rows=>typeof window.saveGlobalJobLeadsData==="function"?window.saveGlobalJobLeadsData(rows):null;
 const dayCount=date=>{if(!date)return null;const d=new Date(date+"T00:00:00");if(Number.isNaN(d.getTime()))return null;const now=new Date();now.setHours(0,0,0,0);return Math.ceil((d-now)/86400000);};
 const fmtDate=date=>{if(!date)return"";const d=new Date(date+"T00:00:00");return Number.isNaN(d.getTime())?date:d.toLocaleDateString("pt-BR");};
 const pill=(label,cls)=>'<span class="rg-job-status-pill '+cls+'">'+safe(label)+'</span>';
 function metric(label,value,note,icon){return '<article class="rg-job-metric"><div><span>'+icon+'</span><b>'+label+'</b></div><strong>'+value+'</strong><small>'+note+'</small></article>';}
 function render(){
  const section=$("#centraltrabalho"),list=$("#rgJobLeads");if(!section||!list)return;
  const rows=getRows(),followups=rows.map(x=>({...x,days:dayCount(x.followup)}));
  const counts={
   verified:rows.filter(x=>["Empresa verificada","Patrocínio confirmado","Candidatura enviada","Entrevista","Oferta recebida"].includes(x.status)).length,
   sponsor:rows.filter(x=>["Patrocínio confirmado","Candidatura enviada","Entrevista","Oferta recebida"].includes(x.status)).length,
   applications:rows.filter(x=>["Candidatura enviada","Entrevista","Oferta recebida"].includes(x.status)).length,
   overdue:followups.filter(x=>x.days!==null&&x.days<0&&!["Oferta recebida","Descartada / suspeita"].includes(x.status)).length,
   soon:followups.filter(x=>x.days!==null&&x.days>=0&&x.days<=7&&!["Oferta recebida","Descartada / suspeita"].includes(x.status)).length
  };
  let dashboard=$("#rgJobTrackerDashboard");
  if(!dashboard){dashboard=document.createElement("div");dashboard.id="rgJobTrackerDashboard";dashboard.className="rg-job-tracker-dashboard";const host=section.querySelector(".rg-work-hero");if(host)host.insertAdjacentElement("afterend",dashboard);else section.prepend(dashboard);}
  dashboard.innerHTML='<div class="rg-job-tracker-heading"><div><span class="rg-eyebrow">ACOMPANHAMENTO POR PERFIL</span><h2>Seu funil de oportunidades</h2><p>Contagens derivadas dos registros salvos nesta conta. O painel não consulta nem confirma vagas externas automaticamente.</p></div><button type="button" class="secondary" id="rgJobTrackerRefresh">Atualizar indicadores</button></div><div class="rg-job-tracker-metrics">'+
   metric("Registros salvos",rows.length,"Vagas incluídas manualmente","▣")+
   metric("Empresa verificada",counts.verified,"Status registrados como verificados ou posteriores","✓")+
   metric("Patrocínio confirmado",counts.sponsor,"Marcados manualmente após evidência","◎")+
   metric("Candidaturas em andamento",counts.applications,"Enviadas, entrevista ou oferta","↗")+
   metric("Retornos atrasados",counts.overdue,"Data de retorno passada","!")+
   metric("Retornos em 7 dias",counts.soon,"Próximo contato cadastrado","◷")+
  '</div>';
  $("#rgJobTrackerRefresh",dashboard)?.addEventListener("click",render);
  let filters=$("#rgJobTrackerFilters");
  if(!filters){filters=document.createElement("div");filters.id="rgJobTrackerFilters";filters.className="rg-job-tracker-filters";list.insertAdjacentElement("beforebegin",filters);}
  const previousFilter=$("#rgJobTrackerStatus")?.value||"all";
  filters.innerHTML='<label>Filtrar registros<select id="rgJobTrackerStatus"><option value="all">Todos os status</option>'+statuses.map(x=>'<option value="'+safe(x)+'">'+safe(x)+'</option>').join("")+'</select></label><label>Próximo retorno<select id="rgJobTrackerDue"><option value="all">Todos os prazos</option><option value="overdue">Atrasados</option><option value="soon">Próximos 7 dias</option><option value="scheduled">Com data cadastrada</option><option value="none">Sem data</option></select></label>';
  const statusFilter=$("#rgJobTrackerStatus");statusFilter.value=previousFilter;
  const dueFilter=$("#rgJobTrackerDue");
  function renderList(){
   const sf=statusFilter.value,df=dueFilter.value;
   const filtered=rows.map((x,i)=>({...x,_index:i,days:dayCount(x.followup)})).filter(x=>{
    if(sf!=="all"&&x.status!==sf)return false;
    if(df==="overdue"&&!(x.days!==null&&x.days<0&&!["Oferta recebida","Descartada / suspeita"].includes(x.status)))return false;
    if(df==="soon"&&!(x.days!==null&&x.days>=0&&x.days<=7))return false;
    if(df==="scheduled"&&x.days===null)return false;
    if(df==="none"&&x.days!==null)return false;
    return true;
   });
   list.innerHTML=filtered.length?filtered.map(x=>{
    const due=x.days===null?"Sem data de retorno":x.days<0?"Retorno atrasado há "+Math.abs(x.days)+" dia(s)":x.days===0?"Retorno hoje":"Retorno em "+x.days+" dia(s)";
    const dueClass=x.days===null?"none":x.days<0?"late":x.days<=7?"soon":"planned";
    const options=statuses.map(s=>'<option value="'+safe(s)+'" '+(s===x.status?"selected":"")+'>'+safe(s)+'</option>').join("");
    return '<article class="rg-job-tracker-card" data-job-id="'+safe(x.id)+'"><div class="rg-job-tracker-card-head"><div><h3>'+safe(x.company)+' · '+safe(x.role)+'</h3><p>'+safe(x.place||"Local não informado")+' · '+safe(x.foundAt?("Encontrada em "+fmtDate(x.foundAt)):"Data não informada")+'</p></div>'+pill(x.status||"Encontrada",x.status==="Patrocínio confirmado"?"sponsor":x.status==="Empresa verificada"?"verified":x.status==="Oferta recebida"?"offer":x.status==="Descartada / suspeita"?"rejected":"normal")+'</div><div class="rg-job-tracker-details">'+(x.salary?'<span><b>Remuneração informada:</b> '+safe(x.salary)+'</span>':'')+(x.family?'<span><b>Família:</b> '+safe(x.family)+'</span>':'')+(x.evidence?'<span><b>Evidência de patrocínio:</b> '+safe(x.evidence)+'</span>':'')+(x.notes?'<span><b>Notas:</b> '+safe(x.notes)+'</span>':'')+'</div><div class="rg-job-tracker-actions"><label>Status<select data-job-status="'+safe(x.id)+'">'+options+'</select></label><span class="rg-job-due '+dueClass+'">'+safe(due)+'</span>'+(x.url?'<a href="'+safe(x.url)+'" target="_blank" rel="noopener noreferrer">Abrir link salvo ↗</a>':'<span class="muted">Link não cadastrado</span>')+'<button type="button" class="secondary" data-delete-job="'+safe(x.id)+'">Excluir</button></div></article>';
   }).join(""):'<div class="rg-job-tracker-empty">Nenhum registro corresponde a este filtro. Adicione uma vaga no formulário abaixo para começar o acompanhamento.</div>';
   list.querySelectorAll("[data-job-status]").forEach(sel=>sel.addEventListener("change",()=>{
    const id=sel.getAttribute("data-job-status"),latest=getRows(),row=latest.find(x=>String(x.id)===String(id));if(!row)return;
    row.status=sel.value;saveRows(latest);render();
   }));
   list.querySelectorAll("[data-delete-job]").forEach(btn=>btn.addEventListener("click",()=>{
    const id=btn.getAttribute("data-delete-job");if(!confirm("Excluir este registro de vaga?"))return;
    saveRows(getRows().filter(x=>String(x.id)!==String(id)));render();
   }));
  }
  statusFilter.addEventListener("change",renderList);dueFilter.addEventListener("change",renderList);renderList();
 }
 function init(){
  if(!$("#centraltrabalho")||!$("#rgJobLeads"))return;
  const originalRender=window.renderGlobalJobLeads;
  if(typeof originalRender==="function"&&!originalRender.__rgEnhanced){
   const wrapped=function(){render();};
   wrapped.__rgEnhanced=true;window.renderGlobalJobLeads=wrapped;
  }
  const originalSave=window.saveGlobalJobLead;
  if(typeof originalSave==="function"&&!originalSave.__rgEnhanced){
   const wrapped=function(...args){const out=originalSave.apply(this,args);render();return out;};
   wrapped.__rgEnhanced=true;window.saveGlobalJobLead=wrapped;
  }
  render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.renderRotaJobTracker=render;
})();
