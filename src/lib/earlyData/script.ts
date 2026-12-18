/**
 * lib/earlyData/script.ts — The script that sends a page's first requests before its JavaScript has loaded.
 *
 * It is placed in the page head (app/layout.tsx), so it runs as soon as the HTML arrives. For the signed-in
 * visitor on a page listed in rules.ts it starts that page's requests straight away, with the same headers the
 * API client would send, and keeps the answers in `window.__ccEarly` for the API client to hand over (store.ts).
 * It does nothing for visitors who are not signed in, on other pages, or if anything at all goes wrong: the page
 * then asks for its data the usual way.
 */

import type { SessionFlagRole } from "../../utils/sessionFlags.ts";
import type { EarlyRule } from "./rules.ts";

export interface EarlyDataConfig {
  /** The API's origin, with no trailing slash: the page's own requests are built from the same string. */
  apiBase: string;
  /** Token mode (see utils/sessionMode.ts): no cookie, the stored token is sent as a Bearer header. */
  tokenMode: boolean;
  /** localStorage keys that hold each role's token in token mode. */
  tokenKeys: Record<SessionFlagRole, string>;
  /** Names of the readable "signed in" cookies. */
  flagCookies: Record<SessionFlagRole, string>;
  rules: EarlyRule[];
}

/** The inline script's source. The configuration is embedded as JSON with `<` escaped, so it cannot close the tag. */
export function buildEarlyDataScript(config: EarlyDataConfig): string {
  const embedded = JSON.stringify({ api: config.apiBase, tm: config.tokenMode, tk: config.tokenKeys, fc: config.flagCookies, rules: config.rules }).replace(/</g, "\\u003c");
  return `(function(c){try{
var path=location.pathname,store={};
c.rules.forEach(function(r){
var m=new RegExp(r.pattern).exec(path);
if(!m||(r.skipWithQuery&&location.search))return;
var flag=c.fc[r.role]+"=";
if(document.cookie.split("; ").every(function(k){return k.indexOf(flag)!==0}))return;
var headers={Accept:"application/json"};
if(c.tm){var token=localStorage.getItem(c.tk[r.role]);if(!token)return;headers.Authorization="Bearer "+token}else{headers["X-Session-Mode"]="cookie"}
r.requests.forEach(function(q){
var plain=typeof q==="string";
if(!plain&&sessionStorage.getItem(q.skipIfSession))return;
var url=c.api+(plain?q:q.path).replace("$1",m[1]||"");
if(store[url])return;
var entry={at:Date.now()};
entry.p=fetch(url,{headers:headers,credentials:c.tm?"omit":"include"}).then(function(res){return res.text().then(function(text){var h={};res.headers.forEach(function(v,k){h[k]=v});return{status:res.status,statusText:res.statusText,headers:h,text:text}})});
entry.p.catch(function(){});
store[url]=entry});
});
window.__ccEarly=store}catch(e){}})(${embedded});`;
}
