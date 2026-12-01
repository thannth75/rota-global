/* Rota Global — catálogo de apoio e benefícios com fontes oficiais verificadas */
(()=> {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const categories=[
  ["all","Visão geral"],["scholarships","Bolsas de estudo"],["immigration","Apoio à imigração"],["social","Benefícios sociais"],["installation","Auxílios de instalação"],["integration","Programas de integração"],["health","Saúde"],["discounts","Descontos e incentivos"]
 ];
 const checkedOn="01/12/2026";
 const data={
  CA:[
   {id:"cgrsd",category:"scholarships",title:"Canada Graduate Research Scholarship — Doctoral (CGRS D)",provider:"Agências federais de pesquisa do Canadá",status:"Competição de outubro/2026 encerrada",kind:"closed",summary:"A página oficial informa apoio de CAD 40.000 por ano por até 3 anos para pesquisa de doutorado. O prazo da competição de outubro de 2026 já passou.",eligibility:"Candidatos internacionais podem ser elegíveis sob condições específicas: devem estar matriculados em um programa de doutorado em uma instituição canadense elegível até a data-limite. A agência e a instituição definem o processo e o prazo aplicável.",action:"Conferir critérios e próxima competição",url:"https://sshrc-crsh.canada.ca/en/funding/opportunities/canada-graduate-research-scholarships/doctoral-program.aspx",domain:"sshrc-crsh.canada.ca"},
   {id:"pearson",category:"scholarships",title:"Lester B. Pearson International Scholarship",provider:"University of Toronto",status:"Inscrições para setembro/2027 encerradas",kind:"closed",summary:"A bolsa publicada pela universidade cobre tuition, livros, taxas incidentais e residência por 4 anos. O prazo da candidatura para entrada em setembro de 2027 foi 6 de novembro de 2026.",eligibility:"Destinada a estudantes internacionais no último ano do ensino médio em 2026/2027 ou graduados a partir de junho de 2026. Exige indicação da escola; a indicação para 2027 teve prazo em 9 de outubro de 2026.",action:"Consultar critérios da próxima edição",url:"https://future.utoronto.ca/pearson-scholarships",domain:"future.utoronto.ca"},
   {id:"mitacs",category:"scholarships",title:"Mitacs Globalink Research Internship",provider:"Mitacs e universidades parceiras",status:"Chamada Summer 2027 encerrada",kind:"closed",summary:"Programa competitivo de estágio de pesquisa de 12 semanas para estudantes de graduação em países e instituições parceiros. A página oficial informa que a chamada Summer 2027 foi encerrada e não recebe novas inscrições.",eligibility:"A elegibilidade depende do país, da instituição de origem e do parceiro local. Consulte a lista oficial de universidades elegíveis para a coorte do Brasil antes de considerar qualquer candidatura.",action:"Ver estado da próxima chamada e instituições",url:"https://www.mitacs.ca/our-programs/globalink-research-internship-students/",domain:"mitacs.ca"},
   {id:"prearrival",category:"immigration",title:"IRCC — serviços gratuitos antes da chegada",provider:"Immigration, Refugees and Citizenship Canada",status:"Disponível para perfis aprovados elegíveis",kind:"conditional",summary:"Serviços online gratuitos ajudam a preparar a mudança e podem conectar a pessoa a organizações locais após a chegada. O registro exige comprovação da elegibilidade.",eligibility:"Em regra, a solicitação de residência permanente precisa ter sido aprovada, a pessoa deve estar fora do Canadá e possuir um dos documentos listados pelo IRCC. Visitantes, estudantes internacionais e trabalhadores temporários não são elegíveis para este serviço específico.",action:"Verificar elegibilidade e registrar-se",url:"https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/pre-arrival-services/eligibility.html",domain:"canada.ca"},
   {id:"settlement",category:"immigration",title:"IRCC — serviços gratuitos para recém-chegados",provider:"Immigration, Refugees and Citizenship Canada",status:"Elegibilidade depende do status migratório",kind:"conditional",summary:"O serviço oficial localiza organizações financiadas pelo governo que oferecem orientação de integração e outros apoios a recém-chegados elegíveis.",eligibility:"A elegibilidade depende da categoria migratória. Para residentes permanentes da classe econômica, desde 1º de abril de 2026 há limite de até 6 anos após a obtenção da residência; a partir de 1º de abril de 2027 o limite passa a até 5 anos. Regras específicas também alcançam cônjuge e dependentes incluídos na mesma aplicação.",action:"Consultar elegibilidade e encontrar serviços",url:"https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/newcomer-services/eligibility.html",domain:"canada.ca"},
   {id:"ccB",category:"social",title:"Canada Child Benefit (CCB)",provider:"Canada Revenue Agency",status:"Benefício condicionado à residência e ao status",kind:"conditional",summary:"Benefício mensal não tributável para famílias elegíveis com crianças menores de 18 anos. O valor e a elegibilidade dependem da renda familiar, da situação fiscal e de outros critérios da CRA.",eligibility:"Entre os requisitos estão morar com a criança, ser principalmente responsável pelos cuidados, ser residente do Canadá para fins fiscais e possuir um dos status aceitos. Residentes temporários podem precisar ter vivido no Canadá durante os 18 meses anteriores e possuir permissão válida no 19º mês, além dos demais critérios.",action:"Ver todos os critérios oficiais",url:"https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4114/canada-child-benefit.html",domain:"canada.ca"},
   {id:"health",category:"health",title:"Cobertura pública de saúde",provider:"Health Canada e províncias/territórios",status:"Elegibilidade definida por província ou território",kind:"conditional",summary:"O sistema público de saúde não significa cobertura imediata e idêntica para todos os recém-chegados. Cada província ou território determina quem é residente elegível e como a inscrição e a renovação funcionam.",eligibility:"É necessário registrar-se no plano público da província ou território e continuar cumprindo as regras locais de residência e renovação. Serviços cobertos e eventuais períodos de espera variam conforme a jurisdição.",action:"Consultar cobertura e regras oficiais",url:"https://www.canada.ca/en/health-canada/services/health-care-system/canada-health-care-system/canada-health-act/how-publicly-funded-coverage-works.html",domain:"canada.ca"},
   {id:"linc",category:"integration",title:"LINC / CLIC — aulas de inglês e francês",provider:"Immigration, Refugees and Citizenship Canada",status:"Gratuito para pessoas elegíveis",kind:"conditional",summary:"Aulas financiadas pelo governo ajudam adultos recém-chegados a desenvolver inglês ou francês. Há opções presenciais e online, com avaliação de idioma antes da matrícula.",eligibility:"O programa federal é destinado a residentes permanentes e pessoas protegidas. Pessoas temporárias ou estudantes devem conferir alternativas próprias da província ou território.",action:"Ver aulas e elegibilidade",url:"https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/language-skills/classes.html",domain:"canada.ca"},
   {id:"work-prearrival",category:"installation",title:"Preparação para o mercado de trabalho antes da chegada",provider:"IRCC — serviços de pré-chegada",status:"Disponível dentro dos serviços de pré-chegada elegíveis",kind:"conditional",summary:"Programas online apoiam busca de emprego, currículo, preparação para entrevistas, reconhecimento de credenciais e conexões profissionais.",eligibility:"A oferta é apresentada pelo IRCC como parte dos serviços de pré-chegada. Verifique primeiro a elegibilidade de pré-chegada e as condições de cada prestador ou programa.",action:"Consultar programas de preparação profissional",url:"https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/pre-arrival-services/prepare-work.html",domain:"canada.ca"},
   {id:"installation",category:"installation",title:"Orientação de instalação e adaptação",provider:"IRCC — Settling in Canada",status:"Serviço de orientação e encaminhamento",kind:"available",summary:"O portal oficial reúne orientações sobre moradia, educação, saúde, transporte, documentos e adaptação para pessoas que se estabelecem no Canadá.",eligibility:"O material informativo pode ser consultado publicamente. Serviços personalizados e encaminhamentos gratuitos podem exigir critérios específicos de status e de elegibilidade.",action:"Abrir guia oficial de instalação",url:"https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada.html",domain:"canada.ca"},
   {id:"discounts",category:"discounts",title:"Descontos e incentivos provinciais ou municipais",provider:"Províncias, territórios e municípios",status:"Pesquisa local pendente",kind:"pending",summary:"Não foi identificado um programa nacional de descontos aplicável de forma geral a todos os recém-chegados. Incentivos locais podem depender da cidade, província, renda, idade e status migratório.",eligibility:"Não presuma desconto, auxílio financeiro ou reembolso. A pesquisa precisa ser feita para a província e o município de destino, usando o portal público responsável.",action:"Consultar a página oficial de instalação",url:"https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada.html",domain:"canada.ca"}
  ]
 };
 const names={CA:"Canadá",US:"Estados Unidos",PT:"Portugal",AU:"Austrália",IE:"Irlanda",NZ:"Nova Zelândia",DE:"Alemanha",ES:"Espanha"};
 let activeCategory="all";
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
 function renderMetrics(items){
  const root=$("#rgBenefitsMetrics");if(!root)return;root.replaceChildren();
  const count=(kind)=>items.filter(x=>x.kind===kind).length;
  const metrics=[["▤","Recursos com fonte",String(items.length),"Itens catalogados nesta ficha"],["◷","Chamadas encerradas",String(count("closed")),"Prazos de inscrição já terminados"],["◎","Elegibilidade específica",String(count("conditional")),"Dependem de status ou critérios"],["✓","Última verificação",checkedOn,"Conferência de fontes primárias"]];
  metrics.forEach(([icon,label,value,note])=>{const box=el("article","rg-benefits-metric");const top=el("div","rg-benefits-metric-top");top.append(el("span","rg-benefits-icon",icon),el("b","",label));box.append(top,el("strong","",value),el("small","",note));root.append(box);});
 }
 function renderCategories(items){
  const root=$("#rgBenefitsCategories");if(!root)return;root.replaceChildren();
  categories.forEach(([key,label])=>{const b=el("button","rg-benefit-category"+(activeCategory===key?" active":""),label);b.type="button";const count=key==="all"?items.length:items.filter(x=>x.category===key).length;b.append(el("span","rg-benefit-category-count",String(count)));b.addEventListener("click",()=>{activeCategory=key;render();});root.append(b);});
 }
 function card(item){
  const box=el("article","rg-benefit-card rg-benefit-"+item.kind);
  const top=el("div","rg-benefit-card-top");top.append(el("span","rg-benefit-category-label",categories.find(x=>x[0]===item.category)?.[1]||"Recurso"));top.append(el("span","rg-benefit-status "+item.kind,item.status));
  const body=el("div","rg-benefit-card-body");body.append(el("h3","",item.title),el("p","rg-benefit-provider",item.provider),el("p","",item.summary));
  const eligibility=el("div","rg-benefit-eligibility");eligibility.append(el("b","","Elegibilidade e observações"),el("p","",item.eligibility));
  const action=document.createElement("a");action.href=item.url;action.target="_blank";action.rel="noopener noreferrer";action.className="rg-benefit-source-link";action.textContent=item.action+" ↗";
  const source=el("small","rg-benefit-source","Fonte: "+item.domain+" · Verificado em "+checkedOn);
  body.append(eligibility,action,source);box.append(top,body);return box;
 }
 function render(){
  const country=$("#rgBenefitsCountry")?.value||"CA",items=data[country]||[];
  const status=$("#rgBenefitsStatus"),cards=$("#rgBenefitsCards");
  renderMetrics(items);renderCategories(items);if(!status||!cards)return;
  const search=($("#rgBenefitsSearch")?.value||"").trim().toLocaleLowerCase("pt-BR");
  status.replaceChildren();
  if(!items.length){
   status.append(el("span","rg-benefits-pending-tag","Pesquisa pendente"));
   status.append(el("p","", "Esta ficha ainda não possui programas e critérios específicos conferidos para "+(names[country]||country)+". Isso não significa que não existam bolsas ou benefícios; significa que esta área ainda não foi pesquisada e validada."));
   cards.replaceChildren();return;
  }
  status.append(el("span","rg-benefits-verified-tag","Fontes consultadas em "+checkedOn));
  status.append(el("p","", "Conteúdo estruturado para "+(names[country]||country)+". Não representa confirmação individual de elegibilidade nem concessão do recurso."));
  const filtered=items.filter(x=>(activeCategory==="all"||x.category===activeCategory)&&(!search||(x.title+" "+x.provider+" "+x.summary+" "+x.eligibility+" "+x.status).toLocaleLowerCase("pt-BR").includes(search)));
  cards.replaceChildren();
  if(!filtered.length){cards.append(el("p","rg-benefits-empty","Nenhum item desta categoria corresponde à busca."));return;}
  filtered.forEach(item=>cards.append(card(item)));
 }
 function init(){
  const app=$("#rgBenefitsApp");if(!app)return;
  const select=$("#rgBenefitsCountry"),profileCountry=$("#targetCountry");
  if(profileCountry){
   const map={"Canadá":"CA","Estados Unidos":"US","Portugal":"PT","Austrália":"AU","Irlanda":"IE","Nova Zelândia":"NZ","Alemanha":"DE","Espanha":"ES"};
   const current=map[profileCountry.value];if(current&&select?.querySelector('option[value="'+current+'"]'))select.value=current;
   profileCountry.addEventListener("change",()=>{const value=map[profileCountry.value];if(value&&select?.querySelector('option[value="'+value+'"]')){select.value=value;activeCategory="all";render();}});
  }
  select?.addEventListener("change",()=>{activeCategory="all";render();});
  $("#rgBenefitsSearch")?.addEventListener("input",render);
  render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
