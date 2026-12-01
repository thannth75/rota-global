/* Rota Global — navegação contextual das telas principais */
(()=> {
 const groups={
  onboarding:[["Perfil pessoal","onboarding"],["Meu plano","perfil"],["Diagnóstico","diagnostico"],["Minha rota","timeline"]],
  diagnostico:[["Visão geral","diagnostico"],["Meu plano","perfil"],["Documentos","documentos"],["Minha rota","timeline"]],
  simulador:[["Custos da mudança","simulador"],["Orçamento","financas"],["Minha rota","timeline"]],
  painel:[["Visão geral","painel"],["Meu plano","perfil"],["Minha rota","timeline"],["Documentos","documentos"]],
  paisDetalhe:[["Ficha do destino","paisDetalhe"],["Todos os países","paises"],["Comparar países","compararPaises"],["Atlas global","atlasglobal"]],
  paises:[["Todos os países","paises"],["Atlas global","atlasglobal"],["Comparar países","compararPaises"],["Comparar cidades","cidades"]],
  atlasglobal:[["Visão geral","atlasglobal"],["Explorar países","paises"],["Comparar países","compararPaises"]],
  compararPaises:[["Comparação","compararPaises"],["Explorar países","paises"],["Comparar cidades","cidades"]],
  cidades:[["Comparação de cidades","cidades"],["Comparar países","compararPaises"],["Planejamento financeiro","financas"]],
  financas:[["Orçamento","financas"],["Dívidas","dividas"],["Simulador de custos","planoacao"]],
  planoacao:[["Simulador e plano","planoacao"],["Orçamento","financas"],["Minha rota","timeline"]],
  centraltrabalho:[["Oportunidades","centraltrabalho"],["Vagas salvas","empregos"],["Rotas prioritárias","rotasprioritarias"],["Entrevista","entrevista"]],
  timeline:[["Minha rota","timeline"],["Progresso","jornada"],["Plano de ação","planoacao"],["Documentos","documentos"]],
  familia:[["Família","familia"],["Saúde da família","saudefamilia"],["Instalação","instalacao"]],
  documentos:[["Checklist","documentos"],["Validade","validades"],["Backup","backup"]],
  ingles:[["Idiomas","ingles"],["Entrevista","entrevista"],["Adaptação","adaptacao"]],
  atendimento:[["Apoio e benefícios","atendimento"],["Links oficiais","sites"],["Atualizações","updates"]],
  updates:[["Notificações","updates"],["Verificador","radar"],["Validades","validades"]],
  backup:[["Dados e backup","backup"],["Segurança","seguranca"],["Meu plano","perfil"]],
  configuracoes:[["Geral","configuracoes"],["Conta","perfil"],["Segurança","seguranca"],["Privacidade","backup"],["Notificações","updates"],["Ajuda","atendimento"]],
  perfil:[["Conta e perfil","perfil"],["Segurança","seguranca"],["Dados e backup","backup"],["Ajuda","atendimento"]]
 };
 const icons={onboarding:"☷",paisDetalhe:"◎",diagnostico:"▥",simulador:"▦",painel:"⌂",paises:"◎",atlasglobal:"◎",compararPaises:"⚖",cidades:"▦",financas:"▤",planoacao:"▦",centraltrabalho:"▣",timeline:"◷",familia:"♧",documentos:"▧",ingles:"◇",atendimento:"♡",updates:"♢",backup:"☁",perfil:"◉"};
 const title=document.querySelector(".page-heading");
 if(!title)return;
 let bar=document.getElementById("rgScreenSubnav");
 if(!bar){bar=document.createElement("div");bar.id="rgScreenSubnav";bar.className="rg-screen-subnav";bar.setAttribute("aria-label","Navegação desta área");title.insertAdjacentElement("afterend",bar);}
 function render(id){
  document.body.classList.toggle("rg-onboarding-active",id==="onboarding");
  const data=groups[id]||[];
  bar.replaceChildren();
  data.forEach(([label,target])=>{
   const b=document.createElement("button");b.type="button";b.textContent=label;
   if(target===id)b.setAttribute("aria-current","page");
   b.addEventListener("click",()=>{if(typeof window.openTab==="function")window.openTab(target);});
   bar.appendChild(b);
  });
  const h=document.getElementById("pageTitle");
  if(h&&icons[id]&&!h.dataset.rgIcon){h.dataset.rgIcon="1";h.insertAdjacentHTML("afterbegin",'<span class="rg-page-icon" aria-hidden="true"></span>');}
  const icon=h&&h.querySelector(".rg-page-icon");if(icon)icon.textContent=icons[id]||"";
 }
 const original=window.openTab;
 if(typeof original==="function"&&!original.__rgWrapped){
  const wrapped=function(id,b){const result=original.call(this,id,b);render(id);return result;};
  wrapped.__rgWrapped=true;window.openTab=wrapped;
 }
 const active=document.querySelector("section.active-section");
 if(active)render(active.id);
})();
