// Built by scripts/build.mjs. Edit the files in js/, not this one.
// ==== js/errors.js ====
/* Stockwatch: automatic error reports.
   When something breaks on someone's phone (a script error, a page that can't be shown, an error
   message they were shown, a saved-offline change the database refused), a short report is saved to
   the app_errors table (supabase/sql/error-reports.sql) so you can see it without being told.
   Loaded first, so it catches problems in every other file. Reports wait on the device until someone
   is signed in, and the same problem is only sent once per visit. */
var ERR_KEY = "sw_errors_v1",
  ERR_SEEN = {},
  ERR_SENT = 0,
  ERR_MAX = 25; // per visit, so one broken loop can't flood the table

function errQueue() {
  try {
    return JSON.parse(localStorage.getItem(ERR_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function errSave(q) {
  try {
    localStorage.setItem(ERR_KEY, JSON.stringify(q.slice(-30)));
  } catch (e) {}
}
// kind: "script" | "promise" | "page" | "shown" | "outbox"
function reportError(kind, message, stack) {
  try {
    message = String(message || "Unknown error").slice(0, 1000);
    var key = kind + "|" + message;
    if (ERR_SEEN[key] || ERR_SENT >= ERR_MAX) return;
    ERR_SEEN[key] = 1;
    ERR_SENT++;
    var g = function (n) {
      return typeof window[n] !== "undefined" ? window[n] : null;
    };
    var b = g("biz");
    var q = errQueue();
    q.push({
      kind: kind,
      message: message,
      stack: stack ? String(stack).slice(0, 3000) : null,
      page: g("view"),
      version: typeof appVersion === "function" ? appVersion() : null,
      business_id: b && b.id && !g("DEMO") ? b.id : null,
      role: g("ROLE"),
      online: navigator.onLine !== false,
      path: location.pathname, // never the query or hash: sign-in links carry tokens there
      device: (navigator.userAgent || "").slice(0, 200),
      at: new Date().toISOString(),
    });
    errSave(q);
    setTimeout(sendErrors, 0);
  } catch (e) {
    // reporting must never cause a problem of its own
  }
}
var errSending = false;
async function sendErrors() {
  var u = typeof user !== "undefined" ? user : null;
  if (errSending || !u || (typeof DEMO !== "undefined" && DEMO) || navigator.onLine === false)
    return;
  var q = errQueue();
  if (!q.length || typeof sb === "undefined" || !sb) return;
  errSending = true;
  try {
    var rows = q.map(function (r) {
      var o = Object.assign({}, r);
      o.happened_at = o.at;
      delete o.at;
      return o;
    });
    var res = await sb.from("app_errors").insert(rows);
    // Sent, or the table isn't there yet / refused it: either way don't keep retrying the same rows.
    if (!res || !res.error || !/fetch|network|load failed/i.test(res.error.message || ""))
      errSave(errQueue().slice(q.length));
  } catch (e) {
  } finally {
    errSending = false;
  }
}

window.addEventListener("error", function (e) {
  if (!e || !e.message) return; // a broken image or similar, not a script error
  reportError(
    "script",
    e.message +
      (e.filename ? " (" + e.filename.split("/").pop().split("?")[0] + ":" + e.lineno + ")" : ""),
    e.error && e.error.stack,
  );
});
window.addEventListener("unhandledrejection", function (e) {
  var r = e && e.reason;
  reportError("promise", (r && r.message) || String(r), r && r.stack);
});
window.addEventListener("online", function () {
  sendErrors();
});

;
// ==== supabase-js 2.120.0 ====
var supabase=function(y){function Ie(t,e){var r={};for(var s in t)Object.prototype.hasOwnProperty.call(t,s)&&e.indexOf(s)<0&&(r[s]=t[s]);if(t!=null&&typeof Object.getOwnPropertySymbols=="function")for(var i=0,s=Object.getOwnPropertySymbols(t);i<s.length;i++)e.indexOf(s[i])<0&&Object.prototype.propertyIsEnumerable.call(t,s[i])&&(r[s[i]]=t[s[i]]);return r}function Vr(t,e,r,s){function i(n){return n instanceof r?n:new r(function(a){a(n)})}return new(r||=Promise)(function(n,a){function o(c){try{h(s.next(c))}catch(d){a(d)}}function l(c){try{h(s.throw(c))}catch(d){a(d)}}function h(c){c.done?n(c.value):i(c.value).then(o,l)}h((s=s.apply(t,e||[])).next())})}let zr=t=>t?(...e)=>t(...e):(...e)=>fetch(...e);var $e=class extends Error{constructor(t,e="FunctionsError",r){super(t),this.name=e,this.context=r}toJSON(){return{name:this.name,message:this.message,context:this.context}}},Tt=class extends $e{constructor(t){super("Failed to send a request to the Edge Function","FunctionsFetchError",t)}},Xe=class extends $e{constructor(t){super("Relay Error invoking the Edge Function","FunctionsRelayError",t)}},Qe=class extends $e{constructor(t){super("Edge Function returned a non-2xx status code","FunctionsHttpError",t)}},Ze;(function(t){t.Any="any",t.ApNortheast1="ap-northeast-1",t.ApNortheast2="ap-northeast-2",t.ApSouth1="ap-south-1",t.ApSoutheast1="ap-southeast-1",t.ApSoutheast2="ap-southeast-2",t.CaCentral1="ca-central-1",t.EuCentral1="eu-central-1",t.EuWest1="eu-west-1",t.EuWest2="eu-west-2",t.EuWest3="eu-west-3",t.SaEast1="sa-east-1",t.UsEast1="us-east-1",t.UsWest1="us-west-1",t.UsWest2="us-west-2"})(Ze||={});var Yr=class{constructor(t,{headers:e={},customFetch:r,region:s=Ze.Any}={}){this.url=t,this.headers=e,this.region=s,this.fetch=zr(r)}setAuth(t){this.headers.Authorization=`Bearer ${t}`}invoke(t){return Vr(this,arguments,void 0,function*(e,r={}){var s;let i,n,a;try{let{headers:o,method:l,body:h,signal:c,timeout:d}=r,u={},{region:m}=r;m||=this.region;let w=new URL(`${this.url}/${e}`);m&&m!=="any"&&(u["x-region"]=m,w.searchParams.set("forceFunctionRegion",m));let g,_=!!o&&Object.keys(o).some(vt=>vt.toLowerCase()==="content-type");h&&!_?typeof Blob<"u"&&h instanceof Blob||h instanceof ArrayBuffer?(u["Content-Type"]=h.type||"application/octet-stream",g=h):typeof h=="string"?(u["Content-Type"]="text/plain",g=h):typeof FormData<"u"&&h instanceof FormData?g=h:(u["Content-Type"]="application/json",g=JSON.stringify(h)):g=h&&typeof h!="string"&&!(typeof Blob<"u"&&h instanceof Blob)&&!(h instanceof ArrayBuffer)&&!(typeof FormData<"u"&&h instanceof FormData)?JSON.stringify(h):h;let je=c;d&&(n=new AbortController,i=setTimeout(()=>n.abort(),d),c?(je=n.signal,a=()=>n.abort(),c.addEventListener("abort",a)):je=n.signal);let O=yield this.fetch(w.toString(),{method:l||"POST",headers:Object.assign(Object.assign(Object.assign({},u),this.headers),o),body:g,signal:je}).catch(vt=>{throw new Tt(vt)}),Ce=O.headers.get("x-relay-error");if(Ce&&Ce==="true")throw new Xe(O);if(!O.ok)throw new Qe(O);let W=(O.headers.get("Content-Type")??"text/plain").split(";")[0].trim().toLowerCase(),Kr;return Kr=W==="application/json"?yield O.json():W==="application/octet-stream"||W==="application/pdf"?yield O.blob():W==="text/event-stream"?O:W==="multipart/form-data"?yield O.formData():yield O.text(),{data:Kr,error:null,response:O}}catch(o){return{data:null,error:o,response:o instanceof Qe||o instanceof Xe?o.context:void 0}}finally{i&&clearTimeout(i),a&&((s=r.signal)==null||s.removeEventListener("abort",a))}})}},J=class extends Error{constructor(t){super(t.message),this.name="PostgrestError",this.details=t.details,this.hint=t.hint,this.code=t.code}toJSON(){return{name:this.name,message:this.message,details:this.details,hint:this.hint,code:this.code}}};let Rt=t=>Math.min(1e3*2**t,3e4),Xr=[520,503],At=["GET","HEAD","OPTIONS"];function ge(t){"@babel/helpers - typeof";return ge=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},ge(t)}function Qr(t,e){if(ge(t)!="object"||!t)return t;var r=t[Symbol.toPrimitive];if(r!==void 0){var s=r.call(t,e||"default");if(ge(s)!="object")return s;throw TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(t)}function Zr(t){var e=Qr(t,"string");return ge(e)=="symbol"?e:e+""}function es(t,e,r){return(e=Zr(e))in t?Object.defineProperty(t,e,{value:r,enumerable:!0,configurable:!0,writable:!0}):t[e]=r,t}function Ot(t,e){var r=Object.keys(t);if(Object.getOwnPropertySymbols){var s=Object.getOwnPropertySymbols(t);e&&(s=s.filter(function(i){return Object.getOwnPropertyDescriptor(t,i).enumerable})),r.push.apply(r,s)}return r}function G(t){for(var e=1;e<arguments.length;e++){var r=arguments[e]==null?{}:arguments[e];e%2?Ot(Object(r),!0).forEach(function(s){es(t,s,r[s])}):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(r)):Ot(Object(r)).forEach(function(s){Object.defineProperty(t,s,Object.getOwnPropertyDescriptor(r,s))})}return t}function jt(t,e){return new Promise(r=>{if(e?.aborted){r();return}let s=setTimeout(()=>{e?.removeEventListener("abort",i),r()},t);function i(){clearTimeout(s),r()}e?.addEventListener("abort",i)})}function ts(t,e,r,s){return!(!s||r>=3||!At.includes(t)||!Xr.includes(e))}async function Ct(t,e,r,s){let i=0;for(;;){let n=G({},r.headers);i>0&&(n["X-Retry-Count"]=String(i));let a;try{a=await t(e,{method:r.method,headers:n,body:r.body,signal:r.signal})}catch(o){if(o?.name==="AbortError"||o?.code==="ABORT_ERR"||o?.name==="TimeoutError"&&r.signal?.aborted||!At.includes(r.method))throw o;if(s&&i<3){let l=Rt(i);i++,await jt(l,r.signal);continue}throw o}if(ts(r.method,a.status,i,s)){let o=a.headers?.get("Retry-After")??null,l=o===null?Rt(i):Math.max(0,parseInt(o,10)||0)*1e3;await a.text(),i++,await jt(l,r.signal);continue}return a}}var rs=class{constructor(t){this.shouldThrowOnError=!1,this.retryEnabled=!0,this.method=t.method,this.url=t.url,this.headers=new Headers(t.headers),this.schema=t.schema,this.body=t.body,this.shouldThrowOnError=t.shouldThrowOnError??!1,this.signal=t.signal,this.isMaybeSingle=t.isMaybeSingle??!1,this.shouldStripNulls=t.shouldStripNulls??!1,this.urlLengthLimit=t.urlLengthLimit??8e3,this.retryEnabled=t.retry??!0,t.fetch?this.fetch=t.fetch:this.fetch=fetch}throwOnError(){return this.shouldThrowOnError=!0,this}stripNulls(){if(this.headers.get("Accept")==="text/csv")throw Error("stripNulls() cannot be used with csv()");return this.shouldStripNulls=!0,this}setHeader(t,e){return this.headers=new Headers(this.headers),this.headers.set(t,e),this}retry(t){return this.retryEnabled=t,this}then(t,e){var r=this;if(this.schema===void 0||(["GET","HEAD"].includes(this.method)?this.headers.set("Accept-Profile",this.schema):this.headers.set("Content-Profile",this.schema)),this.method!=="GET"&&this.method!=="HEAD"&&this.headers.set("Content-Type","application/json"),this.shouldStripNulls){let n=this.headers.get("Accept");n==="application/vnd.pgrst.object+json"?this.headers.set("Accept","application/vnd.pgrst.object+json;nulls=stripped"):(!n||n==="application/json")&&this.headers.set("Accept","application/vnd.pgrst.array+json;nulls=stripped")}let s=this.fetch,i=(async()=>{let n={};r.headers.forEach((o,l)=>{n[l]=o});let a=await Ct(s,r.url.toString(),{method:r.method,headers:n,body:JSON.stringify(r.body,(o,l)=>typeof l=="bigint"?l.toString():l),signal:r.signal},r.retryEnabled);return await r.processResponse(a)})();return this.shouldThrowOnError||(i=i.catch(n=>{let a="",o="",l="",h=n?.cause;if(h){let d=h?.message??"",u=h?.code??"";a=`${n?.name??"FetchError"}: ${n?.message}`,a+=`

Caused by: ${h?.name??"Error"}: ${d}`,u&&(a+=` (${u})`),h?.stack&&(a+=`
${h.stack}`)}else a=n?.stack??"";let c=this.url.toString().length;return n?.name==="AbortError"||n?.code==="ABORT_ERR"?(l="",o="Request was aborted (timeout or manual cancellation)",c>this.urlLengthLimit&&(o+=`. Note: Your request URL is ${c} characters, which may exceed server limits. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [many IDs])), consider using an RPC function to pass values server-side.`)):(h?.name==="HeadersOverflowError"||h?.code==="UND_ERR_HEADERS_OVERFLOW")&&(l="",o="HTTP headers exceeded server limits (typically 16KB)",c>this.urlLengthLimit&&(o+=`. Your request URL is ${c} characters. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [200+ IDs])), consider using an RPC function instead.`)),{success:!1,error:{message:`${n?.name??"FetchError"}: ${n?.message}`,details:a,hint:o,code:l},data:null,count:null,status:0,statusText:""}})),i.then(t,e)}async processResponse(t){var e=this;let r=null,s=null,i=null,n=t.status,a=t.statusText;if(t.ok){if(e.method!=="HEAD"){let h=await t.text();if(h!=="")if(e.headers.get("Accept")==="text/csv")s=h;else if(e.headers.get("Accept")&&e.headers.get("Accept")?.includes("application/vnd.pgrst.plan+text"))s=h;else try{s=JSON.parse(h)}catch{if(r={message:h},s=null,e.shouldThrowOnError)throw new J({message:h,details:"",hint:"",code:""})}}let o=e.headers.get("Prefer")?.match(/count=(exact|planned|estimated)/),l=t.headers.get("content-range")?.split("/");if(o&&l&&l.length>1&&(i=parseInt(l[1])),e.isMaybeSingle&&Array.isArray(s))if(s.length>1){if(r={code:"PGRST116",details:`Results contain ${s.length} rows, application/vnd.pgrst.object+json requires 1 row`,hint:null,message:"JSON object requested, multiple (or no) rows returned"},s=null,i=null,n=406,a="Not Acceptable",e.shouldThrowOnError)throw new J(G(G({},r),{},{hint:r.hint??""}))}else s=s.length===1?s[0]:null}else{let o=await t.text();try{r=JSON.parse(o),Array.isArray(r)&&t.status===404&&(s=[],r=null,n=200,a="OK")}catch{t.status===404&&o===""?(n=204,a="No Content"):r={message:o}}if(r&&e.shouldThrowOnError)throw new J(r)}return{success:r===null,error:r,data:s,count:i,status:n,statusText:a}}returns(){return this}overrideTypes(){return this}},ss=class extends rs{throwOnError(){return super.throwOnError()}select(t){let e=!1,r=(t??"*").split("").map(s=>/\s/.test(s)&&!e?"":(s==='"'&&(e=!e),s)).join("");return this.url.searchParams.set("select",r),this.headers.append("Prefer","return=representation"),this}order(t,{ascending:e=!0,nullsFirst:r,foreignTable:s,referencedTable:i=s}={}){let n=i?`${i}.order`:"order",a=this.url.searchParams.get(n);return this.url.searchParams.set(n,`${a?`${a},`:""}${t}.${e?"asc":"desc"}${r===void 0?"":r?".nullsfirst":".nullslast"}`),this}limit(t,{foreignTable:e,referencedTable:r=e}={}){let s=r===void 0?"limit":`${r}.limit`;return this.url.searchParams.set(s,`${t}`),this}range(t,e,{foreignTable:r,referencedTable:s=r}={}){let i=s===void 0?"offset":`${s}.offset`,n=s===void 0?"limit":`${s}.limit`;return this.url.searchParams.set(i,`${t}`),this.url.searchParams.set(n,`${e-t+1}`),this}abortSignal(t){return this.signal=t,this}single(){return this.headers.set("Accept","application/vnd.pgrst.object+json"),this}maybeSingle(){return this.isMaybeSingle=!0,this}csv(){return this.headers.set("Accept","text/csv"),this}geojson(){return this.headers.set("Accept","application/geo+json"),this}explain({analyze:t=!1,verbose:e=!1,settings:r=!1,buffers:s=!1,wal:i=!1,format:n="text"}={}){let a=[t?"analyze":null,e?"verbose":null,r?"settings":null,s?"buffers":null,i?"wal":null].filter(Boolean).join("|"),o=this.headers.get("Accept")??"application/json";return this.headers.set("Accept",`application/vnd.pgrst.plan+${n}; for="${o}"; options=${a};`),this}rollback(){return this.headers.append("Prefer","tx=rollback"),this}returns(){return this}maxAffected(t){return this.headers.append("Prefer","handling=strict"),this.headers.append("Prefer",`max-affected=${t}`),this}};let Pt=RegExp("[,()]");var te=class extends ss{throwOnError(){return super.throwOnError()}eq(t,e){return this.url.searchParams.append(t,`eq.${e}`),this}neq(t,e){return this.url.searchParams.append(t,`neq.${e}`),this}gt(t,e){return this.url.searchParams.append(t,`gt.${e}`),this}gte(t,e){return this.url.searchParams.append(t,`gte.${e}`),this}lt(t,e){return this.url.searchParams.append(t,`lt.${e}`),this}lte(t,e){return this.url.searchParams.append(t,`lte.${e}`),this}like(t,e){return this.url.searchParams.append(t,`like.${e}`),this}likeAllOf(t,e){return this.url.searchParams.append(t,`like(all).{${e.join(",")}}`),this}likeAnyOf(t,e){return this.url.searchParams.append(t,`like(any).{${e.join(",")}}`),this}ilike(t,e){return this.url.searchParams.append(t,`ilike.${e}`),this}ilikeAllOf(t,e){return this.url.searchParams.append(t,`ilike(all).{${e.join(",")}}`),this}ilikeAnyOf(t,e){return this.url.searchParams.append(t,`ilike(any).{${e.join(",")}}`),this}regexMatch(t,e){return this.url.searchParams.append(t,`match.${e}`),this}regexIMatch(t,e){return this.url.searchParams.append(t,`imatch.${e}`),this}is(t,e){return this.url.searchParams.append(t,`is.${e}`),this}isDistinct(t,e){return this.url.searchParams.append(t,`isdistinct.${e}`),this}in(t,e){let r=Array.from(new Set(e)).map(s=>typeof s=="string"&&Pt.test(s)?`"${s}"`:`${s}`).join(",");return this.url.searchParams.append(t,`in.(${r})`),this}notIn(t,e){let r=Array.from(new Set(e)).map(s=>typeof s=="string"&&Pt.test(s)?`"${s}"`:`${s}`).join(",");return this.url.searchParams.append(t,`not.in.(${r})`),this}contains(t,e){return typeof e=="string"?this.url.searchParams.append(t,`cs.${e}`):Array.isArray(e)?this.url.searchParams.append(t,`cs.{${e.join(",")}}`):this.url.searchParams.append(t,`cs.${JSON.stringify(e)}`),this}containedBy(t,e){return typeof e=="string"?this.url.searchParams.append(t,`cd.${e}`):Array.isArray(e)?this.url.searchParams.append(t,`cd.{${e.join(",")}}`):this.url.searchParams.append(t,`cd.${JSON.stringify(e)}`),this}rangeGt(t,e){return this.url.searchParams.append(t,`sr.${e}`),this}rangeGte(t,e){return this.url.searchParams.append(t,`nxl.${e}`),this}rangeLt(t,e){return this.url.searchParams.append(t,`sl.${e}`),this}rangeLte(t,e){return this.url.searchParams.append(t,`nxr.${e}`),this}rangeAdjacent(t,e){return this.url.searchParams.append(t,`adj.${e}`),this}overlaps(t,e){return typeof e=="string"?this.url.searchParams.append(t,`ov.${e}`):this.url.searchParams.append(t,`ov.{${e.join(",")}}`),this}textSearch(t,e,{config:r,type:s}={}){let i="";s==="plain"?i="pl":s==="phrase"?i="ph":s==="websearch"&&(i="w");let n=r===void 0?"":`(${r})`;return this.url.searchParams.append(t,`${i}fts${n}.${e}`),this}match(t){return Object.entries(t).filter(([e,r])=>r!==void 0).forEach(([e,r])=>{this.url.searchParams.append(e,`eq.${r}`)}),this}not(t,e,r){return this.url.searchParams.append(t,`not.${e}.${r}`),this}or(t,{foreignTable:e,referencedTable:r=e}={}){let s=r?`${r}.or`:"or";return this.url.searchParams.append(s,`(${t})`),this}filter(t,e,r){return this.url.searchParams.append(t,`${e}.${r}`),this}},is=class{constructor(t,{headers:e={},schema:r,fetch:s,urlLengthLimit:i=8e3,retry:n}){this.url=t,this.headers=new Headers(e),this.schema=r,this.fetch=s,this.urlLengthLimit=i,this.retry=n}cloneRequestState(){return{url:new URL(this.url.toString()),headers:new Headers(this.headers)}}select(t,e){let{head:r=!1,count:s}=e??{},i=r?"HEAD":"GET",n=!1,a=(t??"*").split("").map(h=>/\s/.test(h)&&!n?"":(h==='"'&&(n=!n),h)).join(""),{url:o,headers:l}=this.cloneRequestState();return o.searchParams.set("select",a),s&&l.append("Prefer",`count=${s}`),new te({method:i,url:o,headers:l,schema:this.schema,fetch:this.fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}insert(t,{count:e,defaultToNull:r=!0}={}){let{url:s,headers:i}=this.cloneRequestState();if(e&&i.append("Prefer",`count=${e}`),r||i.append("Prefer","missing=default"),Array.isArray(t)){let n=t.reduce((a,o)=>a.concat(Object.keys(o)),[]);if(n.length>0){let a=[...new Set(n)].map(o=>`"${o}"`);s.searchParams.set("columns",a.join(","))}}return new te({method:"POST",url:s,headers:i,schema:this.schema,body:t,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}upsert(t,{onConflict:e,ignoreDuplicates:r=!1,count:s,defaultToNull:i=!0}={}){let{url:n,headers:a}=this.cloneRequestState();if(a.append("Prefer",`resolution=${r?"ignore":"merge"}-duplicates`),e!==void 0&&n.searchParams.set("on_conflict",e),s&&a.append("Prefer",`count=${s}`),i||a.append("Prefer","missing=default"),Array.isArray(t)){let o=t.reduce((l,h)=>l.concat(Object.keys(h)),[]);if(o.length>0){let l=[...new Set(o)].map(h=>`"${h}"`);n.searchParams.set("columns",l.join(","))}}return new te({method:"POST",url:n,headers:a,schema:this.schema,body:t,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}update(t,{count:e}={}){let{url:r,headers:s}=this.cloneRequestState();return e&&s.append("Prefer",`count=${e}`),new te({method:"PATCH",url:r,headers:s,schema:this.schema,body:t,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}delete({count:t}={}){let{url:e,headers:r}=this.cloneRequestState();return t&&r.append("Prefer",`count=${t}`),new te({method:"DELETE",url:e,headers:r,schema:this.schema,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}};function ns(t,e){try{let r=JSON.parse(t);if(r&&typeof r=="object"&&!Array.isArray(r))return new J({message:String(r.message??t),details:r.details??"",hint:r.hint??"",code:r.code??""})}catch{}return new J({message:t||e,details:"",hint:"",code:""})}function It(t,e,r){let s=t;return{success:!1,error:new J({message:`${s?.name??"FetchError"}: ${s?.message}`,details:"",hint:"",code:""}),data:null,count:null,status:e,statusText:r}}function as(t,e){return e===void 0||e<=0?t:(r,s)=>{let i=new AbortController,n=setTimeout(()=>i.abort(),e),a=s?.signal;if(a){if(a.aborted)return clearTimeout(n),t(r,s);let o=()=>{clearTimeout(n),i.abort()};return a.addEventListener("abort",o,{once:!0}),t(r,G(G({},s),{},{signal:i.signal})).finally(()=>{clearTimeout(n),a.removeEventListener("abort",o)})}return t(r,G(G({},s),{},{signal:i.signal})).finally(()=>clearTimeout(n))}}var os=class Jr{constructor(e,{headers:r={},schema:s,fetch:i,timeout:n,urlLengthLimit:a=8e3,retry:o,wrapFetch:l}={}){this.url=e,this.headers=new Headers(r),this.schemaName=s,this.urlLengthLimit=a,this.timeout=n,this.wrapFetch=l,this.baseFetch=i??globalThis.fetch,this.fetch=this.baseFetch?this.decorateFetch(this.baseFetch):void 0,this.retry=o}decorateFetch(e){return as(this.wrapFetch?this.wrapFetch(e):e,this.timeout)}from(e,r){if(!e||typeof e!="string"||e.trim()==="")throw Error("Invalid relation name: relation must be a non-empty string.");return new is(new URL(`${this.url}/${e}`),{headers:new Headers(this.headers),schema:this.schemaName,fetch:r?.fetch?this.decorateFetch(r.fetch):this.fetch,urlLengthLimit:r?.urlLengthLimit??this.urlLengthLimit,retry:r?.retry??this.retry})}schema(e){return new Jr(this.url,{headers:this.headers,schema:e,fetch:this.baseFetch,timeout:this.timeout,wrapFetch:this.wrapFetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}async getOpenApiSpec(){var e=this;let r=new Headers(e.headers);r.set("Accept","application/openapi+json"),e.schemaName&&r.set("Accept-Profile",e.schemaName);let s={};r.forEach((o,l)=>{s[l]=o});let i=e.fetch??globalThis.fetch,n;try{n=await Ct(i,`${e.url}/`,{method:"GET",headers:s},e.retry??!0)}catch(o){return It(o,0,"")}let a;try{a=await n.text()}catch(o){return It(o,n.status,n.statusText)}if(n.ok)try{return{success:!0,error:null,data:JSON.parse(a),count:null,status:n.status,statusText:n.statusText}}catch{}return{success:!1,error:ns(a,n.statusText),data:null,count:null,status:n.status,statusText:n.statusText}}rpc(e,r={},{head:s=!1,get:i=!1,count:n}={}){let a,o=new URL(`${this.url}/rpc/${e}`),l,h=u=>typeof u=="object"&&!!u&&(!Array.isArray(u)||u.some(h)),c=s&&Object.values(r).some(h);c?(a="POST",l=r):s||i?(a=s?"HEAD":"GET",Object.entries(r).filter(([u,m])=>m!==void 0).map(([u,m])=>[u,Array.isArray(m)?`{${m.join(",")}}`:`${m}`]).forEach(([u,m])=>{o.searchParams.append(u,m)})):(a="POST",l=r);let d=new Headers(this.headers);return c?d.set("Prefer",n?`count=${n},return=minimal`:"return=minimal"):n&&d.set("Prefer",`count=${n}`),new te({method:a,url:o,headers:d,schema:this.schemaName,body:l,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}},$t=class{constructor(){}static detectEnvironment(){if(typeof WebSocket<"u")return{type:"native",wsConstructor:WebSocket};let t=globalThis;if(typeof globalThis<"u"&&t.WebSocket!==void 0)return{type:"native",wsConstructor:t.WebSocket};let e=typeof global<"u"?global:void 0;if(e&&e.WebSocket!==void 0)return{type:"native",wsConstructor:e.WebSocket};if(typeof globalThis<"u"&&t.WebSocketPair!==void 0&&globalThis.WebSocket===void 0)return{type:"cloudflare",error:"Cloudflare Workers detected. WebSocket clients are not supported in Cloudflare Workers.",workaround:"Use Cloudflare Workers WebSocket API for server-side WebSocket handling, or deploy to a different runtime."};if(typeof globalThis<"u"&&t.EdgeRuntime||typeof navigator<"u"&&navigator.userAgent?.includes("Vercel-Edge"))return{type:"unsupported",error:"Edge runtime detected (Vercel Edge/Netlify Edge). WebSockets are not supported in edge functions.",workaround:"Use serverless functions or a different deployment target for WebSocket functionality."};let r=globalThis.process;if(r){let s=r.versions;if(s&&s.node)return{type:"unsupported",error:"Node.js detected but native WebSocket not found.",workaround:"Ensure you are running Node.js 22+ or provide a WebSocket implementation via the transport option."}}return{type:"unsupported",error:"Unknown JavaScript runtime without WebSocket support.",workaround:"Ensure you're running in a supported environment (browser, Node.js, Deno) or provide a custom WebSocket implementation."}}static getWebSocketConstructor(){let t=this.detectEnvironment();if(t.wsConstructor)return t.wsConstructor;let e=t.error||"WebSocket not supported in this environment.";throw t.workaround&&(e+=`

Suggested solution: ${t.workaround}`),Error(e)}static isWebSocketSupported(){try{return this.detectEnvironment().type==="native"}catch{return!1}}};let xt="1.0.0",D={closed:"closed",errored:"errored",joined:"joined",joining:"joining",leaving:"leaving"},Nt={close:"phx_close",error:"phx_error",join:"phx_join",reply:"phx_reply",leave:"phx_leave",access_token:"access_token"},et={connecting:"connecting",open:"open",closing:"closing",closed:"closed"};var Lt=class St{constructor(e){this.HEADER_LENGTH=1,this.USER_BROADCAST_PUSH_META_LENGTH=6,this.KINDS={userBroadcastPush:3,userBroadcast:4},this.BINARY_ENCODING=0,this.JSON_ENCODING=1,this.BROADCAST_EVENT="broadcast",this.allowedMetadataKeys=St.DEFAULT_METADATA_KEYS,this.allowedMetadataKeys=e??St.DEFAULT_METADATA_KEYS}encode(e,r){if(e.event===this.BROADCAST_EVENT&&!(e.payload instanceof ArrayBuffer)&&typeof e.payload.event=="string")return r(this._binaryEncodeUserBroadcastPush(e));let s=[e.join_ref,e.ref,e.topic,e.event,e.payload];return r(JSON.stringify(s))}_binaryEncodeUserBroadcastPush(e){return this._isArrayBuffer(e.payload?.payload)?this._encodeBinaryUserBroadcastPush(e):this._encodeJsonUserBroadcastPush(e)}_encodeBinaryUserBroadcastPush(e){let r=e.payload?.payload??new ArrayBuffer(0);return this._encodeUserBroadcastPush(e,this.BINARY_ENCODING,r)}_encodeJsonUserBroadcastPush(e){let r=e.payload?.payload??{},s=new TextEncoder().encode(JSON.stringify(r)).buffer;return this._encodeUserBroadcastPush(e,this.JSON_ENCODING,s)}_encodeUserBroadcastPush(e,r,s){let i=new TextEncoder,n=i.encode(e.topic),a=i.encode(e.ref??""),o=i.encode(e.join_ref??""),l=i.encode(e.payload.event),h=this.allowedMetadataKeys?this._pick(e.payload,this.allowedMetadataKeys):{},c=i.encode(Object.keys(h).length===0?"":JSON.stringify(h));if(o.length>255)throw Error(`joinRef length ${o.length} exceeds maximum of 255`);if(a.length>255)throw Error(`ref length ${a.length} exceeds maximum of 255`);if(n.length>255)throw Error(`topic length ${n.length} exceeds maximum of 255`);if(l.length>255)throw Error(`userEvent length ${l.length} exceeds maximum of 255`);if(c.length>255)throw Error(`metadata length ${c.length} exceeds maximum of 255`);let d=this.USER_BROADCAST_PUSH_META_LENGTH+o.length+a.length+n.length+l.length+c.length,u=new ArrayBuffer(this.HEADER_LENGTH+d),m=new DataView(u),w=new Uint8Array(u),g=0;m.setUint8(g++,this.KINDS.userBroadcastPush),m.setUint8(g++,o.length),m.setUint8(g++,a.length),m.setUint8(g++,n.length),m.setUint8(g++,l.length),m.setUint8(g++,c.length),m.setUint8(g++,r),w.set(o,g),g+=o.length,w.set(a,g),g+=a.length,w.set(n,g),g+=n.length,w.set(l,g),g+=l.length,w.set(c,g),g+=c.length;var _=new Uint8Array(u.byteLength+s.byteLength);return _.set(new Uint8Array(u),0),_.set(new Uint8Array(s),u.byteLength),_.buffer}decode(e,r){if(this._isArrayBuffer(e))return r(this._binaryDecode(e));if(typeof e=="string"){let[s,i,n,a,o]=JSON.parse(e);return r({join_ref:s,ref:i,topic:n,event:a,payload:o})}return r({})}_binaryDecode(e){let r=new DataView(e),s=r.getUint8(0),i=new TextDecoder;switch(s){case this.KINDS.userBroadcast:return this._decodeUserBroadcast(e,r,i)}}_decodeUserBroadcast(e,r,s){let i=r.getUint8(1),n=r.getUint8(2),a=r.getUint8(3),o=r.getUint8(4),l=this.HEADER_LENGTH+4,h=s.decode(e.slice(l,l+i));l+=i;let c=s.decode(e.slice(l,l+n));l+=n;let d=s.decode(e.slice(l,l+a));l+=a;let u=e.slice(l,e.byteLength),m=o===this.JSON_ENCODING?JSON.parse(s.decode(u)):u,w={type:this.BROADCAST_EVENT,event:c,payload:m};return a>0&&(w.meta=JSON.parse(d)),{join_ref:null,ref:null,topic:h,event:this.BROADCAST_EVENT,payload:w}}_isArrayBuffer(e){return e instanceof ArrayBuffer||e?.constructor?.name==="ArrayBuffer"}_pick(e,r){return!e||typeof e!="object"?{}:Object.fromEntries(Object.entries(e).filter(([s])=>r.includes(s)))}};Lt.DEFAULT_METADATA_KEYS=["persist"];var ls=Lt,k;(function(t){t.abstime="abstime",t.bool="bool",t.date="date",t.daterange="daterange",t.float4="float4",t.float8="float8",t.int2="int2",t.int4="int4",t.int4range="int4range",t.int8="int8",t.int8range="int8range",t.json="json",t.jsonb="jsonb",t.money="money",t.numeric="numeric",t.oid="oid",t.reltime="reltime",t.text="text",t.time="time",t.timestamp="timestamp",t.timestamptz="timestamptz",t.timetz="timetz",t.tsrange="tsrange",t.tstzrange="tstzrange"})(k||={});let Ut=(t,e,r={})=>{let s=r.skipTypes??[];return e?Object.keys(e).reduce((i,n)=>(i[n]=hs(n,t,e,s),i),{}):{}},hs=(t,e,r,s)=>{let i=e.find(a=>a.name===t)?.type,n=r[t];return i&&!s.includes(i)?Dt(i,n):tt(n)},Dt=(t,e)=>{if(t.charAt(0)==="_")return ps(e,t.slice(1,t.length));switch(t){case k.bool:return cs(e);case k.float4:case k.float8:case k.int2:case k.int4:case k.int8:case k.numeric:case k.oid:return us(e);case k.json:case k.jsonb:return ds(e);case k.timestamp:return fs(e);case k.abstime:case k.date:case k.daterange:case k.int4range:case k.int8range:case k.money:case k.reltime:case k.text:case k.time:case k.timestamptz:case k.timetz:case k.tsrange:case k.tstzrange:return tt(e);default:return tt(e)}},tt=t=>t,cs=t=>{switch(t){case"t":return!0;case"f":return!1;default:return t}},us=t=>{if(typeof t=="string"){let e=parseFloat(t);if(!Number.isNaN(e))return e}return t},ds=t=>{if(typeof t=="string")try{return JSON.parse(t)}catch{return t}return t},ps=(t,e)=>{if(typeof t!="string")return t;let r=t.length-1,s=t[r];if(t[0]==="{"&&s==="}"){let i,n=t.slice(1,r);try{i=JSON.parse("["+n+"]")}catch{i=n?n.split(","):[]}return i.map(a=>Dt(e,a))}return t},fs=t=>typeof t=="string"?t.replace(" ","T"):t,Bt=t=>{let e=new URL(t);return e.protocol=e.protocol.replace(/^ws/i,"http"),e.pathname=e.pathname.replace(/\/+$/,"").replace(/\/socket\/websocket$/i,"").replace(/\/socket$/i,"").replace(/\/websocket$/i,""),e.pathname===""||e.pathname==="/"?e.pathname="/api/broadcast":e.pathname+="/api/broadcast",e.href};var re=t=>typeof t=="function"?t:function(){return t},gs=typeof self<"u"?self:null,se=typeof window<"u"?window:null,L=gs||se||globalThis,ms="2.0.0",ys=1e4,bs=1e3,ws=100,U={connecting:0,open:1,closing:2,closed:3},R={closed:"closed",errored:"errored",joined:"joined",joining:"joining",leaving:"leaving"},B={close:"phx_close",error:"phx_error",join:"phx_join",reply:"phx_reply",leave:"phx_leave"},rt={longpoll:"longpoll",websocket:"websocket"},_s={complete:4},st="base64url.bearer.phx.",xe=class{constructor(t,e,r,s){this.channel=t,this.event=e,this.payload=r||function(){return{}},this.receivedResp=null,this.timeout=s,this.timeoutTimer=null,this.recHooks=[],this.sent=!1,this.ref=void 0}resend(t){this.timeout=t,this.reset(),this.send()}send(){this.hasReceived("timeout")||(this.startTimeout(),this.sent=!0,this.channel.socket.push({topic:this.channel.topic,event:this.event,payload:this.payload(),ref:this.ref,join_ref:this.channel.joinRef()}))}receive(t,e){return this.hasReceived(t)&&e(this.receivedResp.response),this.recHooks.push({status:t,callback:e}),this}reset(){this.cancelRefEvent(),this.ref=null,this.refEvent=null,this.receivedResp=null,this.sent=!1}destroy(){this.cancelRefEvent(),this.cancelTimeout()}matchReceive({status:t,response:e,_ref:r}){this.recHooks.filter(s=>s.status===t).forEach(s=>s.callback(e))}cancelRefEvent(){this.refEvent&&this.channel.off(this.refEvent)}cancelTimeout(){clearTimeout(this.timeoutTimer),this.timeoutTimer=null}startTimeout(){this.timeoutTimer&&this.cancelTimeout(),this.ref=this.channel.socket.makeRef(),this.refEvent=this.channel.replyEventName(this.ref),this.channel.on(this.refEvent,t=>{this.cancelRefEvent(),this.cancelTimeout(),this.receivedResp=t,this.matchReceive(t)}),this.timeoutTimer=setTimeout(()=>{this.trigger("timeout",{})},this.timeout)}hasReceived(t){return this.receivedResp&&this.receivedResp.status===t}trigger(t,e){this.channel.trigger(this.refEvent,{status:t,response:e})}},qt=class{constructor(t,e){this.callback=t,this.timerCalc=e,this.timer=void 0,this.tries=0}reset(){this.tries=0,clearTimeout(this.timer)}scheduleTimeout(){clearTimeout(this.timer),this.timer=setTimeout(()=>{this.tries+=1,this.callback()},this.timerCalc(this.tries+1))}},ks=class{constructor(t,e,r){this.state=R.closed,this.topic=t,this.params=re(e||{}),this.socket=r,this.bindings=[],this.bindingRef=0,this.timeout=this.socket.timeout,this.joinedOnce=!1,this.joinPush=new xe(this,B.join,this.params,this.timeout),this.pushBuffer=[],this.stateChangeRefs=[],this.rejoinTimer=new qt(()=>{this.socket.isConnected()&&this.rejoin()},this.socket.rejoinAfterMs),this.stateChangeRefs.push(this.socket.onError(()=>this.rejoinTimer.reset())),this.stateChangeRefs.push(this.socket.onOpen(()=>{this.rejoinTimer.reset(),this.isErrored()&&this.rejoin()})),this.joinPush.receive("ok",()=>{this.state=R.joined,this.rejoinTimer.reset(),this.pushBuffer.forEach(s=>s.send()),this.pushBuffer=[]}),this.joinPush.receive("error",s=>{this.state=R.errored,this.socket.hasLogger()&&this.socket.log("channel",`error ${this.topic}`,s),this.socket.isConnected()&&this.rejoinTimer.scheduleTimeout()}),this.onClose(()=>{this.rejoinTimer.reset(),this.socket.hasLogger()&&this.socket.log("channel",`close ${this.topic}`),this.state=R.closed,this.socket.remove(this)}),this.onError(s=>{this.socket.hasLogger()&&this.socket.log("channel",`error ${this.topic}`,s),this.isJoining()&&this.joinPush.reset(),this.state=R.errored,this.socket.isConnected()&&this.rejoinTimer.scheduleTimeout()}),this.joinPush.receive("timeout",()=>{this.socket.hasLogger()&&this.socket.log("channel",`timeout ${this.topic}`,this.joinPush.timeout),new xe(this,B.leave,re({}),this.timeout).send(),this.state=R.errored,this.joinPush.reset(),this.socket.isConnected()&&this.rejoinTimer.scheduleTimeout()}),this.on(B.reply,(s,i)=>{this.trigger(this.replyEventName(i),s)})}join(t=this.timeout){if(this.joinedOnce)throw Error("tried to join multiple times. 'join' can only be called a single time per channel instance");return this.timeout=t,this.joinedOnce=!0,this.rejoin(),this.joinPush}teardown(){this.pushBuffer.forEach(t=>t.destroy()),this.pushBuffer=[],this.rejoinTimer.reset(),this.joinPush.destroy(),this.state=R.closed,this.bindings=[]}onClose(t){this.on(B.close,t)}onError(t){return this.on(B.error,e=>t(e))}on(t,e){let r=this.bindingRef++;return this.bindings.push({event:t,ref:r,callback:e}),r}off(t,e){this.bindings=this.bindings.filter(r=>!(r.event===t&&(e===void 0||e===r.ref)))}canPush(){return this.socket.isConnected()&&this.isJoined()}push(t,e,r=this.timeout){if(e||={},!this.joinedOnce)throw Error(`tried to push '${t}' to '${this.topic}' before joining. Use channel.join() before pushing events`);let s=new xe(this,t,function(){return e},r);return this.canPush()?s.send():(s.startTimeout(),this.pushBuffer.push(s)),s}leave(t=this.timeout){this.rejoinTimer.reset(),this.joinPush.cancelTimeout(),this.state=R.leaving;let e=()=>{this.socket.hasLogger()&&this.socket.log("channel",`leave ${this.topic}`),this.trigger(B.close,"leave")},r=new xe(this,B.leave,re({}),t);return r.receive("ok",()=>e()).receive("timeout",()=>e()),r.send(),this.canPush()||r.trigger("ok",{}),r}onMessage(t,e,r){return e}filterBindings(t,e,r){return!0}isMember(t,e,r,s){return this.topic===t?s&&s!==this.joinRef()?(this.socket.hasLogger()&&this.socket.log("channel","dropping outdated message",{topic:t,event:e,payload:r,joinRef:s}),!1):!0:!1}joinRef(){return this.joinPush.ref}rejoin(t=this.timeout){this.isLeaving()||(this.socket.leaveOpenTopic(this.topic),this.state=R.joining,this.joinPush.resend(t))}trigger(t,e,r,s){let i=this.onMessage(t,e,r,s);if(e&&!i)throw Error("channel onMessage callbacks must return the payload, modified or unmodified");let n=this.bindings.filter(a=>a.event===t&&this.filterBindings(a,e,r));for(let a=0;a<n.length;a++)n[a].callback(i,r,s||this.joinRef())}replyEventName(t){return`chan_reply_${t}`}isClosed(){return this.state===R.closed}isErrored(){return this.state===R.errored}isJoined(){return this.state===R.joined}isJoining(){return this.state===R.joining}isLeaving(){return this.state===R.leaving}},Ne=class{static request(t,e,r,s,i,n,a){if(L.XDomainRequest){let o=new L.XDomainRequest;return this.xdomainRequest(o,t,e,s,i,n,a)}else if(L.XMLHttpRequest){let o=new L.XMLHttpRequest;return this.xhrRequest(o,t,e,r,s,i,n,a)}else{if(L.fetch&&L.AbortController)return this.fetchRequest(t,e,r,s,i,n,a);throw Error("No suitable XMLHttpRequest implementation found")}}static fetchRequest(t,e,r,s,i,n,a){let o={method:t,headers:r,body:s},l=null;return i&&(l=new AbortController,setTimeout(()=>l.abort(),i),o.signal=l.signal),L.fetch(e,o).then(h=>h.text()).then(h=>this.parseJSON(h)).then(h=>a&&a(h)).catch(h=>{h.name==="AbortError"&&n?n():a&&a(null)}),l}static xdomainRequest(t,e,r,s,i,n,a){return t.timeout=i,t.open(e,r),t.onload=()=>{let o=this.parseJSON(t.responseText);a&&a(o)},n&&(t.ontimeout=n),t.onprogress=()=>{},t.send(s),t}static xhrRequest(t,e,r,s,i,n,a,o){t.open(e,r,!0),t.timeout=n;for(let[l,h]of Object.entries(s))t.setRequestHeader(l,h);return t.onerror=()=>o&&o(null),t.onreadystatechange=()=>{t.readyState===_s.complete&&o&&o(this.parseJSON(t.responseText))},a&&(t.ontimeout=a),t.send(i),t}static parseJSON(t){if(!t||t==="")return null;try{return JSON.parse(t)}catch{return console&&console.log("failed to parse JSON response",t),null}}static serialize(t,e){let r=[];for(var s in t){if(!Object.prototype.hasOwnProperty.call(t,s))continue;let i=e?`${e}[${s}]`:s,n=t[s];typeof n=="object"?r.push(this.serialize(n,i)):r.push(encodeURIComponent(i)+"="+encodeURIComponent(n))}return r.join("&")}static appendParams(t,e){return Object.keys(e).length===0?t:`${t}${t.match(/\?/)?"&":"?"}${this.serialize(e)}`}},vs=t=>{let e="",r=new Uint8Array(t),s=r.byteLength;for(let i=0;i<s;i++)e+=String.fromCharCode(r[i]);return btoa(e)},ie=class{constructor(t,e){e&&e.length===2&&e[1].startsWith(st)&&(this.authToken=atob(e[1].slice(st.length))),this.endPoint=null,this.token=null,this.skipHeartbeat=!0,this.reqs=new Set,this.awaitingBatchAck=!1,this.currentBatch=null,this.currentBatchTimer=null,this.batchBuffer=[],this.onopen=function(){},this.onerror=function(){},this.onmessage=function(){},this.onclose=function(){},this.pollEndpoint=this.normalizeEndpoint(t),this.readyState=U.connecting,setTimeout(()=>this.poll(),0)}normalizeEndpoint(t){return t.replace("ws://","http://").replace("wss://","https://").replace(RegExp("(.*)/"+rt.websocket),"$1/"+rt.longpoll)}endpointURL(){return Ne.appendParams(this.pollEndpoint,{token:this.token})}closeAndRetry(t,e,r){this.close(t,e,r),this.readyState=U.connecting}ontimeout(){this.onerror("timeout"),this.closeAndRetry(1005,"timeout",!1)}isActive(){return this.readyState===U.open||this.readyState===U.connecting}poll(){let t={Accept:"application/json"};this.authToken&&(t["X-Phoenix-AuthToken"]=this.authToken),this.ajax("GET",t,null,()=>this.ontimeout(),e=>{if(e){var{status:r,token:s,messages:i}=e;if(r===410&&this.token!==null){this.onerror(410),this.closeAndRetry(3410,"session_gone",!1);return}this.token=s}else r=0;switch(r){case 200:i.forEach(n=>{setTimeout(()=>this.onmessage({data:n}),0)}),this.poll();break;case 204:this.poll();break;case 410:this.readyState=U.open,this.onopen({}),this.poll();break;case 403:this.onerror(403),this.close(1008,"forbidden",!1);break;case 0:case 500:this.onerror(500),this.closeAndRetry(1011,"internal server error",500);break;default:throw Error(`unhandled poll status ${r}`)}})}send(t){typeof t!="string"&&(t=vs(t)),this.currentBatch?this.currentBatch.push(t):this.awaitingBatchAck?this.batchBuffer.push(t):(this.currentBatch=[t],this.currentBatchTimer=setTimeout(()=>{this.batchSend(this.currentBatch),this.currentBatch=null},0))}batchSend(t,e=0){this.awaitingBatchAck=!0;let r=e+ws,s=t.slice(e,r);this.ajax("POST",{"Content-Type":"application/x-ndjson"},s.join(`
`),()=>this.onerror("timeout"),i=>{!i||i.status!==200?(this.awaitingBatchAck=!1,this.onerror(i&&i.status),this.closeAndRetry(1011,"internal server error",!1)):r<t.length?this.batchSend(t,r):this.batchBuffer.length>0?(this.batchSend(this.batchBuffer),this.batchBuffer=[]):this.awaitingBatchAck=!1})}close(t,e,r){for(let i of this.reqs)i.abort();this.readyState=U.closed;let s=Object.assign({code:1e3,reason:void 0,wasClean:!0},{code:t,reason:e,wasClean:r});this.batchBuffer=[],clearTimeout(this.currentBatchTimer),this.currentBatchTimer=null,typeof CloseEvent<"u"?this.onclose(new CloseEvent("close",s)):this.onclose(s)}ajax(t,e,r,s,i){let n;n=Ne.request(t,this.endpointURL(),e,r,this.timeout,()=>{this.reqs.delete(n),s()},a=>{this.reqs.delete(n),this.isActive()&&i(a)}),this.reqs.add(n)}},Ss=class Pe{constructor(e,r={}){let s=r.events||{state:"presence_state",diff:"presence_diff"};this.state=Object.create(null),this.pendingDiffs=[],this.channel=e,this.joinRef=null,this.caller={onJoin:function(){},onLeave:function(){},onSync:function(){}},this.channel.on(s.state,i=>{let{onJoin:n,onLeave:a,onSync:o}=this.caller;this.joinRef=this.channel.joinRef(),this.state=Pe.syncState(this.state,i,n,a),this.pendingDiffs.forEach(l=>{this.state=Pe.syncDiff(this.state,l,n,a)}),this.pendingDiffs=[],o()}),this.channel.on(s.diff,i=>{let{onJoin:n,onLeave:a,onSync:o}=this.caller;this.inPendingSyncState()?this.pendingDiffs.push(i):(this.state=Pe.syncDiff(this.state,i,n,a),o())})}onJoin(e){this.caller.onJoin=e}onLeave(e){this.caller.onLeave=e}onSync(e){this.caller.onSync=e}list(e){return Pe.list(this.state,e)}inPendingSyncState(){return!this.joinRef||this.joinRef!==this.channel.joinRef()}static syncState(e,r,s,i){let n=this.toNullProtoObj(this.clone(e));r=this.toNullProtoObj(r);let a=Object.create(null),o=Object.create(null);return this.map(n,(l,h)=>{r[l]||(o[l]=h)}),this.map(r,(l,h)=>{let c=n[l];if(c){let d=h.metas.map(g=>g.phx_ref),u=c.metas.map(g=>g.phx_ref),m=h.metas.filter(g=>u.indexOf(g.phx_ref)<0),w=c.metas.filter(g=>d.indexOf(g.phx_ref)<0);m.length>0&&(a[l]=h,a[l].metas=m),w.length>0&&(o[l]=this.clone(c),o[l].metas=w)}else a[l]=h}),this.syncDiff(n,{joins:a,leaves:o},s,i)}static syncDiff(e,r,s,i){e=this.toNullProtoObj(e);let{joins:n,leaves:a}=this.clone(r);return s||=function(){},i||=function(){},this.map(n,(o,l)=>{let h=e[o];if(e[o]=this.clone(l),h){let c=e[o].metas.map(u=>u.phx_ref),d=h.metas.filter(u=>c.indexOf(u.phx_ref)<0);e[o].metas.unshift(...d)}s(o,h,l)}),this.map(a,(o,l)=>{let h=e[o];if(!h)return;let c=l.metas.map(d=>d.phx_ref);h.metas=h.metas.filter(d=>c.indexOf(d.phx_ref)<0),i(o,h,l),h.metas.length===0&&delete e[o]}),e}static list(e,r){return r||=function(s,i){return i},this.map(e,(s,i)=>r(s,i))}static map(e,r){return Object.getOwnPropertyNames(e).map(s=>r(s,e[s]))}static toNullProtoObj(e){if(Object.getPrototypeOf(e)===null)return e;let r=Object.create(null);return Object.getOwnPropertyNames(e).forEach(s=>{r[s]=e[s]}),r}static clone(e){return JSON.parse(JSON.stringify(e))}},Le={HEADER_LENGTH:1,META_LENGTH:4,KINDS:{push:0,reply:1,broadcast:2},encode(t,e){if(t.payload.constructor===ArrayBuffer)return e(this.binaryEncode(t));{let r=[t.join_ref,t.ref,t.topic,t.event,t.payload];return e(JSON.stringify(r))}},decode(t,e){if(t.constructor===ArrayBuffer)return e(this.binaryDecode(t));{let[r,s,i,n,a]=JSON.parse(t);return e({join_ref:r,ref:s,topic:i,event:n,payload:a})}},binaryEncode(t){let{join_ref:e,ref:r,event:s,topic:i,payload:n}=t,a=new TextEncoder,o=a.encode(e),l=a.encode(r),h=a.encode(i),c=a.encode(s);this.assertFieldSize(o.byteLength,"join_ref"),this.assertFieldSize(l.byteLength,"ref"),this.assertFieldSize(h.byteLength,"topic"),this.assertFieldSize(c.byteLength,"event");let d=this.META_LENGTH+o.byteLength+l.byteLength+h.byteLength+c.byteLength,u=new ArrayBuffer(this.HEADER_LENGTH+d),m=new Uint8Array(u),w=new DataView(u),g=0;w.setUint8(g++,this.KINDS.push),w.setUint8(g++,o.byteLength),w.setUint8(g++,l.byteLength),w.setUint8(g++,h.byteLength),w.setUint8(g++,c.byteLength),m.set(o,g),g+=o.byteLength,m.set(l,g),g+=l.byteLength,m.set(h,g),g+=h.byteLength,m.set(c,g),g+=c.byteLength;var _=new Uint8Array(u.byteLength+n.byteLength);return _.set(m,0),_.set(new Uint8Array(n),u.byteLength),_.buffer},assertFieldSize(t,e){if(t>255)throw Error(`unable to convert ${e} to binary: must be less than or equal to 255 bytes, but is ${t} bytes`)},binaryDecode(t){let e=new DataView(t),r=e.getUint8(0),s=new TextDecoder;switch(r){case this.KINDS.push:return this.decodePush(t,e,s);case this.KINDS.reply:return this.decodeReply(t,e,s);case this.KINDS.broadcast:return this.decodeBroadcast(t,e,s)}},decodePush(t,e,r){let s=e.getUint8(1),i=e.getUint8(2),n=e.getUint8(3),a=this.HEADER_LENGTH+this.META_LENGTH-1,o=r.decode(t.slice(a,a+s));a+=s;let l=r.decode(t.slice(a,a+i));a+=i;let h=r.decode(t.slice(a,a+n));return a+=n,{join_ref:o,ref:null,topic:l,event:h,payload:t.slice(a,t.byteLength)}},decodeReply(t,e,r){let s=e.getUint8(1),i=e.getUint8(2),n=e.getUint8(3),a=e.getUint8(4),o=this.HEADER_LENGTH+this.META_LENGTH,l=r.decode(t.slice(o,o+s));o+=s;let h=r.decode(t.slice(o,o+i));o+=i;let c=r.decode(t.slice(o,o+n));o+=n;let d=r.decode(t.slice(o,o+a));o+=a;let u={status:d,response:t.slice(o,t.byteLength)};return{join_ref:l,ref:h,topic:c,event:B.reply,payload:u}},decodeBroadcast(t,e,r){let s=e.getUint8(1),i=e.getUint8(2),n=this.HEADER_LENGTH+2,a=r.decode(t.slice(n,n+s));n+=s;let o=r.decode(t.slice(n,n+i));return n+=i,{join_ref:null,ref:null,topic:a,event:o,payload:t.slice(n,t.byteLength)}}},Es=class{constructor(t,e={}){this.stateChangeCallbacks={open:[],close:[],error:[],message:[]},this.channels=[],this.sendBuffer=[],this.ref=0,this.fallbackRef=null,this.timeout=e.timeout||ys,this.transport=e.transport||L.WebSocket||ie,this.conn=void 0,this.primaryPassedHealthCheck=!1,this.longPollFallbackMs=e.longPollFallbackMs,this.fallbackTimer=null;let r=null;try{r=L&&L.sessionStorage}catch{}this.sessionStore=e.sessionStorage||r,this.establishedConnections=0,this.defaultEncoder=Le.encode.bind(Le),this.defaultDecoder=Le.decode.bind(Le),this.closeWasClean=!0,this.disconnecting=!1,this.binaryType=e.binaryType||"arraybuffer",this.connectClock=1,this.pageHidden=!1,this.encode=void 0,this.decode=void 0,this.transport===ie?(this.encode=this.defaultEncoder,this.decode=this.defaultDecoder):(this.encode=e.encode||this.defaultEncoder,this.decode=e.decode||this.defaultDecoder);let s=null;se&&se.addEventListener&&(se.addEventListener("pagehide",i=>{this.conn&&(this.disconnect(),s=this.connectClock)}),se.addEventListener("pageshow",i=>{s===this.connectClock&&(s=null,this.connect())}),se.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"?this.pageHidden=!0:(this.pageHidden=!1,!this.isConnected()&&!this.closeWasClean&&this.teardown(()=>this.connect()))})),this.heartbeatIntervalMs=e.heartbeatIntervalMs||3e4,this.autoSendHeartbeat=e.autoSendHeartbeat??!0,this.heartbeatCallback=e.heartbeatCallback??(()=>{}),this.rejoinAfterMs=i=>e.rejoinAfterMs?e.rejoinAfterMs(i):[1e3,2e3,5e3][i-1]||1e4,this.reconnectAfterMs=i=>e.reconnectAfterMs?e.reconnectAfterMs(i):[10,50,100,150,200,250,500,1e3,2e3][i-1]||5e3,this.logger=e.logger||null,!this.logger&&e.debug&&(this.logger=(i,n,a)=>{console.log(`${i}: ${n}`,a)}),this.longpollerTimeout=e.longpollerTimeout||2e4,this.params=re(e.params||{}),this.endPoint=`${t}/${rt.websocket}`,this.vsn=e.vsn||ms,this.heartbeatTimeoutTimer=null,this.heartbeatTimer=null,this.heartbeatSentAt=null,this.pendingHeartbeatRef=null,this.reconnectTimer=new qt(()=>{if(this.pageHidden){this.log("Not reconnecting as page is hidden!"),this.teardown();return}this.teardown(async()=>{e.beforeReconnect&&await e.beforeReconnect(),this.connect()})},this.reconnectAfterMs),this.authToken=e.authToken&&re(e.authToken)}getLongPollTransport(){return ie}replaceTransport(t){this.connectClock++,this.closeWasClean=!0,clearTimeout(this.fallbackTimer),this.reconnectTimer.reset(),this.conn&&=(this.conn.close(),null),this.transport=t}protocol(){return location.protocol.match(/^https/)?"wss":"ws"}endPointURL(){let t=Ne.appendParams(Ne.appendParams(this.endPoint,this.params()),{vsn:this.vsn});return t.charAt(0)==="/"?t.charAt(1)==="/"?`${this.protocol()}:${t}`:`${this.protocol()}://${location.host}${t}`:t}disconnect(t,e,r){this.connectClock++,this.disconnecting=!0,this.closeWasClean=!0,clearTimeout(this.fallbackTimer),this.reconnectTimer.reset(),this.teardown(()=>{this.disconnecting=!1,t&&t()},e,r)}connect(t){t&&(console&&console.log("passing params to connect is deprecated. Instead pass :params to the Socket constructor"),this.params=re(t)),!(this.conn&&!this.disconnecting)&&(this.longPollFallbackMs&&this.transport!==ie?this.connectWithFallback(ie,this.longPollFallbackMs):this.transportConnect())}log(t,e,r){this.logger&&this.logger(t,e,r)}hasLogger(){return this.logger!==null}onOpen(t){let e=this.makeRef();return this.stateChangeCallbacks.open.push([e,t]),e}onClose(t){let e=this.makeRef();return this.stateChangeCallbacks.close.push([e,t]),e}onError(t){let e=this.makeRef();return this.stateChangeCallbacks.error.push([e,t]),e}onMessage(t){let e=this.makeRef();return this.stateChangeCallbacks.message.push([e,t]),e}onHeartbeat(t){this.heartbeatCallback=t}ping(t){if(!this.isConnected())return!1;let e=this.makeRef(),r=Date.now();this.push({topic:"phoenix",event:"heartbeat",payload:{},ref:e});let s=this.onMessage(i=>{i.ref===e&&(this.off([s]),t(Date.now()-r))});return!0}transportName(t){switch(t){case ie:return"LongPoll";default:return t.name}}transportConnect(){this.connectClock++,this.closeWasClean=!1;let t;this.authToken&&(t=["phoenix",`${st}${btoa(this.authToken()).replace(/=/g,"")}`]),this.conn=new this.transport(this.endPointURL(),t),this.conn.binaryType=this.binaryType,this.conn.timeout=this.longpollerTimeout,this.conn.onopen=()=>this.onConnOpen(),this.conn.onerror=e=>this.onConnError(e),this.conn.onmessage=e=>this.onConnMessage(e),this.conn.onclose=e=>this.onConnClose(e)}getSession(t){return this.sessionStore&&this.sessionStore.getItem(t)}storeSession(t,e){this.sessionStore&&this.sessionStore.setItem(t,e)}connectWithFallback(t,e=2500){clearTimeout(this.fallbackTimer);let r=!1,s=!0,i,n=this.transportName(t),a=o=>{this.log("transport",`falling back to ${n}...`,o),this.off([void 0,i]),s=!1,this.replaceTransport(t),this.transportConnect()};if(this.getSession(`phx:fallback:${n}`))return a("memorized");this.fallbackTimer=setTimeout(a,e),i=this.onError(o=>{this.log("transport","error",o),s&&!r&&(clearTimeout(this.fallbackTimer),a(o))}),this.fallbackRef&&this.off([this.fallbackRef]),this.fallbackRef=this.onOpen(()=>{if(r=!0,!s){let o=this.transportName(t);return this.primaryPassedHealthCheck||this.storeSession(`phx:fallback:${o}`,"true"),this.log("transport",`established ${o} fallback`)}clearTimeout(this.fallbackTimer),this.fallbackTimer=setTimeout(a,e),this.ping(o=>{this.log("transport","connected to primary after",o),this.primaryPassedHealthCheck=!0,clearTimeout(this.fallbackTimer)})}),this.transportConnect()}clearHeartbeats(){clearTimeout(this.heartbeatTimer),clearTimeout(this.heartbeatTimeoutTimer)}onConnOpen(){this.hasLogger()&&this.log("transport",`connected to ${this.endPointURL()}`),this.closeWasClean=!1,this.disconnecting=!1,this.establishedConnections++,this.flushSendBuffer(),this.reconnectTimer.reset(),this.autoSendHeartbeat&&this.resetHeartbeat(),this.triggerStateCallbacks("open")}heartbeatTimeout(){if(this.pendingHeartbeatRef){this.pendingHeartbeatRef=null,this.heartbeatSentAt=null,this.hasLogger()&&this.log("transport","heartbeat timeout. Attempting to re-establish connection");try{this.heartbeatCallback("timeout")}catch(t){this.log("error","error in heartbeat callback",t)}this.triggerChanError(Error("heartbeat timeout")),this.closeWasClean=!1,this.teardown(()=>this.reconnectTimer.scheduleTimeout(),bs,"heartbeat timeout")}}resetHeartbeat(){this.conn&&this.conn.skipHeartbeat||(this.pendingHeartbeatRef=null,this.clearHeartbeats(),this.heartbeatTimer=setTimeout(()=>this.sendHeartbeat(),this.heartbeatIntervalMs))}teardown(t,e,r){if(!this.conn)return t&&t();let s=this.conn;this.waitForBufferDone(s,()=>{e?s.close(e,r||""):s.close(),this.waitForSocketClosed(s,()=>{this.conn===s&&(this.conn.onopen=function(){},this.conn.onerror=function(){},this.conn.onmessage=function(){},this.conn.onclose=function(){},this.conn=null),t&&t()})})}waitForBufferDone(t,e,r=1){if(r===5||!t.bufferedAmount){e();return}setTimeout(()=>{this.waitForBufferDone(t,e,r+1)},150*r)}waitForSocketClosed(t,e,r=1){if(r===5||t.readyState===U.closed){e();return}setTimeout(()=>{this.waitForSocketClosed(t,e,r+1)},150*r)}onConnClose(t){this.conn&&(this.conn.onclose=()=>{}),this.hasLogger()&&this.log("transport","close",t),this.triggerChanError(t),this.clearHeartbeats(),this.closeWasClean||this.reconnectTimer.scheduleTimeout(),this.triggerStateCallbacks("close",t)}onConnError(t){this.hasLogger()&&this.log("transport","error",t);let e=this.transport,r=this.establishedConnections;this.triggerStateCallbacks("error",t,e,r),(e===this.transport||r>0)&&this.triggerChanError(t)}triggerChanError(t){this.channels.forEach(e=>{e.isErrored()||e.isLeaving()||e.isClosed()||e.trigger(B.error,t)})}connectionState(){switch(this.conn&&this.conn.readyState){case U.connecting:return"connecting";case U.open:return"open";case U.closing:return"closing";default:return"closed"}}isConnected(){return this.connectionState()==="open"}remove(t){this.off(t.stateChangeRefs),this.channels=this.channels.filter(e=>e!==t)}off(t){for(let e in this.stateChangeCallbacks)this.stateChangeCallbacks[e]=this.stateChangeCallbacks[e].filter(([r])=>t.indexOf(r)===-1)}channel(t,e={}){let r=new ks(t,e,this);return this.channels.push(r),r}push(t){if(this.hasLogger()){let{topic:e,event:r,payload:s,ref:i,join_ref:n}=t;this.log("push",`${e} ${r} (${n}, ${i})`,s)}this.isConnected()?this.encode(t,e=>this.conn.send(e)):this.sendBuffer.push(()=>this.encode(t,e=>this.conn.send(e)))}makeRef(){let t=this.ref+1;return t===this.ref?this.ref=0:this.ref=t,this.ref.toString()}sendHeartbeat(){if(!this.isConnected()){try{this.heartbeatCallback("disconnected")}catch(t){this.log("error","error in heartbeat callback",t)}return}if(this.pendingHeartbeatRef){this.heartbeatTimeout();return}this.pendingHeartbeatRef=this.makeRef(),this.heartbeatSentAt=Date.now(),this.push({topic:"phoenix",event:"heartbeat",payload:{},ref:this.pendingHeartbeatRef});try{this.heartbeatCallback("sent")}catch(t){this.log("error","error in heartbeat callback",t)}this.heartbeatTimeoutTimer=setTimeout(()=>this.heartbeatTimeout(),this.heartbeatIntervalMs)}flushSendBuffer(){this.isConnected()&&this.sendBuffer.length>0&&(this.sendBuffer.forEach(t=>t()),this.sendBuffer=[])}onConnMessage(t){this.decode(t.data,e=>{let{topic:r,event:s,payload:i,ref:n,join_ref:a}=e;if(n&&n===this.pendingHeartbeatRef){let o=this.heartbeatSentAt?Date.now()-this.heartbeatSentAt:void 0;this.clearHeartbeats();try{this.heartbeatCallback(i.status==="ok"?"ok":"error",o)}catch(l){this.log("error","error in heartbeat callback",l)}this.pendingHeartbeatRef=null,this.heartbeatSentAt=null,this.autoSendHeartbeat&&(this.heartbeatTimer=setTimeout(()=>this.sendHeartbeat(),this.heartbeatIntervalMs))}this.hasLogger()&&this.log("receive",`${i.status||""} ${r} ${s} ${n&&"("+n+")"||""}`.trim(),i);for(let o=0;o<this.channels.length;o++){let l=this.channels[o];l.isMember(r,s,i,a)&&l.trigger(s,i,n,a)}this.triggerStateCallbacks("message",e)})}triggerStateCallbacks(t,...e){try{this.stateChangeCallbacks[t].forEach(([r,s])=>{try{s(...e)}catch(i){this.log("error",`error in ${t} callback`,i)}})}catch(r){this.log("error",`error triggering ${t} callbacks`,r)}}leaveOpenTopic(t){let e=this.channels.find(r=>r.topic===t&&(r.isJoined()||r.isJoining()));e&&(this.hasLogger()&&this.log("transport",`leaving duplicate topic "${t}"`),e.leave())}},Ts=class Ye{constructor(e,r){let s=As(r);this.presence=new Ss(e.getChannel(),s),this.presence.onJoin((i,n,a)=>{let o=Ye.onJoinPayload(i,n,a);e.getChannel().trigger("presence",o)}),this.presence.onLeave((i,n,a)=>{let o=Ye.onLeavePayload(i,n,a);e.getChannel().trigger("presence",o)}),this.presence.onSync(()=>{e.getChannel().trigger("presence",{event:"sync"})})}get state(){return Ye.transformState(this.presence.state)}static transformState(e){return e=Rs(e),Object.getOwnPropertyNames(e).reduce((r,s)=>{let i=e[s];return r[s]=Ue(i),r},{})}static onJoinPayload(e,r,s){return{event:"join",key:e,currentPresences:Ft(r),newPresences:Ue(s)}}static onLeavePayload(e,r,s){return{event:"leave",key:e,currentPresences:Ft(r),leftPresences:Ue(s)}}};function Ue(t){return t.metas.map(e=>{let r=Object.getOwnPropertyDescriptors(e),s=Object.defineProperties({},r);return s.presence_ref=s.phx_ref,delete s.phx_ref,delete s.phx_ref_prev,s})}function Rs(t){return JSON.parse(JSON.stringify(t))}function As(t){return t?.events&&{events:t.events}}function Ft(t){return t?.metas?Ue(t):[]}var Mt;(function(t){t.SYNC="sync",t.JOIN="join",t.LEAVE="leave"})(Mt||={});var Ht=class{get state(){return this.presenceAdapter.state}constructor(t,e){this.channel=t,this.presenceAdapter=new Ts(this.channel.channelAdapter,e)}};function Os(t){if(t instanceof Error)return t;if(typeof t=="string")return Error(t);if(t&&typeof t=="object"){let e=t;if(typeof e.code=="number"){let r=typeof e.reason=="string"&&e.reason?` (${e.reason})`:"";return Error(`socket closed: ${e.code}${r}`,{cause:t})}return Error("channel error: transport failure",{cause:t})}return Error("channel error: connection lost")}var js=class{constructor(t,e,r){let s=Cs(r);this.channel=t.getSocket().channel(e,s),this.socket=t}get state(){return this.channel.state}set state(t){this.channel.state=t}get joinedOnce(){return this.channel.joinedOnce}get joinPush(){return this.channel.joinPush}get rejoinTimer(){return this.channel.rejoinTimer}on(t,e){return this.channel.on(t,e)}off(t,e){this.channel.off(t,e)}subscribe(t){return this.channel.join(t)}unsubscribe(t){return this.channel.leave(t)}teardown(){this.channel.teardown()}onClose(t){this.channel.onClose(t)}onError(t){return this.channel.onError(t)}push(t,e,r){let s;try{s=this.channel.push(t,e,r)}catch{throw Error(`tried to push '${t}' to '${this.channel.topic}' before joining. Use channel.subscribe() before pushing events`)}if(this.channel.pushBuffer.length>100){let i=this.channel.pushBuffer.shift();i.cancelTimeout(),this.socket.log("channel",`discarded push due to buffer overflow: ${i.event}`,i.payload())}return s}updateJoinPayload(t){let e=this.channel.joinPush.payload();this.channel.joinPush.payload=()=>Object.assign(Object.assign({},e),t)}canPush(){return this.socket.isConnected()&&this.state===D.joined}isJoined(){return this.state===D.joined}isJoining(){return this.state===D.joining}isClosed(){return this.state===D.closed}isLeaving(){return this.state===D.leaving}updateFilterBindings(t){this.channel.filterBindings=t}updatePayloadTransform(t){this.channel.onMessage=t}getChannel(){return this.channel}};function Cs(t){return{config:Object.assign({broadcast:{ack:!1,self:!1},presence:{key:"",enabled:!1},private:!1},t.config)}}let Ps=/[,()"\\]/,Is=t=>Ps.test(t)||t!==t.trim(),$s=t=>`"${t.replace(/\\/g,"\\\\").replace(/"/g,'\\"')}"`,Wt=t=>{let e=t===null?"null":String(t);return Is(e)?$s(e):e},xs=t=>t===null?"null":String(t),Ns=(t,e)=>{if(t==="in"){let r=Array.isArray(e)?e:[e];if(r.length===0)throw Error("Realtime `in` filter requires at least one value.");return`in.(${Array.from(new Set(r)).map(s=>Wt(s)).join(",")})`}return t==="is"?`is.${xs(e)}`:`${t}.${Wt(e)}`};var it=class{constructor(){this.filters=[]}add(t,e,r,s=!1){let i=s?"not.":"";return this.filters.push(`${t}=${i}${Ns(e,r)}`),this}eq(t,e){return this.add(t,"eq",e)}neq(t,e){return this.add(t,"neq",e)}gt(t,e){return this.add(t,"gt",e)}gte(t,e){return this.add(t,"gte",e)}lt(t,e){return this.add(t,"lt",e)}lte(t,e){return this.add(t,"lte",e)}in(t,e){return this.add(t,"in",e)}like(t,e){return this.add(t,"like",e)}ilike(t,e){return this.add(t,"ilike",e)}match(t,e){return this.add(t,"match",e)}imatch(t,e){return this.add(t,"imatch",e)}is(t,e){return this.add(t,"is",e)}isDistinct(t,e){return this.add(t,"isdistinct",e)}not(t,e,r){return this.add(t,e,r,!0)}build(){return this.filters.join(",")}toString(){return this.build()}};let Ls=()=>new it;var Kt;(function(t){t.ALL="*",t.INSERT="INSERT",t.UPDATE="UPDATE",t.DELETE="DELETE"})(Kt||={});var V;(function(t){t.BROADCAST="broadcast",t.PRESENCE="presence",t.POSTGRES_CHANGES="postgres_changes",t.SYSTEM="system"})(V||={});var q;(function(t){t.SUBSCRIBED="SUBSCRIBED",t.TIMED_OUT="TIMED_OUT",t.CLOSED="CLOSED",t.CHANNEL_ERROR="CHANNEL_ERROR"})(q||={});let Us=D;var Jt=class K{get state(){return this.channelAdapter.state}set state(e){this.channelAdapter.state=e}get joinedOnce(){return this.channelAdapter.joinedOnce}get timeout(){return this.socket.timeout}get joinPush(){return this.channelAdapter.joinPush}get rejoinTimer(){return this.channelAdapter.rejoinTimer}constructor(e,r={config:{}},s){if(this.topic=e,this.params=r,this.socket=s,this.bindings={},this.subTopic=e.replace(/^realtime:/i,""),this.params.config=Object.assign({broadcast:{ack:!1,self:!1},presence:{key:"",enabled:!1},private:!1},r.config),this.channelAdapter=new js(this.socket.socketAdapter,e,this.params),this.presence=new Ht(this),this._onClose(()=>{this.socket._remove(this)}),this._updateFilterTransform(),this.broadcastEndpointURL=Bt(this.socket.socketAdapter.endPointURL()),this.private=this.params.config.private||!1,!this.private&&this.params.config?.broadcast?.replay)throw Error(`tried to use replay on public channel '${this.topic}'. It must be a private channel.`)}subscribe(e,r=this.timeout){if(this.socket.isConnected()||this.socket.connect(),this.channelAdapter.isClosed()){let{config:{broadcast:s,presence:i,private:n,postgres_changes_options:a}}=this.params,o=this.bindings.postgres_changes?.map(u=>u.filter)??[],l=!!this.bindings[V.PRESENCE]&&this.bindings[V.PRESENCE].length>0||this.params.config.presence?.enabled===!0,h={},c=Object.assign({broadcast:s,presence:Object.assign(Object.assign({},i),{enabled:l}),postgres_changes:o,private:n},a?{postgres_changes_options:a}:{});this.socket.accessTokenValue&&(h.access_token=this.socket.accessTokenValue),this._onError(u=>{e?.(q.CHANNEL_ERROR,Os(u))}),this._onClose(()=>e?.(q.CLOSED)),this.updateJoinPayload(Object.assign({config:c},h)),this._updateFilterMessage();let d=a?.wait&&o.length>0?Math.max(r,(a.timeout??15e3)+1e4):r;this.channelAdapter.subscribe(d).receive("ok",async({postgres_changes:u})=>{if(this.socket._isManualToken()||this.socket.setAuth(),u===void 0){e?.(q.SUBSCRIBED);return}this._updatePostgresBindings(u,e)}).receive("error",u=>{this.state=D.errored;let m=Object.values(u).join(", ")||"error";e?.(q.CHANNEL_ERROR,Error(m,{cause:u}))}).receive("timeout",()=>{e?.(q.TIMED_OUT)})}return this}_updatePostgresBindings(e,r){let s=this.bindings.postgres_changes,i=s?.length??0,n=[];for(let a=0;a<i;a++){let o=s[a],{filter:{event:l,schema:h,table:c,filter:d}}=o,u=e&&e[a];if(u&&u.event===l&&K.isFilterValueEqual(u.schema,h)&&K.isFilterValueEqual(u.table,c)&&K.isFilterValueEqual(u.filter,d))n.push(Object.assign(Object.assign({},o),{id:u.id}));else{this.unsubscribe(),this.state=D.errored,r?.(q.CHANNEL_ERROR,Error("mismatch between server and client bindings for postgres changes"));return}}this.bindings.postgres_changes=n,this.state!=D.errored&&r&&r(q.SUBSCRIBED)}presenceState(){return this.presence.state}async track(e,r={}){return await this.send({type:"presence",event:"track",payload:e},r)}async untrack(e={}){return await this.send({type:"presence",event:"untrack"},e)}on(e,r,s){let i=this.channelAdapter.isJoined()||this.channelAdapter.isJoining(),n=e===V.PRESENCE||e===V.POSTGRES_CHANGES;if(i&&n)throw this.socket.log("channel",`cannot add \`${e}\` callbacks for ${this.topic} after \`subscribe()\`.`),Error(`cannot add \`${e}\` callbacks for ${this.topic} after \`subscribe()\`.`);return this._on(e,r,s)}async httpSend(e,r,s={}){if(r==null)return Promise.reject(Error("Payload is required for httpSend()"));let i=r instanceof ArrayBuffer||ArrayBuffer.isView(r),n={apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":i?"application/octet-stream":"application/json"};this.socket.accessTokenValue&&(n.Authorization=`Bearer ${this.socket.accessTokenValue}`);let a=new URL(this.broadcastEndpointURL);if(a.pathname+=`/${encodeURIComponent(this.subTopic)}/events/${encodeURIComponent(e)}`,this.private&&a.searchParams.set("private","true"),s.persist){if(!this.private)return Promise.reject(Error("Realtime httpSend() cannot store a message on a public channel."));let c=typeof s.persist=="object"?s.persist.ttl:void 0;c===void 0?a.searchParams.set("persist","true"):a.searchParams.set("persist[ttl]",String(c))}let o={method:"POST",headers:n,body:i?r:JSON.stringify(r)},l=await this._fetchWithTimeout(a.toString(),o,s.timeout??this.timeout);if(l.status===202)return{success:!0};if(l.status===404)return Promise.reject(Error("httpSend() requires Realtime server v2.97.0 or newer; the endpoint returned 404. Update your Supabase CLI to a recent version, or upgrade the Realtime server in your self-hosted setup. See https://github.com/supabase/supabase-js/blob/master/packages/core/realtime-js/migrations/httpsend-server-version.md"));let h=l.statusText;try{let c=await l.json();h=c.error||c.message||h}catch{}return Promise.reject(Error(h))}async send(e,r={}){if(e.type==="broadcast"&&e.persist&&(!this.private||this.socket.vsn===xt)){let s=this.private?"Realtime send() cannot store a message with protocol 1.0.0. Use httpSend() or connect with vsn 2.0.0.":"Realtime send() cannot store a message on a public channel.";return this.socket.hasLogger()?this.socket.log("channel",s):console.error(s),"error"}if(!this.channelAdapter.canPush()&&e.type==="broadcast"){let s="Realtime send() is automatically falling back to REST API. This behavior will be deprecated in the future. Please use httpSend() explicitly for REST delivery.";this.socket.hasLogger()?this.socket.log("channel",s):console.warn(s);let{event:i,payload:n}=e;if(e.persist){let l="Realtime send() fell back to REST and cannot store this message. The batch endpoint does not support persistence. Use httpSend() or send after the channel is connected and subscribed.";return this.socket.hasLogger()?this.socket.log("channel",l):console.error(l),"error"}let a={apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":"application/json"};this.socket.accessTokenValue&&(a.Authorization=`Bearer ${this.socket.accessTokenValue}`);let o={method:"POST",headers:a,body:JSON.stringify({messages:[{topic:this.subTopic,event:i,payload:n,private:this.private}]})};try{let l=await this._fetchWithTimeout(this.broadcastEndpointURL,o,r.timeout??this.timeout);return await l.body?.cancel(),l.ok?"ok":"error"}catch(l){return l instanceof Error&&l.name==="AbortError"?"timed out":"error"}}else return new Promise(s=>{let i=this.channelAdapter.push(e.type,e,r.timeout||this.timeout);e.type==="broadcast"&&!this.params?.config?.broadcast?.ack&&s("ok"),i.receive("ok",()=>s("ok")),i.receive("error",n=>s(e.persist&&typeof n?.error=="string"?n.error:"error")),i.receive("timeout",()=>s("timed out"))})}updateJoinPayload(e){this.channelAdapter.updateJoinPayload(e)}async unsubscribe(e=this.timeout){return new Promise(r=>{this.channelAdapter.unsubscribe(e).receive("ok",()=>r("ok")).receive("timeout",()=>r("timed out")).receive("error",()=>r("error"))})}teardown(){this.channelAdapter.teardown()}async _fetchWithTimeout(e,r,s){let i=new AbortController,n=setTimeout(()=>i.abort(),s),a=await this.socket.fetch(e,Object.assign(Object.assign({},r),{signal:i.signal}));return clearTimeout(n),a}_on(e,r,s){let i=e.toLocaleLowerCase(),n=r?.filter;if((n instanceof it||typeof n=="object"&&n&&typeof n.build=="function")&&(r=Object.assign(Object.assign({},r),{filter:n.build()})),i===V.POSTGRES_CHANGES&&this.bindings[i]?.find(l=>K.isSamePostgresFilter(l.filter,r)))return this.socket.log("error",`duplicate \`postgres_changes\` binding for ${this.topic} ignored`,r),this;let a=this.channelAdapter.on(e,s),o={type:i,filter:r,callback:s,ref:a};return this.bindings[i]?this.bindings[i].push(o):this.bindings[i]=[o],this._updateFilterMessage(),this}_onClose(e){this.channelAdapter.onClose(e)}_onError(e){this.channelAdapter.onError(e)}_updateFilterMessage(){this.channelAdapter.updateFilterBindings((e,r,s)=>{let i=e.event.toLocaleLowerCase();if(this._notThisChannelEvent(i,s))return!1;let n=this.bindings[i]?.find(a=>a.ref===e.ref);if(!n)return!0;if(["broadcast","presence","postgres_changes"].includes(i))if("id"in n){let a=n.id,o=n.filter?.event;return a&&r.ids?.includes(a)&&(o==="*"||o?.toLocaleLowerCase()===r.data?.type.toLocaleLowerCase())}else{let a=n?.filter?.event?.toLocaleLowerCase();return a==="*"||a===r?.event?.toLocaleLowerCase()}else return n.type.toLocaleLowerCase()===i})}_notThisChannelEvent(e,r){let{close:s,error:i,leave:n,join:a}=Nt;return r&&[s,i,n,a].includes(e)&&r!==this.joinPush.ref}_updateFilterTransform(){this.channelAdapter.updatePayloadTransform((e,r,s)=>{if(typeof r=="object"&&"ids"in r){let i=r.data,{schema:n,table:a,commit_timestamp:o,type:l,errors:h}=i;return Object.assign(Object.assign({},{schema:n,table:a,commit_timestamp:o,eventType:l,new:{},old:{},errors:h}),this._getPayloadRecords(i))}return r})}copyBindings(e){if(this.joinedOnce)throw Error("cannot copy bindings into joined channel");for(let r in e.bindings)for(let s of e.bindings[r])this._on(s.type,s.filter,s.callback)}static isFilterValueEqual(e,r){return(e??void 0)===(r??void 0)}static isSamePostgresFilter(e,r){let s=e?.select?.join()??void 0,i=r?.select?.join()??void 0;return e?.event===r?.event&&K.isFilterValueEqual(e?.schema,r?.schema)&&K.isFilterValueEqual(e?.table,r?.table)&&K.isFilterValueEqual(e?.filter,r?.filter)&&s===i}_getPayloadRecords(e){let r={new:{},old:{}};return(e.type==="INSERT"||e.type==="UPDATE")&&(r.new=Ut(e.columns,e.record)),(e.type==="UPDATE"||e.type==="DELETE")&&(r.old=Ut(e.columns,e.old_record)),r}},Ds=class{constructor(t,e){this.socket=new Es(t,e)}get timeout(){return this.socket.timeout}get endPoint(){return this.socket.endPoint}get transport(){return this.socket.transport}get heartbeatIntervalMs(){return this.socket.heartbeatIntervalMs}get heartbeatCallback(){return this.socket.heartbeatCallback}set heartbeatCallback(t){this.socket.heartbeatCallback=t}get heartbeatTimer(){return this.socket.heartbeatTimer}get pendingHeartbeatRef(){return this.socket.pendingHeartbeatRef}get reconnectTimer(){return this.socket.reconnectTimer}get vsn(){return this.socket.vsn}get encode(){return this.socket.encode}get decode(){return this.socket.decode}get reconnectAfterMs(){return this.socket.reconnectAfterMs}get sendBuffer(){return this.socket.sendBuffer}get stateChangeCallbacks(){return this.socket.stateChangeCallbacks}connect(){this.socket.connect()}disconnect(t,e,r,s=1e4){return new Promise(i=>{setTimeout(()=>i("timeout"),s),this.socket.disconnect(()=>{t(),i("ok")},e,r)})}push(t){this.socket.push(t)}log(t,e,r){this.socket.log(t,e,r)}hasLogger(){return this.socket.hasLogger()}makeRef(){return this.socket.makeRef()}onOpen(t){this.socket.onOpen(t)}onClose(t){this.socket.onClose(t)}onError(t){this.socket.onError(t)}onMessage(t){this.socket.onMessage(t)}isConnected(){return this.socket.isConnected()}isConnecting(){return this.socket.connectionState()==et.connecting}isDisconnecting(){return this.socket.connectionState()==et.closing}connectionState(){return this.socket.connectionState()}endPointURL(){return this.socket.endPointURL()}sendHeartbeat(){this.socket.sendHeartbeat()}getSocket(){return this.socket}};let Gt={HEARTBEAT_INTERVAL:25e3,RECONNECT_DELAY:10,HEARTBEAT_TIMEOUT_FALLBACK:100},Bs=[1e3,2e3,5e3,1e4];function qs(){let t=new Map;return{get length(){return t.size},clear(){t.clear()},getItem(e){return t.has(e)?t.get(e):null},key(e){return Array.from(t.keys())[e]??null},removeItem(e){t.delete(e)},setItem(e,r){t.set(e,String(r))}}}function Fs(){try{if(typeof globalThis<"u"&&globalThis.sessionStorage)return globalThis.sessionStorage}catch{}return qs()}var Vt=class{get endPoint(){return this.socketAdapter.endPoint}get timeout(){return this.socketAdapter.timeout}get transport(){return this.socketAdapter.transport}get heartbeatCallback(){return this.socketAdapter.heartbeatCallback}get heartbeatIntervalMs(){return this.socketAdapter.heartbeatIntervalMs}get heartbeatTimer(){return this.worker?this._workerHeartbeatTimer:this.socketAdapter.heartbeatTimer}get pendingHeartbeatRef(){return this.worker?this._pendingWorkerHeartbeatRef:this.socketAdapter.pendingHeartbeatRef}get reconnectTimer(){return this.socketAdapter.reconnectTimer}get vsn(){return this.socketAdapter.vsn}get encode(){return this.socketAdapter.encode}get decode(){return this.socketAdapter.decode}get reconnectAfterMs(){return this.socketAdapter.reconnectAfterMs}get sendBuffer(){return this.socketAdapter.sendBuffer}get stateChangeCallbacks(){return this.socketAdapter.stateChangeCallbacks}constructor(t,e){if(this.channels=[],this.accessTokenValue=null,this.accessToken=null,this.apiKey=null,this.httpEndpoint="",this.headers={},this.params={},this.ref=0,this.serializer=new ls,this._manuallySetToken=!1,this._authPromise=null,this._authGeneration=0,this._workerHeartbeatTimer=void 0,this._pendingWorkerHeartbeatRef=null,this._pendingDisconnectTimer=null,this._disconnectOnEmptyChannelsAfterMs=0,this._resolveFetch=r=>r?(...s)=>r(...s):(...s)=>fetch(...s),!e?.params?.apikey)throw Error("API key is required to connect to Realtime");this.apiKey=e.params.apikey,this.socketAdapter=new Ds(t,this._initializeOptions(e)),this.httpEndpoint=Bt(t),this.fetch=this._resolveFetch(e?.fetch)}connect(){if(!(this.isConnecting()||this.isDisconnecting()||this.isConnected())){this.accessToken&&!this._authPromise&&this._setAuthSafely("connect"),this._setupConnectionHandlers();try{this.socketAdapter.connect()}catch(t){let e=t.message;throw Error(`WebSocket not available: ${e}`)}this._handleNodeJsRaceCondition()}}endpointURL(){return this.socketAdapter.endPointURL()}async disconnect(t,e){return this._cancelPendingDisconnect(),this.isDisconnecting()?"ok":await this.socketAdapter.disconnect(()=>{clearInterval(this._workerHeartbeatTimer),this._terminateWorker()},t,e)}getChannels(){return this.channels}async removeChannel(t){let e=await t.unsubscribe();return e==="ok"&&t.teardown(),e}async removeAllChannels(){let t=this.channels.map(async r=>{let s=await r.unsubscribe();return r.teardown(),s}),e=await Promise.all(t);return await this.disconnect(),e}log(t,e,r){this.socketAdapter.log(t,e,r)}hasLogger(){return this.socketAdapter.hasLogger()}connectionState(){return this.socketAdapter.connectionState()||et.closed}isConnected(){return this.socketAdapter.isConnected()}isConnecting(){return this.socketAdapter.isConnecting()}isDisconnecting(){return this.socketAdapter.isDisconnecting()}channel(t,e={config:{}}){let r=`realtime:${t}`,s=this.getChannels().find(i=>i.topic===r);if(s)return s;{let i=new Jt(`realtime:${t}`,e,this);return this._cancelPendingDisconnect(),this.channels.push(i),i}}push(t){this.socketAdapter.push(t)}async setAuth(t=null){let e=++this._authGeneration,r=this._performAuth(t,e);e===this._authGeneration&&(this._authPromise=r);try{await r}finally{this._authPromise===r&&(this._authPromise=null)}}_isManualToken(){return this._manuallySetToken}async sendHeartbeat(){this.socketAdapter.sendHeartbeat()}onHeartbeat(t){this.socketAdapter.heartbeatCallback=this._wrapHeartbeatCallback(t)}_makeRef(){return this.socketAdapter.makeRef()}_remove(t){this.channels=this.channels.filter(e=>e.topic!==t.topic),this.channels.length===0&&(this.log("transport","no channels remaining, scheduling disconnect"),this._schedulePendingDisconnect())}_schedulePendingDisconnect(){if(this._cancelPendingDisconnect(),this._disconnectOnEmptyChannelsAfterMs===0){this.log("transport","disconnecting immediately - no channels"),this.disconnect();return}this._pendingDisconnectTimer=setTimeout(()=>{this._pendingDisconnectTimer=null,this.channels.length===0&&(this.log("transport","deferred disconnect fired - no channels, disconnecting"),this.disconnect())},this._disconnectOnEmptyChannelsAfterMs),this.log("transport",`deferred disconnect scheduled in ${this._disconnectOnEmptyChannelsAfterMs}ms`)}_cancelPendingDisconnect(){this._pendingDisconnectTimer!==null&&(this.log("transport","pending disconnect cancelled - channel activity detected"),clearTimeout(this._pendingDisconnectTimer),this._pendingDisconnectTimer=null)}async _performAuth(t,e){let r,s=!1;if(t)r=t,s=!0;else if(this.accessToken)try{r=await this.accessToken()}catch(i){this.log("error","Error fetching access token from callback",i),r=this.accessTokenValue}else r=this.accessTokenValue;e===this._authGeneration&&(this.accessToken?this._manuallySetToken=!1:s&&(this._manuallySetToken=!0),this.accessTokenValue!=r&&(this.accessTokenValue=r,this.channels.forEach(i=>{let n={access_token:r,version:"realtime-js/2.120.0"};i.updateJoinPayload(n),i.joinedOnce&&i.channelAdapter.isJoined()&&i.channelAdapter.push(Nt.access_token,{access_token:r})})))}async _waitForAuthIfNeeded(){this._authPromise&&await this._authPromise}_setAuthSafely(t="general"){this._isManualToken()||this.setAuth().catch(e=>{this.log("error",`Error setting auth in ${t}`,e)})}_setupConnectionHandlers(){this.socketAdapter.onOpen(()=>{(this._authPromise||(this.accessToken&&!this.accessTokenValue?this.setAuth():Promise.resolve())).catch(t=>{this.log("error","error waiting for auth on connect",t)}),this.worker&&!this.workerRef&&this._startWorkerHeartbeat()}),this.socketAdapter.onClose(()=>{this.worker&&this.workerRef&&this._terminateWorker()}),this.socketAdapter.onMessage(t=>{t.ref&&t.ref===this._pendingWorkerHeartbeatRef&&(this._pendingWorkerHeartbeatRef=null)})}_handleNodeJsRaceCondition(){this.socketAdapter.isConnected()&&this.socketAdapter.getSocket().onConnOpen()}_wrapHeartbeatCallback(t){return(e,r)=>{e!=="disconnected"&&(e=="sent"&&this._setAuthSafely(),t&&t(e,r))}}_startWorkerHeartbeat(){this.workerUrl?this.log("worker",`starting worker for from ${this.workerUrl}`):this.log("worker","starting default worker");let t=this._workerObjectUrl(this.workerUrl);this.workerRef=new Worker(t),this.workerRef.onerror=e=>{this.log("worker","worker error",e.message),this._terminateWorker(),this.disconnect()},this.workerRef.onmessage=e=>{e.data.event==="keepAlive"&&this.sendHeartbeat()},this.workerRef.postMessage({event:"start",interval:this.heartbeatIntervalMs})}_terminateWorker(){this.workerRef&&=(this.log("worker","terminating worker"),this.workerRef.terminate(),void 0)}_workerObjectUrl(t){let e;if(t)e=t;else{let r=new Blob([`
  addEventListener("message", (e) => {
    if (e.data.event === "start") {
      setInterval(() => postMessage({ event: "keepAlive" }), e.data.interval);
    }
  });`],{type:"application/javascript"});e=URL.createObjectURL(r)}return e}_initializeOptions(t){this.worker=t?.worker??!1,this.accessToken=t?.accessToken??null;let e={};e.timeout=t?.timeout??1e4,e.heartbeatIntervalMs=t?.heartbeatIntervalMs??Gt.HEARTBEAT_INTERVAL,this._disconnectOnEmptyChannelsAfterMs=t?.disconnectOnEmptyChannelsAfterMs??2*(t?.heartbeatIntervalMs??Gt.HEARTBEAT_INTERVAL),e.transport=t?.transport??$t.getWebSocketConstructor(),e.params=t?.params,e.logger=t?.logger,e.heartbeatCallback=this._wrapHeartbeatCallback(t?.heartbeatCallback),e.sessionStorage=t?.sessionStorage??Fs(),e.reconnectAfterMs=t?.reconnectAfterMs??(n=>Bs[n-1]||1e4);let r,s,i=t?.vsn??"2.0.0";switch(i){case xt:r=(n,a)=>a(JSON.stringify(n)),s=(n,a)=>a(JSON.parse(n));break;case"2.0.0":r=this.serializer.encode.bind(this.serializer),s=this.serializer.decode.bind(this.serializer);break;default:throw Error(`Unsupported serializer version: ${i}`)}if(e.vsn=i,e.encode=t?.encode??r,e.decode=t?.decode??s,e.beforeReconnect=this._reconnectAuth.bind(this),(t?.logLevel||t?.log_level)&&(this.logLevel=t.logLevel||t.log_level,e.params=Object.assign(Object.assign({},e.params),{log_level:this.logLevel})),this.worker){if(typeof window<"u"&&!window.Worker)throw Error("Web Worker is not supported");this.workerUrl=t?.workerUrl,e.autoSendHeartbeat=!this.worker}return e}async _reconnectAuth(){await this._waitForAuthIfNeeded(),this.isConnected()||this.connect()}},me=class extends Error{constructor(t,e){super(t),this.name="IcebergError",this.status=e.status,this.icebergType=e.icebergType,this.icebergCode=e.icebergCode,this.details=e.details,this.isCommitStateUnknown=e.icebergType==="CommitStateUnknownException"||[500,502,504].includes(e.status)&&e.icebergType?.includes("CommitState")===!0}isNotFound(){return this.status===404}isConflict(){return this.status===409}isAuthenticationTimeout(){return this.status===419}};function Ms(t,e,r){let s=new URL(e,t);if(r)for(let[i,n]of Object.entries(r))n!==void 0&&s.searchParams.set(i,n);return s.toString()}async function Hs(t){return!t||t.type==="none"?{}:t.type==="bearer"?{Authorization:`Bearer ${t.token}`}:t.type==="header"?{[t.name]:t.value}:t.type==="custom"?await t.getHeaders():{}}function Ws(t){let e=t.fetchImpl??globalThis.fetch;return{async request({method:r,path:s,query:i,body:n,headers:a}){let o=Ms(t.baseUrl,s,i),l=await Hs(t.auth),h=await e(o,{method:r,headers:{...n?{"Content-Type":"application/json"}:{},...l,...a},body:n?JSON.stringify(n):void 0}),c=await h.text(),d=(h.headers.get("content-type")||"").includes("application/json"),u=d&&c?JSON.parse(c):c;if(!h.ok){let m=d?u:void 0,w=m?.error;throw new me(w?.message??`Request failed with status ${h.status}`,{status:h.status,icebergType:w?.type,icebergCode:w?.code,details:m})}return{status:h.status,headers:h.headers,data:u}}}}function De(t){return t.join("")}var Ks=class{constructor(t,e=""){this.client=t,this.prefix=e}async listNamespaces(t){let e=t?{parent:De(t.namespace)}:void 0;return(await this.client.request({method:"GET",path:`${this.prefix}/namespaces`,query:e})).data.namespaces.map(r=>({namespace:r}))}async createNamespace(t,e){let r={namespace:t.namespace,properties:e?.properties};return(await this.client.request({method:"POST",path:`${this.prefix}/namespaces`,body:r})).data}async dropNamespace(t){await this.client.request({method:"DELETE",path:`${this.prefix}/namespaces/${De(t.namespace)}`})}async loadNamespaceMetadata(t){return{properties:(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${De(t.namespace)}`})).data.properties}}async namespaceExists(t){try{return await this.client.request({method:"HEAD",path:`${this.prefix}/namespaces/${De(t.namespace)}`}),!0}catch(e){if(e instanceof me&&e.status===404)return!1;throw e}}async createNamespaceIfNotExists(t,e){try{return await this.createNamespace(t,e)}catch(r){if(r instanceof me&&r.status===409)return;throw r}}};function ne(t){return t.join("")}var Js=class{constructor(t,e="",r){this.client=t,this.prefix=e,this.accessDelegation=r}async listTables(t){return(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${ne(t.namespace)}/tables`})).data.identifiers}async createTable(t,e){let r={};return this.accessDelegation&&(r["X-Iceberg-Access-Delegation"]=this.accessDelegation),(await this.client.request({method:"POST",path:`${this.prefix}/namespaces/${ne(t.namespace)}/tables`,body:e,headers:r})).data.metadata}async updateTable(t,e){let r=await this.client.request({method:"POST",path:`${this.prefix}/namespaces/${ne(t.namespace)}/tables/${t.name}`,body:e});return{"metadata-location":r.data["metadata-location"],metadata:r.data.metadata}}async dropTable(t,e){await this.client.request({method:"DELETE",path:`${this.prefix}/namespaces/${ne(t.namespace)}/tables/${t.name}`,query:{purgeRequested:String(e?.purge??!1)}})}async loadTable(t){let e={};return this.accessDelegation&&(e["X-Iceberg-Access-Delegation"]=this.accessDelegation),(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${ne(t.namespace)}/tables/${t.name}`,headers:e})).data.metadata}async tableExists(t){let e={};this.accessDelegation&&(e["X-Iceberg-Access-Delegation"]=this.accessDelegation);try{return await this.client.request({method:"HEAD",path:`${this.prefix}/namespaces/${ne(t.namespace)}/tables/${t.name}`,headers:e}),!0}catch(r){if(r instanceof me&&r.status===404)return!1;throw r}}async createTableIfNotExists(t,e){try{return await this.createTable(t,e)}catch(r){if(r instanceof me&&r.status===409)return await this.loadTable({namespace:t.namespace,name:e.name});throw r}}},Gs=class{constructor(t){let e="v1";t.catalogName&&(e+=`/${t.catalogName}`),this.client=Ws({baseUrl:t.baseUrl.endsWith("/")?t.baseUrl:`${t.baseUrl}/`,auth:t.auth,fetchImpl:t.fetch}),this.accessDelegation=t.accessDelegation?.join(","),this.namespaceOps=new Ks(this.client,e),this.tableOps=new Js(this.client,e,this.accessDelegation)}async listNamespaces(t){return this.namespaceOps.listNamespaces(t)}async createNamespace(t,e){return this.namespaceOps.createNamespace(t,e)}async dropNamespace(t){await this.namespaceOps.dropNamespace(t)}async loadNamespaceMetadata(t){return this.namespaceOps.loadNamespaceMetadata(t)}async listTables(t){return this.tableOps.listTables(t)}async createTable(t,e){return this.tableOps.createTable(t,e)}async updateTable(t,e){return this.tableOps.updateTable(t,e)}async dropTable(t,e){await this.tableOps.dropTable(t,e)}async loadTable(t){return this.tableOps.loadTable(t)}async namespaceExists(t){return this.namespaceOps.namespaceExists(t)}async tableExists(t){return this.tableOps.tableExists(t)}async createNamespaceIfNotExists(t,e){return this.namespaceOps.createNamespaceIfNotExists(t,e)}async createTableIfNotExists(t,e){return this.tableOps.createTableIfNotExists(t,e)}};function ye(t){"@babel/helpers - typeof";return ye=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},ye(t)}function Vs(t,e){if(ye(t)!="object"||!t)return t;var r=t[Symbol.toPrimitive];if(r!==void 0){var s=r.call(t,e||"default");if(ye(s)!="object")return s;throw TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(t)}function zs(t){var e=Vs(t,"string");return ye(e)=="symbol"?e:e+""}function Ys(t,e,r){return(e=zs(e))in t?Object.defineProperty(t,e,{value:r,enumerable:!0,configurable:!0,writable:!0}):t[e]=r,t}function zt(t,e){var r=Object.keys(t);if(Object.getOwnPropertySymbols){var s=Object.getOwnPropertySymbols(t);e&&(s=s.filter(function(i){return Object.getOwnPropertyDescriptor(t,i).enumerable})),r.push.apply(r,s)}return r}function b(t){for(var e=1;e<arguments.length;e++){var r=arguments[e]==null?{}:arguments[e];e%2?zt(Object(r),!0).forEach(function(s){Ys(t,s,r[s])}):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(r)):zt(Object(r)).forEach(function(s){Object.defineProperty(t,s,Object.getOwnPropertyDescriptor(r,s))})}return t}var be=class extends Error{constructor(t,e="storage",r,s){super(t),this.__isStorageError=!0,this.namespace=e,this.name=e==="vectors"?"StorageVectorsError":"StorageError",this.status=r,this.statusCode=s}toJSON(){return{name:this.name,message:this.message,status:this.status,statusCode:this.statusCode}}};function nt(t){return typeof t=="object"&&!!t&&"__isStorageError"in t}var Be=class extends be{constructor(t,e,r,s="storage",i){super(t,s,e,r),this.name=s==="vectors"?"StorageVectorsApiError":"StorageApiError",this.status=e,this.statusCode=r,this.code=i}toJSON(){return b(b({},super.toJSON()),{},{code:this.code})}},Xs=class extends be{constructor(t,e,r="storage"){super(t,r),this.name=r==="vectors"?"StorageVectorsUnknownError":"StorageUnknownError",this.originalError=e}};function qe(t,e,r){let s=b({},t),i=e.toLowerCase();for(let n of Object.keys(s))n.toLowerCase()===i&&delete s[n];return s[i]=r,s}function Qs(t){let e={};for(let[r,s]of Object.entries(t))e[r.toLowerCase()]=s;return e}let Zs=t=>t?(...e)=>t(...e):(...e)=>fetch(...e),ei=t=>{if(typeof t!="object"||!t)return!1;let e=Object.getPrototypeOf(t);return(e===null||e===Object.prototype||Object.getPrototypeOf(e)===null)&&!(Symbol.toStringTag in t)&&!(Symbol.iterator in t)},at=t=>{if(Array.isArray(t))return t.map(r=>at(r));if(typeof t=="function"||t!==Object(t))return t;let e={};return Object.entries(t).forEach(([r,s])=>{let i=r.replace(/([-_][a-z])/gi,n=>n.toUpperCase().replace(/[-_]/g,""));e[i]=at(s)}),e},ti=t=>!t||typeof t!="string"||t.length===0||t.length>100||t.trim()!==t||t.includes("/")||t.includes("\\")?!1:/^[\w!.\*'() &$@=;:+,?-]+$/.test(t),Fe=t=>t.split("/").map(encodeURIComponent).join("/"),Yt=t=>{if(typeof t=="object"&&t){let e=t;if(typeof e.msg=="string")return e.msg;if(typeof e.message=="string")return e.message;if(typeof e.error_description=="string")return e.error_description;if(typeof e.error=="string")return e.error;if(typeof e.error=="object"&&e.error!==null){let r=e.error;if(typeof r.message=="string")return r.message}}return JSON.stringify(t)},ri=async(t,e,r,s)=>{if(typeof t=="object"&&t&&"json"in t&&typeof t.json=="function"){let i=t,n=parseInt(String(i.status),10);Number.isFinite(n)||(n=500),i.json().then(a=>{let o=a?.statusCode||a?.code||n+"";e(new Be(Yt(a),n,o,s,a?.code))}).catch(()=>{let a=n+"";e(new Be(i.statusText||`HTTP ${n} error`,n,a,s))})}else e(new Xs(Yt(t),t,s))},si=(t,e,r,s)=>{let i={method:t,headers:e?.headers||{}};if(t==="GET"||t==="HEAD"||!s)return b(b({},i),r);if(ei(s)){let n=e?.headers||{},a;for(let[o,l]of Object.entries(n))o.toLowerCase()==="content-type"&&(a=l);i.headers=qe(n,"Content-Type",a??"application/json"),i.body=JSON.stringify(s)}else i.body=s;return e?.duplex&&(i.duplex=e.duplex),b(b({},i),r)};async function we(t,e,r,s,i,n,a){return new Promise((o,l)=>{t(r,si(e,s,i,n)).then(h=>{if(!h.ok)throw h;if(s?.noResolveJson)return h;if(a==="vectors"){let c=h.headers.get("content-type");if(h.headers.get("content-length")==="0"||h.status===204||!c||!c.includes("application/json"))return{}}return h.json()}).then(h=>o(h)).catch(h=>ri(h,l,s,a))})}function Xt(t="storage"){return{get:async(e,r,s,i)=>we(e,"GET",r,s,i,void 0,t),post:async(e,r,s,i,n)=>we(e,"POST",r,i,n,s,t),put:async(e,r,s,i,n)=>we(e,"PUT",r,i,n,s,t),head:async(e,r,s,i)=>we(e,"HEAD",r,b(b({},s),{},{noResolveJson:!0}),i,void 0,t),remove:async(e,r,s,i,n)=>we(e,"DELETE",r,i,n,s,t)}}let{get:ae,post:I,put:Me,head:Hn,remove:oe}=Xt("storage"),j=Xt("vectors");var le=class{constructor(t,e={},r,s="storage"){this.shouldThrowOnError=!1,this.url=t,this.headers=Qs(e),this.fetch=Zs(r),this.namespace=s}throwOnError(){return this.shouldThrowOnError=!0,this}setHeader(t,e){return this.headers=qe(this.headers,t,e),this}async handleOperation(t){var e=this;try{return{data:await t(),error:null}}catch(r){if(e.shouldThrowOnError)throw r;if(nt(r))return{data:null,error:r};throw r}}};let Qt;Qt=Symbol.toStringTag;var ii=class{constructor(t,e){this.downloadFn=t,this.shouldThrowOnError=e,this[Qt]="StreamDownloadBuilder",this.promise=null}then(t,e){return this.getPromise().then(t,e)}catch(t){return this.getPromise().catch(t)}finally(t){return this.getPromise().finally(t)}getPromise(){return this.promise||=this.execute(),this.promise}async execute(){var t=this;try{return{data:(await t.downloadFn()).body,error:null}}catch(e){if(t.shouldThrowOnError)throw e;if(nt(e))return{data:null,error:e};throw e}}};let Zt;Zt=Symbol.toStringTag;var ni=class{constructor(t,e){this.downloadFn=t,this.shouldThrowOnError=e,this[Zt]="BlobDownloadBuilder",this.promise=null}asStream(){return new ii(this.downloadFn,this.shouldThrowOnError)}then(t,e){return this.getPromise().then(t,e)}catch(t){return this.getPromise().catch(t)}finally(t){return this.getPromise().finally(t)}getPromise(){return this.promise||=this.execute(),this.promise}async execute(){var t=this;try{return{data:await(await t.downloadFn()).blob(),error:null}}catch(e){if(t.shouldThrowOnError)throw e;if(nt(e))return{data:null,error:e};throw e}}};function er(t,e){let r=new URL(t),s=e.pathname.endsWith("/")?e.pathname:`${e.pathname}/`;if(r.origin!==e.origin||!r.pathname.startsWith(s))throw new be("Object path escapes the intended bucket endpoint");return r.href}let ot={limit:100,offset:0,sortBy:{column:"name",order:"asc"}},ai={cacheControl:"3600",contentType:"text/plain;charset=UTF-8",upsert:!1};function tr(t){let e=Object.fromEntries(Object.entries(t??{}).filter(([,r])=>r!==void 0));return b(b({},ai),e)}var oi=class extends le{constructor(t,e={},r,s){super(t,e,s,"storage"),this.bucketId=r}async uploadOrUpdate(t,e,r,s){var i=this;return i.handleOperation(async()=>{let n,a=tr(s),o=b(b({},i.headers),t==="POST"&&{"x-upsert":String(a.upsert)}),l=a.metadata;if(typeof Blob<"u"&&r instanceof Blob||typeof FormData<"u"&&r instanceof FormData?n=i.prepareUploadFormData(r,a):(n=r,o["cache-control"]=`max-age=${a.cacheControl}`,o["content-type"]=a.contentType,a.contentEncoding&&(o["content-encoding"]=a.contentEncoding),l&&(o["x-metadata"]=i.toBase64(i.encodeMetadata(l))),(typeof ReadableStream<"u"&&n instanceof ReadableStream||n&&typeof n=="object"&&"pipe"in n&&typeof n.pipe=="function")&&!a.duplex&&(a.duplex="half")),s?.headers)for(let[d,u]of Object.entries(s.headers))o=qe(o,d,u);let h=i._removeEmptyFolders(e),c=await(t=="PUT"?Me:I)(i.fetch,i._getRequestUrl("object",h),n,b({headers:o},a?.duplex?{duplex:a.duplex}:{}));return{path:h,id:c.Id,fullPath:c.Key}})}async upload(t,e,r){return this.uploadOrUpdate("POST",t,e,r)}async uploadToSignedUrl(t,e,r,s){var i=this;let n=i._removeEmptyFolders(t);return i.handleOperation(async()=>{let a=new URL(i._getRequestUrl("object/upload/sign",n));a.searchParams.set("token",e);let o,l=tr(s),h=b(b({},i.headers),{"x-upsert":String(l.upsert)}),c=l.metadata;if(typeof Blob<"u"&&r instanceof Blob||typeof FormData<"u"&&r instanceof FormData?o=i.prepareUploadFormData(r,l):(o=r,h["cache-control"]=`max-age=${l.cacheControl}`,h["content-type"]=l.contentType,l.contentEncoding&&(h["content-encoding"]=l.contentEncoding),c&&(h["x-metadata"]=i.toBase64(i.encodeMetadata(c))),(typeof ReadableStream<"u"&&o instanceof ReadableStream||o&&typeof o=="object"&&"pipe"in o&&typeof o.pipe=="function")&&!l.duplex&&(l.duplex="half")),s?.headers)for(let[d,u]of Object.entries(s.headers))h=qe(h,d,u);return{path:n,fullPath:(await Me(i.fetch,a.toString(),o,b({headers:h},l?.duplex?{duplex:l.duplex}:{}))).Key}})}async createSignedUploadUrl(t,e){var r=this;return r.handleOperation(async()=>{let s=b({},r.headers);e?.upsert&&(s["x-upsert"]="true");let i=await I(r.fetch,r._getRequestUrl("object/upload/sign",t),{},{headers:s}),n=new URL(r.url+i.url),a=n.searchParams.get("token");if(!a)throw new be("No token returned by API");return{signedUrl:n.toString(),path:t,token:a}})}async update(t,e,r){return this.uploadOrUpdate("PUT",t,e,r)}async move(t,e,r){var s=this;return s.handleOperation(async()=>await I(s.fetch,`${s.url}/object/move`,{bucketId:s.bucketId,sourceKey:t,destinationKey:e,destinationBucket:r?.destinationBucket,sourceVersionId:r?.sourceVersionId},{headers:s.headers}))}async copy(t,e,r){var s=this;return s.handleOperation(async()=>{let i=r;return{path:(await I(s.fetch,`${s.url}/object/copy`,{bucketId:s.bucketId,sourceKey:t,destinationKey:e,destinationBucket:r?.destinationBucket,sourceVersionId:r?.sourceVersionId,copyMetadata:typeof i?.copyMetadata=="boolean"?i.copyMetadata:void 0,metadata:i?.copyMetadata===!1?i.metadata:void 0},{headers:s.headers})).Key}})}async createSignedUrl(t,e,r){var s=this;return s.handleOperation(async()=>{let i=typeof r?.transform=="object"&&r.transform!==null&&Object.keys(r.transform).length>0,n=await I(s.fetch,s._getRequestUrl("object/sign",t),b(b({expiresIn:e},i?{transform:r.transform}:{}),r?.versionId==null?{}:{versionId:r.versionId}),{headers:s.headers}),a=new URLSearchParams;r?.download&&a.set("download",r.download===!0?"":r.download),r?.cacheNonce!=null&&a.set("cacheNonce",String(r.cacheNonce));let o=a.toString();return{signedUrl:encodeURI(`${s.url}${n.signedURL}${o?`&${o}`:""}`)}})}async createSignedUrls(t,e,r){var s=this;return s.handleOperation(async()=>{let i=await I(s.fetch,`${s.url}/object/sign/${s.bucketId}`,{expiresIn:e,paths:t},{headers:s.headers}),n=new URLSearchParams;r?.download&&n.set("download",r.download===!0?"":r.download),r?.cacheNonce!=null&&n.set("cacheNonce",String(r.cacheNonce));let a=n.toString();return i.map(o=>b(b({},o),{},{signedUrl:o.signedURL?encodeURI(`${s.url}${o.signedURL}${a?`&${a}`:""}`):null}))})}download(t,e,r){let s=typeof e?.transform=="object"&&e.transform!==null&&Object.keys(e.transform).length>0?"render/image/authenticated":"object",i=new URLSearchParams;e?.transform&&this.applyTransformOptsToQuery(i,e.transform),e?.cacheNonce!=null&&i.set("cacheNonce",String(e.cacheNonce)),e?.versionId!=null&&i.set("versionId",String(e.versionId));let n=i.toString();return new ni(()=>ae(this.fetch,this._getRequestUrl(s,t,{queryString:n}),{headers:this.headers,noResolveJson:!0},r),this.shouldThrowOnError)}async info(t,e){var r=this;let s=new URLSearchParams;e?.versionId!=null&&s.set("versionId",String(e.versionId));let i=s.toString();return r.handleOperation(async()=>at(await ae(r.fetch,r._getRequestUrl("object/info",t,{queryString:i}),{headers:r.headers})))}async exists(t){let{error:e}=await this.info(t);if(!e)return{data:!0,error:null};if(e instanceof Be&&(e.code==="NoSuchKey"||e.status===404&&e.code===void 0))return{data:!1,error:e};throw e}getPublicUrl(t,e){let r=this._getFinalPath(t),s=new URLSearchParams;e?.download&&s.set("download",e.download===!0?"":e.download),e?.transform&&this.applyTransformOptsToQuery(s,e.transform),e?.cacheNonce!=null&&s.set("cacheNonce",String(e.cacheNonce)),e?.versionId!=null&&s.set("versionId",String(e.versionId));let i=s.toString(),n=typeof e?.transform=="object"&&e.transform!==null&&Object.keys(e.transform).length>0?"render/image":"object";return{data:{publicUrl:encodeURI(`${this.url}/${n}/public/${r}`)+(i?`?${i}`:"")}}}async remove(t){var e=this;return e.handleOperation(async()=>await oe(e.fetch,`${e.url}/object/${e.bucketId}`,{prefixes:t},{headers:e.headers}))}async purgeCache(t,e,r){var s=this;return s.handleOperation(async()=>{let i=new URLSearchParams;e?.transformations&&i.set("transformations","true");let n=i.toString();return await oe(s.fetch,s._getRequestUrl("cdn",t,{encodePath:!0,queryString:n}),{},{headers:s.headers},r)})}async list(t,e,r){var s=this;return s.handleOperation(async()=>{let i=e?.sortBy?b(b({},ot.sortBy),e.sortBy):ot.sortBy,n=b(b(b({},ot),e),{},{sortBy:i,prefix:t||""});return await I(s.fetch,`${s.url}/object/list/${s.bucketId}`,n,{headers:s.headers},r)})}async listV2(t,e){var r=this;return r.handleOperation(async()=>{let s=b({},t);return await I(r.fetch,`${r.url}/object/list-v2/${r.bucketId}`,s,{headers:r.headers},e)})}prepareUploadFormData(t,e){let r=new FormData,s=[];t instanceof FormData?t.forEach((i,n)=>{typeof i=="string"?r.append(n,i):s.push([n,i])}):s.push(["",t]),r.has("cacheControl")||r.append("cacheControl",e.cacheControl),e.metadata&&!r.has("metadata")&&r.append("metadata",this.encodeMetadata(e.metadata)),e.contentEncoding&&!r.has("contentEncoding")&&r.append("contentEncoding",e.contentEncoding);for(let[i,n]of s)r.append(i,n);return r}encodeMetadata(t){return JSON.stringify(t)}toBase64(t){return typeof Buffer<"u"?Buffer.from(t).toString("base64"):btoa(t)}_getRequestUrl(t,e,{encodePath:r=!1,queryString:s=""}={}){let i=this._getFinalPath(e),n=r?Fe(String(this.bucketId)):this.bucketId,a=`${this.url}/${t}/${r?Fe(i):i}${s?`?${s}`:""}`,o=new URL(`${this.url}/${t}/`),l=er(a,o),h=new URL(`${this.url}/${t}/${n}/`);if(h.pathname.startsWith(o.pathname)){let c=h.pathname.slice(o.pathname.length).split("/")[0];c&&(h.pathname=`${o.pathname}${c}/`)}return er(l,h)}_getFinalPath(t){return`${this.bucketId}/${t.replace(/^\/+/,"")}`}_removeEmptyFolders(t){return t.replace(/^\/|\/$/g,"").replace(/\/+/g,"/")}applyTransformOptsToQuery(t,e){return e.width&&t.set("width",e.width.toString()),e.height&&t.set("height",e.height.toString()),e.resize&&t.set("resize",e.resize),e.format&&t.set("format",e.format),e.quality&&t.set("quality",e.quality.toString()),t}};let _e={"X-Client-Info":"storage-js/2.120.0"};var li=class extends le{constructor(t,e={},r,s){let i=new URL(t);s?.useNewHostname&&/supabase\.(co|in|red)$/.test(i.hostname)&&!i.hostname.includes("storage.supabase.")&&(i.hostname=i.hostname.replace("supabase.","storage.supabase."));let n=i.href.replace(/\/$/,""),a=b(b({},_e),e);super(n,a,r,"storage")}async listBuckets(t){var e=this;return e.handleOperation(async()=>{let r=e.listBucketOptionsToQueryString(t);return await ae(e.fetch,`${e.url}/bucket${r}`,{headers:e.headers})})}async getBucket(t){var e=this;return e.handleOperation(async()=>await ae(e.fetch,`${e.url}/bucket/${t}`,{headers:e.headers}))}async createBucket(t,e={public:!1}){var r=this;return r.handleOperation(async()=>await I(r.fetch,`${r.url}/bucket`,{id:t,name:t,type:e.type,public:e.public,file_size_limit:e.fileSizeLimit,allowed_mime_types:e.allowedMimeTypes,versioning_status:e.versioningStatus},{headers:r.headers}))}async updateBucket(t,e){var r=this;return r.handleOperation(async()=>await Me(r.fetch,`${r.url}/bucket/${t}`,{id:t,name:t,public:e.public,file_size_limit:e.fileSizeLimit,allowed_mime_types:e.allowedMimeTypes,versioning_status:e.versioningStatus},{headers:r.headers}))}async emptyBucket(t){var e=this;return e.handleOperation(async()=>await I(e.fetch,`${e.url}/bucket/${t}/empty`,{},{headers:e.headers}))}async deleteBucket(t){var e=this;return e.handleOperation(async()=>await oe(e.fetch,`${e.url}/bucket/${t}`,{},{headers:e.headers}))}async getBucketLifecycle(t){var e=this;return e.handleOperation(async()=>await ae(e.fetch,e.bucketLifecycleUrl(t),{headers:e.headers}))}async updateBucketLifecycle(t,e){var r=this;return r.handleOperation(async()=>await Me(r.fetch,r.bucketLifecycleUrl(t),e,{headers:r.headers}))}async deleteBucketLifecycle(t){var e=this;return e.handleOperation(async()=>await oe(e.fetch,e.bucketLifecycleUrl(t),{},{headers:e.headers}))}async purgeBucketCache(t,e,r){var s=this;return s.handleOperation(async()=>{let i=new URLSearchParams;e?.transformations&&i.set("transformations","true");let n=i.toString();return await oe(s.fetch,`${s.url}/cdn/${Fe(t)}${n?`?${n}`:""}`,{},{headers:s.headers},r)})}bucketLifecycleUrl(t){return`${this.url}/bucket/${Fe(t)}/lifecycle`}listBucketOptionsToQueryString(t){let e={};return t&&("limit"in t&&(e.limit=String(t.limit)),"offset"in t&&(e.offset=String(t.offset)),t.search&&(e.search=t.search),t.sortColumn&&(e.sortColumn=t.sortColumn),t.sortOrder&&(e.sortOrder=t.sortOrder)),Object.keys(e).length>0?"?"+new URLSearchParams(e).toString():""}},hi=class extends le{constructor(t,e={},r){let s=t.replace(/\/$/,""),i=b(b({},_e),e);super(s,i,r,"storage")}async createBucket(t){var e=this;return e.handleOperation(async()=>await I(e.fetch,`${e.url}/bucket`,{name:t},{headers:e.headers}))}async listBuckets(t){var e=this;return e.handleOperation(async()=>{let r=new URLSearchParams;t?.limit!==void 0&&r.set("limit",t.limit.toString()),t?.offset!==void 0&&r.set("offset",t.offset.toString()),t?.sortColumn&&r.set("sortColumn",t.sortColumn),t?.sortOrder&&r.set("sortOrder",t.sortOrder),t?.search&&r.set("search",t.search);let s=r.toString(),i=s?`${e.url}/bucket?${s}`:`${e.url}/bucket`;return await ae(e.fetch,i,{headers:e.headers})})}async deleteBucket(t){var e=this;return e.handleOperation(async()=>await oe(e.fetch,`${e.url}/bucket/${t}`,{},{headers:e.headers}))}from(t){var e=this;if(!ti(t))throw new be("Invalid bucket name: File, folder, and bucket names must follow AWS object key naming guidelines and should avoid the use of any other characters.");let r=new Gs({baseUrl:this.url,catalogName:t,auth:{type:"custom",getHeaders:async()=>e.headers},fetch:this.fetch}),s=this.shouldThrowOnError;return new Proxy(r,{get(i,n){let a=i[n];return typeof a=="function"?async(...o)=>{try{return{data:await a.apply(i,o),error:null}}catch(l){if(s)throw l;return{data:null,error:l}}}:a}})}},ci=class extends le{constructor(t,e={},r){let s=t.replace(/\/$/,""),i=b(b({},_e),{},{"Content-Type":"application/json"},e);super(s,i,r,"vectors")}async createIndex(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/CreateIndex`,t,{headers:e.headers})||{})}async getIndex(t,e){var r=this;return r.handleOperation(async()=>await j.post(r.fetch,`${r.url}/GetIndex`,{vectorBucketName:t,indexName:e},{headers:r.headers}))}async listIndexes(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/ListIndexes`,t,{headers:e.headers}))}async deleteIndex(t,e){var r=this;return r.handleOperation(async()=>await j.post(r.fetch,`${r.url}/DeleteIndex`,{vectorBucketName:t,indexName:e},{headers:r.headers})||{})}},ui=class extends le{constructor(t,e={},r){let s=t.replace(/\/$/,""),i=b(b({},_e),{},{"Content-Type":"application/json"},e);super(s,i,r,"vectors")}async putVectors(t){var e=this;if(t.vectors.length<1||t.vectors.length>500)throw Error("Vector batch size must be between 1 and 500 items");return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/PutVectors`,t,{headers:e.headers})||{})}async getVectors(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/GetVectors`,t,{headers:e.headers}))}async listVectors(t){var e=this;if(t.segmentCount!==void 0){if(t.segmentCount<1||t.segmentCount>16)throw Error("segmentCount must be between 1 and 16");if(t.segmentIndex!==void 0&&(t.segmentIndex<0||t.segmentIndex>=t.segmentCount))throw Error(`segmentIndex must be between 0 and ${t.segmentCount-1}`)}return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/ListVectors`,t,{headers:e.headers}))}async queryVectors(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/QueryVectors`,t,{headers:e.headers}))}async deleteVectors(t){var e=this;if(t.keys.length<1||t.keys.length>500)throw Error("Keys batch size must be between 1 and 500 items");return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/DeleteVectors`,t,{headers:e.headers})||{})}},di=class extends le{constructor(t,e={},r){let s=t.replace(/\/$/,""),i=b(b({},_e),{},{"Content-Type":"application/json"},e);super(s,i,r,"vectors")}async createBucket(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/CreateVectorBucket`,{vectorBucketName:t},{headers:e.headers})||{})}async getBucket(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/GetVectorBucket`,{vectorBucketName:t},{headers:e.headers}))}async listBuckets(t={}){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/ListVectorBuckets`,t,{headers:e.headers}))}async deleteBucket(t){var e=this;return e.handleOperation(async()=>await j.post(e.fetch,`${e.url}/DeleteVectorBucket`,{vectorBucketName:t},{headers:e.headers})||{})}},pi=class extends di{constructor(t,e={}){super(t,e.headers||{},e.fetch)}from(t){return new fi(this.url,this.headers,t,this.fetch)}async createBucket(t){var e=()=>super.createBucket,r=this;return e().call(r,t)}async getBucket(t){var e=()=>super.getBucket,r=this;return e().call(r,t)}async listBuckets(t={}){var e=()=>super.listBuckets,r=this;return e().call(r,t)}async deleteBucket(t){var e=()=>super.deleteBucket,r=this;return e().call(r,t)}},fi=class extends ci{constructor(t,e,r,s){super(t,e,s),this.vectorBucketName=r}async createIndex(t){var e=()=>super.createIndex,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName}))}async listIndexes(t={}){var e=()=>super.listIndexes,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName}))}async getIndex(t){var e=()=>super.getIndex,r=this;return e().call(r,r.vectorBucketName,t)}async deleteIndex(t){var e=()=>super.deleteIndex,r=this;return e().call(r,r.vectorBucketName,t)}index(t){return new gi(this.url,this.headers,this.vectorBucketName,t,this.fetch)}},gi=class extends ui{constructor(t,e,r,s,i){super(t,e,i),this.vectorBucketName=r,this.indexName=s}async putVectors(t){var e=()=>super.putVectors,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async getVectors(t){var e=()=>super.getVectors,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async listVectors(t={}){var e=()=>super.listVectors,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async queryVectors(t){var e=()=>super.queryVectors,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async deleteVectors(t){var e=()=>super.deleteVectors,r=this;return e().call(r,b(b({},t),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}},mi=class extends li{constructor(t,e={},r,s){super(t,e,r,s)}from(t){return new oi(this.url,this.headers,t,this.fetch)}get vectors(){return new pi(this.url+"/vector",{headers:this.headers,fetch:this.fetch})}get analytics(){return new hi(this.url+"/iceberg",this.headers,this.fetch)}};function he(t){return typeof t=="string"&&t.length>0?t:void 0}function yi(t){return typeof t.EdgeRuntime=="object"&&t.EdgeRuntime!==null?{platform:"edge-runtime",platformVersion:he(t.SUPABASE_VERSION)}:t.Netlify===void 0?{}:{platform:"netlify-edge"}}function bi(t){let e=t?.match(/\bElectron\/([\w.-]+)/)?.[1];return e?{framework:"electron",frameworkVersion:e}:{}}function wi(t=globalThis){let e=he(t.navigator?.userAgent);if(e==="Cloudflare-Workers")return{platform:"cloudflare-workers"};if(t.Deno!==void 0)return{...yi(t),runtime:"deno",runtimeVersion:he(t.Deno.version?.deno)};if(t.Bun!==void 0)return{runtime:"bun",runtimeVersion:he(t.Bun.version)};if(typeof t.EdgeRuntime=="string")return{platform:"vercel-edge-runtime"};if(t.navigator?.product==="ReactNative")return{framework:"react-native"};if(t.document!==void 0||t.WorkerGlobalScope!==void 0)return{platform:"browser",...bi(e)};let r=t.process?.versions,s=he(r?.electron);return{runtime:"node",runtimeVersion:he(t.process?.version)?.replace(/^v/,""),...s?{framework:"electron",frameworkVersion:s}:{}}}function _i(t){return[["platform",t.platform],["platform-version",t.platformVersion],["runtime",t.runtime],["runtime-version",t.runtimeVersion],["framework",t.framework],["framework-version",t.frameworkVersion]].filter(([,e])=>e).map(([e,r])=>`${e}=${r}`)}let rr="X-Client-Info",ki={headers:{[rr]:["supabase-js/2.120.0",..._i(wi())].join("; ")}},vi={schema:"public"},Si={autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,flowType:"implicit"},Ei={},Ti={enabled:!1,respectSamplingDecision:!0};function Ri(t){if(!t||typeof t!="string")return null;let e=t.split("-");if(e.length!==4)return null;let[r,s,i,n]=e;if(r.length!==2||s.length!==32||i.length!==16||n.length!==2)return null;let a=/^[0-9a-f]+$/i;return!a.test(r)||!a.test(s)||!a.test(i)||!a.test(n)||s==="00000000000000000000000000000000"||i==="0000000000000000"?null:{version:r,traceId:s,parentId:i,traceFlags:n,isSampled:(parseInt(n,16)&1)==1}}function Ai(t,e){if(!t||!e||e.length===0)return!1;let r;if(t instanceof URL)r=t;else try{r=new URL(t)}catch{return!1}for(let s of e)try{if(typeof s=="string"){if(Oi(r.hostname,s))return!0}else if(s instanceof RegExp){if(s.test(r.hostname))return!0}else if(typeof s=="function"&&s(r))return!0}catch{continue}return!1}function Oi(t,e){if(e===t)return!0;if(e.startsWith("*.")){let r=e.slice(2);if(t.endsWith(r)&&(t===r||t.endsWith("."+r)))return!0}return!1}function ji(t){let e=[];try{let r=new URL(t);e.push(r.hostname)}catch{}return e.push("*.supabase.co","*.supabase.in"),e.push("localhost","127.0.0.1","[::1]"),e}let Ci=Symbol.for("@supabase/supabase-js.traceContextExtractor");function Pi(){return globalThis[Ci]}let sr=t=>t?(...e)=>t(...e):(...e)=>fetch(...e),Ii=()=>Headers,ir=t=>t.startsWith("sb_publishable_")||t.startsWith("sb_secret_"),nr=new Set,$i=t=>{if(!t.startsWith("sb_")||ir(t)||t.startsWith("sb_temp_"))return;let e=t.match(/^sb_[a-zA-Z0-9]+_/)?.[0]??"unknown";nr.has(e)||(nr.add(e),console.warn("@supabase/supabase-js: Unrecognized Supabase API key format. The client will proceed and send this key as-is; if you see authentication errors you may need to upgrade @supabase/supabase-js to a version that recognizes this key type."))},lt=(t,e,r,s,i,n)=>{let a=sr(s),o=Ii(),l=i?.enabled===!0,h=i?.respectSamplingDecision!==!1,c=l?ji(e):null,d=!(n?.omitApiKeyAsBearer&&ir(t));return async(u,m)=>{let w=await r(),g=new o(m?.headers);if(g.has("apikey")||g.set("apikey",t),!g.has("Authorization")){let _=w??(d?t:null);_&&g.set("Authorization",`Bearer ${_}`)}if(c){let _=xi(u,c,h);_&&(_.traceparent&&!g.has("traceparent")&&g.set("traceparent",_.traceparent),_.tracestate&&!g.has("tracestate")&&g.set("tracestate",_.tracestate),_.baggage&&!g.has("baggage")&&g.set("baggage",_.baggage))}return a(u,{...m,headers:g})}},ar=!1,or=!1;function xi(t,e,r){let s=Pi();if(!s)return ar||(ar=!0,console.warn("@supabase/supabase-js: tracePropagation is enabled but the tracing runtime is not loaded, so trace headers will not be attached. Add `import '@supabase/supabase-js/tracing'` at your application entry point (requires the OpenTelemetry API package to be installed). The CDN/UMD build does not support trace propagation.")),null;if(!Ai(typeof t=="string"||t instanceof URL?t:t.url,e))return null;let i=s();if(!i||!i.traceparent){if(i?.carrierKeys?.length&&!or){or=!0;let n=i.carrierKeys.includes("sentry-trace")?" Sentry detected: set `propagateTraceparent: true` in Sentry.init() to emit it.":" Configure your tracing SDK to emit W3C trace context on outgoing requests.";console.warn(`@supabase/supabase-js: tracePropagation is enabled and a tracing SDK is active, but its propagator wrote [${i.carrierKeys.join(", ")}] and no W3C traceparent header, so trace headers will not be attached.`+n)}return null}if(r){let n=Ri(i.traceparent);if(n&&!n.isSampled)return{traceparent:i.traceparent}}return i}function lr(t){return typeof t=="boolean"?{enabled:t}:t}function Ni(t){return t.endsWith("/")?t:t+"/"}let hr=!1;function Li(t){hr||typeof t!="object"||!t||!("schema"in t)||t.schema===void 0||(hr=!0,console.warn(`@supabase/supabase-js: The "schema" option must be nested under "db", e.g. createClient(url, key, { db: { schema: 'myschema' } }). A top-level "schema" is ignored and queries go to the default schema.`))}let ht=t=>t.toLowerCase()==="x-client-info",Ui=new Set(["platform","platform-version","platform-architecture","runtime","runtime-version","framework","framework-version","features"]);function Di(t){return t.replace(/[^\x20-\x7e]|[;%]/gu,e=>Array.from(new TextEncoder().encode(e),r=>"%"+r.toString(16).toUpperCase().padStart(2,"0")).join(""))}function Bi(t){let e=new Set;for(let r of t.split(";").slice(1)){let s=r.split("=")[0].trim().toLowerCase();s&&e.add(s)}return e}function qi(t,e,r){let s=Object.entries(r);if(s.length===0)return t;let i=Object.keys(e??{}).reverse().find(ht),n=Object.keys(t).reverse().find(ht),a=String((i===void 0?void 0:e?.[i])??(n===void 0?void 0:t[n])??""),o=Bi(a);for(let[h,c]of s){if(!/^[A-Za-z0-9_-]+$/.test(h))throw Error(`Invalid global.clientInfo key "${h}": expected only letters, numbers, underscores or hyphens.`);if(Ui.has(h.toLowerCase()))throw Error(`Invalid global.clientInfo key "${h}": this parameter is reserved by the SDK.`);if(o.has(h.toLowerCase()))throw Error(`Invalid global.clientInfo key "${h}": the X-Client-Info header already has this parameter.`);if(typeof c!="string"||c.trim()==="")throw Error(`Invalid global.clientInfo value for "${h}": must be a non-empty string.`);o.add(h.toLowerCase()),a+=`; ${h}=${Di(c.trim())}`}let l={};for(let[h,c]of Object.entries(t))ht(h)||(l[h]=c);return l[rr]=a,l}function Fi(t,e){let{db:r,auth:s,realtime:i,global:n}=t,{db:a,auth:o,realtime:l,global:h}=e,c=lr(t.tracePropagation),d=lr(e.tracePropagation),u={db:{...a,...r},auth:{...o,...s},realtime:{...l,...i},storage:{},global:{...h,...n,headers:qi({...h?.headers??{},...n?.headers??{}},n?.headers,n?.clientInfo??{})},tracePropagation:{enabled:c?.enabled??d?.enabled??!1,respectSamplingDecision:c?.respectSamplingDecision??d?.respectSamplingDecision??!0},accessToken:async()=>""};return t.accessToken?u.accessToken=t.accessToken:delete u.accessToken,u}function Mi(t){let e=t?.trim();if(!e)throw Error("supabaseUrl is required.");if(!e.match(/^https?:\/\//i))throw Error("Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL.");try{return new URL(Ni(e))}catch{throw Error("Invalid supabaseUrl: Provided URL is malformed.")}}let cr="2.120.0",F=30*1e3,ct=3*F;2*F;let Hi={"X-Client-Info":`gotrue-js/${cr}`},ut="X-Supabase-Api-Version",ur={"2024-01-01":{timestamp:Date.parse("2024-01-01T00:00:00.0Z"),name:"2024-01-01"}},Wi=/^([a-z0-9_-]{4})*($|[a-z0-9_-]{3}$|[a-z0-9_-]{2}$)$/i,z="sb_flow_id";var ce=class extends Error{constructor(t,e,r){super(t),this.__isAuthError=!0,this.name="AuthError",this.status=e,this.code=r}toJSON(){return{name:this.name,message:this.message,status:this.status,code:this.code}}};function p(t){return typeof t=="object"&&!!t&&"__isAuthError"in t}var dr=class extends ce{constructor(t,e,r){super(t,e,r),this.name="AuthApiError",this.status=e,this.code=r}};function dt(t){return p(t)&&t.name==="AuthApiError"}var C=class extends ce{constructor(t,e){super(t),this.name="AuthUnknownError",this.originalError=e}},$=class extends ce{constructor(t,e,r,s){super(t,r,s),this.name=e,this.status=r}},S=class extends ${constructor(){super("Auth session missing!","AuthSessionMissingError",400,void 0)}};function ke(t){return p(t)&&t.name==="AuthSessionMissingError"}var Y=class extends ${constructor(){super("Auth session or user missing","AuthInvalidTokenResponseError",500,void 0)}},ve=class extends ${constructor(t){super(t,"AuthInvalidCredentialsError",400,void 0)}},Se=class extends ${constructor(t,e=null){super(t,"AuthImplicitGrantRedirectError",500,void 0),this.details=null,this.details=e}toJSON(){return Object.assign(Object.assign({},super.toJSON()),{details:this.details})}};function pr(t){return p(t)&&t.name==="AuthImplicitGrantRedirectError"}var pt=class extends ${constructor(t,e=null){super(t,"AuthPKCEGrantCodeExchangeError",500,void 0),this.details=null,this.details=e}toJSON(){return Object.assign(Object.assign({},super.toJSON()),{details:this.details})}},fr=class extends ${constructor(){super("PKCE code verifier not found in storage. This can happen if the auth flow was initiated in a different browser or device, or if the storage was cleared. For SSR frameworks (Next.js, SvelteKit, etc.), use @supabase/ssr on both the server and client to store the code verifier in cookies.","AuthPKCECodeVerifierMissingError",400,"pkce_code_verifier_not_found")}};function Ki(t){return p(t)&&t.name==="AuthPKCECodeVerifierMissingError"}var Ee=class extends ${constructor(t,e){super(t,"AuthRetryableFetchError",e,void 0)}};function ue(t){return p(t)&&t.name==="AuthRetryableFetchError"}var ft=class extends ${constructor(t="Refresh result discarded: session state changed mid-flight (e.g., concurrent signOut)"){super(t,"AuthRefreshDiscardedError",409,void 0)}};function gt(t){return p(t)&&t.name==="AuthRefreshDiscardedError"}var mt=class extends ${constructor(t,e,r){super(t,"AuthWeakPasswordError",e,"weak_password"),this.reasons=r}toJSON(){return Object.assign(Object.assign({},super.toJSON()),{reasons:this.reasons})}};function Ji(t){return p(t)&&t.name==="AuthWeakPasswordError"}var Te=class extends ${constructor(t){super(t,"AuthInvalidJwtError",400,"invalid_jwt")}};let He="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".split(""),gr=` 	
\r=`.split(""),Gi=(()=>{let t=Array(128);for(let e=0;e<t.length;e+=1)t[e]=-1;for(let e=0;e<gr.length;e+=1)t[gr[e].charCodeAt(0)]=-2;for(let e=0;e<He.length;e+=1)t[He[e].charCodeAt(0)]=e;return t})();function mr(t,e,r){if(t!==null)for(e.queue=e.queue<<8|t,e.queuedBits+=8;e.queuedBits>=6;)r(He[e.queue>>e.queuedBits-6&63]),e.queuedBits-=6;else if(e.queuedBits>0)for(e.queue<<=6-e.queuedBits,e.queuedBits=6;e.queuedBits>=6;)r(He[e.queue>>e.queuedBits-6&63]),e.queuedBits-=6}function yr(t,e,r){let s=Gi[t];if(s>-1)for(e.queue=e.queue<<6|s,e.queuedBits+=6;e.queuedBits>=8;)r(e.queue>>e.queuedBits-8&255),e.queuedBits-=8;else{if(s===-2)return;throw Error(`Invalid Base64-URL character "${String.fromCharCode(t)}"`)}}function br(t){let e=[],r=a=>{e.push(String.fromCodePoint(a))},s={utf8seq:0,codepoint:0},i={queue:0,queuedBits:0},n=a=>{Yi(a,s,r)};for(let a=0;a<t.length;a+=1)yr(t.charCodeAt(a),i,n);return e.join("")}function Vi(t,e){if(t<=127){e(t);return}else if(t<=2047){e(192|t>>6),e(128|t&63);return}else if(t<=65535){e(224|t>>12),e(128|t>>6&63),e(128|t&63);return}else if(t<=1114111){e(240|t>>18),e(128|t>>12&63),e(128|t>>6&63),e(128|t&63);return}throw Error(`Unrecognized Unicode codepoint: ${t.toString(16)}`)}function zi(t,e){for(let r=0;r<t.length;r+=1){let s=t.charCodeAt(r);if(s>55295&&s<=56319){let i=(s-55296)*1024&65535;s=(t.charCodeAt(r+1)-56320&65535|i)+65536,r+=1}Vi(s,e)}}function Yi(t,e,r){if(e.utf8seq===0){if(t<=127){r(t);return}for(let s=1;s<6;s+=1)if(!(t>>7-s&1)){e.utf8seq=s;break}if(e.utf8seq===2)e.codepoint=t&31;else if(e.utf8seq===3)e.codepoint=t&15;else if(e.utf8seq===4)e.codepoint=t&7;else throw Error("Invalid UTF-8 sequence");--e.utf8seq}else if(e.utf8seq>0){if(t<=127)throw Error("Invalid UTF-8 sequence");e.codepoint=e.codepoint<<6|t&63,--e.utf8seq,e.utf8seq===0&&r(e.codepoint)}}function de(t){let e=[],r={queue:0,queuedBits:0},s=i=>{e.push(i)};for(let i=0;i<t.length;i+=1)yr(t.charCodeAt(i),r,s);return new Uint8Array(e)}function Xi(t){let e=[];return zi(t,r=>e.push(r)),new Uint8Array(e)}function X(t){let e=[],r={queue:0,queuedBits:0},s=i=>{e.push(i)};return t.forEach(i=>mr(i,r,s)),mr(null,r,s),e.join("")}function wr(t){return Math.round(Date.now()/1e3)+t}function Qi(){return Symbol("auth-callback")}let E=()=>typeof window<"u"&&typeof document<"u",Q={tested:!1,writable:!1},_r=()=>{if(!E())return!1;try{if(typeof globalThis.localStorage!="object")return!1}catch{return!1}if(Q.tested)return Q.writable;let t=`lswt-${Math.random()}${Math.random()}`;try{globalThis.localStorage.setItem(t,t),globalThis.localStorage.removeItem(t),Q.tested=!0,Q.writable=!0}catch{Q.tested=!0,Q.writable=!1}return Q.writable};function kr(t){let e={},r=new URL(t);if(r.hash&&r.hash[0]==="#")try{new URLSearchParams(r.hash.substring(1)).forEach((s,i)=>{e[i]=s})}catch{}return r.searchParams.forEach((s,i)=>{e[i]=s}),e}let vr=t=>t?(...e)=>t(...e):(...e)=>fetch(...e),Zi=t=>typeof t=="object"&&!!t&&"status"in t&&"ok"in t&&"json"in t&&typeof t.json=="function",M=async(t,e,r)=>{await t.setItem(e,JSON.stringify(r))},T=async(t,e)=>{let r=await t.getItem(e);if(!r)return null;try{return JSON.parse(r)}catch{return null}},A=async(t,e)=>{await t.removeItem(e)};var Sr=class Gr{constructor(){this.promise=new Gr.promiseConstructor((e,r)=>{this.resolve=e,this.reject=r})}};Sr.promiseConstructor=Promise;function We(t){let e=t.split(".");if(e.length!==3)throw new Te("Invalid JWT structure");for(let r=0;r<e.length;r++)if(!Wi.test(e[r]))throw new Te("JWT not in base64url format");return{header:JSON.parse(br(e[0])),payload:JSON.parse(br(e[1])),signature:de(e[2]),raw:{header:e[0],payload:e[1]}}}async function en(t){return await new Promise(e=>{setTimeout(()=>e(null),t)})}function tn(t,e){return new Promise((r,s)=>{(async()=>{for(let i=0;i<1/0;i++)try{let n=await t(i);if(!e(i,null,n)){r(n);return}}catch(n){if(!e(i,n)){s(n);return}}})()})}function Er(t){return("0"+t.toString(16)).substr(-2)}function rn(){let t=new Uint32Array(56);if(typeof crypto>"u"){let e="";for(let r=0;r<56;r++)e+="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~".charAt(Math.floor(Math.random()*66));return e}return crypto.getRandomValues(t),Array.from(t,Er).join("")}async function sn(t){let e=new TextEncoder().encode(t),r=await crypto.subtle.digest("SHA-256",e),s=new Uint8Array(r);return Array.from(s).map(i=>String.fromCharCode(i)).join("")}async function nn(t){if(!(typeof crypto<"u"&&crypto.subtle!==void 0&&typeof TextEncoder<"u"))return console.warn("WebCrypto API is not supported. Code challenge method will default to use plain instead of sha256."),t;let e=await sn(t);return btoa(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}let an=/^[a-zA-Z0-9_-]{8,64}$/;function Ke(t){return typeof t=="string"&&an.test(t)?t:null}function on(){if(typeof crypto<"u"&&typeof crypto.getRandomValues=="function"){let e=new Uint8Array(16);return crypto.getRandomValues(e),Array.from(e,Er).join("")}let t="";for(let e=0;e<32;e++)t+=Math.floor(Math.random()*16).toString(16);return t}let pe=(t,e)=>`${t}-flow-${e}-code-verifier`,Re=t=>`${t}-flows-code-verifier`;async function yt(t,e){let r=await T(t,Re(e));return Array.isArray(r)?r.filter(s=>Ke(s)!==null):[]}async function ln(t,e,r,s,i){await M(t,pe(e,r),s);let n=(await yt(t,e)).filter(a=>a!==r);for(n.push(r);n.length>5;){let a=n.shift();await A(t,pe(e,a)),i?.(a)}await M(t,Re(e),n),await M(t,`${e}-code-verifier`,s)}async function hn(t,e,r){if(r){let i=await T(t,pe(e,r));return{verifier:typeof i=="string"?i:null,flowId:r}}let s=await T(t,`${e}-code-verifier`);return{verifier:typeof s=="string"?s:null,flowId:null}}async function x(t,e,r){let s=`${e}-code-verifier`;if(!r){await A(t,s);return}let i=pe(e,r),n=await T(t,i);await A(t,i);let a=await yt(t,e),o=a.filter(l=>l!==r);o.length!==a.length&&(o.length>0?await M(t,Re(e),o):await A(t,Re(e))),n!=null&&n===await T(t,s)&&await A(t,s)}async function cn(t,e){let r=await yt(t,e);for(let s of r)await A(t,pe(e,s));await A(t,Re(e)),await A(t,`${e}-code-verifier`)}function un(t,e){let r=t.indexOf("#"),s=r===-1?t:t.slice(0,r),i=r===-1?"":t.slice(r),n=s.indexOf("?");if(n!==-1){let o=s.slice(0,n),l=s.slice(n+1).split("&").filter(h=>h!==""&&h!==z&&!h.startsWith(`${z}=`));s=l.length>0?`${o}?${l.join("&")}`:o}let a=s.includes("?")?"&":"?";return`${s}${a}${z}=${encodeURIComponent(e)}${i}`}async function dn(t,e,r=!1,s){let i=rn(),n=i;r&&(n+="/recovery");let a=on();await ln(t,e,a,n,s);let o=await nn(i);return[o,i===o?"plain":"s256",a]}let pn=/^2[0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|1[0-9]|2[0-9]|3[0-1])$/i;function fn(t){let e=t.headers.get(ut);if(!e||!e.match(pn))return null;try{return new Date(`${e}T00:00:00.0Z`)}catch{return null}}function gn(t){if(!t)throw Error("Missing exp claim");if(t<=Math.floor(Date.now()/1e3))throw Error("JWT has expired")}function mn(t){switch(t){case"RS256":return{name:"RSASSA-PKCS1-v1_5",hash:{name:"SHA-256"}};case"ES256":return{name:"ECDSA",namedCurve:"P-256",hash:{name:"SHA-256"}};default:throw Error("Invalid alg claim")}}let yn=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;function H(t){if(!yn.test(t))throw Error("@supabase/auth-js: Expected parameter to be UUID but is not")}function Ae(t){if(!t.recoveryCodes)throw Error("@supabase/auth-js: the MFA recovery codes API is experimental and disabled by default. Enable it by passing `auth: { experimental: { recoveryCodes: true } }` to createClient (or to the GoTrueClient constructor).")}function bt(){return new Proxy({},{get:(t,e)=>{if(e==="__isUserNotAvailableProxy")return!0;if(typeof e=="symbol"){let r=e.toString();if(r==="Symbol(Symbol.toPrimitive)"||r==="Symbol(Symbol.toStringTag)"||r==="Symbol(util.inspect.custom)")return}throw Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Accessing the "${e}" property of the session object is not supported. Please use getUser() instead.`)},set:(t,e)=>{throw Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Setting the "${e}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`)},deleteProperty:(t,e)=>{throw Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Deleting the "${e}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`)}})}function bn(t,e){return new Proxy(t,{get:(r,s,i)=>{if(s==="__isInsecureUserWarningProxy")return!0;if(typeof s=="symbol"){let n=s.toString();if(n==="Symbol(Symbol.toPrimitive)"||n==="Symbol(Symbol.toStringTag)"||n==="Symbol(util.inspect.custom)"||n==="Symbol(nodejs.util.inspect.custom)")return Reflect.get(r,s,i)}return!e.value&&typeof s=="string"&&(console.warn("Using the user object as returned from supabase.auth.getSession() or from some supabase.auth.onAuthStateChange() events could be insecure! This value comes directly from the storage medium (usually cookies on the server) and may not be authentic. Use supabase.auth.getUser() instead which authenticates the data by contacting the Supabase Auth server."),e.value=!0),Reflect.get(r,s,i)}})}function Tr(t){return JSON.parse(JSON.stringify(t))}let Z=t=>{if(typeof t=="object"&&t){let e=t;if(typeof e.msg=="string")return e.msg;if(typeof e.message=="string")return e.message;if(typeof e.error_description=="string")return e.error_description;if(typeof e.error=="string")return e.error}return JSON.stringify(t)},Rr=[500,501,502,503,504,520,521,522,523,524,525,526,527,528,529,530];async function Ar(t){if(!Zi(t))throw new Ee(Z(t),0);let e;try{e=await t.json()}catch(i){throw Rr.includes(t.status)?new Ee(t.statusText||`HTTP ${t.status}`,t.status):new C(Z(i),i)}if(Rr.includes(t.status))throw new Ee(Z(e),t.status);let r,s=fn(t);if(s&&s.getTime()>=ur["2024-01-01"].timestamp&&typeof e=="object"&&e&&typeof e.code=="string"?r=e.code:typeof e=="object"&&e&&typeof e.error_code=="string"&&(r=e.error_code),r){if(r==="weak_password")throw new mt(Z(e),t.status,e.weak_password?.reasons||[]);if(r==="session_not_found")throw new S}else if(typeof e=="object"&&e&&typeof e.weak_password=="object"&&e.weak_password&&Array.isArray(e.weak_password.reasons)&&e.weak_password.reasons.length&&e.weak_password.reasons.reduce((i,n)=>i&&typeof n=="string",!0))throw new mt(Z(e),t.status,e.weak_password.reasons);throw new dr(Z(e),t.status||500,r)}let wn=(t,e,r,s)=>{let i={method:t,headers:e?.headers||{}};return t==="GET"?i:(i.headers=Object.assign({"Content-Type":"application/json;charset=UTF-8"},e?.headers),i.body=JSON.stringify(s),Object.assign(Object.assign({},i),r))};async function f(t,e,r,s){let i=Object.assign({},s?.headers);i[ut]||(i[ut]=ur["2024-01-01"].name),s?.jwt&&(i.Authorization=`Bearer ${s.jwt}`);let n=s?.query??{};s?.redirectTo&&(n.redirect_to=s.redirectTo);let a=await _n(t,e,r+(Object.keys(n).length?"?"+new URLSearchParams(n).toString():""),{headers:i,noResolveJson:s?.noResolveJson},{},s?.body);return s?.xform?s?.xform(a):{data:Object.assign({},a),error:null}}async function _n(t,e,r,s,i,n){let a=wn(e,s,i,n),o;try{o=await t(r,Object.assign({},a))}catch(l){throw new Ee(Z(l),0)}if(o.ok||await Ar(o),s?.noResolveJson)return o;try{return await o.json()}catch(l){await Ar(l)}}function P(t){let e=null;Sn(t)&&(e=Object.assign({},t),t.expires_at||(e.expires_at=wr(t.expires_in)));let r=t.user??(typeof t?.id=="string"?t:null);return{data:{session:e,user:r},error:null}}function Or(t){let e=P(t);return!e.error&&t.weak_password&&typeof t.weak_password=="object"&&Array.isArray(t.weak_password.reasons)&&t.weak_password.reasons.length&&t.weak_password.message&&typeof t.weak_password.message=="string"&&t.weak_password.reasons.reduce((r,s)=>r&&typeof s=="string",!0)&&(e.data.weak_password=t.weak_password),e}function ee(t){return{data:{user:t.user??t},error:null}}function kn(t){return{data:t,error:null}}function vn(t){let{action_link:e,email_otp:r,hashed_token:s,redirect_to:i,verification_type:n}=t,a=Ie(t,["action_link","email_otp","hashed_token","redirect_to","verification_type"]);return{data:{properties:{action_link:e,email_otp:r,hashed_token:s,redirect_to:i,verification_type:n},user:Object.assign({},a)},error:null}}function jr(t){return t}function Sn(t){return!!t.access_token&&!!t.refresh_token&&!!t.expires_in}let Je=["global","local","others"];var wt=class{constructor({url:t="",headers:e={},fetch:r,experimental:s}){this.url=t,this.headers=e,this.fetch=vr(r),this.experimental=s??{},this.mfa={listFactors:this._listFactors.bind(this),deleteFactor:this._deleteFactor.bind(this)},this.oauth={listClients:this._listOAuthClients.bind(this),createClient:this._createOAuthClient.bind(this),getClient:this._getOAuthClient.bind(this),updateClient:this._updateOAuthClient.bind(this),deleteClient:this._deleteOAuthClient.bind(this),regenerateClientSecret:this._regenerateOAuthClientSecret.bind(this)},this.customProviders={listProviders:this._listCustomProviders.bind(this),createProvider:this._createCustomProvider.bind(this),getProvider:this._getCustomProvider.bind(this),updateProvider:this._updateCustomProvider.bind(this),deleteProvider:this._deleteCustomProvider.bind(this)},this.passkey={listPasskeys:this._adminListPasskeys.bind(this),deletePasskey:this._adminDeletePasskey.bind(this)}}async signOut(t,e=Je[0]){if(Je.indexOf(e)<0)throw Error(`@supabase/auth-js: Parameter scope must be one of ${Je.join(", ")}`);try{return await f(this.fetch,"POST",`${this.url}/logout?scope=${e}`,{headers:this.headers,jwt:t,noResolveJson:!0}),{data:null,error:null}}catch(r){if(p(r))return{data:null,error:r};throw r}}async inviteUserByEmail(t,e={}){try{return await f(this.fetch,"POST",`${this.url}/invite`,{body:{email:t,data:e.data},headers:this.headers,redirectTo:e.redirectTo,xform:ee})}catch(r){if(p(r))return{data:{user:null},error:r};throw r}}async generateLink(t){try{let{options:e}=t,r=Ie(t,["options"]),s=Object.assign(Object.assign({},r),e);return"newEmail"in r&&(s.new_email=r?.newEmail,delete s.newEmail),await f(this.fetch,"POST",`${this.url}/admin/generate_link`,{body:s,headers:this.headers,xform:vn,redirectTo:e?.redirectTo})}catch(e){if(p(e))return{data:{properties:null,user:null},error:e};throw e}}async createUser(t){try{return await f(this.fetch,"POST",`${this.url}/admin/users`,{body:t,headers:this.headers,xform:ee})}catch(e){if(p(e))return{data:{user:null},error:e};throw e}}async listUsers(t){try{let e={nextPage:null,lastPage:0,total:0},r=await f(this.fetch,"GET",`${this.url}/admin/users`,{headers:this.headers,noResolveJson:!0,query:{page:t?.page?.toString()??"",per_page:t?.perPage?.toString()??""},xform:jr});if(r.error)throw r.error;let s=await r.json(),i=r.headers.get("x-total-count")??0,n=r.headers.get("link")?.split(",")??[];return n.length>0&&(n.forEach(a=>{let o=parseInt(a.split(";")[0].split("=")[1].substring(0,1)),l=JSON.parse(a.split(";")[1].split("=")[1]);e[`${l}Page`]=o}),e.total=parseInt(i)),{data:Object.assign(Object.assign({},s),e),error:null}}catch(e){if(p(e))return{data:{users:[]},error:e};throw e}}async getUserById(t){H(t);try{return await f(this.fetch,"GET",`${this.url}/admin/users/${t}`,{headers:this.headers,xform:ee})}catch(e){if(p(e))return{data:{user:null},error:e};throw e}}async updateUserById(t,e){H(t);try{return await f(this.fetch,"PUT",`${this.url}/admin/users/${t}`,{body:e,headers:this.headers,xform:ee})}catch(r){if(p(r))return{data:{user:null},error:r};throw r}}async deleteUser(t,e=!1){H(t);try{let{data:r,error:s}=await this.getUserById(t);return s?{data:{user:null},error:s}:(await f(this.fetch,"DELETE",`${this.url}/admin/users/${t}`,{headers:this.headers,body:{should_soft_delete:e},noResolveJson:!0}),{data:r,error:null})}catch(r){if(p(r))return{data:{user:null},error:r};throw r}}async _listFactors(t){H(t.userId);try{let{data:e,error:r}=await f(this.fetch,"GET",`${this.url}/admin/users/${t.userId}/factors`,{headers:this.headers,xform:s=>({data:{factors:s},error:null})});return{data:e,error:r}}catch(e){if(p(e))return{data:null,error:e};throw e}}async _deleteFactor(t){H(t.userId),H(t.id);try{return{data:await f(this.fetch,"DELETE",`${this.url}/admin/users/${t.userId}/factors/${t.id}`,{headers:this.headers}),error:null}}catch(e){if(p(e))return{data:null,error:e};throw e}}async _listOAuthClients(t){try{let e={nextPage:null,lastPage:0,total:0},r=await f(this.fetch,"GET",`${this.url}/admin/oauth/clients`,{headers:this.headers,noResolveJson:!0,query:{page:t?.page?.toString()??"",per_page:t?.perPage?.toString()??""},xform:jr});if(r.error)throw r.error;let s=await r.json(),i=r.headers.get("x-total-count")??0,n=r.headers.get("link")?.split(",")??[];return n.length>0&&(n.forEach(a=>{let o=parseInt(a.split(";")[0].split("=")[1].substring(0,1)),l=JSON.parse(a.split(";")[1].split("=")[1]);e[`${l}Page`]=o}),e.total=parseInt(i)),{data:Object.assign(Object.assign({},s),e),error:null}}catch(e){if(p(e))return{data:{clients:[]},error:e};throw e}}async _createOAuthClient(t){try{return await f(this.fetch,"POST",`${this.url}/admin/oauth/clients`,{body:t,headers:this.headers,xform:e=>({data:e,error:null})})}catch(e){if(p(e))return{data:null,error:e};throw e}}async _getOAuthClient(t){try{return await f(this.fetch,"GET",`${this.url}/admin/oauth/clients/${t}`,{headers:this.headers,xform:e=>({data:e,error:null})})}catch(e){if(p(e))return{data:null,error:e};throw e}}async _updateOAuthClient(t,e){try{return await f(this.fetch,"PUT",`${this.url}/admin/oauth/clients/${t}`,{body:e,headers:this.headers,xform:r=>({data:r,error:null})})}catch(r){if(p(r))return{data:null,error:r};throw r}}async _deleteOAuthClient(t){try{return await f(this.fetch,"DELETE",`${this.url}/admin/oauth/clients/${t}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(e){if(p(e))return{data:null,error:e};throw e}}async _regenerateOAuthClientSecret(t){try{return await f(this.fetch,"POST",`${this.url}/admin/oauth/clients/${t}/regenerate_secret`,{headers:this.headers,xform:e=>({data:e,error:null})})}catch(e){if(p(e))return{data:null,error:e};throw e}}async _listCustomProviders(t){try{let e={};return t?.type&&(e.type=t.type),await f(this.fetch,"GET",`${this.url}/admin/custom-providers`,{headers:this.headers,query:e,xform:r=>({data:{providers:r?.providers??[]},error:null})})}catch(e){if(p(e))return{data:{providers:[]},error:e};throw e}}async _createCustomProvider(t){try{return await f(this.fetch,"POST",`${this.url}/admin/custom-providers`,{body:t,headers:this.headers,xform:e=>({data:e,error:null})})}catch(e){if(p(e))return{data:null,error:e};throw e}}async _getCustomProvider(t){try{return await f(this.fetch,"GET",`${this.url}/admin/custom-providers/${t}`,{headers:this.headers,xform:e=>({data:e,error:null})})}catch(e){if(p(e))return{data:null,error:e};throw e}}async _updateCustomProvider(t,e){try{return await f(this.fetch,"PUT",`${this.url}/admin/custom-providers/${t}`,{body:e,headers:this.headers,xform:r=>({data:r,error:null})})}catch(r){if(p(r))return{data:null,error:r};throw r}}async _deleteCustomProvider(t){try{return await f(this.fetch,"DELETE",`${this.url}/admin/custom-providers/${t}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(e){if(p(e))return{data:null,error:e};throw e}}async _adminListPasskeys(t){H(t.userId);try{return await f(this.fetch,"GET",`${this.url}/admin/users/${t.userId}/passkeys`,{headers:this.headers,xform:e=>({data:e,error:null})})}catch(e){if(p(e))return{data:null,error:e};throw e}}async _adminDeletePasskey(t){H(t.userId),H(t.passkeyId);try{return await f(this.fetch,"DELETE",`${this.url}/admin/users/${t.userId}/passkeys/${t.passkeyId}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(e){if(p(e))return{data:null,error:e};throw e}}};function Cr(t={}){return{getItem:e=>t[e]||null,setItem:(e,r)=>{t[e]=r},removeItem:e=>{delete t[e]}}}let N={debug:!!(globalThis&&_r()&&globalThis.localStorage&&globalThis.localStorage.getItem("supabase.gotrue-js.locks.debug")==="true")};var Oe=class extends Error{constructor(t){super(t),this.isAcquireTimeout=!0}},_t=class extends Oe{},En=class extends Oe{};async function Tn(t,e,r){N.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire lock",t,e);let s=new globalThis.AbortController,i;e>0&&(i=setTimeout(()=>{s.abort(),N.debug&&console.log("@supabase/gotrue-js: navigatorLock acquire timed out",t)},e)),await Promise.resolve();try{return await globalThis.navigator.locks.request(t,e===0?{mode:"exclusive",ifAvailable:!0}:{mode:"exclusive",signal:s.signal},async n=>{if(n){clearTimeout(i),N.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquired",t,n.name);try{return await r()}finally{N.debug&&console.log("@supabase/gotrue-js: navigatorLock: released",t,n.name)}}else{if(e===0)throw N.debug&&console.log("@supabase/gotrue-js: navigatorLock: not immediately available",t),new _t(`Acquiring an exclusive Navigator LockManager lock "${t}" immediately failed`);if(N.debug)try{let a=await globalThis.navigator.locks.query();console.log("@supabase/gotrue-js: Navigator LockManager state",JSON.stringify(a,null,"  "))}catch(a){console.warn("@supabase/gotrue-js: Error when querying Navigator LockManager state",a)}return console.warn("@supabase/gotrue-js: Navigator LockManager returned a null lock when using #request without ifAvailable set to true, it appears this browser is not following the LockManager spec https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request"),clearTimeout(i),await r()}})}catch(n){if(clearTimeout(i),typeof n=="object"&&n&&"name"in n&&n.name==="AbortError"){if(s.signal.aborted)return N.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire timeout, recovering by stealing lock",t),console.warn(`@supabase/gotrue-js: Lock "${t}" was not released within ${e}ms. This may indicate an orphaned lock from a component unmount (e.g., React Strict Mode). Forcefully acquiring the lock to recover.`),await Promise.resolve().then(()=>globalThis.navigator.locks.request(t,{mode:"exclusive",steal:!0},async a=>{if(a){N.debug&&console.log("@supabase/gotrue-js: navigatorLock: recovered (stolen)",t,a.name);try{return await r()}finally{N.debug&&console.log("@supabase/gotrue-js: navigatorLock: released (stolen)",t,a.name)}}else return console.warn("@supabase/gotrue-js: Navigator LockManager returned null lock even with steal: true"),await r()}));throw N.debug&&console.log("@supabase/gotrue-js: navigatorLock: lock was stolen by another request",t),new _t(`Lock "${t}" was released because another request stole it`)}throw n}}let Pr={};async function Rn(t,e,r){let s=Pr[t]??Promise.resolve(),i=(async()=>{try{return await s,null}catch{return null}})(),n=(async()=>{let a=null;try{let o=e>=0?new Promise((l,h)=>{a=setTimeout(()=>{console.warn(`@supabase/gotrue-js: Lock "${t}" acquisition timed out after ${e}ms. This may be caused by another operation holding the lock. Consider increasing lockAcquireTimeout or checking for stuck operations.`),h(new En(`Acquiring process lock with name "${t}" timed out`))},e)}):null;await Promise.race([i,o].filter(l=>l)),a!==null&&clearTimeout(a)}catch(o){if(a!==null&&clearTimeout(a),o instanceof Oe)throw o}return await r()})();return Pr[t]=(async()=>{try{return await n}catch(a){if(a instanceof Oe){try{await s}catch{}return null}throw a}})(),await n}function An(){if(typeof globalThis!="object")try{Object.defineProperty(Object.prototype,"__magic__",{get:function(){return this},configurable:!0}),__magic__.globalThis=__magic__,delete Object.prototype.__magic__}catch{typeof self<"u"&&(self.globalThis=self)}}function Ir(t){if(!/^0x[a-fA-F0-9]{40}$/.test(t))throw Error(`@supabase/auth-js: Address "${t}" is invalid.`);return t.toLowerCase()}function On(t){return parseInt(t,16)}function jn(t){let e=new TextEncoder().encode(t);return"0x"+Array.from(e,r=>r.toString(16).padStart(2,"0")).join("")}function Cn(t){let{chainId:e,domain:r,expirationTime:s,issuedAt:i=new Date,nonce:n,notBefore:a,requestId:o,resources:l,scheme:h,uri:c,version:d}=t;if(!Number.isInteger(e))throw Error(`@supabase/auth-js: Invalid SIWE message field "chainId". Chain ID must be a EIP-155 chain ID. Provided value: ${e}`);if(!r)throw Error('@supabase/auth-js: Invalid SIWE message field "domain". Domain must be provided.');if(n&&n.length<8)throw Error(`@supabase/auth-js: Invalid SIWE message field "nonce". Nonce must be at least 8 characters. Provided value: ${n}`);if(!c)throw Error('@supabase/auth-js: Invalid SIWE message field "uri". URI must be provided.');if(d!=="1")throw Error(`@supabase/auth-js: Invalid SIWE message field "version". Version must be '1'. Provided value: ${d}`);if(t.statement?.includes(`
`))throw Error(`@supabase/auth-js: Invalid SIWE message field "statement". Statement must not include '\\n'. Provided value: ${t.statement}`);let u=Ir(t.address),m=`${h?`${h}://${r}`:r} wants you to sign in with your Ethereum account:
${u}

${t.statement?`${t.statement}
`:""}`,w=`URI: ${c}
Version: ${d}
Chain ID: ${e}${n?`
Nonce: ${n}`:""}
Issued At: ${i.toISOString()}`;if(s&&(w+=`
Expiration Time: ${s.toISOString()}`),a&&(w+=`
Not Before: ${a.toISOString()}`),o&&(w+=`
Request ID: ${o}`),l){let g=`
Resources:`;for(let _ of l){if(!_||typeof _!="string")throw Error(`@supabase/auth-js: Invalid SIWE message field "resources". Every resource must be a valid string. Provided value: ${_}`);g+=`
- ${_}`}w+=g}return`${m}
${w}`}var v=class extends Error{constructor({message:t,code:e,cause:r,name:s}){super(t,{cause:r}),this.__isWebAuthnError=!0,this.name=s??(r instanceof Error?r.name:void 0)??"Unknown Error",this.code=e}toJSON(){return{name:this.name,message:this.message,code:this.code}}},Ge=class extends v{constructor(t,e){super({code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e,message:t}),this.name="WebAuthnUnknownError",this.originalError=e}};function Pn({error:t,options:e}){let{publicKey:r}=e;if(!r)throw Error("options was missing required publicKey property");if(t.name==="AbortError"){if(e.signal instanceof AbortSignal)return new v({message:"Registration ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:t})}else if(t.name==="ConstraintError"){if(r.authenticatorSelection?.requireResidentKey===!0)return new v({message:"Discoverable credentials were required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT",cause:t});if(e.mediation==="conditional"&&r.authenticatorSelection?.userVerification==="required")return new v({message:"User verification was required during automatic registration but it could not be performed",code:"ERROR_AUTO_REGISTER_USER_VERIFICATION_FAILURE",cause:t});if(r.authenticatorSelection?.userVerification==="required")return new v({message:"User verification was required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",cause:t})}else{if(t.name==="InvalidStateError")return new v({message:"The authenticator was previously registered",code:"ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",cause:t});if(t.name==="NotAllowedError")return new v({message:t.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:t});if(t.name==="NotSupportedError")return r.pubKeyCredParams.filter(s=>s.type==="public-key").length===0?new v({message:'No entry in pubKeyCredParams was of type "public-key"',code:"ERROR_MALFORMED_PUBKEYCREDPARAMS",cause:t}):new v({message:"No available authenticator supported any of the specified pubKeyCredParams algorithms",code:"ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",cause:t});if(t.name==="SecurityError"){let s=window.location.hostname;if(Ur(s)){if(r.rp.id!==s)return new v({message:`The RP ID "${r.rp.id}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:t})}else return new v({message:`${window.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:t})}else if(t.name==="TypeError"){if(r.user.id.byteLength<1||r.user.id.byteLength>64)return new v({message:"User ID was not between 1 and 64 characters",code:"ERROR_INVALID_USER_ID_LENGTH",cause:t})}else if(t.name==="UnknownError")return new v({message:"The authenticator was unable to process the specified options, or could not create a new credential",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:t})}return new v({message:"a Non-Webauthn related error has occurred",code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:t})}function In({error:t,options:e}){let{publicKey:r}=e;if(!r)throw Error("options was missing required publicKey property");if(t.name==="AbortError"){if(e.signal instanceof AbortSignal)return new v({message:"Authentication ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:t})}else{if(t.name==="NotAllowedError")return new v({message:t.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:t});if(t.name==="SecurityError"){let s=window.location.hostname;if(Ur(s)){if(r.rpId!==s)return new v({message:`The RP ID "${r.rpId}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:t})}else return new v({message:`${window.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:t})}else if(t.name==="UnknownError")return new v({message:"The authenticator was unable to process the specified options, or could not create a new assertion signature",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:t})}return new v({message:"a Non-Webauthn related error has occurred",code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:t})}let kt=new class{createNewAbortSignal(){if(this.controller){let e=Error("Cancelling existing WebAuthn API call for new one");e.name="AbortError",this.controller.abort(e)}let t=new AbortController;return this.controller=t,t.signal}cancelCeremony(){if(this.controller){let t=Error("Manually cancelling existing WebAuthn API call");t.name="AbortError",this.controller.abort(t),this.controller=void 0}}};function $r(t){if(!t)throw Error("Credential creation options are required");if(typeof PublicKeyCredential<"u"&&"parseCreationOptionsFromJSON"in PublicKeyCredential&&typeof PublicKeyCredential.parseCreationOptionsFromJSON=="function")return PublicKeyCredential.parseCreationOptionsFromJSON(t);let{challenge:e,user:r,excludeCredentials:s}=t,i=Ie(t,["challenge","user","excludeCredentials"]),n=de(e).buffer,a=Object.assign(Object.assign({},r),{id:de(r.id).buffer}),o=Object.assign(Object.assign({},i),{challenge:n,user:a});if(s&&s.length>0){o.excludeCredentials=Array(s.length);for(let l=0;l<s.length;l++){let h=s[l];o.excludeCredentials[l]=Object.assign(Object.assign({},h),{id:de(h.id).buffer,type:h.type||"public-key",transports:h.transports})}}return o}function xr(t){if(!t)throw Error("Credential request options are required");if(typeof PublicKeyCredential<"u"&&"parseRequestOptionsFromJSON"in PublicKeyCredential&&typeof PublicKeyCredential.parseRequestOptionsFromJSON=="function")return PublicKeyCredential.parseRequestOptionsFromJSON(t);let{challenge:e,allowCredentials:r}=t,s=Ie(t,["challenge","allowCredentials"]),i=de(e).buffer,n=Object.assign(Object.assign({},s),{challenge:i});if(r&&r.length>0){n.allowCredentials=Array(r.length);for(let a=0;a<r.length;a++){let o=r[a];n.allowCredentials[a]=Object.assign(Object.assign({},o),{id:de(o.id).buffer,type:o.type||"public-key",transports:o.transports})}}return n}function Nr(t){if("toJSON"in t&&typeof t.toJSON=="function")return t.toJSON();let e=t;return{id:t.id,rawId:t.id,response:{attestationObject:X(new Uint8Array(t.response.attestationObject)),clientDataJSON:X(new Uint8Array(t.response.clientDataJSON))},type:"public-key",clientExtensionResults:t.getClientExtensionResults(),authenticatorAttachment:e.authenticatorAttachment??void 0}}function Lr(t){if("toJSON"in t&&typeof t.toJSON=="function")return t.toJSON();let e=t,r=t.getClientExtensionResults(),s=t.response;return{id:t.id,rawId:t.id,response:{authenticatorData:X(new Uint8Array(s.authenticatorData)),clientDataJSON:X(new Uint8Array(s.clientDataJSON)),signature:X(new Uint8Array(s.signature)),userHandle:s.userHandle?X(new Uint8Array(s.userHandle)):void 0},type:"public-key",clientExtensionResults:r,authenticatorAttachment:e.authenticatorAttachment??void 0}}function Ur(t){return t==="localhost"||/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i.test(t)}function Ve(){return!!(E()&&"PublicKeyCredential"in window&&window.PublicKeyCredential&&"credentials"in navigator&&typeof navigator?.credentials?.create=="function"&&typeof navigator?.credentials?.get=="function")}async function Dr(t){try{let e=await navigator.credentials.create(t);return e?e instanceof PublicKeyCredential?{data:e,error:null}:{data:null,error:new Ge("Browser returned unexpected credential type",e)}:{data:null,error:new Ge("Empty credential response",e)}}catch(e){return{data:null,error:Pn({error:e,options:t})}}}async function Br(t){try{let e=await navigator.credentials.get(t);return e?e instanceof PublicKeyCredential?{data:e,error:null}:{data:null,error:new Ge("Browser returned unexpected credential type",e)}:{data:null,error:new Ge("Empty credential response",e)}}catch(e){return{data:null,error:In({error:e,options:t})}}}let $n={hints:["security-key"],authenticatorSelection:{authenticatorAttachment:"cross-platform",requireResidentKey:!1,userVerification:"preferred",residentKey:"discouraged"},attestation:"direct"},xn={userVerification:"preferred",hints:["security-key"],attestation:"direct"};function ze(...t){let e=i=>typeof i=="object"&&!!i&&!Array.isArray(i),r=i=>i instanceof ArrayBuffer||ArrayBuffer.isView(i),s={};for(let i of t)if(i)for(let n in i){let a=i[n];if(a!==void 0)if(Array.isArray(a))s[n]=a;else if(r(a))s[n]=a;else if(e(a)){let o=s[n];e(o)?s[n]=ze(o,a):s[n]=ze(a)}else s[n]=a}return s}function Nn(t,e){return ze($n,t,e||{})}function Ln(t,e){return ze(xn,t,e||{})}var Un=class{constructor(t){this.client=t,this.enroll=this._enroll.bind(this),this.challenge=this._challenge.bind(this),this.verify=this._verify.bind(this),this.authenticate=this._authenticate.bind(this),this.register=this._register.bind(this)}async _enroll(t){return this.client.mfa.enroll(Object.assign(Object.assign({},t),{factorType:"webauthn"}))}async _challenge({factorId:t,webauthn:e,friendlyName:r,signal:s},i){try{let{data:n,error:a}=await this.client.mfa.challenge({factorId:t,webauthn:e});if(!n)return{data:null,error:a};let o=s??kt.createNewAbortSignal();if(n.webauthn.type==="create"){let{user:l}=n.webauthn.credential_options.publicKey;if(!l.name){let h=r;if(h)l.name=`${l.id}:${h}`;else{let c=(await this.client.getUser()).data.user,d=c?.user_metadata?.name||c?.email||c?.id||"User";l.name=`${l.id}:${d}`}}l.displayName||=l.name}switch(n.webauthn.type){case"create":{let{data:l,error:h}=await Dr({publicKey:Nn(n.webauthn.credential_options.publicKey,i?.create),signal:o});return l?{data:{factorId:t,challengeId:n.id,webauthn:{type:n.webauthn.type,credential_response:l}},error:null}:{data:null,error:h}}case"request":{let l=Ln(n.webauthn.credential_options.publicKey,i?.request),{data:h,error:c}=await Br(Object.assign(Object.assign({},n.webauthn.credential_options),{publicKey:l,signal:o}));return h?{data:{factorId:t,challengeId:n.id,webauthn:{type:n.webauthn.type,credential_response:h}},error:null}:{data:null,error:c}}}}catch(n){return p(n)?{data:null,error:n}:{data:null,error:new C("Unexpected error in challenge",n)}}}async _verify({challengeId:t,factorId:e,webauthn:r}){return this.client.mfa.verify({factorId:e,challengeId:t,webauthn:r})}async _authenticate({factorId:t,webauthn:{rpId:e=typeof window<"u"?window.location.hostname:void 0,rpOrigins:r=typeof window<"u"?[window.location.origin]:void 0,signal:s}={}},i){if(!e)return{data:null,error:new ce("rpId is required for WebAuthn authentication")};try{if(!Ve())return{data:null,error:new C("Browser does not support WebAuthn",null)};let{data:n,error:a}=await this.challenge({factorId:t,webauthn:{rpId:e,rpOrigins:r},signal:s},{request:i});if(!n)return{data:null,error:a};let{webauthn:o}=n;return this._verify({factorId:t,challengeId:n.challengeId,webauthn:{type:o.type,rpId:e,rpOrigins:r,credential_response:o.credential_response}})}catch(n){return p(n)?{data:null,error:n}:{data:null,error:new C("Unexpected error in authenticate",n)}}}async _register({friendlyName:t,webauthn:{rpId:e=typeof window<"u"?window.location.hostname:void 0,rpOrigins:r=typeof window<"u"?[window.location.origin]:void 0,signal:s}={}},i){if(!e)return{data:null,error:new ce("rpId is required for WebAuthn registration")};try{if(!Ve())return{data:null,error:new C("Browser does not support WebAuthn",null)};let{data:n,error:a}=await this._enroll({friendlyName:t});if(!n)return await this.client.mfa.listFactors().then(h=>h.data?.all.find(c=>c.factor_type==="webauthn"&&c.friendly_name===t&&c.status==="unverified")).then(h=>h?this.client.mfa.unenroll({factorId:h?.id}):void 0),{data:null,error:a};let{data:o,error:l}=await this._challenge({factorId:n.id,friendlyName:n.friendly_name,webauthn:{rpId:e,rpOrigins:r},signal:s},{create:i});return o?this._verify({factorId:n.id,challengeId:o.challengeId,webauthn:{rpId:e,rpOrigins:r,type:o.webauthn.type,credential_response:o.webauthn.credential_response}}):{data:null,error:l}}catch(n){return p(n)?{data:null,error:n}:{data:null,error:new C("Unexpected error in register",n)}}}};An();let Dn={url:"http://localhost:9999",storageKey:"supabase.auth.token",autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,headers:Hi,flowType:"implicit",debug:!1,hasCustomAuthorizationHeader:!1,throwOnError:!1,lockAcquireTimeout:5e3,skipAutoInitialize:!1,experimental:{}},fe={},qr=!1;var Fr=class Et{get jwks(){return fe[this.storageKey]?.jwks??{keys:[]}}set jwks(e){fe[this.storageKey]=Object.assign(Object.assign({},fe[this.storageKey]),{jwks:e})}get jwks_cached_at(){return fe[this.storageKey]?.cachedAt??-(2**53-1)}set jwks_cached_at(e){fe[this.storageKey]=Object.assign(Object.assign({},fe[this.storageKey]),{cachedAt:e})}constructor(e){var r;this.userStorage=null,this.memoryStorage=null,this.stateChangeEmitters=new Map,this.autoRefreshTicker=null,this.autoRefreshTickTimeout=null,this.visibilityChangedCallback=null,this.refreshingDeferred=null,this.lastRefreshFailure=null,this._sessionRemovalEpoch=0,this.initializePromise=null,this._pendingInitNotifications=null,this.detectSessionInUrl=!0,this.hasCustomAuthorizationHeader=!1,this.suppressGetSessionWarning=!1,this.lock=null,this.lockAcquired=!1,this.pendingInLock=[],this.broadcastChannel=null,this.logger=console.log;let s=Object.assign(Object.assign({},Dn),e);if(this.storageKey=s.storageKey,this.instanceID=Et.nextInstanceID[this.storageKey]??0,Et.nextInstanceID[this.storageKey]=this.instanceID+1,this.logDebugMessages=!!s.debug,typeof s.debug=="function"&&(this.logger=s.debug),this.instanceID>0&&E()){let i=`${this._logPrefix()} Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.`;console.warn(i),this.logDebugMessages&&console.trace(i)}if(this.persistSession=s.persistSession,this.autoRefreshToken=s.autoRefreshToken,this.experimental=s.experimental??{},this.admin=new wt({url:s.url,headers:s.headers,fetch:s.fetch,experimental:this.experimental}),this.url=s.url,this.headers=s.headers,this.fetch=vr(s.fetch),this.detectSessionInUrl=s.detectSessionInUrl,this.flowType=s.flowType,this.hasCustomAuthorizationHeader=s.hasCustomAuthorizationHeader,this.throwOnError=s.throwOnError,this.lockAcquireTimeout=s.lockAcquireTimeout,s.lock!=null&&(this.lock=s.lock,qr||(qr=!0,console.warn(`${this._logPrefix()} The "lock" option is deprecated and will be removed in v3. The client now coordinates session refreshes without a lock, so most apps can drop the option. See https://github.com/supabase/supabase-js/blob/master/packages/core/auth-js/migrations/lockless-coordination.md`))),this.jwks||(this.jwks={keys:[]},this.jwks_cached_at=-(2**53-1)),this.mfa={verify:this._verify.bind(this),enroll:this._enroll.bind(this),unenroll:this._unenroll.bind(this),challenge:this._challenge.bind(this),listFactors:this._listFactors.bind(this),challengeAndVerify:this._challengeAndVerify.bind(this),getAuthenticatorAssuranceLevel:this._getAuthenticatorAssuranceLevel.bind(this),webauthn:new Un(this),recoveryCodes:{getStatus:this._getRecoveryCodesStatus.bind(this),generate:this._generateRecoveryCodes.bind(this),verify:this._verifyRecoveryCode.bind(this),regenerate:this._regenerateRecoveryCodes.bind(this),unenroll:this._unenrollRecoveryCodes.bind(this)}},this.oauth={getAuthorizationDetails:this._getAuthorizationDetails.bind(this),approveAuthorization:this._approveAuthorization.bind(this),denyAuthorization:this._denyAuthorization.bind(this),listGrants:this._listOAuthGrants.bind(this),revokeGrant:this._revokeOAuthGrant.bind(this)},this.passkey={startRegistration:this._startPasskeyRegistration.bind(this),verifyRegistration:this._verifyPasskeyRegistration.bind(this),startAuthentication:this._startPasskeyAuthentication.bind(this),verifyAuthentication:this._verifyPasskeyAuthentication.bind(this),list:this._listPasskeys.bind(this),update:this._updatePasskey.bind(this),delete:this._deletePasskey.bind(this)},this.persistSession?(s.storage?this.storage=s.storage:_r()?this.storage=globalThis.localStorage:(this.memoryStorage={},this.storage=Cr(this.memoryStorage)),s.userStorage&&(this.userStorage=s.userStorage)):(this.memoryStorage={},this.storage=Cr(this.memoryStorage)),E()&&globalThis.BroadcastChannel&&this.persistSession&&this.storageKey){try{this.broadcastChannel=new globalThis.BroadcastChannel(this.storageKey)}catch(i){console.error("Failed to create a new BroadcastChannel, multi-tab state changes will not be available",i)}(r=this.broadcastChannel)==null||r.addEventListener("message",async i=>{this._debug("received broadcast notification from other tab or client",i),(i.data.event==="TOKEN_REFRESHED"||i.data.event==="SIGNED_IN")&&(this.lastRefreshFailure=null);try{await this._notifyAllSubscribers(i.data.event,i.data.session,!1)}catch(n){this._debug("#broadcastChannel","error",n)}})}s.skipAutoInitialize||this.initialize().catch(i=>{this._debug("#initialize()","error",i)})}isThrowOnErrorEnabled(){return this.throwOnError}_returnResult(e){if(this.throwOnError&&e&&e.error)throw e.error;return e}_logPrefix(){return`GoTrueClient@${this.storageKey}:${this.instanceID} (${cr}) ${new Date().toISOString()}`}_debug(...e){return this.logDebugMessages&&this.logger(this._logPrefix(),...e),this}async initialize(){if(this.initializePromise)return await this.initializePromise;this._pendingInitNotifications=[],this.initializePromise=(async()=>this.lock==null?await this._initialize():await this._acquireLock(this.lockAcquireTimeout,async()=>await this._initialize()))();let e=await this.initializePromise,r=this._pendingInitNotifications??[];this._pendingInitNotifications=null;for(let s of r)await this._notifyAllSubscribers(s.event,s.session,s.broadcast);return e}async _initialize(){try{let e={},r="none";if(E()&&(e=kr(window.location.href),this._isImplicitGrantCallback(e)?r="implicit":await this._isPKCECallback(e)&&(r="pkce")),E()&&this.detectSessionInUrl&&r!=="none"){let{data:s,error:i}=await this._getSessionFromURL(e,r);if(i){if(this._debug("#_initialize()","error detecting session from URL",i),pr(i)){let o=i.details?.code;if(o==="identity_already_exists"||o==="identity_not_found"||o==="single_identity_not_deletable")return{error:i}}return{error:i}}let{session:n,redirectType:a}=s;return this._debug("#_initialize()","detected session in URL",n,"redirect type",a),await this._saveSession(n),setTimeout(async()=>{a==="recovery"?await this._notifyAllSubscribers("PASSWORD_RECOVERY",n):await this._notifyAllSubscribers("SIGNED_IN",n)},0),{error:null}}return await this._recoverAndRefresh(),{error:null}}catch(e){return p(e)?this._returnResult({error:e}):this._returnResult({error:new C("Unexpected error during initialization",e)})}finally{await this._handleVisibilityChange(),this._debug("#_initialize()","end")}}async signInAnonymously(e){try{let{data:r,error:s}=await f(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{data:e?.options?.data??{},gotrue_meta_security:{captcha_token:e?.options?.captchaToken}},xform:P});if(s||!r)return this._returnResult({data:{user:null,session:null},error:s});let i=r.session,n=r.user;return r.session&&(await this._saveSession(r.session),await this._notifyAllSubscribers("SIGNED_IN",i)),this._returnResult({data:{user:n,session:i},error:null})}catch(r){if(p(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signUp(e){let r=null;try{let s;if("email"in e){let{email:l,password:h,options:c}=e,d=null,u=null;this.flowType==="pkce"&&([d,u,r]=await this._getCodeChallengeAndMethod()),s=await f(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,redirectTo:this._maybeAppendFlowIdToRedirect(c?.emailRedirectTo,r),body:{email:l,password:h,data:c?.data??{},gotrue_meta_security:{captcha_token:c?.captchaToken},code_challenge:d,code_challenge_method:u},xform:P})}else if("phone"in e){let{phone:l,password:h,options:c}=e;s=await f(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{phone:l,password:h,data:c?.data??{},channel:c?.channel??"sms",gotrue_meta_security:{captcha_token:c?.captchaToken}},xform:P})}else throw new ve("You must provide either an email or phone number and a password");let{data:i,error:n}=s;if(n||!i)return await x(this.storage,this.storageKey,r),this._returnResult({data:{user:null,session:null},error:n});let a=i.session,o=i.user;return i.session&&(await this._saveSession(i.session),await this._notifyAllSubscribers("SIGNED_IN",a)),this._returnResult({data:{user:o,session:a},error:null})}catch(s){if(await x(this.storage,this.storageKey,r),p(s))return this._returnResult({data:{user:null,session:null},error:s});throw s}}async signInWithPassword(e){try{let r;if("email"in e){let{email:n,password:a,options:o}=e;r=await f(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{email:n,password:a,gotrue_meta_security:{captcha_token:o?.captchaToken}},xform:Or})}else if("phone"in e){let{phone:n,password:a,options:o}=e;r=await f(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{phone:n,password:a,gotrue_meta_security:{captcha_token:o?.captchaToken}},xform:Or})}else throw new ve("You must provide either an email or phone number and a password");let{data:s,error:i}=r;if(i)return this._returnResult({data:{user:null,session:null},error:i});if(!s||!s.session||!s.user){let n=new Y;return this._returnResult({data:{user:null,session:null},error:n})}return s.session&&(await this._saveSession(s.session),await this._notifyAllSubscribers("SIGNED_IN",s.session)),this._returnResult({data:Object.assign({user:s.user,session:s.session},s.weak_password?{weakPassword:s.weak_password}:null),error:i})}catch(r){if(p(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithOAuth(e){return await this._handleProviderSignIn(e.provider,{redirectTo:e.options?.redirectTo,scopes:e.options?.scopes,queryParams:e.options?.queryParams,skipBrowserRedirect:e.options?.skipBrowserRedirect})}async exchangeCodeForSession(e,r){return await this.initializePromise,this.lock==null?this._exchangeCodeForSession(e,r):this._acquireLock(this.lockAcquireTimeout,async()=>this._exchangeCodeForSession(e,r))}async signInWithWeb3(e){let{chain:r}=e;switch(r){case"ethereum":return await this.signInWithEthereum(e);case"solana":return await this.signInWithSolana(e);default:throw Error(`@supabase/auth-js: Unsupported chain "${r}"`)}}async signInWithEthereum(e){let r,s;if("message"in e)r=e.message,s=e.signature;else{let{chain:i,wallet:n,statement:a,options:o}=e,l;if(E())if(typeof n=="object")l=n;else{let m=window;if("ethereum"in m&&typeof m.ethereum=="object"&&"request"in m.ethereum&&typeof m.ethereum.request=="function")l=m.ethereum;else throw Error("@supabase/auth-js: No compatible Ethereum wallet interface on the window object (window.ethereum) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'ethereum', wallet: resolvedUserWallet }) instead.")}else{if(typeof n!="object"||!o?.url)throw Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");l=n}let h=new URL(o?.url??window.location.href),c=await l.request({method:"eth_requestAccounts"}).then(m=>m).catch(()=>{throw Error("@supabase/auth-js: Wallet method eth_requestAccounts is missing or invalid")});if(!c||c.length===0)throw Error("@supabase/auth-js: No accounts available. Please ensure the wallet is connected.");let d=Ir(c[0]),u=o?.signInWithEthereum?.chainId;u||=On(await l.request({method:"eth_chainId"})),r=Cn({domain:h.host,address:d,statement:a,uri:h.href,version:"1",chainId:u,nonce:o?.signInWithEthereum?.nonce,issuedAt:o?.signInWithEthereum?.issuedAt??new Date,expirationTime:o?.signInWithEthereum?.expirationTime,notBefore:o?.signInWithEthereum?.notBefore,requestId:o?.signInWithEthereum?.requestId,resources:o?.signInWithEthereum?.resources}),s=await l.request({method:"personal_sign",params:[jn(r),d]})}try{let{data:i,error:n}=await f(this.fetch,"POST",`${this.url}/token?grant_type=web3`,{headers:this.headers,body:Object.assign({chain:"ethereum",message:r,signature:s},e.options?.captchaToken?{gotrue_meta_security:{captcha_token:e.options?.captchaToken}}:null),xform:P});if(n)throw n;if(!i||!i.session||!i.user){let a=new Y;return this._returnResult({data:{user:null,session:null},error:a})}return i.session&&(await this._saveSession(i.session),await this._notifyAllSubscribers("SIGNED_IN",i.session)),this._returnResult({data:Object.assign({},i),error:n})}catch(i){if(p(i))return this._returnResult({data:{user:null,session:null},error:i});throw i}}async signInWithSolana(e){let r,s;if("message"in e)r=e.message,s=e.signature;else{let{chain:i,wallet:n,statement:a,options:o}=e,l;if(E())if(typeof n=="object")l=n;else{let c=window;if("solana"in c&&typeof c.solana=="object"&&("signIn"in c.solana&&typeof c.solana.signIn=="function"||"signMessage"in c.solana&&typeof c.solana.signMessage=="function"))l=c.solana;else throw Error("@supabase/auth-js: No compatible Solana wallet interface on the window object (window.solana) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'solana', wallet: resolvedUserWallet }) instead.")}else{if(typeof n!="object"||!o?.url)throw Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");l=n}let h=new URL(o?.url??window.location.href);if("signIn"in l&&l.signIn){let c=await l.signIn(Object.assign(Object.assign(Object.assign({issuedAt:new Date().toISOString()},o?.signInWithSolana),{version:"1",domain:h.host,uri:h.href}),a?{statement:a}:null)),d;if(Array.isArray(c)&&c[0]&&typeof c[0]=="object")d=c[0];else if(c&&typeof c=="object"&&"signedMessage"in c&&"signature"in c)d=c;else throw Error("@supabase/auth-js: Wallet method signIn() returned unrecognized value");if("signedMessage"in d&&"signature"in d&&(typeof d.signedMessage=="string"||d.signedMessage instanceof Uint8Array)&&d.signature instanceof Uint8Array)r=typeof d.signedMessage=="string"?d.signedMessage:new TextDecoder().decode(d.signedMessage),s=d.signature;else throw Error("@supabase/auth-js: Wallet method signIn() API returned object without signedMessage and signature fields")}else{if(!("signMessage"in l)||typeof l.signMessage!="function"||!("publicKey"in l)||typeof l!="object"||!l.publicKey||!("toBase58"in l.publicKey)||typeof l.publicKey.toBase58!="function")throw Error("@supabase/auth-js: Wallet does not have a compatible signMessage() and publicKey.toBase58() API");r=[`${h.host} wants you to sign in with your Solana account:`,l.publicKey.toBase58(),...a?["",a,""]:[""],"Version: 1",`URI: ${h.href}`,`Issued At: ${o?.signInWithSolana?.issuedAt??new Date().toISOString()}`,...o?.signInWithSolana?.notBefore?[`Not Before: ${o.signInWithSolana.notBefore}`]:[],...o?.signInWithSolana?.expirationTime?[`Expiration Time: ${o.signInWithSolana.expirationTime}`]:[],...o?.signInWithSolana?.chainId?[`Chain ID: ${o.signInWithSolana.chainId}`]:[],...o?.signInWithSolana?.nonce?[`Nonce: ${o.signInWithSolana.nonce}`]:[],...o?.signInWithSolana?.requestId?[`Request ID: ${o.signInWithSolana.requestId}`]:[],...o?.signInWithSolana?.resources?.length?["Resources:",...o.signInWithSolana.resources.map(d=>`- ${d}`)]:[]].join(`
`);let c=await l.signMessage(new TextEncoder().encode(r),"utf8");if(!c||!(c instanceof Uint8Array))throw Error("@supabase/auth-js: Wallet signMessage() API returned an recognized value");s=c}}try{let{data:i,error:n}=await f(this.fetch,"POST",`${this.url}/token?grant_type=web3`,{headers:this.headers,body:Object.assign({chain:"solana",message:r,signature:X(s)},e.options?.captchaToken?{gotrue_meta_security:{captcha_token:e.options?.captchaToken}}:null),xform:P});if(n)throw n;if(!i||!i.session||!i.user){let a=new Y;return this._returnResult({data:{user:null,session:null},error:a})}return i.session&&(await this._saveSession(i.session),await this._notifyAllSubscribers("SIGNED_IN",i.session)),this._returnResult({data:Object.assign({},i),error:n})}catch(i){if(p(i))return this._returnResult({data:{user:null,session:null},error:i});throw i}}async _exchangeCodeForSession(e,r){let s=r?.flowId!=null,i=s?Ke(r?.flowId):E()?Ke(kr(window.location.href)[z]):null;s&&!i&&this._debug("#_exchangeCodeForSession()","provided flowId is not a valid flow id",r?.flowId);let{verifier:n,flowId:a}=s&&!i?{verifier:null,flowId:null}:await hn(this.storage,this.storageKey,i),[o,l]=(n??"").split("/");try{if(!o&&this.flowType==="pkce")throw new fr;let{data:h,error:c}=await f(this.fetch,"POST",`${this.url}/token?grant_type=pkce`,{headers:this.headers,body:{auth_code:e,code_verifier:o},xform:P});if(await x(this.storage,this.storageKey,a),c)throw c;if(!h||!h.session||!h.user){let d=new Y;return this._returnResult({data:{user:null,session:null,redirectType:null},error:d})}return h.session&&(await this._saveSession(h.session),await this._notifyAllSubscribers(l==="recovery"?"PASSWORD_RECOVERY":"SIGNED_IN",h.session)),this._returnResult({data:Object.assign(Object.assign({},h),{redirectType:l??null}),error:c})}catch(h){if(await x(this.storage,this.storageKey,a),p(h))return this._returnResult({data:{user:null,session:null,redirectType:null},error:h});throw h}}async signInWithIdToken(e){try{let{options:r,provider:s,token:i,access_token:n,nonce:a}=e,{data:o,error:l}=await f(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,body:{provider:s,id_token:i,access_token:n,nonce:a,gotrue_meta_security:{captcha_token:r?.captchaToken}},xform:P});if(l)return this._returnResult({data:{user:null,session:null},error:l});if(!o||!o.session||!o.user){let h=new Y;return this._returnResult({data:{user:null,session:null},error:h})}return o.session&&(await this._saveSession(o.session),await this._notifyAllSubscribers("SIGNED_IN",o.session)),this._returnResult({data:o,error:l})}catch(r){if(p(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithOtp(e){let r=null;try{if("email"in e){let{email:s,options:i}=e,n=null,a=null;this.flowType==="pkce"&&([n,a,r]=await this._getCodeChallengeAndMethod());let{error:o}=await f(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{email:s,data:i?.data??{},create_user:i?.shouldCreateUser??!0,gotrue_meta_security:{captcha_token:i?.captchaToken},code_challenge:n,code_challenge_method:a},redirectTo:this._maybeAppendFlowIdToRedirect(i?.emailRedirectTo,r)});return this._returnResult({data:{user:null,session:null},error:o})}if("phone"in e){let{phone:s,options:i}=e,{data:n,error:a}=await f(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{phone:s,data:i?.data??{},create_user:i?.shouldCreateUser??!0,gotrue_meta_security:{captcha_token:i?.captchaToken},channel:i?.channel??"sms"}});return this._returnResult({data:{user:null,session:null,messageId:n?.message_id},error:a})}throw new ve("You must provide either an email or phone number.")}catch(s){if(await x(this.storage,this.storageKey,r),p(s))return this._returnResult({data:{user:null,session:null},error:s});throw s}}async verifyOtp(e){try{let r,s;"options"in e&&(r=e.options?.redirectTo,s=e.options?.captchaToken);let{data:i,error:n}=await f(this.fetch,"POST",`${this.url}/verify`,{headers:this.headers,body:Object.assign(Object.assign({},e),{gotrue_meta_security:{captcha_token:s}}),redirectTo:r,xform:P});if(n)throw n;if(!i)throw Error("An error occurred on token verification.");let a=i.session,o=i.user;return a?.access_token&&(await this._saveSession(a),await this._notifyAllSubscribers(e.type=="recovery"?"PASSWORD_RECOVERY":"SIGNED_IN",a)),this._returnResult({data:{user:o,session:a},error:null})}catch(r){if(p(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithSSO(e){let r=null;try{let s=null,i=null;this.flowType==="pkce"&&([s,i,r]=await this._getCodeChallengeAndMethod());let n=await f(this.fetch,"POST",`${this.url}/sso`,{body:Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({},"providerId"in e?{provider_id:e.providerId}:null),"domain"in e?{domain:e.domain}:null),{redirect_to:this._maybeAppendFlowIdToRedirect(e.options?.redirectTo,r)}),e?.options?.captchaToken?{gotrue_meta_security:{captcha_token:e.options.captchaToken}}:null),{skip_http_redirect:!0,code_challenge:s,code_challenge_method:i}),headers:this.headers,xform:kn});return n.data?.url&&E()&&!e.options?.skipBrowserRedirect&&window.location.assign(n.data.url),this._returnResult(n)}catch(s){if(await x(this.storage,this.storageKey,r),p(s))return this._returnResult({data:null,error:s});throw s}}async reauthenticate(){return await this.initializePromise,this.lock==null?await this._reauthenticate():await this._acquireLock(this.lockAcquireTimeout,async()=>await this._reauthenticate())}async _reauthenticate(){try{return await this._useSession(async e=>{let{data:{session:r},error:s}=e;if(s)throw s;if(!r)throw new S;let{error:i}=await f(this.fetch,"GET",`${this.url}/reauthenticate`,{headers:this.headers,jwt:r.access_token});return this._returnResult({data:{user:null,session:null},error:i})})}catch(e){if(p(e))return this._returnResult({data:{user:null,session:null},error:e});throw e}}async resend(e){let r=null;try{let s=`${this.url}/resend`;if("email"in e){let{email:i,type:n,options:a}=e,o=null,l=null;this.flowType==="pkce"&&([o,l,r]=await this._getCodeChallengeAndMethod());let{error:h}=await f(this.fetch,"POST",s,{headers:this.headers,body:{email:i,type:n,gotrue_meta_security:{captcha_token:a?.captchaToken},code_challenge:o,code_challenge_method:l},redirectTo:this._maybeAppendFlowIdToRedirect(a?.emailRedirectTo,r)});return h&&await x(this.storage,this.storageKey,r),this._returnResult({data:{user:null,session:null},error:h})}else if("phone"in e){let{phone:i,type:n,options:a}=e,{data:o,error:l}=await f(this.fetch,"POST",s,{headers:this.headers,body:{phone:i,type:n,gotrue_meta_security:{captcha_token:a?.captchaToken}}});return this._returnResult({data:{user:null,session:null,messageId:o?.message_id},error:l})}throw new ve("You must provide either an email or phone number and a type")}catch(s){if(await x(this.storage,this.storageKey,r),p(s))return this._returnResult({data:{user:null,session:null},error:s});throw s}}async getSession(){return await this.initializePromise,this.lock==null?await this._useSession(async e=>e):await this._acquireLock(this.lockAcquireTimeout,async()=>this._useSession(async e=>e))}async _acquireLock(e,r){this._debug("#_acquireLock","begin",e);try{if(this.lockAcquired){let s=this.pendingInLock.length?this.pendingInLock[this.pendingInLock.length-1]:Promise.resolve(),i=(async()=>(await s,await r()))();return this.pendingInLock.push((async()=>{try{await i}catch{}})()),i}return await this.lock(`lock:${this.storageKey}`,e,async()=>{this._debug("#_acquireLock","lock acquired for storage key",this.storageKey);try{this.lockAcquired=!0;let s=r();for(this.pendingInLock.push((async()=>{try{await s}catch{}})()),await s;this.pendingInLock.length;){let i=[...this.pendingInLock];await Promise.all(i),this.pendingInLock.splice(0,i.length)}return await s}finally{this._debug("#_acquireLock","lock released for storage key",this.storageKey),this.lockAcquired=!1}})}finally{this._debug("#_acquireLock","end")}}async _useSession(e){this._debug("#_useSession","begin");try{return await e(await this.__loadSession())}finally{this._debug("#_useSession","end")}}async __loadSession(){this._debug("#__loadSession()","begin"),this.lock!=null&&!this.lockAcquired&&this._debug("#__loadSession()","used outside of an acquired lock!",Error().stack);try{let e=null,r=await T(this.storage,this.storageKey);if(this._debug("#getSession()","session from storage",r),r!==null&&(this._isValidSession(r)?e=r:(this._debug("#getSession()","session from storage is not valid"),await this._removeSession())),!e)return{data:{session:null},error:null};let s=e.expires_at?e.expires_at*1e3-Date.now()<ct:!1;if(this._debug("#__loadSession()",`session has${s?"":" not"} expired`,"expires_at",e.expires_at),!s)return{data:{session:await this._hydrateSessionUser(e)},error:null};let{data:i,error:n}=await this._callRefreshToken(e.refresh_token);if(n){let a=await T(this.storage,this.storageKey);return a&&this._isValidSession(a)&&a.expires_at&&a.expires_at*1e3>Date.now()?this._returnResult({data:{session:await this._hydrateSessionUser(a)},error:null}):this._returnResult({data:{session:null},error:n})}return this._returnResult({data:{session:i},error:null})}finally{this._debug("#__loadSession()","end")}}async _hydrateSessionUser(e){if(this.userStorage){let r=await T(this.userStorage,this.storageKey+"-user");e.user=r?.user?r.user:bt()}if(this.storage.isServer&&e.user&&!e.user.__isUserNotAvailableProxy){let r={value:this.suppressGetSessionWarning};e.user=bn(e.user,r),r.value&&(this.suppressGetSessionWarning=!0)}return e}async getUser(e){if(e)return await this._getUser(e);await this.initializePromise;let r;return r=this.lock==null?await this._getUser():await this._acquireLock(this.lockAcquireTimeout,async()=>await this._getUser()),r.data.user&&(this.suppressGetSessionWarning=!0),r}async _getUser(e){try{return e?await f(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:e,xform:ee}):await this._useSession(async r=>{let{data:s,error:i}=r;if(i)throw i;return!s.session?.access_token&&!this.hasCustomAuthorizationHeader?{data:{user:null},error:new S}:await f(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:s.session?.access_token??void 0,xform:ee})})}catch(r){if(p(r))return ke(r)&&await this._removeSession(),this._returnResult({data:{user:null},error:r});throw r}}async updateUser(e,r={}){return await this.initializePromise,this.lock==null?await this._updateUser(e,r):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._updateUser(e,r))}async _updateUser(e,r={}){let s=null;try{return await this._useSession(async i=>{let{data:n,error:a}=i;if(a)throw a;if(!n.session)throw new S;let o=n.session,l=null,h=null;this.flowType==="pkce"&&e.email!=null&&([l,h,s]=await this._getCodeChallengeAndMethod());let{data:c,error:d}=await f(this.fetch,"PUT",`${this.url}/user`,{headers:this.headers,redirectTo:this._maybeAppendFlowIdToRedirect(r?.emailRedirectTo,s),body:Object.assign(Object.assign({},e),{code_challenge:l,code_challenge_method:h}),jwt:o.access_token,xform:ee});if(d)throw d;return o.user=c.user,await this._saveSession(o),await this._notifyAllSubscribers("USER_UPDATED",o),this._returnResult({data:{user:o.user},error:null})})}catch(i){if(await x(this.storage,this.storageKey,s),p(i))return this._returnResult({data:{user:null},error:i});throw i}}async setSession(e){return await this.initializePromise,this.lock==null?await this._setSession(e):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._setSession(e))}async _setSession(e){try{if(!e.access_token||!e.refresh_token)throw new S;let r=Date.now()/1e3,s=r,i=!0,n=null,{payload:a}=We(e.access_token);if(a.exp&&(s=a.exp,i=s<=r),i){let{data:o,error:l}=await this._callRefreshToken(e.refresh_token);if(l)return this._returnResult({data:{user:null,session:null},error:l});if(!o)return{data:{user:null,session:null},error:null};n=o}else{let{data:o,error:l}=await this._getUser(e.access_token);if(l)return this._returnResult({data:{user:null,session:null},error:l});n={access_token:e.access_token,refresh_token:e.refresh_token,user:o.user,token_type:"bearer",expires_in:s-r,expires_at:s},await this._saveSession(n),await this._notifyAllSubscribers("SIGNED_IN",n)}return this._returnResult({data:{user:n.user,session:n},error:null})}catch(r){if(p(r))return this._returnResult({data:{session:null,user:null},error:r});throw r}}async refreshSession(e){return await this.initializePromise,this.lock==null?await this._refreshSession(e):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._refreshSession(e))}async _refreshSession(e){try{return await this._useSession(async r=>{if(!e){let{data:n,error:a}=r;if(a)throw a;e=n.session??void 0}if(!e?.refresh_token)throw new S;let{data:s,error:i}=await this._callRefreshToken(e.refresh_token);return i?this._returnResult({data:{user:null,session:null},error:i}):s?this._returnResult({data:{user:s.user,session:s},error:null}):this._returnResult({data:{user:null,session:null},error:null})})}catch(r){if(p(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async _getSessionFromURL(e,r){try{if(!E())throw new Se("No browser detected.");if(e.error||e.error_description||e.error_code)throw new Se(e.error_description||"Error in URL with unspecified error_description",{error:e.error||"unspecified_error",code:e.error_code||"unspecified_code"});switch(r){case"implicit":if(this.flowType==="pkce")throw new pt("Not a valid PKCE flow url.");break;case"pkce":if(this.flowType==="implicit")throw new Se("Not a valid implicit grant flow url.");break;default:}if(r==="pkce"){if(this._debug("#_initialize()","begin","is PKCE flow",!0),!e.code)throw new pt("No code detected.");let{data:O,error:Ce}=await this._exchangeCodeForSession(e.code,{flowId:e[z]});if(Ce)throw Ce;let W=new URL(window.location.href);return W.searchParams.delete("code"),W.searchParams.delete(z),window.history.replaceState(window.history.state,"",W.toString()),{data:{session:O.session,redirectType:O.redirectType??null},error:null}}let{provider_token:s,provider_refresh_token:i,access_token:n,refresh_token:a,expires_in:o,expires_at:l,token_type:h}=e;if(!n||!o||!a||!h)throw new Se("No session defined in URL");let c=Math.round(Date.now()/1e3),d=parseInt(o),u=c+d;l&&(u=parseInt(l));let m=u-c;m*1e3<=F&&console.warn(`@supabase/gotrue-js: Session as retrieved from URL expires in ${m}s, should have been closer to ${d}s`);let w=u-d;c-w>=120?console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued over 120s ago, URL could be stale",w,u,c):c-w<0&&console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued in the future? Check the device clock for skew",w,u,c);let{data:g,error:_}=await this._getUser(n);if(_)throw _;let je={provider_token:s,provider_refresh_token:i,access_token:n,expires_in:d,expires_at:u,refresh_token:a,token_type:h,user:g.user};return window.location.hash="",this._debug("#_getSessionFromURL()","clearing window.location.hash"),this._returnResult({data:{session:je,redirectType:e.type},error:null})}catch(s){if(p(s))return this._returnResult({data:{session:null,redirectType:null},error:s});throw s}}_isImplicitGrantCallback(e){return typeof this.detectSessionInUrl=="function"?this.detectSessionInUrl(new URL(window.location.href),e):!!(e.access_token||e.error||e.error_description||e.error_code)}async _isPKCECallback(e){if(!e.code)return!1;let r=Ke(e[z]);return r&&await T(this.storage,pe(this.storageKey,r))?!0:!!await T(this.storage,`${this.storageKey}-code-verifier`)}async signOut(e={scope:"global"}){return await this.initializePromise,this.lock==null?await this._signOut(e):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._signOut(e))}async _signOut({scope:e="global"}={}){return await this._useSession(async r=>{let s=async()=>{await this._removeSession()},{data:i,error:n}=r;if(n&&!ke(n))return e==="local"&&ue(n)&&await s(),this._returnResult({error:n});let a=i.session?.access_token,o=null,l=h=>{if(o)throw o.thrown;return h};if(e==="local")try{await s()}catch(h){o={thrown:h}}if(a){let{error:h}=await this.admin.signOut(a,e);if(h&&!(dt(h)&&(h.status===404||h.status===401||h.status===403)||ke(h)))return l(this._returnResult({error:h}))}return e==="global"&&await s(),l(this._returnResult({error:null}))})}onAuthStateChange(e){let r=Qi(),s={id:r,callback:e,unsubscribe:()=>{this._debug("#unsubscribe()","state change callback with id removed",r),this.stateChangeEmitters.delete(r)}};return this._debug("#onAuthStateChange()","registered callback with id",r),this.stateChangeEmitters.set(r,s),(async()=>(await this.initializePromise,this.lock==null?await this._emitInitialSession(r):await this._acquireLock(this.lockAcquireTimeout,async()=>{this._emitInitialSession(r)})))(),{data:{subscription:s}}}async _emitInitialSession(e){return await this._useSession(async r=>{try{let{data:{session:s},error:i}=r;if(i)throw i;await this.stateChangeEmitters.get(e)?.callback("INITIAL_SESSION",s),this._debug("INITIAL_SESSION","callback id",e,"session",s)}catch(s){if(await this.stateChangeEmitters.get(e)?.callback("INITIAL_SESSION",null),this._debug("INITIAL_SESSION","callback id",e,"error",s),gt(s))return;ke(s)||ue(s)||dt(s)&&(s.code==="refresh_token_not_found"||s.code==="refresh_token_already_used"||s.code==="session_expired")?console.warn(s):console.error(s)}})}async resetPasswordForEmail(e,r={}){let s=null,i=null,n=null;this.flowType==="pkce"&&([s,i,n]=await this._getCodeChallengeAndMethod(!0));try{return await f(this.fetch,"POST",`${this.url}/recover`,{body:{email:e,code_challenge:s,code_challenge_method:i,gotrue_meta_security:{captcha_token:r.captchaToken}},headers:this.headers,redirectTo:this._maybeAppendFlowIdToRedirect(r.redirectTo,n)})}catch(a){if(await x(this.storage,this.storageKey,n),p(a))return this._returnResult({data:null,error:a});throw a}}async getUserIdentities(){try{let{data:e,error:r}=await this.getUser();if(r)throw r;return this._returnResult({data:{identities:e.user.identities??[]},error:null})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async linkIdentity(e){return"token"in e?this.linkIdentityIdToken(e):this.linkIdentityOAuth(e)}async linkIdentityOAuth(e){let r=null;try{let{data:s,error:i}=await this._useSession(async n=>{let{data:a,error:o}=n;if(o)throw o;let{url:l,flowId:h}=await this._getUrlForProvider(`${this.url}/user/identities/authorize`,e.provider,{redirectTo:e.options?.redirectTo,scopes:e.options?.scopes,queryParams:e.options?.queryParams,skipBrowserRedirect:!0});return r=h,await f(this.fetch,"GET",l,{headers:this.headers,jwt:a.session?.access_token??void 0})});if(i)throw i;return E()&&!e.options?.skipBrowserRedirect&&window.location.assign(s?.url),this._returnResult({data:{provider:e.provider,url:s?.url,flowId:r},error:null})}catch(s){if(p(s))return this._returnResult({data:{provider:e.provider,url:null,flowId:r},error:s});throw s}}async linkIdentityIdToken(e){return await this._useSession(async r=>{try{let{error:s,data:{session:i}}=r;if(s)throw s;let{options:n,provider:a,token:o,access_token:l,nonce:h}=e,{data:c,error:d}=await f(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,jwt:i?.access_token??void 0,body:{provider:a,id_token:o,access_token:l,nonce:h,link_identity:!0,gotrue_meta_security:{captcha_token:n?.captchaToken}},xform:P});return d?this._returnResult({data:{user:null,session:null},error:d}):!c||!c.session||!c.user?this._returnResult({data:{user:null,session:null},error:new Y}):(c.session&&(await this._saveSession(c.session),await this._notifyAllSubscribers("USER_UPDATED",c.session)),this._returnResult({data:c,error:d}))}catch(s){if(await x(this.storage,this.storageKey,null),p(s))return this._returnResult({data:{user:null,session:null},error:s});throw s}})}async unlinkIdentity(e){try{return await this._useSession(async r=>{let{data:s,error:i}=r;if(i)throw i;return await f(this.fetch,"DELETE",`${this.url}/user/identities/${e.identity_id}`,{headers:this.headers,jwt:s.session?.access_token??void 0})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _refreshAccessToken(e){let r="#_refreshAccessToken()";this._debug(r,"begin");try{let s=Date.now();return await tn(async i=>(i>0&&await en(200*2**(i-1)),this._debug(r,"refreshing attempt",i),await f(this.fetch,"POST",`${this.url}/token?grant_type=refresh_token`,{body:{refresh_token:e},headers:this.headers,xform:P})),(i,n)=>{let a=200*2**i;return n&&ue(n)&&Date.now()+a-s<F})}catch(s){if(this._debug(r,"error",s),p(s))return this._returnResult({data:{session:null,user:null},error:s});throw s}finally{this._debug(r,"end")}}_isValidSession(e){return typeof e=="object"&&!!e&&"access_token"in e&&"refresh_token"in e&&"expires_at"in e}async _handleProviderSignIn(e,r){let{url:s,flowId:i}=await this._getUrlForProvider(`${this.url}/authorize`,e,{redirectTo:r.redirectTo,scopes:r.scopes,queryParams:r.queryParams});return this._debug("#_handleProviderSignIn()","provider",e,"options",r,"url",s),E()&&!r.skipBrowserRedirect&&window.location.assign(s),{data:{provider:e,url:s,flowId:i},error:null}}async _recoverAndRefresh(){let e="#_recoverAndRefresh()";this._debug(e,"begin");try{let r=await T(this.storage,this.storageKey);if(r&&this.userStorage){let i=await T(this.userStorage,this.storageKey+"-user");!this.storage.isServer&&Object.is(this.storage,this.userStorage)&&!i&&(i={user:r.user},await M(this.userStorage,this.storageKey+"-user",i)),r.user=i?.user??bt()}else if(r&&!r.user&&!r.user){let i=await T(this.storage,this.storageKey+"-user");i&&i?.user?(r.user=i.user,await A(this.storage,this.storageKey+"-user"),await M(this.storage,this.storageKey,r)):r.user=bt()}if(this._debug(e,"session from storage",r),!this._isValidSession(r)){this._debug(e,"session is not valid"),r!==null&&await this._removeSession();return}let s=(r.expires_at??1/0)*1e3-Date.now()<ct;if(this._debug(e,`session has${s?"":" not"} expired with margin of ${ct}s`),s){if(this.autoRefreshToken&&r.refresh_token){let{error:i}=await this._callRefreshToken(r.refresh_token);i&&(gt(i)?this._debug(e,"refresh discarded by commit guard",i):this._debug(e,"refresh failed",i))}}else if(r.user&&r.user.__isUserNotAvailableProxy===!0)try{let{data:i,error:n}=await this._getUser(r.access_token);!n&&i?.user?(r.user=i.user,await this._saveSession(r),await this._notifyAllSubscribers("SIGNED_IN",r)):this._debug(e,"could not get user data, skipping SIGNED_IN notification")}catch(i){console.error("Error getting user data:",i),this._debug(e,"error getting user data, skipping SIGNED_IN notification",i)}else await this._notifyAllSubscribers("SIGNED_IN",r)}catch(r){this._debug(e,"error",r),ue(r)?console.warn(r):console.error(r);return}finally{this._debug(e,"end")}}async _callRefreshToken(e){var r,s;if(!e)throw new S;if(this.refreshingDeferred)return this.refreshingDeferred.promise;if(this.lastRefreshFailure&&this.lastRefreshFailure.refreshToken===e&&Date.now()<this.lastRefreshFailure.expiresAt)return this._debug("#_callRefreshToken()","returning cached failure (cooldown active)"),this.lastRefreshFailure.result;let i="#_callRefreshToken()";this._debug(i,"begin");try{this.refreshingDeferred=new Sr,this.refreshingDeferred.promise.then(void 0,()=>{});let n=await T(this.storage,this.storageKey),{data:a,error:o}=await this._refreshAccessToken(e);if(o)throw o;if(!a.session)throw new S;let l=await T(this.storage,this.storageKey);if(n!==null&&(l===null||l.refresh_token!==n.refresh_token)){this._debug(i,"commit guard: storage changed since refresh started, discarding rotated tokens",{startedWith:"present",nowHolds:l?"replaced":"cleared"});let d={data:null,error:new ft};return this.refreshingDeferred.resolve(d),d}let h=this._sessionRemovalEpoch;if(await this._saveSession(a.session),this._sessionRemovalEpoch!==h){this._debug(i,"commit guard (post-save): _removeSession ran during _saveSession, undoing write"),await A(this.storage,this.storageKey),this.userStorage&&await A(this.userStorage,this.storageKey+"-user");let d={data:null,error:new ft};return this.refreshingDeferred.resolve(d),d}await this._notifyAllSubscribers("TOKEN_REFRESHED",a.session);let c={data:a.session,error:null};return this.lastRefreshFailure=null,this.refreshingDeferred.resolve(c),c}catch(n){if(this._debug(i,"error",n),p(n)){let a={data:null,error:n};if(!ue(n)){let o=await T(this.storage,this.storageKey);o?.expires_at&&o.expires_at*1e3>Date.now()?this._debug(i,"proactive refresh failed, access token still valid \u2014 preserving session"):await this._removeSession()}return this.lastRefreshFailure={refreshToken:e,result:a,expiresAt:Date.now()+6e4},(r=this.refreshingDeferred)==null||r.resolve(a),a}throw(s=this.refreshingDeferred)==null||s.reject(n),n}finally{this.refreshingDeferred=null,this._debug(i,"end")}}async _notifyAllSubscribers(e,r,s=!0){if(this._pendingInitNotifications!==null&&s){this._pendingInitNotifications.push({event:e,session:r,broadcast:s});return}let i=`#_notifyAllSubscribers(${e})`;this._debug(i,"begin",r,`broadcast = ${s}`);try{this.broadcastChannel&&s&&this.broadcastChannel.postMessage({event:e,session:r});let n=[],a=Array.from(this.stateChangeEmitters.values()).map(async o=>{try{await o.callback(e,r)}catch(l){n.push(l)}});if(await Promise.all(a),n.length>0){for(let o=0;o<n.length;o+=1)console.error(n[o]);throw n[0]}}finally{this._debug(i,"end")}}async _saveSession(e){this._debug("#_saveSession()",e),this.suppressGetSessionWarning=!0;let r=Object.assign({},e),s=r.user&&r.user.__isUserNotAvailableProxy===!0;if(this.userStorage){!s&&r.user&&await M(this.userStorage,this.storageKey+"-user",{user:r.user});let i=Object.assign({},r);delete i.user;let n=Tr(i);await M(this.storage,this.storageKey,n)}else{let i=Tr(r);await M(this.storage,this.storageKey,i)}}async _removeSession(){this._sessionRemovalEpoch+=1,this._debug("#_removeSession()"),this.lastRefreshFailure=null,this.suppressGetSessionWarning=!1,await A(this.storage,this.storageKey),await cn(this.storage,this.storageKey),await A(this.storage,this.storageKey+"-user"),this.userStorage&&await A(this.userStorage,this.storageKey+"-user"),await this._notifyAllSubscribers("SIGNED_OUT",null)}_removeVisibilityChangedCallback(){this._debug("#_removeVisibilityChangedCallback()");let e=this.visibilityChangedCallback;this.visibilityChangedCallback=null;try{e&&E()&&window!=null&&window.removeEventListener&&window.removeEventListener("visibilitychange",e)}catch(r){console.error("removing visibilitychange callback failed",r)}}async _startAutoRefresh(){await this._stopAutoRefresh(),this._debug("#_startAutoRefresh()");let e=setInterval(()=>this._autoRefreshTokenTick(),F);this.autoRefreshTicker=e,e&&typeof e=="object"&&typeof e.unref=="function"?e.unref():typeof Deno<"u"&&typeof Deno.unrefTimer=="function"&&Deno.unrefTimer(e);let r=setTimeout(async()=>{await this.initializePromise,await this._autoRefreshTokenTick()},0);this.autoRefreshTickTimeout=r,r&&typeof r=="object"&&typeof r.unref=="function"?r.unref():typeof Deno<"u"&&typeof Deno.unrefTimer=="function"&&Deno.unrefTimer(r)}async _stopAutoRefresh(){this._debug("#_stopAutoRefresh()");let e=this.autoRefreshTicker;this.autoRefreshTicker=null,e&&clearInterval(e);let r=this.autoRefreshTickTimeout;this.autoRefreshTickTimeout=null,r&&clearTimeout(r)}async startAutoRefresh(){this._removeVisibilityChangedCallback(),await this._startAutoRefresh()}async stopAutoRefresh(){this._removeVisibilityChangedCallback(),await this._stopAutoRefresh()}async dispose(){var e;this._removeVisibilityChangedCallback(),await this._stopAutoRefresh(),(e=this.broadcastChannel)==null||e.close(),this.broadcastChannel=null,this.stateChangeEmitters.clear()}async _autoRefreshTokenTick(){if(this._debug("#_autoRefreshTokenTick()","begin"),this.lock!=null){try{await this._acquireLock(0,async()=>{try{let e=Date.now();try{return await this._useSession(async r=>{let{data:{session:s}}=r;if(!s||!s.refresh_token||!s.expires_at){this._debug("#_autoRefreshTokenTick()","no session");return}let i=Math.floor((s.expires_at*1e3-e)/F);this._debug("#_autoRefreshTokenTick()",`access token expires in ${i} ticks, a tick lasts ${F}ms, refresh threshold is 3 ticks`),i<=3&&await this._callRefreshToken(s.refresh_token)})}catch(r){console.error("Auto refresh tick failed with error. This is likely a transient error.",r)}}finally{this._debug("#_autoRefreshTokenTick()","end")}})}catch(e){if(e instanceof Oe)this._debug("auto refresh token tick lock not available");else throw e}return}if(this.refreshingDeferred!==null){this._debug("#_autoRefreshTokenTick()","refresh already in flight, skipping");return}try{let e=Date.now();try{await this._useSession(async r=>{let{data:{session:s}}=r;if(!s||!s.refresh_token||!s.expires_at){this._debug("#_autoRefreshTokenTick()","no session");return}let i=Math.floor((s.expires_at*1e3-e)/F);this._debug("#_autoRefreshTokenTick()",`access token expires in ${i} ticks, a tick lasts ${F}ms, refresh threshold is 3 ticks`),i<=3&&await this._callRefreshToken(s.refresh_token)})}catch(r){console.error("Auto refresh tick failed with error. This is likely a transient error.",r)}}finally{this._debug("#_autoRefreshTokenTick()","end")}}async _handleVisibilityChange(){if(this._debug("#_handleVisibilityChange()"),!E()||!(window!=null&&window.addEventListener))return this.autoRefreshToken&&this.startAutoRefresh(),!1;try{this.visibilityChangedCallback=async()=>{try{await this._onVisibilityChanged(!1)}catch(e){this._debug("#visibilityChangedCallback","error",e)}},window?.addEventListener("visibilitychange",this.visibilityChangedCallback),await this._onVisibilityChanged(!0)}catch(e){console.error("_handleVisibilityChange",e)}}async _onVisibilityChanged(e){let r=`#_onVisibilityChanged(${e})`;if(this._debug(r,"visibilityState",document.visibilityState),document.visibilityState==="visible"){if(this.autoRefreshToken&&this._startAutoRefresh(),!e)if(await this.initializePromise,this.lock!=null)await this._acquireLock(this.lockAcquireTimeout,async()=>{if(document.visibilityState!=="visible"){this._debug(r,"acquired the lock to recover the session, but the browser visibilityState is no longer visible, aborting");return}await this._recoverAndRefresh()});else{if(document.visibilityState!=="visible"){this._debug(r,"visibilityState is no longer visible, skipping recovery");return}await this._recoverAndRefresh()}}else document.visibilityState==="hidden"&&this.autoRefreshToken&&this._stopAutoRefresh()}async _getUrlForProvider(e,r,s){let i=s?.redirectTo,n=null,a=null,o=null;this.flowType==="pkce"&&([n,a,o]=await this._getCodeChallengeAndMethod(),i=this._maybeAppendFlowIdToRedirect(i,o));let l=[`provider=${encodeURIComponent(r)}`];if(i&&l.push(`redirect_to=${encodeURIComponent(i)}`),s?.scopes&&l.push(`scopes=${encodeURIComponent(s.scopes)}`),n!=null&&a!=null){let h=new URLSearchParams({code_challenge:`${encodeURIComponent(n)}`,code_challenge_method:`${encodeURIComponent(a)}`});l.push(h.toString())}if(s?.queryParams){let h=new URLSearchParams(s.queryParams);l.push(h.toString())}return s?.skipBrowserRedirect&&l.push(`skip_http_redirect=${s.skipBrowserRedirect}`),{url:`${e}?${l.join("&")}`,flowId:o}}_maybeAppendFlowIdToRedirect(e,r){return!e||!r||!this.experimental.appendPkceFlowIdToRedirects?e??void 0:un(e,r)}async _getCodeChallengeAndMethod(e=!1){return dn(this.storage,this.storageKey,e,r=>this._debug("#_getCodeChallengeAndMethod()","evicted oldest pending PKCE verifier slot",r))}async _unenroll(e){try{return await this._useSession(async r=>{let{data:s,error:i}=r;return i?this._returnResult({data:null,error:i}):await f(this.fetch,"DELETE",`${this.url}/factors/${e.factorId}`,{headers:this.headers,jwt:s?.session?.access_token})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _enroll(e){try{return await this._useSession(async r=>{let{data:s,error:i}=r;if(i)return this._returnResult({data:null,error:i});let n=Object.assign({friendly_name:e.friendlyName,factor_type:e.factorType},e.factorType==="phone"?{phone:e.phone}:e.factorType==="totp"?{issuer:e.issuer}:{}),{data:a,error:o}=await f(this.fetch,"POST",`${this.url}/factors`,{body:n,headers:this.headers,jwt:s?.session?.access_token});return o?this._returnResult({data:null,error:o}):(e.factorType==="totp"&&a.type==="totp"&&a?.totp?.qr_code&&(a.totp.qr_code=`data:image/svg+xml;utf-8,${a.totp.qr_code}`),this._returnResult({data:a,error:null}))})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _verify(e){let r=async()=>{try{return await this._useSession(async s=>{let{data:i,error:n}=s;if(n)return this._returnResult({data:null,error:n});let a=Object.assign({challenge_id:e.challengeId},"webauthn"in e?{webauthn:Object.assign(Object.assign({},e.webauthn),{credential_response:e.webauthn.type==="create"?Nr(e.webauthn.credential_response):Lr(e.webauthn.credential_response)})}:{code:e.code}),{data:o,error:l}=await f(this.fetch,"POST",`${this.url}/factors/${e.factorId}/verify`,{body:a,headers:this.headers,jwt:i?.session?.access_token});return l?this._returnResult({data:null,error:l}):(await this._saveSession(Object.assign({expires_at:Math.round(Date.now()/1e3)+o.expires_in},o)),await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED",o),this._returnResult({data:o,error:l}))})}catch(s){if(p(s))return this._returnResult({data:null,error:s});throw s}};return this.lock==null?r():this._acquireLock(this.lockAcquireTimeout,r)}async _challenge(e){let r=async()=>{try{return await this._useSession(async s=>{let{data:i,error:n}=s;if(n)return this._returnResult({data:null,error:n});let a=await f(this.fetch,"POST",`${this.url}/factors/${e.factorId}/challenge`,{body:e,headers:this.headers,jwt:i?.session?.access_token});if(a.error)return a;let{data:o}=a;if(o.type!=="webauthn")return{data:o,error:null};switch(o.webauthn.type){case"create":return{data:Object.assign(Object.assign({},o),{webauthn:Object.assign(Object.assign({},o.webauthn),{credential_options:Object.assign(Object.assign({},o.webauthn.credential_options),{publicKey:$r(o.webauthn.credential_options.publicKey)})})}),error:null};case"request":return{data:Object.assign(Object.assign({},o),{webauthn:Object.assign(Object.assign({},o.webauthn),{credential_options:Object.assign(Object.assign({},o.webauthn.credential_options),{publicKey:xr(o.webauthn.credential_options.publicKey)})})}),error:null}}})}catch(s){if(p(s))return this._returnResult({data:null,error:s});throw s}};return this.lock==null?r():this._acquireLock(this.lockAcquireTimeout,r)}async _challengeAndVerify(e){let{data:r,error:s}=await this._challenge({factorId:e.factorId});return s?this._returnResult({data:null,error:s}):await this._verify({factorId:e.factorId,challengeId:r.id,code:e.code})}async _listFactors(){let{data:{user:e},error:r}=await this.getUser();if(r)return{data:null,error:r};let s={all:[],phone:[],totp:[],webauthn:[],recovery_code:[]};for(let i of e?.factors??[])s.all.push(i),i.status==="verified"&&i.factor_type in s&&Array.isArray(s[i.factor_type])&&s[i.factor_type].push(i);return{data:s,error:null}}async _getAuthenticatorAssuranceLevel(e){if(e)try{let{payload:l}=We(e),h=null;l.aal&&(h=l.aal);let c=h,{data:{user:d},error:u}=await this.getUser(e);if(u)return this._returnResult({data:null,error:u});(d?.factors?.filter(w=>w.status==="verified")??[]).length>0&&(c="aal2");let m=l.amr||[];return{data:{currentLevel:h,nextLevel:c,currentAuthenticationMethods:m},error:null}}catch(l){if(p(l))return this._returnResult({data:null,error:l});throw l}let{data:{session:r},error:s}=await this.getSession();if(s)return this._returnResult({data:null,error:s});if(!r)return{data:{currentLevel:null,nextLevel:null,currentAuthenticationMethods:[]},error:null};let{payload:i}=We(r.access_token),n=null;i.aal&&(n=i.aal);let a=n;(r.user.factors?.filter(l=>l.status==="verified")??[]).length>0&&(a="aal2");let o=i.amr||[];return{data:{currentLevel:n,nextLevel:a,currentAuthenticationMethods:o},error:null}}async _getRecoveryCodesStatus(){Ae(this.experimental);try{return await this._useSession(async e=>{let{data:r,error:s}=e;if(s)return this._returnResult({data:null,error:s});let{data:i,error:n}=await f(this.fetch,"GET",`${this.url}/factors/recovery-codes`,{headers:this.headers,jwt:r?.session?.access_token});return n?this._returnResult({data:null,error:n}):this._returnResult({data:i,error:null})})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async _generateRecoveryCodes(e){Ae(this.experimental);try{return await this._useSession(async r=>{let{data:s,error:i}=r;if(i)return this._returnResult({data:null,error:i});let{data:n,error:a}=await f(this.fetch,"POST",`${this.url}/factors/recovery-codes`,{body:e?.friendlyName?{friendly_name:e.friendlyName}:void 0,headers:this.headers,jwt:s?.session?.access_token});return a?this._returnResult({data:null,error:a}):this._returnResult({data:n,error:null})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _verifyRecoveryCode(e){Ae(this.experimental);let r=async()=>{try{return await this._useSession(async s=>{let{data:i,error:n}=s;if(n)return this._returnResult({data:null,error:n});let{data:a,error:o}=await f(this.fetch,"POST",`${this.url}/factors/recovery-codes/verify`,{body:{code:e.code},headers:this.headers,jwt:i?.session?.access_token});if(o)return this._returnResult({data:null,error:o});let l=Object.assign({expires_at:wr(a.expires_in)},a);return await this._saveSession(l),await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED",l),this._returnResult({data:a,error:null})})}catch(s){if(p(s))return this._returnResult({data:null,error:s});throw s}};return this.lock==null?r():this._acquireLock(this.lockAcquireTimeout,r)}async _regenerateRecoveryCodes(){Ae(this.experimental);try{return await this._useSession(async e=>{let{data:r,error:s}=e;if(s)return this._returnResult({data:null,error:s});let{data:i,error:n}=await f(this.fetch,"POST",`${this.url}/factors/recovery-codes/regenerate`,{headers:this.headers,jwt:r?.session?.access_token});return n?this._returnResult({data:null,error:n}):this._returnResult({data:i,error:null})})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async _unenrollRecoveryCodes(){Ae(this.experimental);try{return await this._useSession(async e=>{let{data:r,error:s}=e;if(s)return this._returnResult({data:null,error:s});let{data:i,error:n}=await f(this.fetch,"DELETE",`${this.url}/factors/recovery-codes`,{headers:this.headers,jwt:r?.session?.access_token});return n?this._returnResult({data:null,error:n}):this._returnResult({data:i,error:null})})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async _getAuthorizationDetails(e){try{return await this._useSession(async r=>{let{data:{session:s},error:i}=r;return i?this._returnResult({data:null,error:i}):s?await f(this.fetch,"GET",`${this.url}/oauth/authorizations/${e}`,{headers:this.headers,jwt:s.access_token,xform:n=>({data:n,error:null})}):this._returnResult({data:null,error:new S})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _approveAuthorization(e,r){try{return await this._useSession(async s=>{let{data:{session:i},error:n}=s;if(n)return this._returnResult({data:null,error:n});if(!i)return this._returnResult({data:null,error:new S});let a=await f(this.fetch,"POST",`${this.url}/oauth/authorizations/${e}/consent`,{headers:this.headers,jwt:i.access_token,body:{action:"approve"},xform:o=>({data:o,error:null})});return a.data&&a.data.redirect_url&&E()&&!r?.skipBrowserRedirect&&window.location.assign(a.data.redirect_url),a})}catch(s){if(p(s))return this._returnResult({data:null,error:s});throw s}}async _denyAuthorization(e,r){try{return await this._useSession(async s=>{let{data:{session:i},error:n}=s;if(n)return this._returnResult({data:null,error:n});if(!i)return this._returnResult({data:null,error:new S});let a=await f(this.fetch,"POST",`${this.url}/oauth/authorizations/${e}/consent`,{headers:this.headers,jwt:i.access_token,body:{action:"deny"},xform:o=>({data:o,error:null})});return a.data&&a.data.redirect_url&&E()&&!r?.skipBrowserRedirect&&window.location.assign(a.data.redirect_url),a})}catch(s){if(p(s))return this._returnResult({data:null,error:s});throw s}}async _listOAuthGrants(){try{return await this._useSession(async e=>{let{data:{session:r},error:s}=e;return s?this._returnResult({data:null,error:s}):r?await f(this.fetch,"GET",`${this.url}/user/oauth/grants`,{headers:this.headers,jwt:r.access_token,xform:i=>({data:i,error:null})}):this._returnResult({data:null,error:new S})})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async _revokeOAuthGrant(e){try{return await this._useSession(async r=>{let{data:{session:s},error:i}=r;return i?this._returnResult({data:null,error:i}):s?(await f(this.fetch,"DELETE",`${this.url}/user/oauth/grants`,{headers:this.headers,jwt:s.access_token,query:{client_id:e.clientId},noResolveJson:!0}),{data:{},error:null}):this._returnResult({data:null,error:new S})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async fetchJwk(e,r={keys:[]}){let s=r.keys.find(o=>o.kid===e);if(s)return s;let i=Date.now();if(s=this.jwks.keys.find(o=>o.kid===e),s&&this.jwks_cached_at+6e5>i)return s;let{data:n,error:a}=await f(this.fetch,"GET",`${this.url}/.well-known/jwks.json`,{headers:this.headers});if(a)throw a;return!n.keys||n.keys.length===0||(this.jwks=n,this.jwks_cached_at=i,s=n.keys.find(o=>o.kid===e),!s)?null:s}async getClaims(e,r={}){try{let s=e;if(!s){let{data:u,error:m}=await this.getSession();if(m||!u.session)return this._returnResult({data:null,error:m});s=u.session.access_token}let{header:i,payload:n,signature:a,raw:{header:o,payload:l}}=We(s);if(!r?.allowExpired)try{gn(n.exp)}catch(u){throw new Te(u instanceof Error?u.message:"JWT validation failed")}let h=!i.alg||i.alg.startsWith("HS")||!i.kid||!("crypto"in globalThis&&"subtle"in globalThis.crypto)?null:await this.fetchJwk(i.kid,r?.keys?{keys:r.keys}:r?.jwks);if(!h){let{error:u}=await this.getUser(s);if(u)throw u;return{data:{claims:n,header:i,signature:a},error:null}}let c=mn(i.alg),d=await crypto.subtle.importKey("jwk",h,c,!0,["verify"]);if(!await crypto.subtle.verify(c,d,a,Xi(`${o}.${l}`)))throw new Te("Invalid JWT signature");return{data:{claims:n,header:i,signature:a},error:null}}catch(s){if(p(s))return this._returnResult({data:null,error:s});throw s}}async signInWithPasskey(e){try{if(!Ve())return this._returnResult({data:null,error:new C("Browser does not support WebAuthn",null)});let{data:r,error:s}=await this._startPasskeyAuthentication({options:{captchaToken:e?.options?.captchaToken}});if(s||!r)return this._returnResult({data:null,error:s});let{data:i,error:n}=await Br({publicKey:xr(r.options),signal:e?.options?.signal??kt.createNewAbortSignal(),mediation:e?.options?.mediation});if(n||!i)return this._returnResult({data:null,error:n??new C("WebAuthn ceremony failed",null)});let a=Lr(i);return this._verifyPasskeyAuthentication({challengeId:r.challenge_id,credential:a})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async registerPasskey(e){try{if(!Ve())return this._returnResult({data:null,error:new C("Browser does not support WebAuthn",null)});let{data:r,error:s}=await this._startPasskeyRegistration();if(s||!r)return this._returnResult({data:null,error:s});let{data:i,error:n}=await Dr({publicKey:$r(r.options),signal:e?.options?.signal??kt.createNewAbortSignal()});if(n||!i)return this._returnResult({data:null,error:n??new C("WebAuthn ceremony failed",null)});let a=Nr(i);return this._verifyPasskeyRegistration({challengeId:r.challenge_id,credential:a})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _startPasskeyRegistration(){try{return await this._useSession(async e=>{let{data:{session:r},error:s}=e;if(s)return this._returnResult({data:null,error:s});if(!r)return this._returnResult({data:null,error:new S});let{data:i,error:n}=await f(this.fetch,"POST",`${this.url}/passkeys/registration/options`,{headers:this.headers,jwt:r.access_token,body:{}});return n?this._returnResult({data:null,error:n}):this._returnResult({data:i,error:null})})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async _verifyPasskeyRegistration(e){try{return await this._useSession(async r=>{let{data:{session:s},error:i}=r;if(i)return this._returnResult({data:null,error:i});if(!s)return this._returnResult({data:null,error:new S});let{data:n,error:a}=await f(this.fetch,"POST",`${this.url}/passkeys/registration/verify`,{headers:this.headers,jwt:s.access_token,body:{challenge_id:e.challengeId,credential:e.credential}});return a?this._returnResult({data:null,error:a}):this._returnResult({data:n,error:null})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _startPasskeyAuthentication(e){try{let{data:r,error:s}=await f(this.fetch,"POST",`${this.url}/passkeys/authentication/options`,{headers:this.headers,body:{gotrue_meta_security:{captcha_token:e?.options?.captchaToken}}});return s?this._returnResult({data:null,error:s}):this._returnResult({data:r,error:null})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _verifyPasskeyAuthentication(e){try{let{data:r,error:s}=await f(this.fetch,"POST",`${this.url}/passkeys/authentication/verify`,{headers:this.headers,body:{challenge_id:e.challengeId,credential:e.credential},xform:P});return s?this._returnResult({data:null,error:s}):(r.session&&(await this._saveSession(r.session),await this._notifyAllSubscribers("SIGNED_IN",r.session)),this._returnResult({data:r,error:null}))}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _listPasskeys(){try{return await this._useSession(async e=>{let{data:{session:r},error:s}=e;if(s)return this._returnResult({data:null,error:s});if(!r)return this._returnResult({data:null,error:new S});let{data:i,error:n}=await f(this.fetch,"GET",`${this.url}/passkeys`,{headers:this.headers,jwt:r.access_token,xform:a=>({data:a,error:null})});return n?this._returnResult({data:null,error:n}):this._returnResult({data:i,error:null})})}catch(e){if(p(e))return this._returnResult({data:null,error:e});throw e}}async _updatePasskey(e){try{return await this._useSession(async r=>{let{data:{session:s},error:i}=r;if(i)return this._returnResult({data:null,error:i});if(!s)return this._returnResult({data:null,error:new S});let{data:n,error:a}=await f(this.fetch,"PATCH",`${this.url}/passkeys/${e.passkeyId}`,{headers:this.headers,jwt:s.access_token,body:{friendly_name:e.friendlyName}});return a?this._returnResult({data:null,error:a}):this._returnResult({data:n,error:null})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}async _deletePasskey(e){try{return await this._useSession(async r=>{let{data:{session:s},error:i}=r;if(i)return this._returnResult({data:null,error:i});if(!s)return this._returnResult({data:null,error:new S});let{error:n}=await f(this.fetch,"DELETE",`${this.url}/passkeys/${e.passkeyId}`,{headers:this.headers,jwt:s.access_token,noResolveJson:!0});return n?this._returnResult({data:null,error:n}):this._returnResult({data:null,error:null})})}catch(r){if(p(r))return this._returnResult({data:null,error:r});throw r}}};Fr.nextInstanceID={};var Mr=Fr,Bn=wt,Hr=Mr,qn=class extends Hr{constructor(t){super(t)}},Wr=class{constructor(t,e,r){this.supabaseUrl=t,this.supabaseKey=e;let s=Mi(t);if(!e)throw Error("supabaseKey is required.");$i(e),Li(r),this.realtimeUrl=new URL("realtime/v1",s),this.realtimeUrl.protocol=this.realtimeUrl.protocol.replace("http","ws"),this.authUrl=new URL("auth/v1",s),this.storageUrl=new URL("storage/v1",s),this.functionsUrl=new URL("functions/v1",s);let i=`sb-${s.hostname.split(".")[0]}-auth-token`,n={db:vi,realtime:Ei,auth:{...Si,storageKey:i},global:ki,tracePropagation:Ti},a=Fi(r??{},n);this.settings=a,this.storageKey=a.auth.storageKey??"",this.headers=a.global.headers??{},a.accessToken?(this.accessToken=a.accessToken,this.auth=new Proxy({},{get:(o,l)=>{throw Error(`@supabase/supabase-js: Supabase Client is configured with the accessToken option, accessing supabase.auth.${String(l)} is not possible`)}})):this.auth=this._initSupabaseAuthClient(a.auth??{},this.headers,a.global.fetch),this.fetch=lt(e,t,this._getSessionToken.bind(this),a.global.fetch,a.tracePropagation),this.functionsFetch=lt(e,t,this._getSessionToken.bind(this),a.global.fetch,a.tracePropagation,{omitApiKeyAsBearer:!0}),this.realtime=this._initRealtimeClient({headers:this.headers,accessToken:this._getAccessToken.bind(this),fetch:this.fetch,...a.realtime}),this.accessToken&&Promise.resolve(this.accessToken()).then(o=>this.realtime.setAuth(o)).catch(o=>console.warn("Failed to set initial Realtime auth token:",o)),this.rest=new os(new URL("rest/v1",s).href,{headers:this.headers,schema:a.db.schema,fetch:sr(a.global.fetch),wrapFetch:o=>lt(e,t,this._getSessionToken.bind(this),o,a.tracePropagation),timeout:a.db.timeout,urlLengthLimit:a.db.urlLengthLimit,retry:a.db.retry}),this.storage=new mi(this.storageUrl.href,this.headers,this.fetch,r?.storage),a.accessToken||this._listenForAuthEvents()}get functions(){return new Yr(this.functionsUrl.href,{headers:this.headers,customFetch:this.functionsFetch})}from(t,e){return this.rest.from(t,e)}schema(t){return this.rest.schema(t)}getOpenApiSpec(){return this.rest.getOpenApiSpec()}rpc(t,e={},r={head:!1,get:!1,count:void 0}){return this.rest.rpc(t,e,r)}channel(t,e={config:{}}){return this.realtime.channel(t,e)}getChannels(){return this.realtime.getChannels()}removeChannel(t){return this.realtime.removeChannel(t)}removeAllChannels(){return this.realtime.removeAllChannels()}async _getSessionToken(){if(this.accessToken)return await this.accessToken();let{data:t}=await this.auth.getSession();return t.session?.access_token??null}async _getAccessToken(){return await this._getSessionToken()??this.supabaseKey}_initSupabaseAuthClient({autoRefreshToken:t,persistSession:e,detectSessionInUrl:r,storage:s,userStorage:i,storageKey:n,flowType:a,lock:o,debug:l,throwOnError:h,experimental:c,lockAcquireTimeout:d,skipAutoInitialize:u},m,w){let g={Authorization:`Bearer ${this.supabaseKey}`,apikey:`${this.supabaseKey}`};return new qn({url:this.authUrl.href,headers:{...g,...m},storageKey:n,autoRefreshToken:t,persistSession:e,detectSessionInUrl:r,storage:s,userStorage:i,flowType:a,lock:o,debug:l,throwOnError:h,experimental:c,fetch:w,lockAcquireTimeout:d,skipAutoInitialize:u,hasCustomAuthorizationHeader:Object.keys(this.headers).some(_=>_.toLowerCase()==="authorization")})}_initRealtimeClient(t){return new Vt(this.realtimeUrl.href,{...t,params:{apikey:this.supabaseKey,...t?.params}})}_listenForAuthEvents(){return this.auth.onAuthStateChange((t,e)=>{this._handleTokenChanged(t,"CLIENT",e?.access_token)})}_handleTokenChanged(t,e,r){(t==="TOKEN_REFRESHED"||t==="SIGNED_IN"||t==="INITIAL_SESSION")&&this.changedAccessToken!==r?(this.changedAccessToken=r,this.realtime.setAuth(r)):t==="SIGNED_OUT"&&(this.realtime.setAuth(),e=="STORAGE"&&this.auth.signOut(),this.changedAccessToken=void 0)}};let Fn=(t,e,r)=>new Wr(t,e,r);function Mn(){if(typeof window<"u"||globalThis.Deno!==void 0)return!1;let t=globalThis.process;if(!t)return!1;let e=t.version;if(e==null)return!1;let r=e.match(/^v(\d+)\./);return r?parseInt(r[1],10)<=20:!1}return Mn()&&console.warn("\u26A0\uFE0F  Node.js 20 and below are deprecated and will no longer be supported in future versions of @supabase/supabase-js. Please upgrade to Node.js 22 or later. For more information, visit: https://github.com/orgs/supabase/discussions/45715"),y.AuthAdminApi=Bn,y.AuthApiError=dr,y.AuthClient=Hr,y.AuthError=ce,y.AuthImplicitGrantRedirectError=Se,y.AuthInvalidCredentialsError=ve,y.AuthInvalidJwtError=Te,y.AuthInvalidTokenResponseError=Y,y.AuthPKCECodeVerifierMissingError=fr,y.AuthPKCEGrantCodeExchangeError=pt,y.AuthRefreshDiscardedError=ft,y.AuthRetryableFetchError=Ee,y.AuthSessionMissingError=S,y.AuthUnknownError=C,y.AuthWeakPasswordError=mt,y.CustomAuthError=$,Object.defineProperty(y,"FunctionRegion",{enumerable:!0,get:function(){return Ze}}),y.FunctionsError=$e,y.FunctionsFetchError=Tt,y.FunctionsHttpError=Qe,y.FunctionsRelayError=Xe,y.GoTrueAdminApi=wt,y.GoTrueClient=Mr,y.NavigatorLockAcquireTimeoutError=_t,y.PostgrestError=J,y.REALTIME_CHANNEL_STATES=Us,Object.defineProperty(y,"REALTIME_LISTEN_TYPES",{enumerable:!0,get:function(){return V}}),Object.defineProperty(y,"REALTIME_POSTGRES_CHANGES_LISTEN_EVENT",{enumerable:!0,get:function(){return Kt}}),Object.defineProperty(y,"REALTIME_PRESENCE_LISTEN_EVENTS",{enumerable:!0,get:function(){return Mt}}),Object.defineProperty(y,"REALTIME_SUBSCRIBE_STATES",{enumerable:!0,get:function(){return q}}),y.RealtimeChannel=Jt,y.RealtimeClient=Vt,y.RealtimePostgresFilterBuilder=it,y.RealtimePresence=Ht,y.SIGN_OUT_SCOPES=Je,y.StorageApiError=Be,y.SupabaseClient=Wr,y.WebSocketFactory=$t,y.createClient=Fn,y.isAuthApiError=dt,y.isAuthError=p,y.isAuthImplicitGrantRedirectError=pr,y.isAuthPKCECodeVerifierMissingError=Ki,y.isAuthRefreshDiscardedError=gt,y.isAuthRetryableFetchError=ue,y.isAuthSessionMissingError=ke,y.isAuthWeakPasswordError=Ji,y.lockInternals=N,y.navigatorLock=Tn,y.postgresChangesFilter=Ls,y.processLock=Rn,y}({});

;
// ==== js/core.js ====
/* Stockwatch: settings, shared state, small helpers, install prompt */
var SUPABASE_URL = "https://watmifdjgtbavzynbcaa.supabase.co",
  KEY = "sb_publishable_n7T2VcfsMlcVbyDML67_kg_29Ujwfli";
// Monthly price per location. While it's 0 (free early access) the Money saved card shows no
// "times what Stockwatch costs" line; set it when billing starts.
var PLAN_PRICE = 0;
if (!window.supabase || !window.supabase.createClient) {
  document.getElementById("boot").style.display = "none";
  document.getElementById("auth").style.display = "block";
  document.getElementById("amsg").textContent =
    "Could not load Supabase. Open this file in a regular browser tab (not inside Claude) with an internet connection, then refresh.";
  document.getElementById("si").disabled = document.getElementById("su").disabled = true;
  throw new Error("Supabase library did not load");
}
var sb = window.supabase.createClient(SUPABASE_URL, KEY),
  user = null,
  biz = null,
  P = [],
  B = [],
  M = [];
var view = "today",
  q = "",
  cat = "All",
  low = false,
  per = "30",
  SU = [],
  busy = false,
  FN = "clever-handler",
  stockSupplier = "All",
  openP = {},
  MENU = [],
  MING = [],
  DEC = [],
  FIND = [],
  phsel = "",
  SOFTFAIL = [],
  ALERTS = null, // morning email settings row; false if the alert_settings table is missing
  todayAll = {}, // which Today lists are expanded ("use", "soon")
  itab = "summary", // Decisions page tab
  BIZS = [], // every location (business) this person can open; biz is the one open now
  ROLE = "owner", // this person's role at the open location: "owner", "manager" or "staff"
  TEAM = []; // team members of the open location (owners only)
var NAV = [
    ["today", "Today"],
    ["stock", "Stock"],
    ["receive", "Receive"],
    ["sales", "Sales"],
    ["suppliers", "Suppliers"],
    ["insights", "Decisions"],
    ["more", "More"],
  ],
  IC = {
    today: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
    stock: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    receive: "M3 7h11v9H3zM14 10h4l3 3v3h-7",
    suppliers:
      "M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 11a4 4 0 100-8 4 4 0 000 8M21 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    sales: "M12 2v20M17 6H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
    waste: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
    insights: "M4 20V10M10 20V4M16 20v-8M22 20H2",
    more: "M5 12h.01M12 12h.01M19 12h.01",
  };
var CATS = ["Produce", "Dairy", "Bakery", "Meat", "Beverages", "Dry goods", "Other"],
  REASONS = ["Expired", "Spoiled", "Prep error", "Dropped", "Other"];
var $ = function (i) {
  return document.getElementById(i);
};
var IP = null;
window.addEventListener("beforeinstallprompt", function (e) {
  e.preventDefault();
  IP = e;
});
window.addEventListener("appinstalled", function () {
  IP = null;
  toast("Stockwatch installed");
});
function installed() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}
function isIOS() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}
function installCard() {
  if (installed())
    return '<div class="card" style="margin-top:12px"><b>Installed</b><p class="mut" style="margin:2px 0 0">You are using the Stockwatch app.</p></div>';
  return '<div class="card" style="margin-top:12px"><b>Get the app</b><p class="mut" style="margin:2px 0 8px">Add Stockwatch to your home screen so it opens full screen with its own icon.</p><button class="pri" data-a="install">Install app</button><div id="instout" class="mut" style="margin-top:8px"></div></div>';
}
async function doInstall() {
  var o = $("instout");
  if (IP) {
    IP.prompt();
    var c = await IP.userChoice;
    IP = null;
    if (c.outcome !== "accepted")
      o.textContent = "No problem. You can install it any time from here.";
    return;
  }
  if (isIOS())
    o.innerHTML =
      "<b>On iPhone or iPad:</b> open this site in <b>Safari</b>, tap the <b>Share</b> button (the square with an arrow), then tap <b>Add to Home Screen</b>.";
  else
    o.innerHTML =
      "Open your browser menu (⋮ or ⋯) and choose <b>Install app</b> or <b>Add to Home screen</b>. On a computer, look for the install icon at the right end of the address bar.";
}
function instHidden() {
  try {
    return !!localStorage.getItem("sw_inst_hide");
  } catch (e) {
    return true;
  }
}
function installBanner() {
  if (installed() || instHidden()) return "";
  return '<div class="card" style="margin-bottom:14px;border-left:4px solid var(--sage)"><div class="row sp"><span><b>Get Stockwatch as an app</b><br><span class="mut">Add it to your home screen so it opens full screen with its own icon.</span></span><span class="row"><button class="pri" data-a="install">Install</button><button data-a="insthide">Not now</button></span></div><div id="instout" class="mut" style="margin-top:8px"></div></div>';
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
var MONEY_FMT = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
function money(n) {
  n = +n || 0;
  return (n < 0 ? "-$" : "$") + MONEY_FMT.format(Math.abs(n));
}
// Money that only people allowed to see costs get: "" for staff. pre/post wrap the amount (" · ", " ("…).
function cmoney(n, pre, post) {
  return can("costs") ? (pre || "") + money(n) + (post || "") : "";
}
function num(n) {
  return +(+n).toFixed(2);
}
function toast(t, undo) {
  var e = $("toast");
  if (typeof isNetErr === "function" && isNetErr(t)) {
    t = friendlyError(t); // "Failed to fetch" → what to do about it
    if (typeof netBar === "function") {
      setOffline(true);
      netBar();
    }
  } else if (
    /could not|couldn't|went wrong|failed|error/i.test(t) &&
    typeof reportError === "function"
  )
    reportError("shown", t); // an error someone actually saw on screen
  e.innerHTML =
    esc(t) +
    (undo ? " <button id='undo' style='margin-left:12px;padding:4px 12px'>Undo</button>" : "");
  e.style.display = "flex";
  clearTimeout(toast.t);
  if (undo)
    $("undo").onclick = async function () {
      e.style.display = "none";
      try {
        await undo();
        await load();
        toast("Undone");
      } catch (x) {
        toast("Could not undo");
      }
    };
  toast.t = setTimeout(
    function () {
      e.style.display = "none";
    },
    undo ? 7000 : 3200,
  );
}
function dl(s) {
  if (!s) return 999;
  var p = s.split("-");
  return Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - new Date().setHours(0, 0, 0, 0)) / 864e5);
}
function bs(p) {
  return B.filter(function (b) {
    return b.product_id === p.id;
  }).sort(function (a, b) {
    return (a.exp || "9") < (b.exp || "9") ? -1 : 1;
  });
}
function tot(p) {
  return bs(p).reduce(function (a, b) {
    return a + +b.qty;
  }, 0);
}
function prod(id) {
  return P.find(function (p) {
    return p.id === id;
  });
}
function ago(t) {
  var d = Math.floor((Date.now() - new Date(t)) / 864e5);
  return d < 1 ? "today" : d + "d ago";
}
function weekly(p) {
  var now = Date.now(),
    c = now - 28 * 864e5,
    all = M.filter(function (m) {
      return m.product_id === p.id;
    }),
    first = all.length
      ? Math.min.apply(
          null,
          all.map(function (m) {
            return new Date(m.created_at).getTime();
          }),
        )
      : now,
    days = Math.max(7, Math.min(28, (now - first) / 864e5));
  return (
    M.filter(function (m) {
      return (
        m.product_id === p.id &&
        (m.type === "used" || m.type === "wasted" || m.type === "sold") &&
        new Date(m.created_at) > c
      );
    }).reduce(function (a, m) {
      return a + +m.qty;
    }, 0) /
    (days / 7)
  );
}
function daysOut(p) {
  var w = weekly(p);
  return w > 0 ? Math.round(tot(p) / (w / 7)) : null;
}
function tagFor(b) {
  var n = dl(b.exp);
  if (!b.exp) return '<span class="tag">No date</span>';
  return (
    '<span class="tag ' +
    (n < 0 ? "r" : n <= 3 ? "r" : n <= 7 ? "g" : "") +
    '">' +
    (n < 0 ? "Expired " + -n + "d ago" : n === 0 ? "Expires today" : n + "d left") +
    "</span>"
  );
}

;
// ==== js/offline.js ====
/* Stockwatch: working without signal (walk-in coolers, basements, patchy wifi).
   - Selling, using, wasting and receiving stock still work offline: each change is saved on this
     phone (the "outbox"), shown in the app straight away, and sent in order once there's signal.
   - The last loaded data is kept on the phone, so Stockwatch can open with no connection at all
     (the service worker, sw.js, keeps the app's own files).
   - Anything that can't wait (new products, counts, orders, settings) says plainly that it needs
     a connection, instead of a confusing "Failed to fetch". */
var OUTBOX_KEY = "sw_outbox_v1",
  SNAP_KEY = "sw_snapshot_v1",
  OUTBOX_FAILED_KEY = "sw_outbox_failed_v1",
  OFFLINE = false, // the last request couldn't reach the server
  OFFLINE_START = false; // opened from the saved copy, so a full load is due when signal returns
var NETERR =
  /failed to fetch|networkerror|network request failed|load failed|fetch failed|internet connection appears|err_internet|err_network/i;
var AUTHERR = /jwt|401|not authenticated|invalid claim|refresh token|session/i;

function isNetErr(e) {
  return NETERR.test(String((e && (e.message || e.details)) || e || ""));
}
// A failed request counts as "offline" for a minute; after that the next action tries the network
// again, so one blip never leaves the app stuck offline.
var OFFLINE_AT = 0;
function setOffline(v) {
  OFFLINE = !!v;
  if (v) OFFLINE_AT = Date.now();
}
function offlineNow() {
  if (typeof DEMO !== "undefined" && DEMO) return false;
  return (
    navigator.onLine === false || OFFLINE_START || (OFFLINE && Date.now() - OFFLINE_AT < 60000)
  );
}
// Turn a raw network failure into words a person can act on.
function friendlyError(t) {
  return isNetErr(t)
    ? "No connection. This needs signal; try again when you're back online."
    : String(t && t.message ? t.message : t);
}

/* ---------- the outbox ---------- */
function outbox() {
  try {
    return JSON.parse(localStorage.getItem(OUTBOX_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function saveOutbox(q) {
  try {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(q));
    return true;
  } catch (e) {
    return false;
  }
}
function outboxFor(id) {
  var b = id || (biz && biz.id);
  return outbox().filter(function (x) {
    return x.biz === b && (!user || x.user === user.id);
  });
}
function outboxFailed() {
  try {
    return JSON.parse(localStorage.getItem(OUTBOX_FAILED_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function localId() {
  return "local-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
// Save one change for later. item: { fn, args } for a database function, or { table, row } for an insert.
function queueSave(item, label) {
  var q = outbox();
  item.id = item.id || localId();
  item.biz = biz.id;
  item.user = user && user.id;
  item.label = label;
  item.at = item.at || new Date().toISOString();
  q.push(item);
  if (!saveOutbox(q))
    throw new Error("This phone's storage is full, so the change couldn't be saved.");
  setOffline(true);
  saveSnapshot();
  netBar();
  retrySoon();
  return item.id;
}
function unqueue(id) {
  saveOutbox(
    outbox().filter(function (x) {
      return x.id !== id;
    }),
  );
  netBar();
}

// Selling, using or throwing away stock with no signal: take it out here, send it later.
function takeOffline(p, qty, type, reason, args) {
  args.p_created = args.p_created || new Date().toISOString(); // history keeps the real time
  var left = qty,
    val = 0;
  for (var b of bs(p)) {
    if (left <= 0) break;
    var t = Math.min(left, +b.qty);
    val += t * (+b.cost || 0);
    left = num(left - t);
    b.qty = num(+b.qty - t);
  }
  B = B.filter(function (b) {
    return +b.qty > 0;
  });
  var id = queueSave(
    { fn: "take_stock", args: args },
    typeLabel(type) + " " + num(qty) + " " + p.unit + " " + p.name,
  );
  M.unshift({
    id: id,
    business_id: biz.id,
    product_id: p.id,
    product_name: p.name,
    type: type,
    qty: qty - left,
    value: can("costs") ? val : null,
    revenue: args.p_price ? args.p_price * (qty - left) : null,
    reason: reason || null,
    created_at: args.p_created,
    pending: true,
  });
  take.last = null;
  take.queued = id;
  take.val = val;
  if (left > 0) toast("Only " + num(qty - left) + " " + p.unit + " were in stock.");
}
function typeLabel(t) {
  return { sold: "Sold", used: "Used", wasted: "Threw away", received: "Received" }[t] || t;
}
// Receiving a delivery of a product Stockwatch already knows, with no signal.
function recvOffline(p, o) {
  var args = {
    p_product: p.id,
    p_qty: o.qty,
    p_cost: o.cost || 0,
    p_exp: o.exp || null,
    p_supplier: o.supplier || null,
  };
  var id = queueSave(
    { fn: "receive_stock", args: args },
    "Received " + num(o.qty) + " " + p.unit + " " + p.name,
  );
  var at = new Date().toISOString();
  B.push({
    id: id,
    business_id: biz.id,
    product_id: p.id,
    qty: o.qty,
    cost: can("costs") ? o.cost || 0 : null,
    exp: o.exp || null,
    supplier: o.supplier || null,
    created_at: at,
    pending: true,
  });
  M.unshift({
    id: id + "-m",
    business_id: biz.id,
    product_id: p.id,
    product_name: p.name,
    type: "received",
    qty: o.qty,
    value: can("costs") ? o.qty * (o.cost || 0) : null,
    reason: o.supplier || null,
    created_at: at,
    pending: true,
  });
}
// A history row (e.g. a menu item sold) with no signal.
function mvOffline(row) {
  row = Object.assign({ created_at: new Date().toISOString() }, row);
  var id = queueSave(
    { table: "movements", row: Object.assign({}, row) },
    typeLabel(row.type) + " " + num(row.qty) + " " + row.product_name,
  );
  M.unshift(Object.assign({ id: id, pending: true }, row));
  return { data: { id: id }, error: null, queued: true };
}

/* ---------- sending ---------- */
var flushing = false;
// Sends everything waiting, oldest first. Stops at the first network problem and keeps the rest.
// Changes the database refuses are set aside and shown, never silently dropped.
async function flushOutbox(noLoad) {
  if (flushing || !user || navigator.onLine === false || (typeof DEMO !== "undefined" && DEMO))
    return 0;
  var mine = outbox().filter(function (x) {
    return x.user === user.id;
  });
  if (!mine.length) return 0;
  flushing = true;
  var sent = 0,
    failed = [];
  try {
    for (var it of mine) {
      var r;
      try {
        r = it.fn
          ? await sb.rpc(it.fn, it.args)
          : await sb.from(it.table).insert(it.row).select("id").single();
      } catch (e) {
        r = { error: e };
      }
      if (r.error && (isNetErr(r.error) || AUTHERR.test(r.error.message || ""))) {
        setOffline(isNetErr(r.error));
        break; // try again later; the sign-in refreshes itself once there's signal
      }
      setOffline(false);
      saveOutbox(
        outbox().filter(function (x) {
          return x.id !== it.id;
        }),
      );
      if (r.error) {
        failed.push({ label: it.label, error: r.error.message, at: it.at });
        reportError("outbox", it.label + ": " + r.error.message);
      } else sent++;
    }
  } finally {
    flushing = false;
  }
  if (failed.length)
    try {
      localStorage.setItem(
        OUTBOX_FAILED_KEY,
        JSON.stringify(outboxFailed().concat(failed).slice(-20)),
      );
    } catch (e) {}
  if (sent) toast(sent === 1 ? "1 saved change sent." : sent + " saved changes sent.");
  if ((sent || failed.length) && !noLoad && biz) await load();
  netBar();
  return sent;
}

/* ---------- the copy kept on this phone ---------- */
function saveSnapshot() {
  if (!user || !biz || (typeof DEMO !== "undefined" && DEMO)) return;
  var snap = {
    who: { id: user.id, email: user.email },
    bizs: BIZS,
    biz: biz.id,
    role: ROLE,
    at: new Date().toISOString(),
    P: P,
    B: B,
    M: M.slice(0, 1500),
    SU: SU,
    MENU: MENU,
    MING: MING,
  };
  try {
    localStorage.setItem(SNAP_KEY, JSON.stringify(snap));
  } catch (e) {
    try {
      snap.M = M.slice(0, 200); // phone storage is tight: keep the recent history only
      localStorage.setItem(SNAP_KEY, JSON.stringify(snap));
    } catch (e2) {}
  }
}
function readSnapshot() {
  try {
    return JSON.parse(localStorage.getItem(SNAP_KEY) || "null");
  } catch (e) {
    return null;
  }
}
function clearSnapshot() {
  try {
    localStorage.removeItem(SNAP_KEY);
  } catch (e) {}
}
// Use the saved copy, if it belongs to this person. Returns true if the app is now showing it.
function useSnapshot(uid) {
  var s = readSnapshot();
  if (!s || (uid && s.who.id !== uid)) return false;
  user = user || s.who;
  BIZS = s.bizs || [];
  biz =
    BIZS.find(function (b) {
      return b.id === s.biz;
    }) || null;
  if (!biz) return false;
  ROLE = s.role || biz.role || "owner";
  P = s.P || [];
  B = s.B || [];
  M = s.M || [];
  SU = s.SU || [];
  MENU = s.MENU || [];
  MING = s.MING || [];
  DEC = [];
  ALERTS = null;
  TEAM = false;
  POS = false;
  SNAP_AT = s.at;
  setOffline(true);
  return true;
}
var SNAP_AT = null; // when the copy on screen was saved, while offline
function openOffline(uid) {
  if (!useSnapshot(uid)) return false;
  OFFLINE_START = true;
  showApp();
  render();
  retrySoon();
  return true;
}

/* ---------- the bar at the top ---------- */
function netBar() {
  var v = $("view");
  if (!v || !v.parentNode) return;
  var el = $("netbar");
  if (!el) {
    el = document.createElement("div");
    el.id = "netbar";
    v.parentNode.insertBefore(el, v);
  }
  if (typeof DEMO !== "undefined" && DEMO) return (el.innerHTML = "");
  var n = biz ? outboxFor().length : 0,
    bad = outboxFailed(),
    h = "";
  if (offlineNow())
    h +=
      '<div class="card netbar" style="border-left:4px solid var(--amber,#c98a1b)"><b>No connection.</b> <span class="mut">Selling, using, waste and receiving still work and are saved on this phone' +
      (n ? ": " + n + " waiting to send" : "") +
      (SNAP_AT
        ? ". Showing stock as of " +
          new Date(SNAP_AT).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })
        : "") +
      ".</span></div>";
  else if (n)
    h +=
      '<div class="card netbar"><b>' +
      n +
      (n === 1 ? " change" : " changes") +
      ' waiting to send.</b> <button data-net="send" style="margin-left:8px;padding:4px 12px">Send now</button></div>';
  if (bad.length)
    h +=
      '<div class="card netbar" style="border-left:4px solid var(--red)"><b>' +
      (bad.length === 1 ? "1 change" : bad.length + " changes") +
      " saved offline couldn't be recorded:</b><ul style='margin:6px 0'>" +
      bad
        .map(function (f) {
          return "<li>" + esc(f.label) + ' <span class="mut">(' + esc(f.error) + ")</span></li>";
        })
        .join("") +
      '</ul><span class="mut">Check these products and enter them again if needed.</span> <button data-net="clear" style="margin-left:8px;padding:4px 12px">Got it</button></div>';
  el.innerHTML = h;
}
document.addEventListener("click", async function (e) {
  var t = e.target.closest && e.target.closest("[data-net]");
  if (!t) return;
  if (t.dataset.net === "send") {
    t.disabled = true;
    setOffline(false);
    var sent = await flushOutbox();
    if (!sent && outboxFor().length)
      toast("Still no connection. They'll send on their own once there's signal.");
  } else if (t.dataset.net === "clear") {
    try {
      localStorage.removeItem(OUTBOX_FAILED_KEY);
    } catch (x) {}
    netBar();
  }
});

/* ---------- coming back online ---------- */
async function backOnline() {
  setOffline(false);
  netBar();
  if (!user || (typeof DEMO !== "undefined" && DEMO)) return;
  if (OFFLINE_START) {
    // Opened from the saved copy: sign-in may need refreshing, then load everything properly.
    var s = await sb.auth.getSession().catch(function () {
      return null;
    });
    if (!s || !s.data || !s.data.session) return; // still can't reach the server
    OFFLINE_START = false;
    SNAP_AT = null;
    await enter(s.data.session.user);
    return;
  }
  await flushOutbox();
  sendErrors();
}
window.addEventListener("online", backOnline);
window.addEventListener("offline", function () {
  setOffline(true);
  netBar();
});
// Retry every 30 seconds while anything is waiting (navigator.onLine can be wrong on weak signal).
// The timer only runs while there's something to send.
var retryT = null;
function retrySoon() {
  if (retryT) return;
  retryT = setInterval(function () {
    if (!user || !(outbox().length || OFFLINE_START)) {
      clearInterval(retryT);
      retryT = null;
      return;
    }
    if (navigator.onLine !== false) backOnline();
  }, 30000);
}

;
// ==== js/data.js ====
/* Stockwatch: loading and saving data, AI import, CSV parsing */
/* ---------- data ---------- */
async function allMoves(bizId) {
  var out = [],
    from = 0;
  for (var i = 0; i < 20; i++) {
    var r = await sb
      .from("movements")
      .select("*")
      .eq("business_id", bizId || biz.id)
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + 999);
    if (r.error) return r;
    out = out.concat(r.data);
    if (r.data.length < 1000) break;
    from += 1000;
  }
  return { data: out };
}
// Products, batches, history and menu for a location. After money-lockdown.sql, these come from the
// sw_load function, which leaves out the money each role may not see (staff get no costs, prices or
// revenue). Before that SQL is run, the tables are read directly as before.
// Resolves to { products, batches, movements, menu_items } or { error }.
async function stockData(bizId, since) {
  var r = await sb.rpc("sw_load", { b: bizId, since: since || null });
  if (!r.error && r.data && Array.isArray(r.data.products)) return r.data;
  if (r.error && !RPCMISSING.test(r.error.message || "")) return { error: r.error };
  var f = function (t) {
      return sb.from(t).select("*").eq("business_id", bizId);
    },
    moves = since
      ? sb.from("movements").select("*").eq("business_id", bizId).gte("created_at", since)
      : allMoves(bizId),
    x = await Promise.all([f("products"), f("batches"), moves, f("menu_items")]),
    e = x.slice(0, 3).find(function (y) {
      return y.error;
    });
  if (e) return { error: e.error };
  return {
    products: x[0].data,
    batches: x[1].data,
    movements: x[2].data,
    menu_items: x[3].error ? null : x[3].data,
  };
}
async function load() {
  var f = function (t) {
    return sb.from(t).select("*").eq("business_id", biz.id);
  };
  SOFTFAIL = [];
  var soft = function (q, n) {
    return q.then(function (x) {
      if (x.error) {
        SOFTFAIL.push(n);
        return { data: [] };
      }
      return x;
    });
  };
  // Changes saved while offline go first, so what loads already includes them (js/offline.js).
  if (outboxFor().length && navigator.onLine !== false) await flushOutbox(true);
  var sd = await stockData(biz.id, null);
  if (sd.error && isNetErr(sd.error)) {
    // No signal: keep what's on screen, or the copy saved on this phone.
    setOffline(true);
    var snap = readSnapshot();
    if (!P.length && snap && snap.biz === biz.id) useSnapshot(user && user.id);
    render();
    return;
  }
  if (sd.error) return toast("Could not load: " + sd.error.message);
  setOffline(false);
  SNAP_AT = null;
  if (!sd.menu_items) SOFTFAIL.push("menu_items");
  var r = await Promise.all([
    { data: sd.products },
    { data: sd.batches },
    { data: sd.movements },
    f("suppliers"),
    { data: sd.menu_items || [] },
    soft(f("menu_ingredients"), "menu_ingredients"),
    ROLE === "owner" ? soft(f("decisions"), "decisions") : { data: [] },
    sb
      .from("alert_settings")
      .select("*")
      .eq("business_id", biz.id)
      .maybeSingle()
      .then(function (x) {
        return x.error ? { data: false } : x;
      }),
  ]);
  var e = r.find(function (x) {
    return x.error;
  });
  if (e) {
    toast("Could not load: " + e.error.message);
    return;
  }
  P = r[0].data;
  B = r[1].data;
  M = r[2].data;
  SU = r[3].data;
  MENU = r[4].data.map(function (d) {
    return Object.assign({ sell_price: +d.price || 0 }, d);
  });
  MING = r[5].data;
  DEC = r[6].data;
  ALERTS = r[7].data;
  if (ALERTS === null && ROLE === "owner") {
    // First visit since morning emails launched: create default settings in the user's time zone.
    var ins = await sb
      .from("alert_settings")
      .insert({ business_id: biz.id, timezone: browserTz() })
      .select()
      .single();
    ALERTS = ins.error ? false : ins.data;
  }
  if (ROLE !== "owner") ALERTS = null; // morning email settings are the owner's
  TEAM = await loadTeam();
  POS = await loadPOs();
  render();
  saveSnapshot();
}
// Quick refresh after a single action (Sold 1, Throw away, receive, edits). Re-reads the small
// tables but only the newest history, instead of the full history that load() downloads.
// Anything that backdates history (imports, a past date) or deletes history (undo) uses load().
async function refresh() {
  if (!biz) return;
  if (offlineNow()) return render(); // the change is already on screen and waiting to send
  if (!M.length) return load();
  var newest = 0;
  for (var i = 0; i < M.length; i++) {
    var t = new Date(M[i].created_at).getTime();
    if (t > newest) newest = t;
  }
  var since = new Date(Math.min(newest, Date.now()) - 15 * 60000).toISOString(),
    f = function (t) {
      return sb.from(t).select("*").eq("business_id", biz.id);
    },
    soft = function (q) {
      return q.then(function (x) {
        return x.error ? { data: null } : x;
      });
    };
  var sd = await stockData(biz.id, since);
  if (sd.error) return load();
  var r = await Promise.all([
    { data: sd.products },
    { data: sd.batches },
    f("suppliers"),
    { data: sd.movements },
    { data: sd.menu_items },
    soft(f("menu_ingredients")),
    ROLE === "owner" ? soft(f("decisions")) : { data: null },
  ]);
  var e = r.find(function (x) {
    return x.error;
  });
  if (e) return load();
  P = r[0].data;
  B = r[1].data;
  SU = r[2].data;
  var byId = {};
  M.forEach(function (m) {
    byId[m.id] = m;
  });
  r[3].data.forEach(function (m) {
    byId[m.id] = m;
  });
  M = Object.keys(byId)
    .map(function (k) {
      return byId[k];
    })
    .sort(function (a, b) {
      return new Date(b.created_at) - new Date(a.created_at);
    });
  if (r[4].data)
    MENU = r[4].data.map(function (d) {
      return Object.assign({ sell_price: +d.price || 0 }, d);
    });
  if (r[5].data) MING = r[5].data;
  if (r[6].data) DEC = r[6].data;
  render();
  saveSnapshot();
}
// After an action: a quick refresh, or a full load when history was written with a past date.
function reload(x) {
  return x && x.created_at ? load() : refresh();
}
function mv(p, type, qty, value, reason, x) {
  var row = Object.assign(
    {
      business_id: biz.id,
      product_id: p.id,
      product_name: p.name,
      type: type,
      qty: qty,
      value: value,
      reason: reason || null,
    },
    x || {},
  );
  // Staff can't see costs or prices, so they send none and the database fills them in
  // (money-lockdown.sql). A sale price they typed themselves is kept.
  if (!can("costs")) {
    row.value = null;
    if (!(+row.revenue > 0)) row.revenue = null;
  }
  if (!isFinite(+row.value)) row.value = null;
  if (offlineNow()) return Promise.resolve(mvOffline(row));
  return sb
    .from("movements")
    .insert(row)
    .select("id")
    .single()
    .then(function (r) {
      return r && r.error && isNetErr(r.error) ? mvOffline(row) : r;
    });
}
async function logSale(p, qty, type, x, deduct) {
  if (deduct) return take(p, qty, type, null, x);
  var ex = Object.assign({}, x),
    pc = ex.price,
    nl = ex.noload;
  delete ex.price;
  delete ex.noload;
  if (type === "sold") ex.revenue = (pc || 0) * qty;
  histErr(await mv(p, type, qty, qty * ucost(p), null, ex));
  if (!nl) await reload(ex);
}
var RPCMISSING = /could not find the function|PGRST202|schema cache/i;
function histErr(m) {
  if (m && m.error)
    throw new Error(
      "Stock changed, but the history entry failed to save (" +
        m.error.message +
        "). Reload and check this product.",
    );
  return m;
}
async function take(p, qty, type, reason, x) {
  var ex = Object.assign({}, x || {}),
    nl = ex.noload,
    price = ex.price;
  var args = {
    p_product: p.id,
    p_qty: qty,
    p_type: type,
    p_reason: reason || null,
    p_price: price || 0,
    p_created: ex.created_at || null,
    p_menu_item: ex.menu_item_id || null,
  };
  take.queued = null;
  var rp = offlineNow() ? null : await sb.rpc("take_stock", args);
  if (!rp || (rp.error && isNetErr(rp.error))) {
    // No signal: saved on this phone and sent later (js/offline.js).
    takeOffline(p, qty, type, reason, args);
    if (!nl) render();
    return;
  }
  if (!rp.error) {
    var o = rp.data || {};
    take.last = o.movement_id || null;
    take.val = +o.value || 0;
    if (take.ids && o.movement_id) take.ids.push(o.movement_id);
    if (+o.taken < qty) toast("Only " + num(+o.taken) + " " + p.unit + " were in stock.");
    if (!nl) await reload(ex);
    return;
  }
  if (!RPCMISSING.test(rp.error.message || "")) throw new Error(rp.error.message);
  return takeLegacy(p, qty, type, reason, x);
}
async function takeLegacy(p, qty, type, reason, x) {
  var left = qty,
    val = 0;
  for (var b of bs(p)) {
    if (left <= 0) break;
    var t = Math.min(left, +b.qty);
    val += t * (+b.cost || 0);
    left -= t;
    var r =
      t >= +b.qty
        ? await sb.from("batches").delete().eq("id", b.id)
        : await sb
            .from("batches")
            .update({ qty: num(+b.qty - t) })
            .eq("id", b.id);
    if (r.error) throw new Error(r.error.message);
    if (t >= +b.qty)
      B = B.filter(function (z) {
        return z.id !== b.id;
      });
    else b.qty = num(+b.qty - t);
  }
  var ex = Object.assign({}, x || {}),
    nl = ex.noload;
  delete ex.noload;
  if (ex.price != null) {
    ex.revenue = ex.price * (qty - left);
    delete ex.price;
  }
  take.last = null;
  take.val = val;
  if (qty - left > 0) {
    var mr = histErr(await mv(p, type, qty - left, val, reason, ex));
    take.last = mr.data && mr.data.id;
    if (take.ids && mr.data) take.ids.push(mr.data.id);
  }
  if (left > 0) toast("Only " + num(qty - left) + " " + p.unit + " were in stock.");
  if (!nl) await reload(ex);
}
async function recv(o) {
  o.unit = normUnit(o.unit);
  if (offlineNow()) return recvNoSignal(o);
  var pre = P.find(function (x) {
    return x.name.toLowerCase() === o.name.toLowerCase();
  });
  if (pre && o.unit && pre.unit && o.unit.toLowerCase() !== normUnit(pre.unit).toLowerCase()) {
    // A pack size typed in the import review ("1 case = 24 bottle") is saved on the product first.
    if (o.pack > 0) {
      var sp = await sb
        .from("products")
        .update({ pack_unit: o.unit, pack_size: o.pack })
        .eq("id", pre.id);
      if (sp.error) throw new Error("Could not save the pack size: " + sp.error.message);
      pre.pack_unit = o.unit;
      pre.pack_size = o.pack;
    }
    var conv = packConvert(pre, o.qty, o.cost, o.unit);
    if (!conv)
      throw new Error(
        pre.name +
          " is counted in " +
          pre.unit +
          ", not " +
          o.unit +
          ". Enter the delivery in " +
          pre.unit +
          ". If it came by the " +
          o.unit +
          ", open the product, tap Edit and set how many " +
          pre.unit +
          " are in one " +
          o.unit +
          ".",
      );
    o.qty = conv.qty;
    o.cost = conv.cost;
    o.unit = conv.unit;
  }
  if (o.supplier && o.supplier.trim() && !sid(o.supplier)) {
    var rs = await sb
      .from("suppliers")
      .insert({ business_id: biz.id, name: o.supplier.trim() })
      .select()
      .single();
    if (!rs.error) SU.push(rs.data);
  }
  var p = P.find(function (x) {
    return x.name.toLowerCase() === o.name.toLowerCase();
  });
  if (!p) {
    var newP = {
      business_id: biz.id,
      name: o.name,
      category: o.category || "Other",
      unit: o.unit || "each",
      min_qty: o.min || 0,
      sell_price: o.sell || 0,
      supplier_id: sid(o.supplier),
    };
    // Only the id comes back: after the money lockdown nobody reads sell_price directly.
    var r = await sb.from("products").insert(newP).select("id").single();
    if (r.error) throw r.error;
    p = Object.assign(newP, { id: r.data.id });
    P.push(p);
  } else {
    var u = {};
    if (o.min > 0) u.min_qty = o.min;
    if (o.sell > 0) u.sell_price = o.sell;
    if (!p.supplier_id && sid(o.supplier)) u.supplier_id = sid(o.supplier);
    if (o.category) u.category = o.category;
    if (Object.keys(u).length) {
      await sb.from("products").update(u).eq("id", p.id);
    }
  }
  var rr = await sb.rpc("receive_stock", {
    p_product: p.id,
    p_qty: o.qty,
    p_cost: o.cost || 0,
    p_exp: o.exp || null,
    p_supplier: o.supplier || null,
  });
  if (rr.error && isNetErr(rr.error)) {
    setOffline(true);
    return recvOffline(p, o);
  }
  if (rr.error) {
    if (!RPCMISSING.test(rr.error.message || "")) throw new Error(rr.error.message);
    var r2 = await sb.from("batches").insert({
      business_id: biz.id,
      product_id: p.id,
      qty: o.qty,
      cost: o.cost || 0,
      exp: o.exp || null,
      supplier: o.supplier || null,
    });
    if (r2.error) throw new Error(r2.error.message);
    histErr(await mv(p, "received", o.qty, o.qty * (o.cost || 0), o.supplier));
  }
}
// Receiving with no signal: fine for products already stocked; a new product needs the database.
function recvNoSignal(o) {
  var p = P.find(function (x) {
    return x.name.toLowerCase() === o.name.toLowerCase();
  });
  if (!p)
    throw new Error(
      "No connection. " +
        o.name +
        " is a new product, and adding one needs signal. Products you already stock can still be received.",
    );
  if (o.unit && p.unit && o.unit.toLowerCase() !== normUnit(p.unit).toLowerCase()) {
    var conv = !(o.pack > 0) && packConvert(p, o.qty, o.cost, o.unit);
    if (!conv)
      throw new Error(
        "No connection. " +
          p.name +
          " is stocked in " +
          p.unit +
          "; receive it in " +
          p.unit +
          " or try again with signal.",
      );
    o.qty = conv.qty;
    o.cost = conv.cost;
    o.unit = conv.unit;
  }
  recvOffline(p, o);
}
function normUnit(u) {
  u = String(u || "").trim();
  var m = {
    lbs: "lb",
    pound: "lb",
    pounds: "lb",
    ounce: "oz",
    ounces: "oz",
    gallon: "gal",
    gallons: "gal",
    gals: "gal",
    quart: "qt",
    quarts: "qt",
    liter: "L",
    liters: "L",
    litre: "L",
    litres: "L",
    l: "L",
    kgs: "kg",
    kilogram: "kg",
    kilograms: "kg",
    gram: "g",
    grams: "g",
    ea: "each",
    pc: "each",
    pcs: "each",
    piece: "each",
    pieces: "each",
    cases: "case",
    boxes: "box",
    bags: "bag",
    bottles: "bottle",
    sleeves: "sleeve",
    doz: "dozen",
    dozens: "dozen",
    dz: "dozen",
    cs: "case",
    ca: "case",
    ctn: "carton",
    cartons: "carton",
    pt: "pint",
    pints: "pint",
    pk: "pack",
    pkg: "pack",
    packs: "pack",
    bx: "box",
    btl: "bottle",
    bt: "bottle",
    cans: "can",
    jars: "jar",
    tubs: "tub",
    bunches: "bunch",
    loaves: "loaf",
    each: "each",
  };
  var k = u.toLowerCase();
  return m[k] || (k === "l" ? "L" : k);
}
// Pack sizes: a product stocked in bottles can "come in" cases of 24.
function hasPack(p) {
  return !!(p && +p.pack_size > 0 && p.pack_unit);
}
function packReady() {
  return !P.length || "pack_size" in P[0];
}
// Converts a quantity in the product's pack unit (2 case @ $36) into its stock unit (48 bottle @ $1.50).
// Returns null when the unit is neither the stock unit nor the pack unit.
function packConvert(p, qty, cost, unit) {
  var u = normUnit(unit);
  if (u.toLowerCase() === normUnit(p.unit).toLowerCase())
    return { qty: qty, cost: cost, unit: p.unit };
  if (!hasPack(p) || u.toLowerCase() !== normUnit(p.pack_unit).toLowerCase()) return null;
  var n = +p.pack_size;
  return { qty: num(qty * n), cost: Math.round(((+cost || 0) / n) * 10000) / 10000, unit: p.unit };
}
// "2 case (48 bottle)" style text for an amount in stock units.
function packText(p, qty) {
  if (!hasPack(p) || !(qty > 0)) return "";
  var packs = qty / +p.pack_size;
  return num(packs) + " " + p.pack_unit;
}
function ld() {
  var d = new Date();
  return (
    d.getFullYear() +
    "-" +
    ("0" + (d.getMonth() + 1)).slice(-2) +
    "-" +
    ("0" + d.getDate()).slice(-2)
  );
}
async function aiSalesRead() {
  var t = $("ast").value.trim(),
    o = $("asout");
  if (!t) {
    o.textContent = "Paste your sales first.";
    return;
  }
  o.textContent = "Reading your sales…";
  var r = await sb.functions.invoke(FN, { body: { mode: "sales", text: t, today: ld() } });
  var down = "";
  if (r.error || !r.data || r.data.error) {
    down = (r.data && r.data.error) || (await fnErr(r)) || "unknown error";
    r = { data: { rows: FIN.parseSales(t, ld()) } };
  }
  var rows = (r.data.rows || []).filter(function (x) {
    return x && x.name && +x.qty > 0;
  });
  if (!rows.length) {
    o.textContent = "No sales found. Include item names and quantities, like Latte x 42.";
    return;
  }
  var opts = function (sel) {
    return (
      '<option value="">Skip this row</option>' +
      P.map(function (p) {
        return (
          "<option value='" +
          p.id +
          "'" +
          (p.id === sel ? " selected" : "") +
          ">" +
          esc(p.name) +
          "</option>"
        );
      }).join("") +
      (MENU.length ? '<optgroup label="Menu items">' + menuOpts(sel) + "</optgroup>" : "")
    );
  };
  o.innerHTML =
    banner(down) +
    '<p class="mut">Match each row to a product and fix anything wrong. AI can misread names, quantities, prices and dates, so check each row. Rows set to Skip are ignored. Nothing is saved until you click Record.</p>' +
    rows
      .map(function (x) {
        var nm = String(x.name).toLowerCase(),
          m =
            MENU.find(function (d) {
              return d.name.toLowerCase() === nm;
            }) ||
            P.find(function (p) {
              return p.name.toLowerCase() === nm;
            }) ||
            P.find(function (p) {
              var pn = p.name.toLowerCase();
              return nm.indexOf(pn) >= 0 || pn.indexOf(nm) >= 0;
            }),
          ex = /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") ? x.date : ld(),
          pc = +x.price > 0 ? x.price : m && +m.sell_price ? m.sell_price : "";
        return (
          '<div class="assrow form" style="padding:10px;border:1px solid var(--line);border-radius:8px;margin-bottom:8px"><label>' +
          esc(x.name) +
          ' is<select data-k="pid">' +
          opts(m && (MENU.indexOf(m) >= 0 ? "m:" + m.id : m.id)) +
          '</select></label><label>Qty<input data-k="qty" type="number" step="any" value="' +
          esc(x.qty) +
          '"></label><label>Price each ($)<input data-k="price" type="number" step="0.01" value="' +
          esc(pc) +
          '"></label><label>Date<input data-k="date" type="date" value="' +
          ex +
          '"></label><label>Time<input data-k="time" type="time" value="' +
          esc(x.time || "") +
          '"></label></div>'
        );
      })
      .join("") +
    '<label class="row" style="font-weight:500"><input id="asded" type="checkbox" style="width:auto"> Also remove from stock</label><button class="pri" data-a="asimp" style="margin-top:8px">Record these sales</button>';
}
async function aiSalesImport() {
  var rows = document.querySelectorAll(".assrow"),
    dd = $("asded").checked,
    ok = 0,
    fails = [];
  for (var row of rows) {
    var g = function (k) {
        return row.querySelector("[data-k='" + k + "']").value;
      },
      p = prod(g("pid")),
      dm = g("pid").indexOf("m:") === 0 ? ptd(g("pid")) : null;
    if (dm && +g("qty") > 0) {
      var xd = {};
      if (g("date")) xd.created_at = wh(g("date"), g("time"));
      try {
        await sellDish(dm, +g("qty"), +g("price") || 0, xd, dd, true);
        ok++;
      } catch (e) {
        fails.push(dm.name + ": " + (e.message || "failed"));
      }
      continue;
    }
    if (!p || !(+g("qty") > 0)) continue;
    var x = { price: +g("price") || 0, noload: true };
    if (g("date")) x.created_at = wh(g("date"), g("time"));
    try {
      if (dd) await take(p, +g("qty"), "sold", null, x);
      else await logSale(p, +g("qty"), "sold", x, false);
      ok++;
    } catch (e) {
      fails.push(p.name + ": " + (e.message || "failed"));
    }
  }
  await load();
  toast(importSummary(ok, "sale", fails));
}
// "Recorded 5 sales. 2 failed: Latte: No stock available…" so failures are never silent.
function importSummary(ok, noun, fails, extra) {
  var t = "Recorded " + ok + " " + noun + (ok === 1 ? "" : "s");
  if (fails.length)
    t += ". " + fails.length + " failed: " + fails[0] + (fails.length > 1 ? " (and more)" : "");
  return t + (extra || "");
}
async function fnErr(r) {
  var e = r.error,
    st = e && e.context && e.context.status,
    m = (e && e.message) || "";
  try {
    var j = await e.context.json();
    m = j.error || j.message || j.msg || m;
  } catch (x) {}
  if (st === 404 || /not found/i.test(m))
    return (
      "The function named " +
      FN +
      " was not found in Supabase. Check its exact name under Edge Functions."
    );
  if (st === 401 || /jwt/i.test(m))
    return "Supabase rejected the request. Turn off Verify JWT for the function, or sign out and back in.";
  if (st === 502) return "The AI provider said: " + m;
  if (!st) return "Could not reach Supabase functions (" + m + "). Check your connection.";
  return m || "unknown error";
}
var aiRows = [];
async function aiRead() {
  var t = $("aitxt").value.trim(),
    o = $("aiout");
  if (!t) {
    o.textContent = "Paste a list first.";
    return;
  }
  o.textContent = "Reading your list…";
  var r = await sb.functions.invoke(FN, { body: { text: t, today: ld() } });
  var down = "";
  if (r.error || !r.data || r.data.error) {
    down = (r.data && r.data.error) || (await fnErr(r)) || "unknown error";
    r = { data: { rows: FIN.parseItems(t, ld()) } };
  }
  showAiRows(r.data.rows, down, "No items found. Try including quantities, like 2 cases romaine.");
}
// Shrink a photo to at most 1600 px on its longest side and re-encode as JPEG, so it uploads fast
// and stays well under the AI services' size limits. Resolves to { data: base64, mime }.
function shrinkPhoto(file) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file),
      img = new Image();
    img.onload = function () {
      var max = 1600,
        s = Math.min(1, max / Math.max(img.width, img.height)),
        c = document.createElement("canvas");
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ data: c.toDataURL("image/jpeg", 0.82).split(",")[1], mime: "image/jpeg" });
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be opened as a photo."));
    };
    img.src = url;
  });
}
async function aiScan(files) {
  var o = $("aiout");
  files = [].slice.call(files || []).filter(function (f) {
    return /^image\//.test(f.type);
  });
  if (!files.length) return;
  if (files.length > 3) {
    o.textContent = "Pick up to 3 photos at a time (one per invoice page).";
    return;
  }
  o.textContent = "Reading your invoice… this can take up to a minute.";
  try {
    var images = [];
    for (var f of files) images.push(await shrinkPhoto(f));
  } catch (e) {
    o.textContent = e.message;
    return;
  }
  var r = await sb.functions.invoke(FN, { body: { mode: "invoice", images: images, today: ld() } });
  if (r.error || !r.data || r.data.error) {
    o.innerHTML =
      '<div class="card" style="border-left:4px solid var(--red)"><b>The photo could not be read.</b><br><span class="mut">' +
      esc((r.data && r.data.error) || (await fnErr(r)) || "unknown error") +
      " You can paste the invoice text instead, or add items by hand below.</span></div>";
    return;
  }
  showAiRows(
    r.data.rows,
    "",
    "No product lines were found in that photo. Try a sharper, closer picture with the whole invoice flat and well lit.",
  );
}
// Use the existing product's name when an AI row clearly refers to it ("Whole Milk 1 Gal" -> "Whole milk"),
// so a delivery adds to that product instead of creating a near-duplicate.
function matchProduct(name) {
  var n = String(name || "").toLowerCase();
  if (!n) return null;
  return (
    P.find(function (p) {
      return p.name.toLowerCase() === n;
    }) ||
    P.slice()
      .sort(function (a, b) {
        return b.name.length - a.name.length;
      })
      .find(function (p) {
        var pn = p.name.toLowerCase();
        return pn.length >= 4 && (n.indexOf(pn) >= 0 || pn.indexOf(n) >= 0);
      }) ||
    null
  );
}
// In the import review: when a row's unit is not the product's stock unit, either show the conversion
// ("= 48 bottle") or ask for the pack size once ("1 case = [ ] bottle"), which is saved on import.
function packHint(m, x) {
  if (!m || !x.unit) return "";
  var u = normUnit(x.unit);
  if (u.toLowerCase() === normUnit(m.unit).toLowerCase()) return "";
  var conv = packConvert(m, +x.qty || 0, +x.cost || 0, u);
  if (conv)
    return (
      '<div class="mut" style="align-self:center">= ' +
      num(conv.qty) +
      " " +
      esc(m.unit) +
      " at " +
      money(conv.cost) +
      " each</div>"
    );
  if (!packReady()) return "";
  return (
    "<label>1 " +
    esc(u) +
    " = how many " +
    esc(m.unit) +
    '? <span class="tag g">needed</span><input data-k="pack" type="number" step="any" min="0" placeholder="e.g. 24"></label>'
  );
}
// Suggest an expiry date when none was given: the product's usual shelf life from its current batches
// (received -> expiry), or a cautious default for perishable categories. Returns YYYY-MM-DD or null.
var SHELF_DAYS = { Produce: 7, Dairy: 10, Bakery: 3, Meat: 4 };
function guessExp(p, category) {
  var days = null;
  if (p) {
    var spans = bs(p)
      .filter(function (b) {
        return b.exp && b.received_at;
      })
      .map(function (b) {
        return Math.round((new Date(b.exp + "T12:00:00") - new Date(b.received_at)) / 864e5);
      })
      .filter(function (d) {
        return d > 0 && d < 400;
      })
      .sort(function (a, b) {
        return a - b;
      });
    if (spans.length) days = spans[Math.floor(spans.length / 2)];
  }
  if (days === null) days = SHELF_DAYS[(p && p.category) || category] || null;
  if (!days) return null;
  var d = new Date(Date.now() + days * 864e5);
  return (
    d.getFullYear() +
    "-" +
    ("0" + (d.getMonth() + 1)).slice(-2) +
    "-" +
    ("0" + d.getDate()).slice(-2)
  );
}
function showAiRows(raw, down, emptyMsg) {
  var o = $("aiout"),
    rows = (raw || []).filter(function (x) {
      return x && x.name && +x.qty > 0;
    });
  if (!rows.length) {
    o.textContent = emptyMsg;
    return;
  }
  aiRows = rows;
  var sup = (
    rows.find(function (x) {
      return x.supplier;
    }) || {}
  ).supplier;
  o.innerHTML =
    banner(down) +
    '<p class="mut">Check each row and fix anything wrong. A blank date means none was given.</p>' +
    '<label style="margin-bottom:10px">Supplier for this delivery<input id="aisup" list="aisul" value="' +
    esc(sup || "") +
    '" placeholder="Optional"><datalist id="aisul">' +
    SU.map(function (x) {
      return "<option value='" + esc(x.name) + "'>";
    }).join("") +
    "</datalist></label>" +
    rows
      .map(function (x, i) {
        var ex = /^\d{4}-\d{2}-\d{2}$/.test(x.exp || "") ? x.exp : "",
          m = matchProduct(x.name),
          cat = m ? m.category : CATS.indexOf(x.category) >= 0 ? x.category : "Other",
          est = ex ? null : guessExp(m, cat);
        if (est) ex = est;
        return (
          '<div class="airow form" data-i="' +
          i +
          '" style="padding:10px;border:1px solid var(--line);border-radius:8px;margin-bottom:8px"><label>Name' +
          (m
            ? ' <span class="tag">Adds to your ' + esc(m.name) + "</span>"
            : ' <span class="tag g">New product</span>') +
          '<input data-k="name" value="' +
          esc(m ? m.name : x.name) +
          '"></label><label>Qty<input data-k="qty" type="number" step="any" value="' +
          esc(x.qty) +
          '"></label><label>Unit<input data-k="unit" value="' +
          esc(x.unit || (m ? m.unit : "")) +
          '"></label>' +
          packHint(m, x) +
          "<label>Expires" +
          (est
            ? ' <span class="tag g" title="Not printed on the invoice. Based on how long this usually lasts.">estimated</span>'
            : "") +
          '<input data-k="exp" type="date" value="' +
          ex +
          '"></label><label>Cost per unit ($)<input data-k="cost" type="number" step="0.01" value="' +
          esc(+x.cost || 0) +
          '"></label><label>Category<select data-k="category">' +
          CATS.map(function (c) {
            return "<option" + (c === cat ? " selected" : "") + ">" + c + "</option>";
          }).join("") +
          '</select></label><div><button class="bad" data-a="airm">Remove</button></div></div>'
        );
      })
      .join("") +
    '<button class="pri" data-a="aiimp">Import these items</button>';
}
async function aiImport() {
  var rows = document.querySelectorAll(".airow"),
    ok = 0,
    bad = 0,
    fe = "";
  for (var row of rows) {
    var g = function (k) {
        var el = row.querySelector("[data-k='" + k + "']");
        return el ? el.value : "";
      },
      x = aiRows[+row.dataset.i] || {};
    try {
      await recv({
        name: g("name").trim(),
        qty: +g("qty"),
        unit: g("unit").trim(),
        exp: g("exp"),
        cost: +g("cost") || 0,
        sell: +x.sell || 0,
        category: g("category"),
        min: +x.min || 0,
        supplier: $("aisup") ? $("aisup").value.trim() : x.supplier || "",
        pack: +g("pack") || 0,
      });
      ok++;
    } catch (e) {
      bad++;
      if (!fe) fe = e.message;
    }
  }
  await load();
  toast(
    "Imported " + ok + " item" + (ok === 1 ? "" : "s") + (bad ? ", " + bad + " failed. " + fe : ""),
  );
}
function csv(text) {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .filter(function (l) {
      return l.trim();
    })
    .map(function (l) {
      var c = [],
        cur = "",
        q = false;
      for (var i = 0; i < l.length; i++) {
        var ch = l[i];
        if (ch === '"') {
          if (q && l[i + 1] === '"') {
            cur += '"';
            i++;
          } else q = !q;
        } else if (ch === "," && !q) {
          c.push(cur.trim());
          cur = "";
        } else cur += ch;
      }
      c.push(cur.trim());
      return c;
    });
}
function hmap(h) {
  h = h.toLowerCase().replace(/[^a-z]/g, "");
  if (/^(name|item|product|description)/.test(h)) return "name";
  if (/^(qty|quantity|count|onhand)/.test(h)) return "qty";
  if (/^(unit|uom)/.test(h)) return "unit";
  if (/^(exp|expir|bestby|useby)/.test(h)) return "exp";
  if (/^(sell|retail|sale)/.test(h)) return "sell";
  if (/^(cost|price)/.test(h)) return "cost";
  if (/^cat/.test(h)) return "category";
  if (/^(min|reorder|par)/.test(h)) return "min";
  if (/^supplier|vendor/.test(h)) return "supplier";
  return h;
}

;
// ==== js/views.js ====
/* Stockwatch: dialogs and the main screens */
/* ---------- dialogs ---------- */
function ask(title, fields, cb, btn) {
  $("dform").innerHTML =
    "<h3 style='margin-top:0'>" +
    esc(title) +
    "</h3>" +
    fields
      .map(function (f) {
        var inp = f.options
          ? "<select name='" +
            f.k +
            "'>" +
            f.options
              .map(function (o) {
                return "<option" + (o === f.v ? " selected" : "") + ">" + esc(o) + "</option>";
              })
              .join("") +
            "</select>"
          : "<input name='" +
            f.k +
            "' type='" +
            (f.t || "text") +
            "' step='any' value='" +
            esc(f.v == null ? "" : f.v) +
            "'>";
        return "<label style='margin-bottom:10px'>" + esc(f.l) + inp + "</label>";
      })
      .join("") +
    "<div class='row' style='justify-content:flex-end'><button type='button' id='dc'>Cancel</button><button class='pri' type='submit'>" +
    (btn || "Save changes") +
    "</button></div>";
  $("dc").onclick = function () {
    $("dlg").close();
  };
  $("dform").onsubmit = async function (e) {
    e.preventDefault();
    var o = {};
    new FormData($("dform")).forEach(function (v, k) {
      o[k] = v;
    });
    $("dlg").close();
    try {
      await cb(o);
    } catch (x) {
      toast(x.message || "Something went wrong");
    }
  };
  $("dlg").showModal();
}

/* ---------- views ---------- */
function stat(v, l, c) {
  return (
    '<div class="card" style="border-left:4px solid ' +
    (c || "var(--sage)") +
    '"><div style="font-weight:700;font-size:30px;letter-spacing:-.02em;line-height:1.15;color:' +
    (c || "inherit") +
    '">' +
    v +
    '</div><div class="mut">' +
    l +
    "</div></div>"
  );
}
// "Money saved": the one number an owner checks to know Stockwatch is worth paying for.
// Layout follows dashboard and eye-tracking research: one big number first (people look at big numbers
// before anything else), every line starts with its number (people scan the start of lines), arrows and
// words as well as color (red-green colorblindness), one suggested action (fewer choices, more action),
// and the method behind a tap instead of on screen. Only measured money is counted, never projections.
function moneyCard() {
  var now = Date.now(),
    f = FIN.moneyFound(M, P, POS, now),
    w = f.waste,
    ver = 0;
  if (can("money"))
    DEC.forEach(function (d) {
      var o = FIN.outcome(d, M, now);
      if (o.state === "verified") ver += o.total;
    });
  var line = function (icon, color, amount, text) {
    return (
      '<div class="mline"><span class="mic" style="color:' +
      color +
      '" aria-hidden="true">' +
      icon +
      '</span><span><b class="num">' +
      amount +
      "</b> " +
      esc(text) +
      "</span></div>"
    );
  };
  var rows = "";
  if (w.ready && w.less > 0)
    rows += line("▼", "var(--sage2)", money(w.less), "less waste than the 30 days before");
  else if (w.ready && w.less < 0)
    rows += line("▲", "var(--red)", money(-w.less), "more waste than the 30 days before");
  if (f.supplier > 0)
    rows += line(
      "✓",
      "var(--sage2)",
      money(f.supplier),
      "in supplier shortages and damage caught on " +
        f.deliveries +
        (f.deliveries === 1 ? " delivery" : " deliveries"),
    );
  if (w.ready && w.lessLb > 0)
    rows += line("▼", "var(--sage2)", num(w.lessLb) + " lb", "less food in the trash");
  var head;
  if (f.total > 0)
    head =
      '<div class="mbig">' +
      money(f.total) +
      "</div>" +
      (PLAN_PRICE > 0 && f.total >= PLAN_PRICE
        ? '<div class="mroi">' + Math.floor(f.total / PLAN_PRICE) + "× what Stockwatch costs</div>"
        : "");
  else
    head =
      '<div class="mnone">' +
      (w.ready
        ? "Nothing measured yet this month."
        : "Your savings show up here after 30 days of tracking.") +
      '</div><div class="mut">Log waste and receive deliveries against orders, and Stockwatch adds up what it saves you.</div>';
  // Biggest leak: the product losing the most money to waste plus food that went missing in counts.
  var mf = FIN.missingFood(M, P, MING, now),
    lost = {},
    top = null;
  Object.keys(f.wasteBy).forEach(function (id) {
    lost[id] = { w: f.wasteBy[id], m: 0 };
  });
  mf.items.forEach(function (x) {
    (lost[x.id] = lost[x.id] || { w: 0, m: 0 }).m = x.value;
  });
  Object.keys(lost).forEach(function (id) {
    var v = lost[id].w + lost[id].m;
    if (v > 0 && prod(id) && (!top || v > top.v)) top = { id: id, v: v, w: lost[id].w, m: lost[id].m };
  });
  var parts = top
    ? [top.m > 0 ? money(top.m) + " missing in counts" : "", top.w > 0 ? money(top.w) + " thrown away" : ""].filter(Boolean)
    : [];
  var leak = top
    ? '<div class="mleak"><div><span class="mic" style="color:var(--red)" aria-hidden="true">!</span><span><b>Biggest leak:</b> ' +
      esc(prod(top.id).name) +
      ' · <b class="num">' +
      esc(parts.join(", ")) +
      '</b> in 30 days</span></div><button data-a="prod" data-id="' +
      esc(top.id) +
      '">Fix this</button></div>'
    : "";
  return (
    '<div class="card mcard" id="moneycard"><div class="mlabel">Money Stockwatch saved you · last 30 days</div>' +
    head +
    rows +
    leak +
    '<details class="mhow"><summary>How this is counted</summary><p>Less waste compares what was thrown away in the last 30 days with the 30 days before. Supplier catches are deliveries you received against an order and marked short, damaged or substituted. Price alerts and projections are never added in.' +
    (ver > 0 ? " Verified results from your decisions so far: " + money(ver) + " (already part of the waste number)." : "") +
    "</p></details></div>"
  );
}
function V_today() {
  var urgent = B.filter(function (b) {
      return dl(b.exp) <= 3;
    }).sort(function (a, b) {
      return a.exp < b.exp ? -1 : 1;
    }),
    expd = urgent.filter(function (b) {
      return dl(b.exp) < 0;
    }),
    risk = urgent.reduce(function (a, b) {
      return a + b.qty * b.cost;
    }, 0),
    rc = recs(),
    c30 = Date.now() - 30 * 864e5;
  var soon = B.filter(function (b) {
    var n = dl(b.exp);
    return n > 3 && n <= 7;
  }).sort(function (a, b) {
    return a.exp < b.exp ? -1 : 1;
  });
  var wv = M.filter(function (m) {
      return m.type === "wasted" && new Date(m.created_at) > c30;
    }).reduce(function (a, m) {
      return a + +m.value;
    }, 0),
    sv = B.reduce(function (a, b) {
      return a + b.qty * b.cost;
    }, 0),
    lowN = P.filter(function (p) {
      return p.min_qty > 0 && tot(p) <= p.min_qty;
    }).length,
    creep = priceInfo().filter(function (x) {
      return x.ch >= 0.1;
    });
  var gs = gettingStarted();
  var h =
    '<div class="mut" style="text-transform:uppercase;letter-spacing:.06em">' +
    new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) +
    '</div><h2 style="margin-bottom:12px">Today</h2>';
  h += gs.html; // the getting-started checklist (js/help.js), shown until it's done or hidden
  if (!gs.showing) h += installBanner();
  // Nothing stocked yet: "All clear" and a row of zeros would only mislead, so just point at step one.
  if (!P.length && !SOFTFAIL.length)
    return (
      h +
      (gs.showing
        ? '<p class="mut">Once your products are in, this page shows what to use first, what to order and what you\'re losing to waste, every morning.</p>'
        : '<div class="card"><b>No products yet.</b><p class="mut" style="margin:4px 0 10px">Add what you stock to see what to use, order and throw away each day.</p>' +
          (can("edit") || ROLE === "owner"
            ? '<button class="pri" data-a="go" data-id="receive">Add products</button>'
            : '<span class="mut">Ask the owner to add products.</span>') +
          "</div>")
    );
  if (SOFTFAIL.length)
    h +=
      '<div class="card" style="margin-bottom:14px;border-left:4px solid var(--red)"><b>Some data could not be loaded:</b> ' +
      esc(SOFTFAIL.join(", ")) +
      '. <span class="mut">Run the latest database SQL, then reload. Features that use these tables will look empty until then.</span></div>';
  var pri = [],
    od = rc.filter(function (r) {
      return r.by <= 0;
    }).length;
  var ug = groupBatches(urgent),
    eg = ug.filter(function (x) {
      return x.exp > 0;
    }),
    sg = ug.filter(function (x) {
      return x.exp === 0;
    });
  if (expd.length)
    pri.push([
      "r",
      "Expired stock: " +
        eg.length +
        " product" +
        (eg.length === 1 ? "" : "s") +
        cmoney(
          expd.reduce(function (a, b) {
            return a + b.qty * b.cost;
          }, 0),
          " (",
          ")",
        ),
      "Throw it away or use it so your counts stay accurate.",
      "stock",
    ]);
  if (od)
    pri.push([
      "r",
      "Order today: " + od + " product" + (od === 1 ? "" : "s"),
      "These will run out before a delivery could arrive.",
      can("suppliers") ? "suppliers" : "stock",
    ]);
  poDue().forEach(function (po) {
    var late = po.expected_on < ld();
    pri.push([
      late ? "r" : "g",
      (late ? "Late delivery: " : "Delivery due today: ") +
        (po.supplier_name || "supplier") +
        " (" +
        poLabel(po) +
        ")",
      late
        ? "Expected " + niceDate(po.expected_on) + ". Call the supplier, or receive it if it came."
        : "When it arrives, receive it against the order to catch anything short.",
      "suppliers",
    ]);
  });
  if (creep.length && can("costs"))
    pri.push([
      "g",
      "Price increase on " + creep.length + " product" + (creep.length === 1 ? "" : "s"),
      "A supplier charged 10% or more than last time.",
      "suppliers",
    ]);
  if (sg.length)
    pri.push([
      "g",
      sg.length + " product" + (sg.length === 1 ? "" : "s") + " expiring within 3 days",
      (can("costs") ? money(risk) + " of stock is at risk. " : "") +
        "Sell it, run a special, or use it first.",
      "stock",
    ]);
  // At most 3 at once, most urgent first (red before gold); the rest wait behind "Show more".
  var priRow = function (x) {
    return (
      '<div class="item" style="border-left:4px solid ' +
      (x[0] === "r" ? "var(--red)" : "var(--gold)") +
      '"><span><b>' +
      esc(x[1]) +
      '</b><br><span class="mut">' +
      esc(x[2]) +
      "</span></span><button data-a='go' data-id='" +
      x[3] +
      "'>Review</button></div>"
    );
  };
  pri.sort(function (a, b) {
    return (a[0] === "r" ? 0 : 1) - (b[0] === "r" ? 0 : 1);
  });
  if (can("costs")) h += moneyCard();
  h +=
    '<h3 style="margin-top:0">Needs your attention</h3>' +
    (pri.length > 3
      ? pri.slice(0, 3).map(priRow).join("") +
        '<details id="primore"><summary class="mut" style="cursor:pointer;padding:8px 0">Show ' +
        (pri.length - 3) +
        " more</summary>" +
        pri.slice(3).map(priRow).join("") +
        "</details>"
      : pri.length
      ? pri
          .map(function (x) {
            return (
              '<div class="item" style="border-left:4px solid ' +
              (x[0] === "r" ? "var(--red)" : "var(--gold)") +
              '"><span><b>' +
              esc(x[1]) +
              '</b><br><span class="mut">' +
              esc(x[2]) +
              "</span></span><button data-a='go' data-id='" +
              x[3] +
              "'>Review</button></div>"
            );
          })
          .join("")
      : '<div class="card" style="border-left:4px solid var(--sage)"><b>All clear.</b> <span class="mut">Nothing urgent right now.</span></div>');
  h +=
    '<div class="grid" style="margin-top:14px">' +
    stat(ug.length, "Products expired or expiring in 3 days", ug.length ? "var(--red)" : "") +
    stat(lowN, "Items low on stock", lowN ? "var(--red)" : "") +
    (can("costs")
      ? stat(
          money(wv),
          "Thrown away, last 30 days" +
            (wv ? " · about " + money((wv * 365) / 30) + " a year at this pace" : ""),
          wv ? "var(--gold)" : "",
        ) + stat(money(sv), "Stock on hand")
      : "") +
    "</div>";
  var expVal = expd.reduce(function (a, b) {
    return a + b.qty * b.cost;
  }, 0);
  h +=
    '<div class="cols"><div><h3>Use or throw away now</h3>' +
    (eg.length > 1
      ? '<button class="bad" data-a="clrexp" style="margin-bottom:8px">Throw away all expired (' +
        eg.length +
        " products" +
        cmoney(expVal, " · ") +
        ")</button>"
      : "") +
    (ug.length
      ? capList(ug, "use", todayRow, "products")
      : '<div class="card mut">Nothing is close to expiring. Nice.</div>');
  h +=
    "</div><div><h3>Reorder</h3>" +
    (rc.length
      ? rc.slice(0, 6).map(rrow).join("") +
        (rc.length > 6
          ? '<button data-a="go" data-id="suppliers">See all ' +
            rc.length +
            " recommendations</button>"
          : "")
      : '<div class="card mut">Nothing needs reordering. Set minimum stock on products to get alerts.</div>');
  if (soon.length)
    h +=
      "<h3>Use first this week</h3>" +
      capList(
        groupBatches(soon),
        "soon",
        function (x) {
          return (
            '<div class="item"><span><b>' +
            esc(x.p.name) +
            '</b> <span class="mut">' +
            num(x.qty) +
            " " +
            esc(x.p.unit) +
            "</span></span>" +
            tagFor(x.b[0]) +
            "</div>"
          );
        },
        "products",
      );
  return h + "</div></div>";
}
// Group batches (already sorted soonest first) into one entry per product.
function groupBatches(list) {
  var g = {},
    order = [];
  list.forEach(function (b) {
    var k = b.product_id;
    if (!g[k]) {
      g[k] = { p: prod(k), b: [], qty: 0, val: 0, exp: 0 };
      order.push(k);
    }
    var x = g[k];
    x.b.push(b);
    x.qty += +b.qty;
    x.val += b.qty * b.cost;
    if (dl(b.exp) < 0) x.exp += +b.qty;
  });
  return order
    .map(function (k) {
      return g[k];
    })
    .filter(function (x) {
      return x.p;
    });
}
// Show the first 5 rows of a Today list, with a toggle for the rest.
function capList(rows, key, rowFn, noun) {
  var all = todayAll[key],
    shown = all ? rows : rows.slice(0, 5),
    h = shown.map(rowFn).join("");
  if (rows.length > 5)
    h +=
      '<button data-a="tmore" data-id="' +
      key +
      '">' +
      (all ? "Show fewer" : "Show all " + rows.length + " " + noun) +
      "</button>";
  return h;
}
function todayRow(x) {
  var btns =
    x.exp > 0
      ? "<button class='bad' data-a='threxp' data-id='" + x.p.id + "'>Throw away expired</button>"
      : "<button data-a='pu1' data-id='" +
        x.p.id +
        "'>Sold 1</button><button data-a='psell' data-id='" +
        x.p.id +
        "'>Sold…</button>";
  return (
    '<div class="item"><span><b>' +
    esc(x.p.name) +
    '</b><br><span class="mut">' +
    num(x.qty) +
    " " +
    esc(x.p.unit) +
    cmoney(x.val, " · ") +
    (x.b.length > 1 ? " · " + x.b.length + " batches" : "") +
    '</span></span><span class="row">' +
    tagFor(x.b[0]) +
    btns +
    "</span></div>"
  );
}
// Throw away every expired batch (or just one product's), log it as waste, and offer Undo.
async function throwExpired(pid) {
  var list = B.filter(function (b) {
      return dl(b.exp) < 0 && (!pid || b.product_id === pid) && prod(b.product_id);
    }),
    val = list.reduce(function (a, b) {
      return a + b.qty * b.cost;
    }, 0);
  if (!list.length) return toast("Nothing expired.");
  if (
    !pid &&
    !confirm(
      "Throw away all expired stock? " +
        list.length +
        " batch" +
        (list.length === 1 ? "" : "es") +
        cmoney(val, " worth ") +
        " will be logged as waste.",
    )
  )
    return;
  var snaps = list.map(function (b) {
      return Object.assign({}, b);
    }),
    ids = [],
    done = 0,
    doneVal = 0,
    failed = "";
  for (var b of list) {
    var r = await sb.from("batches").delete().eq("id", b.id);
    if (r.error) {
      failed = r.error.message;
      break;
    }
    var m = histErr(await mv(prod(b.product_id), "wasted", b.qty, b.qty * b.cost, "Expired"));
    if (m.data) ids.push(m.data.id);
    done++;
    doneVal += b.qty * b.cost;
  }
  if (!done) return toast(failed || "Nothing was thrown away.");
  await refresh();
  toast(
    "Threw away " +
      done +
      " expired batch" +
      (done === 1 ? "" : "es") +
      cmoney(doneVal, " · ") +
      " logged as waste" +
      (failed ? ". Stopped early: " + failed : ""),
    async function () {
      var u = await sb.from("batches").upsert(snaps);
      if (u.error) throw u.error;
      if (ids.length) await sb.from("movements").delete().in("id", ids);
    },
  );
}
function V_stock() {
  var cats = ["All"]
    .concat(
      CATS.filter(function (c) {
        return P.some(function (p) {
          return p.category === c;
        });
      }),
    )
    .concat(
      P.map(function (p) {
        return p.category;
      }).filter(function (c, i, a) {
        return CATS.indexOf(c) < 0 && a.indexOf(c) === i;
      }),
    );
  return (
    '<div class="row sp" style="margin-bottom:6px"><h2 style="margin:0">Stock</h2><span class="row"><button class="pri" data-a="go" data-id="count">Count stock</button>' +
    menuBtn() +
    '</span></div><p class="mut" style="margin:-8px 0 10px">Soonest to expire first. Tap a product to sell, use, count, or edit it.</p><div class="stockbar"><input id="q" type="search" aria-label="Search products" placeholder="Search products" value="' +
    esc(q) +
    '"><div class="stockfilters"><select id="cat" aria-label="Category">' +
    cats
      .map(function (c) {
        return (
          '<option value="' +
          esc(c) +
          '"' +
          (c === cat ? " selected" : "") +
          ">" +
          (c === "All" ? "All categories" : esc(c)) +
          "</option>"
        );
      })
      .join("") +
    '</select><select id="stockSupplier" aria-label="Supplier"><option value="All">All suppliers</option>' +
    SU.map(function (s) {
      return (
        "<option value='" +
        s.id +
        "'" +
        (stockSupplier === s.id ? " selected" : "") +
        ">" +
        esc(s.name) +
        "</option>"
      );
    }).join("") +
    '</select><label class="lowonly"><input id="low" type="checkbox"' +
    (low ? " checked" : "") +
    '> Low only</label></div></div><div id="plist"></div>'
  );
}
function plist() {
  var s = q.toLowerCase();
  var l = P.filter(function (p) {
    return (
      (!s || p.name.toLowerCase().indexOf(s) >= 0) &&
      (cat === "All" || p.category === cat) &&
      (stockSupplier === "All" || p.supplier_id === stockSupplier) &&
      (!low || (p.min_qty > 0 && tot(p) <= p.min_qty))
    );
  })
    .map(function (p) {
      return { p: p, b: bs(p) };
    })
    .sort(function (x, y) {
      // In stock first (soonest to expire first), then out-of-stock products by name.
      if (!x.b.length || !y.b.length)
        return x.b.length ? -1 : y.b.length ? 1 : x.p.name.localeCompare(y.p.name);
      var a = x.b[0].exp || "9",
        b = y.b[0].exp || "9";
      return a < b ? -1 : a > b ? 1 : x.p.name.localeCompare(y.p.name);
    });
  $("plist").innerHTML = l.length
    ? l.map(stockRow).join("")
    : '<div class="card mut">' +
      (P.length
        ? "Nothing matches. Clear the search or filters."
        : "No stock yet. Go to Receive to add your first delivery.") +
      "</div>";
}
// One tappable row per product. Actions live on the product page, so the list stays scannable.
function stockRow(x) {
  var p = x.p,
    b = x.b,
    t = tot(p),
    lw = p.min_qty > 0 && t <= p.min_qty,
    d = b.length ? daysOut(p) : null;
  return (
    '<button class="item prow" data-a="prod" data-id="' +
    p.id +
    '"><span class="prow-name"><b>' +
    esc(p.name) +
    '</b><br><span class="mut">' +
    esc(p.category) +
    (p.area ? " · " + esc(p.area) : "") +
    (d !== null ? " · enough for about " + d + " day" + (d === 1 ? "" : "s") : "") +
    '</span></span><span class="row" style="justify-content:flex-end">' +
    (lw ? '<span class="tag r">' + (b.length ? "Low" : "Out") + "</span>" : "") +
    (b.length ? tagFor(b[0]) : !lw ? '<span class="tag">None in stock</span>' : "") +
    '<b class="prow-qty">' +
    num(t) +
    " " +
    esc(p.unit) +
    "</b></span></button>"
  );
}
function V_receive() {
  return (
    '<h2>Receive a delivery</h2><div class="card" style="margin-bottom:14px"><h3 style="margin-top:0">Scan or paste a delivery</h3><p class="mut" style="margin-top:0">Take a photo of the invoice or delivery slip, or paste a list. AI turns it into rows you can check before importing.</p><div class="row" style="margin-bottom:10px"><button class="pri" data-a="scan">Scan invoice photo</button><input id="scanf" type="file" accept="image/*" multiple hidden><span class="mut">Up to 3 pages</span></div><textarea id="aitxt" rows="3" placeholder="Or paste: 2 cases romaine, 15 lb carrots, milk x8 exp 12/2"></textarea><div class="row" style="margin-top:8px"><button data-a="ai">Read pasted text</button></div><div id="aiout" style="margin-top:10px"></div></div><form id="rf" class="card form"><datalist id="pl">' +
    P.map(function (p) {
      return "<option value='" + esc(p.name) + "'>";
    }).join("") +
    '</datalist><label>Product<input name="name" list="pl" required placeholder="Start typing, e.g. Whole milk" autocomplete="off"></label><div id="rfhint" class="mut" style="margin:-4px 0 4px"></div><label>Quantity<input name="qty" type="number" step="any" min="0" required></label><label>Unit<input name="unit" list="ul" required placeholder="lb, case, each…"></label><datalist id="ul"><option>lb</option><option>oz</option><option>kg</option><option>g</option><option>gal</option><option>qt</option><option>L</option><option>each</option><option>case</option><option>dozen</option><option>box</option><option>bag</option><option>bottle</option><option>sleeve</option></datalist><label>Expires<input name="exp" type="date"></label>' +
    (can("costs")
      ? '<label>Cost per unit ($)<input name="cost" type="number" step="0.01" min="0" placeholder="Leave blank to use the usual cost"></label>'
      : "") +
    '<div id="rfnew" class="form" style="display:contents">' +
    (can("costs")
      ? '<label>Sell price per unit ($)<input name="sell" type="number" step="0.01" min="0" placeholder="Optional"></label>'
      : "") +
    '<label>Category<select name="category">' +
    CATS.map(function (c) {
      return "<option>" + c + "</option>";
    }).join("") +
    '</select></label><label>Minimum stock<input name="min" type="number" step="any" min="0" placeholder="Optional"></label></div><label>Supplier (pick or type a new one)<input name="supplier" list="sul" placeholder="Pick or type"><datalist id="sul">' +
    SU.map(function (x) {
      return "<option value='" + esc(x.name) + "'>";
    }).join("") +
    '</datalist></label><div><button class="pri" type="submit">Add delivery</button></div></form>' +
    '<p class="mut">The same product received twice is tracked as two separate batches, each with its own expiry and cost.</p><h3>Import CSV</h3><div class="card"><p class="mut" style="margin-top:0">Columns: name, qty, unit, exp, cost, sell, category, min, supplier. Only name and qty are required.</p><textarea id="csvt" rows="4" placeholder="name,qty,unit,exp,cost,category,min&#10;Romaine,2,case,2026-12-05,18,Produce,1"></textarea><div class="row" style="margin-top:8px"><input id="csvf" type="file" accept=".csv,.txt" style="width:auto"><button class="pri" data-a="imp">Import as new batches</button></div><div id="iout" class="mut"></div></div>'
  );
}
// Shown instead of a form whose product list would be empty.
function needProducts(title, what) {
  return (
    "<h2>" +
    title +
    '</h2><div class="card"><b>Add your products first.</b><p class="mut" style="margin:4px 0 10px">' +
    what +
    '</p><button class="pri" data-a="go" data-id="receive">Receive a delivery</button></div>'
  );
}
function V_waste() {
  if (!P.length)
    return needProducts(
      "Waste",
      "Once you have stock, log what gets thrown away here to see where money leaks.",
    );
  var c = Date.now() - 30 * 864e5,
    w = M.filter(function (m) {
      return m.type === "wasted" && new Date(m.created_at) > c;
    });
  return (
    '<h2>Waste</h2><form id="wf" class="card form"><label>Product<select name="pid">' +
    P.map(function (p) {
      return "<option value='" + p.id + "'>" + esc(p.name) + "</option>";
    }).join("") +
    '</select></label><label>Quantity<input name="qty" type="number" step="any" min="0" required></label><label>Reason<select name="reason">' +
    REASONS.map(function (r) {
      return "<option>" + r + "</option>";
    }).join("") +
    '</select></label><div><button class="pri" type="submit">Log waste</button></div></form><h3>Last 30 days</h3><div class="grid">' +
    (can("costs")
      ? stat(
          money(
            w.reduce(function (a, m) {
              return a + +m.value;
            }, 0),
          ),
          "thrown away",
          w.length ? "var(--red)" : "",
        )
      : "") +
    stat(w.length, "waste records") +
    "</div><h3>Recent</h3>" +
    (w
      .slice(0, 15)
      .map(function (m) {
        return (
          '<div class="item"><span><b>' +
          esc(m.product_name) +
          '</b> <span class="mut">' +
          num(m.qty) +
          " · " +
          esc(m.reason || "") +
          " · " +
          ago(m.created_at) +
          "</span></span>" +
          (can("costs") ? '<span class="tag r">' + money(m.value) + "</span>" : "") +
          "</div>"
        );
      })
      .join("") ||
      '<div class="card mut">No waste logged. Log it as it happens to see where money leaks.</div>')
  );
}
function group(list, key) {
  var o = {};
  list.forEach(function (m) {
    var k = key(m);
    o[k] = (o[k] || 0) + +m.value;
  });
  var ks = Object.keys(o).sort(function (a, b) {
    return o[b] - o[a];
  });
  // More than 6 groups: show the top 5 and fold the rest into "Other", so shares of the total stay true.
  if (ks.length <= 6)
    return ks.map(function (k) {
      return [k, o[k]];
    });
  var other = ks.slice(5).reduce(function (a, k) {
    return a + o[k];
  }, 0);
  return ks
    .slice(0, 5)
    .map(function (k) {
      return [k, o[k]];
    })
    .concat([["Other", other]]);
}
function bars(a, f) {
  f = f || money;
  var mx = a.length ? a[0][1] || 1 : 1;
  return (
    a
      .map(function (x) {
        return (
          '<div class="hb"><div class="row sp"><span>' +
          esc(x[0]) +
          '</span><b class="num">' +
          f(x[1]) +
          '</b></div><div class="bar" style="width:' +
          Math.max(3, (x[1] / mx) * 100) +
          '%"></div></div>'
        );
      })
      .join("") || '<div class="mut">Nothing yet.</div>'
  );
}
function ucost(p) {
  var b = bs(p),
    q = b.reduce(function (a, x) {
      return a + +x.qty;
    }, 0);
  if (q > 0)
    return (
      b.reduce(function (a, x) {
        return a + x.qty * x.cost;
      }, 0) / q
    );
  var m = M.find(function (m) {
    return m.product_id === p.id && m.type === "received" && +m.qty > 0;
  });
  return m ? m.value / m.qty : 0;
}
async function salesImport(text, deduct) {
  var rows = csv(text);
  if (!rows.length) return toast("No rows found.");
  var h = rows[0].map(function (x) {
      return x.toLowerCase().replace(/[^a-z]/g, "");
    }),
    has = h.some(function (x) {
      return /^(name|item|product)/.test(x);
    }),
    ix = function (re, d) {
      var i = h.findIndex(function (x) {
        return re.test(x);
      });
      return has ? i : d;
    };
  var cn = ix(/^(name|item|product)/, 0),
    cq = ix(/^(qty|quantity|sold|units|count)/, 1),
    cp = ix(/^(price|sell)/, 2),
    cd = ix(/^(date|day)/, 3),
    ct = ix(/^time/, -1),
    ok = 0,
    fails = [],
    miss = {};
  toast("Importing sales…");
  for (var i = has ? 1 : 0; i < rows.length; i++) {
    var r = rows[i],
      nm = (r[cn] || "").trim(),
      qty = parseFloat((r[cq] || "").replace(/[^0-9.\-]/g, "")),
      p = P.find(function (z) {
        return z.name.toLowerCase() === nm.toLowerCase();
      });
    if (!nm || !(qty > 0)) continue;
    var dmn = !p
      ? MENU.find(function (d) {
          return d.name.toLowerCase() === nm.toLowerCase();
        })
      : null;
    if (!p && !dmn) {
      miss[nm] = 1;
      continue;
    }
    var pe =
        cp >= 0 && r[cp] ? parseFloat(r[cp].replace(/[^0-9.]/g, "")) : +(p || dmn).sell_price || 0,
      x = { price: pe || 0, noload: true };
    if (cd >= 0 && /^\d{4}-\d{2}-\d{2}/.test(r[cd] || "")) {
      var mt = (r[cd].match(/[ T](\d{1,2}:\d{2})/) || [])[1] || (ct >= 0 ? r[ct] : "");
      x.created_at = wh(r[cd].slice(0, 10), mt);
    }
    try {
      if (dmn)
        await sellDish(
          dmn,
          qty,
          pe || 0,
          x.created_at ? { created_at: x.created_at } : {},
          deduct,
          true,
        );
      else if (deduct) await take(p, qty, "sold", null, x);
      else await logSale(p, qty, "sold", x, false);
      ok++;
    } catch (e) {
      fails.push(nm + ": " + (e.message || "failed"));
    }
  }
  await load();
  var ms = Object.keys(miss);
  toast(
    importSummary(
      ok,
      "sale",
      fails,
      ms.length ? ". Not in your stock list: " + ms.slice(0, 4).join(", ") : "",
    ),
  );
}
function range() {
  var n = Date.now();
  if (per === "30") return { a: n - 30 * 864e5, b: n + 1, pa: n - 60 * 864e5, pb: n - 30 * 864e5 };
  if (per === "ALL") return { a: 0, b: n + 1, pa: 0, pb: 0 };
  if (per.indexOf("Y:") === 0) {
    var yr = +per.slice(2);
    return {
      a: new Date(yr, 0, 1).getTime(),
      b: new Date(yr + 1, 0, 1).getTime(),
      pa: new Date(yr - 1, 0, 1).getTime(),
      pb: new Date(yr, 0, 1).getTime(),
    };
  }
  var y = +per.slice(0, 4),
    m = +per.slice(5) - 1;
  return {
    a: new Date(y, m, 1).getTime(),
    b: new Date(y, m + 1, 1).getTime(),
    pa: new Date(y, m - 1, 1).getTime(),
    pb: new Date(y, m, 1).getTime(),
  };
}
function tot2(type, fld, a, b) {
  return M.filter(function (m) {
    var t = new Date(m.created_at).getTime();
    return m.type === type && t >= a && t < b;
  }).reduce(function (s, m) {
    return s + +(m[fld] || 0);
  }, 0);
}
function delta(c, p, good) {
  if (!p) return "";
  var d = Math.round(((c - p) / Math.abs(p)) * 100);
  if (!d) return " · same as prior";
  return (
    '<span style="color:' +
    (d > 0 === good ? "var(--sage2)" : "var(--red)") +
    ';font-weight:600"> ' +
    (d > 0 ? "▲ " : "▼ ") +
    Math.abs(d) +
    "% vs prior</span>"
  );
}
function statsP(a, b) {
  var o = {};
  P.forEach(function (p) {
    o[p.id] = { p: p, sold: 0, used: 0, rev: 0, cogs: 0, waste: 0, wq: 0 };
  });
  M.forEach(function (m) {
    var r = o[m.product_id],
      t = new Date(m.created_at).getTime();
    if (!r || t < a || t >= b) return;
    if (m.type === "sold") {
      r.sold += +m.qty;
      r.rev += +m.revenue;
      r.cogs += +m.value;
    }
    if (m.type === "used") r.used += +m.qty;
    if (m.type === "wasted") {
      r.waste += +m.value;
      r.wq += +m.qty;
    }
  });
  return Object.keys(o).map(function (k) {
    var r = o[k];
    r.profit = r.rev - r.cogs - r.waste;
    return r;
  });
}
function V_insights() {
  var R = range(),
    a = R.a,
    b = R.b,
    S = statsP(a, b),
    lab = {
      received: "Received",
      sold: "Sold",
      used: "Used",
      wasted: "Wasted",
      adjusted: "Adjusted",
    };
  var rev = tot2("sold", "revenue", a, b),
    cogs = tot2("sold", "value", a, b),
    wst = tot2("wasted", "value", a, b),
    spend = tot2("received", "value", a, b),
    gp = rev - cogs,
    net = gp - wst;
  var prv = tot2("sold", "revenue", R.pa, R.pb),
    pw = tot2("wasted", "value", R.pa, R.pb),
    pn = prv - tot2("sold", "value", R.pa, R.pb) - pw;
  var mo = [];
  for (var i = 0; i < 12; i++) {
    var d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    mo.push([
      d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2),
      d.toLocaleString("en-US", { month: "long", year: "numeric" }),
    ]);
  }
  var yrs = [0, 1, 2, 3]
      .map(function (k) {
        var y = new Date().getFullYear() - k;
        return (
          '<option value="Y:' +
          y +
          '"' +
          (per === "Y:" + y ? " selected" : "") +
          ">" +
          y +
          "</option>"
        );
      })
      .join(""),
    opts =
      '<option value="30"' +
      (per === "30" ? " selected" : "") +
      '>Last 30 days</option><option value="ALL"' +
      (per === "ALL" ? " selected" : "") +
      '>All time</option><optgroup label="Years">' +
      yrs +
      '</optgroup><optgroup label="Months">' +
      mo
        .map(function (x) {
          return (
            '<option value="' +
            x[0] +
            '"' +
            (per === x[0] ? " selected" : "") +
            ">" +
            x[1] +
            "</option>"
          );
        })
        .join("") +
      "</optgroup>";
  var hs = S.some(function (r) {
      return r.sold > 0;
    }),
    qf = function (r) {
      return hs ? r.sold : r.used;
    };
  var top = S.filter(function (r) {
    return qf(r) > 0;
  })
    .sort(function (x, y) {
      return qf(y) - qf(x);
    })
    .slice(0, 6)
    .map(function (r) {
      return [r.p.name, qf(r)];
    });
  var earn = S.filter(function (r) {
    return r.profit > 0;
  })
    .sort(function (x, y) {
      return y.profit - x.profit;
    })
    .slice(0, 6)
    .map(function (r) {
      return [r.p.name, r.profit];
    });
  var lose = S.filter(function (r) {
    return r.profit < 0;
  })
    .sort(function (x, y) {
      return x.profit - y.profit;
    })
    .slice(0, 6);
  var w = M.filter(function (m) {
    var t = new Date(m.created_at).getTime();
    return m.type === "wasted" && t >= a && t < b;
  });
  var a2 =
      a ||
      Math.min.apply(
        null,
        M.map(function (m) {
          return new Date(m.created_at).getTime();
        }).concat([Date.now()]),
      ),
    e2 = Math.min(b, Date.now() + 1),
    nb = Math.max(1, Math.min(31, Math.ceil((e2 - a2) / 864e5))),
    wd = (e2 - a2) / nb,
    bk = [],
    bc = [],
    bw = [];
  for (var j = 0; j < nb; j++) {
    bk.push(0);
    bc.push(0);
    bw.push(0);
  }
  M.forEach(function (m) {
    var t = new Date(m.created_at).getTime();
    if ((m.type === "sold" || m.type === "wasted") && t >= a2 && t < e2) {
      var k = Math.min(nb - 1, Math.floor((t - a2) / wd));
      if (m.type === "sold") {
        bk[k] += +m.revenue;
        bc[k] += +m.value;
      } else bw[k] += +m.value;
    }
  });
  var bp = bk.map(function (v, i) {
    return v - bc[i] - bw[i];
  });
  var pr = P.filter(function (p) {
    return +p.sell_price > 0;
  })
    .map(function (p) {
      var k = ucost(p),
        mg = p.sell_price - k;
      return { p: p, k: k, mg: mg, pc: mg / p.sell_price };
    })
    .sort(function (x, y) {
      return y.pc - x.pc;
    });
  var ss = S.filter(function (r) {
      return r.sold > 0 && +r.p.sell_price > 0;
    }).map(function (r) {
      return { r: r, um: (r.rev - r.cogs) / r.sold };
    }),
    avgU = ss.length
      ? ss.reduce(function (x, y) {
          return x + y.r.sold;
        }, 0) / ss.length
      : 0,
    avgM = ss.length
      ? ss.reduce(function (x, y) {
          return x + y.um;
        }, 0) / ss.length
      : 0,
    quad = { Stars: [], Plowhorses: [], Puzzles: [], Dogs: [] },
    tip = {
      Stars: "Popular and profitable. Keep them stocked and visible.",
      Plowhorses: "Popular but thin margin. Raise the price a little or cut the cost.",
      Puzzles: "Great margin, low sales. Promote or bundle them.",
      Dogs: "Low sales and low margin. Consider dropping them.",
    },
    acts = [],
    rv = {};
  ss.forEach(function (x) {
    quad[
      x.r.sold >= avgU ? (x.um >= avgM ? "Stars" : "Plowhorses") : x.um >= avgM ? "Puzzles" : "Dogs"
    ].push(x.r.p.name);
  });
  M.forEach(function (m) {
    var t = new Date(m.created_at).getTime();
    if (m.type === "received" && t >= a && t < b)
      rv[m.product_id] = (rv[m.product_id] || 0) + +m.value;
  });
  S.forEach(function (r) {
    var rr = rv[r.p.id] || 0;
    if (rr > 0 && r.waste >= 5 && r.waste / rr >= 0.15)
      acts.push([
        "r",
        "Order less " + r.p.name,
        "You threw away " +
          money(r.waste) +
          ", about " +
          Math.round((r.waste / rr) * 100) +
          "% of what you bought. Cut the order size or order more often.",
      ]);
  });
  ss.filter(function (x) {
    return x.r.sold >= avgU && x.um < avgM;
  })
    .sort(function (x, y) {
      return y.r.sold - x.r.sold;
    })
    .slice(0, 2)
    .forEach(function (x) {
      acts.push([
        "g",
        "Raise the price of " + x.r.p.name,
        "It sells well but earns only " +
          money(x.um) +
          " per " +
          x.r.p.unit +
          ". A 5% increase adds about " +
          money(x.r.rev * 0.05) +
          " this period.",
      ]);
    });
  priceInfo()
    .filter(function (x) {
      return x.ch >= 0.1;
    })
    .slice(0, 2)
    .forEach(function (x) {
      acts.push([
        "r",
        "Check " + x.p.name + " pricing",
        "Cost per " +
          x.p.unit +
          " rose " +
          Math.round(x.ch * 100) +
          "% on the last delivery. Ask another supplier for a quote.",
      ]);
    });
  var HM = heatmap(a, b),
    c30 = Date.now() - 30 * 864e5,
    hist =
      M.length &&
      Date.now() -
        Math.min.apply(
          null,
          M.map(function (m) {
            return new Date(m.created_at).getTime();
          }),
        ) >
        30 * 864e5;
  HM.tips.forEach(function (x) {
    acts.push(["g", x[0], x[1]]);
  });
  var slow = P.map(function (p) {
      return {
        p: p,
        v: tot(p) * ucost(p),
        act: M.some(function (m) {
          return (
            m.product_id === p.id &&
            (m.type === "sold" || m.type === "used" || m.type === "wasted") &&
            new Date(m.created_at).getTime() > c30
          );
        }),
      };
    })
      .filter(function (x) {
        return x.v > 0 && !x.act;
      })
      .sort(function (x, y) {
        return y.v - x.v;
      })
      .slice(0, 6),
    slowTot = slow.reduce(function (x, y) {
      return x + y.v;
    }, 0);
  if (hist && slow.length)
    acts.push([
      "g",
      "Cash tied up in slow stock: " + money(slowTot),
      "Nothing has sold, been used, or been thrown away in 30 days for " +
        slow
          .slice(0, 3)
          .map(function (x) {
            return x.p.name;
          })
          .join(", ") +
        ". Pause reordering, run a promotion, or ask the supplier to take it back.",
    ]);
  var tp = group(
      M.filter(function (m) {
        var t = new Date(m.created_at).getTime();
        return m.type === "received" && t >= a && t < b;
      }),
      function (m) {
        return m.reason || "No supplier";
      },
    ),
    tps = tp.reduce(function (x, y) {
      return x + y[1];
    }, 0);
  if (tp.length > 1 && tp[0][1] / tps > 0.6)
    acts.push([
      "g",
      Math.round((tp[0][1] / tps) * 100) + "% of your purchasing is with " + tp[0][0],
      "That is leverage and risk. Ask for a volume discount, and line up a backup supplier for your top items.",
    ]);
  var split_h =
    rev > 0
      ? '<div class="card" style="margin-top:12px"><h3 style="margin-top:0">Where each dollar of sales goes</h3><div style="display:flex;height:22px;border-radius:6px;overflow:hidden">' +
        [
          [cogs, "var(--gold)"],
          [wst, "var(--red)"],
          [Math.max(0, net), "var(--sage)"],
        ]
          .map(function (x) {
            return (
              '<div style="width:' +
              Math.max(0, (x[0] / rev) * 100) +
              "%;background:" +
              x[1] +
              '"></div>'
            );
          })
          .join("") +
        '</div><div class="row mut" style="margin-top:8px;gap:16px"><span style="color:var(--gold)">■ Ingredients ' +
        Math.round((cogs / rev) * 100) +
        '¢</span><span style="color:var(--red)">■ Waste ' +
        Math.round((wst / rev) * 100) +
        '¢</span><span style="color:var(--sage2)">■ Left over ' +
        Math.round((net / rev) * 100) +
        '¢</span></div><div class="mut">Before labor, rent, and other costs.</div></div>'
      : "";
  var ai_h =
    '<div class="card" style="margin-top:12px"><div class="row sp"><span><b>AI recommendations</b><br><span class="mut">Specific ideas based on your own numbers</span></span><button class="pri" data-a="insai">Analyze my business</button></div><div id="aiins" style="margin-top:10px">' +
    aiCached() +
    "</div></div>";
  var pcr = priceInfo().filter(function (x) {
      return x.ch >= 0.1;
    }),
    creepAmt = pcr.reduce(function (x, y) {
      return x + (y.last - y.prev) * y.q;
    }, 0),
    reprice = ss
      .filter(function (x) {
        return x.r.sold >= avgU && x.um < avgM;
      })
      .sort(function (x, y) {
        return y.r.rev - x.r.rev;
      })
      .slice(0, 3),
    repAmt = reprice.reduce(function (x, y) {
      return x + y.r.rev * 0.05;
    }, 0);
  var sv = [
      [
        "Waste you can likely avoid",
        wst * 0.3,
        "Cutting waste by about 30%: order smaller, rotate stock, prep to demand.",
      ],
      [
        "Supplier price increases",
        creepAmt,
        "Extra paid on the last delivery compared with the one before. Negotiate or switch.",
      ],
      [
        "Small price increases on top sellers",
        repAmt,
        "A 5% price rise on popular items with below-average margin.",
      ],
    ].filter(function (x) {
      return x[1] >= 1;
    }),
    svT = sv.reduce(function (x, y) {
      return x + y[1];
    }, 0);
  var sav_h =
    '<div class="card" style="margin-top:12px;border-left:4px solid var(--sage)"><div class="row sp"><span><span class="mut">ESTIMATED SAVINGS (ASSUMPTION-BASED)</span><div style="font-size:34px;font-weight:700;line-height:1.2;color:var(--sage2)">' +
    money(svT) +
    "</div></span>" +
    (hist && slowTot > 0
      ? '<span class="tag g">+ ' + money(slowTot) + " cash tied up in slow stock</span>"
      : "") +
    "</div>" +
    (sv.length
      ? sv
          .map(function (x) {
            return (
              '<div style="margin-top:10px"><div class="row sp"><span>' +
              x[0] +
              "</span><b>" +
              money(x[1]) +
              '</b></div><div class="bar" style="width:' +
              Math.max(3, (x[1] / svT) * 100) +
              '%"></div><div class="mut">' +
              x[2] +
              "</div></div>"
            );
          })
          .join("")
      : '<p class="mut" style="margin:8px 0 0">Log deliveries, sales, and waste for a few weeks and your savings opportunities appear here.</p>') +
    '<div class="mut" style="margin-top:10px">Estimates from your logged data, not guarantees.</div></div>';
  var wtop = group(w, function (m) {
      return m.product_name;
    }),
    wsum = wtop.reduce(function (x, y) {
      return x + y[1];
    }, 0),
    w3 = wtop.slice(0, 3).reduce(function (x, y) {
      return x + y[1];
    }, 0),
    tk_w =
      wtop.length >= 3 && wsum > 0
        ? "Three products account for " +
          Math.round((w3 / wsum) * 100) +
          "% of your recorded waste cost: " +
          wtop
            .slice(0, 3)
            .map(function (x) {
              return x[0];
            })
            .join(", ") +
          "."
        : wtop.length
          ? "Recorded waste cost: " + money(wsum) + "."
          : "No waste recorded in this period.",
    tk_s =
      prv > 0 && rev > 0
        ? "Sales are " +
          Math.abs(Math.round(((rev - prv) / prv) * 100)) +
          "% " +
          (rev >= prv ? "higher" : "lower") +
          " than the previous period."
        : rev > 0
          ? "Sales this period: " + money(rev) + "."
          : "";
  var kc = function (t, c) {
    return '<div class="card"><h3 style="margin-top:0">' + t + "</h3>" + c + "</div>";
  };
  var key_h =
    '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));margin-top:14px">' +
    kc(
      "Sales and profit",
      rev > 0
        ? '<p style="margin:0 0 8px"><b>' + esc(tk_s) + "</b></p>" + lineChart(bk, bp)
        : '<div class="mut">Appears once sales are logged.</div>',
    ) +
    kc(
      "Where waste cost comes from",
      '<p style="margin:0 0 8px"><b>' + esc(tk_w) + "</b></p>" + bars(wtop.slice(0, 5)),
    ) +
    "</div>";
  var us = S.filter(function (r) {
      return r.sold + r.used + r.wq > 0;
    })
      .sort(function (x, y) {
        return y.sold + y.used + y.wq - (x.sold + x.used + x.wq);
      })
      .slice(0, 6),
    usage_h = us.length
      ? us
          .map(function (r) {
            var t = r.sold + r.used + r.wq;
            return (
              '<div style="margin-bottom:10px"><div class="row sp"><span>' +
              esc(r.p.name) +
              '</span><span class="mut">' +
              num(t) +
              " " +
              esc(r.p.unit) +
              '</span></div><div class="seg"><div title="Sold" style="width:' +
              (r.sold / t) * 100 +
              '%;background:var(--c1)"></div><div title="Used" style="width:' +
              (r.used / t) * 100 +
              '%;background:var(--c2)"></div><div title="Wasted" style="width:' +
              (r.wq / t) * 100 +
              '%;background:var(--c3)"></div></div></div>'
            );
          })
          .join("") +
        '<div class="legend"><span><i style="background:var(--c1)"></i>Sold</span><span><i style="background:var(--c2)"></i>Used in dishes and prep</span><span><i style="background:var(--c3)"></i>Wasted</span></div>'
      : '<div class="mut">Appears once you log sales, usage, or waste.</div>';
  var dh = menuStats(a, b).sort(function (x, y) {
    return y.rev - y.cogs - (x.rev - x.cogs);
  });
  dh.filter(function (d) {
    return d.sold > 0 && d.rev > 0 && (d.rev - d.cogs) / d.rev < 0.3;
  })
    .slice(0, 2)
    .forEach(function (d) {
      acts.push([
        "g",
        "Reprice or re-cost " + d.name,
        "Margin is only " +
          Math.round(((d.rev - d.cogs) / d.rev) * 100) +
          "%. Raise the price, shrink the portion, or find a cheaper ingredient.",
      ]);
    });
  var dish_h = dh.length
    ? "<h3>Menu items</h3>" +
      dh
        .map(function (d) {
          var pf = d.rev - d.cogs,
            pc = d.rev ? pf / d.rev : 0;
          return (
            '<div class="item"><span><b>' +
            esc(d.name) +
            '</b><br><span class="mut">' +
            num(d.sold) +
            " sold · " +
            money(d.rev) +
            " revenue · " +
            money(d.cogs) +
            ' ingredient cost</span></span><span class="tag ' +
            (pc < 0 ? "r" : pc < 0.3 ? "g" : "") +
            '">' +
            money(pf) +
            " profit · " +
            Math.round(pc * 100) +
            "%</span></div>"
          );
        })
        .join("")
    : "";
  var acts_h = acts.length
    ? acts
        .slice(0, 6)
        .map(function (x) {
          return (
            '<div class="item" style="border-left:4px solid ' +
            (x[0] === "r" ? "var(--red)" : "var(--gold)") +
            '"><span><b>' +
            esc(x[1]) +
            '</b><br><span class="mut">' +
            esc(x[2]) +
            "</span></span></div>"
          );
        })
        .join("")
    : '<div class="card mut">No action items yet. After a few weeks of deliveries, sales, and waste, specific recommendations appear here.</div>';
  var me_h =
    ss.length >= 4
      ? '<h3>Menu engineering</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' +
        Object.keys(quad)
          .map(function (k) {
            return (
              '<div class="card"><b>' +
              k +
              '</b> <span class="mut">(' +
              quad[k].length +
              ')</span><p class="mut" style="margin:4px 0 8px">' +
              tip[k] +
              "</p>" +
              (quad[k].slice(0, 6).map(esc).join(", ") || '<span class="mut">None</span>') +
              "</div>"
            );
          })
          .join("") +
        "</div>"
      : "";
  var hd = function (t) {
      return '<h3 style="margin-top:0">' + t + "</h3>";
    },
    // A chart card: the title says what it shows, the line under it says what it means (people recall a
    // chart's title and message more than anything else in it).
    card = function (t, c, msg) {
      return (
        '<div class="card">' +
        hd(t) +
        (msg ? '<p class="takeaway">' + esc(msg) + "</p>" : "") +
        c +
        "</div>"
      );
    };
  // Findings are needed for the Summary's top 3 and the To do tab count (and the Mark done buttons use FIND).
  var F = FIN.findings({ P: P, B: B, M: M, now: Date.now() });
  FIND = F.items;
  var openF = F.items.filter(function (x) {
    var d = DEC.find(function (z) {
      return z.key === x.key;
    });
    return !d || d.status === "open" || d.status === "testing";
  });
  var tabs = [
      ["summary", "Summary"],
      ["month", "Month end"],
      ["todo", "To do"],
      ["charts", "Charts"],
      ["menu", "Menu & prices"],
      ["history", "History"],
    ],
    tab = tabs.some(function (t) {
      return t[0] === itab;
    })
      ? itab
      : "summary";
  var head =
    '<div class="row sp" style="margin-bottom:10px"><h2 style="margin:0">Business decisions</h2><span class="row"><select id="per" style="width:auto">' +
    opts +
    '</select><button data-a="expm">Export CSV</button></span></div>' +
    '<div class="tabs">' +
    tabs
      .map(function (t) {
        return (
          '<button data-a="itab" data-id="' +
          t[0] +
          '"' +
          (t[0] === tab ? ' class="on"' : "") +
          ">" +
          t[1] +
          (t[0] === "todo" && openF.length
            ? ' <span class="tag r">' + openF.length + "</span>"
            : "") +
          "</button>"
        );
      })
      .join("") +
    "</div>";
  var noSales = rev
    ? ""
    : '<div class="card mut" style="margin-bottom:12px">No sales logged for this period. Log them in the Sales tab or import them from your POS to see revenue and profit.</div>';
  var stats =
    '<div class="grid">' +
    stat(money(rev), "Revenue" + delta(rev, prv, true)) +
    stat(
      rev ? Math.round((cogs / rev) * 100) + "%" : "–",
      "Food cost · " + money(cogs) + " of ingredients",
      rev && cogs / rev > 0.35 ? "var(--gold)" : "",
    ) +
    stat(money(wst), "Waste" + delta(wst, pw, false), wst ? "var(--red)" : "") +
    stat(money(net), "Profit after waste" + delta(net, pn, true), net < 0 ? "var(--red)" : "") +
    "</div>";
  var body;
  if (tab === "summary") {
    var col = { High: "var(--red)", Medium: "var(--gold)", Low: "var(--mut)" };
    body =
      noSales +
      stats +
      "<h3>Top things to act on</h3>" +
      (openF.length
        ? openF
            .slice(0, 3)
            .map(function (x) {
              return (
                '<div class="item" style="border-left:4px solid ' +
                col[x.pri] +
                '"><span><b>' +
                esc(x.title) +
                '</b><br><span class="mut">' +
                esc(x.what) +
                "</span></span>" +
                (x.impact.amt != null
                  ? '<span class="tag">' + FIN.$(x.impact.amt) + "</span>"
                  : "") +
                "</div>"
              );
            })
            .join("") +
          '<button data-a="itab" data-id="todo">' +
          (openF.length > 3
            ? "See all " + openF.length + " and the evidence"
            : "See the evidence and mark done") +
          "</button>"
        : '<div class="card" style="border-left:4px solid var(--sage)"><b>Nothing needs attention.</b> <span class="mut">Your recorded data shows no problems right now.</span></div>') +
      sav_h +
      key_h;
  } else if (tab === "month") {
    body = monthTab();
  } else if (tab === "todo") {
    body = dcHtml() + "<h3>More ideas</h3>" + acts_h + ai_h;
  } else if (tab === "charts") {
    var share = function (a) {
        var t = a.reduce(function (x, y) {
          return x + y[1];
        }, 0);
        return t ? Math.round((a[0][1] / t) * 100) : 0;
      },
      wcat = group(w, function (m) {
        return (prod(m.product_id) || {}).category || "Other";
      }),
      wprod = group(w, function (m) {
        return m.product_name;
      }),
      peakI = bk.reduce(function (x, v, i) {
        return v > bk[x] ? i : x;
      }, 0),
      wasteShare = us
        .map(function (r) {
          var t = r.sold + r.used + r.wq;
          return { n: r.p.name, s: t ? r.wq / t : 0 };
        })
        .sort(function (x, y) {
          return y.s - x.s;
        })[0];
    var mf = FIN.missingFood(M, P, MING, Date.now()),
      missing_h = !mf.counted
        ? '<div class="mut">Count your shelves (Stock, Count) and Stockwatch shows what went missing: food that should be there after every delivery, sale and logged waste, but isn&#39;t.</div>'
        : !mf.items.length
          ? '<div class="mut">Nothing went missing in your counts in the last 30 days.</div>'
          : (mf.recorded
              ? ""
              : '<p class="mut">Sales and prep use aren&#39;t being recorded yet, so food that was used shows up as missing. Connect Square or log sales for a true picture.</p>') +
            mf.items
              .slice(0, 5)
              .map(function (x) {
                return (
                  '<div class="hb mrow"><div class="row sp"><span><b>' +
                  esc(x.name) +
                  '</b> <span class="mut num">' +
                  num(x.qty) +
                  " " +
                  esc(x.unit) +
                  '</span></span><b class="num">' +
                  money(x.value) +
                  '</b></div><div class="bar" style="background:var(--c3);width:' +
                  Math.max(3, (x.value / mf.items[0].value) * 100) +
                  '%"></div><div class="row sp" style="margin-top:6px"><span class="mut">' +
                  esc(x.hint) +
                  '</span><button data-a="prod" data-id="' +
                  esc(x.id) +
                  '">Open</button></div></div>'
                );
              })
              .join("") +
            '<details class="mhow"><summary>How this is worked out</summary><p>Each count compares what&#39;s on the shelf with what should be there after every recorded delivery, sale (including recipe use from Square), prep use and logged waste. The gap, minus anything counts found extra, is shown here for the last 30 days. Common causes: bigger portions than the recipe, unlogged waste or staff meals, sales not rung up, short deliveries, or theft.</p></details>';
    body =
      noSales +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">' +
      card(
        "Missing food",
        missing_h,
        mf.items.length
          ? money(mf.total) +
              " of food went missing in 30 days" +
              (mf.pctOfSales != null ? " (" + mf.pctOfSales + " points of food cost)." : ".")
          : "",
      ) +
      card(
        "Where your sales dollars go",
        rev > 0
          ? waterfall(rev, cogs, wst)
          : '<div class="mut">Appears once sales are logged.</div>',
        rev > 0
          ? "You keep " +
              Math.round(((rev - cogs - wst) / rev) * 100) +
              "¢ of every sales dollar after ingredients and waste."
          : "",
      ) +
      card(
        "Sales and profit trend",
        rev > 0 ? lineChart(bk, bp, a2, wd) : '<div class="mut">Appears once sales are logged.</div>',
        rev > 0
          ? "Best day: " +
              new Date(a2 + peakI * wd).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              }) +
              ", " +
              money(bk[peakI]) +
              " in sales."
          : "",
      ) +
      card("Busy hours", HM.html, HM.tips.length ? HM.tips[0][0] + "." : "") +
      card(
        "Where each product goes",
        usage_h,
        wasteShare && wasteShare.s > 0
          ? wasteShare.n + ": " + Math.round(wasteShare.s * 100) + "% ends up in the trash."
          : "",
      ) +
      card(
        "Waste by category",
        shareBars(wcat),
        wcat.length ? wcat[0][0] + " is " + share(wcat) + "% of what you throw away." : "",
      ) +
      card(
        "Where purchasing money goes",
        shareBars(tp),
        tp.length ? share(tp) + "% of your purchasing goes to " + tp[0][0] + "." : "",
      ) +
      card(
        "Making the most money",
        bars(earn),
        earn.length ? earn[0][0] + " earns the most: " + money(earn[0][1]) + " profit." : "",
      ) +
      card(
        "Cash tied up in slow stock",
        hist
          ? slow.length
            ? bars(
                slow.map(function (x) {
                  return [x.p.name, x.v];
                }),
              )
            : '<div class="mut">No slow stock. Everything is moving.</div>'
          : '<div class="mut">Appears after 30 days of history.</div>',
        hist && slow.length ? money(slowTot) + " is sitting on shelves, untouched for 30 days." : "",
      ) +
      card(
        "Costliest waste",
        bars(wprod),
        wprod.length && wprod[0][0] !== "Other"
          ? wprod[0][0] + " cost the most to throw away: " + money(wprod[0][1]) + "."
          : "",
      ) +
      card(
        "Losing money",
        lose.length
          ? lose
              .map(function (r) {
                return (
                  '<div class="row sp" style="margin-bottom:8px"><span>' +
                  esc(r.p.name) +
                  '</span><span class="tag r">' +
                  money(r.profit) +
                  "</span></div>"
                );
              })
              .join("")
          : '<div class="mut">No products are losing money.</div>',
      ) +
      "</div>";
  } else if (tab === "menu") {
    body =
      priceFixCard() +
      (dish_h || "") +
      (me_h || "") +
      "<h3>Price vs cost</h3>" +
      (pr
        .map(function (r) {
          return (
            '<div class="item"><span><b>' +
            esc(r.p.name) +
            '</b><br><span class="mut">Cost ' +
            money(r.k) +
            " · Sells " +
            money(r.p.sell_price) +
            " per " +
            esc(r.p.unit) +
            '</span></span><span class="tag ' +
            (r.pc < 0 ? "r" : r.pc < 0.3 ? "g" : "") +
            '">' +
            money(r.mg) +
            " margin · " +
            Math.round(r.pc * 100) +
            "%</span></div>"
          );
        })
        .join("") ||
        '<div class="card mut">Add sell prices (Stock, then tap a product, then Edit) to see margins.</div>');
  } else {
    body =
      decHist() +
      "<h3>History</h3>" +
      (M.filter(function (m) {
        var t = new Date(m.created_at).getTime();
        return t >= a && t < b;
      })
        .slice(0, 60)
        .map(function (m) {
          return (
            '<div class="item"><span><b>' +
            esc(m.product_name) +
            '</b> <span class="mut">' +
            lab[m.type] +
            " " +
            num(m.qty) +
            (m.reason ? " · " + esc(m.reason) : "") +
            (whoDid(m) ? " · by " + esc(whoDid(m)) : "") +
            '</span></span><span class="mut">' +
            (+m.revenue ? money(m.revenue) + " · " : "") +
            ago(m.created_at) +
            "</span></div>"
          );
        })
        .join("") || '<div class="card mut">Nothing recorded in this period.</div>');
  }
  return head + body;
}
function V_sales() {
  if (!P.length && !MENU.length)
    return needProducts(
      "Sales",
      "Sales are matched to your products, so add what you stock before logging or importing sales.",
    );
  var td = ld(),
    r = M.filter(function (m) {
      return m.type === "sold" || m.type === "used";
    }).slice(0, 20);
  return (
    '<div class="row sp" style="margin-bottom:12px"><h2 style="margin:0">Sales</h2>' +
    menuBtn() +
    // What a café sells most is its menu, so menu items come first; then products A–Z.
    '</div><form id="sf" class="card form"><label>What sold<select name="pid">' +
    (MENU.length ? '<optgroup label="Menu items">' + menuOpts() + "</optgroup>" : "") +
    '<optgroup label="Products">' +
    P.slice()
      .sort(function (a, b) {
        return a.name.localeCompare(b.name);
      })
      .map(function (p) {
        return "<option value='" + p.id + "'>" + esc(p.name) + "</option>";
      })
      .join("") +
    "</optgroup>" +
    '</select></label><label>Type<select name="type"><option value="sold">Sold</option><option value="used">Used in kitchen (no sale)</option></select></label><label>Quantity<input name="qty" type="number" step="any" min="0" required></label><label>Price each ($)<input name="price" type="number" step="0.01" min="0" placeholder="Uses product price" value="' +
    (function () {
      var first = MENU.length ? MENU[0] : P[0];
      return first && +first.sell_price ? first.sell_price : "";
    })() +
    '"></label><label>Date<input name="date" type="date" value="' +
    td +
    '"></label><label class="row" style="font-weight:500"><input name="deduct" type="checkbox" checked style="width:auto"> Remove from stock</label><div><button class="pri" type="submit">Log it</button></div></form>' +
    '<h3>Paste sales (AI)</h3><div class="card"><p class="mut" style="margin-top:0">Paste a POS summary, a daily sales list, or notes. AI reads it and you confirm every row before anything is saved.</p><textarea id="ast" rows="4" placeholder="Latte x 42, Croissant 18 @ 3.75, Cold brew 9"></textarea><div class="row" style="margin-top:8px"><button class="pri" data-a="asread">Read with AI</button></div><div id="asout" style="margin-top:10px"></div></div><h3>Import sales (CSV)</h3><div class="card"><p class="mut" style="margin-top:0">Export sales from your POS or spreadsheet. Columns: name, qty, price (each, optional), date (YYYY-MM-DD, optionally with a time like 2026-11-20 14:35, or a separate time column). Times unlock the busy-hours view. Names must match your stock list. Leave "remove from stock" off when importing past sales that stock counts already reflect.</p><textarea id="st" rows="4" placeholder="name,qty,price,date&#10;Croissants,14,3.75,2026-11-20"></textarea><div class="row" style="margin-top:8px"><input id="sf2" type="file" accept=".csv,.txt" style="width:auto"><label class="row" style="font-weight:500;margin:0"><input id="sded" type="checkbox" style="width:auto"> Also remove from stock</label><button class="pri" data-a="simp">Import sales</button></div></div>' +
    "<h3>Recent</h3>" +
    (r
      .map(function (m) {
        return (
          '<div class="item"><span><b>' +
          esc(m.product_name) +
          '</b> <span class="mut">' +
          (m.type === "sold" ? "Sold " : "Used ") +
          num(m.qty) +
          " · " +
          ago(m.created_at) +
          "</span></span>" +
          '<span class="row">' +
          (m.type === "sold" && ROLE === "owner"
            ? '<span class="tag">' + money(m.revenue) + "</span>"
            : "") +
          fixBtn(m) +
          "</span></div>"
        );
      })
      .join("") || '<div class="card mut">No sales logged yet.</div>')
  );
}
async function undoable(p, msg, run) {
  var sn = bs(p).map(function (b) {
    return Object.assign({}, b);
  });
  await run();
  var mid = take.last,
    qid = take.queued;
  await refresh();
  if (qid)
    // Saved offline and not sent yet: undo just takes it back off this phone.
    return toast(msg() + " · saved on this phone", async function () {
      unqueue(qid);
      B = B.filter(function (b) {
        return b.product_id !== p.id;
      }).concat(sn);
      M = M.filter(function (m) {
        return m.id !== qid;
      });
      saveSnapshot();
    });
  toast(msg(), async function () {
    var u = await sb.from("batches").upsert(sn);
    if (u.error) throw u.error;
    if (mid) await sb.from("movements").delete().eq("id", mid);
  });
}
function sellP(p, n, pr) {
  return undoable(
    p,
    function () {
      return (
        "Sold " +
        n +
        " " +
        p.unit +
        " of " +
        p.name +
        cmoney(n * pr, " · ") +
        (pr || !can("costs") ? "" : " · no sell price set")
      );
    },
    function () {
      return take(p, n, "sold", null, { price: pr, noload: true });
    },
  );
}
function wasteP(p, n, why) {
  var v = 0;
  return undoable(
    p,
    function () {
      return (
        "Threw away " + n + " " + p.unit + " of " + p.name + cmoney(v, " · ", " logged as waste")
      );
    },
    async function () {
      await take(p, n, "wasted", why, { noload: true });
      v = take.val;
    },
  );
}
function editP(p) {
  var nm = SU.map(function (x) {
      return x.name;
    }),
    cur =
      (
        SU.find(function (x) {
          return x.id === p.supplier_id;
        }) || {}
      ).name || "None";
  ask(
    "Edit " + p.name,
    [
      { k: "name", l: "Name", v: p.name },
      {
        k: "category",
        l: "Category",
        options: CATS.concat(CATS.indexOf(p.category) < 0 ? [p.category] : []),
        v: p.category,
      },
      { k: "unit", l: "Unit", v: p.unit },
      { k: "supplier", l: "Supplier", options: ["None"].concat(nm), v: cur },
      { k: "min_qty", l: "Minimum stock (reorder alert)", t: "number", v: p.min_qty },
      { k: "sell_price", l: "Sell price per unit ($)", t: "number", v: p.sell_price },
    ]
      .concat(
        areasReady()
          ? [{ k: "area", l: "Storage area (for counts), e.g. Walk-in cooler", v: p.area || "" }]
          : [],
      )
      .concat(
        packReady()
          ? [
              {
                k: "pack_unit",
                l: "Comes in (pack your supplier sells), e.g. case",
                v: p.pack_unit || "",
              },
              {
                k: "pack_size",
                l: "How many " + p.unit + " in one pack",
                t: "number",
                v: p.pack_size || "",
              },
            ]
          : [],
      ),
    async function (o) {
      var upd = {
        name: o.name.trim(),
        category: o.category,
        unit: o.unit.trim(),
        min_qty: +o.min_qty || 0,
        sell_price: +o.sell_price || 0,
        supplier_id:
          (
            SU.find(function (x) {
              return x.name === o.supplier;
            }) || {}
          ).id || null,
      };
      if ("area" in o) upd.area = o.area.trim() || null;
      if ("pack_unit" in o) {
        var pu = o.pack_unit.trim() ? normUnit(o.pack_unit) : "",
          ps = +o.pack_size;
        if (pu && !(ps > 0)) return toast("Enter how many " + p.unit + " come in one " + pu + ".");
        if (pu && pu.toLowerCase() === normUnit(upd.unit).toLowerCase())
          return toast("The pack should be different from the stock unit (" + upd.unit + ").");
        upd.pack_unit = pu || null;
        upd.pack_size = pu ? ps : null;
      }
      var r = await sb.from("products").update(upd).eq("id", p.id);
      if (r.error) return toast(r.error.message);
      await refresh();
      toast("Saved");
    },
  );
}
function ptd(v) {
  return v && v.indexOf("m:") === 0
    ? MENU.find(function (d) {
        return "m:" + d.id === v;
      })
    : prod(v);
}
function menuOpts(sel) {
  return MENU.map(function (d) {
    return (
      "<option value='m:" +
      d.id +
      "'" +
      ("m:" + d.id === sel ? " selected" : "") +
      ">" +
      esc(d.name) +
      "</option>"
    );
  }).join("");
}
/* ---------- Smart price fix ---------- */
// The owner's target food cost as a fraction: saved with their settings (targets.sql), or on this
// device until that SQL is run, else 30%.
function fcTarget() {
  if (ALERTS && +ALERTS.target_food_cost > 0) return ALERTS.target_food_cost / 100;
  try {
    var v = +localStorage.getItem("sw_fct_" + (biz && biz.id));
    if (v > 0) return v / 100;
  } catch (e) {}
  return 0.3;
}
async function saveTarget(pct) {
  pct = Math.round(+pct * 10) / 10;
  if (!(pct >= 5 && pct <= 80)) return toast("Enter a target between 5% and 80%.");
  if (ALERTS && "target_food_cost" in ALERTS) {
    var r = await sb
      .from("alert_settings")
      .update({ target_food_cost: pct })
      .eq("business_id", biz.id)
      .select()
      .single();
    if (r.error) return toast("Could not save: " + r.error.message);
    ALERTS = r.data;
    toast("Target saved");
  } else {
    try {
      localStorage.setItem("sw_fct_" + biz.id, String(pct));
    } catch (e) {}
    toast("Saved on this device. Run targets.sql in Supabase to save it everywhere.");
  }
  render();
}
// The cheapest other supplier's latest price per product in the last 90 days (from deliveries).
function cheaperSupplier(pid) {
  var since = Date.now() - 90 * 864e5,
    last = {},
    latest = null;
  M.forEach(function (m) {
    if (m.type !== "received" || m.product_id !== pid || !(+m.qty > 0) || !(+m.value > 0)) return;
    var t = new Date(m.created_at).getTime();
    if (t < since) return;
    var s = m.reason || "No supplier";
    if (!last[s] || t > last[s].t) last[s] = { t: t, u: m.value / m.qty };
    if (!latest || t > latest.t) latest = { t: t, s: s };
  });
  if (!latest) return null;
  var best = null;
  Object.keys(last).forEach(function (s) {
    if (s !== latest.s && (!best || last[s].u < best.unitCost)) best = { supplier: s, unitCost: last[s].u };
  });
  return best;
}
function priceFixes() {
  var c30 = Date.now() - 30 * 864e5,
    sold = {},
    T = fcTarget();
  M.forEach(function (m) {
    if (m.type === "sold" && m.menu_item_id && new Date(m.created_at).getTime() > c30)
      sold[m.menu_item_id] = (sold[m.menu_item_id] || 0) + (+m.qty || 0);
  });
  return MENU.map(function (d) {
    var fx = FIN.priceFix(
      {
        name: d.name,
        price: d.price,
        sold30: sold[d.id] || 0,
        ingredients: MING.filter(function (g) {
          return g.menu_item_id === d.id;
        }).map(function (g) {
          var p = prod(g.product_id) || {};
          return { name: p.name, unit: p.unit, qty: +g.qty, unitCost: p.id ? ucost(p) : 0, cheaper: p.id ? cheaperSupplier(p.id) : null };
        }),
      },
      T,
    );
    if (fx) fx.id = d.id;
    return fx;
  })
    .filter(Boolean)
    .sort(function (a, b) {
      return b.monthly - a.monthly || b.foodCost - a.foodCost;
    });
}
function pfixLabel(o) {
  if (o.kind === "supplier")
    return "Buy " + o.ingredient + " from " + o.supplier + " (" + money(o.to) + " vs " + money(o.from) + " per " + o.unit + ")";
  if (o.kind === "portion")
    return "Trim " + o.ingredient + " from " + num(o.from) + " to " + num(o.to) + " " + o.unit + " (" + o.pct + "% less)";
  return "Raise the price from " + money(o.from) + " to " + money(o.to);
}
function priceFixCard() {
  var T = fcTarget(),
    fx = priceFixes(),
    tot = fx.reduce(function (a, x) {
      return a + x.monthly;
    }, 0),
    row = function (x) {
      var others = x.options.filter(function (o) {
        return o !== x.best;
      });
      return (
        '<div class="item pfix"><div style="flex:1;min-width:220px"><div class="row sp"><b>' +
        esc(x.name) +
        '</b><span class="tag r">' +
        x.foodCost +
        "% food cost</span></div><div class=\"pbest\"><span class=\"mic\" style=\"color:var(--sage2)\" aria-hidden=\"true\">→</span><span><b>" +
        esc(pfixLabel(x.best)) +
        "</b>" +
        (x.best.fixes ? "" : " (closes part of the gap)") +
        (x.sold30 > 0 && x.best.monthly > 0 ? ' <span class="mut">+' + money(x.best.monthly) + " a month</span>" : "") +
        '</span></div><div class="mut">' +
        (x.sold30 > 0 ? "Costs you about " + money(x.monthly) + " a month over target. " : "No sales in the last 30 days. ") +
        (others.length ? "Or: " + esc(others.map(pfixLabel).join("; ")) + "." : "") +
        '</div></div><button data-a="dedit" data-id="' +
        esc(x.id) +
        '">Edit dish</button></div>'
      );
    };
  return (
    '<div class="card" id="pricefix" style="margin-bottom:14px"><h3 style="margin-top:0">Smart price fix</h3>' +
    (fx.length
      ? '<p class="takeaway">' +
        fx.length +
        (fx.length === 1 ? " dish is" : " dishes are") +
        " over your " +
        Math.round(T * 1000) / 10 +
        "% target" +
        (tot > 0 ? ", costing about " + money(tot) + " a month." : ".") +
        "</p>" +
        fx.slice(0, 3).map(row).join("") +
        (fx.length > 3
          ? '<details><summary class="mut" style="cursor:pointer;padding:8px 0">Show ' +
            (fx.length - 3) +
            " more</summary>" +
            fx.slice(3).map(row).join("") +
            "</details>"
          : "")
      : '<p class="mut">' +
        (MENU.length
          ? "Every dish with a recipe is at or under your target. Nice."
          : "Add menu items with recipes to see which dishes cost too much to make.") +
        "</p>") +
    '<form class="row" id="fctform" style="margin-top:10px"><label style="margin:0">Target food cost <span class="row" style="gap:6px"><input id="fct" type="number" min="5" max="80" step="0.5" style="width:90px" value="' +
    Math.round(T * 1000) / 10 +
    '"><span>%</span></span></label><button type="submit" style="align-self:flex-end">Save</button></form>' +
    '<details class="mhow"><summary>How fixes are chosen</summary><p>For each dish over your target, Stockwatch looks for the smallest change, in order of how little guests notice: a cheaper price another supplier charged you for one ingredient in the last 90 days, a trim of the costliest ingredient (never more than 15%), then a price rise rounded up to the next 25 cents. Monthly amounts use the last 30 days of sales and assume they stay the same.</p></details></div>'
  );
}
function menuCost(d) {
  return MING.filter(function (g) {
    return g.menu_item_id === d.id;
  }).reduce(function (a, g) {
    var p = prod(g.product_id);
    return a + (p ? g.qty * ucost(p) : 0);
  }, 0);
}
function menuStats(a, b) {
  var o = {};
  M.forEach(function (m) {
    var t = new Date(m.created_at).getTime();
    if (m.type !== "sold" || !m.menu_item_id || t < a || t >= b) return;
    var r =
      o[m.menu_item_id] || (o[m.menu_item_id] = { name: m.product_name, sold: 0, rev: 0, cogs: 0 });
    r.sold += +m.qty;
    r.rev += +m.revenue;
    r.cogs += +m.value;
  });
  return Object.keys(o).map(function (k) {
    return o[k];
  });
}
async function sellDish(d, n, pr, x, deduct, noload) {
  var ing = MING.filter(function (g) {
    return g.menu_item_id === d.id;
  });
  if (!ing.length) throw new Error("This menu item has no ingredients.");
  var snaps = [],
    cost = 0,
    short = [],
    cx = x && x.created_at ? { created_at: x.created_at } : {};
  take.ids = [];
  ing.forEach(function (g) {
    var p = prod(g.product_id);
    if (p)
      bs(p).forEach(function (b) {
        snaps.push(Object.assign({}, b));
      });
  });
  for (var g of ing) {
    var p = prod(g.product_id);
    if (!p) continue;
    var need = g.qty * n;
    if (deduct) {
      if (tot(p) < need) short.push(p.name);
      await take(p, need, "used", "Menu: " + d.name, Object.assign({ noload: true }, cx));
      cost += take.val;
    } else cost += need * ucost(p);
  }
  var dm = histErr(
      await mv(
        { id: null, name: d.name },
        "sold",
        n,
        cost,
        null,
        Object.assign({ revenue: n * pr, menu_item_id: d.id }, cx),
      ),
    ),
    ids = (take.ids || []).slice();
  take.ids = null;
  if (dm.data) ids.push(dm.data.id);
  if (!noload) {
    await reload(cx);
    toast(
      "Sold " +
        n +
        " " +
        d.name +
        " · " +
        money(n * pr) +
        (short.length ? " · short on " + short.join(", ") : ""),
      async function () {
        if (snaps.length) {
          var u = await sb.from("batches").upsert(snaps);
          if (u.error) throw u.error;
        }
        if (ids.length) await sb.from("movements").delete().in("id", ids);
      },
    );
  }
}
function menuForm(d) {
  d = d || {};
  var ing = d.id
      ? MING.filter(function (g) {
          return g.menu_item_id === d.id;
        })
      : [],
    lab = function (p) {
      return p.name + " (" + p.unit + ")";
    },
    opts = ["—"].concat(P.map(lab)),
    f = [
      { k: "name", l: "Menu item name", v: d.name },
      { k: "sell_price", l: "Sell price ($)", t: "number", v: d.sell_price },
    ];
  for (var i = 0; i < 6; i++) {
    var g = ing[i],
      p = g && prod(g.product_id);
    f.push(
      { k: "i" + i, l: "Ingredient " + (i + 1), options: opts, v: p ? lab(p) : "—" },
      { k: "q" + i, l: "Amount per serving, in its stock unit", t: "number", v: g ? g.qty : "" },
    );
  }
  ask(
    d.id ? "Edit menu item" : "New menu item",
    f,
    async function (o) {
      var nm = (o.name || "").trim();
      if (!nm) return toast("Enter a name.");
      var rows = [];
      for (var i = 0; i < 6; i++) {
        var p = P.find(function (x) {
          return lab(x) === o["i" + i];
        });
        if (p && +o["q" + i] > 0)
          rows.push({ business_id: biz.id, product_id: p.id, qty: +o["q" + i] });
      }
      if (!rows.length) return toast("Add at least one ingredient with an amount.");
      var row = { name: nm, price: +o.sell_price || 0 },
        r = d.id
          ? await sb.from("menu_items").update(row).eq("id", d.id).select("id").single()
          : await sb
              .from("menu_items")
              .insert(Object.assign({ business_id: biz.id }, row))
              .select("id")
              .single();
      if (r.error) return toast(r.error.message);
      if (d.id) {
        var dd = await sb.from("menu_ingredients").delete().eq("menu_item_id", d.id);
        if (dd.error) return toast(dd.error.message);
      }
      rows.forEach(function (x) {
        x.menu_item_id = r.data.id;
      });
      var ri = await sb.from("menu_ingredients").insert(rows);
      if (ri.error) return toast(ri.error.message);
      await refresh();
      toast("Menu item saved");
    },
    "Save menu item",
  );
}
function V_menu() {
  return (
    '<div class="row sp" style="margin-bottom:6px"><h2 style="margin:0">Menu &amp; recipes</h2><button class="pri" data-a="madd">Add menu item</button></div><p class="mut" style="margin:0 0 14px">Build each dish from your stock. Selling a dish takes its ingredients out of stock and records the real cost, so you see profit per dish. This is optional: skip it if you only want to import sales from your POS.</p><div class="card" style="margin-bottom:14px"><b>Build your menu with AI</b><p class="mut" style="margin:2px 0 8px">Paste your menu from your POS (names and prices). AI drafts each recipe from the products you stock, and you just confirm.</p><textarea id="amt" rows="3" placeholder="Avocado toast 9.00, Latte 4.50, Blueberry muffin 3.75"></textarea><div class="row" style="margin-top:8px"><button class="pri" data-a="amread">Suggest recipes with AI</button></div><div id="amout" style="margin-top:10px"></div></div>' +
    (MENU.length
      ? MENU.map(function (d) {
          var ing = MING.filter(function (g) {
              return g.menu_item_id === d.id;
            }),
            c = menuCost(d),
            pr = +d.sell_price || 0,
            mg = pr - c;
          return (
            '<div class="item" style="display:block"><div class="row sp"><span><b>' +
            esc(d.name) +
            '</b><br><span class="mut">' +
            ing
              .map(function (g) {
                var p = prod(g.product_id);
                return p ? num(g.qty) + " " + esc(p.unit) + " " + esc(p.name) : "";
              })
              .join(" · ") +
            '</span></span><span class="row"><span class="tag ' +
            (pr && mg / pr < 0.3 ? "g" : "") +
            '">' +
            (pr ? money(mg) + " margin · " + Math.round((mg / pr) * 100) + "%" : "No price set") +
            "</span><b>" +
            money(pr) +
            '</b></span></div><div class="row" style="margin-top:8px"><span class="mut">Costs ' +
            money(c) +
            " to make</span><button data-a='dsell' data-id='" +
            d.id +
            "'>Sold…</button><button data-a='dedit' data-id='" +
            d.id +
            "'>Edit</button><button class='bad' data-a='ddel' data-id='" +
            d.id +
            "'>Delete</button></div></div>"
          );
        }).join("")
      : '<div class="card mut">No menu items yet. Click Add menu item, for example Avocado toast made from bread, avocado, and olive oil.</div>')
  );
}
// Part-to-whole as ranked bars on one baseline (people compare lengths far more accurately than the
// angles and areas of a donut). Largest first, one hue, share of the full total beside each.
function shareBars(a) {
  var t = a.reduce(function (x, y) {
    return x + y[1];
  }, 0);
  if (!t) return '<div class="mut">Nothing yet.</div>';
  var mx = Math.max.apply(
    null,
    a.map(function (x) {
      return x[1];
    }),
  );
  return (
    a
      .map(function (x) {
        return (
          '<div class="hb"><div class="row sp"><span>' +
          esc(x[0]) +
          '</span><span><b class="num">' +
          money(x[1]) +
          '</b> <span class="mut num">' +
          Math.round((x[1] / t) * 100) +
          '%</span></span></div><div class="bar" style="width:' +
          Math.max(3, (x[1] / mx) * 100) +
          '%"></div></div>'
        );
      })
      .join("") +
    '<div class="mut">Total ' +
    money(t) +
    "</div>"
  );
}
// Where each sales dollar goes, as labeled bars (plain HTML so labels never overlap or get cut off).
function waterfall(rev, cogs, wst) {
  var net = rev - cogs - wst,
    rows = [
      ["Sales", rev, "var(--sage)"],
      ["Ingredients", cogs, "var(--gold)"],
      ["Waste", wst, "var(--red)"],
      ["Left over", net, "var(--sage2)"],
    ];
  return (
    rows
      .map(function (x, i) {
        var pct = rev ? Math.round((x[1] / rev) * 100) : 0;
        return (
          '<div style="margin-bottom:12px"><div class="row sp"><span>' +
          x[0] +
          (i ? ' <span class="mut">' + pct + "%</span>" : "") +
          "</span><b>" +
          money(x[1]) +
          '</b></div><div class="bar" style="width:' +
          Math.max(2, Math.min(100, rev ? (Math.max(0, x[1]) / rev) * 100 : 0)) +
          "%;background:" +
          x[2] +
          '"></div></div>'
        );
      })
      .join("") + '<div class="mut">Before labor, rent, and other costs.</div>'
  );
}
// Sales and profit over time on one money axis that includes $0: solid 2px lines, a hairline grid, the
// scale and dates printed, a legend in text colors, and every point's value on hover.
function lineChart(r, p, t0, wd) {
  var W = 320,
    H = 150,
    L = 46,
    R = 8,
    T = 10,
    B = 22,
    n = r.length,
    // The top of the scale rounds up to a clean 1, 2, 2.5 or 5 step, so its label reads at a glance.
    nice = function (v) {
      var e = Math.pow(10, Math.floor(Math.log10(v))),
        f = [1, 2, 2.5, 5, 10].find(function (k) {
          return k * e >= v;
        });
      return f * e;
    },
    mx = nice(Math.max.apply(null, r.concat(p).concat([1]))),
    mn = Math.min.apply(null, p.concat([0])),
    X = function (i) {
      return n > 1 ? L + (i * (W - L - R)) / (n - 1) : (L + W - R) / 2;
    },
    Y = function (v) {
      return T + (H - T - B) * (1 - (v - mn) / (mx - mn || 1));
    },
    pt = function (a) {
      return a
        .map(function (v, i) {
          return X(i).toFixed(1) + "," + Y(v).toFixed(1);
        })
        .join(" ");
    },
    day = function (t) {
      return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    },
    tick = function (v) {
      return (
        '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) +
        '" stroke="#e6e9e3" stroke-width="1"></line><text x="' + (L - 6) + '" y="' + (Y(v) + 3).toFixed(1) +
        '" text-anchor="end" font-size="10" fill="#68736b">' + money(v).replace(/.00$/, "") + "</text>"
      );
    },
    hits = "";
  for (var i = 0; i < n; i++)
    hits +=
      '<rect x="' + (X(i) - (W - L - R) / Math.max(1, n - 1) / 2).toFixed(1) + '" y="' + T + '" width="' +
      ((W - L - R) / Math.max(1, n - 1)).toFixed(1) + '" height="' + (H - T - B) +
      '" fill="transparent"><title>' + day(t0 + i * wd) + ": sales " + money(r[i]) + ", profit " + money(p[i]) +
      "</title></rect>";
  return (
    '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="Sales and profit by day, ' +
    day(t0) + " to " + day(t0 + (n - 1) * wd) + '">' +
    tick(mx) + (mn < 0 ? tick(mn) : "") + tick(0) +
    '<polyline points="' + pt(r) + '" fill="none" stroke="var(--c1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>' +
    '<polyline points="' + pt(p) + '" fill="none" stroke="var(--c2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>' +
    '<circle cx="' + X(n - 1) + '" cy="' + Y(r[n - 1]) + '" r="4" fill="var(--c1)" stroke="#fff" stroke-width="2"></circle>' +
    '<circle cx="' + X(n - 1) + '" cy="' + Y(p[n - 1]) + '" r="4" fill="var(--c2)" stroke="#fff" stroke-width="2"></circle>' +
    '<text x="' + L + '" y="' + (H - 6) + '" font-size="10" fill="#68736b">' + day(t0) + "</text>" +
    '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end" font-size="10" fill="#68736b">' + day(t0 + (n - 1) * wd) + "</text>" +
    hits +
    '</svg><div class="legend"><span><i style="background:var(--c1)"></i>Sales</span><span><i style="background:var(--c2)"></i>Profit after ingredients and waste</span></div>'
  );
}
function scatter(ss, au, am) {
  var W = 320,
    H = 200,
    xm = Math.max.apply(
      null,
      ss
        .map(function (x) {
          return x.r.sold;
        })
        .concat([au * 2, 1]),
    ),
    ym = Math.max.apply(
      null,
      ss
        .map(function (x) {
          return x.um;
        })
        .concat([am * 2, 0.01]),
    ),
    yn = Math.min.apply(
      null,
      ss
        .map(function (x) {
          return x.um;
        })
        .concat([0]),
    ),
    X = function (v) {
      return 30 + (v / xm) * (W - 44);
    },
    Y = function (v) {
      return 10 + (H - 34) * (1 - (v - yn) / (ym - yn || 1));
    },
    tx = function (x, y, a, c, t) {
      return (
        '<text x="' +
        x +
        '" y="' +
        y +
        '" text-anchor="' +
        a +
        '" font-size="10" font-weight="700" fill="' +
        c +
        '">' +
        t +
        "</text>"
      );
    };
  return (
    '<svg viewBox="0 0 ' +
    W +
    " " +
    H +
    '" width="100%"><line x1="' +
    X(au) +
    '" x2="' +
    X(au) +
    '" y1="10" y2="' +
    (H - 24) +
    '" stroke="#d5dbd3" stroke-dasharray="4 3"></line><line x1="30" x2="' +
    (W - 14) +
    '" y1="' +
    Y(am) +
    '" y2="' +
    Y(am) +
    '" stroke="#d5dbd3" stroke-dasharray="4 3"></line>' +
    ss
      .slice(0, 14)
      .map(function (x) {
        var hp = x.r.sold >= au,
          hm = x.um >= am,
          c = hp && hm ? "#46634e" : hp ? "#94723c" : hm ? "#66816d" : "#a64e48";
        return (
          '<circle cx="' +
          X(x.r.sold) +
          '" cy="' +
          Y(x.um) +
          '" r="6" fill="' +
          c +
          '" opacity=".85"><title>' +
          esc(x.r.p.name) +
          '</title></circle><text x="' +
          (X(x.r.sold) + 9) +
          '" y="' +
          (Y(x.um) + 3) +
          '" font-size="9" fill="#68736b">' +
          esc(x.r.p.name.slice(0, 12)) +
          "</text>"
        );
      })
      .join("") +
    tx(W - 14, H - 6, "end", "#68736b", "More sold →") +
    tx(4, 12, "start", "#68736b", "↑ Profit per unit") +
    tx(W - 16, 22, "end", "#46634e", "STARS") +
    tx(W - 16, H - 30, "end", "#94723c", "PLOWHORSES") +
    tx(34, 22, "start", "#66816d", "PUZZLES") +
    tx(34, H - 30, "start", "#a64e48", "DOGS") +
    "</svg>"
  );
}

;
// ==== js/finance.js ====
/* Stockwatch: findings engine (Decision center) and the built-in text reader */
var FIN = {
  r2: function (n) {
    return Math.round((+n + Number.EPSILON) * 100) / 100;
  },
  $: function (n) {
    return money(FIN.r2(n));
  },
  uc: function (bl) {
    var q = 0,
      v = 0;
    bl.forEach(function (b) {
      q += +b.qty;
      v += b.qty * b.cost;
    });
    return q > 0 ? v / q : 0;
  },
  mg: function (price, cost) {
    price = +price;
    return price > 0 ? { amt: FIN.r2(price - cost), pct: (price - cost) / price } : null;
  },
  chg: function (prev, last) {
    return prev > 0 ? (last - prev) / prev : null;
  },
  sum: function (l, f) {
    return l.reduce(function (a, m) {
      return a + +(m[f] || 0);
    }, 0);
  },
  findings: function (c) {
    var now = c.now,
      d30 = now - 30 * 864e5,
      R = FIN.r2,
      $ = FIN.$,
      out = [],
      notes = [],
      M = c.M,
      S = FIN.sum,
      hist =
        M.length > 0 &&
        now -
          Math.min.apply(
            null,
            M.map(function (m) {
              return new Date(m.created_at).getTime();
            }),
          ) >=
          30 * 864e5,
      inW = function (m) {
        return new Date(m.created_at).getTime() >= d30;
      },
      add = function (
        k,
        pid,
        kind,
        pri,
        title,
        what,
        data,
        why,
        amt,
        basis,
        how,
        action,
        conf,
        missing,
        view,
      ) {
        out.push({
          key: k,
          pid: pid,
          kind: kind,
          pri: pri,
          title: title,
          what: what,
          data: data,
          why: why,
          impact: { amt: amt == null ? null : R(amt), basis: basis, how: how },
          action: action,
          conf: conf,
          missing: missing,
          view: view,
        });
      };
    c.P.forEach(function (p) {
      var bl = c.B.filter(function (b) {
          return b.product_id === p.id;
        }),
        mm = M.filter(function (m) {
          return m.product_id === p.id;
        }),
        ty = function (t) {
          return mm.filter(function (m) {
            return m.type === t;
          });
        },
        rc = ty("received").filter(function (m) {
          return +m.qty > 0 && +m.value > 0;
        }),
        rcW = rc.filter(inW),
        cost = FIN.uc(bl) || (rc[0] ? rc[0].value / rc[0].qty : 0),
        wv = S(ty("wasted").filter(inW), "value"),
        rv = S(rcW, "value"),
        on = S(bl, "qty"),
        soldW = S(ty("sold").filter(inW), "qty"),
        useW = S(ty("used").filter(inW), "qty"),
        wqW = S(ty("wasted").filter(inW), "qty"),
        revW = S(ty("sold").filter(inW), "revenue");
      if (wv >= 5 && rv > 0 && wv / rv >= 0.15)
        add(
          "waste:" + p.id,
          p.id,
          "waste",
          wv >= 25 ? "High" : "Medium",
          "Reduce " + p.name + " waste",
          "You threw away " + $(wv) + " of " + p.name + " in the last 30 days.",
          [
            "Recorded waste: " + $(wv),
            "Bought in the same period: " + $(rv),
            "Waste is " + Math.round((wv / rv) * 100) + "% of purchases",
          ],
          "Waste is money paid for stock that never produced revenue.",
          wv,
          "Actual",
          "Sum of recorded waste cost for this product, last 30 days. Not all of it is avoidable.",
          "Order smaller quantities or more often, and sell or use the oldest batches first.",
          "High",
          "Logging a reason with each waste entry shows whether this is over-ordering or spoilage.",
          "waste",
        );
      if (rc.length >= 2) {
        var u0 = rc[0].value / rc[0].qty,
          u1 = rc[1].value / rc[1].qty,
          ch = FIN.chg(u1, u0);
        if (ch !== null && ch >= 0.1) {
          var ex = (u0 - u1) * rc[0].qty,
            cheap = rc.slice(1).filter(function (m) {
              return m.reason && m.reason !== rc[0].reason && m.value / m.qty < u0 * 0.95;
            })[0];
          add(
            "price:" + p.id,
            p.id,
            "supplier",
            ex >= 20 ? "High" : "Medium",
            "Price increase on " + p.name,
            "Cost per " +
              p.unit +
              " rose " +
              Math.round(ch * 100) +
              "% between your last two deliveries.",
            [
              "Previous: " +
                $(u1) +
                " per " +
                p.unit +
                (rc[1].reason ? " (" + rc[1].reason + ")" : ""),
              "Latest: " +
                $(u0) +
                " per " +
                p.unit +
                (rc[0].reason ? " (" + rc[0].reason + ")" : ""),
              cheap
                ? cheap.reason +
                  " charged " +
                  $(cheap.value / cheap.qty) +
                  " on " +
                  cheap.created_at.slice(0, 10)
                : "No cheaper delivery from another supplier on record",
            ],
            "Higher input costs shrink margin unless prices rise too.",
            ex,
            "Calculated",
            "(latest unit price minus previous unit price) times the quantity of the latest delivery.",
            "Ask the supplier to confirm the new price" +
              (cheap ? " and request a quote from " + cheap.reason : " and get a second quote") +
              ".",
            rc[0].reason === rc[1].reason ? "High" : "Medium",
            "Invoice line prices would confirm this is a real change and not a data-entry difference.",
            "suppliers",
          );
        }
      }
      var ev = bl
        .filter(function (b) {
          return b.exp && (new Date(b.exp + "T00:00:00").getTime() - now) / 864e5 <= 3;
        })
        .reduce(function (a, b) {
          return a + b.qty * b.cost;
        }, 0);
      if (ev >= 1)
        add(
          "expiry:" + p.id,
          p.id,
          "expiry",
          "High",
          "Expiring soon: " + p.name,
          $(ev) + " of " + p.name + " expires within 3 days or is already expired.",
          ["Cost value at risk: " + $(ev)],
          "Stock that expires unsold becomes waste.",
          ev,
          "Calculated",
          "Quantity times recorded batch cost, for batches expiring within 3 days.",
          "Sell or use these first, run a special, or log them as waste once expired.",
          "High",
          "Expiry dates on every delivery keep this accurate.",
          "stock",
        );
      var mgn = FIN.mg(p.sell_price, cost);
      if (mgn && cost > 0 && mgn.pct < 0.3)
        add(
          "margin:" + p.id,
          p.id,
          "margin",
          "Medium",
          "Check pricing on " + p.name,
          "Margin is " + Math.round(mgn.pct * 100) + "% at your current price and cost.",
          [
            "Sell price: " + $(p.sell_price),
            "Current unit cost: " + $(cost),
            "Margin: " + $(mgn.amt) + " per " + p.unit,
            "Recorded revenue, last 30 days: " + $(revW),
          ],
          "Thin margins leave little room for waste or cost increases.",
          revW > 0 ? revW * 0.05 : null,
          "Estimate",
          "5% of recorded 30-day revenue. Assumes sales volume does not change, which may not hold.",
          "Test a small price increase, a smaller portion, or a cheaper supplier.",
          revW > 0 ? "Medium" : "Low",
          "Customer price sensitivity is unknown, so the projection is only a guide.",
          "stock",
        );
      var con = soldW + useW + wqW,
        rq = S(rcW, "qty");
      if (con > 0 && rq > 1.5 * con)
        add(
          "overbuy:" + p.id,
          p.id,
          "purchasing",
          "Medium",
          "You bought more " + p.name + " than you used",
          "Purchases were " +
            R(rq) +
            " " +
            p.unit +
            " and consumption was " +
            R(con) +
            " in 30 days.",
          ["Bought: " + R(rq) + " " + p.unit, "Sold, used, and wasted: " + R(con) + " " + p.unit],
          "Excess purchases tie up cash and risk spoilage.",
          (rq - con) * cost,
          "Calculated",
          "(bought minus sold, used, and wasted) times current unit cost. Opening stock is not included.",
          "Reduce the next order by about " +
            R(rq - con) +
            " " +
            p.unit +
            " if stock on hand is already enough.",
          "Medium",
          "Opening stock counts would confirm whether this is true over-ordering.",
          "suppliers",
        );
      if (
        hist &&
        on > 0 &&
        !mm.some(function (m) {
          return (m.type === "sold" || m.type === "used" || m.type === "wasted") && inW(m);
        })
      ) {
        var sv = bl.reduce(function (a, b) {
          return a + b.qty * b.cost;
        }, 0);
        if (sv >= 5)
          add(
            "slow:" + p.id,
            p.id,
            "slow",
            "Medium",
            "Cash tied up in " + p.name,
            "Nothing sold, used, or wasted in 30 days.",
            ["Stock on hand: " + R(on) + " " + p.unit, "Cost value: " + $(sv)],
            "Slow stock ties up cash and may expire.",
            sv,
            "Calculated",
            "Quantity on hand times batch cost.",
            "Pause reordering, promote it, or ask the supplier about returns.",
            "Medium",
            "Confirm the stock count is current.",
            "stock",
          );
      }
      var s14 = S(
          ty("sold").filter(function (m) {
            return new Date(m.created_at).getTime() >= now - 14 * 864e5;
          }),
          "qty",
        ),
        p14 = S(
          ty("sold").filter(function (m) {
            var t = new Date(m.created_at).getTime();
            return t >= now - 28 * 864e5 && t < now - 14 * 864e5;
          }),
          "qty",
        );
      if (p14 >= 6 && s14 <= p14 * 0.75)
        add(
          "demand:" + p.id,
          p.id,
          "demand",
          p14 >= 15 ? "Medium" : "Low",
          p.name + " is selling more slowly",
          "Units sold fell " +
            Math.round((1 - s14 / p14) * 100) +
            "% in the last two weeks compared with the two weeks before.",
          ["Last 14 days: " + R(s14) + " " + p.unit, "Previous 14 days: " + R(p14) + " " + p.unit],
          "Slowing sales can mean you are ordering more than demand supports.",
          null,
          "Not calculated",
          "No dollar impact is claimed. This compares recorded units sold only.",
          "Check price, availability, and season before the next order, and consider ordering less.",
          p14 >= 15 ? "Medium" : "Low",
          "Several more weeks of sales history would separate a real trend from normal variation.",
          "sales",
        );
      var cq = S(
        ty("adjusted").filter(function (m) {
          return inW(m) && m.reason === "Count down";
        }),
        "qty",
      );
      if (cq * cost >= 5)
        add(
          "count:" + p.id,
          p.id,
          "count",
          "Low",
          "Stock count corrections on " + p.name,
          "Counts were lowered by " + R(cq) + " " + p.unit + " in 30 days.",
          ["Quantity lowered: " + R(cq) + " " + p.unit],
          "Differences between recorded and counted stock can come from unlogged waste, unrecorded deliveries, or portioning.",
          cq * cost,
          "Estimate",
          "Quantity lowered times current unit cost.",
          "Recount, then check recent deliveries, waste logs, and portion sizes.",
          "Low",
          "This does not identify a cause and is not evidence of theft.",
          "stock",
        );
    });
    if (!hist) notes.push("Slow-stock detection needs 30 days of history.");
    if (
      !c.P.some(function (p) {
        return +p.sell_price > 0;
      })
    )
      notes.push("Add sell prices to unlock margin findings.");
    var o = { High: 0, Medium: 1, Low: 2 };
    out.sort(function (a, b) {
      return o[a.pri] - o[b.pri] || (b.impact.amt || 0) - (a.impact.amt || 0);
    });
    return { items: out, notes: notes };
  },
  parseLines: function (text, today) {
    var UN =
        "lbs?|oz|kg|g|gal|gallons?|qt|l|cases?|dozen|box(?:es)?|bags?|bottles?|each|ea|pcs?|loaf|loaves|sleeves?|packs?",
      nu = function (u) {
        u = (u || "").toLowerCase();
        if (/^lb/.test(u)) return "lb";
        if (/^gallon/.test(u)) return "gal";
        if (/^box/.test(u)) return "box";
        if (/^loaf|^loave/.test(u)) return "loaf";
        if (u === "ea" || /^pc/.test(u)) return "each";
        return u.replace(/s$/, "") || "each";
      },
      yr = (today || "").slice(0, 4) || String(new Date().getFullYear()),
      out = [];
    String(text || "")
      .split(/[\n;,]+/)
      .forEach(function (raw) {
        var s = raw.trim();
        if (!s) return;
        var cost = 0,
          exp = "",
          m;
        if ((m = s.match(/@\s*\$?(\d+(?:\.\d+)?)/) || s.match(/\$\s*(\d+(?:\.\d+)?)/))) {
          cost = +m[1];
          s = s.replace(m[0], "").trim();
        }
        if ((m = s.match(/exp(?:ires?)?\.?\s*(\d{4}-\d{2}-\d{2})/i))) {
          exp = m[1];
          s = s.replace(m[0], "").trim();
        } else if ((m = s.match(/exp(?:ires?)?\.?\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/i))) {
          var y = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : yr;
          exp = y + "-" + ("0" + m[1]).slice(-2) + "-" + ("0" + m[2]).slice(-2);
          s = s.replace(m[0], "").trim();
        }
        var q, u, n;
        if (
          (m = s.match(
            new RegExp("^(\\d+(?:\\.\\d+)?)\\s*(" + UN + ")?\\b\\s*(?:of\\s+)?(.+)$", "i"),
          ))
        ) {
          q = +m[1];
          u = m[2];
          n = m[3];
        } else if (
          (m = s.match(
            new RegExp(
              "^(.+?)(?:\\s+[x×]\\s*|\\s*[×:]\\s*)(\\d+(?:\\.\\d+)?)\\s*(" + UN + ")?$",
              "i",
            ),
          ))
        ) {
          n = m[1];
          q = +m[2];
          u = m[3];
        } else if (
          (m = s.match(new RegExp("^(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s*(" + UN + ")?$", "i")))
        ) {
          n = m[1];
          q = +m[2];
          u = m[3];
        } else return;
        n = (n || "")
          .replace(/^of\s+/i, "")
          .replace(/[\s,]+$/, "")
          .trim();
        if (!n || !(q > 0)) return;
        out.push({ name: n, qty: q, unit: nu(u), exp: exp, cost: cost });
      });
    return out;
  },
  parseItems: function (text, today) {
    return FIN.parseLines(text, today).map(function (x) {
      return {
        name: x.name,
        qty: x.qty,
        unit: x.unit,
        exp: x.exp,
        cost: x.cost,
        sell: 0,
        category: "Other",
        min: 0,
        supplier: "",
      };
    });
  },
  parseSales: function (text, today) {
    return FIN.parseLines(text, today).map(function (x) {
      return { name: x.name, qty: x.qty, price: x.cost, date: "", time: "" };
    });
  },
  // Waste in the last 30 days against the 30 days before. Dollars from what was thrown away; weight only
  // from products counted in lb, oz, kg or g (other units can't be turned into weight honestly).
  // ready is false until there are 30 days of history, so a brand-new account isn't shown a fake "saving".
  wasteTrend: function (M, P, now) {
    var day = 864e5,
      c0 = now - 30 * day,
      p0 = now - 60 * day,
      toLb = { lb: 1, oz: 1 / 16, kg: 2.20462, g: 0.00220462 },
      unit = {},
      first = now;
    P.forEach(function (p) {
      unit[p.id] = p.unit;
    });
    var cur = { value: 0, lb: 0 },
      prev = { value: 0, lb: 0 };
    M.forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (t < first) first = t;
      if (m.type !== "wasted" || t > now || t <= p0) return;
      var s = t > c0 ? cur : prev,
        k = toLb[unit[m.product_id]];
      s.value += +m.value || 0;
      if (k) s.lb += (+m.qty || 0) * k;
    });
    return {
      ready: first <= c0,
      cur: { value: FIN.r2(cur.value), lb: FIN.r2(cur.lb) },
      prev: { value: FIN.r2(prev.value), lb: FIN.r2(prev.lb) },
      less: FIN.r2(prev.value - cur.value),
      lessLb: FIN.r2(prev.lb - cur.lb),
    };
  },
  // Dollars of one purchase-order line that didn't arrive as ordered (what a credit request asks for).
  lineShortfall: function (l) {
    if (!l.issue || l.issue === "extra") return 0;
    var missing =
      l.issue === "damaged" || l.issue === "substituted"
        ? +l.qty_received || 0
        : Math.max(0, (+l.qty_ordered || 0) - (+l.qty_received || 0));
    return missing * (+l.unit_cost || 0);
  },
  // What Stockwatch measurably found in the last 30 days: less waste than the 30 days before, plus
  // supplier shortages, damage and substitutions caught on received deliveries. Estimates and price
  // alerts are never added in, and verified decisions are left out because they're already part of
  // the waste number.
  moneyFound: function (M, P, POS, now) {
    var w = FIN.wasteTrend(M, P, now),
      c0 = now - 30 * 864e5,
      sup = 0,
      deliveries = 0;
    (POS || []).forEach(function (po) {
      var t = po.received_at ? new Date(po.received_at).getTime() : 0;
      if (!t || t <= c0 || t > now) return;
      var amt = (po.lines || []).reduce(function (a, l) {
        return a + FIN.lineShortfall(l);
      }, 0);
      if (amt > 0) {
        sup += amt;
        deliveries++;
      }
    });
    var waste = w.ready && w.less > 0 ? w.less : 0,
      byP = {},
      name = {},
      leak = null;
    P.forEach(function (p) {
      name[p.id] = p.name;
    });
    M.forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (m.type !== "wasted" || t <= c0 || t > now || !name[m.product_id]) return;
      byP[m.product_id] = (byP[m.product_id] || 0) + (+m.value || 0);
    });
    Object.keys(byP).forEach(function (id) {
      if (byP[id] > 0 && (!leak || byP[id] > leak.value)) leak = { id: id, name: name[id], value: byP[id] };
    });
    if (leak) leak.value = FIN.r2(leak.value);
    return {
      wasteBy: byP,
      leak: leak,
      waste: w,
      wasteSaved: FIN.r2(waste),
      supplier: FIN.r2(sup),
      deliveries: deliveries,
      total: FIN.r2(waste + sup),
    };
  },
  // "Missing food": what counts found short of what should have been on the shelf after every recorded
  // delivery, sale (including recipe use from Square), prep use and logged waste - the industry's actual
  // vs theoretical gap. Per product over the last 30 days, net of anything counts found extra, largest
  // first. Each item gets the most likely place to look. pctOfSales is the gap in points of food cost.
  missingFood: function (M, P, MING, now) {
    var c0 = now - 30 * 864e5,
      per = {},
      rev = 0,
      counted = false,
      recorded = false,
      inRecipe = {},
      soldDirect = {};
    (MING || []).forEach(function (i) {
      inRecipe[i.product_id] = true;
    });
    M.forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (t <= c0 || t > now) return;
      if (m.type === "sold") {
        rev += +m.revenue || 0;
        recorded = true;
        if (m.product_id) soldDirect[m.product_id] = true;
      }
      if (m.type === "used") recorded = true;
      if (m.type !== "adjusted" || !/^Count/.test(m.reason || "")) return;
      counted = true;
      var down = /down/i.test(m.reason),
        x = (per[m.product_id] = per[m.product_id] || { qty: 0, value: 0 });
      x.qty += (down ? 1 : -1) * (+m.qty || 0);
      x.value += (down ? 1 : -1) * (+m.value || 0);
    });
    var byId = {};
    P.forEach(function (p) {
      byId[p.id] = p;
    });
    var items = Object.keys(per)
      .filter(function (id) {
        return per[id].value > 0.005 && byId[id];
      })
      .map(function (id) {
        var p = byId[id];
        return {
          id: id,
          name: p.name,
          unit: p.unit,
          qty: FIN.r2(per[id].qty),
          value: FIN.r2(per[id].value),
          hint: inRecipe[id]
            ? "Check portion sizes and the recipe amounts in Stockwatch."
            : soldDirect[id]
              ? "Check every sale is rung up, and that waste gets logged."
              : "Log waste and staff meals when they happen.",
        };
      })
      .sort(function (a, b) {
        return b.value - a.value;
      });
    var total = items.reduce(function (a, x) {
      return a + x.value;
    }, 0);
    return {
      counted: counted,
      recorded: recorded,
      items: items,
      total: FIN.r2(total),
      pctOfSales: rev > 0 ? Math.round((total / rev) * 1000) / 10 : null,
    };
  },
  // Smart price fix: for a dish over the target food cost, the smallest change that brings it back.
  // Options are tried in order of how little the guest notices: a cheaper supplier for one ingredient
  // (invisible), a small trim of the costliest ingredient (15% at most), then a price rise rounded up to
  // the next 25 cents. "monthly" is what the gap costs at the last 30 days' sales.
  // dish: { name, price, sold30, ingredients: [{ name, unit, qty, unitCost, cheaper: { supplier, unitCost } | null }] }
  priceFix: function (dish, target) {
    var price = +dish.price || 0,
      ing = (dish.ingredients || []).filter(function (g) {
        return +g.qty > 0 && +g.unitCost > 0;
      }),
      cost = ing.reduce(function (a, g) {
        return a + g.qty * g.unitCost;
      }, 0);
    if (!(price > 0) || !(cost > 0) || !(target > 0) || cost / price <= target + 1e-9) return null;
    var need = cost - target * price, // dollars per plate to remove to hit the target
      sold = +dish.sold30 || 0,
      opts = [],
      r2 = FIN.r2;
    var sw = ing
      .filter(function (g) {
        return g.cheaper && g.cheaper.unitCost < g.unitCost * 0.97;
      })
      .map(function (g) {
        return { g: g, save: g.qty * (g.unitCost - g.cheaper.unitCost) };
      })
      .sort(function (a, b) {
        return b.save - a.save;
      })[0];
    if (sw && sw.save >= need * 0.25)
      opts.push({
        kind: "supplier",
        fixes: sw.save >= need - 1e-9,
        perPlate: r2(sw.save),
        monthly: r2(sw.save * sold),
        ingredient: sw.g.name,
        supplier: sw.g.cheaper.supplier,
        from: r2(sw.g.unitCost),
        to: r2(sw.g.cheaper.unitCost),
        unit: sw.g.unit,
      });
    var big = ing.slice().sort(function (a, b) {
      return b.qty * b.unitCost - a.qty * a.unitCost;
    })[0];
    if (big && need <= big.qty * big.unitCost * 0.15) {
      var newQty = Math.floor((big.qty - need / big.unitCost) * 100) / 100;
      opts.push({
        kind: "portion",
        fixes: true,
        perPlate: r2((big.qty - newQty) * big.unitCost),
        monthly: r2((big.qty - newQty) * big.unitCost * sold),
        ingredient: big.name,
        from: big.qty,
        to: newQty,
        unit: big.unit,
        pct: Math.round((1 - newQty / big.qty) * 100),
      });
    }
    var newPrice = Math.max(price + 0.25, Math.ceil((cost / target) / 0.25 - 1e-9) * 0.25);
    opts.push({
      kind: "price",
      fixes: true,
      perPlate: r2(newPrice - price),
      monthly: r2((newPrice - price) * sold),
      from: r2(price),
      to: r2(newPrice),
    });
    return {
      name: dish.name,
      cost: r2(cost),
      price: r2(price),
      foodCost: Math.round((cost / price) * 1000) / 10,
      monthly: r2(need * sold),
      sold30: sold,
      best:
        opts.find(function (o) {
          return o.fixes;
        }) || opts[opts.length - 1],
      options: opts,
    };
  },
  // Price watch, ranked by what it costs per month at the last 30 days' usage (used + wasted; deliveries
  // if nothing was logged). rises: latest delivery price vs the price about 90 days ago (5%+).
  // switches: another supplier's price from the last 90 days at least 3% under your latest delivery.
  // basket: usage-weighted change across every product with a 90-day comparison (3+ products).
  priceWatch: function (P, M, now) {
    now = now || Date.now();
    var D = 864e5,
      r2 = FIN.r2,
      rises = [],
      switches = [],
      bOld = 0,
      bNew = 0,
      bN = 0;
    P.forEach(function (p) {
      var rc = M.filter(function (m) {
        return m.product_id === p.id && m.type === "received" && +m.qty > 0 && +m.value > 0;
      })
        .map(function (m) {
          return { t: new Date(m.created_at).getTime(), u: m.value / m.qty, s: m.reason || "No supplier" };
        })
        .filter(function (x) {
          return x.t <= now;
        })
        .sort(function (a, b) {
          return b.t - a.t;
        });
      if (!rc.length) return;
      var use = 0,
        got = 0;
      M.forEach(function (m) {
        if (m.product_id !== p.id || new Date(m.created_at).getTime() < now - 30 * D) return;
        if (m.type === "used" || m.type === "wasted") use += +m.qty || 0;
        if (m.type === "received") got += +m.qty || 0;
      });
      if (!(use > 0)) use = got;
      var last = rc[0];
      if (rc.length >= 2 && last.t >= now - 120 * D) {
        var base =
          rc.find(function (x) {
            return x.t <= now - 90 * D;
          }) || rc[rc.length - 1];
        if (base !== last && base.t >= now - 365 * D) {
          if (use > 0) {
            bOld += base.u * use;
            bNew += last.u * use;
            bN++;
          }
          var pct = (last.u - base.u) / base.u;
          if (pct >= 0.05)
            rises.push({
              id: p.id,
              name: p.name,
              unit: p.unit,
              from: r2(base.u),
              to: r2(last.u),
              since: new Date(base.t).toISOString().slice(0, 10),
              pct: Math.round(pct * 100),
              monthly: r2((last.u - base.u) * use),
              supplier: last.s,
            });
        }
      }
      var best = null;
      rc.forEach(function (x) {
        if (x.s === last.s || x.t < now - 90 * D) return;
        var newer = rc.find(function (y) {
          return y.s === x.s;
        });
        if (newer !== x) return; // only each supplier's latest price
        if (!best || x.u < best.u) best = x;
      });
      if (best && best.u < last.u * 0.97)
        switches.push({
          id: p.id,
          name: p.name,
          unit: p.unit,
          supplier: best.s,
          price: r2(best.u),
          on: new Date(best.t).toISOString().slice(0, 10),
          current: r2(last.u),
          currentSupplier: last.s,
          pct: Math.round((1 - best.u / last.u) * 100),
          monthly: r2((last.u - best.u) * use),
        });
    });
    var by = function (a, b) {
      return b.monthly - a.monthly || b.pct - a.pct;
    };
    return {
      rises: rises.sort(by),
      switches: switches.sort(by),
      basket: bN >= 3 && bOld > 0 ? { pct: Math.round(((bNew - bOld) / bOld) * 1000) / 10, monthly: r2(bNew - bOld), products: bN } : null,
    };
  },
  // Prime cost for a month = food used + labor. rows: that month's labor_days. A 'manual' total (from
  // payroll) replaces Square's daily timecard totals. Returns null when there's no labor for the month.
  primeCost: function (rows, revenue, foodUsed) {
    rows = rows || [];
    var r2 = FIN.r2,
      manual = rows.find(function (x) {
        return x.source === "manual";
      }),
      sq = rows.filter(function (x) {
        return x.source === "square";
      }),
      add = function (k) {
        return sq.reduce(function (a, x) {
          return a + (+x[k] || 0);
        }, 0);
      };
    if (!manual && !sq.length) return null;
    var labor = manual ? +manual.cost : add("cost"),
      food = +foodUsed || 0,
      rev = +revenue || 0,
      pct = function (n) {
        return rev > 0 ? Math.round((n / rev) * 1000) / 10 : null;
      };
    return {
      source: manual ? "manual" : "square",
      labor: r2(labor),
      food: r2(food),
      prime: r2(food + labor),
      hours: manual ? null : r2(add("hours")),
      noRateHours: manual ? 0 : r2(add("no_rate_hours")),
      pct: pct(food + labor),
      laborPct: pct(labor),
      foodPct: pct(food),
    };
  },
  // Usage forecast for one product from its movements (used + wasted + sold), in local days.
  // level: average a day over the last 4 weeks (same as weekly()/7). With 3+ weeks of history, a
  // day-of-week pattern from the last 8 weeks, pulled toward 1 when there are few weeks, so Friday
  // can be 1.4x and Monday 0.7x. sigma: how far real days land from the forecast, for safety stock.
  forecast: function (moves, now) {
    now = now || Date.now();
    var D = 864e5,
      day0 = new Date(now);
    day0.setHours(0, 0, 0, 0);
    var t0 = day0.getTime(),
      first = t0,
      use = {};
    (moves || []).forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      if (t < first) first = t;
      if (m.type !== "used" && m.type !== "wasted" && m.type !== "sold") return;
      var d = Math.floor((t0 - new Date(new Date(t).setHours(0, 0, 0, 0)).getTime()) / D + 0.5); // days ago, 0 = today
      if (d >= 1 && d <= 56) use[d] = (use[d] || 0) + (+m.qty || 0); // completed days only: today is partial
    });
    var hist = Math.max(7, Math.min(56, Math.floor((t0 - first) / D) + 1)),
      sum = function (a, b) {
        var s = 0;
        for (var i = a; i < b; i++) s += use[i] || 0;
        return s;
      },
      lw = Math.min(28, hist),
      level = sum(1, lw + 1) / lw,
      f = [1, 1, 1, 1, 1, 1, 1],
      weeks = Math.floor(hist / 7);
    if (weeks >= 3 && level > 0) {
      var n = weeks * 7,
        avg = sum(1, n + 1) / n,
        by = [0, 0, 0, 0, 0, 0, 0],
        cnt = [0, 0, 0, 0, 0, 0, 0];
      for (var i = 1; i <= n; i++) {
        var dow = new Date(t0 - i * D + D / 2).getDay();
        by[dow] += use[i] || 0;
        cnt[dow]++;
      }
      if (avg > 0) {
        f = by.map(function (s, k) {
          var raw = s / cnt[k] / avg;
          return (cnt[k] * raw + 3) / (cnt[k] + 3); // like 3 extra average weeks: few weeks, small pattern
        });
        var mean =
          f.reduce(function (a, b) {
            return a + b;
          }, 0) / 7;
        f = f.map(function (x) {
          return x / mean;
        });
      }
    }
    var dw = function (i) {
        return new Date(t0 - i * D + D / 2).getDay();
      },
      ss = 0,
      nn = Math.min(28, hist);
    for (var j = 1; j <= nn; j++) {
      var e = (use[j] || 0) - level * f[dw(j)];
      ss += e * e;
    }
    var sigma = nn > 1 ? Math.sqrt(ss / (nn - 1)) : 0,
      names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      busy = f
        .map(function (x, k) {
          return { x: x, k: k };
        })
        .filter(function (o) {
          return weeks >= 4 && o.x >= 1.25;
        })
        .sort(function (a, b) {
          return b.x - a.x;
        })
        .slice(0, 2)
        .map(function (o) {
          return names[o.k];
        });
    return { level: level, factors: f, sigma: sigma, weeks: weeks, busy: busy, t0: t0 };
  },
  // Forecast use over the next n days, starting today.
  fsum: function (fc, n) {
    var s = 0,
      whole = Math.floor(n);
    for (var i = 0; i < whole; i++) s += fc.level * fc.factors[new Date(fc.t0 + i * 864e5 + 432e5).getDay()];
    if (n > whole) s += (n - whole) * fc.level * fc.factors[new Date(fc.t0 + whole * 864e5 + 432e5).getDay()];
    return s;
  },
  // Days until `on` runs out at the forecast (null when nothing is being used).
  daysLeft: function (fc, on) {
    if (!(fc.level > 0)) return null;
    var left = +on || 0;
    for (var i = 0; i < 365; i++) {
      var u = fc.level * fc.factors[new Date(fc.t0 + i * 864e5 + 432e5).getDay()];
      if (u >= left) return i + (u > 0 ? left / u : 0);
      left -= u;
    }
    return 365;
  },
  // Safety stock: enough for 95% of delivery windows (1.65 x the day-to-day swing x sqrt(lead days)),
  // never less than 1 day of average use or more than max(3, lead) days.
  safety: function (fc, lead) {
    if (!(fc.level > 0)) return 0;
    var z = 1.65 * fc.sigma * Math.sqrt(Math.max(1, lead));
    return Math.min(Math.max(z, fc.level), fc.level * Math.max(3, lead));
  },
  outcome: function (d, M, now) {
    if (!d.acted_at || !d.product_id || d.kind !== "waste") return { state: "na" };
    var t0 = new Date(d.acted_at).getTime(),
      days = (now - t0) / 864e5,
      bl = d.baseline || {};
    if (days < 14) return { state: "measuring", days: Math.floor(days), need: 14 };
    var mm = M.filter(function (m) {
        var t = new Date(m.created_at).getTime();
        return m.product_id === d.product_id && t >= t0 && t < now;
      }),
      wk = days / 7,
      w =
        FIN.sum(
          mm.filter(function (m) {
            return m.type === "wasted";
          }),
          "value",
        ) / wk,
      sl =
        FIN.sum(
          mm.filter(function (m) {
            return m.type === "sold";
          }),
          "qty",
        ) / wk;
    if (bl.sold_wk > 0 && sl < bl.sold_wk * 0.8)
      return {
        state: "inconclusive",
        why: "Sales also fell, so lower waste may only reflect selling less.",
      };
    var sv = bl.waste_wk - w;
    if (sv <= 0) return { state: "no_improvement" };
    return {
      state: "verified",
      before: FIN.r2(bl.waste_wk),
      after: FIN.r2(w),
      perWeek: FIN.r2(sv),
      total: FIN.r2(sv * wk),
    };
  },
};
window.StockwatchFIN = FIN;

;
// ==== js/features.js ====
/* Stockwatch: decisions, charts, AI insights and recipes, suppliers, More page, render */
function baseline(pid) {
  var a = Date.now() - 28 * 864e5,
    l = M.filter(function (m) {
      return m.product_id === pid && new Date(m.created_at).getTime() >= a;
    });
  return {
    waste_wk: FIN.r2(
      FIN.sum(
        l.filter(function (m) {
          return m.type === "wasted";
        }),
        "value",
      ) / 4,
    ),
    sold_wk:
      FIN.sum(
        l.filter(function (m) {
          return m.type === "sold";
        }),
        "qty",
      ) / 4,
    window_days: 28,
  };
}
function dcHtml() {
  var F = FIN.findings({ P: P, B: B, M: M, now: Date.now() });
  FIND = F.items;
  var st = function (k) {
      return DEC.find(function (d) {
        return d.key === k;
      });
    },
    open = F.items.filter(function (x) {
      var d = st(x.key);
      return !d || d.status === "open" || d.status === "testing";
    }),
    col = { High: "var(--red)", Medium: "var(--gold)", Low: "var(--mut)" };
  var cards = open
    .slice(0, 8)
    .map(function (x) {
      var d = st(x.key),
        im = x.impact;
      return (
        '<div class="card" style="margin-bottom:10px;border-left:4px solid ' +
        col[x.pri] +
        '"><div class="row sp"><b>' +
        esc(x.title) +
        '</b><span class="row"><span class="tag ' +
        (x.pri === "High" ? "r" : x.pri === "Medium" ? "g" : "") +
        '">' +
        x.pri +
        ' priority</span><span class="tag">Confidence: ' +
        x.conf +
        "</span>" +
        (d && d.status === "testing" ? '<span class="tag g">Testing</span>' : "") +
        '</span></div><p style="margin:6px 0">' +
        esc(x.what) +
        '</p><ul class="mut" style="margin:0 0 6px 18px;padding:0">' +
        x.data
          .map(function (l) {
            return "<li>" + esc(l) + "</li>";
          })
          .join("") +
        '</ul><div class="mut">Why it matters: ' +
        esc(x.why) +
        '</div><div style="margin-top:6px"><b>' +
        (im.amt == null ? "Impact not calculable yet" : FIN.$(im.amt)) +
        '</b> <span class="tag">' +
        im.basis +
        '</span> <span class="mut">' +
        esc(im.how) +
        '</span></div><div style="margin-top:6px"><b>Do this:</b> ' +
        esc(x.action) +
        '</div><div class="mut" style="margin-top:4px">To improve this finding: ' +
        esc(x.missing) +
        '</div><div class="row" style="margin-top:10px"><button data-a="go" data-id="' +
        x.view +
        '">Investigate</button>' +
        (d && d.status === "testing"
          ? ""
          : "<button data-a='dstat' data-s='testing' data-id='" +
            esc(x.key) +
            "'>Test it</button>") +
        "<button class='pri' data-a='dstat' data-s='done' data-id='" +
        esc(x.key) +
        "'>Mark done</button><button data-a='dstat' data-s='dismissed' data-id='" +
        esc(x.key) +
        "'>Dismiss</button></div></div>"
      );
    })
    .join("");
  return (
    '<h3 style="margin-top:0">Decision center</h3><p class="mut" style="margin:0 0 10px">Findings come only from your recorded data. Each shows its evidence, how the number was calculated, and whether it is an actual, calculated, or estimated figure.</p>' +
    (cards ||
      '<div class="card"><b>No open findings.</b> <span class="mut">Nothing in your recorded data needs attention right now.</span></div>') +
    (open.length > 8
      ? '<p class="mut">' +
        (open.length - 8) +
        " more findings are waiting. Resolve these first.</p>"
      : "") +
    (F.notes.length
      ? '<div class="mut" style="margin-top:8px">Not enough data yet: ' +
        esc(F.notes.join(" ")) +
        "</div>"
      : "")
  );
}
function decHist() {
  var h = DEC.filter(function (d) {
    return d.status !== "open";
  }).sort(function (a, b) {
    return String(b.acted_at || b.created_at) < String(a.acted_at || a.created_at) ? -1 : 1;
  });
  if (!h.length) return "";
  var tot = 0;
  var rows = h
    .map(function (d) {
      var o = FIN.outcome(d, M, Date.now()),
        ln;
      if (o.state === "verified") {
        tot += o.total;
        ln =
          "Verified: waste went from " +
          money(o.before) +
          " to " +
          money(o.after) +
          " per week. About " +
          money(o.total) +
          " saved so far.";
      } else if (o.state === "measuring")
        ln =
          "Measuring: " +
          o.days +
          " of " +
          o.need +
          " days. Verified results need at least 14 days of comparison.";
      else if (o.state === "inconclusive") ln = "Inconclusive. " + o.why;
      else if (o.state === "no_improvement") ln = "No improvement measured yet.";
      else
        ln =
          d.status === "dismissed"
            ? "Dismissed."
            : "Outcome tracking is available for waste decisions only.";
      return (
        '<div class="item"><span><b>' +
        esc(d.title) +
        '</b><br><span class="mut">' +
        d.status +
        (d.acted_at ? " · " + d.acted_at.slice(0, 10) : "") +
        " · " +
        esc(ln) +
        "</span></span></div>"
      );
    })
    .join("");
  return (
    '<h3>Decision history</h3><div class="card" style="margin-bottom:10px"><span class="mut">VERIFIED SAVINGS FROM ACTIONS YOU TOOK</span><div style="font-size:28px;font-weight:700;color:var(--sage2)">' +
    money(tot) +
    '</div><div class="mut">Counts only waste reductions confirmed by a 14-day before and after comparison. Projected savings are never included.</div></div>' +
    rows
  );
}
function priceChart(pid, unit) {
  var rc = M.filter(function (m) {
    return m.product_id === pid && m.type === "received" && +m.qty > 0 && +m.value > 0;
  }).sort(function (x, y) {
    return new Date(x.created_at) - new Date(y.created_at);
  });
  if (rc.length < 2)
    return '<div class="mut">Needs at least two priced deliveries of this product.</div>';
  var u = function (m) {
      return m.value / m.qty;
    },
    t0 = new Date(rc[0].created_at).getTime(),
    t1 = new Date(rc[rc.length - 1].created_at).getTime(),
    pr = rc.map(u),
    lo = Math.min.apply(null, pr),
    hi = Math.max.apply(null, pr),
    W = 320,
    H = 130,
    X = function (m) {
      return 36 + ((new Date(m.created_at).getTime() - t0) / (t1 - t0 || 1)) * (W - 52);
    },
    Y = function (v) {
      return 12 + (H - 34) * (1 - (v - lo) / (hi - lo || 1));
    },
    // Suppliers keep their color in a fixed order; past three they share a neutral gray.
    cs = ["var(--c1)", "var(--c2)", "var(--c3)", "#9aa39c", "#9aa39c"],
    sup = {};
  rc.forEach(function (m) {
    var k = m.reason || "No supplier";
    (sup[k] = sup[k] || []).push(m);
  });
  var nm = Object.keys(sup);
  return (
    '<svg viewBox="0 0 ' +
    W +
    " " +
    H +
    '" width="100%"><text x="2" y="16" font-size="10" fill="#68736b">' +
    money(hi) +
    '</text><text x="2" y="' +
    (H - 22) +
    '" font-size="10" fill="#68736b">' +
    money(lo) +
    "</text>" +
    nm
      .map(function (k, i) {
        var l = sup[k];
        return (
          '<polyline points="' +
          l
            .map(function (m) {
              return X(m) + "," + Y(u(m));
            })
            .join(" ") +
          '" fill="none" stroke="' +
          cs[Math.min(i, 4)] +
          '" stroke-width="2" stroke-linejoin="round"></polyline>' +
          l
            .map(function (m) {
              return (
                '<circle cx="' +
                X(m) +
                '" cy="' +
                Y(u(m)) +
                '" r="4" fill="' +
                cs[Math.min(i, 4)] +
                '" stroke="#fff" stroke-width="2"><title>' +
                esc(k) +
                " " +
                m.created_at.slice(0, 10) +
                ": " +
                money(u(m)) +
                "</title></circle>"
              );
            })
            .join("")
        );
      })
      .join("") +
    '<text x="36" y="' +
    (H - 6) +
    '" font-size="10" fill="#68736b">' +
    new Date(rc[0].created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
    '</text><text x="' +
    (W - 16) +
    '" y="' +
    (H - 6) +
    '" text-anchor="end" font-size="10" fill="#68736b">' +
    new Date(rc[rc.length - 1].created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
    '</text></svg>' +
    (nm.length > 1
      ? '<div class="legend">' +
        nm
          .map(function (k, i) {
            return '<span><i style="background:' + cs[Math.min(i, 4)] + '"></i>' + esc(k) + "</span>";
          })
          .join("") +
        "</div>"
      : "") +
    '</div><div class="mut">Price per ' +
    esc(unit) +
    " = delivery cost divided by quantity, from your recorded deliveries.</div>"
  );
}
function banner(d) {
  return d
    ? '<div class="card" style="border-left:4px solid var(--gold);margin-bottom:8px"><b>AI is not connected, so the built-in reader was used.</b><br><span class="mut">' +
        esc(d) +
        " Check every row carefully.</span></div>"
    : "";
}
async function aiTest() {
  var o = $("aitest");
  o.textContent = "Testing…";
  var r = await sb.functions.invoke(FN, {
    body: { mode: "inventory", text: "2 lb test flour", today: ld() },
  });
  if (r.error || !r.data || r.data.error) {
    o.innerHTML =
      '<b style="color:var(--red)">Not working.</b> ' +
      esc((r.data && r.data.error) || (await fnErr(r)) || "unknown error");
    return;
  }
  o.innerHTML =
    '<b style="color:var(--sage2)">Working.</b> The AI function answered with ' +
    (r.data.rows || []).length +
    " row(s).";
}
function wh(d, t) {
  var tm = t && /^\d{1,2}:\d{2}/.test(t) ? t.slice(0, 5) : "12:00";
  if (tm.length < 5) tm = "0" + tm;
  return new Date(d + "T" + tm + ":00").toISOString();
}
function heatmap(a, b) {
  var DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    hl = function (h) {
      return (h % 12 || 12) + (h < 12 ? "am" : "pm");
    },
    g = [],
    cnt = 0;
  for (var d = 0; d < 7; d++) {
    g.push([]);
    for (var h = 0; h < 24; h++) g[d].push(0);
  }
  M.forEach(function (m) {
    if (m.type !== "sold") return;
    var t = new Date(m.created_at),
      ms = t.getTime();
    if (ms < a || ms >= b) return;
    g[(t.getDay() + 6) % 7][t.getHours()] += +m.revenue || 0;
    cnt++;
  });
  var ht = [],
    dt = [];
  for (var h = 0; h < 24; h++) {
    var sh = 0;
    for (var d = 0; d < 7; d++) sh += g[d][h];
    ht.push(sh);
  }
  for (var d = 0; d < 7; d++)
    dt.push(
      g[d].reduce(function (x, y) {
        return x + y;
      }, 0),
    );
  var hrs = [];
  ht.forEach(function (v, h) {
    if (v > 0) hrs.push(h);
  });
  if (cnt < 10 || hrs.length < 3)
    return {
      html: '<div class="mut">Import sales that include times (a POS export) to see your busiest and slowest hours.</div>',
      tips: [],
    };
  var lo = Math.min.apply(null, hrs),
    hi = Math.max.apply(null, hrs),
    n = hi - lo + 1,
    mx = Math.max.apply(null, [].concat.apply([], g).concat([1])),
    tips = [];
  var html =
    '<div style="overflow-x:auto"><div style="display:grid;grid-template-columns:34px repeat(' +
    n +
    ",minmax(14px,1fr));gap:2px;font-size:10px;min-width:" +
    (40 + n * 16) +
    'px" class="mut"><span></span>';
  for (var h = lo; h <= hi; h++)
    html += '<span style="text-align:center">' + ((h - lo) % 2 === 0 ? hl(h) : "") + "</span>";
  for (var d = 0; d < 7; d++) {
    html += "<span>" + DN[d] + "</span>";
    for (var h = lo; h <= hi; h++)
      html +=
        '<div title="' +
        DN[d] +
        " " +
        hl(h) +
        ": " +
        money(g[d][h]) +
        '" style="height:18px;border-radius:3px;background:rgba(102,129,109,' +
        (0.06 + (0.94 * g[d][h]) / mx).toFixed(2) +
        ')"></div>';
  }
  html += '</div></div><div class="mut" style="margin-top:6px">Darker means more revenue.</div>';
  var avg =
      hrs.reduce(function (x, h) {
        return x + ht[h];
      }, 0) / n,
    pk = hrs.reduce(function (x, h) {
      return ht[h] > ht[x] ? h : x;
    }, hrs[0]);
  var slow = [];
  for (var h = lo; h <= hi; h++) if (ht[h] < avg * 0.5) slow.push(h);
  tips.push([
    "Your busiest hour is " + hl(pk),
    "About " +
      money(ht[pk]) +
      " in sales. Make sure your top sellers are prepped and fully stocked before then.",
  ]);
  if (slow.length)
    tips.push([
      "Slow hours: " + slow.slice(0, 4).map(hl).join(", "),
      "These earn less than half of an average open hour. Try a happy-hour deal, a bundle, or schedule prep, cleaning, and deliveries then instead of paying idle labor.",
    ]);
  var dd = [];
  for (var d = 0; d < 7; d++) if (dt[d] > 0) dd.push(d);
  if (dd.length >= 4) {
    var da =
        dd.reduce(function (x, d) {
          return x + dt[d];
        }, 0) / dd.length,
      sd = dd.reduce(function (x, d) {
        return dt[d] < dt[x] ? d : x;
      }, dd[0]);
    if (dt[sd] < da * 0.7)
      tips.push([
        DN[sd] + " is your slowest day",
        "About " +
          Math.round((1 - dt[sd] / da) * 100) +
          "% below your average day. Order and prep less for it, and test a promotion to fill it.",
      ]);
  }
  return { html: html, tips: tips };
}
function aiKey() {
  return "sw_ai_" + biz.id + "_" + per + "_" + ld();
}
function aiHtml(rows) {
  var col = {
    waste: "var(--red)",
    margin: "var(--gold)",
    supply: "var(--sage2)",
    revenue: "var(--sage)",
    ops: "var(--mut)",
  };
  return (
    rows
      .map(function (x) {
        return (
          '<div class="item" style="border-left:4px solid ' +
          (col[x.kind] || "var(--sage)") +
          '"><span><b>' +
          esc(x.title) +
          '</b><br><span class="mut">' +
          esc(x.detail) +
          "</span><br>→ " +
          esc(x.action) +
          '</span><span class="tag">' +
          esc(x.impact || "") +
          "</span></div>"
        );
      })
      .join("") +
    '<p class="mut">AI suggestions are estimates based on your logged data, not accounting advice.</p>'
  );
}
function aiCached() {
  try {
    var c = localStorage.getItem(aiKey());
    return c ? aiHtml(JSON.parse(c)) : "";
  } catch (e) {
    return "";
  }
}
async function aiInsights() {
  var o = $("aiins");
  o.textContent = "Analyzing your numbers…";
  var R = range(),
    S = statsP(R.a, R.b);
  var sum = {
    period: per,
    revenue: tot2("sold", "revenue", R.a, R.b),
    ingredientCost: tot2("sold", "value", R.a, R.b),
    waste: tot2("wasted", "value", R.a, R.b),
    spentOnDeliveries: tot2("received", "value", R.a, R.b),
    topWaste: S.slice()
      .sort(function (x, y) {
        return y.waste - x.waste;
      })
      .slice(0, 5)
      .map(function (r) {
        return { name: r.p.name, wasteCost: Math.round(r.waste), unitsSold: r.sold };
      }),
    bestSellers: S.slice()
      .sort(function (x, y) {
        return y.sold - x.sold;
      })
      .slice(0, 5)
      .map(function (r) {
        return { name: r.p.name, sold: r.sold, profit: Math.round(r.profit) };
      }),
    thinMargins: P.filter(function (p) {
      return +p.sell_price > 0;
    })
      .map(function (p) {
        var k = ucost(p);
        return {
          name: p.name,
          price: p.sell_price,
          cost: +k.toFixed(2),
          marginPct: Math.round(((p.sell_price - k) / p.sell_price) * 100),
        };
      })
      .filter(function (x) {
        return x.marginPct < 35;
      })
      .slice(0, 6),
    priceIncreases: priceInfo()
      .filter(function (x) {
        return x.ch >= 0.1;
      })
      .slice(0, 5)
      .map(function (x) {
        return { name: x.p.name, increasePct: Math.round(x.ch * 100) };
      }),
    supplierSpend: group(
      M.filter(function (m) {
        var t = new Date(m.created_at).getTime();
        return m.type === "received" && t >= R.a && t < R.b;
      }),
      function (m) {
        return m.reason || "none";
      },
    ),
    busyAndSlowTimes: heatmap(R.a, R.b).tips,
    menuItems: menuStats(R.a, R.b).slice(0, 8),
  };
  var r = await sb.functions.invoke(FN, {
    body: { mode: "insights", text: JSON.stringify(sum), today: ld() },
  });
  if (r.error || !r.data || r.data.error) {
    o.innerHTML =
      '<div class="card" style="border-left:4px solid var(--red)"><b>AI is not connected yet.</b><br><span class="mut">' +
      esc((r.data && r.data.error) || (await fnErr(r)) || "unknown error") +
      " Your savings estimate and recommendations above work without AI.</span></div>";
    return;
  }
  var rows = (r.data.rows || []).filter(function (x) {
    return x && x.title;
  });
  if (!rows.length) {
    o.innerHTML = (r.data.rows || []).length
      ? '<div class="card" style="border-left:4px solid var(--gold)"><b>Your AI function is the old version.</b><br><span class="mut">It answered, but it does not know the recommendations mode. Replace the code in clever-handler with the latest version and deploy it again.</span></div>'
      : "No recommendations yet. Log more deliveries, sales, and waste first.";
    return;
  }
  try {
    localStorage.setItem(aiKey(), JSON.stringify(rows));
  } catch (e) {}
  o.innerHTML = aiHtml(rows);
}
var aiMenu = [];
async function aiRecipes() {
  var t = $("amt").value.trim(),
    o = $("amout");
  if (!t) {
    o.textContent = "Paste your menu first.";
    return;
  }
  o.textContent = "Building recipes from your stock…";
  var r = await sb.functions.invoke(FN, {
    body: {
      mode: "recipes",
      text: JSON.stringify({
        menu: t,
        products: P.map(function (p) {
          return p.name + " (" + p.unit + ")";
        }),
      }),
      today: ld(),
    },
  });
  if (r.error || !r.data || r.data.error) {
    o.textContent =
      "AI reader problem: " + ((r.data && r.data.error) || (await fnErr(r)) || "unknown error");
    return;
  }
  aiMenu = (r.data.rows || [])
    .map(function (d) {
      return {
        name: String(d.name || "").trim(),
        price: +d.price || 0,
        ing: (d.ingredients || [])
          .map(function (i) {
            var p = P.find(function (x) {
              return (
                String(i.product || "")
                  .toLowerCase()
                  .indexOf(x.name.toLowerCase()) === 0
              );
            });
            return p && +i.qty > 0 ? { p: p, qty: +i.qty } : null;
          })
          .filter(Boolean),
      };
    })
    .filter(function (d) {
      return d.name && d.ing.length;
    });
  if (!aiMenu.length) {
    o.textContent =
      "No dishes could be built from your current stock items. Add your ingredients in Receive first.";
    return;
  }
  o.innerHTML =
    '<p class="mut">These amounts are AI estimates. Remove any you do not want, then add. You can edit a dish afterwards.</p>' +
    aiMenu
      .map(function (d, i) {
        return (
          '<div class="item"><span><b>' +
          esc(d.name) +
          "</b> · " +
          money(d.price) +
          '<br><span class="mut">' +
          d.ing
            .map(function (g) {
              return num(g.qty) + " " + esc(g.p.unit) + " " + esc(g.p.name);
            })
            .join(" · ") +
          '</span></span><button class="bad" data-a="amrm" data-id="' +
          i +
          '">Remove</button></div>'
        );
      })
      .join("") +
    '<button class="pri" data-a="amadd">Add these menu items</button>';
}
async function aiMenuAdd() {
  var ok = 0;
  for (var d of aiMenu) {
    if (!d) continue;
    var r = await sb
      .from("menu_items")
      .insert({ business_id: biz.id, name: d.name, price: d.price })
      .select("id")
      .single();
    if (r.error) continue;
    var ri = await sb.from("menu_ingredients").insert(
      d.ing.map(function (g) {
        return { business_id: biz.id, menu_item_id: r.data.id, product_id: g.p.id, qty: g.qty };
      }),
    );
    if (!ri.error) ok++;
  }
  aiMenu = [];
  await load();
  toast("Added " + ok + " menu items");
}
function sid(n) {
  var z = SU.find(function (x) {
    return x.name.toLowerCase() === String(n || "").toLowerCase();
  });
  return z ? z.id : null;
}
function recs() {
  var o = [];
  P.forEach(function (p) {
    var s = SU.find(function (x) {
        return x.id === p.supplier_id;
      }),
      lead = s ? +s.lead_days || 2 : 2,
      // Forecast with the day-of-week pattern (FIN.forecast): enough to last until the delivery arrives
      // plus safety stock, and an order that covers a week after it arrives.
      fc = FIN.forecast(
        M.filter(function (m) {
          return m.product_id === p.id;
        }),
      ),
      d = fc.level,
      on = tot(p),
      mn = +p.min_qty || 0,
      safe = FIN.safety(fc, lead),
      rp = Math.max(FIN.fsum(fc, lead) + safe, mn);
    if (!(rp > 0) || on > rp) return;
    var q = Math.max(1, Math.ceil(FIN.fsum(fc, lead + 7) + Math.max(safe, mn) - on - 1e-9));
    if (d === 0) q = Math.max(1, Math.ceil(mn * 2 - on));
    if (hasPack(p)) q = Math.ceil(q / +p.pack_size) * +p.pack_size; // suppliers sell whole packs
    var out = FIN.daysLeft(fc, on);
    o.push({
      p: p,
      s: s,
      lead: lead,
      q: q,
      on: on,
      out: out,
      by: out === null ? 0 : Math.floor(out - lead),
      cost: q * ucost(p),
      busy: fc.busy,
      safe: safe,
    });
  });
  return o.sort(function (a, b) {
    return a.by - b.by;
  });
}
function rrow(r) {
  return (
    '<div class="item"><span><b>' +
    esc(r.p.name) +
    '</b><br><span class="mut">' +
    num(r.on) +
    " " +
    esc(r.p.unit) +
    " left" +
    (r.out !== null ? " · about " + Math.round(r.out) + " days of stock" : "") +
    (r.busy && r.busy.length ? " · busiest " + r.busy.join(" & ") : "") +
    (r.s ? " · " + esc(r.s.name) + ", " + r.lead + "d delivery" : "") +
    '</span></span><span class="row"><span class="tag ' +
    (r.by <= 0 ? "r" : "g") +
    '">' +
    (r.by <= 0 ? "Order today" : "Order in " + r.by + "d") +
    "</span><b>Order " +
    esc(orderQty(r)) +
    "</b></span></div>"
  );
}
// "2 case (48 bottle)" when the product comes in packs, otherwise "48 bottle".
function orderQty(r) {
  var base = num(r.q) + " " + r.p.unit;
  return hasPack(r.p) ? packText(r.p, r.q) + " (" + base + ")" : base;
}
function ordTxt(l, s) {
  return (
    "Hi" +
    (s ? " " + s.name : "") +
    ",\n\nI'd like to order:\n" +
    l
      .map(function (r) {
        return "- " + r.p.name + ": " + orderQty(r);
      })
      .join("\n") +
    "\n\nThank you,\n" +
    biz.name
  );
}
function priceInfo() {
  var out = [];
  P.forEach(function (p) {
    var rc = M.filter(function (m) {
      return m.product_id === p.id && m.type === "received" && +m.qty > 0 && +m.value > 0;
    });
    if (rc.length < 2) return;
    var u = function (m) {
        return m.value / m.qty;
      },
      by = {};
    rc.forEach(function (m) {
      var k = m.reason || "";
      if (k && !(k in by)) by[k] = u(m);
    });
    var ks = Object.keys(by).sort(function (a, b) {
      return by[a] - by[b];
    });
    out.push({
      p: p,
      prev: u(rc[1]),
      q: +rc[0].qty,
      last: u(rc[0]),
      ch: (u(rc[0]) - u(rc[1])) / u(rc[1]),
      lastSup: rc[0].reason,
      cheap: ks.length > 1 ? ks[0] : null,
      cp: ks.length > 1 ? by[ks[0]] : 0,
    });
  });
  return out;
}
function supForm(s) {
  s = s || {};
  ask(
    s.id ? "Edit supplier" : "Add supplier",
    [
      { k: "name", l: "Name", v: s.name },
      { k: "email", l: "Email", t: "email", v: s.email },
      { k: "phone", l: "Phone", v: s.phone },
      {
        k: "lead_days",
        l: "Delivery time (days)",
        t: "number",
        v: s.lead_days == null ? 2 : s.lead_days,
      },
      { k: "notes", l: "Notes", v: s.notes },
    ],
    async function (o) {
      if (!o.name.trim()) return toast("Enter a supplier name.");
      var row = {
          name: o.name.trim(),
          email: o.email || null,
          phone: o.phone || null,
          lead_days: +o.lead_days || 0,
          notes: o.notes || null,
        },
        r = s.id
          ? await sb.from("suppliers").update(row).eq("id", s.id)
          : await sb.from("suppliers").insert(Object.assign({ business_id: biz.id }, row));
      if (r.error) return toast(r.error.message);
      await refresh();
      toast("Supplier saved");
    },
  );
}
function shortDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
function priceWatchHtml() {
  var w = FIN.priceWatch(P, M),
    rows = function (list, f) {
      return (
        list.slice(0, 5).map(f).join("") +
        (list.length > 5
          ? '<details><summary class="mut" style="cursor:pointer;padding:8px 0">Show ' +
            (list.length - 5) +
            " more</summary>" +
            list.slice(5).map(f).join("") +
            "</details>"
          : "")
      );
    },
    per = function (x) {
      return x.monthly > 0 ? '<span class="num">' + money(x.monthly) + "</span> a month" : "";
    },
    rise = function (x) {
      return (
        '<div class="item"><span><b>' +
        esc(x.name) +
        '</b><br><span class="mut">' +
        money(x.from) +
        " → " +
        money(x.to) +
        " per " +
        esc(x.unit) +
        " since " +
        shortDate(x.since) +
        " · " +
        esc(x.supplier) +
        '</span></span><span class="row" style="gap:8px">' +
        per(x) +
        '<span class="tag r">Up ' +
        x.pct +
        "%</span></span></div>"
      );
    },
    sw = function (x) {
      return (
        '<div class="item"><span><b>' +
        esc(x.name) +
        '</b><br><span class="mut">' +
        esc(x.supplier) +
        " charged " +
        money(x.price) +
        " per " +
        esc(x.unit) +
        " on " +
        shortDate(x.on) +
        " · you last paid " +
        money(x.current) +
        " at " +
        esc(x.currentSupplier) +
        '</span></span><span class="row" style="gap:8px">' +
        (x.monthly > 0 ? "Save " + per(x) : "") +
        '<span class="tag">' +
        x.pct +
        "% less</span></span></div>"
      );
    },
    bk = w.basket,
    swTot = w.switches.reduce(function (a, x) {
      return a + x.monthly;
    }, 0),
    take = bk
      ? "Your ingredient prices are " +
        (bk.pct > 0.5 ? "up " + bk.pct + "%" : bk.pct < -0.5 ? "down " + -bk.pct + "%" : "flat") +
        " over about 90 days" +
        (Math.abs(bk.monthly) >= 1 ? " (" + money(Math.abs(bk.monthly)) + " a month " + (bk.monthly > 0 ? "more" : "less") + ")" : "") +
        "."
      : "";
  if (swTot >= 1) take += (take ? " " : "") + "Buying from the cheapest recent supplier could save about " + money(swTot) + " a month.";
  return (
    '<h3>Price watch</h3><div class="card" id="pwatch">' +
    (take ? '<p class="takeaway" style="margin-top:0">' + take + "</p>" : "") +
    (w.rises.length ? "<b>Going up</b>" + rows(w.rises, rise) : "") +
    (w.switches.length ? '<b style="display:block;margin-top:10px">Cheaper elsewhere</b>' + rows(w.switches, sw) : "") +
    (!w.rises.length && !w.switches.length
      ? '<p class="mut" style="margin:0">No price rises or cheaper suppliers yet. This fills in as you log deliveries with prices.</p>'
      : "") +
    '<details class="mhow"><summary>How this works</summary><p>Prices come from your deliveries. "Going up" compares your latest price with about 90 days ago (5% or more). "Cheaper elsewhere" uses another supplier\'s price from the last 90 days. Monthly amounts use how much you used or wasted in the last 30 days, and are largest first.</p></details></div>'
  );
}
function V_suppliers() {
  var rc = recs(),
    g = {},
    c90 = Date.now() - 90 * 864e5;
  rc.forEach(function (r) {
    var k = r.s ? r.s.id : "none";
    (g[k] = g[k] || []).push(r);
  });
  var nSup = Object.keys(g).length,
    allTot = rc.reduce(function (a, r) {
      return a + r.cost;
    }, 0);
  var h =
    '<div class="row sp" style="margin-bottom:14px"><h2 style="margin:0">Suppliers</h2><button class="pri" data-a="sadd">Add supplier</button></div><h3 style="margin-top:0">What to order</h3>' +
    (rc.length
      ? '<details class="mhow" style="margin:-4px 0 10px"><summary>How order amounts are worked out</summary><p>Each item is forecast from the last 4 weeks of use, with its own day-of-week pattern once there are 3 weeks of history (a Friday rush gets more than a quiet Monday). It is time to order when what is left won&#39;t last until the delivery arrives plus a safety buffer; the buffer grows with how much use swings from day to day (about 95% of deliveries without running out). The amount covers a week after the delivery. Your minimums and pack sizes always apply.</p></details>'
      : "") +
    (POS !== false && nSup > 1
      ? '<div class="card row sp" id="poall" style="margin-bottom:12px"><span><b>Order from everyone at once</b><br><span class="mut">' +
        nSup +
        " suppliers · about " +
        money(allTot) +
        '. Creates a draft for each; nothing is sent until you send it.</span></span><button class="pri" data-po="createAll">Create all purchase orders</button></div>'
      : "");
  h +=
    Object.keys(g)
      .map(function (k) {
        var s = SU.find(function (x) {
            return x.id === k;
          }),
          l = g[k],
          tc = l.reduce(function (a, r) {
            return a + r.cost;
          }, 0),
          em =
            (s && s.email
              ? '<a href="mailto:' +
                esc(s.email) +
                "?subject=" +
                encodeURIComponent("Order from " + biz.name) +
                "&body=" +
                encodeURIComponent(ordTxt(l, s)) +
                '"><button>Email order</button></a>'
              : "") +
            (s && s.phone
              ? '<a href="sms:' +
                esc(s.phone) +
                "?&body=" +
                encodeURIComponent(ordTxt(l, s)) +
                '"><button>Text order</button></a>'
              : "");
        return (
          '<div class="card" style="margin-bottom:12px"><div class="row sp" style="margin-bottom:8px"><b>' +
          (s ? esc(s.name) : "No supplier set") +
          '</b><span class="row"><span class="mut">About ' +
          money(tc) +
          (POS !== false
            ? '</span><button class="pri" data-po="create" data-id="' +
              k +
              '">Create purchase order</button>'
            : "</span>") +
          '<button data-a="scopy" data-id="' +
          k +
          '">Copy order</button>' +
          em +
          "</span></div>" +
          l.map(rrow).join("") +
          "</div>"
        );
      })
      .join("") || '<div class="card mut">Nothing needs ordering right now.</div>';
  h += poSection();
  h += priceWatchHtml();
  var pl = P.filter(function (p) {
      return (
        M.filter(function (m) {
          return m.product_id === p.id && m.type === "received" && +m.qty > 0 && +m.value > 0;
        }).length >= 2
      );
    }),
    ps =
      phsel &&
      pl.some(function (p) {
        return p.id === phsel;
      })
        ? phsel
        : pl[0] && pl[0].id,
    pp0 = ps && prod(ps);
  h +=
    '<h3>Price history</h3><div class="card">' +
    (pl.length
      ? '<label>Product<select id="phs">' +
        pl
          .map(function (p) {
            return (
              "<option value='" +
              p.id +
              "'" +
              (p.id === ps ? " selected" : "") +
              ">" +
              esc(p.name) +
              "</option>"
            );
          })
          .join("") +
        "</select></label>" +
        priceChart(ps, pp0.unit)
      : '<div class="mut">Needs at least two priced deliveries of the same product.</div>') +
    "</div>";
  h +=
    '<h3>Your suppliers</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">' +
    (SU.map(function (s) {
      var ps = P.filter(function (p) {
          return p.supplier_id === s.id;
        }),
        sp = M.filter(function (m) {
          return (
            m.type === "received" && m.reason === s.name && new Date(m.created_at).getTime() > c90
          );
        }).reduce(function (a, m) {
          return a + +m.value;
        }, 0);
      return (
        '<div class="card"><b>' +
        esc(s.name) +
        '</b><div class="mut">' +
        (s.phone ? esc(s.phone) + "<br>" : "") +
        (s.email ? esc(s.email) + "<br>" : "") +
        "Delivers in " +
        (s.lead_days || 0) +
        " day" +
        (+s.lead_days === 1 ? "" : "s") +
        "<br>" +
        ps.length +
        " product" +
        (ps.length === 1 ? "" : "s") +
        " · " +
        money(sp) +
        " spent, last 90 days" +
        (s.notes ? "<br>" + esc(s.notes) : "") +
        '</div><div class="row" style="margin-top:10px"><button data-a="sed" data-id="' +
        s.id +
        '">Edit</button><button class="bad" data-a="sdel" data-id="' +
        s.id +
        '">Delete</button></div></div>'
      );
    }).join("") ||
      '<div class="card mut">Add your suppliers with their delivery times. Then assign products to them in Stock, then Edit. Products also link automatically when you receive a delivery with a matching supplier name.</div>') +
    "</div>";
  return h;
}
function V_more() {
  return (
    '<h2>More</h2><div class="card"><p style="margin-top:0"><b>' +
    esc(biz.name) +
    '</b><br><span class="mut">' +
    esc(user.email) +
    '</span></p><div class="row">' +
    menuBtn() +
    '<button data-a="go" data-id="waste">Waste log</button><button data-a="exp">Export stock to CSV</button><button class="bad" data-a="out">Sign out</button></div></div><p class="mut">Team members and multiple locations are coming next.</p><div class="card" style="margin-top:12px"><b>AI connection</b><p class="mut" style="margin:2px 0 8px">Checks that the AI function is reachable and answering. Imports still work without it.</p><button data-a="aitest">Test AI connection</button><div id="aitest" style="margin-top:8px"></div></div>' +
    roleCard() +
    pushCard() +
    locationsCard() +
    (ROLE === "owner" ? alertsCard() : "") +
    teamCard() +
    squareCard() +
    installCard() +
    '<div class="card"><b>Help &amp; feedback</b><p class="mut" style="margin:2px 0 8px">How-to answers for every feature, and a way to tell us what to fix.</p><div class="row"><button data-a="go" data-id="help">Open Help</button><a href="privacy.html" target="_blank" rel="noopener" class="mut" style="align-self:center">Privacy</a><a href="terms.html" target="_blank" rel="noopener" class="mut" style="align-self:center">Terms</a></div></div>' +
    '<p class="mut">Stockwatch version ' +
    esc(appVersion()) +
    "</p>"
  );
}

// The release stamp from index.html (scripts/bump-version.ps1), so the More page always shows the real version.
function appVersion() {
  var s = document.querySelector('script[src*="js/core.js"]'),
    m = s && /[?&]v=([\w-]+)/.exec(s.getAttribute("src"));
  return m ? m[1] : "development";
}
/* ---------- morning email settings ---------- */
function browserTz() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Chicago";
  } catch (e) {
    return "America/Chicago";
  }
}
function hourLabel(h) {
  return (h % 12 || 12) + ":00 " + (h < 12 ? "am" : "pm");
}
function alertsCard() {
  if (ALERTS === false)
    return '<div class="card" style="margin-top:12px"><b>Morning email</b><p class="mut" style="margin:2px 0 0">Not set up yet. Run the morning email SQL in Supabase, then reload.</p></div>';
  if (!ALERTS) return "";
  var a = ALERTS,
    hours = "";
  for (var h = 4; h <= 11; h++)
    hours +=
      '<option value="' +
      h +
      '"' +
      (+a.send_hour === h ? " selected" : "") +
      ">" +
      hourLabel(h) +
      "</option>";
  return (
    '<div class="card" style="margin-top:12px"><b>Morning email</b>' +
    '<p class="mut" style="margin:2px 0 8px">A short email each morning with what is expired or expiring, what to order today, and supplier price increases. Sent to ' +
    esc(user.email) +
    ".</p>" +
    '<label class="row" style="font-weight:500"><input id="al-on" type="checkbox" style="width:auto"' +
    (a.email_enabled ? " checked" : "") +
    "> Send me the morning email</label>" +
    '<label class="row" style="font-weight:500"><input id="al-urgent" type="checkbox" style="width:auto"' +
    (a.only_urgent ? " checked" : "") +
    "> Only when something is urgent (expiring or needs ordering)</label>" +
    ("monthly_enabled" in a
      ? '<label class="row" style="font-weight:500"><input id="al-month" type="checkbox" style="width:auto"' +
        (a.monthly_enabled !== false ? " checked" : "") +
        "> Also send a month-end summary on the 1st (food cost, purchases, savings)</label>"
      : "") +
    '<div class="form" style="margin-top:8px"><label>Send at<select id="al-hour">' +
    hours +
    "</select></label></div>" +
    '<p class="mut" style="margin:8px 0">Time zone: ' +
    esc(a.timezone) +
    '</p><div class="row"><button data-a="altest">Send a test email now</button>' +
    ("monthly_enabled" in a
      ? '<button data-a="altestm">Send last month' + "'" + "s summary now</button>"
      : "") +
    '</div><div id="altest" class="mut" style="margin-top:8px"></div></div>'
  );
}
async function saveAlerts(patch) {
  patch.timezone = browserTz();
  patch.updated_at = new Date().toISOString();
  var r = await sb.from("alert_settings").update(patch).eq("business_id", biz.id).select().single();
  if (r.error) return toast("Could not save: " + r.error.message);
  ALERTS = r.data;
  toast("Email settings saved");
}
async function alertTest(monthly) {
  var o = $("altest");
  o.textContent = "Sending…";
  var r = await sb.functions.invoke("morning-digest", {
      body: monthly ? { test: true, monthly: true } : { test: true },
    }),
    m = r.data && r.data.error;
  if (!m && r.error) {
    m = r.error.message || "unknown error";
    try {
      var j = await r.error.context.json();
      m = j.error || j.message || m;
    } catch (x) {}
  }
  if (m) {
    o.innerHTML = '<b style="color:var(--red)">Not sent.</b> ' + esc(m);
    return;
  }
  o.innerHTML =
    '<b style="color:var(--sage2)">Sent.</b> Check ' + esc(user.email) + " (and your spam folder).";
}
function render() {
  if (!viewAllowed(view)) view = "today"; // e.g. staff can't open Decisions
  $("nav").innerHTML =
    '<div class="brand">Stockwatch</div>' +
    navItems()
      .map(function (n) {
        return (
          "<button data-v='" +
          n[0] +
          "' class='" +
          (n[0] ===
          (view === "product" || view === "count" ? "stock" : view === "po" ? "suppliers" : view)
            ? "on"
            : "") +
          "'><svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='" +
          IC[n[0]] +
          "'/></svg>" +
          n[1] +
          "</button>"
        );
      })
      .join("");
  var f = {
    today: V_today,
    stock: V_stock,
    receive: V_receive,
    sales: V_sales,
    suppliers: V_suppliers,
    menu: V_menu,
    waste: V_waste,
    insights: V_insights,
    more: V_more,
    count: V_count,
    welcome: V_welcome,
    product: V_product,
    po: V_po,
    alllocs: V_alllocs,
    help: V_help,
  };
  try {
    $("view").innerHTML = demoBanner() + locationBar() + f[view]();
    if (view === "stock") plist();
  } catch (e) {
    console.error(e);
    reportError("page", view + ": " + e.message, e.stack); // js/errors.js
    $("view").innerHTML =
      '<div class="card" style="border-left:4px solid var(--red)"><b>This page could not be shown.</b><p class="mut">' +
      esc(e.message) +
      "</p><button data-v='today'>Back to Today</button></div>";
  }
  netBar(); // the "no connection" / "waiting to send" bar (js/offline.js)
}

;
// ==== js/count.js ====
/* Stockwatch: stock counts. Pick an area, count each product, review the differences, apply. */

var COUNT_KEY = "sw_count_v1";
var AREA_SUGGESTIONS = ["Walk-in cooler", "Freezer", "Dry storage", "Front counter", "Bar"];
// COUNT is the count in progress: { area, vals: { productId: number }, show: bool, step: "pick"|"count"|"review"|"areas"|"done", result }
var COUNT = null;

function areasReady() {
  return !P.length || "area" in P[0];
}
function areaList() {
  var seen = {},
    out = [];
  P.forEach(function (p) {
    if (p.area && !seen[p.area]) {
      seen[p.area] = 1;
      out.push(p.area);
    }
  });
  return out.sort();
}
function countProducts(area) {
  return P.filter(function (p) {
    return area === "*" || (area === "-" ? !p.area : p.area === area);
  }).sort(function (a, b) {
    return a.name.localeCompare(b.name);
  });
}
function areaName(area) {
  return area === "*" ? "All products" : area === "-" ? "No area set" : area;
}
function saveCount() {
  try {
    if (COUNT && biz) localStorage.setItem(COUNT_KEY, JSON.stringify({ biz: biz.id, c: COUNT }));
    else localStorage.removeItem(COUNT_KEY);
  } catch (e) {}
}
function restoreCount() {
  try {
    var s = JSON.parse(localStorage.getItem(COUNT_KEY) || "null");
    if (s && biz && s.biz === biz.id && s.c && s.c.step === "count") return s.c;
  } catch (e) {}
  return null;
}
function counted() {
  return Object.keys((COUNT && COUNT.vals) || {}).filter(function (k) {
    return COUNT.vals[k] !== "" && COUNT.vals[k] != null && isFinite(+COUNT.vals[k]) && prod(k);
  });
}
function countLines() {
  return counted()
    .map(function (id) {
      var p = prod(id),
        exp = num(tot(p)),
        c = num(+COUNT.vals[id]),
        diff = num(c - exp),
        unit = ucost(p);
      return { p: p, expected: exp, counted: c, diff: diff, value: diff * unit, unit: unit };
    })
    .sort(function (a, b) {
      return a.value - b.value;
    });
}

/* ---------- screens ---------- */
function V_count() {
  if (!COUNT) COUNT = restoreCount() || { step: "pick", vals: {}, show: false };
  var s = COUNT.step;
  if (s === "count") return countScreen();
  if (s === "review") return reviewScreen();
  if (s === "areas") return areasScreen();
  if (s === "done") return doneScreen();
  return pickScreen();
}
function pickScreen() {
  var areas = areaList(),
    noArea = countProducts("-").length,
    btn = function (key, label, n) {
      return (
        '<button class="item" data-c="start" data-id="' +
        esc(key) +
        '" style="width:100%;text-align:left"><span><b>' +
        esc(label) +
        '</b><br><span class="mut">' +
        n +
        " product" +
        (n === 1 ? "" : "s") +
        "</span></span><span>Count →</span></button>"
      );
    };
  var h =
    '<div class="row sp" style="margin-bottom:6px"><h2 style="margin:0">Count stock</h2><button data-a="go" data-id="stock">Back to Stock</button></div>' +
    '<p class="mut" style="margin:0 0 14px">Walk one area at a time and enter what is actually on the shelf. You will see the differences before anything changes.</p>';
  if (!P.length)
    return h + '<div class="card mut">Add products in Receive first, then count them here.</div>';
  if (!areasReady())
    h +=
      '<div class="card" style="margin-bottom:12px;border-left:4px solid var(--gold)"><b>Storage areas are not set up yet.</b><p class="mut" style="margin:2px 0 0">Run the stock counts SQL in Supabase to count by area. You can still count all products at once.</p></div>';
  h += areas
    .map(function (a) {
      return btn(a, a, countProducts(a).length);
    })
    .join("");
  if (areas.length && noArea) h += btn("-", "No area set", noArea);
  h += btn("*", "All products", P.length);
  if (areasReady())
    h +=
      '<button data-c="areas" style="margin-top:6px">' +
      (areas.length ? "Change storage areas" : "Set up storage areas") +
      "</button>";
  setTimeout(countHistory, 0);
  return h + '<div id="counthist" style="margin-top:18px"></div>';
}
function countScreen() {
  var list = countProducts(COUNT.area),
    done = counted().filter(function (id) {
      return list.some(function (p) {
        return p.id === id;
      });
    }).length;
  return (
    '<div class="row sp" style="margin-bottom:6px"><h2 style="margin:0">' +
    esc(areaName(COUNT.area)) +
    '</h2><button data-c="cancel">Cancel</button></div>' +
    '<p class="mut" style="margin:0 0 10px">Enter what you count. Leave a product blank to skip it. <span id="cprog">' +
    done +
    " of " +
    list.length +
    " counted</span></p>" +
    '<label class="row" style="font-weight:500;margin-bottom:10px"><input id="cshow" type="checkbox" style="width:auto"' +
    (COUNT.show ? " checked" : "") +
    "> Show expected amounts</label>" +
    list
      .map(function (p) {
        var v = COUNT.vals[p.id];
        return (
          '<div class="item cntrow"><span style="flex:1;min-width:140px"><b>' +
          esc(p.name) +
          '</b><br><span class="mut">' +
          esc(p.unit) +
          (COUNT.show ? " · expected " + num(tot(p)) : "") +
          '</span></span><span class="row" style="flex-wrap:nowrap"><button class="cbtn" data-c="dec" data-id="' +
          p.id +
          '" aria-label="One less">−</button><input class="cnt" data-id="' +
          p.id +
          '" type="number" inputmode="decimal" step="any" min="0" placeholder="–" value="' +
          (v === undefined || v === null ? "" : esc(v)) +
          '" aria-label="' +
          esc(p.name) +
          ' count"><button class="cbtn" data-c="inc" data-id="' +
          p.id +
          '" aria-label="One more">+</button>' +
          (hasPack(p)
            ? '<button class="cbtn cpack" data-c="incpack" data-id="' +
              p.id +
              '" aria-label="Add one ' +
              esc(p.pack_unit) +
              '">+1 ' +
              esc(p.pack_unit) +
              "</button>"
            : "") +
          "</span></div>"
        );
      })
      .join("") +
    '<div class="countbar"><button class="pri" data-c="review">Review ' +
    '<span id="cnum">' +
    done +
    "</span> counted</button></div>"
  );
}
function reviewScreen() {
  var lines = countLines(),
    changed = lines.filter(function (l) {
      return l.diff !== 0;
    }),
    short = changed.reduce(function (a, l) {
      return a + (l.value < 0 ? l.value : 0);
    }, 0),
    over = changed.reduce(function (a, l) {
      return a + (l.value > 0 ? l.value : 0);
    }, 0);
  var h =
    '<div class="row sp" style="margin-bottom:6px"><h2 style="margin:0">Review count</h2><button data-c="back">Back to counting</button></div>' +
    '<p class="mut" style="margin:0 0 12px">' +
    esc(areaName(COUNT.area)) +
    " · " +
    lines.length +
    " product" +
    (lines.length === 1 ? "" : "s") +
    " counted. Nothing changes until you apply.</p>";
  if (!lines.length) return h + '<div class="card mut">You have not counted anything yet.</div>';
  h +=
    '<div class="grid" style="margin-bottom:14px">' +
    stat(changed.length, "Products that differ", changed.length ? "var(--gold)" : "") +
    (can("costs")
      ? stat(money(-short), "Short (missing stock)", short ? "var(--red)" : "") +
        stat(money(over), "Over (extra stock)") +
        stat(money(short + over), "Net difference", short + over < 0 ? "var(--red)" : "")
      : "") +
    "</div>";
  h += lines
    .map(function (l) {
      var tag =
        l.diff === 0
          ? '<span class="tag">Matches</span>'
          : '<span class="tag ' +
            (l.diff < 0 ? "r" : "g") +
            '">' +
            (l.diff > 0 ? "+" : "") +
            num(l.diff) +
            " " +
            esc(l.p.unit) +
            (can("costs") ? " · " + (l.value > 0 ? "+" : "") + money(l.value) : "") +
            "</span>";
      return (
        '<div class="item"><span><b>' +
        esc(l.p.name) +
        '</b><br><span class="mut">Expected ' +
        num(l.expected) +
        " · counted " +
        num(l.counted) +
        " " +
        esc(l.p.unit) +
        "</span></span>" +
        tag +
        "</div>"
      );
    })
    .join("");
  return (
    h +
    '<div class="countbar"><button class="pri" data-c="apply">' +
    (changed.length
      ? "Apply count and fix " + changed.length + " product" + (changed.length === 1 ? "" : "s")
      : "Finish count") +
    "</button></div>"
  );
}
function doneScreen() {
  var r = COUNT.result || {};
  return (
    '<h2>Count saved</h2><div class="card" style="border-left:4px solid var(--sage)"><b>' +
    esc(areaName(COUNT.area)) +
    ": " +
    (r.fixed || 0) +
    " product" +
    (r.fixed === 1 ? "" : "s") +
    " corrected</b>" +
    '<p class="mut" style="margin:4px 0 0">' +
    (can("costs")
      ? "Short " + money(-(r.short || 0)) + " · over " + money(r.over || 0) + ". "
      : "") +
    "Differences are logged as count adjustments in your history.</p>" +
    (r.errors && r.errors.length
      ? '<p style="color:var(--red);margin:8px 0 0">' +
        r.errors.length +
        " could not be saved: " +
        esc(r.errors[0]) +
        "</p>"
      : "") +
    '</div><div class="row" style="margin-top:12px"><button class="pri" data-c="new">Count another area</button><button data-a="go" data-id="stock">Back to Stock</button></div>'
  );
}
function areasScreen() {
  var areas = areaList(),
    opts = function (cur) {
      var all = AREA_SUGGESTIONS.concat(areas).filter(function (a, i, l) {
        return l.indexOf(a) === i;
      });
      return (
        '<option value="">No area</option>' +
        all
          .map(function (a) {
            return (
              '<option value="' +
              esc(a) +
              '"' +
              (a === cur ? " selected" : "") +
              ">" +
              esc(a) +
              "</option>"
            );
          })
          .join("") +
        '<option value="__new">New area…</option>'
      );
    };
  return (
    '<div class="row sp" style="margin-bottom:6px"><h2 style="margin:0">Storage areas</h2><button data-c="pick">Done</button></div>' +
    '<p class="mut" style="margin:0 0 12px">Put each product where it is stored, so each count is one walk through one area. Changes save as you go.</p>' +
    P.slice()
      .sort(function (a, b) {
        return a.name.localeCompare(b.name);
      })
      .map(function (p) {
        return (
          '<div class="item"><span><b>' +
          esc(p.name) +
          '</b><br><span class="mut">' +
          esc(p.category) +
          '</span></span><select class="areasel" data-id="' +
          p.id +
          '" style="width:auto;min-width:170px">' +
          opts(p.area || "") +
          "</select></div>"
        );
      })
      .join("")
  );
}

/* ---------- applying a count ---------- */
async function applyCountLine(l) {
  var p = l.p;
  if (l.diff < 0) {
    var left = -l.diff;
    for (var b of bs(p)) {
      if (left <= 0) break;
      var t = Math.min(left, +b.qty);
      left = num(left - t);
      var r =
        t >= +b.qty
          ? await sb.from("batches").delete().eq("id", b.id)
          : await sb
              .from("batches")
              .update({ qty: num(+b.qty - t) })
              .eq("id", b.id);
      if (r.error) throw new Error(r.error.message);
    }
    histErr(await mv(p, "adjusted", -l.diff, -l.diff * l.unit, "Count down"));
  } else {
    var ins = await sb.from("batches").insert({
      business_id: biz.id,
      product_id: p.id,
      qty: l.diff,
      cost: can("costs") ? l.unit || 0 : null, // staff: the database fills in the average cost
      exp: null,
      supplier: "Count adjustment",
    });
    if (ins.error) throw new Error(ins.error.message);
    histErr(await mv(p, "adjusted", l.diff, l.diff * l.unit, "Count up"));
  }
}
async function applyCount() {
  var lines = countLines(),
    changed = lines.filter(function (l) {
      return l.diff !== 0;
    }),
    res = { fixed: 0, short: 0, over: 0, errors: [] };
  for (var l of changed) {
    try {
      await applyCountLine(l);
      res.fixed++;
      if (l.value < 0) res.short += l.value;
      else res.over += l.value;
    } catch (e) {
      res.errors.push(l.p.name + ": " + (e.message || "failed"));
    }
  }
  if (lines.length) {
    // History row. If the stock_counts table is missing, the count itself still worked.
    await sb.from("stock_counts").insert({
      business_id: biz.id,
      area: COUNT.area === "*" ? null : areaName(COUNT.area),
      items: lines.length,
      short_value: num(res.short),
      over_value: num(res.over),
      lines: lines.map(function (l) {
        return {
          product: l.p.name,
          unit: l.p.unit,
          expected: l.expected,
          counted: l.counted,
          diff: l.diff,
          value: num(l.value),
        };
      }),
    });
  }
  if (lines.length) bizFlag("counted", true); // ticks "Count what's on your shelves" on Today
  COUNT = { step: "done", area: COUNT.area, vals: {}, result: res };
  saveCount();
  await refresh();
}
async function countHistory() {
  var el = $("counthist");
  if (!el) return;
  var r = await sb
    .from("stock_counts")
    .select("area,items,short_value,over_value,created_at")
    .eq("business_id", biz.id)
    .order("created_at", { ascending: false })
    .limit(5);
  if (r.error || !r.data || !r.data.length || !$("counthist")) return;
  $("counthist").innerHTML =
    "<h3>Recent counts</h3>" +
    r.data
      .map(function (c) {
        return (
          '<div class="item"><span><b>' +
          esc(c.area || "All products") +
          '</b><br><span class="mut">' +
          new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
          " · " +
          c.items +
          ' counted</span></span><span class="tag ' +
          (+c.short_value < 0 ? "r" : "") +
          '">Short ' +
          money(-c.short_value) +
          " · over " +
          money(+c.over_value) +
          "</span></div>"
        );
      })
      .join("");
}

/* ---------- events ---------- */
function updateCountProgress() {
  if (!COUNT || COUNT.step !== "count") return;
  var list = countProducts(COUNT.area),
    n = counted().filter(function (id) {
      return list.some(function (p) {
        return p.id === id;
      });
    }).length;
  if ($("cprog")) $("cprog").textContent = n + " of " + list.length + " counted";
  if ($("cnum")) $("cnum").textContent = n;
}
$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-c]");
  if (!t) return;
  var c = t.dataset.c,
    id = t.dataset.id;
  if (c === "inc" || c === "dec" || c === "incpack") {
    var inp = document.querySelector('.cnt[data-id="' + id + '"]'),
      cur = inp.value === "" ? 0 : +inp.value,
      step = c === "incpack" ? +prod(id).pack_size : c === "inc" ? 1 : -1,
      nv = Math.max(0, num(cur + step));
    inp.value = nv;
    COUNT.vals[id] = nv;
    saveCount();
    updateCountProgress();
    return;
  }
  if (c === "start") COUNT = { step: "count", area: id, vals: {}, show: false };
  else if (c === "review") COUNT.step = "review";
  else if (c === "back") COUNT.step = "count";
  else if (c === "areas") COUNT.step = "areas";
  else if (c === "pick" || c === "new") COUNT = { step: "pick", vals: {}, show: false };
  else if (c === "cancel") {
    if (counted().length && !confirm("Cancel this count? What you entered will be discarded."))
      return;
    COUNT = { step: "pick", vals: {}, show: false };
  } else if (c === "apply") {
    if (busy) return;
    if (offlineNow())
      return toast(
        "No connection. Your count is saved on this phone; tap Apply again when you have signal.",
      );
    busy = true;
    t.disabled = true;
    t.textContent = "Saving…";
    try {
      await applyCount();
    } catch (x) {
      toast(x.message || "Could not save the count");
    } finally {
      busy = false;
    }
  }
  saveCount();
  render();
  scrollTo(0, 0);
});
$("view").addEventListener("input", function (e) {
  if (!e.target.classList.contains("cnt") || !COUNT) return;
  var v = e.target.value;
  if (v === "") delete COUNT.vals[e.target.dataset.id];
  else COUNT.vals[e.target.dataset.id] = +v;
  saveCount();
  updateCountProgress();
});
$("view").addEventListener("change", async function (e) {
  if (e.target.id === "cshow" && COUNT) {
    COUNT.show = e.target.checked;
    saveCount();
    render();
    return;
  }
  if (!e.target.classList.contains("areasel")) return;
  var v = e.target.value,
    pid = e.target.dataset.id;
  if (v === "__new") {
    v = (prompt("Name of the new storage area (for example Walk-in cooler):") || "").trim();
    if (!v) return render();
  }
  var r = await sb
    .from("products")
    .update({ area: v || null })
    .eq("id", pid);
  if (r.error) return toast("Could not save: " + r.error.message);
  var p = prod(pid);
  if (p) p.area = v || null;
  toast("Saved");
  render();
});

;
// ==== js/product.js ====
/* Stockwatch: product page. Everything about one product: numbers, actions, batches, prices, history. */

var PID = null; // product shown on the product page

var MOVE_LABEL = {
  received: "Received",
  sold: "Sold",
  used: "Used",
  wasted: "Thrown away",
  adjusted: "Count correction",
};

function V_product() {
  var p = prod(PID);
  if (!p)
    return '<div class="card"><b>This product is no longer here.</b><p class="mut">It may have been renamed or removed.</p><button data-a="go" data-id="stock">Back to Stock</button></div>';
  var b = bs(p),
    t = tot(p),
    val = b.reduce(function (a, z) {
      return a + z.qty * z.cost;
    }, 0),
    avg = ucost(p),
    perWeek = weekly(p),
    left = b.length ? daysOut(p) : null,
    sup = SU.find(function (s) {
      return s.id === p.supplier_id;
    }),
    sell = +p.sell_price || 0,
    margin = sell > 0 ? (sell - avg) / sell : null,
    lw = p.min_qty > 0 && t <= p.min_qty,
    moves = M.filter(function (m) {
      return m.product_id === p.id;
    }).slice(0, 15),
    deliveries = M.filter(function (m) {
      return m.product_id === p.id && m.type === "received" && +m.qty > 0 && +m.value > 0;
    }).length;

  var h =
    '<button data-a="go" data-id="stock" style="margin-bottom:10px">← Stock</button>' +
    '<div class="row sp" style="margin-bottom:4px"><h2 style="margin:0">' +
    esc(p.name) +
    "</h2>" +
    (lw ? '<span class="tag r">' + (t > 0 ? "Low stock" : "Out of stock") + "</span>" : "") +
    '</div><p class="mut" style="margin:0 0 14px">' +
    [
      p.category,
      p.area,
      sup && sup.name,
      hasPack(p) && "comes in " + p.pack_unit + "s of " + num(+p.pack_size) + " " + p.unit,
    ]
      .filter(Boolean)
      .map(esc)
      .join(" · ") +
    "</p>";

  h +=
    '<div class="grid" style="margin-bottom:14px">' +
    stat(
      num(t) + " " + esc(p.unit),
      "On hand" + (p.min_qty > 0 ? " · minimum " + num(p.min_qty) : ""),
      lw ? "var(--red)" : "",
    ) +
    (can("costs") ? stat(money(val), "Stock value") : "") +
    stat(
      perWeek > 0 ? num(perWeek) + " " + esc(p.unit) : "–",
      perWeek > 0
        ? "Used per week" + (left !== null ? " · enough for about " + left + " days" : "")
        : "No usage logged yet",
    ) +
    (can("costs")
      ? stat(
          sell > 0 ? money(sell) : money(avg),
          sell > 0
            ? "Sell price · " + Math.round(margin * 100) + "% margin"
            : "Average cost per " + esc(p.unit),
          margin !== null && margin < 0.3 ? "var(--gold)" : "",
        )
      : "") +
    "</div>";

  h +=
    '<div class="row" style="margin-bottom:6px">' +
    (b.length
      ? "<button class='pri' data-a='psell' data-id='" +
        p.id +
        "'>Sold…</button><button data-a='pused' data-id='" +
        p.id +
        "'>Used…</button><button class='bad' data-a='pthrow' data-id='" +
        p.id +
        "'>Throw away…</button>"
      : "") +
    "<button data-a='pcount' data-id='" +
    p.id +
    "'>Correct count</button><button data-a='precv' data-id='" +
    p.id +
    "'>Receive more</button>" +
    (can("edit") ? "<button data-a='ep' data-id='" + p.id + "'>Edit</button>" : "") +
    "</div>";

  h +=
    "<h3>Batches</h3>" +
    (b.length
      ? b
          .map(function (z) {
            return (
              '<div class="item"><span><b>' +
              num(z.qty) +
              " " +
              esc(p.unit) +
              '</b><br><span class="mut">' +
              (can("costs") ? money(z.cost) + " each" : "Batch") +
              (z.supplier ? " · " + esc(z.supplier) : "") +
              (z.received_at ? " · received " + ago(z.received_at) : "") +
              '</span></span><span class="row">' +
              tagFor(z) +
              "<button data-a='eb' data-id='" +
              z.id +
              "'>Edit</button><button class='bad' data-a='throw' data-id='" +
              z.id +
              "'>Throw away</button></span></div>"
            );
          })
          .join("")
      : '<div class="card mut">None in stock. Use <b>Receive more</b> when a delivery arrives, or <b>Correct count</b> if you have some.</div>');

  if (deliveries >= 2)
    h += '<h3>Price history</h3><div class="card">' + priceChart(p.id, p.unit) + "</div>";

  h +=
    "<h3>Recent history</h3>" +
    (moves.length
      ? moves
          .map(function (m) {
            return (
              '<div class="item"><span><b>' +
              (MOVE_LABEL[m.type] || esc(m.type)) +
              " " +
              num(m.qty) +
              " " +
              esc(p.unit) +
              '</b><br><span class="mut">' +
              new Date(m.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }) +
              (m.reason ? " · " + esc(m.reason) : "") +
              (whoDid(m) ? " · by " + esc(whoDid(m)) : "") +
              "</span></span>" +
              '<span class="mut">' +
              (!can("costs")
                ? ""
                : +m.revenue
                  ? money(m.revenue)
                  : +m.value
                    ? money(m.value)
                    : "") +
              "</span>" +
              fixBtn(m) +
              "</div>"
            );
          })
          .join("")
      : '<div class="card mut">Nothing recorded for this product yet.</div>');
  return h;
}

/* ---------- fixing a wrong entry (fix-entries.sql) ---------- */
// Owners and managers can remove a wrong sale, use, waste or delivery from the last 60 days.
function fixable(m) {
  return (
    can("edit") &&
    !DEMO &&
    !m.pending &&
    m.type !== "adjusted" &&
    Date.now() - new Date(m.created_at) < 60 * 864e5 &&
    (m.product_id || m.menu_item_id)
  );
}
function fixBtn(m) {
  return fixable(m)
    ? '<button data-fix="' +
        m.id +
        '" style="padding:4px 10px;font-size:13px;margin-left:8px" aria-label="Fix this entry">Fix</button>'
    : "";
}
function fixText(m) {
  var p = m.product_id && prod(m.product_id),
    what = num(m.qty) + " " + (p ? p.unit + " " : "") + m.product_name,
    when = new Date(m.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (m.type === "received")
    return "Remove this delivery of " + what + " (" + when + ")? It comes out of stock.";
  if (!m.product_id)
    return "Remove this sale of " + what + " (" + when + ")? Its ingredients go back into stock.";
  return (
    "Remove this entry: " +
    (MOVE_LABEL[m.type] || m.type).toLowerCase() +
    " " +
    what +
    " (" +
    when +
    ")? The " +
    num(m.qty) +
    " " +
    (p ? p.unit : "") +
    " go back into stock."
  );
}
async function fixEntry(id) {
  var m = M.find(function (x) {
    return x.id === id;
  });
  if (!m || !fixable(m)) return;
  if (offlineNow()) return toast("No connection. Fixing an entry needs signal.");
  if (!confirm(fixText(m) + "\n\nThen enter it again correctly if needed.")) return;
  var r = await sb.rpc("reverse_movement", { p_id: id });
  if (r.error)
    return toast(
      RPCMISSING.test(r.error.message || "")
        ? "Fixing entries isn't switched on yet (fix-entries.sql hasn't been run)."
        : r.error.message,
    );
  await load();
  toast(typeof r.data === "string" ? r.data : "Entry removed");
}
document.addEventListener("click", function (e) {
  var t = e.target.closest && e.target.closest("[data-fix]");
  if (!t || busy) return;
  busy = true;
  fixEntry(t.dataset.fix).finally(function () {
    busy = false;
  });
});

function openProduct(id) {
  PID = id;
  view = "product";
  render();
  scrollTo(0, 0);
}

// Fix one product's stock to what is really on the shelf (a one-product count).
function correctCount(p) {
  var t = num(tot(p));
  ask(
    "Correct count: " + p.name,
    [
      {
        k: "qty",
        l: "How many " + p.unit + " do you have right now? (Stockwatch thinks " + t + ")",
        t: "number",
        v: t,
      },
    ],
    async function (o) {
      if (o.qty === "" || !(+o.qty >= 0)) return toast("Enter the amount you counted.");
      var unit = ucost(p),
        diff = num(+o.qty - t);
      if (!diff) return toast("That matches. Nothing to change.");
      await applyCountLine({ p: p, diff: diff, unit: unit, value: diff * unit });
      await sb.from("stock_counts").insert({
        business_id: biz.id,
        area: p.name,
        items: 1,
        short_value: diff < 0 ? num(diff * unit) : 0,
        over_value: diff > 0 ? num(diff * unit) : 0,
        lines: [
          {
            product: p.name,
            unit: p.unit,
            expected: t,
            counted: +o.qty,
            diff: diff,
            value: num(diff * unit),
          },
        ],
      });
      await refresh();
      toast(
        "Count corrected: " +
          (diff > 0 ? "+" : "") +
          diff +
          " " +
          p.unit +
          " (" +
          (diff > 0 ? "+" : "") +
          money(diff * unit) +
          ")",
      );
    },
    "Save count",
  );
}

// Open Receive with this product already filled in.
function receiveMore(p) {
  view = "receive";
  render();
  scrollTo(0, 0);
  var f = $("rf");
  if (!f) return;
  f.elements.namedItem("name").value = p.name;
  fillReceive(f, p);
  var qty = f.elements.namedItem("qty");
  if (qty) qty.focus();
}
// The delivery form, for a product Stockwatch already knows: fill in its unit, usual cost and
// supplier, and hide the new-product fields (its price, category and minimum stay as they are).
function knownProduct(name) {
  name = String(name || "")
    .trim()
    .toLowerCase();
  return (
    name &&
    P.find(function (x) {
      return x.name.toLowerCase() === name;
    })
  );
}
function fillReceive(f, p) {
  var el = function (n) {
      return f.elements.namedItem(n);
    },
    hint = $("rfhint"),
    extra = $("rfnew");
  if (extra) extra.style.display = p ? "none" : "contents";
  if (!p) {
    if (hint)
      hint.textContent = el("name").value.trim() ? "New product: fill in the details below." : "";
    return;
  }
  el("unit").value = p.unit;
  var s = SU.find(function (x) {
    return x.id === p.supplier_id;
  });
  if (s && el("supplier") && !el("supplier").value) el("supplier").value = s.name;
  var c = ucost(p);
  if (el("cost") && c > 0 && !el("cost").value) el("cost").value = Math.round(c * 100) / 100;
  if (hint)
    hint.textContent =
      num(tot(p)) +
      " " +
      p.unit +
      " on hand" +
      (can("costs") && c > 0 ? " · usually " + money(c) + " per " + p.unit : "") +
      (hasPack(p) ? " · you can also enter " + p.pack_unit + "s" : "");
}
$("view").addEventListener("input", function (e) {
  if (e.target.name !== "name" || !e.target.form || e.target.form.id !== "rf") return;
  fillReceive(e.target.form, knownProduct(e.target.value));
});

;
// ==== js/locations.js ====
/* Stockwatch: multiple locations. Each location is its own business row (own stock, suppliers,
   counts, sales and morning email), all owned by the same login. This file adds the switcher,
   adding/renaming locations (optionally copying products, suppliers and menu), and an
   "All locations" comparison screen. */

function lastBizId() {
  try {
    return user ? localStorage.getItem("sw_biz_" + user.id) : null;
  } catch (e) {
    return null;
  }
}
function rememberBiz(id) {
  try {
    if (user) localStorage.setItem("sw_biz_" + user.id, id);
  } catch (e) {}
}

// Shown above every screen once there is more than one location.
function locationBar() {
  if (typeof DEMO !== "undefined" && DEMO) return "";
  if (!biz || BIZS.length < 2) return "";
  return (
    '<div class="locbar"><label class="row" style="margin:0;font-weight:600"><span class="mut">Location</span>' +
    '<select id="locsel" style="width:auto">' +
    BIZS.map(function (b) {
      return (
        '<option value="' +
        b.id +
        '"' +
        (b.id === biz.id && view !== "alllocs" ? " selected" : "") +
        ">" +
        esc(b.name) +
        "</option>"
      );
    }).join("") +
    (BIZS.some(function (b) {
      return b.role === "owner";
    })
      ? '<option value="__all"' +
        (view === "alllocs" ? " selected" : "") +
        '>All locations</option><option value="__add">+ Add location</option>'
      : "") +
    "</select></label></div>"
  );
}

async function switchBiz(id) {
  var b = BIZS.find(function (x) {
    return x.id === id;
  });
  if (!b) return;
  biz = b;
  ROLE = b.role || "owner";
  rememberBiz(b.id);
  // Screen state belongs to the old location.
  COUNT = null;
  PID = null;
  OB = null;
  todayAll = {};
  q = "";
  cat = "All";
  stockSupplier = "All";
  view = "today";
  P = [];
  B = [];
  M = [];
  $("view").innerHTML = '<p class="mut">Loading ' + esc(b.name) + "…</p>";
  scrollTo(0, 0);
  await load();
}

// Copy products (with areas, packs, minimums, prices), suppliers and menu recipes from one location to another.
// Stock amounts are not copied: every location counts its own.
async function copyLocationSetup(fromId, toId) {
  var get = function (t) {
    return sb.from(t).select("*").eq("business_id", fromId);
  };
  // Products and menu (with their prices) come through stockData, like the rest of the app.
  var sd = await stockData(fromId, new Date().toISOString());
  if (sd.error) throw new Error(sd.error.message);
  var r = await Promise.all([
    get("suppliers"),
    { data: sd.products },
    { data: sd.menu_items || [] },
    get("menu_ingredients"),
  ]);
  if (r[0].error || r[1].error) throw new Error((r[0].error || r[1].error).message);
  var supMap = {},
    prodMap = {},
    copied = { suppliers: 0, products: 0, menu: 0 };
  for (var s of r[0].data) {
    var ns = await sb
      .from("suppliers")
      .insert({
        business_id: toId,
        name: s.name,
        email: s.email,
        phone: s.phone,
        lead_days: s.lead_days,
        notes: s.notes,
      })
      .select("id")
      .single();
    if (!ns.error) {
      supMap[s.id] = ns.data.id;
      copied.suppliers++;
    }
  }
  if (r[1].data.length) {
    var rows = r[1].data.map(function (p) {
      var row = {
        business_id: toId,
        name: p.name,
        category: p.category,
        unit: p.unit,
        min_qty: p.min_qty || 0,
        sell_price: p.sell_price || 0,
        supplier_id: supMap[p.supplier_id] || null,
      };
      ["area", "pack_unit", "pack_size"].forEach(function (k) {
        if (k in p) row[k] = p[k];
      });
      return row;
    });
    var np = await sb.from("products").insert(rows).select("id,name");
    if (np.error) throw new Error("Could not copy products: " + np.error.message);
    r[1].data.forEach(function (p) {
      var m = np.data.find(function (x) {
        return x.name === p.name;
      });
      if (m) prodMap[p.id] = m.id;
    });
    copied.products = np.data.length;
  }
  if (!r[2].error && r[2].data.length) {
    for (var d of r[2].data) {
      var nd = await sb
        .from("menu_items")
        .insert({ business_id: toId, name: d.name, price: d.price })
        .select("id")
        .single();
      if (nd.error) continue;
      var ing = (r[3].data || [])
        .filter(function (g) {
          return g.menu_item_id === d.id && prodMap[g.product_id];
        })
        .map(function (g) {
          return {
            business_id: toId,
            menu_item_id: nd.data.id,
            product_id: prodMap[g.product_id],
            qty: g.qty,
          };
        });
      if (ing.length) await sb.from("menu_ingredients").insert(ing);
      copied.menu++;
    }
  }
  return copied;
}

function addLocation() {
  var names = BIZS.map(function (b) {
    return b.name;
  });
  ask(
    "Add a location",
    [
      { k: "name", l: "Location name, e.g. Maple Street Café Downtown" },
      {
        k: "copy",
        l: "Copy products, suppliers and menu from",
        options: names.concat(["Start empty"]),
        v: biz ? biz.name : names[0],
      },
    ],
    async function (o) {
      var name = (o.name || "").trim();
      if (!name) return toast("Enter a name for the location.");
      if (
        BIZS.some(function (b) {
          return b.name.toLowerCase() === name.toLowerCase();
        })
      )
        return toast("You already have a location called " + name + ".");
      var r = await sb
        .from("businesses")
        .insert({ owner_id: user.id, name: name })
        .select("id,name")
        .single();
      if (r.error) return toast("Could not add the location: " + r.error.message);
      BIZS.push(r.data);
      BIZS.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });
      var from = BIZS.find(function (b) {
          return b.name === o.copy;
        }),
        note = "";
      if (from && from.id !== r.data.id) {
        toast("Copying products and suppliers…");
        try {
          var c = await copyLocationSetup(from.id, r.data.id);
          note =
            " with " +
            c.products +
            " products, " +
            c.suppliers +
            " suppliers and " +
            c.menu +
            " menu items";
        } catch (e) {
          note = ". Copying stopped early: " + e.message;
        }
      }
      await switchBiz(r.data.id);
      toast("Added " + name + note + ". Count its stock to get started.");
    },
    "Add location",
  );
}

function renameLocation(id) {
  var b = BIZS.find(function (x) {
    return x.id === id;
  });
  if (!b) return;
  ask("Rename location", [{ k: "name", l: "Name", v: b.name }], async function (o) {
    var name = (o.name || "").trim();
    if (!name) return toast("Enter a name.");
    var r = await sb.from("businesses").update({ name: name }).eq("id", id);
    if (r.error) return toast(r.error.message);
    b.name = name;
    if (biz && biz.id === id) biz.name = name;
    render();
    toast("Renamed to " + name);
  });
}

// Card on the More page.
function locationsCard() {
  if ((typeof DEMO !== "undefined" && DEMO) || ROLE !== "owner") return "";
  return (
    '<div class="card" style="margin-top:12px"><b>Locations</b><p class="mut" style="margin:2px 0 8px">' +
    (BIZS.length > 1
      ? "Each location tracks its own stock, suppliers, counts, sales and morning email."
      : "Run more than one store? Add each location to track it separately.") +
    "</p>" +
    BIZS.map(function (b) {
      return (
        '<div class="row sp" style="margin-bottom:6px"><span>' +
        esc(b.name) +
        (b.id === biz.id ? ' <span class="tag">Open now</span>' : "") +
        '</span><span class="row">' +
        (b.id !== biz.id ? '<button data-l="open" data-id="' + b.id + '">Open</button>' : "") +
        '<button data-l="rename" data-id="' +
        b.id +
        '">Rename</button></span></div>'
      );
    }).join("") +
    '<div class="row" style="margin-top:8px"><button data-l="add">Add location</button>' +
    (BIZS.length > 1 ? '<button data-l="all">Compare all locations</button>' : "") +
    "</div></div>"
  );
}

/* ---------- All locations ---------- */
var ALLLOC = null; // { loading, rows, error }

async function loadAllLocations() {
  ALLLOC = { loading: true };
  render();
  var since = new Date(Date.now() - 30 * 864e5).toISOString();
  try {
    var rows = await Promise.all(
      BIZS.filter(function (b) {
        return b.role === "owner";
      }).map(async function (b) {
        var sd = await stockData(b.id, since);
        if (sd.error) throw new Error(sd.error.message);
        return locationStats(
          b,
          sd.products,
          sd.batches,
          sd.movements.filter(function (m) {
            return m.type === "sold" || m.type === "wasted";
          }),
        );
      }),
    );
    ALLLOC = { rows: rows };
  } catch (e) {
    ALLLOC = { error: e.message };
  }
  if (view === "alllocs") render();
}

// Pure numbers for one location (also used by the tests).
function locationStats(b, prods, batches, moves) {
  var onHand = {},
    value = 0,
    urgent = 0;
  batches.forEach(function (x) {
    onHand[x.product_id] = (onHand[x.product_id] || 0) + +x.qty;
    value += x.qty * (+x.cost || 0);
    if (x.exp && dl(x.exp) <= 1) urgent++;
  });
  var low = prods.filter(function (p) {
      return +p.min_qty > 0 && (onHand[p.id] || 0) <= +p.min_qty;
    }).length,
    rev = 0,
    cogs = 0,
    waste = 0;
  moves.forEach(function (m) {
    if (m.type === "sold") {
      rev += +m.revenue || 0;
      cogs += +m.value || 0;
    } else if (m.type === "wasted") waste += +m.value || 0;
  });
  return {
    biz: b,
    products: prods.length,
    value: value,
    urgent: urgent,
    low: low,
    revenue: rev,
    foodCost: rev ? cogs / rev : null,
    waste: waste,
  };
}

function V_alllocs() {
  var h =
    '<h2 style="margin-bottom:4px">All locations</h2><p class="mut" style="margin:0 0 14px">Last 30 days. Tap a location to open it.</p>';
  if (!ALLLOC || (!ALLLOC.rows && !ALLLOC.loading && !ALLLOC.error)) {
    setTimeout(loadAllLocations, 0);
    return h + '<p class="mut">Loading…</p>';
  }
  if (ALLLOC.loading) return h + '<p class="mut">Loading every location…</p>';
  if (ALLLOC.error)
    return (
      h +
      '<div class="card" style="border-left:4px solid var(--red)">Could not load: ' +
      esc(ALLLOC.error) +
      "</div>"
    );
  var rows = ALLLOC.rows,
    sum = function (k) {
      return rows.reduce(function (a, r) {
        return a + (r[k] || 0);
      }, 0);
    };
  h +=
    '<div class="grid" style="margin-bottom:14px">' +
    stat(money(sum("revenue")), "Revenue, all locations") +
    stat(money(sum("waste")), "Waste, all locations", sum("waste") ? "var(--red)" : "") +
    stat(money(sum("value")), "Stock on hand, all locations") +
    stat(
      sum("urgent"),
      "Batches expired or expiring by tomorrow",
      sum("urgent") ? "var(--red)" : "",
    ) +
    "</div>";
  return (
    h +
    rows
      .map(function (r) {
        return (
          '<button class="item prow" data-l="open" data-id="' +
          r.biz.id +
          '"><span class="prow-name"><b>' +
          esc(r.biz.name) +
          '</b><br><span class="mut">' +
          r.products +
          " products · " +
          money(r.value) +
          " in stock · revenue " +
          money(r.revenue) +
          (r.foodCost !== null ? " · food cost " + Math.round(r.foodCost * 100) + "%" : "") +
          '</span></span><span class="row" style="justify-content:flex-end">' +
          (r.urgent ? '<span class="tag r">' + r.urgent + " expiring</span>" : "") +
          (r.low ? '<span class="tag g">' + r.low + " low</span>" : "") +
          (r.waste ? '<span class="tag r">' + money(r.waste) + " waste</span>" : "") +
          (!r.urgent && !r.low && !r.waste ? '<span class="tag">All clear</span>' : "") +
          "</span></button>"
        );
      })
      .join("")
  );
}

/* ---------- events ---------- */
$("view").addEventListener("change", function (e) {
  if (e.target.id !== "locsel") return;
  var v = e.target.value;
  if (v === "__add") {
    e.target.value = view === "alllocs" ? "__all" : biz.id;
    return addLocation();
  }
  if (v === "__all") {
    ALLLOC = null;
    view = "alllocs";
    return render();
  }
  switchBiz(v);
});
$("view").addEventListener("click", function (e) {
  var t = e.target.closest("[data-l]");
  if (!t) return;
  var a = t.dataset.l,
    id = t.dataset.id;
  if (a === "open") switchBiz(id);
  else if (a === "rename") renameLocation(id);
  else if (a === "add") addLocation();
  else if (a === "all") {
    ALLLOC = null;
    view = "alllocs";
    render();
  }
});

;
// ==== js/team.js ====
/* Stockwatch: staff accounts. Owners invite people by email to a location as Staff or Manager.
   The database rules (supabase/sql/staff-accounts.sql) enforce access; this file decides what each
   role sees in the app and runs the Team card on the More page. */

// What each role may do. Owners can do everything.
//   costs     - see stock values, unit costs and margins (managers yes, staff no)
//   money     - Decisions page and All locations: revenue, profit, food cost (owner only)
//   suppliers - Suppliers page, editing suppliers (managers yes)
//   edit      - edit products (managers yes)
var ROLE_CAN = { manager: ["costs", "suppliers", "edit"], staff: [] };
function can(what) {
  if (ROLE === "owner") return true;
  return (ROLE_CAN[ROLE] || []).indexOf(what) >= 0;
}
var ROLE_LABEL = { owner: "Owner", manager: "Manager", staff: "Staff" };

// Screens a role may open, and the bottom-menu items it sees.
function viewAllowed(v) {
  if (v === "insights" || v === "alllocs") return can("money");
  if (v === "suppliers" || v === "po") return can("suppliers"); // purchase orders show costs
  if (v === "menu") return can("edit"); // recipes show prices and ingredient costs
  return true;
}
// The Menu & recipes button, for people allowed to open it.
function menuBtn() {
  return can("edit") ? '<button data-a="go" data-id="menu">Menu &amp; recipes</button>' : "";
}
function navItems() {
  return NAV.filter(function (n) {
    return viewAllowed(n[0]);
  });
}

// Every location this person owns or works at, with their role at each.
// Before the staff SQL is run, memberships doesn't exist and this returns just the owned locations.
async function loadMyLocations(u) {
  var r = await sb.from("businesses").select("id,name,owner_id").order("name");
  if (r.error) return r;
  var mem = await sb.from("memberships").select("business_id,role").eq("user_id", u.id),
    roles = {};
  if (!mem.error)
    (mem.data || []).forEach(function (m) {
      roles[m.business_id] = m.role;
    });
  return {
    data: (r.data || [])
      .filter(function (b) {
        return b.owner_id === u.id || roles[b.id];
      })
      .map(function (b) {
        return {
          id: b.id,
          name: b.name,
          owner_id: b.owner_id,
          role: b.owner_id === u.id ? "owner" : roles[b.id],
        };
      }),
  };
}

// Team list for the open location (owners only). false = the staff SQL hasn't been run yet.
async function loadTeam() {
  if (ROLE !== "owner" || !biz) return [];
  var r = await sb.from("memberships").select("*").eq("business_id", biz.id).order("created_at");
  return r.error ? false : r.data || [];
}

// "you", or the part of a teammate's email before the @, for history lines.
function whoDid(m) {
  if (!m || !m.created_by) return "";
  if (user && m.created_by === user.id) return "you";
  var t = (TEAM || []).find(function (x) {
    return x.user_id === m.created_by;
  });
  return t ? t.email.split("@")[0] : "";
}

function appUrl() {
  return location.origin + location.pathname.replace(/index\.html$/, "");
}
function inviteText(email) {
  return (
    "Hi! I've added you to " +
    biz.name +
    " on Stockwatch.\n\n" +
    "1. Go to " +
    appUrl() +
    "\n2. Tap Create account and sign up with " +
    email +
    "\n3. Confirm your email (check spam), then sign in.\n\n" +
    "You'll go straight to " +
    biz.name +
    "."
  );
}

function teamCard() {
  if (ROLE !== "owner" || (typeof DEMO !== "undefined" && DEMO)) return "";
  var h =
    '<div class="card" style="margin-top:12px"><b>Team at ' +
    esc(biz.name) +
    "</b>" +
    '<p class="mut" style="margin:2px 0 8px"><b>Staff</b> can receive deliveries, count, and log sales, usage and waste. <b>Managers</b> can also manage suppliers, reorders and products. Only you see money pages, the team, locations and settings.</p>';
  if (TEAM === false)
    return (
      h +
      '<p class="mut" style="margin:0">Not set up yet. Run the staff accounts SQL in Supabase, then reload.</p></div>'
    );
  h +=
    (TEAM.length
      ? TEAM.map(function (m) {
          return (
            '<div class="row sp" style="margin-bottom:6px"><span>' +
            esc(m.email) +
            " " +
            (m.user_id ? '<span class="tag">Active</span>' : '<span class="tag g">Invited</span>') +
            '</span><span class="row"><select data-t="role" data-id="' +
            m.id +
            '" style="width:auto">' +
            ["staff", "manager"]
              .map(function (r) {
                return (
                  '<option value="' +
                  r +
                  '"' +
                  (m.role === r ? " selected" : "") +
                  ">" +
                  ROLE_LABEL[r] +
                  "</option>"
                );
              })
              .join("") +
            '</select><button class="bad" data-t="remove" data-id="' +
            m.id +
            '">Remove</button></span></div>'
          );
        }).join("")
      : '<p class="mut">No one else yet.</p>') +
    '<div class="form" style="margin-top:10px"><label>Email<input id="tmail" type="email" placeholder="sam@example.com"></label>' +
    '<label>Role<select id="trole"><option value="staff">Staff</option><option value="manager">Manager</option></select></label>' +
    '<div><button class="pri" data-t="invite">Invite</button></div></div><div id="tmsg"></div>';
  return h + "</div>";
}

// Shown to staff and managers on the More page instead of the owner's cards.
function roleCard() {
  if (ROLE === "owner") return "";
  return (
    '<div class="card" style="margin-top:12px"><b>You are ' +
    (ROLE === "manager" ? "a Manager" : "Staff") +
    " at " +
    esc(biz.name) +
    '</b><p class="mut" style="margin:2px 0 0">' +
    (ROLE === "manager"
      ? "You can receive, count, log sales and waste, and manage suppliers, reorders and products."
      : "You can receive deliveries, count stock, and log sales, usage and waste.") +
    " Ask the owner if you need more access.</p></div>"
  );
}

async function inviteMember() {
  var em = (($("tmail") || {}).value || "").trim().toLowerCase(),
    role = ($("trole") || {}).value === "manager" ? "manager" : "staff";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast("Enter a valid email address.");
  if (user && em === String(user.email || "").toLowerCase())
    return toast("That's your own email. You already own this location.");
  if (
    TEAM.some(function (m) {
      return m.email.toLowerCase() === em;
    })
  )
    return toast(em + " is already on the team.");
  var r = await sb
    .from("memberships")
    .insert({ business_id: biz.id, email: em, role: role })
    .select()
    .single();
  if (r.error) return toast("Could not invite: " + r.error.message);
  TEAM.push(r.data);
  render();
  var box = $("tmsg");
  if (box)
    box.innerHTML =
      '<div class="card" style="margin-top:10px;border-left:4px solid var(--sage)"><b>' +
      esc(em) +
      " can join now.</b>" +
      '<p class="mut" style="margin:4px 0 8px">Send them this message (text or email):</p>' +
      '<textarea id="tinvite" rows="7" readonly>' +
      esc(inviteText(em)) +
      '</textarea><div class="row" style="margin-top:8px"><button data-t="copy">Copy message</button></div></div>';
}

$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-t]");
  if (!t || t.tagName === "SELECT") return;
  var a = t.dataset.t,
    id = t.dataset.id;
  if (a === "invite") {
    if (busy) return;
    busy = true;
    try {
      await inviteMember();
    } finally {
      busy = false;
    }
  } else if (a === "copy") {
    var txt = $("tinvite").value;
    try {
      await navigator.clipboard.writeText(txt);
      toast("Invite message copied");
    } catch (x) {
      $("tinvite").select();
      toast("Select the message and copy it");
    }
  } else if (a === "remove") {
    var m = TEAM.find(function (x) {
      return x.id === id;
    });
    if (
      !m ||
      !confirm("Remove " + m.email + " from " + biz.name + "? They will lose access right away.")
    )
      return;
    var r = await sb.from("memberships").delete().eq("id", id);
    if (r.error) return toast(r.error.message);
    TEAM = TEAM.filter(function (x) {
      return x.id !== id;
    });
    render();
    toast("Removed " + m.email);
  }
});
$("view").addEventListener("change", async function (e) {
  var t = e.target;
  if (t.dataset.t !== "role") return;
  var r = await sb.from("memberships").update({ role: t.value }).eq("id", t.dataset.id);
  if (r.error) return toast(r.error.message);
  var m = TEAM.find(function (x) {
    return x.id === t.dataset.id;
  });
  if (m) m.role = t.value;
  toast("Now " + ROLE_LABEL[t.value]);
});

;
// ==== js/push.js ====
/* Stockwatch: phone alerts (web push). Anyone on the team can turn alerts on for the location that
   is open, on each phone or computer they use. The morning-digest function sends them each morning. */

// Public half of the push keys (safe to publish). The private half is the VAPID_PRIVATE_KEY secret in Supabase.
var VAPID_PUBLIC =
  "BDyQFFq3_lCu71O0Cj8ATSWWW0JFTVyVNudAV-DjvdH_q1dibC5frqOU52maI1gyfeXjDDKXOyDGLDES984CzY4";
// { biz, status: "checking"|"unsupported"|"needinstall"|"blocked"|"off"|"on"|"missing", row }
var PUSHST = null;

function pushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}
function b64ToBytes(s) {
  var pad = "=".repeat((4 - (s.length % 4)) % 4),
    raw = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/")),
    out = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

// Works out whether this phone has alerts on for the open location, then redraws the More page.
async function checkPush() {
  var id = biz && biz.id;
  if (!pushSupported()) {
    PUSHST = { biz: id, status: isIOS() && !installed() ? "needinstall" : "unsupported" };
  } else if (Notification.permission === "denied") {
    PUSHST = { biz: id, status: "blocked" };
  } else {
    PUSHST = { biz: id, status: "off" };
    try {
      var reg = await navigator.serviceWorker.ready,
        sub = await reg.pushManager.getSubscription();
      if (sub) {
        var r = await sb
          .from("push_subscriptions")
          .select("*")
          .eq("business_id", id)
          .eq("endpoint", sub.endpoint)
          .maybeSingle();
        if (r.error)
          PUSHST = {
            biz: id,
            status: /push_subscriptions/.test(r.error.message) ? "missing" : "off",
          };
        else if (r.data) PUSHST = { biz: id, status: "on", row: r.data };
      }
    } catch (e) {}
  }
  if (view === "more") render();
}

function pushCard() {
  if ((typeof DEMO !== "undefined" && DEMO) || !biz) return "";
  if (!PUSHST || PUSHST.biz !== biz.id) {
    PUSHST = { biz: biz.id, status: "checking" };
    setTimeout(checkPush, 0);
  }
  var s = PUSHST.status,
    h = '<div class="card" style="margin-top:12px"><b>Phone alerts</b>',
    body;
  if (s === "checking") body = '<p class="mut" style="margin:2px 0 0">Checking this phone…</p>';
  else if (s === "needinstall")
    body =
      '<p class="mut" style="margin:2px 0 0">On iPhone and iPad, alerts work once Stockwatch is on your home screen: open this site in Safari, tap Share, then <b>Add to Home Screen</b>. Then open Stockwatch from the home screen and turn alerts on here.</p>';
  else if (s === "unsupported")
    body =
      '<p class="mut" style="margin:2px 0 0">This browser can\'t show alerts. Try Chrome, Edge, or Safari on a phone with Stockwatch installed.</p>';
  else if (s === "blocked")
    body =
      '<p class="mut" style="margin:2px 0 0">Alerts are blocked for Stockwatch on this device. Allow notifications for this site in your browser or phone settings, then reload.</p>';
  else if (s === "missing")
    body =
      '<p class="mut" style="margin:2px 0 0">Not set up yet. Run the phone alerts SQL in Supabase, then reload.</p>';
  else if (s === "off")
    body =
      '<p class="mut" style="margin:2px 0 8px">Get an alert on this phone each morning when something at ' +
      esc(biz.name) +
      ' is expiring or needs ordering.</p><button class="pri" data-p="on">Turn on alerts on this phone</button>';
  else {
    var pr = (PUSHST.row && PUSHST.row.prefs) || {},
      box = function (k, label) {
        return (
          '<label class="row" style="font-weight:500"><input type="checkbox" data-p="pref" data-id="' +
          k +
          '" style="width:auto"' +
          (pr[k] ? " checked" : "") +
          "> " +
          label +
          "</label>"
        );
      };
    body =
      '<p class="mut" style="margin:2px 0 8px">On for ' +
      esc(biz.name) +
      " on this phone. Sent each morning when something needs attention.</p>" +
      box("expiry", "Stock expired or expiring today or tomorrow") +
      box("reorder", "Products to order today") +
      (can("costs") ? box("price", "Supplier price increases") : "") +
      '<div class="row" style="margin-top:8px"><button data-p="test">Send a test alert</button><button class="bad" data-p="off">Turn off on this phone</button></div><div id="ptest" class="mut" style="margin-top:6px"></div>';
  }
  return h + body + "</div>";
}

async function pushOn() {
  var perm = await Notification.requestPermission();
  if (perm !== "granted") {
    PUSHST = { biz: biz.id, status: perm === "denied" ? "blocked" : "off" };
    return render();
  }
  var reg = await navigator.serviceWorker.ready,
    sub =
      (await reg.pushManager.getSubscription()) ||
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: b64ToBytes(VAPID_PUBLIC),
      })),
    j = sub.toJSON(),
    r = await sb
      .from("push_subscriptions")
      .upsert(
        { business_id: biz.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth },
        { onConflict: "business_id,endpoint" },
      )
      .select()
      .single();
  if (r.error) {
    if (/push_subscriptions/.test(r.error.message)) PUSHST = { biz: biz.id, status: "missing" };
    else toast("Could not turn on alerts: " + r.error.message);
    return render();
  }
  PUSHST = { biz: biz.id, status: "on", row: r.data };
  bizFlag("push", true);
  render();
  toast("Phone alerts are on");
}
async function pushOff() {
  var row = PUSHST && PUSHST.row;
  if (row) {
    var r = await sb.from("push_subscriptions").delete().eq("id", row.id);
    if (r.error) return toast(r.error.message);
  }
  PUSHST = { biz: biz.id, status: "off" };
  render();
  toast("Phone alerts are off on this phone");
}
async function pushPref(key, on) {
  var row = PUSHST.row,
    prefs = Object.assign({}, row.prefs || {});
  prefs[key] = on;
  var r = await sb.from("push_subscriptions").update({ prefs: prefs }).eq("id", row.id);
  if (r.error) return toast(r.error.message);
  row.prefs = prefs;
  toast("Saved");
}
async function pushTest() {
  var o = $("ptest");
  if (o) o.textContent = "Sending…";
  var r = await sb.functions.invoke("morning-digest", {
      body: { test: true, push: true, business_id: biz.id },
    }),
    m = r.data && r.data.error;
  if (!m && r.error) {
    m = r.error.message || "unknown error";
    try {
      var j = await r.error.context.json();
      m = j.error || j.message || m;
    } catch (x) {}
  }
  if (o)
    o.innerHTML = m
      ? '<b style="color:var(--red)">Not sent.</b> ' + esc(m)
      : "Sent. It should appear on this phone in a few seconds.";
}

$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-p]");
  if (!t || t.dataset.p === "pref") return;
  if (busy) return;
  busy = true;
  try {
    if (t.dataset.p === "on") await pushOn();
    else if (t.dataset.p === "off") await pushOff();
    else if (t.dataset.p === "test") await pushTest();
  } catch (x) {
    toast(x.message || "Something went wrong");
  } finally {
    busy = false;
  }
});
$("view").addEventListener("change", function (e) {
  if (e.target.dataset.p === "pref") pushPref(e.target.dataset.id, e.target.checked);
});

;
// ==== js/square.js ====
/* Stockwatch: Square connection (owner only). Connect once per location; sales then arrive every hour.
   Square item names are matched to products or menu items once; unmatched sales wait here until matched. */

var SQ = null; // { biz, status: "checking"|"missing"|"ready", data }
// Coming back from Square's sign-in page: ?square=connected (or cancelled/expired/error).
var SQ_RETURN = (location.search.match(/[?&]square=(\w+)/) || [])[1] || null;
if (SQ_RETURN) history.replaceState(null, "", location.pathname);

async function sqLoad() {
  var id = biz && biz.id,
    r = await sb.rpc("sw_square_status", { b: id });
  if (!biz || biz.id !== id) return;
  SQ = r.error
    ? {
        biz: id,
        status: RPCMISSING.test(r.error.message || "") ? "missing" : "error",
        error: r.error.message,
      }
    : { biz: id, status: "ready", data: r.data };
  if (view === "more") render();
}
// Called after sign-in finishes loading: finish a Square connection that just came back.
async function squareReturn() {
  if (!SQ_RETURN) return;
  var how = SQ_RETURN;
  SQ_RETURN = null;
  view = "more";
  render();
  if (how === "connected") {
    toast("Square connected. Getting your recent sales…");
    await squareSync();
  } else
    toast(
      how === "cancelled"
        ? "Square connection cancelled."
        : "Square connection didn't finish. Please try again.",
    );
}

function sqAgo(t) {
  if (!t) return "never";
  var m = Math.round((Date.now() - new Date(t)) / 60000);
  return m < 1
    ? "just now"
    : m < 60
      ? m + " min ago"
      : m < 1440
        ? Math.round(m / 60) + " h ago"
        : Math.round(m / 1440) + " days ago";
}
// Best guess for a Square item name: "m:<menu id>" or "p:<product id>", or "" when unsure.
// Ignores sizes and extras like "(Large)", "16oz", "lg", then prefers menu items and the longest name match.
function sqSuggest(name) {
  var clean = function (s) {
      return String(s || "")
        .toLowerCase()
        .replace(/\([^)]*\)/g, " ")
        .replace(/\b\d+(\.\d+)?\s*(oz|ml|l|lb|g|ct|pk|pack)\b/g, " ")
        .replace(/\b(small|medium|large|regular|sm|md|lg|xl|reg)\b/g, " ")
        .replace(/[^a-z0-9 ]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    },
    n = clean(name);
  if (!n) return "";
  var all = MENU.map(function (d) {
    return { v: "m:" + d.id, n: clean(d.name) };
  }).concat(
    P.map(function (p) {
      return { v: "p:" + p.id, n: clean(p.name) };
    }),
  );
  var exact = all.find(function (x) {
    return x.n === n;
  });
  if (exact) return exact.v;
  var part = all
    .filter(function (x) {
      return x.n.length >= 4 && (n.indexOf(x.n) >= 0 || x.n.indexOf(n) >= 0);
    })
    .sort(function (a, b) {
      return b.n.length - a.n.length;
    });
  return part.length ? part[0].v : "";
}
function sqOptions(sel) {
  var opt = function (v, label) {
    return (
      '<option value="' + v + '"' + (v === sel ? " selected" : "") + ">" + esc(label) + "</option>"
    );
  };
  return (
    '<option value="">Choose what this is…</option>' +
    (MENU.length
      ? '<optgroup label="Menu items (uses the recipe)">' +
        MENU.map(function (d) {
          return opt("m:" + d.id, d.name);
        }).join("") +
        "</optgroup>"
      : "") +
    '<optgroup label="Products">' +
    P.slice()
      .sort(function (a, b) {
        return a.name.localeCompare(b.name);
      })
      .map(function (p) {
        return opt("p:" + p.id, p.name);
      })
      .join("") +
    "</optgroup>" +
    opt("new", "+ Add as a new product") +
    opt("ignore", "Not something we track (ignore)")
  );
}

function squareCard() {
  if (ROLE !== "owner" || (typeof DEMO !== "undefined" && DEMO) || !biz) return "";
  if (!SQ || SQ.biz !== biz.id) {
    SQ = { biz: biz.id, status: "checking" };
    setTimeout(sqLoad, 0);
  }
  var h = '<div class="card" style="margin-top:12px"><b>Square</b>';
  if (SQ.status === "checking")
    return h + '<p class="mut" style="margin:2px 0 0">Checking…</p></div>';
  if (SQ.status === "missing")
    return (
      h +
      '<p class="mut" style="margin:2px 0 0">Not set up yet. Run the Square SQL in Supabase, then reload.</p></div>'
    );
  if (SQ.status === "error")
    return h + '<p class="mut" style="margin:2px 0 0">' + esc(SQ.error) + "</p></div>";
  var d = SQ.data || {};
  if (!d.connected)
    return (
      h +
      '<p class="mut" style="margin:2px 0 8px">Use Square at the register? Connect it and your sales come in automatically every hour: stock goes down, and food cost and reorders stay up to date without importing anything.</p>' +
      '<button class="pri" data-q="connect">Connect Square</button></div>'
    );
  h +=
    '<p class="mut" style="margin:2px 0 8px">Connected to <b>' +
    esc(d.merchant_name || "your Square account") +
    "</b>" +
    (d.environment === "sandbox" ? ' <span class="tag g">Test mode</span>' : "") +
    ". Last sync " +
    sqAgo(d.last_sync_at) +
    " · " +
    (d.recorded_30d || 0) +
    " sales recorded in the last 30 days.</p>" +
    (d.last_error
      ? '<p style="color:var(--red);margin:0 0 8px">Last sync problem: ' +
        esc(d.last_error) +
        "</p>"
      : "");
  var pend = d.pending || [],
    sugg = pend.map(function (x) {
      return sqSuggest(x.name);
    }),
    nSugg = sugg.filter(Boolean).length;
  if (pend.length)
    h +=
      '<div style="margin:8px 0"><div class="row sp"><b>' +
      pend.length +
      " Square item" +
      (pend.length === 1 ? "" : "s") +
      " to match</b>" +
      (nSugg
        ? '<button class="pri" data-q="matchall">Save all ' +
          nSugg +
          " suggestion" +
          (nSugg === 1 ? "" : "s") +
          "</button>"
        : "") +
      '</div><p class="mut" style="margin:2px 0 8px">Tell Stockwatch what each one is, once. Suggestions are filled in for you; fix any that are wrong. Waiting sales are recorded right away, and future ones automatically.</p>' +
      pend
        .map(function (x, i) {
          return (
            '<div class="item" style="display:block"><div class="row sp"><span><b>' +
            esc(x.name) +
            "</b>" +
            (sugg[i] ? ' <span class="tag">Suggested</span>' : "") +
            '<br><span class="mut">' +
            x.lines +
            " sale" +
            (x.lines === 1 ? "" : "s") +
            " waiting · " +
            num(+x.qty) +
            ' sold</span></span></div><div class="row" style="margin-top:8px"><select data-q="pick" data-i="' +
            i +
            '" style="width:auto;max-width:100%">' +
            sqOptions(sugg[i]) +
            '</select><button data-q="match" data-i="' +
            i +
            '">Save</button></div></div>'
          );
        })
        .join("") +
      "</div>";
  return (
    h +
    '<div class="row"><button class="pri" data-q="sync">Sync now</button><button class="bad" data-q="disconnect">Disconnect</button></div><div id="sqmsg" class="mut" style="margin-top:6px"></div></div>'
  );
}

async function sqInvoke(body) {
  var r = await sb.functions.invoke("square", { body: body }),
    m = r.data && r.data.error;
  if (!m && r.error) {
    m = r.error.message || "unknown error";
    try {
      var j = await r.error.context.json();
      m = j.error || j.message || m;
    } catch (x) {}
  }
  return m ? { error: m } : r.data;
}
async function squareConnect() {
  var r = await sqInvoke({ action: "start", business_id: biz.id });
  if (r.error) return toast(r.error);
  location.href = r.url; // Square's sign-in page; it sends the owner back with ?square=connected
}
async function squareSync() {
  if ($("sqmsg")) $("sqmsg").textContent = "Syncing with Square…";
  var r = await sqInvoke({ action: "sync", business_id: biz.id });
  if (r.error) {
    toast("Square: " + r.error);
  } else {
    toast(
      r.recorded
        ? "Recorded " +
            r.recorded +
            " Square sale" +
            (r.recorded === 1 ? "" : "s") +
            (r.waiting ? ". " + r.waiting + " waiting to be matched." : "")
        : r.waiting
          ? r.waiting + " Square sale" + (r.waiting === 1 ? "" : "s") + " waiting to be matched"
          : "Square is up to date",
    );
    if (r.recorded) await load();
  }
  await sqLoad();
}
// Save one match. v is "m:<id>", "p:<id>", "new" or "ignore". Returns sales recorded, or null on error.
async function sqSaveMatch(x, v) {
  if (v === "new") {
    // A Square item Stockwatch doesn't have yet: add it as a product (each, Other), then match it.
    var np = await sb
      .from("products")
      .insert({
        business_id: biz.id,
        name: x.name.replace(/\s*\([^)]*\)\s*$/, "").trim() || x.name,
        unit: "each",
        category: "Other",
        min_qty: 0,
      })
      .select("id")
      .single();
    if (np.error) {
      toast("Could not add the product: " + np.error.message);
      return null;
    }
    v = "p:" + np.data.id;
  }
  var r = await sb.rpc("sw_square_match", {
    b: biz.id,
    p_name: x.name,
    p_product: v.indexOf("p:") === 0 ? v.slice(2) : null,
    p_menu: v.indexOf("m:") === 0 ? v.slice(2) : null,
    p_ignore: v === "ignore",
  });
  if (r.error) {
    toast(r.error.message);
    return null;
  }
  return r.data || 0;
}
async function squareMatch(i) {
  var x = ((SQ && SQ.data && SQ.data.pending) || [])[i],
    sel = document.querySelector('[data-q=pick][data-i="' + i + '"]'),
    v = sel && sel.value;
  if (!x || !v) return toast("Choose what this Square item is first.");
  var n = await sqSaveMatch(x, v);
  if (n === null) return;
  toast(
    v === "ignore"
      ? "Ignoring " + x.name
      : "Matched " + x.name + ". Recorded " + n + " waiting sale" + (n === 1 ? "" : "s") + ".",
  );
  await load();
  await sqLoad();
}
// Save every item whose dropdown currently shows a choice (the suggestions, plus any the owner changed).
async function squareMatchAll() {
  var pend = (SQ && SQ.data && SQ.data.pending) || [],
    items = 0,
    sales = 0;
  for (var i = 0; i < pend.length; i++) {
    var sel = document.querySelector('[data-q=pick][data-i="' + i + '"]');
    if (!sel || !sel.value) continue;
    var n = await sqSaveMatch(pend[i], sel.value);
    if (n === null) break;
    items++;
    sales += n;
  }
  if (!items) return toast("Nothing to save yet.");
  toast(
    "Matched " +
      items +
      " item" +
      (items === 1 ? "" : "s") +
      " and recorded " +
      sales +
      " waiting sale" +
      (sales === 1 ? "" : "s") +
      ".",
  );
  await load();
  await sqLoad();
}
async function squareDisconnect() {
  if (
    !confirm(
      "Disconnect Square from " + biz.name + "? Sales stop coming in. Sales already recorded stay.",
    )
  )
    return;
  var r = await sb.rpc("sw_square_disconnect", { b: biz.id });
  if (r.error) return toast(r.error.message);
  toast("Square disconnected");
  await sqLoad();
}

$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-q]");
  if (!t || t.tagName === "SELECT") return;
  if (busy) return;
  busy = true;
  try {
    var q = t.dataset.q;
    if (q === "connect") await squareConnect();
    else if (q === "sync") await squareSync();
    else if (q === "match") await squareMatch(+t.dataset.i);
    else if (q === "matchall") await squareMatchAll();
    else if (q === "disconnect") await squareDisconnect();
  } catch (x) {
    toast(x.message || "Something went wrong");
  } finally {
    busy = false;
  }
});

;
// ==== js/monthend.js ====
/* Stockwatch: Decisions → Month end. Opening stock + purchases − closing stock = food used,
   per month, with a CSV for the accountant. The numbers come from sw_month_report (month-end.sql). */

var LABOR = null; // the chosen month's labor rows and Square note, or false before labor.sql
var MREP = null; // { biz, month: "YYYY-MM-01", status: "loading"|"ready"|"missing"|"error", data, error }

function monthStart(d) {
  return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-01";
}
// The report opens on the last full month.
function defaultMonth() {
  var d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return monthStart(d);
}
function monthChoices() {
  var out = [],
    d = new Date();
  d.setDate(1);
  for (var i = 0; i < 13; i++) {
    out.push([
      monthStart(d),
      d.toLocaleDateString("en-US", { month: "long", year: "numeric" }) +
        (i === 0 ? " (so far)" : ""),
    ]);
    d.setMonth(d.getMonth() - 1);
  }
  return out;
}

async function loadMonth(m) {
  var id = biz.id;
  MREP = { biz: id, month: m, status: "loading" };
  LABOR = null;
  render();
  var end = new Date(m + "T12:00:00");
  end.setMonth(end.getMonth() + 1);
  var both = await Promise.all([
      sb.rpc("sw_month_report", { b: id, month_start: m }),
      sb.from("labor_days").select("*").eq("business_id", id).gte("day", m).lt("day", end.toISOString().slice(0, 7) + "-01"),
      sb.rpc("sw_labor_note", { b: id }),
    ]),
    r = both[0];
  if (!biz || biz.id !== id || !MREP || MREP.month !== m) return;
  // Labor: false = labor.sql hasn't been run yet.
  LABOR = both[1].error ? false : { rows: both[1].data || [], note: both[2].error ? {} : both[2].data || {} };
  MREP = r.error
    ? {
        biz: id,
        month: m,
        status: RPCMISSING.test(r.error.message || "") ? "missing" : "error",
        error: r.error.message,
      }
    : { biz: id, month: m, status: "ready", data: r.data };
  if (view === "insights") render();
}

function monthTab() {
  if (!MREP || MREP.biz !== biz.id) {
    MREP = { biz: biz.id, month: defaultMonth(), status: "loading" };
    setTimeout(function () {
      loadMonth(MREP.month);
    }, 0);
  }
  var h =
    '<div class="row sp" style="margin-bottom:10px"><label class="row" style="margin:0;font-weight:600">Month <select id="mrepsel" style="width:auto">' +
    monthChoices()
      .map(function (c) {
        return (
          '<option value="' +
          c[0] +
          '"' +
          (c[0] === MREP.month ? " selected" : "") +
          ">" +
          c[1] +
          "</option>"
        );
      })
      .join("") +
    "</select></label>" +
    (MREP.status === "ready"
      ? '<button data-a="mcsv">Download for your accountant (CSV)</button>'
      : "") +
    "</div>" +
    '<p class="mut" style="font-size:13px;margin:6px 0 10px">Estimates from what was entered in Stockwatch, for managing your business. Not accounting or tax advice: have your accountant check anything you file.</p>';
  if (MREP.status === "loading") return h + '<p class="mut">Working out the month…</p>';
  if (MREP.status === "missing")
    return (
      h +
      '<div class="card mut">Not set up yet. Run the month-end SQL in Supabase, then reload.</div>'
    );
  if (MREP.status === "error")
    return (
      h + '<div class="card" style="border-left:4px solid var(--red)">' + esc(MREP.error) + "</div>"
    );
  var r = MREP.data,
    pct = r.food_cost_pct != null ? +r.food_cost_pct + "% of sales" : "no sales recorded",
    wasteDiff = +r.waste - +r.waste_prev;
  h +=
    (r.partial
      ? '<div class="card mut" style="margin-bottom:12px">This month isn\'t over yet: closing stock is today\'s stock.</div>'
      : "") +
    '<div class="grid">' +
    stat(money(r.opening_value), "Opening stock") +
    stat(money(r.purchases), "Purchases") +
    stat(money(r.closing_value), "Closing stock") +
    stat(money(r.food_used), "Food used · " + pct, r.food_cost_pct > 35 ? "var(--gold)" : "") +
    "</div>" +
    '<div class="card" style="margin-top:12px"><b>Where the food went</b>' +
    [
      ["Sold as products", r.sold_cost],
      ["Used in menu items and prep", r.used_cost],
      ["Thrown away", r.waste],
      ["Missing in counts", r.count_shortfall],
      ["Found in counts", -r.count_found],
    ]
      .filter(function (x) {
        return +x[1];
      })
      .map(function (x) {
        return (
          '<div class="row sp" style="margin-top:6px"><span>' +
          x[0] +
          "</span><b>" +
          money(x[1]) +
          "</b></div>"
        );
      })
      .join("") +
    '<div class="mut" style="margin-top:8px">Opening ' +
    money(r.opening_value) +
    " + purchases " +
    money(r.purchases) +
    " − closing " +
    money(r.closing_value) +
    " = " +
    money(r.food_used) +
    ". Past stock values are rebuilt from your history; a count at month end makes them exact.</div></div>";
  h += primeCard(r);
  var notes = [];
  if (+r.waste || +r.waste_prev)
    notes.push(
      "Waste " +
        money(r.waste) +
        (+r.waste_prev
          ? (wasteDiff < 0 ? ", down " + money(-wasteDiff) : ", up " + money(wasteDiff)) +
            " from the month before"
          : ""),
    );
  (r.price_increases || []).forEach(function (x) {
    notes.push(x.name + " went up " + x.pct + "% (" + money(x.from) + " → " + money(x.to) + ")");
  });
  if (notes.length)
    h +=
      '<div class="card" style="margin-top:12px"><b>Worth knowing</b>' +
      notes
        .map(function (n) {
          return '<div class="mut" style="margin-top:6px">' + esc(n) + "</div>";
        })
        .join("") +
      "</div>";
  if ((r.by_supplier || []).length)
    h +=
      "<h3>Purchases by supplier</h3>" +
      r.by_supplier
        .map(function (x) {
          return (
            '<div class="item"><span>' +
            esc(x.supplier) +
            "</span><b>" +
            money(x.amount) +
            "</b></div>"
          );
        })
        .join("");
  h +=
    "<h3>Products</h3>" +
    ((r.products || []).length
      ? r.products
          .map(function (p) {
            return (
              '<div class="item"><span><b>' +
              esc(p.name) +
              '</b><br><span class="mut">Opened ' +
              num(+p.open_qty) +
              " · bought " +
              num(+p.bought_qty) +
              " · used " +
              num(+p.used_qty) +
              (+p.waste_qty ? " · wasted " + num(+p.waste_qty) : "") +
              (+p.count_adjust_qty
                ? " · count " + (+p.count_adjust_qty > 0 ? "+" : "") + num(+p.count_adjust_qty)
                : "") +
              " · closed " +
              num(+p.close_qty) +
              " " +
              esc(p.unit) +
              "</span></span><b>" +
              money(p.close_value) +
              "</b></div>"
            );
          })
          .join("")
      : '<div class="card mut">Nothing moved this month.</div>');
  return h;
}

/* ---------- Prime cost: food + labor ---------- */
function primeCard(r) {
  var h = '<div class="card" id="prime" style="margin-top:12px"><b>Prime cost</b> <span class="mut">food + labor</span>';
  if (LABOR === false)
    return h + '<p class="mut" style="margin:6px 0 0">Run labor.sql in Supabase to add labor and see your prime cost, the number most restaurants manage to.</p></div>';
  if (!LABOR) return h + '<p class="mut" style="margin:6px 0 0">Loading…</p></div>';
  var pc = FIN.primeCost(LABOR.rows, r.revenue, r.food_used),
    note = LABOR.note || {},
    manual = (LABOR.rows || []).some(function (x) {
      return x.source === "manual";
    });
  if (pc) {
    var tone = pc.pct == null ? "" : pc.pct > 65 ? "r" : pc.pct > 60 ? "g" : "ok";
    h +=
      '<div class="row" style="gap:12px;align-items:baseline;margin:8px 0 4px"><span class="mbig num">' +
      money(pc.prime) +
      "</span>" +
      (pc.pct != null ? '<span class="tag ' + (tone === "ok" ? "" : tone) + '">' + pc.pct + "% of sales</span>" : "") +
      "</div>" +
      '<div class="mut">Food ' +
      money(pc.food) +
      (pc.foodPct != null ? " (" + pc.foodPct + "%)" : "") +
      " + labor " +
      money(pc.labor) +
      (pc.laborPct != null ? " (" + pc.laborPct + "%)" : "") +
      ". " +
      (pc.source === "manual"
        ? "Labor is the total you entered from payroll."
        : "Labor is from Square timecards: " + num(pc.hours) + " hours at each timecard's pay rate. Salaries, overtime premiums and payroll taxes aren't included.") +
      "</div>" +
      (pc.noRateHours > 0
        ? '<p class="mut" style="margin:6px 0 0"><b>' +
          num(pc.noRateHours) +
          " hours had no pay rate in Square</b> and count as $0. Add pay rates to jobs in Square, or enter this month's labor from payroll below.</p>"
        : "") +
      (pc.pct != null
        ? '<p class="takeaway" style="margin:8px 0 0">' +
          (pc.pct > 65
            ? "Above 65% of sales. Most restaurants aim for about 60% or less; " + (pc.laborPct > pc.foodPct ? "labor" : "food") + " is the bigger share, so start there."
            : pc.pct > 60
              ? "In the common 60–65% range. Getting under 60% is a typical goal."
              : "Under 60% of sales: a healthy prime cost for most restaurants.") +
          "</p>"
        : "");
  } else
    h +=
      '<p class="mut" style="margin:6px 0 0">' +
      (note.error === "reconnect"
        ? "Reconnect Square (More → Square: Disconnect, then Connect) so Stockwatch can read timecards, or enter this month's labor below."
        : note.square
          ? "No Square timecards for this month yet. They arrive with the hourly sync, or enter the month's labor below."
          : "Enter this month's labor from payroll (wages plus payroll taxes) to see prime cost. Connected to Square? Timecards come in automatically.") +
      "</p>";
  if (pc && note.error === "reconnect" && pc.source !== "manual")
    h += '<p class="mut" style="margin:6px 0 0">Square timecards stopped coming in: reconnect Square to keep them current.</p>';
  h +=
    '<form class="row" id="laborform" style="margin-top:10px"><label style="margin:0">Labor this month from payroll <input id="laboramt" type="number" min="0" step="0.01" inputmode="decimal" style="width:140px" value="' +
    (manual ? pc.labor : "") +
    '" placeholder="$ wages + taxes"></label><button type="submit" style="align-self:flex-end">Save</button>' +
    (manual ? '<button type="button" data-a="laborclr" style="align-self:flex-end">' + (note.square ? "Use Square instead" : "Remove") + "</button>" : "") +
    "</form></div>";
  return h;
}
async function saveLabor(v) {
  var amt = Math.round(+v * 100) / 100;
  if (!(amt >= 0) || v === "") return toast("Enter the month's labor in dollars.");
  var r = await sb
    .from("labor_days")
    .upsert({ business_id: biz.id, day: MREP.month, source: "manual", cost: amt, hours: 0, no_rate_hours: 0, updated_at: new Date().toISOString() });
  if (r.error) return toast("Could not save: " + r.error.message);
  toast("Labor saved");
  await loadMonth(MREP.month);
}
async function clearLabor() {
  var r = await sb.from("labor_days").delete().eq("business_id", biz.id).eq("day", MREP.month).eq("source", "manual");
  if (r.error) return toast("Could not remove: " + r.error.message);
  await loadMonth(MREP.month);
}

// CSV for the accountant: a summary block, then one row per product.
function monthCsv(r) {
  var q = function (s) {
      return '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"';
    },
    m2 = function (n) {
      return (+n || 0).toFixed(2);
    },
    n = function (x) {
      return String(+x || 0);
    },
    lines = [
      ["Stockwatch month-end report", biz.name.replace(/,/g, " "), r.month_label].join(","),
      "",
      "Opening stock value," + m2(r.opening_value),
      "Purchases," + m2(r.purchases),
      "Closing stock value," + m2(r.closing_value),
      "Cost of food used (COGS)," + m2(r.food_used),
      "Sales revenue," + m2(r.revenue),
      "Food cost %," + (r.food_cost_pct != null ? r.food_cost_pct : ""),
      "Waste," + m2(r.waste),
      "Missing in counts," + m2(r.count_shortfall),
    ];
  var pc = LABOR ? FIN.primeCost(LABOR.rows, r.revenue, r.food_used) : null;
  if (pc)
    lines.push(
      "Labor (" + (pc.source === "manual" ? "entered from payroll" : "Square timecards") + ")," + m2(pc.labor),
      "Prime cost (food + labor)," + m2(pc.prime),
      "Prime cost %," + (pc.pct != null ? pc.pct : ""),
    );
  lines.push(
      "",
      "Product,Unit,Opening qty,Opening value,Bought qty,Bought value,Used/sold qty,Wasted qty,Count adjustment qty,Closing qty,Closing value",
  );
  (r.products || []).forEach(function (p) {
    lines.push(
      [
        q(p.name),
        p.unit,
        n(p.open_qty),
        m2(p.open_value),
        n(p.bought_qty),
        m2(p.bought_value),
        n(p.used_qty),
        n(p.waste_qty),
        n(p.count_adjust_qty),
        n(p.close_qty),
        m2(p.close_value),
      ].join(","),
    );
  });
  return lines.join("\n") + "\n";
}

$("view").addEventListener("change", function (e) {
  if (e.target.id === "mrepsel") loadMonth(e.target.value);
});
$("view").addEventListener("click", function (e) {
  if (!e.target.closest("[data-a=mcsv]") || !MREP || !MREP.data) return;
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([monthCsv(MREP.data)], { type: "text/csv" }));
  a.download =
    "stockwatch-" + biz.name.replace(/[^\w]+/g, "-").toLowerCase() + "-" + MREP.data.month + ".csv";
  a.click();
});

;
// ==== js/orders.js ====
/* Stockwatch: purchase orders (managers and owners). Create from the reorder list, send to the supplier,
   then receive the delivery against the order: short, damaged and late deliveries are flagged and a
   credit request is written for you. Tables: purchase-orders.sql. */

var POS = []; // recent purchase orders with their lines; false = the SQL hasn't been run yet
var PO_ID = null; // order open on the order page
var PO_MODE = "view"; // "view" | "receive" | "done"
var PO_DONE = null; // summary after receiving

var PO_ISSUES = [
  ["", "OK"],
  ["short", "Short"],
  ["damaged", "Damaged"],
  ["substituted", "Substituted"],
  ["not delivered", "Not delivered"],
];

async function loadPOs() {
  if (!biz || !can("suppliers")) return [];
  var since = new Date(Date.now() - 120 * 864e5).toISOString(),
    r = await sb
      .from("purchase_orders")
      .select("*")
      .eq("business_id", biz.id)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(60);
  if (r.error) return false;
  var ids = r.data.map(function (p) {
    return p.id;
  });
  var l = ids.length
    ? await sb.from("purchase_order_lines").select("*").in("po_id", ids)
    : { data: [] };
  r.data.forEach(function (p) {
    p.lines = (l.data || []).filter(function (x) {
      return x.po_id === p.id;
    });
  });
  return r.data;
}
function poById(id) {
  return (POS || []).find(function (p) {
    return p.id === id;
  });
}
function poLabel(po) {
  return "PO-" + po.number;
}
function addDays(n) {
  var d = new Date(Date.now() + n * 864e5);
  return (
    d.getFullYear() +
    "-" +
    ("0" + (d.getMonth() + 1)).slice(-2) +
    "-" +
    ("0" + d.getDate()).slice(-2)
  );
}
function niceDate(s) {
  return s
    ? new Date(s + "T12:00:00").toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "";
}
function poTotal(po) {
  return po.lines.reduce(function (a, l) {
    return a + l.qty_ordered * l.unit_cost;
  }, 0);
}
// "2 case (48 bottle)" when the product comes in packs.
function poQty(l, qty) {
  var p = prod(l.product_id),
    base = num(qty) + " " + (l.unit || "");
  return p && hasPack(p) ? packText(p, qty) + " (" + base + ")" : base;
}
var PO_STATUS = {
  draft: ["Draft", "g"],
  sent: ["Sent", ""],
  partial: ["Partly received", "g"],
  received: ["Received", ""],
  cancelled: ["Cancelled", "r"],
};
function poTag(po) {
  var s = PO_STATUS[po.status] || [po.status, ""],
    late =
      (po.status === "sent" || po.status === "partial") && po.expected_on && po.expected_on < ld();
  return '<span class="tag ' + (late ? "r" : s[1]) + '">' + (late ? "Late" : s[0]) + "</span>";
}

// The order message for the supplier.
function poText(po) {
  return (
    "Hi" +
    (po.supplier_name ? " " + po.supplier_name : "") +
    ",\n\nPurchase order " +
    poLabel(po) +
    " from " +
    biz.name +
    (po.expected_on ? "\nPlease deliver by " + niceDate(po.expected_on) : "") +
    ":\n\n" +
    po.lines
      .map(function (l) {
        return "- " + l.product_name + ": " + poQty(l, l.qty_ordered);
      })
      .join("\n") +
    (po.notes ? "\n\n" + po.notes : "") +
    "\n\nThank you,\n" +
    biz.name
  );
}
// A credit request for what didn't arrive as ordered, or "" when everything was fine.
function creditText(po) {
  var bad = po.lines.filter(function (l) {
    return l.issue && l.issue !== "extra";
  });
  if (!bad.length) return "";
  var total = 0,
    rows = bad.map(function (l) {
      var missing =
          l.issue === "damaged" || l.issue === "substituted"
            ? l.qty_received
            : Math.max(0, l.qty_ordered - l.qty_received),
        amt = FIN.lineShortfall(l);
      total += amt;
      return (
        "- " +
        l.product_name +
        ": " +
        (l.issue === "damaged"
          ? poQty(l, missing) + " arrived damaged"
          : l.issue === "substituted"
            ? poQty(l, missing) + " substituted without asking"
            : "ordered " + poQty(l, l.qty_ordered) + ", received " + poQty(l, l.qty_received)) +
        (amt ? " (" + money(amt) + ")" : "") +
        (l.note ? " - " + l.note : "")
      );
    });
  return (
    "Hi" +
    (po.supplier_name ? " " + po.supplier_name : "") +
    ",\n\nOur delivery for " +
    poLabel(po) +
    (po.received_at
      ? " on " +
        new Date(po.received_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : "") +
    " had these problems:\n\n" +
    rows.join("\n") +
    (total
      ? "\n\nPlease credit " +
        money(total) +
        " to our account, or let us know when the rest will arrive."
      : "") +
    "\n\nThank you,\n" +
    biz.name
  );
}

/* ---------- creating ---------- */
// quiet: used by createAllPOs - no page change or toast; returns the order, or throws on an error.
async function createPO(supplierKey, quiet) {
  var list = recs().filter(function (r) {
    return supplierKey === "none" ? !r.s : r.s && r.s.id === supplierKey;
  });
  if (!list.length) return quiet ? null : toast("Nothing to order from this supplier right now.");
  var s = list[0].s,
    r = await sb
      .from("purchase_orders")
      .insert({
        business_id: biz.id,
        supplier_id: s ? s.id : null,
        supplier_name: s ? s.name : null,
        expected_on: addDays(s ? +s.lead_days || 2 : 2),
      })
      .select("*")
      .single();
  if (r.error) {
    var em = /purchase_orders/.test(r.error.message)
      ? "Run the purchase orders SQL in Supabase first."
      : r.error.message;
    if (quiet) throw new Error(em);
    return toast(em);
  }
  var lines = list.map(function (x) {
      return {
        po_id: r.data.id,
        business_id: biz.id,
        product_id: x.p.id,
        product_name: x.p.name,
        unit: x.p.unit,
        qty_ordered: x.q,
        unit_cost: Math.round((ucost(x.p) || 0) * 10000) / 10000,
      };
    }),
    rl = await sb.from("purchase_order_lines").insert(lines).select("*");
  if (rl.error) {
    if (quiet) throw new Error(rl.error.message);
    return toast(rl.error.message);
  }
  r.data.lines = rl.data;
  POS = [r.data].concat(POS || []);
  if (quiet) return r.data;
  openPO(r.data.id);
  toast("Draft " + poLabel(r.data) + " created. Check it, then send it.");
}
// Suppliers in the reorder list, by supplier id ("none" = no supplier set), without an unsent draft.
function poToCreate() {
  var keys = [],
    skipped = 0;
  recs().forEach(function (r) {
    var k = r.s ? r.s.id : "none";
    if (keys.indexOf(k) < 0) keys.push(k);
  });
  keys = keys.filter(function (k) {
    var has = (POS || []).some(function (p) {
      return p.status === "draft" && (k === "none" ? !p.supplier_id : p.supplier_id === k);
    });
    if (has) skipped++;
    return !has;
  });
  return { keys: keys, skipped: skipped };
}
// One tap: a draft order for every supplier with something to reorder. Nothing is sent; each draft
// is checked and sent from Open purchase orders.
async function createAllPOs() {
  var t = poToCreate();
  if (!t.keys.length)
    return toast(t.skipped ? "Every supplier already has a draft order. Open it below to send it." : "Nothing needs ordering right now.");
  if (!confirm("Create " + t.keys.length + " draft purchase order" + (t.keys.length === 1 ? "" : "s") + "? Nothing is sent until you send each one."))
    return;
  var made = [],
    failed = [];
  for (var k of t.keys) {
    try {
      var po = await createPO(k, true);
      if (po) made.push(po);
    } catch (err) {
      failed.push(err.message);
    }
  }
  render();
  var total = made.reduce(function (a, p) {
    return a + poTotal(p);
  }, 0);
  toast(
    (made.length
      ? "Created " + made.length + " draft order" + (made.length === 1 ? "" : "s") + " (about " + money(total) + "). Check and send each one below."
      : "No orders created.") +
      (t.skipped ? " Skipped " + t.skipped + " with a draft already." : "") +
      (failed.length ? " " + failed.length + " failed: " + failed[0] : ""),
  );
}
function openPO(id, mode) {
  PO_ID = id;
  PO_MODE = mode || "view";
  view = "po";
  render();
  scrollTo(0, 0);
}

/* ---------- the order page ---------- */
function V_po() {
  var po = poById(PO_ID);
  if (!po)
    return '<div class="card">This order is no longer here. <button data-a="go" data-id="suppliers">Back to Suppliers</button></div>';
  var s = SU.find(function (x) {
      return x.id === po.supplier_id;
    }),
    h =
      '<button data-a="go" data-id="suppliers" style="margin-bottom:10px">← Suppliers</button>' +
      '<div class="row sp" style="margin-bottom:4px"><h2 style="margin:0">' +
      poLabel(po) +
      " · " +
      esc(po.supplier_name || "No supplier") +
      "</h2>" +
      poTag(po) +
      "</div>";
  if (PO_MODE === "done" && PO_DONE) return h + poDoneHtml(po);
  if (PO_MODE === "receive") return h + poReceiveHtml(po);
  var draft = po.status === "draft",
    open = po.status === "sent" || po.status === "partial";
  h +=
    '<p class="mut" style="margin:0 0 12px">' +
    (draft ? "Not sent yet. " : po.sent_at ? "Sent " + ago(po.sent_at) + ". " : "") +
    (po.expected_on ? "Expected " + niceDate(po.expected_on) + "." : "") +
    "</p>";
  if (draft)
    h +=
      '<div class="form" style="margin-bottom:10px"><label>Deliver by<input id="po-exp" type="date" value="' +
      esc(po.expected_on || "") +
      '"></label></div>';
  h += po.lines
    .map(function (l) {
      if (draft)
        return (
          '<div class="item"><span style="flex:1;min-width:140px"><b>' +
          esc(l.product_name) +
          '</b><br><span class="mut">' +
          esc(poQty(l, l.qty_ordered)) +
          '</span></span><span class="row"><label style="margin:0">Qty<input data-pl="qty" data-id="' +
          l.id +
          '" type="number" step="any" min="0" value="' +
          num(l.qty_ordered) +
          '" style="width:80px"></label><label style="margin:0">Cost each<input data-pl="cost" data-id="' +
          l.id +
          '" type="number" step="0.01" min="0" value="' +
          num(l.unit_cost) +
          '" style="width:90px"></label><button class="bad" data-po="rmline" data-id="' +
          l.id +
          '">Remove</button></span></div>'
        );
      return (
        '<div class="item"><span><b>' +
        esc(l.product_name) +
        '</b><br><span class="mut">Ordered ' +
        esc(poQty(l, l.qty_ordered)) +
        (l.qty_received ? " · received " + esc(poQty(l, l.qty_received)) : "") +
        (l.note ? " · " + esc(l.note) : "") +
        "</span></span>" +
        (l.issue
          ? '<span class="tag ' +
            (l.issue === "extra" ? "g" : "r") +
            '">' +
            esc(l.issue) +
            "</span>"
          : "") +
        "</div>"
      );
    })
    .join("");
  if (draft) {
    var have = po.lines.map(function (l) {
      return l.product_id;
    });
    h +=
      '<div class="row" style="margin:6px 0 12px"><select id="po-add" style="width:auto"><option value="">+ Add a product…</option>' +
      P.filter(function (p) {
        return have.indexOf(p.id) < 0;
      })
        .sort(function (a, b) {
          return a.name.localeCompare(b.name);
        })
        .map(function (p) {
          return '<option value="' + p.id + '">' + esc(p.name) + "</option>";
        })
        .join("") +
      "</select></div>";
  }
  h += '<p style="margin:10px 0"><b>Estimated total ' + money(poTotal(po)) + "</b></p>";
  if (draft)
    h +=
      '<div class="row">' +
      (s && s.email
        ? '<a href="mailto:' +
          esc(s.email) +
          "?subject=" +
          encodeURIComponent("Purchase order " + poLabel(po) + " from " + biz.name) +
          "&body=" +
          encodeURIComponent(poText(po)) +
          '" data-po="sent"><button class="pri">Send by email</button></a>'
        : "") +
      (s && s.phone
        ? '<a href="sms:' +
          esc(s.phone) +
          "?&body=" +
          encodeURIComponent(poText(po)) +
          '" data-po="sent"><button>Send by text</button></a>'
        : "") +
      '<button data-po="copy">Copy order</button><button data-po="markSent">Mark as sent</button><button class="bad" data-po="delete">Delete draft</button></div>' +
      (s && (s.email || s.phone)
        ? ""
        : '<p class="mut">Add an email or phone for this supplier to send orders straight from here.</p>');
  else if (open)
    h +=
      '<div class="row"><button class="pri" data-po="receive">Receive delivery</button><button data-po="copy">Copy order</button><button class="bad" data-po="cancel">Cancel order</button></div>';
  else if (po.status === "received") {
    var c = creditText(po);
    if (c) h += poCreditBox(po, c);
  }
  return h;
}

function poReceiveHtml(po) {
  var rows = po.lines
    .map(function (l) {
      var p = prod(l.product_id),
        left = Math.max(0, l.qty_ordered - l.qty_received),
        exp = guessExp(p, p && p.category) || "";
      return (
        '<div class="item porow" data-id="' +
        l.id +
        '" style="display:block"><b>' +
        esc(l.product_name) +
        '</b> <span class="mut">ordered ' +
        esc(poQty(l, l.qty_ordered)) +
        (l.qty_received ? ", " + num(l.qty_received) + " already received" : "") +
        '</span><div class="form" style="margin-top:8px"><label>Received (' +
        esc(l.unit || "") +
        ')<input data-r="qty" type="number" step="any" min="0" value="' +
        num(left) +
        '"></label><label>Cost each ($)<input data-r="cost" type="number" step="0.01" min="0" value="' +
        num(l.unit_cost) +
        '"></label><label>Expires<input data-r="exp" type="date" value="' +
        exp +
        '"></label><label>Problem<select data-r="issue">' +
        PO_ISSUES.map(function (x) {
          return '<option value="' + x[0] + '">' + x[1] + "</option>";
        }).join("") +
        '</select></label><label>Note<input data-r="note" placeholder="Optional"></label></div></div>'
      );
    })
    .join("");
  return (
    '<p class="mut" style="margin:0 0 12px">Check the delivery against the order. Change anything that is different; Stockwatch flags short and missing items for you.</p>' +
    rows +
    '<label class="row" style="font-weight:500;margin:8px 0"><input id="po-more" type="checkbox" style="width:auto"> More of the short items is still coming (keep the order open)</label>' +
    '<div class="countbar"><button class="pri" data-po="doReceive">Receive and add to stock</button></div><button data-po="back">Back</button>'
  );
}

async function receivePO() {
  var po = poById(PO_ID);
  if (!po) return;
  if (offlineNow())
    return toast(
      "No connection. Checking a delivery against an order needs signal. You can use Receive instead; it works offline.",
    );
  var rows = [].slice.call(document.querySelectorAll(".porow")),
    errors = [],
    added = 0;
  for (var row of rows) {
    var l = po.lines.find(function (x) {
        return x.id === row.dataset.id;
      }),
      g = function (k) {
        return row.querySelector('[data-r="' + k + '"]').value;
      },
      qty = +g("qty") || 0,
      cost = +g("cost") || 0,
      left = Math.max(0, l.qty_ordered - l.qty_received),
      issue =
        g("issue") ||
        (qty === 0 && left > 0
          ? "not delivered"
          : qty < left
            ? "short"
            : qty > left
              ? "extra"
              : null),
      p = prod(l.product_id);
    if (qty > 0) {
      try {
        await recv({
          name: p ? p.name : l.product_name,
          qty: qty,
          unit: l.unit || (p && p.unit) || "each",
          exp: g("exp"),
          cost: cost,
          category: p ? p.category : "Other",
          supplier: po.supplier_name || "",
        });
        added++;
      } catch (e) {
        errors.push(l.product_name + ": " + (e.message || "failed"));
        continue;
      }
    }
    var upd = {
        qty_received: num(l.qty_received + qty),
        received_cost: cost,
        issue: issue,
        note: g("note") || null,
      },
      r = await sb.from("purchase_order_lines").update(upd).eq("id", l.id);
    if (r.error) errors.push(l.product_name + ": " + r.error.message);
    else Object.assign(l, upd);
  }
  var keepOpen = $("po-more") && $("po-more").checked,
    complete = po.lines.every(function (l) {
      return l.qty_received >= l.qty_ordered;
    }),
    pu = {
      status: complete || !keepOpen ? "received" : "partial",
      received_at: new Date().toISOString(),
    },
    rp = await sb.from("purchase_orders").update(pu).eq("id", po.id);
  if (!rp.error) Object.assign(po, pu);
  PO_DONE = {
    added: added,
    errors: errors,
    late: po.expected_on && ld() > po.expected_on,
    issues: po.lines.filter(function (l) {
      return l.issue;
    }).length,
  };
  PO_MODE = "done";
  await load();
}
function poDoneHtml(po) {
  var d = PO_DONE,
    c = creditText(po),
    h =
      '<div class="card" style="border-left:4px solid ' +
      (d.issues || d.late ? "var(--gold)" : "var(--sage)") +
      '"><b>' +
      d.added +
      " product" +
      (d.added === 1 ? "" : "s") +
      " added to stock</b>" +
      (d.issues || d.late
        ? '<p style="margin:4px 0 0">' +
          (d.issues
            ? d.issues + " item" + (d.issues === 1 ? "" : "s") + " didn't arrive as ordered. "
            : "") +
          (d.late ? "This delivery was late (expected " + niceDate(po.expected_on) + ")." : "") +
          "</p>"
        : '<p class="mut" style="margin:4px 0 0">Everything arrived as ordered.</p>') +
      (d.errors.length
        ? '<p style="color:var(--red);margin:6px 0 0">' + esc(d.errors.join(" · ")) + "</p>"
        : "") +
      "</div>";
  if (c) h += poCreditBox(po, c);
  return (
    h +
    '<div class="row" style="margin-top:12px"><button data-a="go" data-id="suppliers">Back to Suppliers</button></div>'
  );
}
function poCreditBox(po, c) {
  var s = SU.find(function (x) {
    return x.id === po.supplier_id;
  });
  return (
    '<div class="card" style="margin-top:12px"><b>Credit request</b><p class="mut" style="margin:2px 0 8px">Ready to send to ' +
    esc(po.supplier_name || "the supplier") +
    ":</p>" +
    '<textarea id="po-credit" rows="8" readonly>' +
    esc(c) +
    '</textarea><div class="row" style="margin-top:8px">' +
    (s && s.email
      ? '<a href="mailto:' +
        esc(s.email) +
        "?subject=" +
        encodeURIComponent("Credit request for " + poLabel(po)) +
        "&body=" +
        encodeURIComponent(c) +
        '"><button class="pri">Email it</button></a>'
      : "") +
    '<button data-po="copyCredit">Copy</button></div></div>'
  );
}

/* ---------- Suppliers page and Today ---------- */
function poSection() {
  if (POS === false)
    return '<h3>Purchase orders</h3><div class="card mut">Not set up yet. Run the purchase orders SQL in Supabase, then reload.</div>';
  var list = (POS || []).filter(function (p) {
    return p.status !== "cancelled";
  });
  if (!list.length) return "";
  var open = list.filter(function (p) {
      return p.status === "draft" || p.status === "sent" || p.status === "partial";
    }),
    done = list
      .filter(function (p) {
        return p.status === "received";
      })
      .slice(0, 5),
    row = function (p) {
      var issues = p.lines.filter(function (l) {
        return l.issue && l.issue !== "extra";
      }).length;
      return (
        '<button class="item prow" data-po="open" data-id="' +
        p.id +
        '"><span class="prow-name"><b>' +
        poLabel(p) +
        " · " +
        esc(p.supplier_name || "No supplier") +
        '</b><br><span class="mut">' +
        p.lines.length +
        " item" +
        (p.lines.length === 1 ? "" : "s") +
        " · " +
        money(poTotal(p)) +
        (p.expected_on && p.status !== "received" ? " · expected " + niceDate(p.expected_on) : "") +
        (p.received_at && p.status === "received" ? " · received " + ago(p.received_at) : "") +
        '</span></span><span class="row">' +
        (issues
          ? '<span class="tag r">' + issues + " problem" + (issues === 1 ? "" : "s") + "</span>"
          : "") +
        poTag(p) +
        "</span></button>"
      );
    };
  return (
    (open.length ? "<h3>Open purchase orders</h3>" + open.map(row).join("") : "") +
    (done.length ? "<h3>Recently received</h3>" + done.map(row).join("") : "")
  );
}
// Today: deliveries due today or overdue.
function poDue() {
  if (!can("suppliers") || !POS) return [];
  return POS.filter(function (p) {
    return (
      (p.status === "sent" || p.status === "partial") && p.expected_on && p.expected_on <= ld()
    );
  });
}

/* ---------- events ---------- */
async function poSaveLine(id, patch) {
  var po = poById(PO_ID),
    l =
      po &&
      po.lines.find(function (x) {
        return x.id === id;
      });
  if (!l) return;
  var r = await sb.from("purchase_order_lines").update(patch).eq("id", id);
  if (r.error) return toast(r.error.message);
  Object.assign(l, patch);
  render();
}
$("view").addEventListener("change", async function (e) {
  var t = e.target;
  if (t.dataset.pl === "qty" && +t.value > 0)
    return poSaveLine(t.dataset.id, { qty_ordered: +t.value });
  if (t.dataset.pl === "cost") return poSaveLine(t.dataset.id, { unit_cost: +t.value || 0 });
  if (t.id === "po-exp") {
    var po = poById(PO_ID),
      r = await sb
        .from("purchase_orders")
        .update({ expected_on: t.value || null })
        .eq("id", PO_ID);
    if (r.error) return toast(r.error.message);
    po.expected_on = t.value || null;
    return render();
  }
  if (t.id === "po-add" && t.value) {
    var p = prod(t.value),
      po2 = poById(PO_ID),
      ins = await sb
        .from("purchase_order_lines")
        .insert({
          po_id: PO_ID,
          business_id: biz.id,
          product_id: p.id,
          product_name: p.name,
          unit: p.unit,
          qty_ordered: hasPack(p) ? +p.pack_size : 1,
          unit_cost: Math.round((ucost(p) || 0) * 10000) / 10000,
        })
        .select("*")
        .single();
    if (ins.error) return toast(ins.error.message);
    po2.lines.push(ins.data);
    render();
  }
});
$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-po]");
  if (!t) return;
  var a = t.dataset.po,
    po = poById(PO_ID);
  if (a === "open") return openPO(t.dataset.id);
  if (a === "create") return createPO(t.dataset.id);
  if (a === "createAll") return createAllPOs();
  if (a === "back") return openPO(PO_ID);
  if (a === "receive") return openPO(PO_ID, "receive");
  if (a === "copy" || a === "copyCredit") {
    try {
      await navigator.clipboard.writeText(a === "copy" ? poText(po) : creditText(po));
      toast("Copied");
    } catch (x) {
      toast("Could not copy. Select the text instead.");
    }
    return;
  }
  if (a === "sent" || a === "markSent") {
    // The email/text link opens the phone's app; the order counts as sent from now.
    var pu = { status: "sent", sent_at: new Date().toISOString() },
      r = await sb.from("purchase_orders").update(pu).eq("id", po.id);
    if (r.error) return toast(r.error.message);
    Object.assign(po, pu);
    if (a === "markSent") render();
    else setTimeout(render, 300);
    return toast(poLabel(po) + " marked as sent");
  }
  if (a === "rmline") {
    if (po.lines.length === 1)
      return toast("An order needs at least one item. Delete the draft instead.");
    var rl = await sb.from("purchase_order_lines").delete().eq("id", t.dataset.id);
    if (rl.error) return toast(rl.error.message);
    po.lines = po.lines.filter(function (l) {
      return l.id !== t.dataset.id;
    });
    return render();
  }
  if (a === "delete" || a === "cancel") {
    if (
      !confirm(
        a === "delete"
          ? "Delete this draft order?"
          : "Cancel " + poLabel(po) + "? Let the supplier know too.",
      )
    )
      return;
    var rd =
      a === "delete"
        ? await sb.from("purchase_orders").delete().eq("id", po.id)
        : await sb.from("purchase_orders").update({ status: "cancelled" }).eq("id", po.id);
    if (rd.error) return toast(rd.error.message);
    if (a === "delete")
      POS = POS.filter(function (p) {
        return p.id !== po.id;
      });
    else po.status = "cancelled";
    view = "suppliers";
    render();
    return toast(a === "delete" ? "Draft deleted" : poLabel(po) + " cancelled");
  }
  if (a === "doReceive") {
    if (busy) return;
    busy = true;
    t.disabled = true;
    t.textContent = "Receiving…";
    try {
      await receivePO();
    } catch (x) {
      toast(x.message || "Could not receive the delivery");
    } finally {
      busy = false;
    }
  }
});

;
// ==== js/onboard.js ====
/* Stockwatch: first-run welcome. Runs right after a new business is created:
   1) what kind of business, 2) pick starter products, 3) choose how to add starting stock. */

var OB = null; // { step: "type" | "products" | "next", type, picked: {name: true}, added }

// "Name|unit|category|storage area"
var STARTERS = {
  cafe: [
    "Whole milk|gal|Dairy|Walk-in cooler",
    "Oat milk|carton|Dairy|Walk-in cooler",
    "Half and half|qt|Dairy|Walk-in cooler",
    "Eggs|dozen|Dairy|Walk-in cooler",
    "Butter|lb|Dairy|Walk-in cooler",
    "Avocados|each|Produce|Walk-in cooler",
    "Espresso beans|lb|Beverages|Dry storage",
    "Decaf beans|lb|Beverages|Dry storage",
    "Chai concentrate|carton|Beverages|Walk-in cooler",
    "Vanilla syrup|bottle|Dry goods|Front counter",
    "Sugar|lb|Dry goods|Dry storage",
    "Croissant|each|Bakery|Front counter",
    "Muffin|each|Bakery|Front counter",
    "Bagel|each|Bakery|Front counter",
    "Sourdough loaf|loaf|Bakery|Dry storage",
    "To-go cups|sleeve|Other|Dry storage",
    "To-go lids|sleeve|Other|Dry storage",
    "Napkins|case|Other|Dry storage",
  ],
  restaurant: [
    "Chicken breast|lb|Meat|Walk-in cooler",
    "Ground beef|lb|Meat|Walk-in cooler",
    "Salmon|lb|Meat|Walk-in cooler",
    "Bacon|lb|Meat|Walk-in cooler",
    "Romaine|case|Produce|Walk-in cooler",
    "Tomatoes|lb|Produce|Walk-in cooler",
    "Lemons|each|Produce|Walk-in cooler",
    "Yellow onions|lb|Produce|Dry storage",
    "Potatoes|lb|Produce|Dry storage",
    "Cheddar cheese|lb|Dairy|Walk-in cooler",
    "Butter|lb|Dairy|Walk-in cooler",
    "Heavy cream|qt|Dairy|Walk-in cooler",
    "Eggs|dozen|Dairy|Walk-in cooler",
    "Flour|lb|Dry goods|Dry storage",
    "Rice|lb|Dry goods|Dry storage",
    "Olive oil|L|Dry goods|Dry storage",
    "Fryer oil|gal|Dry goods|Dry storage",
    "French fries|case|Other|Freezer",
    "To-go boxes|case|Other|Dry storage",
  ],
  bakery: [
    "Flour|lb|Dry goods|Dry storage",
    "Sugar|lb|Dry goods|Dry storage",
    "Brown sugar|lb|Dry goods|Dry storage",
    "Yeast|lb|Dry goods|Dry storage",
    "Baking powder|lb|Dry goods|Dry storage",
    "Vanilla extract|bottle|Dry goods|Dry storage",
    "Chocolate chips|lb|Dry goods|Dry storage",
    "Butter|lb|Dairy|Walk-in cooler",
    "Eggs|dozen|Dairy|Walk-in cooler",
    "Whole milk|gal|Dairy|Walk-in cooler",
    "Heavy cream|qt|Dairy|Walk-in cooler",
    "Cream cheese|lb|Dairy|Walk-in cooler",
    "Blueberries|lb|Produce|Freezer",
    "Bread bags|case|Other|Dry storage",
    "Pastry boxes|case|Other|Dry storage",
  ],
  bar: [
    "Vodka|bottle|Beverages|Bar",
    "Gin|bottle|Beverages|Bar",
    "Tequila|bottle|Beverages|Bar",
    "Whiskey|bottle|Beverages|Bar",
    "Rum|bottle|Beverages|Bar",
    "House red wine|bottle|Beverages|Bar",
    "House white wine|bottle|Beverages|Walk-in cooler",
    "Bottled beer|case|Beverages|Walk-in cooler",
    "Draft beer keg|each|Beverages|Walk-in cooler",
    "Club soda|bottle|Beverages|Bar",
    "Tonic water|bottle|Beverages|Bar",
    "Simple syrup|bottle|Dry goods|Bar",
    "Limes|each|Produce|Walk-in cooler",
    "Lemons|each|Produce|Walk-in cooler",
    "Napkins|case|Other|Dry storage",
  ],
  truck: [
    "Ground beef|lb|Meat|Cooler",
    "Chicken thighs|lb|Meat|Cooler",
    "Burger buns|pack|Bakery|Dry storage",
    "Tortillas|pack|Bakery|Dry storage",
    "Cheese slices|lb|Dairy|Cooler",
    "Lettuce|case|Produce|Cooler",
    "Tomatoes|lb|Produce|Cooler",
    "Onions|lb|Produce|Dry storage",
    "French fries|case|Other|Freezer",
    "Fryer oil|gal|Dry goods|Dry storage",
    "Bottled water|case|Beverages|Dry storage",
    "Canned soda|case|Beverages|Dry storage",
    "To-go boxes|case|Other|Dry storage",
    "Napkins|case|Other|Dry storage",
  ],
  other: [
    "Whole milk|gal|Dairy|Walk-in cooler",
    "Eggs|dozen|Dairy|Walk-in cooler",
    "Butter|lb|Dairy|Walk-in cooler",
    "Bread|loaf|Bakery|Dry storage",
    "Flour|lb|Dry goods|Dry storage",
    "Sugar|lb|Dry goods|Dry storage",
    "Bottled water|case|Beverages|Dry storage",
    "Napkins|case|Other|Dry storage",
  ],
};
var BIZ_TYPES = [
  ["cafe", "Café or coffee shop"],
  ["restaurant", "Restaurant"],
  ["bakery", "Bakery"],
  ["bar", "Bar"],
  ["truck", "Food truck"],
  ["other", "Something else"],
];
function starter(line) {
  var x = line.split("|");
  return { name: x[0], unit: x[1], category: x[2], area: x[3] };
}

function V_welcome() {
  if (!OB) OB = { step: "type", picked: {} };
  var head = function (n, title, sub) {
    return (
      '<div class="mut" style="text-transform:uppercase;letter-spacing:.06em">Step ' +
      n +
      ' of 3</div><h2 style="margin-bottom:4px">' +
      title +
      '</h2><p class="mut" style="margin:0 0 14px">' +
      sub +
      "</p>"
    );
  };
  if (OB.step === "type")
    return (
      head(
        1,
        "Welcome to Stockwatch, " + esc(biz.name),
        "What kind of business is it? We'll suggest products to start with.",
      ) +
      BIZ_TYPES.map(function (t) {
        return (
          '<button class="item" data-o="type" data-id="' +
          t[0] +
          '" style="width:100%;text-align:left"><b>' +
          t[1] +
          "</b><span>→</span></button>"
        );
      }).join("") +
      '<button data-o="skip" style="margin-top:6px">Skip setup</button>'
    );
  if (OB.step === "products") {
    var list = STARTERS[OB.type].map(starter),
      areas = [];
    list.forEach(function (s) {
      if (areas.indexOf(s.area) < 0) areas.push(s.area);
    });
    var n = Object.keys(OB.picked).length;
    return (
      head(
        2,
        "What do you stock?",
        "Untick anything you don't carry. You can add, rename, or remove products any time.",
      ) +
      areas
        .map(function (a) {
          return (
            "<h3>" +
            esc(a) +
            "</h3>" +
            list
              .filter(function (s) {
                return s.area === a;
              })
              .map(function (s) {
                return (
                  '<label class="item" style="cursor:pointer;margin-bottom:6px"><span><b>' +
                  esc(s.name) +
                  '</b> <span class="mut">' +
                  esc(s.unit) +
                  '</span></span><input type="checkbox" class="obpick" data-name="' +
                  esc(s.name) +
                  '" style="width:22px;height:22px"' +
                  (OB.picked[s.name] ? " checked" : "") +
                  "></label>"
                );
              })
              .join("")
          );
        })
        .join("") +
      '<div class="countbar"><button class="pri" data-o="add" id="obadd">' +
      (n ? "Add " + n + " product" + (n === 1 ? "" : "s") : "Continue without products") +
      '</button></div><button data-o="back">Back</button>'
    );
  }
  var card = function (act, id, title, sub) {
    return (
      '<button class="item" data-o="' +
      act +
      '" data-id="' +
      id +
      '" style="width:100%;text-align:left"><span><b>' +
      title +
      '</b><br><span class="mut">' +
      sub +
      "</span></span><span>→</span></button>"
    );
  };
  return (
    head(
      3,
      OB.added ? "Added " + OB.added + " products" : "You're set up",
      "Now add what's on your shelves today. Pick whichever is easiest.",
    ) +
    (P.length
      ? card(
          "go",
          "count",
          "Count what you have now",
          "Walk your shelves and enter amounts. Best for a first setup.",
        )
      : "") +
    card(
      "go",
      "receive",
      "Paste a delivery or invoice",
      "AI turns your text into stock rows with costs and dates.",
    ) +
    card(
      "go",
      "suppliers",
      "Add your suppliers",
      "So Stockwatch can tell you what to order and from whom.",
    ) +
    card("go", "today", "Explore first", "Look around. The Today page lists what's left to set up.")
  );
}
async function obAddProducts() {
  var list = STARTERS[OB.type].map(starter).filter(function (s) {
      return OB.picked[s.name];
    }),
    withArea = areasReady() && "area" in (P[0] || { area: 1 });
  if (!list.length) {
    OB.step = "next";
    return render();
  }
  var rows = list.map(function (s) {
    var r = {
      business_id: biz.id,
      name: s.name,
      unit: s.unit,
      category: s.category,
      min_qty: 0,
      sell_price: 0,
    };
    if (withArea) r.area = s.area;
    return r;
  });
  var res = await sb.from("products").insert(rows);
  if (res.error && withArea && /area/i.test(res.error.message)) {
    // The stock counts SQL has not been run yet: add the products without storage areas.
    rows.forEach(function (r) {
      delete r.area;
    });
    res = await sb.from("products").insert(rows);
  }
  if (res.error) return toast("Could not add products: " + res.error.message);
  OB.added = rows.length;
  OB.step = "next";
  await refresh();
}
$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-o]");
  if (!t) return;
  var o = t.dataset.o,
    id = t.dataset.id;
  if (o === "type") {
    OB.type = id;
    OB.picked = {};
    STARTERS[id].forEach(function (l) {
      OB.picked[starter(l).name] = true;
    });
    OB.step = "products";
  } else if (o === "back") OB.step = "type";
  else if (o === "skip") {
    OB = null;
    view = "today";
  } else if (o === "add") {
    if (busy) return;
    busy = true;
    t.disabled = true;
    t.textContent = "Adding…";
    try {
      await obAddProducts();
    } finally {
      busy = false;
    }
  } else if (o === "go") {
    OB = null;
    if (id === "count") COUNT = { step: "count", area: "*", vals: {}, show: false };
    view = id;
  }
  render();
  scrollTo(0, 0);
});
$("view").addEventListener("change", function (e) {
  if (!e.target.classList.contains("obpick") || !OB) return;
  if (e.target.checked) OB.picked[e.target.dataset.name] = true;
  else delete OB.picked[e.target.dataset.name];
  var n = Object.keys(OB.picked).length;
  $("obadd").textContent = n
    ? "Add " + n + " product" + (n === 1 ? "" : "s")
    : "Continue without products";
});

;
// ==== js/demo.js ====
/* Stockwatch: "Try the sample café". Loaded only when someone clicks the link on the sign-in page.
   Everything lives in this browser tab: no account, and nothing is ever written to the database. */
var DEMO = false;

function demoData() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const now = Date.now(),
    DAY = 864e5;
  const iso = (t) => new Date(t).toISOString();
  const dstr = (n) => {
    const d = new Date(now + n * DAY);
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  };
  let id = 0;
  const nid = (p) => p + ++id;

  biz = { id: "b1", name: "Maple Street Café" };
  SU = [
    {
      id: "s1",
      name: "FreshCo Produce",
      lead_days: 1,
      email: "orders@freshco.test",
      phone: "555-0101",
    },
    {
      id: "s2",
      name: "Valley Dairy",
      lead_days: 2,
      email: "sales@valleydairy.test",
      phone: "555-0102",
    },
    { id: "s3", name: "Northside Bakery", lead_days: 1, email: "", phone: "555-0103" },
    { id: "s4", name: "Metro Foodservice", lead_days: 4, email: "rep@metrofs.test", phone: "" },
  ];
  const defs = [
    // name, unit, category, supplier, cost, sell, min, use/day, shelf days
    ["Whole milk", "gal", "Dairy", "s2", 4.25, 0, 6, 3, 10],
    ["Oat milk", "carton", "Dairy", "s4", 3.1, 0, 6, 2.5, 30],
    ["Heavy cream", "qt", "Dairy", "s2", 5.4, 0, 3, 1, 14],
    ["Cheddar cheese", "lb", "Dairy", "s2", 6.99, 0, 3, 0.8, 30],
    ["Butter", "lb", "Dairy", "s2", 4.8, 0, 4, 1.2, 45],
    ["Eggs", "dozen", "Dairy", "s2", 3.5, 0, 6, 2, 21],
    ["Greek yogurt", "qt", "Dairy", "s2", 4.2, 0, 2, 0.6, 14],
    ["Romaine", "case", "Produce", "s1", 18, 0, 1, 0.4, 7],
    ["Avocados", "each", "Produce", "s1", 1.25, 0, 20, 12, 5],
    ["Roma tomatoes", "lb", "Produce", "s1", 1.49, 0, 10, 4, 7],
    ["Yellow onions", "lb", "Produce", "s1", 0.79, 0, 10, 2, 30],
    ["Lemons", "each", "Produce", "s1", 0.45, 0, 20, 6, 20],
    ["Spinach", "lb", "Produce", "s1", 3.2, 0, 3, 1.5, 6],
    ["Blueberries", "pint", "Produce", "s1", 3.75, 0, 6, 3, 6],
    ["Bananas", "lb", "Produce", "s1", 0.59, 0, 8, 4, 6],
    ["Sourdough loaf", "loaf", "Bakery", "s3", 4.5, 0, 6, 4, 3],
    ["Croissant", "each", "Bakery", "s3", 1.1, 3.75, 24, 22, 2],
    ["Blueberry muffin", "each", "Bakery", "s3", 0.95, 3.5, 18, 14, 3],
    ["Bagel", "each", "Bakery", "s3", 0.6, 2.75, 24, 16, 3],
    ["Chicken breast", "lb", "Meat", "s4", 3.99, 0, 10, 5, 4],
    ["Bacon", "lb", "Meat", "s4", 5.25, 0, 5, 2, 14],
    ["Smoked salmon", "lb", "Meat", "s4", 14.5, 0, 2, 0.6, 10],
    ["Espresso beans", "lb", "Beverages", "s4", 11, 0, 10, 4, 60],
    ["Decaf beans", "lb", "Beverages", "s4", 12, 0, 2, 0.5, 60],
    ["Cold brew concentrate", "gal", "Beverages", "s4", 9, 0, 2, 0.8, 14],
    ["Orange juice", "gal", "Beverages", "s2", 7.5, 0, 2, 1, 10],
    ["Bottled water", "bottle", "Beverages", "s4", 0.35, 2, 48, 18, 365],
    ["Sparkling water", "bottle", "Beverages", "s4", 0.6, 2.5, 24, 8, 365],
    ["Chai concentrate", "carton", "Beverages", "s4", 4.6, 0, 3, 1, 30],
    ["Vanilla syrup", "bottle", "Dry goods", "s4", 6.5, 0, 2, 0.3, 180],
    ["Caramel syrup", "bottle", "Dry goods", "s4", 6.5, 0, 2, 0.25, 180],
    ["Sugar", "lb", "Dry goods", "s4", 0.7, 0, 10, 1, 365],
    ["Flour", "lb", "Dry goods", "s4", 0.5, 0, 25, 3, 180],
    ["Granola", "lb", "Dry goods", "s4", 4.1, 0, 3, 0.8, 90],
    ["Olive oil", "L", "Dry goods", "s4", 9.8, 0, 2, 0.3, 365],
    ["To-go cups 12oz", "sleeve", "Other", "s4", 6.2, 0, 4, 1.5, 0],
    ["To-go lids", "sleeve", "Other", "s4", 3.9, 0, 4, 1.5, 0],
    ["Napkins", "case", "Other", "s4", 22, 0, 1, 0.1, 0],
    ["Matcha powder", "oz", "Beverages", "s4", 2.4, 0, 8, 1.5, 120],
    ["Almond butter", "lb", "Dry goods", "s4", 7.9, 0, 2, 0.4, 90],
  ];
  P = [];
  B = [];
  M = [];
  defs.forEach((d, i) => {
    const p = {
      id: "p" + i,
      name: d[0],
      unit: d[1],
      category: d[2],
      supplier_id: d[3],
      min_qty: d[6],
      sell_price: d[5],
    };
    P.push(p);
    const sup = SU.find((s) => s.id === d[3]).name;
    // 6 weeks of history: deliveries every few days, daily usage, occasional waste
    let onHand = d[7] * 5;
    for (let day = 42; day >= 0; day--) {
      const t = now - day * DAY;
      if (day % Math.max(2, Math.round(7 / (1 + d[7] / 4))) === 0) {
        const q = Math.max(1, Math.round(d[7] * (3 + rnd() * 3)));
        const cost = +(d[4] * (day < 10 && i % 9 === 0 ? 1.18 : 1) * (0.97 + rnd() * 0.06)).toFixed(
          2,
        );
        M.push({
          id: nid("m"),
          product_id: p.id,
          product_name: p.name,
          type: "received",
          qty: q,
          value: +(q * cost).toFixed(2),
          reason: sup,
          created_at: iso(t - 6 * 36e5),
        });
        onHand += q;
        if (day <= 12)
          B.push({
            id: nid("bt"),
            product_id: p.id,
            qty: q,
            cost,
            exp: d[8] ? dstr(-day + d[8]) : null,
            supplier: sup,
            received_at: iso(t),
          });
      }
      const use = Math.max(0, Math.round(d[7] * (0.6 + rnd() * 0.8) * 10) / 10);
      if (use > 0) {
        const hour = 7 + Math.floor(rnd() * 8);
        const sold = d[5] > 0;
        M.push({
          id: nid("m"),
          product_id: p.id,
          product_name: p.name,
          type: sold ? "sold" : "used",
          qty: use,
          value: +(use * d[4]).toFixed(2),
          revenue: sold ? +(use * d[5]).toFixed(2) : 0,
          reason: sold ? null : "Prep / other",
          created_at: iso(t - (24 - hour) * 36e5 + Math.floor(rnd() * 36e5)),
        });
        onHand -= use;
      }
      if (d[8] && d[8] <= 7 && rnd() < 0.18) {
        const w = Math.max(1, Math.round(d[7] * rnd() * 1.5));
        M.push({
          id: nid("m"),
          product_id: p.id,
          product_name: p.name,
          type: "wasted",
          qty: w,
          value: +(w * d[4]).toFixed(2),
          reason: pick(["Expired", "Spoiled", "Prep error"]),
          created_at: iso(t - 3 * 36e5),
        });
      }
    }
  });
  // Trim batches so some products are low, some expiring, one out of stock
  B = B.filter((b) => !["p7", "p21"].includes(b.product_id) || rnd() < 0.3);
  B.forEach((b) => {
    b.qty = Math.max(1, Math.round(b.qty * (0.2 + rnd() * 0.6)));
  });
  B.push({
    id: nid("bt"),
    product_id: "p13",
    qty: 4,
    cost: 3.75,
    exp: dstr(-1),
    supplier: "FreshCo Produce",
  });
  B.push({
    id: nid("bt"),
    product_id: "p8",
    qty: 9,
    cost: 1.25,
    exp: dstr(0),
    supplier: "FreshCo Produce",
  });
  B = B.filter((b) => b.product_id !== "p24");
  M.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  MENU = [
    { id: "d1", name: "Latte", price: 4.75, sell_price: 4.75 },
    { id: "d2", name: "Avocado toast", price: 9.5, sell_price: 9.5 },
    { id: "d3", name: "Breakfast sandwich", price: 8.25, sell_price: 8.25 },
    { id: "d4", name: "Lox bagel", price: 11, sell_price: 11 },
  ];
  MING = [
    { id: "g1", menu_item_id: "d1", product_id: "p0", qty: 0.08 },
    { id: "g2", menu_item_id: "d1", product_id: "p22", qty: 0.04 },
    { id: "g3", menu_item_id: "d2", product_id: "p15", qty: 0.2 },
    { id: "g4", menu_item_id: "d2", product_id: "p8", qty: 1 },
    { id: "g5", menu_item_id: "d3", product_id: "p18", qty: 1 },
    { id: "g6", menu_item_id: "d3", product_id: "p5", qty: 0.17 },
    { id: "g7", menu_item_id: "d3", product_id: "p20", qty: 0.1 },
    { id: "g8", menu_item_id: "d4", product_id: "p18", qty: 1 },
    { id: "g9", menu_item_id: "d4", product_id: "p21", qty: 0.15 },
  ];
  for (let day = 20; day >= 0; day--)
    MENU.forEach((d, k) => {
      const n = [55, 14, 18, 8][k] + Math.floor(rnd() * 8);
      const cost =
        MING.filter((g) => g.menu_item_id === d.id).reduce(
          (a, g) => a + g.qty * defs[+g.product_id.slice(1)][4],
          0,
        ) * n;
      M.push({
        id: nid("m"),
        product_id: null,
        product_name: d.name,
        type: "sold",
        qty: n,
        value: +cost.toFixed(2),
        revenue: n * d.price,
        menu_item_id: d.id,
        created_at: iso(now - day * DAY - (10 - k) * 36e5),
      });
    });
  M.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  DEC = [];
}

function startDemo() {
  DEMO = true;
  var blocked = {
    message:
      "This is the sample café, so changes aren't saved. Create a free account to track your own stock.",
  };
  // Every database call answers "not saved" instead of reaching Supabase.
  var q = new Proxy(function () {}, {
    get: function (t, k) {
      if (k === "then")
        return function (res) {
          return Promise.resolve({ error: blocked, data: null, count: 0 }).then(res);
        };
      return function () {
        return q;
      };
    },
  });
  sb = {
    from: function () {
      return q;
    },
    rpc: function () {
      return q;
    },
    functions: {
      invoke: async function () {
        return { error: blocked, data: null };
      },
    },
    auth: sb.auth,
  };
  load = refresh = async function () {
    render();
  };
  demoData();
  var areaOf = {
    Dairy: "Walk-in cooler",
    Produce: "Walk-in cooler",
    Meat: "Walk-in cooler",
    Bakery: "Front counter",
  };
  P.forEach(function (p) {
    p.area = areaOf[p.category] || "Dry storage";
  });
  user = { id: "demo", email: "sample café (demo)" };
  ALERTS = false;
}
function demoBanner() {
  return DEMO
    ? '<div class="card" style="margin-bottom:14px;border-left:4px solid var(--gold)"><b>You are exploring a sample café.</b> <span class="mut">Nothing you do here is saved.</span><div class="row" style="margin-top:8px"><button class="pri" data-demo="exit">Create my free account</button></div></div>'
    : "";
}
document.addEventListener("click", function (e) {
  if (e.target.closest("[data-demo=exit]")) location.reload();
});

;
// ==== js/help.js ====
/* Stockwatch: getting started, help, and feedback.
   - gettingStarted(): the checklist on Today, in the order a new business needs it, ticked off automatically.
   - V_help(): short "how do I…" answers for every feature.
   - Send feedback: saved to the feedback table (feedback.sql) so you can read it in Supabase. */

// Small per-location memory on this device, for steps the data can't show (a count with no changes, alerts on).
function bizFlag(name, set) {
  var k = "sw_" + name + "_" + (biz && biz.id);
  try {
    if (set) localStorage.setItem(k, "1");
    return localStorage.getItem(k) === "1";
  } catch (e) {
    return false;
  }
}

function gettingStarted() {
  if (ROLE !== "owner" || !biz || (typeof DEMO !== "undefined" && DEMO) || bizFlag("gs_hidden"))
    return { html: "", showing: false };
  var steps = [
    [
      P.length > 0,
      "Add your products",
      "Pick starter products, scan an invoice, or paste a list.",
      "receive",
    ],
    [
      bizFlag("counted") ||
        M.some(function (m) {
          return m.type === "adjusted" && /^Count/.test(m.reason || "");
        }),
      "Count what's on your shelves",
      "Walk each area once so Stockwatch starts from real numbers.",
      "count",
    ],
    [
      SU.length > 0,
      "Add your suppliers",
      "With delivery days, so reorders arrive in time.",
      "suppliers",
    ],
    [
      P.some(function (p) {
        return +p.sell_price > 0;
      }) || MENU.length > 0,
      "Set prices or build your menu",
      "Unlocks margins, food cost and profit per item.",
      "stock",
    ],
    [
      M.some(function (m) {
        return m.type === "sold";
      }),
      "Connect Square or log your sales",
      "Sales keep stock, food cost and reorders up to date.",
      "more",
    ],
    [
      bizFlag("push") || (PUSHST && PUSHST.biz === biz.id && PUSHST.status === "on"),
      "Get alerts on your phone",
      "One alert each morning when something expires or needs ordering.",
      "more",
    ],
  ];
  if (TEAM !== false)
    steps.push([
      TEAM.length > 0,
      "Invite your team",
      "Staff can receive, count and log waste without seeing your numbers.",
      "more",
    ]);
  if (POS !== false && can("suppliers"))
    steps.push([
      (POS || []).length > 0,
      "Send your first purchase order",
      "From the reorder list, then check the delivery against it.",
      "suppliers",
    ]);
  var done = steps.filter(function (s) {
      return s[0];
    }).length,
    todo = steps.filter(function (s) {
      return !s[0];
    });
  if (!todo.length) return { html: "", showing: false };
  var all = todayAll.gs,
    shown = all ? steps : todo.slice(0, 3);
  // Once stock is in, today's work comes first: the checklist shrinks to one line with the next step.
  if (P.length && !all)
    return {
      showing: true,
      html:
        '<div class="card row sp" style="margin-bottom:14px;border-left:4px solid var(--sage);padding:10px 14px"><span><b>Getting started ' +
        done +
        "/" +
        steps.length +
        '</b> <span class="mut">· Next:</span> <a href="#" data-a="go" data-id="' +
        todo[0][3] +
        '">' +
        todo[0][1] +
        '</a></span><span class="row"><button data-h="all" style="padding:4px 10px;font-size:13px">All steps</button><button data-h="hide" style="padding:4px 10px;font-size:13px">Hide</button></span></div>',
    };
  return {
    showing: true,
    html:
      '<div class="card" style="margin-bottom:14px;border-left:4px solid var(--sage)"><div class="row sp"><b>Getting started: ' +
      done +
      " of " +
      steps.length +
      ' done</b><button data-h="hide" style="padding:4px 10px;font-size:13px">Hide</button></div>' +
      '<div class="bar" style="width:' +
      Math.max(4, (done / steps.length) * 100) +
      '%;margin:8px 0 10px"></div>' +
      shown
        .map(function (s) {
          return s[0]
            ? '<div class="row" style="margin:6px 0"><span class="tag">✓</span><span class="mut">' +
                s[1] +
                "</span></div>"
            : '<button class="item prow" data-a="go" data-id="' +
                s[3] +
                '" style="margin-bottom:6px"><span class="prow-name"><b>' +
                s[1] +
                '</b><br><span class="mut">' +
                s[2] +
                "</span></span><span>→</span></button>";
        })
        .join("") +
      '<button data-h="all" style="margin-top:4px">' +
      (all ? "Show only what's next" : "See all steps") +
      '</button> <button data-a="go" data-id="help" style="margin-top:4px">Help</button></div>',
  };
}

/* ---------- Help ---------- */
var HELP = [
  [
    "Getting started",
    [
      [
        "What should I do first?",
        "Add your products (Receive, or the starter list when you sign up), then count what's on your shelves (Stock, Count stock). From then on, receive every delivery and record sales, and Today tells you what to use, sell, throw away and order.",
      ],
      [
        "Can I try it without my real data?",
        "Yes. Sign out and tap Try a sample café on the sign-in page. Nothing you do there is saved.",
      ],
      [
        "How do I put Stockwatch on my phone?",
        "Open the site on your phone. iPhone: Safari, Share, Add to Home Screen. Android: the browser menu, Install app. It then opens full screen like an app.",
      ],
    ],
  ],
  [
    "Receiving deliveries",
    [
      [
        "What's the fastest way to add a delivery?",
        "Receive, Scan invoice photo. Take a picture of the invoice (up to 3 pages), check the rows, and import. You can also paste a list, or add items one by one.",
      ],
      [
        "What does Estimated next to an expiry date mean?",
        "The invoice didn't print a date, so Stockwatch suggests one from how long that product usually lasts. Change or clear it before importing. It's a reminder only: always go by the label and your local food-safety rules.",
      ],
      [
        "Can I rely on Stockwatch for food safety?",
        "No. Expiry dates and alerts are reminders to help you use stock first and waste less. They don't replace the manufacturer's label, your health department's rules or your own checks. Never serve food based only on a date in Stockwatch.",
      ],
      [
        "My supplier sells by the case but I use by the bottle.",
        "Open the product, tap Edit, and set Comes in (case) and how many bottles are in one. Receiving 2 cases then adds 48 bottles at the right cost per bottle.",
      ],
    ],
  ],
  [
    "Counting stock",
    [
      [
        "How do I count?",
        "Stock, Count stock, pick an area, enter what's actually there (blank means skip), Review, then Apply. You'll see what was short or over, in dollars, before anything changes.",
      ],
      [
        "How do I fix one product quickly?",
        "Tap the product on the Stock page, then Correct count.",
      ],
      [
        "What are storage areas?",
        "Walk-in cooler, Dry storage and so on. Set them under Count stock, Set up storage areas, so each count is one walk through one area.",
      ],
    ],
  ],
  [
    "Sales",
    [
      [
        "How do sales get in?",
        "Best: connect Square (More, Square) and sales come in every hour. Otherwise log them on the Sales page, paste a POS summary, or import a CSV.",
      ],
      [
        "Square sold something Stockwatch doesn't know.",
        "It waits on the Square card under More. Pick what it is once (suggestions are filled in), and future sales match automatically.",
      ],
      [
        "What's the difference between a product and a menu item?",
        "A product is something you stock (milk). A menu item is something you sell that uses products (a latte uses milk and beans). Selling a menu item takes its ingredients out of stock.",
      ],
    ],
  ],
  [
    "Ordering",
    [
      [
        "How does Stockwatch know what to order?",
        "From how fast you use each product, the supplier's delivery days, and your minimum stock. Suppliers, What to order shows it per supplier.",
      ],
      [
        "What are purchase orders for?",
        "Create one from What to order, send it, then Receive delivery against it. Short, damaged and late deliveries are flagged, and a credit request is written for you.",
      ],
    ],
  ],
  [
    "Numbers",
    [
      [
        "Where do I see food cost and profit?",
        "Decisions. Summary shows the month at a glance; Month end gives opening stock + purchases − closing stock = food used, with a CSV for your accountant.",
      ],
      [
        "Why might a past month's numbers change?",
        "Past stock values are rebuilt from your history. A count at month end makes them exact.",
      ],
    ],
  ],
  [
    "Team, locations and alerts",
    [
      [
        "How do I add staff?",
        "More, Team, invite their email as Staff or Manager. They sign up with that email and land in your location. Staff never see costs, prices or sales dollars.",
      ],
      [
        "I have more than one location.",
        "More, Locations, Add location. You can copy products, suppliers and menu. Switch at the top of any screen, or compare them all.",
      ],
      [
        "How do alerts work?",
        "Owners get a morning email (and a monthly summary on the 1st). Anyone can turn on phone alerts under More, Phone alerts.",
      ],
    ],
  ],
  [
    "Your data",
    [
      [
        "Who can see my data?",
        "Only you and the people you invite, and staff can't see money. See the privacy page for details.",
      ],
      [
        "Can I get my data out?",
        "Yes: More, Export stock to CSV; Decisions, Export CSV; and the month-end CSV.",
      ],
    ],
  ],
];
function V_help() {
  return (
    '<h2>Help</h2><p class="mut" style="margin:-6px 0 14px">Short answers for every part of Stockwatch. Can\'t find it? Send feedback at the bottom and you\'ll hear back.</p>' +
    HELP.map(function (sec) {
      return (
        "<h3>" +
        esc(sec[0]) +
        "</h3>" +
        sec[1]
          .map(function (qa) {
            return (
              '<details class="item"><summary><b>' +
              esc(qa[0]) +
              '</b><span class="mut">+</span></summary><p style="margin:8px 0 0">' +
              esc(qa[1]) +
              "</p></details>"
            );
          })
          .join("")
      );
    }).join("") +
    feedbackCard() +
    '<p class="mut" style="margin-top:14px"><a href="privacy.html" target="_blank" rel="noopener">Privacy: what Stockwatch stores and who can see it</a> · <a href="terms.html" target="_blank" rel="noopener">Terms of Service</a></p>'
  );
}

/* ---------- Feedback ---------- */
function feedbackCard() {
  return (
    '<div class="card" style="margin-top:16px"><b>Send feedback</b><p class="mut" style="margin:2px 0 8px">Something confusing, broken, or missing? Tell us in a sentence. It goes straight to the people who build Stockwatch.</p>' +
    '<textarea id="fbtext" rows="4" placeholder="What happened, or what you wish it did"></textarea>' +
    '<div class="row" style="margin-top:8px"><button class="pri" data-h="send">Send feedback</button></div><div id="fbmsg" class="mut" style="margin-top:6px"></div></div>'
  );
}
async function sendFeedback() {
  var t = (($("fbtext") || {}).value || "").trim(),
    o = $("fbmsg");
  if (t.length < 3) return toast("Write a few words first.");
  var row = {
      business_id: biz ? biz.id : null,
      message: t.slice(0, 4000),
      page: view,
      version: appVersion(),
      role: ROLE,
      device: navigator.userAgent.slice(0, 200),
    },
    r = await sb.from("feedback").insert(row);
  if (r.error) {
    // Keep what they wrote so nothing is lost; usually feedback.sql hasn't been run yet.
    if (o)
      o.textContent = /feedback/.test(r.error.message || "")
        ? "Feedback isn't switched on yet (feedback.sql hasn't been run). Your message is still in the box."
        : "Couldn't send: " + r.error.message;
    return;
  }
  $("fbtext").value = "";
  if (o) o.textContent = "Thanks! We read every message.";
  toast("Feedback sent. Thank you!");
}

$("view").addEventListener("click", async function (e) {
  var t = e.target.closest("[data-h]");
  if (!t) return;
  var a = t.dataset.h;
  if (a === "hide") {
    bizFlag("gs_hidden", true);
    render();
    toast("Checklist hidden. It's still in Help.");
  } else if (a === "all") {
    todayAll.gs = !todayAll.gs;
    render();
  } else if (a === "send") {
    if (busy) return;
    busy = true;
    try {
      await sendFeedback();
    } finally {
      busy = false;
    }
  }
});

;
// ==== js/events.js ====
/* Stockwatch: button, form and navigation handlers */
/* ---------- events ---------- */
$("nav").onclick = function (e) {
  var b = e.target.closest("[data-v]");
  if (b) {
    view = b.dataset.v;
    render();
    scrollTo(0, 0);
  }
};
$("view").addEventListener("input", function (e) {
  if (e.target.id === "q") {
    q = e.target.value;
    plist();
  }
});
$("view").addEventListener("change", function (e) {
  if (e.target.name === "pid" && e.target.form && e.target.form.id === "sf") {
    var pf = ptd(e.target.value);
    e.target.form.price.value = pf && +pf.sell_price ? pf.sell_price : "";
    return;
  }
  if (e.target.id === "scanf") {
    var files = [].slice.call(e.target.files); // copy before clearing the input
    e.target.value = ""; // let the same photo be picked again later
    if (!busy) {
      busy = true;
      aiScan(files).finally(function () {
        busy = false;
      });
    }
    return;
  }
  if (e.target.id === "al-on") {
    saveAlerts({ email_enabled: e.target.checked });
    return;
  }
  if (e.target.id === "al-month") {
    saveAlerts({ monthly_enabled: e.target.checked });
    return;
  }
  if (e.target.id === "al-urgent") {
    saveAlerts({ only_urgent: e.target.checked });
    return;
  }
  if (e.target.id === "al-hour") {
    saveAlerts({ send_hour: +e.target.value });
    return;
  }
  if (e.target.id === "phs") {
    phsel = e.target.value;
    render();
    return;
  }
  if (e.target.id === "per") {
    per = e.target.value;
    render();
    return;
  }
  if (e.target.id === "stockSupplier") {
    stockSupplier = e.target.value;
    plist();
    return;
  }
  if (e.target.id === "cat") {
    cat = e.target.value;
    plist();
  }
  if (e.target.id === "low") {
    low = e.target.checked;
    plist();
  }
});
$("view").addEventListener("submit", async function (e) {
  e.preventDefault();
  if (busy) return;
  busy = true;
  var o = {};
  new FormData(e.target).forEach(function (v, k) {
    o[k] = v;
  });
  try {
    if (e.target.id === "laborform") {
      await saveLabor($("laboramt").value);
    } else if (e.target.id === "fctform") {
      await saveTarget($("fct").value);
    } else if (e.target.id === "rf") {
      // A product already stocked keeps its own price, category and minimum (change those with Edit).
      var kn = knownProduct(o.name);
      await recv({
        name: o.name.trim(),
        qty: +o.qty,
        unit: o.unit.trim(),
        exp: o.exp,
        cost: +o.cost || 0, // blank: the database uses the usual cost
        sell: kn ? 0 : +o.sell || 0,
        category: kn ? "" : o.category,
        min: kn ? 0 : +o.min || 0,
        supplier: (o.supplier || "").trim(),
      });
      toast("Delivery added");
      await refresh();
    }
    if (e.target.id === "sf" && o.pid.indexOf("m:") === 0) {
      var md0 = ptd(o.pid),
        x0 = {};
      // A past date is recorded at noon that day; today's sales use the current time.
      if (o.date && o.date !== ld()) x0.created_at = new Date(o.date + "T12:00:00").toISOString();
      await sellDish(md0, +o.qty, o.price === "" ? +md0.sell_price || 0 : +o.price, x0, !!o.deduct);
    } else if (e.target.id === "sf") {
      var ps = prod(o.pid),
        qs = +o.qty,
        pp = o.price === "" ? +ps.sell_price || 0 : +o.price,
        x = {};
      if (o.date && o.date !== ld()) x.created_at = new Date(o.date + "T12:00:00").toISOString();
      if (o.type === "sold") x.price = pp;
      await logSale(ps, qs, o.type, x, !!o.deduct);
      toast(
        (o.type === "sold" ? "Sold " : "Used ") +
          qs +
          " " +
          ps.unit +
          " of " +
          ps.name +
          (o.type === "sold" ? " · " + money(qs * pp) : ""),
      );
    }
    if (e.target.id === "wf") {
      var p = prod(o.pid);
      if (p) {
        await take(p, +o.qty, "wasted", o.reason);
        toast("Waste logged");
      }
    }
  } catch (x) {
    toast(x.message || "Something went wrong");
  } finally {
    busy = false;
  }
});
$("view").onclick = async function (e) {
  var t = e.target.closest("[data-a]");
  if (!t) return;
  if (busy) return;
  busy = true;
  var a = t.dataset.a,
    id = t.dataset.id;
  try {
    if (a === "asread") {
      await aiSalesRead();
    } else if (a === "asimp") {
      await aiSalesImport();
    } else if (a === "sellq") {
      var bq = B.find(function (x) {
          return x.id === id;
        }),
        pq = prod(bq.product_id);
      ask(
        "Sold: " + pq.name,
        [
          { k: "qty", l: "How many " + pq.unit + " sold?", t: "number", v: 1 },
          { k: "price", l: "Price each ($)", t: "number", v: pq.sell_price || 0 },
        ],
        async function (o) {
          var n = +o.qty;
          if (!(n > 0)) return toast("Enter a quantity.");
          await take(pq, n, "sold", null, { price: +o.price || 0 });
          toast(
            "Sold " + n + " " + pq.unit + " of " + pq.name + " · " + money(n * (+o.price || 0)),
          );
        },
        "Record sale",
      );
    } else if (a === "go") {
      view = id;
      render();
      scrollTo(0, 0);
    } else if (a === "sadd") {
      supForm();
    } else if (a === "sed") {
      supForm(
        SU.find(function (x) {
          return x.id === id;
        }),
      );
    } else if (a === "sdel") {
      if (confirm("Delete this supplier? Products keep their history but lose the link.")) {
        var sr = await sb.from("suppliers").delete().eq("id", id);
        if (sr.error) return toast(sr.error.message);
        await refresh();
      }
    } else if (a === "scopy") {
      var gl = recs().filter(function (r) {
        return id === "none" ? !r.s : r.s && r.s.id === id;
      });
      try {
        await navigator.clipboard.writeText(
          ordTxt(
            gl,
            SU.find(function (x) {
              return x.id === id;
            }),
          ),
        );
        toast("Order list copied");
      } catch (x) {
        toast("Could not copy. Use the email link instead.");
      }
    } else if (a === "ai") {
      await aiRead();
    } else if (a === "simp") {
      var tx = $("st").value.trim(),
        fl = $("sf2").files[0],
        dd = $("sded").checked;
      if (fl) {
        var rd = new FileReader();
        rd.onload = function (ev) {
          salesImport(ev.target.result, dd);
        };
        rd.readAsText(fl);
      } else if (tx) await salesImport(tx, dd);
      else toast("Paste sales or choose a file first.");
    } else if (a === "expm") {
      var R2 = range(),
        L = ["date,type,product,qty,cost,revenue,reason"];
      M.filter(function (m) {
        var t = new Date(m.created_at).getTime();
        return t >= R2.a && t < R2.b;
      }).forEach(function (m) {
        L.push(
          [
            m.created_at.slice(0, 10),
            m.type,
            '"' + String(m.product_name || "").replace(/"/g, '""') + '"',
            m.qty,
            m.value,
            m.revenue || 0,
            '"' + String(m.reason || "").replace(/"/g, '""') + '"',
          ].join(","),
        );
      });
      var lk = document.createElement("a");
      lk.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/csv" }));
      lk.download = "stockwatch-report-" + per + ".csv";
      lk.click();
    } else if (a === "airm") {
      t.closest(".airow").remove();
    } else if (a === "aiimp") {
      await aiImport();
    } else if (a === "u1") {
      var bu = B.find(function (x) {
          return x.id === id;
        }),
        pu = prod(bu.product_id),
        n1 = Math.min(1, +bu.qty),
        sn = Object.assign({}, bu);
      var r1 =
        +bu.qty <= 1
          ? await sb.from("batches").delete().eq("id", id)
          : await sb
              .from("batches")
              .update({ qty: num(+bu.qty - 1) })
              .eq("id", id);
      if (r1.error) return toast(r1.error.message);
      var m1 = histErr(
        await mv(pu, "sold", n1, n1 * bu.cost, null, { revenue: n1 * (+pu.sell_price || 0) }),
      );
      await refresh();
      toast(
        "Sold 1 " +
          pu.unit +
          " of " +
          pu.name +
          " · " +
          num(Math.max(0, bu.qty - 1)) +
          " left" +
          (+pu.sell_price ? "" : " · no sell price set, revenue $0"),
        async function () {
          var u = await sb.from("batches").upsert(sn);
          if (u.error) throw u.error;
          if (m1.data) await sb.from("movements").delete().eq("id", m1.data.id);
        },
      );
    } else if (a === "throw") {
      var bt = B.find(function (x) {
          return x.id === id;
        }),
        pt = prod(bt.product_id),
        sn2 = Object.assign({}, bt);
      var r2 = await sb.from("batches").delete().eq("id", id);
      if (r2.error) return toast(r2.error.message);
      var m2 = histErr(
        await mv(
          pt,
          "wasted",
          bt.qty,
          bt.qty * bt.cost,
          dl(bt.exp) < 0 ? "Expired" : "Thrown away",
        ),
      );
      await refresh();
      toast(
        "Threw away " +
          num(bt.qty) +
          " " +
          pt.unit +
          " of " +
          pt.name +
          " · " +
          money(bt.qty * bt.cost) +
          " logged as waste",
        async function () {
          var u = await sb.from("batches").upsert(sn2);
          if (u.error) throw u.error;
          if (m2.data) await sb.from("movements").delete().eq("id", m2.data.id);
        },
      );
    } else if (a === "use") {
      var p = prod(id);
      ask(
        "Use " + p.name,
        [{ k: "qty", l: "How many " + p.unit + "?", t: "number", v: 1 }],
        async function (o) {
          if (+o.qty > 0) await take(p, +o.qty, "used");
        },
      );
    } else if (a === "disc") {
      var b = B.find(function (x) {
          return x.id === id;
        }),
        pp = prod(b.product_id);
      ask(
        "Discard " + pp.name,
        [{ k: "reason", l: "Reason", options: REASONS, v: dl(b.exp) < 0 ? "Expired" : "Spoiled" }],
        async function (o) {
          var r = await sb.from("batches").delete().eq("id", id);
          if (r.error) return toast(r.error.message);
          await mv(pp, "wasted", b.qty, b.qty * b.cost, o.reason);
          await refresh();
          toast("Discarded and logged as waste");
        },
      );
    } else if (a === "eb") {
      var b2 = B.find(function (x) {
          return x.id === id;
        }),
        p2 = prod(b2.product_id);
      ask(
        "Edit batch of " + p2.name,
        [
          { k: "qty", l: "Quantity (" + p2.unit + ")", t: "number", v: b2.qty },
          { k: "exp", l: "Expires", t: "date", v: b2.exp },
          {
            k: "supplier",
            l: "Supplier for this delivery",
            options: ["(none)"].concat(
              SU.map(function (x) {
                return x.name;
              }),
              b2.supplier &&
                SU.every(function (x) {
                  return x.name !== b2.supplier;
                })
                ? [b2.supplier]
                : [],
            ),
            v: b2.supplier || "(none)",
          },
        ].concat(
          can("costs") ? [{ k: "cost", l: "Cost per unit ($)", t: "number", v: b2.cost }] : [],
        ),
        async function (o) {
          var upd = {
            qty: +o.qty,
            exp: o.exp || null,
            supplier: o.supplier === "(none)" ? null : o.supplier,
          };
          if ("cost" in o) upd.cost = +o.cost || 0; // staff never see or change costs
          var r = await sb.from("batches").update(upd).eq("id", id);
          if (r.error) return toast(r.error.message);
          if (+o.qty !== +b2.qty)
            await mv(
              p2,
              "adjusted",
              Math.abs(+o.qty - b2.qty),
              0,
              +o.qty > b2.qty ? "Count up" : "Count down",
            );
          await refresh();
          toast("Batch saved");
        },
      );
    } else if (a === "ep") {
      editP(prod(id));
    } else if (a === "pused") {
      var pu2 = prod(id);
      ask(
        "Used: " + pu2.name,
        [
          {
            k: "qty",
            l: "How many " + pu2.unit + " used? (" + num(tot(pu2)) + " in stock)",
            t: "number",
            v: 1,
          },
          {
            k: "why",
            l: "Used for",
            options: ["Prep / other", "Staff meal", "Sample"].concat(
              MENU.map(function (d) {
                return d.name;
              }),
            ),
          },
        ],
        async function (o) {
          var n = +o.qty;
          if (!(n > 0)) return toast("Enter a quantity.");
          await take(
            pu2,
            n,
            "used",
            MENU.some(function (d) {
              return d.name === o.why;
            })
              ? "Menu: " + o.why
              : o.why,
          );
          toast("Logged " + n + " " + pu2.unit + " of " + pu2.name + " used for " + o.why);
        },
        "Log usage",
      );
    } else if (a === "amread") {
      await aiRecipes();
    } else if (a === "amrm") {
      aiMenu[+id] = null;
      t.closest(".item").remove();
    } else if (a === "amadd") {
      await aiMenuAdd();
    } else if (a === "insai") {
      await aiInsights();
    } else if (a === "dstat") {
      var fx = FIND.find(function (k) {
        return k.key === id;
      });
      if (!fx) return toast("That finding changed. Refresh and try again.");
      var sx = t.dataset.s,
        row = {
          business_id: biz.id,
          key: fx.key,
          kind: fx.kind,
          product_id: fx.pid || null,
          title: fx.title,
          status: sx,
        };
      if (sx === "done" || sx === "testing") {
        row.acted_at = new Date().toISOString();
        row.baseline = baseline(fx.pid);
      }
      var dr = await sb.from("decisions").upsert(row, { onConflict: "business_id,key" });
      if (dr.error) return toast(dr.error.message + " (Run the decisions SQL in Supabase first.)");
      await refresh();
      toast(
        sx === "dismissed"
          ? "Dismissed"
          : sx === "testing"
            ? "Tracking this change"
            : "Marked done",
      );
    } else if (a === "install") {
      await doInstall();
    } else if (a === "insthide") {
      try {
        localStorage.setItem("sw_inst_hide", "1");
      } catch (e) {}
      render();
    } else if (a === "aitest") {
      await aiTest();
    } else if (a === "altest") {
      await alertTest();
    } else if (a === "laborclr") {
      await clearLabor();
    } else if (a === "altestm") {
      await alertTest(true);
    } else if (a === "itab") {
      itab = id;
      render();
      scrollTo(0, 0);
    } else if (a === "scan") {
      $("scanf").click();
    } else if (a === "prod") {
      openProduct(id);
    } else if (a === "pcount") {
      correctCount(prod(id));
    } else if (a === "precv") {
      receiveMore(prod(id));
    } else if (a === "tmore") {
      todayAll[id] = !todayAll[id];
      render();
    } else if (a === "clrexp") {
      await throwExpired(null);
    } else if (a === "threxp") {
      await throwExpired(id);
    } else if (a === "madd") {
      menuForm();
    } else if (a === "dedit") {
      menuForm(
        MENU.find(function (d) {
          return d.id === id;
        }),
      );
    } else if (a === "ddel") {
      if (confirm("Delete this menu item? Past sales stay in your history.")) {
        var dr = await sb.from("menu_items").delete().eq("id", id);
        if (dr.error) return toast(dr.error.message);
        await refresh();
      }
    } else if (a === "dsell") {
      var dd0 = MENU.find(function (d) {
        return d.id === id;
      });
      ask(
        "Sold: " + dd0.name,
        [
          { k: "qty", l: "How many sold?", t: "number", v: 1 },
          { k: "price", l: "Price each ($)", t: "number", v: dd0.sell_price || 0 },
        ],
        async function (o) {
          var n = +o.qty;
          if (!(n > 0)) return toast("Enter a quantity.");
          try {
            await sellDish(dd0, n, +o.price || 0, {}, true);
          } catch (e) {
            toast(e.message);
          }
        },
        "Record sale",
      );
    } else if (a === "tog") {
      openP[id] = !openP[id];
      plist();
    } else if (a === "pu1") {
      var pa = prod(id);
      await sellP(pa, 1, +pa.sell_price || 0);
    } else if (a === "psell") {
      var pb = prod(id);
      ask(
        "Sold: " + pb.name,
        [
          {
            k: "qty",
            l: "How many " + pb.unit + " sold? (" + num(tot(pb)) + " in stock)",
            t: "number",
            v: 1,
          },
          { k: "price", l: "Price each ($)", t: "number", v: pb.sell_price || 0 },
        ],
        async function (o) {
          var n = +o.qty;
          if (!(n > 0)) return toast("Enter a quantity.");
          await sellP(pb, n, +o.price || 0);
        },
        "Record sale",
      );
    } else if (a === "pthrow") {
      var pc = prod(id),
        ex = bs(pc)
          .filter(function (z) {
            return dl(z.exp) < 0;
          })
          .reduce(function (a, z) {
            return a + +z.qty;
          }, 0);
      ask(
        "Throw away: " + pc.name,
        [
          {
            k: "qty",
            l:
              "How many " +
              pc.unit +
              "? (" +
              num(tot(pc)) +
              " in stock" +
              (ex ? ", " + num(ex) + " expired" : "") +
              ")",
            t: "number",
            v: ex || 1,
          },
          { k: "reason", l: "Reason", options: REASONS, v: ex ? "Expired" : "Spoiled" },
        ],
        async function (o) {
          var n = +o.qty;
          if (!(n > 0)) return toast("Enter a quantity.");
          await wasteP(pc, n, o.reason);
        },
        "Throw away",
      );
    } else if (a === "imp") {
      var txt = $("csvt").value,
        f = $("csvf").files[0];
      var run = async function (text) {
        var rows = csv(text);
        if (!rows.length) {
          $("iout").textContent = "No rows found.";
          return;
        }
        var h = rows[0].map(hmap),
          has = h.indexOf("name") >= 0 && h.indexOf("qty") >= 0,
          col = {};
        (has ? h : ["name", "qty", "unit", "exp", "cost", "category", "min", "supplier"]).forEach(
          function (k, i) {
            if (!(k in col)) col[k] = i;
          },
        );
        var ok = 0,
          skip = 0,
          fe = "";
        $("iout").textContent = "Importing…";
        for (var i = has ? 1 : 0; i < rows.length; i++) {
          var r = rows[i],
            g = function (k) {
              return col[k] >= 0 ? r[col[k]] || "" : "";
            },
            qty = parseFloat(g("qty").replace(/[^0-9.\-]/g, ""));
          if (!g("name") || !(qty > 0)) {
            skip++;
            continue;
          }
          var ex = /^\d{4}-\d{2}-\d{2}/.test(g("exp")) ? g("exp").slice(0, 10) : "";
          try {
            await recv({
              name: g("name"),
              qty: qty,
              unit: g("unit"),
              exp: ex,
              cost: parseFloat(g("cost").replace(/[^0-9.]/g, "")) || 0,
              category: g("category"),
              min: parseFloat(g("min")) || 0,
              supplier: g("supplier"),
              sell: parseFloat(g("sell").replace(/[^0-9.]/g, "")) || 0,
            });
            ok++;
          } catch (x) {
            skip++;
            if (!fe) fe = x.message;
          }
        }
        await load();
        toast(
          "Imported " +
            ok +
            " batches" +
            (skip ? ", skipped " + skip + (fe ? ". First error: " + fe : "") : ""),
        );
      };
      if (f) {
        var rd = new FileReader();
        rd.onload = function (ev) {
          run(ev.target.result);
        };
        rd.readAsText(f);
      } else if (txt.trim()) run(txt);
      else $("iout").textContent = "Paste CSV text or choose a file first.";
    } else if (a === "exp") {
      var L = ["name,qty,unit,exp,cost,category,min,supplier"];
      B.forEach(function (b) {
        var p = prod(b.product_id);
        L.push(
          [
            '"' + p.name.replace(/"/g, '""') + '"',
            b.qty,
            p.unit,
            b.exp || "",
            can("costs") ? b.cost : "",
            p.category,
            p.min_qty,
            '"' + (b.supplier || "").replace(/"/g, '""') + '"',
          ].join(","),
        );
      });
      var l = document.createElement("a");
      l.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/csv" }));
      l.download = "stockwatch-" + new Date().toISOString().slice(0, 10) + ".csv";
      l.click();
    } else if (a === "out") {
      await sb.auth.signOut();
    }
  } catch (x) {
    toast(x.message || "Something went wrong");
  } finally {
    busy = false;
  }
};

;
// ==== js/auth.js ====
/* Stockwatch: sign in, sign up, password reset, startup */
/* ---------- auth ---------- */
function msg(t) {
  $("amsg").textContent = t;
}
// One place that decides which screen is visible: "loading", "signin", "reset", "business", or "app".
// Every element is optional: right after an update a browser can briefly mix a cached old page
// with new scripts, and a missing element must never stop the app from starting.
function showScreen(which) {
  var set = function (id, fn) {
    var el = $(id);
    if (el) fn(el);
  };
  set("boot", function (el) {
    el.style.display = which === "loading" ? "block" : "none";
  });
  set("auth", function (el) {
    el.style.display =
      which === "signin" || which === "reset" || which === "business" ? "block" : "none";
  });
  set("shell", function (el) {
    el.style.display = which === "app" ? "block" : "none";
  });
  [
    ["aform", "signin"],
    ["pitch", "signin"],
    ["demolink", "signin"],
    ["rform", "reset"],
    ["bform", "business"],
  ].forEach(function (x) {
    set(x[0], function (el) {
      el.hidden = which !== x[1];
    });
  });
}
function showApp() {
  showScreen("app");
}
function showAuth() {
  showScreen("signin");
}
function showReset() {
  showScreen("reset");
  msg("Choose a new password.");
}
async function enter(u) {
  user = u;
  try {
    // Link any team invites waiting for this email (js/team.js), then load every location this
    // person owns or works at. Before the staff SQL is run, both quietly fall back to owner-only.
    await sb.rpc("accept_invites").then(
      function () {},
      function () {},
    );
    var r = await loadMyLocations(u);
    if (r.error && isNetErr(r.error) && openOffline(u.id)) return; // no signal: the copy on this phone
    if (r.error) {
      showScreen("signin");
      msg("Could not load your business: " + r.error.message);
      return;
    }
    if (r.data.length) {
      // Each location is its own business. Reopen the one used last on this device.
      BIZS = r.data;
      biz =
        BIZS.find(function (b) {
          return b.id === lastBizId();
        }) || BIZS[0];
      rememberBiz(biz.id);
      ROLE = biz.role;
      showApp();
      $("view").innerHTML = '<p class="mut">Loading your stock…</p>';
      await load();
      await squareReturn(); // finishing a Square connection, if we just came back from Square
    } else {
      showScreen("business");
      msg("Add your business name to finish setup.");
    }
  } catch (e) {
    if (isNetErr(e) && openOffline(u.id)) return;
    reportError("page", "Startup: " + (e.message || e), e.stack);
    showScreen("signin");
    msg("Something went wrong loading Stockwatch: " + (e.message || e) + ". Refresh to try again.");
  }
}
// Disable a button while its request runs, so a double tap can't send it twice.
async function withButton(id, label, run) {
  var b = $(id),
    old = b.textContent;
  if (b.disabled) return;
  b.disabled = true;
  b.textContent = label;
  try {
    await run();
  } finally {
    b.disabled = false;
    b.textContent = old;
  }
}
$("si").onclick = function () {
  return withButton("si", "Signing in…", async function () {
    var r = await sb.auth.signInWithPassword({
      email: $("em").value.trim(),
      password: $("pw").value,
    });
    if (r.error) return msg(r.error.message);
    await enter(r.data.user);
  });
};
$("su").onclick = function () {
  if ($("pw").value.length < 6) return msg("Use a password with at least 6 characters.");
  return withButton("su", "Creating…", async function () {
    var r = await sb.auth.signUp({ email: $("em").value.trim(), password: $("pw").value });
    if (r.error) return msg(r.error.message);
    if (!r.data.session) return msg("Check your email for a confirmation link, then sign in.");
    await enter(r.data.user);
  });
};
$("bsave").onclick = function () {
  var n = $("bn").value.trim();
  if (!n) return msg("Enter your business name.");
  return withButton("bsave", "Saving…", async function () {
    var r = await sb
      .from("businesses")
      .insert({ owner_id: user.id, name: n })
      .select("id,name")
      .single();
    if (r.error) return msg(r.error.message);
    biz = r.data;
    biz.role = "owner";
    ROLE = "owner";
    BIZS = [biz];
    view = "welcome"; // first-run setup (js/onboard.js)
    OB = null;
    showApp();
    await load();
  });
};
var rec = /type=recovery/.test(location.hash + location.search);
if ($("trydemo"))
  $("trydemo").onclick = function (e) {
    e.preventDefault();
    startDemo();
    showApp();
    view = "today";
    render();
  };
$("fp").onclick = async function (e) {
  e.preventDefault();
  var em = $("em").value.trim();
  if (!em) return msg("Enter your email above, then click Forgot password.");
  var r = await sb.auth.resetPasswordForEmail(em, {
    redirectTo: location.origin + location.pathname.replace(/index\.html$/, ""),
  });
  if (r.error) return msg(r.error.message);
  msg("If that email has an account, a reset link is on its way. Check your spam folder too.");
};
$("rsave").onclick = function () {
  var pw = $("rpw").value;
  if (pw.length < 6) return msg("Use a password with at least 6 characters.");
  return withButton("rsave", "Saving…", async function () {
    var r = await sb.auth.updateUser({ password: pw });
    if (r.error) return msg(r.error.message);
    rec = false;
    history.replaceState(null, "", location.pathname);
    msg("Password updated.");
    await enter(r.data.user);
  });
};
// Pressing Enter in a field does the same as its main button.
[
  ["em", "si"],
  ["pw", "si"],
  ["rpw", "rsave"],
  ["bn", "bsave"],
].forEach(function (pair) {
  $(pair[0]).addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      $(pair[1]).click();
    }
  });
});
showScreen("loading");
sb.auth
  .getSession()
  .then(function (r) {
    if (rec) return showReset();
    if (r.data && r.data.session) return enter(r.data.session.user);
    // No signal and the sign-in couldn't be refreshed: open the copy saved on this phone.
    if ((navigator.onLine === false || (r.error && isNetErr(r.error))) && openOffline()) return;
    showAuth();
  })
  .catch(function (e) {
    if (isNetErr(e) && openOffline()) return;
    showAuth();
  });
sb.auth.onAuthStateChange(function (ev) {
  if (ev === "PASSWORD_RECOVERY") {
    rec = true;
    showReset();
  }
  if (ev === "SIGNED_OUT") {
    clearSnapshot(); // don't leave the business's data on a shared phone
    OFFLINE_START = false;
    user = biz = null;
    P = [];
    B = [];
    M = [];
    showAuth();
    msg("You are signed out.");
  }
});

