/* Rota Global — integrantes familiares guardados no perfil atual */
(()=> {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const active=()=>typeof window.active==="function"?window.active():null;
 function members(){
  const p=active();if(!p)return[];
  const raw=p.values?.rgFamilyMembersJson||"[]";
  try{const x=JSON.parse(raw);return Array.isArray(x)?x:[];}catch(e){return[];}
 }
 function persist(rows){
  const p=active();if(!p)return false;
  p.values=p.values||{};p.values.rgFamilyMembersJson=JSON.stringify(rows);
  const hidden=$("#rgFamilyMembersJson");if(hidden)hidden.value=p.values.rgFamilyMembersJson;
  if(typeof window.saveState==="function")window.saveState();
  return true;
 }
 function render(){
  const root=$("#rgFamilyRoster");if(!root)return;
  const list=members(),dependents=list.filter(x=>x.relation&&x.relation!=="Titular").length,ages=list.filter(x=>Number.isInteger(x.age)).length;
  const metrics=$("#rgFamilyRosterMetrics");
  if(metrics)metrics.innerHTML='<div><b>'+list.length+'</b><small>Integrantes cadastrados</small></div><div><b>'+dependents+'</b><small>Vínculos para validar</small></div><div><b>'+ages+'</b><small>Idades informadas</small></div>';
  if(!list.length){root.innerHTML='<div class="rg-family-roster-empty">Nenhum integrante adicional cadastrado neste perfil. Adicione as pessoas que participam do planejamento familiar.</div>';return;}
  root.innerHTML=list.map((x,i)=>'<article class="rg-family-member-row" data-member-id="'+safe(x.id)+'"><span class="rg-family-member-avatar">'+(x.relation==="Titular"?"●":"○")+'</span><div class="rg-family-member-details"><b>'+safe(x.name)+'</b><small>'+safe(x.relation||"Vínculo não informado")+(Number.isInteger(x.age)?" · "+x.age+" anos":" · Idade não informada")+'</small>'+(x.notes?'<p>'+safe(x.notes)+'</p>':'')+'</div><span class="rg-family-member-review">Validar na rota</span><button type="button" class="secondary" data-remove-family-member="'+safe(x.id)+'" aria-label="Remover '+safe(x.name)+'">Remover</button></article>').join("");
  root.querySelectorAll("[data-remove-family-member]").forEach(button=>button.addEventListener("click",()=>{
   const id=button.getAttribute("data-remove-family-member");persist(members().filter(x=>String(x.id)!==String(id)));render();
  }));
 }
 function add(){
  const name=$("#rgFamilyMemberName")?.value.trim()||"",relation=$("#rgFamilyMemberRelation")?.value||"",ageRaw=$("#rgFamilyMemberAge")?.value||"",notes=$("#rgFamilyMemberNotes")?.value.trim()||"";
  if(!name||!relation){alert("Informe o nome e o vínculo familiar.");return;}
  const age=ageRaw===""?null:Number(ageRaw);
  if(age!==null&&(!Number.isInteger(age)||age<0||age>120)){alert("Informe uma idade válida.");return;}
  const rows=members();rows.push({id:"fm_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),name,relation,age,notes});
  persist(rows);$("#rgFamilyMemberName").value="";$("#rgFamilyMemberRelation").value="";$("#rgFamilyMemberAge").value="";$("#rgFamilyMemberNotes").value="";render();
 }
 function init(){
  if(!$("#rgFamilyRoster"))return;
  $("#rgFamilyMemberAdd")?.addEventListener("click",add);
  const original=window.loadProfile;
  if(typeof original==="function"&&!original.__rgFamilyRosterWrapped){
   const wrapped=function(...args){const result=original.apply(this,args);render();return result;};
   wrapped.__rgFamilyRosterWrapped=true;window.loadProfile=wrapped;
  }
  render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.renderRotaFamilyRoster=render;
})();
