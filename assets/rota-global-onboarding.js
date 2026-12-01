/* Rota Global — onboarding de 12 etapas vinculado ao perfil autenticado */
(()=> {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const steps=[
  {title:"Perfil pessoal",description:"Conte um pouco sobre você.",fields:["rgOnFullName","rgOnBirthDate","rgOnMaritalStatus","rgOnCurrentCity"]},
  {title:"Nacionalidade e residência",description:"Conte sua origem e onde reside atualmente.",fields:["rgOnNationality","rgOnResidence","rgOnResidenceDuration","rgOnOtherNationality","rgOnOtherResidency","rgOnLivedAbroad"]},
  {title:"Composição familiar",description:"Informe quem participa do planejamento e quais necessidades devem ser consideradas.",fields:["rgOnAdults","rgOnChildren","rgOnFamilyNotes"]},
  {title:"Escolaridade",description:"Registre sua formação e documentos acadêmicos.",fields:["rgOnEducationLevel","rgOnEducationArea","rgOnDiploma","rgOnDiplomaRecognition"]},
  {title:"Experiência profissional",description:"Descreva sua ocupação e experiência comprovável.",fields:["rgOnProfession","rgOnExperience","rgOnDuties","rgOnLicense"]},
  {title:"Idiomas",description:"Informe os idiomas e resultados oficiais que já possui.",fields:["rgOnLanguage","rgOnOtherLanguages","rgOnLanguageTest","rgOnLanguageScore"]},
  {title:"Perfil financeiro",description:"Use valores reais e selecione a moeda correspondente.",fields:["rgOnIncome","rgOnPartnerIncome","rgOnSavings","rgOnBudget","rgOnFinanceCurrency"]},
  {title:"Documentos",description:"Consulte o checklist existente e registre o que já está disponível.",fields:["rgOnDocumentsNotes"]},
  {title:"Países desejados",description:"Escolha destinos para aprofundar a pesquisa oficial.",fields:["rgOnDestination","rgOnAlternativeCountries","rgOnDestinationPriority"]},
  {title:"Prazo e objetivos",description:"Defina uma meta flexível, considerando as etapas oficiais.",fields:["rgOnTargetDate","rgOnTargetFlex","rgOnObjectives"]},
  {title:"Modalidade de imigração",description:"Indique o caminho que deseja investigar primeiro.",fields:["rgOnMainGoal","rgOnRouteKnowledge","rgOnJobOffer","rgOnStudyOffer"]},
  {title:"Revisão e diagnóstico",description:"Revise os dados antes de abrir o painel de preparação.",fields:[]}
 ];
 const map={rgOnFullName:"personName",rgOnNationality:"originCountry",rgOnAdults:"adults",rgOnChildren:"children",rgOnProfession:"profession",rgOnLanguage:"languageLevel",rgOnIncome:"income1",rgOnPartnerIncome:"income2",rgOnSavings:"savedAmount",rgOnBudget:"goalAmount",rgOnFinanceCurrency:"currency",rgOnDestination:"targetCountry",rgOnTargetDate:"targetDate",rgOnMainGoal:"mainGoal"};
 let current=0,initialized=false;
 const getProfile=()=>typeof window.active==="function"?window.active():null;
 function setSavedStep(i){const p=getProfile();if(!p)return;p.values=p.values||{};p.values.rgOnboardingCurrentStep=String(i);if(typeof window.saveState==="function")window.saveState();}
 function syncMappedToProfile(id){
  const mapped=map[id],source=document.getElementById(id),target=mapped&&document.getElementById(mapped);if(!source||!target)return;
  if(target.tagName==="SELECT"&&![...target.options].some(o=>o.value===source.value))return;
  if(target.value!==source.value){target.value=source.value;target.dispatchEvent(new Event("input",{bubbles:true}));}
 }
 function hydrateFromProfile(){
  const p=getProfile(),values=p?.values||{};
  Object.entries(map).forEach(([sourceId,targetId])=>{const source=document.getElementById(sourceId),target=document.getElementById(targetId);if(!source||!target)return;if(values[sourceId]!==undefined&&String(values[sourceId])!=="")source.value=values[sourceId];else if(target.value!==""&&(!source.value||source.value==="")&&!(["rgOnIncome","rgOnPartnerIncome","rgOnSavings"].includes(sourceId)&&Number(target.value)===0)&&!(sourceId==="rgOnBudget"&&Number(target.value)===70000))source.value=target.value;});
  const saved=Number(values.rgOnboardingCurrentStep);if(Number.isInteger(saved)&&saved>=0&&saved<steps.length)current=saved;
  updateDocsSummary();renderReview();renderStep();
 }
 function completion(index){
  if(index===7){const docs=$$("[data-doc]");return docs.length>0&&docs.every(x=>x.checked);}
  if(index===11)return steps.slice(0,11).every((_,i)=>completion(i));
  const required={0:["rgOnFullName"],1:["rgOnNationality","rgOnResidence"],2:["rgOnAdults","rgOnChildren"],3:["rgOnEducationLevel"],4:["rgOnProfession","rgOnExperience"],5:["rgOnLanguage"],6:["rgOnIncome","rgOnSavings","rgOnBudget"],8:["rgOnDestination"],9:["rgOnTargetDate"],10:["rgOnMainGoal"]}[index]||steps[index].fields;
  return required.length>0&&required.every(id=>{const el=document.getElementById(id);return !!el&&String(el.value||"").trim()!=="";});
 }
 function updateDocsSummary(){const out=$("#rgOnboardingDocsSummary");if(!out)return;const docs=$$("[data-doc]"),done=docs.filter(x=>x.checked).length;out.textContent=docs.length?done+" de "+docs.length+" itens marcados no checklist atual.":"O checklist será carregado ao abrir seu perfil.";}
 function renderReview(){
  const root=$("#rgOnboardingReviewGrid");if(!root)return;
  const entries=[["Nome",$("#rgOnFullName")?.value||$("#personName")?.value],["Nacionalidade",$("#rgOnNationality")?.value||$("#originCountry")?.value],["Residência atual",$("#rgOnResidence")?.value],["Família",($("#rgOnAdults")?.value||$("#adults")?.value||"—")+" adulto(s) · "+($("#rgOnChildren")?.value||$("#children")?.value||"—")+" criança(s)"],["Escolaridade",$("#rgOnEducationLevel")?.value],["Profissão",$("#rgOnProfession")?.value||$("#profession")?.value],["Idiomas",$("#rgOnLanguage")?.value||$("#languageLevel")?.value],["Destino",$("#rgOnDestination")?.value||$("#targetCountry")?.value],["Modalidade",$("#rgOnMainGoal")?.value||$("#mainGoal")?.value],["Data-alvo",$("#rgOnTargetDate")?.value||$("#targetDate")?.value],["Meta financeira",$("#rgOnBudget")?.value?$("#rgOnBudget").value+" "+($("#rgOnFinanceCurrency")?.value||"BRL"):"Não informada"]];
  root.replaceChildren();entries.forEach(([label,value])=>{const card=document.createElement("div");card.className="rg-onboarding-review-item";const title=document.createElement("small");title.textContent=label;const data=document.createElement("b");data.textContent=String(value||"Não informado");card.append(title,data);root.append(card);});
 }
 function renderStep(){
  const area=$("#onboarding");if(!area)return;
  $$(".rg-onboarding-step",area).forEach((node,i)=>{const active=i===current;node.hidden=!active;node.classList.toggle("active",active);});
  const step=steps[current];const number=$("#rgOnboardingStepNumber"),title=$("#rgOnboardingStepTitle"),desc=$("#rgOnboardingStepDescription");
  if(number)number.textContent=(current+1)+".";if(title)title.textContent=step.title;if(desc)desc.textContent=step.description;
  const progress=$("#rgOnboardingProgress"),text=$("#rgOnboardingProgressText"),pct=Math.round((current+1)/steps.length*100);
  if(progress)progress.style.width=pct+"%";if(text)text.textContent=(current+1)+" de "+steps.length+" etapas ("+pct+"%)";
  const nav=$("#rgOnboardingSteps");if(nav){nav.replaceChildren();steps.forEach((item,i)=>{const b=document.createElement("button");b.type="button";b.className="rg-onboarding-step-link"+(i===current?" active":"")+(completion(i)?" complete":"");b.setAttribute("aria-current",i===current?"step":"false");const n=document.createElement("span");n.className="rg-onboarding-step-index";n.textContent=completion(i)?"✓":String(i+1);const name=document.createElement("span");name.textContent=item.title;b.append(n,name);b.addEventListener("click",()=>goTo(i));nav.append(b);});}
  const previous=$("#rgOnboardingPrevious"),next=$("#rgOnboardingNext");if(previous)previous.disabled=current===0;if(next)next.textContent=current===steps.length-1?"Concluir e ver diagnóstico →":"Próxima etapa →";
  updateDocsSummary();renderReview();setSavedStep(current);
 }
 function goTo(index){if(index<0||index>=steps.length)return;current=index;renderStep();const area=$("#onboarding");if(area)area.scrollIntoView({block:"start",behavior:"smooth"});}
 function next(){if(current===steps.length-1){if(typeof window.syncFromForm==="function")window.syncFromForm();window.openTab?.("diagnostico");return;}goTo(Math.min(steps.length-1,current+1));}
 function init(){
  const area=$("#onboarding");if(!area||initialized)return;initialized=true;
  $("#rgOnboardingPrevious")?.addEventListener("click",()=>goTo(current-1));$("#rgOnboardingNext")?.addEventListener("click",next);
  area.addEventListener("input",e=>{if(e.target.matches("input,select,textarea")&&e.target.id.startsWith("rgOn")){syncMappedToProfile(e.target.id);renderReview();const nav=$("#rgOnboardingSteps");if(nav)nav.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("complete",completion(i)));}});
  area.addEventListener("change",e=>{if(e.target.matches("input,select,textarea")){syncMappedToProfile(e.target.id);updateDocsSummary();renderReview();}});
  const original=window.loadProfile;if(typeof original==="function"&&!original.__rgOnboardingWrapped){const wrapped=function(...args){const result=original.apply(this,args);hydrateFromProfile();return result;};wrapped.__rgOnboardingWrapped=true;window.loadProfile=wrapped;}
  hydrateFromProfile();
  const originalOpen=window.openTab;
  if(typeof originalOpen==="function"&&!originalOpen.__rgOnboardingWrapped){const wrapped=function(id,...args){const result=originalOpen.call(this,id,...args);if(id==="onboarding")renderStep();return result;};wrapped.__rgOnboardingWrapped=true;window.openTab=wrapped;}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.openRotaOnboardingStep=goTo;
})();
