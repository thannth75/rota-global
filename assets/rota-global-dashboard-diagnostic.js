/* Rota Global — Dashboard and diagnostic bound to the existing user profile */
(function(){
 "use strict";
 const $=(id)=>document.getElementById(id);
 const esc=(value)=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 const getProfile=()=>{try{return typeof active==="function"?active():null}catch(_){return null}};
 const getSteps=()=>{try{return typeof stepsBase!=="undefined"?stepsBase:[]}catch(_){return []}};
 const getMoney=(value)=>{try{return typeof money==="function"?money(value):Number(value||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}catch(_){return "—"}};
 const value=(v,key)=>String(v?.[key]??"").trim();
 const num=(v,key)=>{const n=Number(v?.[key]??0);return Number.isFinite(n)?n:0};
 const statusList=["Pendente","Em andamento","Concluído","Não se aplica"];
 const safeOpen=(tab)=>{if(typeof window.openTab==="function")window.openTab(tab)};
 function prepareView(sectionId,legacyId,viewId,markup){
  const section=$(sectionId);if(!section)return;
  if(!$(legacyId)){
   const legacy=document.createElement("div");legacy.id=legacyId;legacy.className="rg-legacy-panel";legacy.hidden=true;
   [...section.children].forEach(node=>legacy.appendChild(node));
   section.appendChild(legacy);
  }
  if(!$(viewId)){
   const view=document.createElement("div");view.id=viewId;view.innerHTML=markup;
   section.insertBefore(view,section.firstChild);
  }
 }
 const dashboardMarkup=`
 <div class="rg-dashboard-welcome">
  <div><h1 id="rgDashboardGreeting">Olá!</h1><p>Seu planejamento internacional, financeiro e familiar em um só lugar.</p></div>
  <div class="rg-dashboard-context">
   <span class="rg-context-chip"><b>♧</b><span id="rgDashboardFamily">Família a configurar</span></span>
   <span class="rg-context-chip"><b>◎</b><span id="rgDashboardCountry">Destino a definir</span></span>
   <button type="button" class="secondary" data-rg-open="perfil">✎ Editar perfil</button>
  </div>
 </div>
 <div class="rg-dashboard-hero">
  <div><span class="rg-eyebrow">ROTA GLOBAL · PLANEJAMENTO INTERNACIONAL</span><h2>Sua jornada internacional em evolução.</h2><p>Organize, planeje e acompanhe cada etapa da sua imigração com informações e decisões no mesmo lugar.</p></div>
 </div>
 <div class="rg-dashboard-grid rg-dashboard-primary">
  <article class="card rg-dashboard-next"><div class="rg-dashboard-card-title"><span>◎</span><h2>Próxima ação recomendada</h2></div><strong id="rgDashboardNextAction">Defina seu objetivo e destino</strong><p id="rgDashboardNextDescription">Complete seu perfil para organizar os próximos passos.</p><button type="button" data-rg-open="diagnostico">Ver diagnóstico →</button></article>
  <article class="card rg-dashboard-completion"><div class="rg-dashboard-card-title"><span>◉</span><h2>Completude do cadastro</h2></div><div class="rg-dashboard-donut" id="rgDashboardDonut"><span id="rgDashboardCompletion">0%</span></div><p id="rgDashboardCompletionText">Aguardando informações do perfil.</p><button type="button" class="secondary" data-rg-open="onboarding">Continuar cadastro →</button></article>
  <article class="card rg-dashboard-route"><div class="rg-dashboard-card-title"><span>▣</span><h2>Progresso da sua rota</h2></div><div class="rg-dashboard-route-value"><strong id="rgDashboardRoutePercent">0%</strong><span id="rgDashboardRouteCount">0 etapas concluídas</span></div><div class="rg-dashboard-progress"><span id="rgDashboardRouteBar"></span></div><div class="rg-dashboard-stage-list" id="rgDashboardStageList"></div><button type="button" class="secondary" data-rg-open="timeline">Ver minha rota →</button></article>
 </div>
 <div class="rg-dashboard-grid rg-dashboard-secondary">
  <article class="card rg-dashboard-country"><div class="rg-dashboard-card-title"><span>◎</span><h2>Destino do seu planejamento</h2></div><div class="rg-dashboard-country-body"><div class="rg-country-mark" id="rgDashboardCountryMark">🌍</div><div><strong id="rgDashboardCountryName">Destino ainda não definido</strong><p id="rgDashboardCountryText">Escolha um país no perfil para consultar informações e fontes disponíveis.</p></div></div><button type="button" class="secondary" data-rg-open="paises">Explorar países →</button></article>
  <article class="card rg-dashboard-finance"><div class="rg-dashboard-card-title"><span>▤</span><h2>Resumo financeiro da mudança</h2></div><div class="rg-dashboard-finance-list"><div><span>Meta financeira</span><b id="rgDashboardGoal">Não cadastrada</b></div><div><span>Já guardado</span><b id="rgDashboardSaved">Não cadastrado</b></div><div><span>Falta juntar</span><b id="rgDashboardRemaining">—</b></div></div><div class="rg-dashboard-finance-progress"><div class="rg-dashboard-progress"><span id="rgDashboardFinanceBar"></span></div><b id="rgDashboardFinancePercent">—</b></div><p class="muted" id="rgDashboardFinanceText">Preencha seu planejamento financeiro para acompanhar sua meta.</p><button type="button" class="secondary" data-rg-open="financas">Abrir planejamento financeiro →</button></article>
  <article class="card rg-dashboard-tasks"><div class="rg-dashboard-card-title"><span>☑</span><h2>Minhas próximas tarefas</h2></div><div id="rgDashboardTasks" class="rg-dashboard-task-list"></div><button type="button" class="secondary" data-rg-open="jornada">Ver todas as etapas →</button></article>
 </div>
 <div class="rg-dashboard-grid rg-dashboard-tertiary">
  <article class="card rg-dashboard-family"><div class="rg-dashboard-card-title"><span>♧</span><h2>Minha família</h2></div><div class="rg-dashboard-family-count" id="rgDashboardFamilyCount">Composição familiar não informada</div><p id="rgDashboardFamilyDetail">Cadastre os integrantes e necessidades dos dependentes.</p><button type="button" class="secondary" data-rg-open="familia">Gerenciar família →</button></article>
  <article class="card rg-dashboard-alerts"><div class="rg-dashboard-card-title"><span>♢</span><h2>Alertas e informações oficiais</h2></div><div id="rgDashboardAlerts" class="rg-dashboard-alert-list"><p>Consulte publicações de órgãos oficiais.</p></div><button type="button" class="secondary" data-rg-open="updates">Abrir atualizações →</button></article>
  <article class="card rg-dashboard-journey"><div class="rg-dashboard-card-title"><span>⚑</span><h2>Panorama da sua jornada</h2></div><div class="rg-dashboard-journey-steps" id="rgDashboardJourney"></div><button type="button" class="secondary" data-rg-open="timeline">Acompanhar cronograma →</button></article>
 </div>`;
 const diagnosticMarkup=`
 <div class="rg-diagnostic-heading"><div><span class="rg-eyebrow">ANÁLISE DO SEU PLANEJAMENTO</span><h2>Meu diagnóstico e preparação</h2><p>Entenda o que já está organizado e quais informações ainda faltam para analisar uma rota migratória.</p></div><button type="button" class="secondary" id="rgDiagnosticRefresh">↻ Atualizar diagnóstico</button></div>
 <div class="rg-diagnostic-cards">
  <article class="rg-diagnostic-card"><div class="rg-diagnostic-card-head"><span>♙</span><div><h3>Preparação pessoal</h3><small>Completude dos dados do perfil</small></div></div><div class="rg-diagnostic-meter-row"><div class="rg-diagnostic-ring" id="rgDiagPersonalRing"><span id="rgDiagPersonalValue">0%</span></div><div class="rg-diagnostic-detail"><b id="rgDiagPersonalStatus">Informações pendentes</b><p id="rgDiagPersonalText">Preencha os dados principais do seu perfil.</p></div></div><div class="rg-diagnostic-breakdown" id="rgDiagPersonalBreakdown"></div><button type="button" class="secondary" data-rg-open="perfil">Completar perfil →</button></article>
  <article class="rg-diagnostic-card"><div class="rg-diagnostic-card-head"><span>⚖</span><div><h3>Viabilidade da rota</h3><small>Configuração, não parecer de elegibilidade</small></div></div><div class="rg-diagnostic-route-state"><b id="rgDiagRouteStatus">Ainda não avaliada</b><p id="rgDiagRouteText">Selecione país, objetivo e ocupação. A elegibilidade depende da rota e das regras oficiais.</p></div><div class="rg-diagnostic-facts" id="rgDiagRouteFacts"></div><div class="rg-diagnostic-note">Não há nota migratória calculada nesta tela. O sistema não atribui chance de aprovação nem substitui a verificação legal.</div><button type="button" class="secondary" data-rg-open="paises">Explorar rotas oficiais →</button></article>
  <article class="rg-diagnostic-card"><div class="rg-diagnostic-card-head"><span>⌂</span><div><h3>Estabilidade financeira</h3><small>Baseado nos valores informados</small></div></div><div class="rg-diagnostic-finance-state"><b id="rgDiagFinanceStatus">Dados não cadastrados</b><p id="rgDiagFinanceText">Informe renda, despesas e reserva para visualizar seu cenário.</p></div><div class="rg-diagnostic-facts" id="rgDiagFinanceFacts"></div><button type="button" class="secondary" data-rg-open="financas">Abrir planejamento financeiro →</button></article>
 </div>
 <div class="rg-diagnostic-middle"><article class="card rg-diagnostic-summary"><div class="rg-dashboard-card-title"><span>♜</span><h2>Seu resumo geral</h2></div><div class="rg-diagnostic-summary-number"><strong id="rgDiagOverallValue">0%</strong><span>Completude das informações</span></div><div class="rg-diagnostic-overall-bar"><span id="rgDiagOverallBar"></span></div><p id="rgDiagOverallText">O progresso será atualizado conforme você preencher o perfil.</p><button type="button" data-rg-open="onboarding">Continuar onboarding →</button></article><article class="card rg-diagnostic-attention"><div class="rg-dashboard-card-title"><span>⚠</span><h2>Pontos de atenção</h2></div><div id="rgDiagAttentionList"></div></article></div>
 <div class="rg-diagnostic-bottom"><article class="card"><div class="rg-dashboard-card-title"><span>✓</span><h2>Informações já registradas</h2></div><div id="rgDiagStrengths" class="rg-diagnostic-strengths"></div></article><article class="card"><div class="rg-dashboard-card-title"><span>➜</span><h2>Próximas ações</h2></div><div id="rgDiagNextActions" class="rg-diagnostic-actions"></div></article></div>
 <div class="rg-diagnostic-footnote"><b>Como interpretar:</b> os percentuais desta tela indicam somente preenchimento de cadastro e andamento de tarefas. Não são scores oficiais, probabilidade de visto, garantia de trabalho, recomendação jurídica ou aprovação migratória. Requisitos devem ser comparados com a página oficial da rota escolhida.</div>`;
 function initialize(){
  prepareView("painel","rgDashboardLegacy","rgDashboardView",dashboardMarkup);
  prepareView("diagnostico","rgDiagnosticLegacy","rgDiagnosticView",diagnosticMarkup);
  $("rgDiagnosticRefresh")?.addEventListener("click",renderAll);
  document.addEventListener("click",event=>{
   const open=event.target.closest("[data-rg-open]");if(open){safeOpen(open.dataset.rgOpen);return;}
   const task=event.target.closest("[data-rg-task-action]");if(task){changeTask(Number(task.dataset.index),task.dataset.status);}
  });
  renderAll();
 }
 function profileData(){const p=getProfile();return {p,v:p?.values||{}};}
 function fields(v){
  const items=[
   {key:"personName",label:"Nome do perfil",valid:!!value(v,"personName")&&!/^(minha família|novo perfil)$/i.test(value(v,"personName")) ,tab:"perfil"},
   {key:"originCountry",label:"País de origem",valid:!!value(v,"originCountry"),tab:"perfil"},
   {key:"targetCountry",label:"País de destino",valid:!!value(v,"targetCountry"),tab:"paises"},
   {key:"mainGoal",label:"Objetivo migratório",valid:!!value(v,"mainGoal")&&!/definir rota/i.test(value(v,"mainGoal")),tab:"perfil"},
   {key:"profession",label:"Profissão ou área de atuação",valid:!!value(v,"profession"),tab:"perfil"},
   {key:"languageLevel",label:"Nível de idioma",valid:!!value(v,"languageLevel")&&!/a definir/i.test(value(v,"languageLevel")),tab:"ingles"},
   {key:"targetDate",label:"Data-alvo",valid:!!value(v,"targetDate"),tab:"perfil"},
   {key:"priority",label:"Prioridade do projeto",valid:!!value(v,"priority")&&!/a definir/i.test(value(v,"priority")),tab:"perfil"}
  ];
  return items;
 }
 function steps(p){const base=getSteps();return base.map((label,index)=>({label,index,status:p?.steps?.[index]||"Pendente"}));}
 function stepTab(index){
  if(index<=1)return "perfil";
  if(index===2||index===12)return "dividas";
  if(index>=3&&index<=6||index>=19&&index<=21)return "documentos";
  if(index===7||index===8||index===13||index===14||index===15)return "centraltrabalho";
  if(index===10||index===17)return "ingles";
  if(index===11||index===22||index===24||index===25)return "financas";
  return "timeline";
 }
 function percent(done,total){return total?Math.round(done/total*100):0;}
 function finance(v){
  const income=["income1","income2","income3","income4"].reduce((n,k)=>n+num(v,k),0);
  const expenses=["expRent","expVehicle","expFood","expUtilities","expInternet","expChildren","expDebt","expOther"].reduce((n,k)=>n+num(v,k),0);
  const goal=num(v,"goalAmount"),saved=num(v,"savedAmount");
  const configured=income>0||expenses>0||goal>0||saved>0;
  return {income,expenses,surplus:income-expenses,goal,saved,remaining:Math.max(0,goal-saved),configured,percent:goal?percent(Math.min(goal,saved),goal):0};
 }
 function updateRing(ringId,labelId,value){
  const ring=$(ringId),label=$(labelId);if(label)label.textContent=value+"%";if(ring)ring.style.setProperty("--rg-progress",value+"%");
 }
 function stageState(list){
  const groups=[
   {name:"Diagnóstico",range:[0,1]},
   {name:"Preparação",range:[2,13]},
   {name:"Processo",range:[14,23]},
   {name:"Mudança",range:[24,26]},
   {name:"Estabilização",range:[27,34]}
  ];
  return groups.map(g=>{
   const slice=list.filter(x=>x.index>=g.range[0]&&x.index<=g.range[1]);
   const done=slice.filter(x=>x.status==="Concluído"||x.status==="Não se aplica").length;
   const mid=slice.filter(x=>x.status==="Em andamento").length;
   const state=done===slice.length?"done":(done+mid)>0?"current":"pending";
   return {...g,done,total:slice.length,state};
  });
 }
 function dashboard(){
  const {p,v}=profileData();if(!p)return;
  const items=fields(v),completed=items.filter(x=>x.valid).length,completion=percent(completed,items.length),work=steps(p),done=work.filter(x=>x.status==="Concluído"||x.status==="Não se aplica").length,mid=work.filter(x=>x.status==="Em andamento").length,progress=percent(done+mid*.5,work.length),f=finance(v);
  const name=value(v,"personName")||p.name||"";
  const first=/^(minha família|novo perfil)$/i.test(name)?"":name.trim().split(/\s+/)[0];
  if($("rgDashboardGreeting"))$("rgDashboardGreeting").textContent=first?"Olá, "+first+"!":"Olá!";
  const adults=Math.max(0,parseInt(v.adults||"0",10)||0),children=Math.max(0,parseInt(v.children||"0",10)||0);
  const family=adults+" adulto(s) · "+children+" dependente(s)";
  if($("rgDashboardFamily"))$("rgDashboardFamily").textContent=family;
  if($("rgDashboardFamilyCount"))$("rgDashboardFamilyCount").textContent=adults+children+" integrante(s) cadastrados";
  if($("rgDashboardFamilyDetail"))$("rgDashboardFamilyDetail").textContent=children?adults+" adulto(s) e "+children+" criança(s)/dependente(s) informados no perfil.":"Composição informada: "+adults+" adulto(s), sem dependentes cadastrados.";
  const country=value(v,"targetCountry");
  if($("rgDashboardCountry"))$("rgDashboardCountry").textContent=country?"Destino principal: "+country:"Destino a definir";
  if($("rgDashboardCountryName"))$("rgDashboardCountryName").textContent=country||"Destino ainda não definido";
  if($("rgDashboardCountryMark"))$("rgDashboardCountryMark").textContent=({Canadá:"🇨🇦","Estados Unidos":"🇺🇸",Portugal:"🇵🇹",Espanha:"🇪🇸",Austrália:"🇦🇺","Nova Zelândia":"🇳🇿",Irlanda:"🇮🇪",Alemanha:"🇩🇪"})[country]||"🌍";
  if($("rgDashboardCountryText"))$("rgDashboardCountryText").textContent=country?"Consulte o dossiê disponível e confira os requisitos e fontes oficiais antes de decidir.":"Escolha um país no seu perfil para consultar as informações e fontes disponíveis.";
  const next=work.find(x=>x.status!=="Concluído"&&x.status!=="Não se aplica");
  if($("rgDashboardNextAction"))$("rgDashboardNextAction").textContent=next?next.label:"Etapas atuais marcadas como concluídas";
  if($("rgDashboardNextDescription"))$("rgDashboardNextDescription").textContent=next?"Etapa "+(next.index+1)+" de "+work.length+" · Status: "+next.status+".":"Revise prazos, fontes e etapas futuras antes de avançar.";
  updateRing("rgDashboardDonut","rgDashboardCompletion",completion);
  if($("rgDashboardCompletionText"))$("rgDashboardCompletionText").textContent=completed+" de "+items.length+" informações principais registradas.";
  if($("rgDashboardRoutePercent"))$("rgDashboardRoutePercent").textContent=progress+"%";
  if($("rgDashboardRouteCount"))$("rgDashboardRouteCount").textContent=done+" de "+work.length+" etapas concluídas";
  if($("rgDashboardRouteBar"))$("rgDashboardRouteBar").style.width=progress+"%";
  if($("rgDashboardStageList"))$("rgDashboardStageList").innerHTML=stageState(work).slice(0,3).map(x=>'<div class="rg-stage-row"><i class="'+x.state+'"></i><span>'+esc(x.name)+'</span><b>'+x.done+'/'+x.total+'</b></div>').join("");
  if($("rgDashboardGoal"))$("rgDashboardGoal").textContent=f.goal>0?getMoney(f.goal):"Não cadastrada";
  if($("rgDashboardSaved"))$("rgDashboardSaved").textContent=f.configured?getMoney(f.saved):"Não cadastrado";
  if($("rgDashboardRemaining"))$("rgDashboardRemaining").textContent=f.goal>0?getMoney(f.remaining):"—";
  if($("rgDashboardFinanceBar"))$("rgDashboardFinanceBar").style.width=f.percent+"%";
  if($("rgDashboardFinancePercent"))$("rgDashboardFinancePercent").textContent=f.goal>0?f.percent+"%":"—";
  if($("rgDashboardFinanceText"))$("rgDashboardFinanceText").textContent=f.configured?"Valores conforme orçamento informado no seu perfil.":"Preencha renda, despesas, meta e reserva para acompanhar sua preparação financeira.";
  const tasks=$("rgDashboardTasks");
  if(tasks){
   const pending=work.filter(x=>x.status!=="Concluído"&&x.status!=="Não se aplica").slice(0,3);
   tasks.innerHTML=pending.length?pending.map(x=>'<div class="rg-task-row"><div><b>'+esc(x.label)+'</b><small>'+esc(x.status)+'</small></div><button type="button" data-rg-task-action data-index="'+x.index+'" data-status="'+(x.status==="Em andamento"?"Concluído":"Em andamento")+'">'+(x.status==="Em andamento"?"Concluir":"Iniciar")+'</button></div>').join(""):'<p>Todas as etapas cadastradas estão concluídas ou não se aplicam.</p>';
  }
  const journey=$("rgDashboardJourney");
  if(journey)journey.innerHTML=stageState(work).map((x,i)=>'<div class="rg-journey-node '+x.state+'"><i>'+(x.state==="done"?"✓":i+1)+'</i><span>'+esc(x.name)+'</span></div>').join("");
  const alerts=$("rgDashboardAlerts");
  if(alerts){
   const validity=(p.validities||[]).map(x=>({...x,days:Math.ceil((new Date(x.date+"T12:00:00")-new Date())/86400000)})).filter(x=>x.date&&!Number.isNaN(x.days)&&x.days<=90).sort((a,b)=>a.days-b.days).slice(0,2);
   let updateItems=[];try{if(typeof rgOfficialUpdateData!=="undefined"&&Array.isArray(rgOfficialUpdateData?.items))updateItems=rgOfficialUpdateData.items.slice(0,2)}catch(_){}
   const rows=validity.map(x=>'<div class="rg-alert-row"><b>◷</b><span>'+esc(x.name||"Documento")+' · '+(x.days<0?"vencido há "+Math.abs(x.days)+" dias":"vence em "+x.days+" dias")+'</span></div>');
   updateItems.forEach(x=>rows.push('<div class="rg-alert-row"><b>i</b><span>'+esc(x.title||x.headline||"Publicação oficial")+'</span></div>'));
   alerts.innerHTML=rows.length?rows.join(""):'<p>Não há prazos cadastrados para exibir aqui. As publicações oficiais estão disponíveis na central de atualizações.</p>';
  }
 }
 function changeTask(index,newStatus){
  const select=document.querySelector('#rgDashboardLegacy [data-step="'+index+'"]');
  if(!select||!statusList.includes(newStatus))return;
  select.value=newStatus;select.dispatchEvent(new Event("change",{bubbles:true}));
  renderAll();
 }
 function appendFact(container,label,val){
  if(!container)return;
  const row=document.createElement("div");row.className="rg-diagnostic-fact";
  const a=document.createElement("span");a.textContent=label;const b=document.createElement("b");b.textContent=val||"Não informado";
  row.append(a,b);container.appendChild(row);
 }
 function diagnostic(){
  const {p,v}=profileData();if(!p)return;
  const items=fields(v),completed=items.filter(x=>x.valid).length,completion=percent(completed,items.length),f=finance(v),work=steps(p),docs=(p.docs||[]).filter(Boolean).length,docTotal=(p.docs||[]).length;
  updateRing("rgDiagPersonalRing","rgDiagPersonalValue",completion);
  if($("rgDiagPersonalStatus"))$("rgDiagPersonalStatus").textContent=completed===items.length?"Dados principais preenchidos":completed?"Cadastro em andamento":"Cadastro inicial";
  if($("rgDiagPersonalText"))$("rgDiagPersonalText").textContent=completed+" de "+items.length+" campos principais preenchidos.";
  if($("rgDiagPersonalBreakdown"))$("rgDiagPersonalBreakdown").innerHTML=items.map(x=>'<div><span>'+esc(x.label)+'</span><i class="'+(x.valid?"ok":"missing")+'"></i></div>').join("");
  const country=value(v,"targetCountry"),goal=value(v,"mainGoal"),profession=value(v,"profession");
  const routeConfigured=!!(country&&goal&&!/definir rota/i.test(goal)&&profession);
  if($("rgDiagRouteStatus"))$("rgDiagRouteStatus").textContent=routeConfigured?"Dados básicos da rota cadastrados":"Dados insuficientes para analisar a rota";
  if($("rgDiagRouteText"))$("rgDiagRouteText").textContent=routeConfigured?"Destino, objetivo e ocupação informados. A compatibilidade ainda precisa ser conferida nos critérios oficiais da rota escolhida.":"Informe destino, objetivo migratório e profissão para iniciar a análise. Não há classificação de elegibilidade automática.";
  const routeFacts=$("rgDiagRouteFacts");if(routeFacts){routeFacts.replaceChildren();appendFact(routeFacts,"Destino",country);appendFact(routeFacts,"Objetivo",goal);appendFact(routeFacts,"Profissão / área",profession);}
  if($("rgDiagFinanceStatus"))$("rgDiagFinanceStatus").textContent=f.configured?"Dados financeiros cadastrados":"Dados não cadastrados";
  if($("rgDiagFinanceText"))$("rgDiagFinanceText").textContent=f.configured?"Resumo calculado exclusivamente a partir dos valores que você informou.":"Informe renda, despesas, meta e reserva para visualizar seu cenário.";
  const financeFacts=$("rgDiagFinanceFacts");if(financeFacts){financeFacts.replaceChildren();appendFact(financeFacts,"Renda mensal informada",f.income>0?getMoney(f.income):"Não informada");appendFact(financeFacts,"Despesas mensais informadas",f.expenses>0?getMoney(f.expenses):"Não informadas");appendFact(financeFacts,"Saldo mensal calculado",f.income>0||f.expenses>0?getMoney(f.surplus):"Não calculado");appendFact(financeFacts,"Reserva informada",f.saved>0?getMoney(f.saved):"Não informada");}
  if($("rgDiagOverallValue"))$("rgDiagOverallValue").textContent=completion+"%";
  if($("rgDiagOverallBar"))$("rgDiagOverallBar").style.width=completion+"%";
  if($("rgDiagOverallText"))$("rgDiagOverallText").textContent=completed+" de "+items.length+" informações principais registradas. "+docs+" de "+docTotal+" itens documentais marcados no checklist.";
  const missing=items.filter(x=>!x.valid);
  const attention=[...missing.map(x=>({label:x.label,detail:"Ainda não informado no perfil.",tab:x.tab}))];
  if(!f.configured)attention.push({label:"Planejamento financeiro",detail:"Cadastre renda, despesas e reserva para estimar sua capacidade financeira.",tab:"financas"});
  if(docs===0)attention.push({label:"Checklist de documentos",detail:"Nenhum documento foi marcado como organizado no checklist.",tab:"documentos"});
  if($("rgDiagAttentionList"))$("rgDiagAttentionList").innerHTML=attention.length?attention.slice(0,7).map(x=>'<button type="button" class="rg-diagnostic-attention-row" data-rg-open="'+x.tab+'"><span>⚠</span><div><b>'+esc(x.label)+'</b><small>'+esc(x.detail)+'</small></div><i>›</i></button>').join(""):'<p>Os campos principais estão preenchidos. Revise os documentos e confira os requisitos oficiais da rota escolhida.</p>';
  const strengths=[];
  if(value(v,"originCountry"))strengths.push("País de origem registrado: "+value(v,"originCountry"));
  if(country)strengths.push("Destino definido: "+country);
  if(goal&&!/definir rota/i.test(goal))strengths.push("Objetivo migratório registrado");
  if(profession)strengths.push("Profissão ou área de atuação informada");
  if(docs>0)strengths.push(docs+" itens do checklist documental marcados");
  if($("rgDiagStrengths"))$("rgDiagStrengths").innerHTML=strengths.length?strengths.map(x=>'<div>✓ <span>'+esc(x)+'</span></div>').join(""):'<p>As informações registradas aparecerão aqui conforme você preencher seu perfil.</p>';
  const actions=attention.slice(0,4);
  if(routeConfigured&&actions.length<4)actions.push({label:"Conferir requisitos oficiais da rota",detail:"Consultar fontes oficiais para o país e programa selecionados.",tab:"paises"});
  if($("rgDiagNextActions"))$("rgDiagNextActions").innerHTML=actions.length?actions.map((x,i)=>'<button type="button" data-rg-open="'+x.tab+'"><i>'+(i+1)+'</i><span><b>'+esc(x.label)+'</b><small>'+esc(x.detail)+'</small></span>→</button>').join(""):'<p>Perfil principal preenchido. Próximo passo: verificar a rota escolhida em fontes oficiais.</p>';
 }
 function renderAll(){try{dashboard();diagnostic()}catch(error){console.error("Rota Global dashboard/diagnostic rendering failed",error)}}
 function wrap(name){
  const original=window[name];if(typeof original!=="function"||original.__rgDashboardWrapped)return;
  const wrapped=function(...args){const result=original.apply(this,args);renderAll();return result;};
  wrapped.__rgDashboardWrapped=true;window[name]=wrapped;
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initialize,{once:true});else initialize();
 ["loadProfile","calculate","syncFromForm","switchProfile"].forEach(wrap);
 window.rgRenderAllScreens=renderAll;
})();