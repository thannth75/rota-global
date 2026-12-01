/* Rota Global — componentes de tela derivados do estado real do perfil */
(()=> {
 "use strict";
 const $=(selector,root=document)=>root.querySelector(selector);
 const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
 const text=(value)=>String(value??"");
 const number=(id)=>{const el=document.getElementById(id);const n=Number(el?.value);return Number.isFinite(n)?n:0;};
 const fmt=(value,currency="BRL")=>{try{return new Intl.NumberFormat("pt-BR",{style:"currency",currency,maximumFractionDigits:2}).format(value);}catch{return currency+" "+Number(value||0).toFixed(2);}};
 const safe=(value)=>text(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function el(tag,cls,content){const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=content;return node;}
 function metric(icon,label,value,note){const card=el("article","rg-live-metric");const head=el("div","rg-live-metric-head");head.append(el("span","rg-live-metric-icon",icon),el("span","rg-live-metric-label",label));card.append(head,el("strong","rg-live-metric-value",value),el("small","rg-live-metric-note",note||""));return card;}
 function ensureStrip(id){let root=document.getElementById(id);if(!root){root=el("div","rg-live-metrics");root.id=id;}return root;}
 function placeStrip(sectionId,stripId){const section=document.getElementById(sectionId);if(!section)return null;const root=ensureStrip(stripId);if(!root.parentElement)section.prepend(root);return root;}
 function setMetrics(root,items){if(!root)return;root.replaceChildren(...items.map(x=>metric(...x)));}
 function addAction(parent,label,fn,secondary=false){const b=el("button",secondary?"secondary":"",label);b.type="button";b.addEventListener("click",fn);parent.append(b);return b;}
 function renderDashboard(){
  const section=$("#painel");if(!section)return;
  const p=typeof window.active==="function"?window.active():null,v=p?.values||{};
  const name=String(v.personName||p?.name||"").trim(),country=String(v.targetCountry||"").trim(),goal=String(v.mainGoal||"").trim(),profession=String(v.profession||"").trim();
  const adultsRaw=String(v.adults??""),childrenRaw=String(v.children??""),hasFamily=adultsRaw!==""||childrenRaw!=="";
  const adults=adultsRaw===""?0:Number(adultsRaw),children=childrenRaw===""?0:Number(childrenRaw),familyCount=(Number.isFinite(adults)?adults:0)+(Number.isFinite(children)?children:0);
  const greeting=$("#rgDashboardGreeting");if(greeting)greeting.textContent=name?"Olá, "+name+"!":"Olá! Vamos organizar sua jornada.";
  const familyChip=$("#rgDashboardFamilyChip");if(familyChip)familyChip.textContent=hasFamily?"Família: "+familyCount+" integrante(s)":"Composição familiar a definir";
  const countryChip=$("#rgDashboardCountryChip");if(countryChip)countryChip.textContent=country?"Destino principal: "+country:"Destino a definir";
  const heroTitle=$("#rgDashboardHeroTitle");if(heroTitle)heroTitle.textContent=country?"Sua jornada para "+country+" em planejamento.":"Sua jornada internacional em planejamento.";
  const state=$("#rgDashboardState");if(state)state.textContent=country?"Destino selecionado · validar rota":"Perfil em construção";
  const family=$("#heroFamily");if(family)family.textContent=hasFamily?familyCount+" integrante(s) · "+(Number.isFinite(adults)?adults:0)+" adulto(s) · "+(Number.isFinite(children)?children:0)+" criança(s)":"Composição a definir";
  const goalEl=$("#heroGoal");if(goalEl)goalEl.textContent=goal||"Objetivo a definir";
  const professionEl=$("#heroProfession");if(professionEl)professionEl.textContent=profession||"Profissão a definir";
  const countryEl=$("#heroCountry");if(countryEl)countryEl.textContent=country||"Destino a definir";
  const date=$("#rgDashboardTargetDate"),rawDate=String(v.targetDate||"");
  if(date)date.textContent=rawDate?"Data-alvo informada: "+new Date(rawDate+"T00:00:00").toLocaleDateString("pt-BR")+". Esta é sua meta, não um prazo oficial de imigração.":"Data-alvo ainda não informada.";
  const steps=$("#steps .step"),pending=steps.map((node,i)=>({node,i,label:$("b",node)?.textContent?.trim()||"Etapa "+(i+1),select:$("[data-step]",node)})).filter(x=>x.select&&x.select.value!=="Concluído"&&x.select.value!=="Não se aplica").slice(0,3);
  let panel=$("#rgDashboardNextActions");
  if(!panel){panel=el("article","card rg-dashboard-next-actions");panel.id="rgDashboardNextActions";const hero=section.querySelector(".rg-focus");if(hero)hero.insertAdjacentElement("afterend",panel);else section.append(panel);}
  panel.replaceChildren();
  const head=el("div","rg-dashboard-next-actions-head");head.append(el("div","", "Próximas ações da sua jornada"),el("span","",String(pending.length)+" próxima(s) etapa(s)"));panel.append(head);
  if(!steps.length){panel.append(el("p","muted","O checklist será carregado quando o perfil estiver pronto."));}
  else if(!pending.length){panel.append(el("p","muted","As etapas-base cadastradas estão concluídas ou marcadas como não aplicáveis. Revise as regras oficiais antes de avançar."));}
  else pending.forEach((x,index)=>{
   const row=el("div","rg-dashboard-task-row");const n=el("span","rg-dashboard-task-number",String(index+1));const content=el("div","rg-dashboard-task-content");content.append(el("b","",x.label),el("small","",x.select.value||"Pendente"));
   const status=el("span",x.select.value==="Em andamento"?"rg-dashboard-task-active":"rg-dashboard-task-pending",x.select.value==="Em andamento"?"Em andamento":"Pendente");
   row.append(n,content,status);panel.append(row);
  });
  const actions=el("div","rg-module-actions");addAction(actions,"Ver cronograma",()=>window.openTab?.("timeline"),true);addAction(actions,"Atualizar meu diagnóstico",()=>window.openTab?.("diagnostico"));panel.append(actions);
 }
 function renderDocuments(){
  const section=$("#documentos");if(!section)return;
  const docs=$$("#docs [data-doc]"),done=docs.filter(x=>x.checked).length,pending=docs.length-done;
  const rows=$$("#validBody tr"),expired=rows.filter(r=>/Vencido|Crítico/.test(r.textContent)).length,attention=rows.filter(r=>/Atenção/.test(r.textContent)).length;
  const root=placeStrip("documentos","rgDocumentMetrics");
  const percent=docs.length?Math.round(done/docs.length*100):0;
  setMetrics(root,[["▧","Documentos no checklist",String(docs.length),"Itens cadastrados para o perfil atual"],["✓","Documentos marcados",String(done),docs.length?percent+"% do checklist":"O checklist será carregado ao abrir o perfil"],["○","Itens pendentes",String(pending),"Ainda não marcados como concluídos"],["◷","Validades em atenção",String(expired+attention),expired+" vencidos/críticos · "+attention+" em atenção"]]);
  let progress=$("#rgDocumentProgress");
  if(!progress){progress=el("div","rg-document-progress");progress.id="rgDocumentProgress";const host=$("#documentos .card");if(host)host.insertBefore(progress,host.firstChild?.nextSibling||null);}
  progress.replaceChildren();const label=el("div","rg-progress-label");label.append(el("b","","Progresso documental"),el("span","",docs.length?percent+"%":"Aguardando checklist"));const track=el("div","rg-progress-track");const fill=el("span");fill.style.width=percent+"%";track.append(fill);progress.append(label,track);
  let tools=$("#rgDocumentActions");if(!tools){tools=el("div","rg-module-actions");tools.id="rgDocumentActions";const host=$("#documentos");if(host)host.insertBefore(tools,host.children[1]||null);addAction(tools,"Cadastrar validade",()=>window.openTab?.("validades"));addAction(tools,"Ver alertas e prazos",()=>window.openTab?.("updates"),true);}
 }
 function renderJourney(){
  const section=$("#jornada");if(!section)return;
  const steps=$$("[data-step]"),done=steps.filter(x=>x.value==="Concluído").length,progress=steps.filter(x=>x.value==="Em andamento").length,na=steps.filter(x=>x.value==="Não se aplica").length,pending=steps.length-done-progress-na;
  const root=placeStrip("jornada","rgJourneyMetrics");
  const pct=steps.length?Math.round((done+na)/steps.length*100):0;
  setMetrics(root,[["✓","Etapas concluídas",String(done),"Marcadas como concluídas"],["◷","Em andamento",String(progress),"Etapas iniciadas"],["○","Pendentes",String(pending),"Aguardando início ou conclusão"],["▥","Progresso do checklist",steps.length?pct+"%":"—",steps.length?done+" concluídas · "+na+" não aplicáveis":"Aguardando etapas do perfil"]]);
  let p=$("#rgJourneyProgress");if(!p){p=el("div","rg-progress-panel");p.id="rgJourneyProgress";section.insertBefore(p,section.querySelector(".card")||section.firstChild);}
  p.replaceChildren();const label=el("div","rg-progress-label");label.append(el("b","","Andamento das etapas"),el("span","",steps.length?pct+"%":"Aguardando"));const track=el("div","rg-progress-track");const fill=el("span");fill.style.width=pct+"%";track.append(fill);p.append(label,track);
 }
 function renderFinance(){
  const section=$("#financas");if(!section)return;
  const income=["income1","income2","income3","income4"].reduce((a,id)=>a+number(id),0);
  const expense=["expRent","expVehicle","expFood","expUtilities","expInternet","expChildren","expDebt","expOther"].reduce((a,id)=>a+number(id),0);
  const surplus=income-expense,goal=number("goalAmount"),saved=number("savedAmount"),left=Math.max(0,goal-saved),currency=$("#currency")?.value||"BRL";
  const root=placeStrip("financas","rgFinanceMetrics");
  setMetrics(root,[["＋","Renda familiar informada",fmt(income,currency),"Soma das rendas cadastradas"],["▤","Despesas mensais",fmt(expense,currency),"Soma das categorias cadastradas"],["↗","Saldo mensal",fmt(surplus,currency),surplus<0?"Despesas acima da renda informada":"Renda menos despesas cadastradas"],["◎","Falta para a meta",fmt(left,currency),fmt(saved,currency)+" já guardados de "+fmt(goal,currency)]]);
  const card=$("#financas .card");
  let chart=$("#rgExpenseBreakdown");if(!chart){chart=el("div","rg-expense-breakdown");chart.id="rgExpenseBreakdown";if(card)card.append(chart);}
  const cats=[["Moradia","expRent"],["Veículo","expVehicle"],["Alimentação","expFood"],["Água e energia","expUtilities"],["Internet e telefone","expInternet"],["Crianças","expChildren"],["Dívidas","expDebt"],["Outras","expOther"]];
  chart.replaceChildren(el("h3","","Composição das despesas informadas"));
  if(expense<=0){chart.append(el("p","muted","Preencha as despesas mensais para visualizar a distribuição. Não há valores pré-carregados neste gráfico."));}
  else cats.forEach(([name,id])=>{const val=number(id);if(!val)return;const row=el("div","rg-expense-row");const top=el("div","rg-expense-row-head");top.append(el("span","",name),el("b","",fmt(val,currency)));const track=el("div","rg-expense-track");const fill=el("span");fill.style.width=Math.max(2,Math.min(100,val/expense*100))+"%";track.append(fill);row.append(top,track);chart.append(row);});
  let projection=$("#rgFinanceProjection");if(!projection){projection=el("article","rg-finance-projection");projection.id="rgFinanceProjection";chart.insertAdjacentElement("afterend",projection);}
  projection.replaceChildren();
  const heading=el("h3","","Projeção da meta de mudança");projection.append(heading);
  const targetDate=String($("#targetDate")?.value||""),extra=number("extraSave");
  const targetKnown=goal>0,savedKnown= saved>=0 && $("#savedAmount")?.value!==undefined;
  const incomeKnown=["income1","income2","income3","income4"].some(id=>number(id)>0);
  const expenseKnown=["expRent","expVehicle","expFood","expUtilities","expInternet","expChildren","expDebt","expOther"].some(id=>number(id)>0);
  if(!targetKnown||!targetDate){
   projection.append(el("p","muted","Informe a meta financeira e a data-alvo no perfil para calcular a poupança mensal necessária."));
  }else{
   const due=new Date(targetDate+"T00:00:00"),today=new Date();today.setHours(0,0,0,0);
   const months=(due.getFullYear()-today.getFullYear())*12+(due.getMonth()-today.getMonth())+(due.getDate()>today.getDate()?1:0);
   if(Number.isNaN(due.getTime()))projection.append(el("p","muted","A data-alvo não está em um formato válido."));
   else if(months<=0)projection.append(el("p","rg-finance-projection-warning","A data-alvo já chegou ou passou. Atualize o prazo antes de calcular a poupança necessária."));
   else if(left<=0){projection.append(el("p","rg-finance-projection-success","A meta registrada já foi alcançada com os valores cadastrados."));}
   else{
    const required=left/months,needed=fmt(required,currency),capacity=surplus+extra;
    const summary=el("div","rg-finance-projection-summary");
    summary.append(el("div","","Prazo restante: "+months+" mês(es)"),el("div","","Poupança necessária: "+needed+"/mês"));
    projection.append(summary);
    if(!incomeKnown&&!expenseKnown)projection.append(el("p","muted","Cadastre renda e despesas para comparar a necessidade mensal com a capacidade financeira atual."));
    else if(surplus<0)projection.append(el("p","rg-finance-projection-warning","As despesas cadastradas superam as rendas. A meta exige rever o orçamento antes de considerar uma poupança mensal."));
    else if(capacity>=required)projection.append(el("p","rg-finance-projection-success","Com os dados atuais, a capacidade mensal cadastrada cobre matematicamente a necessidade estimada. Isso não garante que custos, renda ou prazo permaneçam iguais."));
    else projection.append(el("p","rg-finance-projection-warning","Com os valores atuais, faltariam "+fmt(required-capacity,currency)+" por mês para alcançar a meta no prazo informado."));
    projection.append(el("small","muted","Cálculo: (meta menos reserva atual) dividido pelos meses até a data-alvo. Capacidade estimada: saldo mensal mais poupança adicional informada. Não inclui câmbio nem custos migratórios não cadastrados."));
   }
  }
 }
 function renderCities(){
  const section=$("#cidades");if(!section)return;
  const nameA=$("#cityAName")?.value.trim(),nameB=$("#cityBName")?.value.trim();
  const fields=[["cityARent","cityAGrocery","cityATransport","cityAChildcare","cityAHealth","cityAOther"],["cityBRent","cityBGrocery","cityBTransport","cityBChildcare","cityBHealth","cityBOther"]];
  const costA=fields[0].reduce((a,id)=>a+number(id),0),costB=fields[1].reduce((a,id)=>a+number(id),0);
  const incomeA=number("cityANetIncome"),incomeB=number("cityBNetIncome"),currency="USD";
  const root=placeStrip("cidades","rgCityMetrics");
  const hasA=!!nameA||incomeA>0||costA>0,hasB=!!nameB||incomeB>0||costB>0;
  const balanceA=incomeA-costA,balanceB=incomeB-costB;
  setMetrics(root,[["▦",nameA||"Cidade A",hasA?fmt(costA,currency)+"/mês":"Aguardando dados",hasA?"Custo somado dos campos informados":"Preencha nome e custos"],["▦",nameB||"Cidade B",hasB?fmt(costB,currency)+"/mês":"Aguardando dados",hasB?"Custo somado dos campos informados":"Preencha nome e custos"],["＋","Saldo informado — A",hasA?fmt(balanceA,currency):"—","Renda líquida menos custos informados"],["＋","Saldo informado — B",hasB?fmt(balanceB,currency):"—","Renda líquida menos custos informados"]]);
  let compare=$("#rgCityComparison");if(!compare){compare=el("div","rg-city-comparison");compare.id="rgCityComparison";const target=$("#cidades .card:last-child");if(target)target.append(compare);else section.append(compare);}
  compare.replaceChildren(el("h3","","Resumo comparativo dos valores cadastrados"));
  if(!hasA&&!hasB){compare.append(el("p","muted","Informe os custos das duas cidades no comparador mensal abaixo para visualizar a comparação."));return;}
  const both=hasA&&hasB;
  if(both){const note=balanceA===balanceB?"Os saldos informados são iguais.":(balanceA>balanceB?(nameA||"Cidade A"):(nameB||"Cidade B"))+" apresenta o maior saldo com os valores preenchidos. Isso não representa recomendação migratória nem avaliação de qualidade de vida.";compare.append(el("p","rg-city-note",note));}
  [["A",nameA,costA],["B",nameB,costB]].forEach(([key,name,val])=>{const row=el("div","rg-city-bar-row");const top=el("div","rg-city-bar-top");top.append(el("b","",name||"Cidade "+key),el("span","",hasA&&key==="A"||hasB&&key==="B"?fmt(val,currency)+"/mês":"Não informado"));const track=el("div","rg-expense-track");const max=Math.max(costA,costB,1);const fill=el("span");fill.style.width=(val/max*100)+"%";track.append(fill);row.append(top,track);compare.append(row);});
 }
 function renderFamily(){
  const section=$("#familia");if(!section)return;
  const adults=Math.max(0,number("adults")),children=Math.max(0,number("children")),total=adults+children,country=$("#targetCountry")?.value||"A definir";
  const profile=typeof window.active==="function"?window.active():null;let roster=[];
  try{const raw=profile?.values?.rgFamilyMembersJson||"[]";const parsed=JSON.parse(raw);roster=Array.isArray(parsed)?parsed:[];}catch(e){}
  const dependents=roster.filter(x=>x.relation&&x.relation!=="Titular").length;
  const groups=$("#groupSelect")?.options?.length>1?$("#groupSelect").options.length-1:0;
  const root=placeStrip("familia","rgFamilyMetrics");
  setMetrics(root,[["♧","Pessoas no plano",total?total+" integrante(s)":"A preencher",adults+" adulto(s) · "+children+" criança(s)"],["♙","Integrantes identificados",String(roster.length),dependents+" vínculos familiares cadastrados; elegibilidade a validar"],["◎","Destino do planejamento",country,"País informado no perfil atual"],["▧","Documentos marcados",String($$("[data-doc]").filter(x=>x.checked).length),"Itens concluídos no checklist deste perfil"]]);
 }
 function renderLanguage(){
  const section=$("#ingles");if(!section)return;
  const level=$("#languageLevel")?.value||"Não informado";
  const root=placeStrip("ingles","rgLanguageMetrics");
  setMetrics(root,[["A","Nível cadastrado",level,"Informação preenchida no perfil; não é resultado de teste"],["◷","Plano de estudo","45 min/dia","Rotina descrita nesta página"],["▤","Recursos disponíveis",String($$("#ingles a[href]").length),"Links de estudo existentes no conteúdo"],["✓","Avaliação formal","Não registrada","Cadastre resultado de prova quando houver certificado"]]);
 }
 function renderWork(){
  const section=$("#centraltrabalho");if(!section)return;
  let rows=[];try{if(typeof window.loadGlobalJobLeads==="function")rows=window.loadGlobalJobLeads()||[];}catch(e){}
  const statusCount=(status)=>rows.filter(x=>x.status===status).length;
  const root=placeStrip("centraltrabalho","rgWorkMetrics");
  setMetrics(root,[["▣","Oportunidades registradas",String(rows.length),"Registros salvos manualmente nesta conta"],["✓","Empresa verificada",String(statusCount("Empresa verificada")),"Status registrado pelo usuário"],["↗","Candidaturas enviadas",String(statusCount("Candidatura enviada")),"Registros salvos no acompanhamento"],["◷","Próximos acompanhamentos",String(rows.filter(x=>x.followup).length),"Registros com data de acompanhamento"]]);
 }

 function validityRecords(){
  try{const profile=typeof window.active==="function"?window.active():null;return Array.isArray(profile?.validities)?profile.validities:[];}catch(e){return [];}
 }
 function daysUntil(date){
  const d=new Date(String(date||"")+"T00:00:00");if(Number.isNaN(d.getTime()))return null;
  const now=new Date();now.setHours(0,0,0,0);return Math.ceil((d-now)/86400000);
 }

 function renderRoadmap(){
  const section=$("#timeline"),stepNodes=$$("#steps .step");if(!section||!stepNodes.length)return;
  let panel=$("#rgRoadmapPlanner");
  if(!panel){panel=el("article","card rg-roadmap-planner");panel.id="rgRoadmapPlanner";panel.append(el("h2","","Cronograma da imigração"));panel.append(el("p","muted","Defina as datas planejadas para cada etapa. As datas são suas previsões e ficam salvas no perfil; não são prazos oficiais do governo."));const metrics=el("div","rg-roadmap-metrics");metrics.id="rgRoadmapMetrics";panel.append(metrics);const wrap=el("div","rg-roadmap-table-wrap");const table=el("table","rg-roadmap-table");const thead=el("thead");const tr=el("tr");["Etapa","Status","Data planejada","Situação"].forEach(x=>tr.append(el("th","",x)));thead.append(tr);const tbody=el("tbody");tbody.id="rgRoadmapRows";table.append(thead,tbody);wrap.append(table);panel.append(wrap);const actions=el("div","rg-module-actions");addAction(actions,"Atualizar cronograma",renderRoadmap,true);addAction(actions,"Abrir progresso",()=>window.openTab?.("jornada"));panel.append(actions);section.prepend(panel);}
  const p=typeof window.active==="function"?window.active():null,rows=$("#rgRoadmapRows");if(!rows)return;
  const existing=new Map($$("tr[data-route-index]",rows).map(row=>[Number(row.dataset.routeIndex),row]));
  const records=stepNodes.map((node,i)=>{
   const label=$("b",node)?.textContent?.trim()||"Etapa "+(i+1),select=$("[data-step]",node),status=select?.value||"Pendente",id="rgRouteDue_"+i;
   let date=$("#"+id);
   if(!date){date=document.createElement("input");date.type="date";date.id=id;date.className="rg-route-date";date.setAttribute("aria-label","Data planejada para "+label);}
   const saved=p?.values?.[id]||"";
   if(document.activeElement!==date&&date.value!==saved)date.value=saved;
   const days=date.value?daysUntil(date.value):null;
   return {i,label,status,id,date,days};
  });
  let scheduled=0,overdue=0,soon=0,done=0;
  records.forEach(x=>{
   if(x.status==="Concluído"||x.status==="Não se aplica")done++;
   if(x.days!==null){scheduled++;if(x.days<0&&x.status!=="Concluído"&&x.status!=="Não se aplica")overdue++;else if(x.days>=0&&x.days<=30&&x.status!=="Concluído"&&x.status!=="Não se aplica")soon++;}
   let tr=existing.get(x.i);
   if(!tr){
    tr=el("tr");tr.dataset.routeIndex=String(x.i);
    const step=el("td","rg-roadmap-step");step.append(el("span","rg-roadmap-number",String(x.i+1)),el("b","",""));
    const state=el("td");state.append(el("span",""));
    const dateCell=el("td");dateCell.append(x.date);
    const situation=el("td");situation.append(el("span",""));
    tr.append(step,state,dateCell,situation);rows.append(tr);
   }
   const stepCell=tr.children[0];stepCell.querySelector(".rg-roadmap-number").textContent=String(x.i+1);stepCell.querySelector("b").textContent=x.label;
   const stateTag=tr.children[1].firstElementChild;stateTag.className=x.status==="Concluído"?"rg-roadmap-done":x.status==="Em andamento"?"rg-roadmap-progress":"rg-roadmap-pending";stateTag.textContent=x.status;
   const dateCell=tr.children[2];if(dateCell.firstElementChild!==x.date)dateCell.replaceChildren(x.date);
   const situationTag=tr.children[3].firstElementChild;
   situationTag.className=x.days===null?"rg-roadmap-unscheduled":x.days<0&&x.status!=="Concluído"&&x.status!=="Não se aplica"?"rg-roadmap-late":x.days<=30&&x.status!=="Concluído"&&x.status!=="Não se aplica"?"rg-roadmap-soon":"rg-roadmap-planned";
   situationTag.textContent=x.days===null?"Sem data":x.days<0&&x.status!=="Concluído"&&x.status!=="Não se aplica"?"Atrasada há "+Math.abs(x.days)+" dia(s)":x.days===0?"Planejada para hoje":x.days+" dia(s)";
   existing.delete(x.i);
  });
  existing.forEach(row=>row.remove());
  const root=$("#rgRoadmapMetrics");if(root)setMetrics(root,[["✓","Etapas concluídas",String(done),"Status do checklist da jornada"],["▦","Etapas com data",String(scheduled),"Datas planejadas por você"],["!","Datas vencidas",String(overdue),"Etapas não concluídas com data passada"],["◷","Até 30 dias",String(soon),"Etapas próximas com data cadastrada"]]);
 }
 function renderAlerts(){
  const section=$("#updates");if(!section)return;
  const records=validityRecords().map(x=>({...x,days:daysUntil(x.date)})).filter(x=>x.days!==null).sort((a,b)=>a.days-b.days);
  const expired=records.filter(x=>x.days<0).length,critical=records.filter(x=>x.days>=0&&x.days<=30).length,attention=records.filter(x=>x.days>30&&x.days<=90).length;
  const publicationCount=Number($("#rgUpdateCount")?.textContent)||0;
  const sourceCount=$("#rgSourceCount")?.textContent||"—";
  const root=placeStrip("updates","rgAlertMetrics");
  setMetrics(root,[["◷","Prazos cadastrados",String(records.length),"Validades registradas no perfil atual"],["!","Vencidos ou próximos",String(expired+critical),expired+" vencidos · "+critical+" em até 30 dias"],["▤","Publicações oficiais",String(publicationCount),"Registros efetivamente recebidos no feed"],["◎","Fontes operacionais",sourceCount,"Estado informado pela coleta oficial"]]);
  let box=$("#rgUpcomingDeadlines");if(!box){box=el("article","card rg-upcoming-deadlines");box.id="rgUpcomingDeadlines";section.insertBefore(box,section.querySelector(".card")||null);}
  box.replaceChildren();const head=el("div","rg-upcoming-head");head.append(el("h2","","Próximos prazos cadastrados"));addAction(head,"Gerenciar validades",()=>window.openTab?.("validades"),true);box.append(head);
  if(!records.length){box.append(el("p","muted","Nenhuma validade cadastrada neste perfil. Registre passaportes, permissões e certificados na área Validades para que apareçam aqui."));}
  else records.slice(0,6).forEach(x=>{const row=el("div","rg-deadline-row");const date=el("div","rg-deadline-date");date.append(el("b","",new Date(x.date+"T00:00:00").toLocaleDateString("pt-BR")),el("small","",x.days<0?"Vencido":x.days===0?"Hoje":"Em "+x.days+" dia(s)"));const info=el("div","rg-deadline-info");info.append(el("strong","",x.name||"Documento sem nome"),el("small","",x.note||"Sem observações cadastradas"));const tag=el("span",x.days<0||x.days<=30?"rg-deadline-critical":x.days<=90?"rg-deadline-warning":"rg-deadline-ok",x.days<0?"Vencido":x.days<=30?"Crítico":x.days<=90?"Atenção":"No prazo");row.append(date,info,tag);box.append(row);});
 }
 function renderValiditiesMetrics(){
  const section=$("#validades");if(!section)return;
  const records=validityRecords().map(x=>({...x,days:daysUntil(x.date)})).filter(x=>x.days!==null);
  const expired=records.filter(x=>x.days<0).length,critical=records.filter(x=>x.days>=0&&x.days<=30).length,attention=records.filter(x=>x.days>30&&x.days<=90).length,ok=records.length-expired-critical-attention;
  const root=placeStrip("validades","rgValidityMetrics");
  setMetrics(root,[["▧","Documentos com validade",String(records.length),"Registros no perfil atual"],["!","Vencidos",String(expired),"Exigem conferência imediata"],["◷","Até 30 dias",String(critical),"Prazos próximos"],["✓","Mais de 90 dias",String(ok),"Sem vencimento próximo na janela analisada"]]);
 }
 function renderDiagnostic(){
  const section=$("#diagnostico");if(!section)return;
  const fields=[["Nome do projeto","personName"],["País de origem","originCountry"],["País de destino","targetCountry"],["Objetivo migratório","mainGoal"],["Área profissional","profession"],["Nível de idioma","languageLevel"],["Data-alvo","targetDate"],["Renda ou orçamento","income1"],["Meta financeira","goalAmount"]];
  const complete=fields.filter(([,id])=>{const value=$("#"+id)?.value;return value!==undefined&&String(value).trim()!==""&&!(["income1","goalAmount"].includes(id)&&Number(value)<=0);});
  const docs=$$("[data-doc]"),docsDone=docs.filter(x=>x.checked).length;
  const steps=$$("[data-step]"),stepsDone=steps.filter(x=>x.value==="Concluído").length;
  const root=$("#rgDiagnosticMetrics");if(root){root.replaceChildren(
   metric("◉","Dados do perfil",complete.length+"/"+fields.length,"Campos preenchidos entre os itens básicos"),
   metric("▧","Documentos",docsDone+"/"+docs.length,"Itens marcados como concluídos"),
   metric("✓","Etapas concluídas",stepsDone+"/"+steps.length,"Acompanhamento da jornada")
  );}
  const checklist=$("#rgDiagnosticChecklist");if(checklist){checklist.replaceChildren();fields.forEach(([label,id])=>{const value=$("#"+id)?.value;const done=value!==undefined&&String(value).trim()!==""&&!(["income1","goalAmount"].includes(id)&&Number(value)<=0);const row=el("div","rg-diagnostic-row");row.append(el("span",done?"rg-check-ok":"rg-check-pending",done?"✓":"○"),el("span","",label),el("b","",done?"Informado":"Pendente"));checklist.append(row);});}
 }
 function renderSimulator(){
  const section=$("#simulador");if(!section)return;
  const currency=$("#simCurrency")?.value||"BRL";
  const people=number("simPeople"),months=number("simReserveMonths"),monthly=number("simMonthly");
  const keys=[["Taxas de processo","simFees"],["Exames e biometria","simExams"],["Traduções e avaliações","simTranslations"],["Passagens e deslocamentos","simTravel"],["Moradia inicial","simHousing"],["Instalação","simSetup"],["Outros custos","simOther"]];
  const breakdown=keys.map(([label,id])=>({label,value:number(id)}));
  const oneTime=breakdown.reduce((sum,x)=>sum+x.value,0),reserve=monthly*months,total=oneTime+reserve;
  const has=breakdown.some(x=>x.value>0)||monthly>0;
  const totalEl=$("#rgSimulatorTotal"),coverage=$("#rgSimulatorCoverage"),reserveEl=$("#rgSimulatorReserve"),reserveNote=$("#rgSimulatorReserveNote");
  if(totalEl)totalEl.textContent=has?fmt(total,currency):"Aguardando valores";
  if(coverage)coverage.textContent=has?fmt(oneTime,currency)+" em custos pontuais + "+fmt(reserve,currency)+" de reserva ("+months+" mês(es)).": "Preencha os custos conhecidos para calcular o cenário.";
  if(reserveEl)reserveEl.textContent=monthly>0&&months>0?fmt(reserve,currency):"Não calculada";
  if(reserveNote)reserveNote.textContent=monthly>0&&months>0?fmt(monthly,currency)+" por mês × "+months+" mês(es).":"Informe o custo mensal e os meses de reserva.";
  const list=$("#rgSimulatorBreakdown");if(list){list.replaceChildren();keys.forEach(([label,id])=>{const row=el("div","rg-simulator-line");row.append(el("span","",label),el("b","",fmt(number(id),currency)));list.append(row);});const row=el("div","rg-simulator-line rg-simulator-line-total");row.append(el("span","","Reserva de adaptação"),el("b","",fmt(reserve,currency)));list.append(row);}
  if(people>0){const per=$("#rgSimulatorPerPerson");if(!per){const p=el("p","rg-simulator-per-person");p.id="rgSimulatorPerPerson";const host=$("#rgSimulatorTotal")?.parentElement;if(host)host.append(p);}$("#rgSimulatorPerPerson").textContent="Média matemática por pessoa informada: "+fmt(total/people,currency)+". Não representa uma taxa oficial.";}
  else $("#rgSimulatorPerPerson")?.remove();
 }
 function refreshAll(){renderDashboard();renderDocuments();renderJourney();renderFinance();renderCities();renderFamily();renderLanguage();renderWork();renderRoadmap();renderAlerts();renderValiditiesMetrics();renderDiagnostic();renderSimulator();}
 document.addEventListener("input",e=>{if(e.target.matches("input,select,textarea"))refreshAll();});
 window.addEventListener("rgFamilyRosterUpdated",renderFamily);
 document.addEventListener("change",e=>{if(e.target.matches("input,select,textarea,[data-doc],[data-step]"))refreshAll();});
 const originalLoad=window.loadProfile;
 if(typeof originalLoad==="function"&&!originalLoad.__rgMetricsWrapped){const wrapped=function(...args){const out=originalLoad.apply(this,args);refreshAll();return out;};wrapped.__rgMetricsWrapped=true;window.loadProfile=wrapped;}
 const originalJobs=window.initGlobalJobCenter;
 if(typeof originalJobs==="function"&&!originalJobs.__rgMetricsWrapped){const wrapped=function(...args){const out=originalJobs.apply(this,args);refreshAll();return out;};wrapped.__rgMetricsWrapped=true;window.initGlobalJobCenter=wrapped;}
 const originalGroups=window.refreshGroups;
 if(typeof originalGroups==="function"&&!originalGroups.__rgMetricsWrapped){const wrapped=function(...args){const out=originalGroups.apply(this,args);Promise.resolve(out).finally(refreshAll);return out;};wrapped.__rgMetricsWrapped=true;window.refreshGroups=wrapped;}
 const originalCalculate=window.calculate;
 if(typeof originalCalculate==="function"&&!originalCalculate.__rgMetricsWrapped){const wrapped=function(...args){const out=originalCalculate.apply(this,args);refreshAll();return out;};wrapped.__rgMetricsWrapped=true;window.calculate=wrapped;}
 const docsRoot=$("#docs"),stepsRoot=$("#steps"),validRoot=$("#validBody"),updatesRoot=$("#rgOfficialUpdateList");
 if(typeof MutationObserver!=="undefined"){
  [docsRoot,stepsRoot,validRoot,updatesRoot].filter(Boolean).forEach(root=>new MutationObserver(()=>refreshAll()).observe(root,{childList:true,subtree:true,attributes:true}));
 }
 const init=()=>{refreshAll();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
