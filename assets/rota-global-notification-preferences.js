/* Rota Global — preferências de alertas guardadas no perfil atual */
(()=> {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const keys=["documents","route","work","benefits","official"];
 const active=()=>typeof window.active==="function"?window.active():null;
 function read(){
  const p=active(),raw=p?.values?.rgNotificationPreferencesJson||$("#rgNotificationPreferencesJson")?.value||"{}";
  try{const value=JSON.parse(raw);return value&&typeof value==="object"?value:{};}catch(e){return{};}
 }
 function render(){
  const root=$("#rgSettingsGrid")||$("#configuracoes");
  if(!$("#rgNotificationPreferencesJson"))return;
  const state=read();
  document.querySelectorAll("[data-rg-notify-pref]").forEach(input=>{const key=input.dataset.rgNotifyPref;if(document.activeElement!==input)input.checked=state[key]===true;});
 }
 function persist(){
  const value={};document.querySelectorAll("[data-rg-notify-pref]").forEach(input=>{value[input.dataset.rgNotifyPref]=input.checked;});
  const json=JSON.stringify(value),hidden=$("#rgNotificationPreferencesJson");if(hidden)hidden.value=json;
  const p=active();if(p){p.values=p.values||{};p.values.rgNotificationPreferencesJson=json;if(typeof window.saveState==="function")window.saveState();}
  const status=$("#rgNotificationPreferencesStatus");if(status)status.textContent="Preferências salvas neste perfil.";
 }
 function init(){
  if(!$("#rgNotificationPreferencesJson"))return;
  document.querySelectorAll("[data-rg-notify-pref]").forEach(input=>input.addEventListener("change",persist));
  const original=window.loadProfile;
  if(typeof original==="function"&&!original.__rgPreferencesWrapped){const wrapped=function(...args){const result=original.apply(this,args);render();return result;};wrapped.__rgPreferencesWrapped=true;window.loadProfile=wrapped;}
  render();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.renderRotaNotificationPreferences=render;
})();
