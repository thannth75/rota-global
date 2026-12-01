/* Rota Global — fichas de país montadas exclusivamente dos dossiês existentes */
(()=> {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const safe=(s)=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const tabs=[["overview","Visão geral"],["routes","Rotas migratórias"],["work","Trabalho"],["cost","Custo de vida"],["health","Saúde"],["education","Educação"],["housing","Moradia"],["safety","Segurança"],["family","Família"],["tax","Impostos"],["attention","Pontos de atenção"],["sources","Fontes oficiais"]];
 const tabCopy={
  work:"O dossiê não contém dados estruturados suficientes sobre mercado de trabalho, salários e elegibilidade offshore para este destino. Essa análise deve ser adicionada com fontes públicas e data de verificação.",
  cost:"Não há uma base de custos por cidade, perfil familiar e moeda normalizada cadastrada neste dossiê. Não será exibido um valor médio estimado sem fonte e período comparáveis.",
  health:"A cobertura de saúde, carências, custos e elegibilidade de dependentes ainda precisa de fontes oficiais específicas para o status migratório escolhido.",
  education:"Não há informação estruturada suficiente sobre matrícula escolar, idade de ingresso, custos, creche ou reconhecimento de estudos para este destino.",
  housing:"Não há dados comparáveis de aluguel familiar, caução, comprovação de renda ou instalação cadastrados neste dossiê.",
  safety:"Não há indicadores oficiais de segurança por cidade/bairro e período comparável cadastrados nesta ficha.",
  tax:"Não há cálculo tributário ou informação fiscal estruturada para este país e perfil familiar. Não estime renda líquida sem cidade, salário, situação familiar e regras fiscais aplicáveis."
 };
 let dossierMap=new Map(),selectedCode="";
 function parseDossier(article){
  const children=[...article.children],sections={routes:[],family:[],attention:[]},links=$$(".atlas-links a",article);
  let summary="";
  const intro=children.find(x=>x.tagName==="P");if(intro)summary=intro.textContent.trim();
  for(let i=0;i<children.length;i++){
   const item=children[i];if(item.tagName!=="H4")continue;
   const heading=item.textContent.trim().toLocaleLowerCase("pt-BR");
   let key=heading.includes("rota")?"routes":heading.includes("família")?"family":heading.includes("atenção")?"attention":null;
   if(!key)continue;
   for(let j=i+1;j<children.length&&children[j].tagName!=="H4"&&!children[j].classList.contains("atlas-links");j++){
    if(["UL","OL","P"].includes(children[j].tagName))sections[key].push(children[j].cloneNode(true));
   }
  }
  return {title:article.querySelector("h3")?.textContent.trim()||article.dataset.name||article.dataset.code,status:article.querySelector(".atlas-status")?.textContent.trim()||"Estado da fonte não informado",summary,sections,links:links.map(a=>({label:a.textContent.trim(),href:a.href}))};
 }
 function card(title,description,content){
  const article=document.createElement("article");article.className="card rg-country-dossier-card";
  const h=document.createElement("h2");h.textContent=title;article.append(h);
  if(description){const p=document.createElement("p");p.className="muted";p.textContent=description;article.append(p);}
  if(content)article.append(content);
  return article;
 }
 function pendingCard(key){
  const box=document.createElement("div");box.className="rg-country-data-pending";
  const tag=document.createElement("span");tag.className="rg-country-data-pending-tag";tag.textContent="Informação pendente de validação";
  const p=document.createElement("p");p.textContent=tabCopy[key]||"Esta informação ainda não está estruturada no dossiê selecionado.";
  box.append(tag,p);return box;
 }
 function buildSources(dossier){
  const list=document.createElement("div");list.className="rg-country-source-list";
  if(!dossier.links.length){list.append(pendingCard("sources"));return list;}
  dossier.links.forEach(link=>{const a=document.createElement("a");a.href=link.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=link.label+" ↗";list.append(a);});
  const note=document.createElement("p");note.className="muted";note.textContent="Os links vêm do dossiê já cadastrado. Abra cada fonte e confirme a vigência antes de aplicar a regra ao seu caso.";list.append(note);
  return list;
 }
 function buildOverview(dossier){
  const grid=document.createElement("div");grid.className="rg-country-overview-grid";
  const summary=document.createElement("article");summary.className="card rg-country-dossier-card";summary.append(Object.assign(document.createElement("h2"),{textContent:"Sobre o destino"}));summary.append(Object.assign(document.createElement("p"),{textContent:dossier.summary||"Resumo do país ainda não cadastrado."}));grid.append(summary);
  ["routes","family","attention"].forEach(key=>{const content=document.createElement("div");const items=dossier.sections[key]||[];items.forEach(node=>content.append(node.cloneNode(true)));if(!items.length)content.append(pendingCard(key));const labels={routes:"Rotas migratórias principais",family:"Família e dependentes",attention:"Pontos de atenção"};grid.append(card(labels[key],null,content));});
  return grid;
 }
 function renderTab(key,dossier,body){
  body.replaceChildren();
  if(key==="overview"){body.append(buildOverview(dossier));return;}
  if(key==="routes"||key==="family"||key==="attention"){
   const content=document.createElement("div");(dossier.sections[key]||[]).forEach(x=>content.append(x.cloneNode(true)));
   if(!content.childNodes.length)content.append(pendingCard(key));
   const labels={routes:"Rotas migratórias",family:"Família e dependentes",attention:"Pontos de atenção"};
   body.append(card(labels[key], "Conteúdo extraído do dossiê do Atlas Global. A data de consulta da fonte está indicada na identificação do país.",content));return;
  }
  if(key==="sources"){body.append(card("Links governamentais e fontes primárias","Fontes listadas no dossiê original.",buildSources(dossier)));return;}
  const labels={work:"Trabalho e oportunidades",cost:"Custo de vida",health:"Saúde",education:"Educação",housing:"Moradia",safety:"Segurança",tax:"Impostos"};
  body.append(card(labels[key]||"Informações do destino","Esta área só será preenchida quando houver dados comparáveis e fonte primária conferida.",pendingCard(key)));
 }
 function openCountry(code){
  const dossier=dossierMap.get(code)||(()=>{const item=typeof atlasCountries!=="undefined"?atlasCountries.find(x=>x[0]===code):null;return item?{title:item[1],status:"Pesquisa oficial pendente · nenhuma análise estruturada cadastrada",summary:"Esta jurisdição está indexada no Atlas Global, mas ainda não possui um dossiê com regras, rotas, custos e direitos familiares verificados. A ficha permanecerá pendente até a pesquisa em fontes governamentais primárias.",sections:{routes:[],family:[],attention:[]},links:[]}:null;})();if(!dossier)return;
  selectedCode=code;
  const select=$("#rgCountryDetailSelect"),name=$("#rgCountryDetailName"),summary=$("#rgCountryDetailSummary"),state=$("#rgCountryDetailState"),tabsRoot=$("#rgCountryDetailTabs"),body=$("#rgCountryDetailBody");
  if(select)select.value=code;
  if(name)name.textContent=dossier.title;
  if(summary)summary.textContent=dossier.summary||"Resumo ainda não cadastrado.";
  if(state)state.textContent=dossier.status;
  if(tabsRoot){
   tabsRoot.replaceChildren();
   tabs.forEach(([key,label],i)=>{const b=document.createElement("button");b.type="button";b.className="rg-country-detail-tab"+(i===0?" active":"");b.textContent=label;b.setAttribute("role","tab");b.setAttribute("aria-selected",String(i===0));b.addEventListener("click",()=>{tabsRoot.querySelectorAll("button").forEach(x=>{x.classList.remove("active");x.setAttribute("aria-selected","false");});b.classList.add("active");b.setAttribute("aria-selected","true");renderTab(key,dossier,body);});tabsRoot.append(b);});
  }
  renderTab("overview",dossier,body);
 }
 function init(){
  const section=$("#paisDetalhe"),select=$("#rgCountryDetailSelect"),body=$("#rgCountryDetailBody");if(!section||!select||!body)return;
  const articles=$("#atlasglobal .atlas-country[data-code]");articles.forEach(article=>dossierMap.set(article.dataset.code,parseDossier(article)));
  select.replaceChildren();
  if(typeof atlasCountries!=="undefined"){
   atlasCountries.forEach(([code,name])=>{const option=document.createElement("option");option.value=code;option.textContent=name+" · "+(dossierMap.has(code)?"dossiê cadastrado":"pesquisa pendente");select.append(option);});
  }else{
   dossierMap.forEach((d,code)=>{const option=document.createElement("option");option.value=code;option.textContent=d.title;select.append(option);});
  }
  select.addEventListener("change",()=>openCountry(select.value));
  if(!select.options.length){body.textContent="O índice de jurisdições não está disponível.";return;}
  const target=$("#targetCountry")?.value?.toLocaleLowerCase("pt-BR")||"";
  const preferred=[...select.options].find(o=>o.textContent.toLocaleLowerCase("pt-BR").includes(target))?.value;
  openCountry(preferred||"CA"||select.options[0].value);
  const syncProfileCountry=()=>{const value=$("#targetCountry")?.value?.toLocaleLowerCase("pt-BR")||"";const option=[...select.options].find(o=>o.textContent.toLocaleLowerCase("pt-BR").includes(value));if(option)openCountry(option.value);};
  $("#targetCountry")?.addEventListener("change",syncProfileCountry);
  const originalLoadProfile=window.loadProfile;
  if(typeof originalLoadProfile==="function"&&!originalLoadProfile.__rgCountryWrapped){const wrapped=function(...args){const result=originalLoadProfile.apply(this,args);syncProfileCountry();return result;};wrapped.__rgCountryWrapped=true;window.loadProfile=wrapped;}
  window.openAtlasCountry=(code)=>{if(select.querySelector('option[value="'+code+'"]')){openTab("paisDetalhe");openCountry(code);}else{openTab("paisDetalhe");}};
  const codes={"🇨🇦":"CA","🇺🇸":"US","🇵🇹":"PT","🇪🇸":"ES","🇦🇺":"AU","🇳🇿":"NZ","🇮🇪":"IE"};
  const cards=$$("#rgCountryDirectory > .country-card");
  cards.forEach(country=>{
   if(country.querySelector(".rg-country-detail-link"))return;
   const flag=Object.keys(codes).find(f=>country.querySelector("h3")?.textContent.includes(f));const code=flag?codes[flag]:null;
   if(!code||!dossierMap.has(code))return;
   const b=document.createElement("button");b.type="button";b.className="rg-country-detail-link";b.textContent="Ver detalhes do país →";b.addEventListener("click",()=>{openTab("paisDetalhe");openCountry(code);});country.append(b);
  });
  const focusCards=$$("#atlasglobal .rg-focus-card");
  focusCards.forEach(focus=>{
   const title=focus.querySelector("b")?.textContent||"",entry=[...dossierMap.entries()].find(([,d])=>d.title.toLocaleLowerCase("pt-BR").includes(title.toLocaleLowerCase("pt-BR")));
   if(!entry)return;const link=focus.querySelector("a");if(link){link.textContent="Abrir dossiê →";link.onclick=(event)=>{event.preventDefault();openTab("paisDetalhe");openCountry(entry[0]);};}
  });
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.openRotaCountryDossier=(code)=>openCountry(code);
})();
