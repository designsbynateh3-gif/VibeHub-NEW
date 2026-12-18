(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))s(r);new MutationObserver(r=>{for(const n of r)if(n.type==="childList")for(const a of n.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(r){const n={};return r.integrity&&(n.integrity=r.integrity),r.referrerPolicy&&(n.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?n.credentials="include":r.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(r){if(r.ep)return;r.ep=!0;const n=t(r);fetch(r.href,n)}})();function Ne(i,e){var t={};for(var s in i)Object.prototype.hasOwnProperty.call(i,s)&&e.indexOf(s)<0&&(t[s]=i[s]);if(i!=null&&typeof Object.getOwnPropertySymbols=="function")for(var r=0,s=Object.getOwnPropertySymbols(i);r<s.length;r++)e.indexOf(s[r])<0&&Object.prototype.propertyIsEnumerable.call(i,s[r])&&(t[s[r]]=i[s[r]]);return t}function as(i,e,t,s){function r(n){return n instanceof t?n:new t(function(a){a(n)})}return new(t||(t=Promise))(function(n,a){function o(u){try{l(s.next(u))}catch(p){a(p)}}function c(u){try{l(s.throw(u))}catch(p){a(p)}}function l(u){u.done?n(u.value):r(u.value).then(o,c)}l((s=s.apply(i,e||[])).next())})}const os=i=>i?(...e)=>i(...e):(...e)=>fetch(...e);class ut extends Error{constructor(e,t="FunctionsError",s){super(e),this.name=t,this.context=s}}class cs extends ut{constructor(e){super("Failed to send a request to the Edge Function","FunctionsFetchError",e)}}class pt extends ut{constructor(e){super("Relay Error invoking the Edge Function","FunctionsRelayError",e)}}class mt extends ut{constructor(e){super("Edge Function returned a non-2xx status code","FunctionsHttpError",e)}}var Ze;(function(i){i.Any="any",i.ApNortheast1="ap-northeast-1",i.ApNortheast2="ap-northeast-2",i.ApSouth1="ap-south-1",i.ApSoutheast1="ap-southeast-1",i.ApSoutheast2="ap-southeast-2",i.CaCentral1="ca-central-1",i.EuCentral1="eu-central-1",i.EuWest1="eu-west-1",i.EuWest2="eu-west-2",i.EuWest3="eu-west-3",i.SaEast1="sa-east-1",i.UsEast1="us-east-1",i.UsWest1="us-west-1",i.UsWest2="us-west-2"})(Ze||(Ze={}));class ls{constructor(e,{headers:t={},customFetch:s,region:r=Ze.Any}={}){this.url=e,this.headers=t,this.region=r,this.fetch=os(s)}setAuth(e){this.headers.Authorization=`Bearer ${e}`}invoke(e){return as(this,arguments,void 0,function*(t,s={}){var r;let n,a;try{const{headers:o,method:c,body:l,signal:u,timeout:p}=s;let m={},{region:g}=s;g||(g=this.region);const f=new URL(`${this.url}/${t}`);g&&g!=="any"&&(m["x-region"]=g,f.searchParams.set("forceFunctionRegion",g));let v;l&&(o&&!Object.prototype.hasOwnProperty.call(o,"Content-Type")||!o)?typeof Blob<"u"&&l instanceof Blob||l instanceof ArrayBuffer?(m["Content-Type"]="application/octet-stream",v=l):typeof l=="string"?(m["Content-Type"]="text/plain",v=l):typeof FormData<"u"&&l instanceof FormData?v=l:(m["Content-Type"]="application/json",v=JSON.stringify(l)):l&&typeof l!="string"&&!(typeof Blob<"u"&&l instanceof Blob)&&!(l instanceof ArrayBuffer)&&!(typeof FormData<"u"&&l instanceof FormData)?v=JSON.stringify(l):v=l;let b=u;p&&(a=new AbortController,n=setTimeout(()=>a.abort(),p),u?(b=a.signal,u.addEventListener("abort",()=>a.abort())):b=a.signal);const y=yield this.fetch(f.toString(),{method:c||"POST",headers:Object.assign(Object.assign(Object.assign({},m),this.headers),o),body:v,signal:b}).catch(P=>{throw new cs(P)}),E=y.headers.get("x-relay-error");if(E&&E==="true")throw new pt(y);if(!y.ok)throw new mt(y);let w=((r=y.headers.get("Content-Type"))!==null&&r!==void 0?r:"text/plain").split(";")[0].trim(),S;return w==="application/json"?S=yield y.json():w==="application/octet-stream"||w==="application/pdf"?S=yield y.blob():w==="text/event-stream"?S=y:w==="multipart/form-data"?S=yield y.formData():S=yield y.text(),{data:S,error:null,response:y}}catch(o){return{data:null,error:o,response:o instanceof mt||o instanceof pt?o.context:void 0}}finally{n&&clearTimeout(n)}})}}var ds=class extends Error{constructor(i){super(i.message),this.name="PostgrestError",this.details=i.details,this.hint=i.hint,this.code=i.code}},us=class{constructor(i){var e,t,s;this.shouldThrowOnError=!1,this.method=i.method,this.url=i.url,this.headers=new Headers(i.headers),this.schema=i.schema,this.body=i.body,this.shouldThrowOnError=(e=i.shouldThrowOnError)!==null&&e!==void 0?e:!1,this.signal=i.signal,this.isMaybeSingle=(t=i.isMaybeSingle)!==null&&t!==void 0?t:!1,this.urlLengthLimit=(s=i.urlLengthLimit)!==null&&s!==void 0?s:8e3,i.fetch?this.fetch=i.fetch:this.fetch=fetch}throwOnError(){return this.shouldThrowOnError=!0,this}setHeader(i,e){return this.headers=new Headers(this.headers),this.headers.set(i,e),this}then(i,e){var t=this;this.schema===void 0||(["GET","HEAD"].includes(this.method)?this.headers.set("Accept-Profile",this.schema):this.headers.set("Content-Profile",this.schema)),this.method!=="GET"&&this.method!=="HEAD"&&this.headers.set("Content-Type","application/json");const s=this.fetch;let r=s(this.url.toString(),{method:this.method,headers:this.headers,body:JSON.stringify(this.body),signal:this.signal}).then(async n=>{let a=null,o=null,c=null,l=n.status,u=n.statusText;if(n.ok){var p,m;if(t.method!=="HEAD"){var g;const y=await n.text();y===""||(t.headers.get("Accept")==="text/csv"||t.headers.get("Accept")&&(!((g=t.headers.get("Accept"))===null||g===void 0)&&g.includes("application/vnd.pgrst.plan+text"))?o=y:o=JSON.parse(y))}const v=(p=t.headers.get("Prefer"))===null||p===void 0?void 0:p.match(/count=(exact|planned|estimated)/),b=(m=n.headers.get("content-range"))===null||m===void 0?void 0:m.split("/");v&&b&&b.length>1&&(c=parseInt(b[1])),t.isMaybeSingle&&t.method==="GET"&&Array.isArray(o)&&(o.length>1?(a={code:"PGRST116",details:`Results contain ${o.length} rows, application/vnd.pgrst.object+json requires 1 row`,hint:null,message:"JSON object requested, multiple (or no) rows returned"},o=null,c=null,l=406,u="Not Acceptable"):o.length===1?o=o[0]:o=null)}else{var f;const v=await n.text();try{a=JSON.parse(v),Array.isArray(a)&&n.status===404&&(o=[],a=null,l=200,u="OK")}catch{n.status===404&&v===""?(l=204,u="No Content"):a={message:v}}if(a&&t.isMaybeSingle&&(!(a==null||(f=a.details)===null||f===void 0)&&f.includes("0 rows"))&&(a=null,l=200,u="OK"),a&&t.shouldThrowOnError)throw new ds(a)}return{error:a,data:o,count:c,status:l,statusText:u}});return this.shouldThrowOnError||(r=r.catch(n=>{var a;let o="",c="",l="";const u=n?.cause;if(u){var p,m,g,f;const y=(p=u?.message)!==null&&p!==void 0?p:"",E=(m=u?.code)!==null&&m!==void 0?m:"";o=`${(g=n?.name)!==null&&g!==void 0?g:"FetchError"}: ${n?.message}`,o+=`

Caused by: ${(f=u?.name)!==null&&f!==void 0?f:"Error"}: ${y}`,E&&(o+=` (${E})`),u?.stack&&(o+=`
${u.stack}`)}else{var v;o=(v=n?.stack)!==null&&v!==void 0?v:""}const b=this.url.toString().length;return n?.name==="AbortError"||n?.code==="ABORT_ERR"?(l="",c="Request was aborted (timeout or manual cancellation)",b>this.urlLengthLimit&&(c+=`. Note: Your request URL is ${b} characters, which may exceed server limits. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [many IDs])), consider using an RPC function to pass values server-side.`)):(u?.name==="HeadersOverflowError"||u?.code==="UND_ERR_HEADERS_OVERFLOW")&&(l="",c="HTTP headers exceeded server limits (typically 16KB)",b>this.urlLengthLimit&&(c+=`. Your request URL is ${b} characters. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [200+ IDs])), consider using an RPC function instead.`)),{error:{message:`${(a=n?.name)!==null&&a!==void 0?a:"FetchError"}: ${n?.message}`,details:o,hint:c,code:l},data:null,count:null,status:0,statusText:""}})),r.then(i,e)}returns(){return this}overrideTypes(){return this}},hs=class extends us{select(i){let e=!1;const t=(i??"*").split("").map(s=>/\s/.test(s)&&!e?"":(s==='"'&&(e=!e),s)).join("");return this.url.searchParams.set("select",t),this.headers.append("Prefer","return=representation"),this}order(i,{ascending:e=!0,nullsFirst:t,foreignTable:s,referencedTable:r=s}={}){const n=r?`${r}.order`:"order",a=this.url.searchParams.get(n);return this.url.searchParams.set(n,`${a?`${a},`:""}${i}.${e?"asc":"desc"}${t===void 0?"":t?".nullsfirst":".nullslast"}`),this}limit(i,{foreignTable:e,referencedTable:t=e}={}){const s=typeof t>"u"?"limit":`${t}.limit`;return this.url.searchParams.set(s,`${i}`),this}range(i,e,{foreignTable:t,referencedTable:s=t}={}){const r=typeof s>"u"?"offset":`${s}.offset`,n=typeof s>"u"?"limit":`${s}.limit`;return this.url.searchParams.set(r,`${i}`),this.url.searchParams.set(n,`${e-i+1}`),this}abortSignal(i){return this.signal=i,this}single(){return this.headers.set("Accept","application/vnd.pgrst.object+json"),this}maybeSingle(){return this.method==="GET"?this.headers.set("Accept","application/json"):this.headers.set("Accept","application/vnd.pgrst.object+json"),this.isMaybeSingle=!0,this}csv(){return this.headers.set("Accept","text/csv"),this}geojson(){return this.headers.set("Accept","application/geo+json"),this}explain({analyze:i=!1,verbose:e=!1,settings:t=!1,buffers:s=!1,wal:r=!1,format:n="text"}={}){var a;const o=[i?"analyze":null,e?"verbose":null,t?"settings":null,s?"buffers":null,r?"wal":null].filter(Boolean).join("|"),c=(a=this.headers.get("Accept"))!==null&&a!==void 0?a:"application/json";return this.headers.set("Accept",`application/vnd.pgrst.plan+${n}; for="${c}"; options=${o};`),n==="json"?this:this}rollback(){return this.headers.append("Prefer","tx=rollback"),this}returns(){return this}maxAffected(i){return this.headers.append("Prefer","handling=strict"),this.headers.append("Prefer",`max-affected=${i}`),this}};const gt=new RegExp("[,()]");var ce=class extends hs{eq(i,e){return this.url.searchParams.append(i,`eq.${e}`),this}neq(i,e){return this.url.searchParams.append(i,`neq.${e}`),this}gt(i,e){return this.url.searchParams.append(i,`gt.${e}`),this}gte(i,e){return this.url.searchParams.append(i,`gte.${e}`),this}lt(i,e){return this.url.searchParams.append(i,`lt.${e}`),this}lte(i,e){return this.url.searchParams.append(i,`lte.${e}`),this}like(i,e){return this.url.searchParams.append(i,`like.${e}`),this}likeAllOf(i,e){return this.url.searchParams.append(i,`like(all).{${e.join(",")}}`),this}likeAnyOf(i,e){return this.url.searchParams.append(i,`like(any).{${e.join(",")}}`),this}ilike(i,e){return this.url.searchParams.append(i,`ilike.${e}`),this}ilikeAllOf(i,e){return this.url.searchParams.append(i,`ilike(all).{${e.join(",")}}`),this}ilikeAnyOf(i,e){return this.url.searchParams.append(i,`ilike(any).{${e.join(",")}}`),this}regexMatch(i,e){return this.url.searchParams.append(i,`match.${e}`),this}regexIMatch(i,e){return this.url.searchParams.append(i,`imatch.${e}`),this}is(i,e){return this.url.searchParams.append(i,`is.${e}`),this}isDistinct(i,e){return this.url.searchParams.append(i,`isdistinct.${e}`),this}in(i,e){const t=Array.from(new Set(e)).map(s=>typeof s=="string"&&gt.test(s)?`"${s}"`:`${s}`).join(",");return this.url.searchParams.append(i,`in.(${t})`),this}notIn(i,e){const t=Array.from(new Set(e)).map(s=>typeof s=="string"&&gt.test(s)?`"${s}"`:`${s}`).join(",");return this.url.searchParams.append(i,`not.in.(${t})`),this}contains(i,e){return typeof e=="string"?this.url.searchParams.append(i,`cs.${e}`):Array.isArray(e)?this.url.searchParams.append(i,`cs.{${e.join(",")}}`):this.url.searchParams.append(i,`cs.${JSON.stringify(e)}`),this}containedBy(i,e){return typeof e=="string"?this.url.searchParams.append(i,`cd.${e}`):Array.isArray(e)?this.url.searchParams.append(i,`cd.{${e.join(",")}}`):this.url.searchParams.append(i,`cd.${JSON.stringify(e)}`),this}rangeGt(i,e){return this.url.searchParams.append(i,`sr.${e}`),this}rangeGte(i,e){return this.url.searchParams.append(i,`nxl.${e}`),this}rangeLt(i,e){return this.url.searchParams.append(i,`sl.${e}`),this}rangeLte(i,e){return this.url.searchParams.append(i,`nxr.${e}`),this}rangeAdjacent(i,e){return this.url.searchParams.append(i,`adj.${e}`),this}overlaps(i,e){return typeof e=="string"?this.url.searchParams.append(i,`ov.${e}`):this.url.searchParams.append(i,`ov.{${e.join(",")}}`),this}textSearch(i,e,{config:t,type:s}={}){let r="";s==="plain"?r="pl":s==="phrase"?r="ph":s==="websearch"&&(r="w");const n=t===void 0?"":`(${t})`;return this.url.searchParams.append(i,`${r}fts${n}.${e}`),this}match(i){return Object.entries(i).forEach(([e,t])=>{this.url.searchParams.append(e,`eq.${t}`)}),this}not(i,e,t){return this.url.searchParams.append(i,`not.${e}.${t}`),this}or(i,{foreignTable:e,referencedTable:t=e}={}){const s=t?`${t}.or`:"or";return this.url.searchParams.append(s,`(${i})`),this}filter(i,e,t){return this.url.searchParams.append(i,`${e}.${t}`),this}},ps=class{constructor(i,{headers:e={},schema:t,fetch:s,urlLengthLimit:r=8e3}){this.url=i,this.headers=new Headers(e),this.schema=t,this.fetch=s,this.urlLengthLimit=r}cloneRequestState(){return{url:new URL(this.url.toString()),headers:new Headers(this.headers)}}select(i,e){const{head:t=!1,count:s}=e??{},r=t?"HEAD":"GET";let n=!1;const a=(i??"*").split("").map(l=>/\s/.test(l)&&!n?"":(l==='"'&&(n=!n),l)).join(""),{url:o,headers:c}=this.cloneRequestState();return o.searchParams.set("select",a),s&&c.append("Prefer",`count=${s}`),new ce({method:r,url:o,headers:c,schema:this.schema,fetch:this.fetch,urlLengthLimit:this.urlLengthLimit})}insert(i,{count:e,defaultToNull:t=!0}={}){var s;const r="POST",{url:n,headers:a}=this.cloneRequestState();if(e&&a.append("Prefer",`count=${e}`),t||a.append("Prefer","missing=default"),Array.isArray(i)){const o=i.reduce((c,l)=>c.concat(Object.keys(l)),[]);if(o.length>0){const c=[...new Set(o)].map(l=>`"${l}"`);n.searchParams.set("columns",c.join(","))}}return new ce({method:r,url:n,headers:a,schema:this.schema,body:i,fetch:(s=this.fetch)!==null&&s!==void 0?s:fetch,urlLengthLimit:this.urlLengthLimit})}upsert(i,{onConflict:e,ignoreDuplicates:t=!1,count:s,defaultToNull:r=!0}={}){var n;const a="POST",{url:o,headers:c}=this.cloneRequestState();if(c.append("Prefer",`resolution=${t?"ignore":"merge"}-duplicates`),e!==void 0&&o.searchParams.set("on_conflict",e),s&&c.append("Prefer",`count=${s}`),r||c.append("Prefer","missing=default"),Array.isArray(i)){const l=i.reduce((u,p)=>u.concat(Object.keys(p)),[]);if(l.length>0){const u=[...new Set(l)].map(p=>`"${p}"`);o.searchParams.set("columns",u.join(","))}}return new ce({method:a,url:o,headers:c,schema:this.schema,body:i,fetch:(n=this.fetch)!==null&&n!==void 0?n:fetch,urlLengthLimit:this.urlLengthLimit})}update(i,{count:e}={}){var t;const s="PATCH",{url:r,headers:n}=this.cloneRequestState();return e&&n.append("Prefer",`count=${e}`),new ce({method:s,url:r,headers:n,schema:this.schema,body:i,fetch:(t=this.fetch)!==null&&t!==void 0?t:fetch,urlLengthLimit:this.urlLengthLimit})}delete({count:i}={}){var e;const t="DELETE",{url:s,headers:r}=this.cloneRequestState();return i&&r.append("Prefer",`count=${i}`),new ce({method:t,url:s,headers:r,schema:this.schema,fetch:(e=this.fetch)!==null&&e!==void 0?e:fetch,urlLengthLimit:this.urlLengthLimit})}};function _e(i){"@babel/helpers - typeof";return _e=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},_e(i)}function ms(i,e){if(_e(i)!="object"||!i)return i;var t=i[Symbol.toPrimitive];if(t!==void 0){var s=t.call(i,e);if(_e(s)!="object")return s;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(i)}function gs(i){var e=ms(i,"string");return _e(e)=="symbol"?e:e+""}function fs(i,e,t){return(e=gs(e))in i?Object.defineProperty(i,e,{value:t,enumerable:!0,configurable:!0,writable:!0}):i[e]=t,i}function ft(i,e){var t=Object.keys(i);if(Object.getOwnPropertySymbols){var s=Object.getOwnPropertySymbols(i);e&&(s=s.filter(function(r){return Object.getOwnPropertyDescriptor(i,r).enumerable})),t.push.apply(t,s)}return t}function Ce(i){for(var e=1;e<arguments.length;e++){var t=arguments[e]!=null?arguments[e]:{};e%2?ft(Object(t),!0).forEach(function(s){fs(i,s,t[s])}):Object.getOwnPropertyDescriptors?Object.defineProperties(i,Object.getOwnPropertyDescriptors(t)):ft(Object(t)).forEach(function(s){Object.defineProperty(i,s,Object.getOwnPropertyDescriptor(t,s))})}return i}var vs=class Vt{constructor(e,{headers:t={},schema:s,fetch:r,timeout:n,urlLengthLimit:a=8e3}={}){this.url=e,this.headers=new Headers(t),this.schemaName=s,this.urlLengthLimit=a;const o=r??globalThis.fetch;n!==void 0&&n>0?this.fetch=(c,l)=>{const u=new AbortController,p=setTimeout(()=>u.abort(),n),m=l?.signal;if(m){if(m.aborted)return clearTimeout(p),o(c,l);const g=()=>{clearTimeout(p),u.abort()};return m.addEventListener("abort",g,{once:!0}),o(c,Ce(Ce({},l),{},{signal:u.signal})).finally(()=>{clearTimeout(p),m.removeEventListener("abort",g)})}return o(c,Ce(Ce({},l),{},{signal:u.signal})).finally(()=>clearTimeout(p))}:this.fetch=o}from(e){if(!e||typeof e!="string"||e.trim()==="")throw new Error("Invalid relation name: relation must be a non-empty string.");return new ps(new URL(`${this.url}/${e}`),{headers:new Headers(this.headers),schema:this.schemaName,fetch:this.fetch,urlLengthLimit:this.urlLengthLimit})}schema(e){return new Vt(this.url,{headers:this.headers,schema:e,fetch:this.fetch,urlLengthLimit:this.urlLengthLimit})}rpc(e,t={},{head:s=!1,get:r=!1,count:n}={}){var a;let o;const c=new URL(`${this.url}/rpc/${e}`);let l;const u=g=>g!==null&&typeof g=="object"&&(!Array.isArray(g)||g.some(u)),p=s&&Object.values(t).some(u);p?(o="POST",l=t):s||r?(o=s?"HEAD":"GET",Object.entries(t).filter(([g,f])=>f!==void 0).map(([g,f])=>[g,Array.isArray(f)?`{${f.join(",")}}`:`${f}`]).forEach(([g,f])=>{c.searchParams.append(g,f)})):(o="POST",l=t);const m=new Headers(this.headers);return p?m.set("Prefer",n?`count=${n},return=minimal`:"return=minimal"):n&&m.set("Prefer",`count=${n}`),new ce({method:o,url:c,headers:m,schema:this.schemaName,body:l,fetch:(a=this.fetch)!==null&&a!==void 0?a:fetch,urlLengthLimit:this.urlLengthLimit})}};class bs{constructor(){}static detectEnvironment(){var e;if(typeof WebSocket<"u")return{type:"native",constructor:WebSocket};if(typeof globalThis<"u"&&typeof globalThis.WebSocket<"u")return{type:"native",constructor:globalThis.WebSocket};if(typeof global<"u"&&typeof global.WebSocket<"u")return{type:"native",constructor:global.WebSocket};if(typeof globalThis<"u"&&typeof globalThis.WebSocketPair<"u"&&typeof globalThis.WebSocket>"u")return{type:"cloudflare",error:"Cloudflare Workers detected. WebSocket clients are not supported in Cloudflare Workers.",workaround:"Use Cloudflare Workers WebSocket API for server-side WebSocket handling, or deploy to a different runtime."};if(typeof globalThis<"u"&&globalThis.EdgeRuntime||typeof navigator<"u"&&(!((e=navigator.userAgent)===null||e===void 0)&&e.includes("Vercel-Edge")))return{type:"unsupported",error:"Edge runtime detected (Vercel Edge/Netlify Edge). WebSockets are not supported in edge functions.",workaround:"Use serverless functions or a different deployment target for WebSocket functionality."};const t=globalThis.process;if(t){const s=t.versions;if(s&&s.node){const r=s.node,n=parseInt(r.replace(/^v/,"").split(".")[0]);return n>=22?typeof globalThis.WebSocket<"u"?{type:"native",constructor:globalThis.WebSocket}:{type:"unsupported",error:`Node.js ${n} detected but native WebSocket not found.`,workaround:"Provide a WebSocket implementation via the transport option."}:{type:"unsupported",error:`Node.js ${n} detected without native WebSocket support.`,workaround:`For Node.js < 22, install "ws" package and provide it via the transport option:
import ws from "ws"
new RealtimeClient(url, { transport: ws })`}}}return{type:"unsupported",error:"Unknown JavaScript runtime without WebSocket support.",workaround:"Ensure you're running in a supported environment (browser, Node.js, Deno) or provide a custom WebSocket implementation."}}static getWebSocketConstructor(){const e=this.detectEnvironment();if(e.constructor)return e.constructor;let t=e.error||"WebSocket not supported in this environment.";throw e.workaround&&(t+=`

Suggested solution: ${e.workaround}`),new Error(t)}static createWebSocket(e,t){const s=this.getWebSocketConstructor();return new s(e,t)}static isWebSocketSupported(){try{const e=this.detectEnvironment();return e.type==="native"||e.type==="ws"}catch{return!1}}}const ws="2.99.1",ys=`realtime-js/${ws}`,_s="1.0.0",Ht="2.0.0",vt=Ht,et=1e4,Es=1e3,ks=100;var K;(function(i){i[i.connecting=0]="connecting",i[i.open=1]="open",i[i.closing=2]="closing",i[i.closed=3]="closed"})(K||(K={}));var L;(function(i){i.closed="closed",i.errored="errored",i.joined="joined",i.joining="joining",i.leaving="leaving"})(L||(L={}));var N;(function(i){i.close="phx_close",i.error="phx_error",i.join="phx_join",i.reply="phx_reply",i.leave="phx_leave",i.access_token="access_token"})(N||(N={}));var tt;(function(i){i.websocket="websocket"})(tt||(tt={}));var Z;(function(i){i.Connecting="connecting",i.Open="open",i.Closing="closing",i.Closed="closed"})(Z||(Z={}));class Ts{constructor(e){this.HEADER_LENGTH=1,this.USER_BROADCAST_PUSH_META_LENGTH=6,this.KINDS={userBroadcastPush:3,userBroadcast:4},this.BINARY_ENCODING=0,this.JSON_ENCODING=1,this.BROADCAST_EVENT="broadcast",this.allowedMetadataKeys=[],this.allowedMetadataKeys=e??[]}encode(e,t){if(e.event===this.BROADCAST_EVENT&&!(e.payload instanceof ArrayBuffer)&&typeof e.payload.event=="string")return t(this._binaryEncodeUserBroadcastPush(e));let s=[e.join_ref,e.ref,e.topic,e.event,e.payload];return t(JSON.stringify(s))}_binaryEncodeUserBroadcastPush(e){var t;return this._isArrayBuffer((t=e.payload)===null||t===void 0?void 0:t.payload)?this._encodeBinaryUserBroadcastPush(e):this._encodeJsonUserBroadcastPush(e)}_encodeBinaryUserBroadcastPush(e){var t,s;const r=(s=(t=e.payload)===null||t===void 0?void 0:t.payload)!==null&&s!==void 0?s:new ArrayBuffer(0);return this._encodeUserBroadcastPush(e,this.BINARY_ENCODING,r)}_encodeJsonUserBroadcastPush(e){var t,s;const r=(s=(t=e.payload)===null||t===void 0?void 0:t.payload)!==null&&s!==void 0?s:{},a=new TextEncoder().encode(JSON.stringify(r)).buffer;return this._encodeUserBroadcastPush(e,this.JSON_ENCODING,a)}_encodeUserBroadcastPush(e,t,s){var r,n;const a=e.topic,o=(r=e.ref)!==null&&r!==void 0?r:"",c=(n=e.join_ref)!==null&&n!==void 0?n:"",l=e.payload.event,u=this.allowedMetadataKeys?this._pick(e.payload,this.allowedMetadataKeys):{},p=Object.keys(u).length===0?"":JSON.stringify(u);if(c.length>255)throw new Error(`joinRef length ${c.length} exceeds maximum of 255`);if(o.length>255)throw new Error(`ref length ${o.length} exceeds maximum of 255`);if(a.length>255)throw new Error(`topic length ${a.length} exceeds maximum of 255`);if(l.length>255)throw new Error(`userEvent length ${l.length} exceeds maximum of 255`);if(p.length>255)throw new Error(`metadata length ${p.length} exceeds maximum of 255`);const m=this.USER_BROADCAST_PUSH_META_LENGTH+c.length+o.length+a.length+l.length+p.length,g=new ArrayBuffer(this.HEADER_LENGTH+m);let f=new DataView(g),v=0;f.setUint8(v++,this.KINDS.userBroadcastPush),f.setUint8(v++,c.length),f.setUint8(v++,o.length),f.setUint8(v++,a.length),f.setUint8(v++,l.length),f.setUint8(v++,p.length),f.setUint8(v++,t),Array.from(c,y=>f.setUint8(v++,y.charCodeAt(0))),Array.from(o,y=>f.setUint8(v++,y.charCodeAt(0))),Array.from(a,y=>f.setUint8(v++,y.charCodeAt(0))),Array.from(l,y=>f.setUint8(v++,y.charCodeAt(0))),Array.from(p,y=>f.setUint8(v++,y.charCodeAt(0)));var b=new Uint8Array(g.byteLength+s.byteLength);return b.set(new Uint8Array(g),0),b.set(new Uint8Array(s),g.byteLength),b.buffer}decode(e,t){if(this._isArrayBuffer(e)){let s=this._binaryDecode(e);return t(s)}if(typeof e=="string"){const s=JSON.parse(e),[r,n,a,o,c]=s;return t({join_ref:r,ref:n,topic:a,event:o,payload:c})}return t({})}_binaryDecode(e){const t=new DataView(e),s=t.getUint8(0),r=new TextDecoder;if(s===this.KINDS.userBroadcast)return this._decodeUserBroadcast(e,t,r)}_decodeUserBroadcast(e,t,s){const r=t.getUint8(1),n=t.getUint8(2),a=t.getUint8(3),o=t.getUint8(4);let c=this.HEADER_LENGTH+4;const l=s.decode(e.slice(c,c+r));c=c+r;const u=s.decode(e.slice(c,c+n));c=c+n;const p=s.decode(e.slice(c,c+a));c=c+a;const m=e.slice(c,e.byteLength),g=o===this.JSON_ENCODING?JSON.parse(s.decode(m)):m,f={type:this.BROADCAST_EVENT,event:u,payload:g};return a>0&&(f.meta=JSON.parse(p)),{join_ref:null,ref:null,topic:l,event:this.BROADCAST_EVENT,payload:f}}_isArrayBuffer(e){var t;return e instanceof ArrayBuffer||((t=e?.constructor)===null||t===void 0?void 0:t.name)==="ArrayBuffer"}_pick(e,t){return!e||typeof e!="object"?{}:Object.fromEntries(Object.entries(e).filter(([s])=>t.includes(s)))}}class Ft{constructor(e,t){this.callback=e,this.timerCalc=t,this.timer=void 0,this.tries=0,this.callback=e,this.timerCalc=t}reset(){this.tries=0,clearTimeout(this.timer),this.timer=void 0}scheduleTimeout(){clearTimeout(this.timer),this.timer=setTimeout(()=>{this.tries=this.tries+1,this.callback()},this.timerCalc(this.tries+1))}}var x;(function(i){i.abstime="abstime",i.bool="bool",i.date="date",i.daterange="daterange",i.float4="float4",i.float8="float8",i.int2="int2",i.int4="int4",i.int4range="int4range",i.int8="int8",i.int8range="int8range",i.json="json",i.jsonb="jsonb",i.money="money",i.numeric="numeric",i.oid="oid",i.reltime="reltime",i.text="text",i.time="time",i.timestamp="timestamp",i.timestamptz="timestamptz",i.timetz="timetz",i.tsrange="tsrange",i.tstzrange="tstzrange"})(x||(x={}));const bt=(i,e,t={})=>{var s;const r=(s=t.skipTypes)!==null&&s!==void 0?s:[];return e?Object.keys(e).reduce((n,a)=>(n[a]=Ss(a,i,e,r),n),{}):{}},Ss=(i,e,t,s)=>{const r=e.find(o=>o.name===i),n=r?.type,a=t[i];return n&&!s.includes(n)?zt(n,a):st(a)},zt=(i,e)=>{if(i.charAt(0)==="_"){const t=i.slice(1,i.length);return Rs(e,t)}switch(i){case x.bool:return $s(e);case x.float4:case x.float8:case x.int2:case x.int4:case x.int8:case x.numeric:case x.oid:return xs(e);case x.json:case x.jsonb:return As(e);case x.timestamp:return Cs(e);case x.abstime:case x.date:case x.daterange:case x.int4range:case x.int8range:case x.money:case x.reltime:case x.text:case x.time:case x.timestamptz:case x.timetz:case x.tsrange:case x.tstzrange:return st(e);default:return st(e)}},st=i=>i,$s=i=>{switch(i){case"t":return!0;case"f":return!1;default:return i}},xs=i=>{if(typeof i=="string"){const e=parseFloat(i);if(!Number.isNaN(e))return e}return i},As=i=>{if(typeof i=="string")try{return JSON.parse(i)}catch{return i}return i},Rs=(i,e)=>{if(typeof i!="string")return i;const t=i.length-1,s=i[t];if(i[0]==="{"&&s==="}"){let n;const a=i.slice(1,t);try{n=JSON.parse("["+a+"]")}catch{n=a?a.split(","):[]}return n.map(o=>zt(e,o))}return i},Cs=i=>typeof i=="string"?i.replace(" ","T"):i,Wt=i=>{const e=new URL(i);return e.protocol=e.protocol.replace(/^ws/i,"http"),e.pathname=e.pathname.replace(/\/+$/,"").replace(/\/socket\/websocket$/i,"").replace(/\/socket$/i,"").replace(/\/websocket$/i,""),e.pathname===""||e.pathname==="/"?e.pathname="/api/broadcast":e.pathname=e.pathname+"/api/broadcast",e.href};class ze{constructor(e,t,s={},r=et){this.channel=e,this.event=t,this.payload=s,this.timeout=r,this.sent=!1,this.timeoutTimer=void 0,this.ref="",this.receivedResp=null,this.recHooks=[],this.refEvent=null}resend(e){this.timeout=e,this._cancelRefEvent(),this.ref="",this.refEvent=null,this.receivedResp=null,this.sent=!1,this.send()}send(){this._hasReceived("timeout")||(this.startTimeout(),this.sent=!0,this.channel.socket.push({topic:this.channel.topic,event:this.event,payload:this.payload,ref:this.ref,join_ref:this.channel._joinRef()}))}updatePayload(e){this.payload=Object.assign(Object.assign({},this.payload),e)}receive(e,t){var s;return this._hasReceived(e)&&t((s=this.receivedResp)===null||s===void 0?void 0:s.response),this.recHooks.push({status:e,callback:t}),this}startTimeout(){if(this.timeoutTimer)return;this.ref=this.channel.socket._makeRef(),this.refEvent=this.channel._replyEventName(this.ref);const e=t=>{this._cancelRefEvent(),this._cancelTimeout(),this.receivedResp=t,this._matchReceive(t)};this.channel._on(this.refEvent,{},e),this.timeoutTimer=setTimeout(()=>{this.trigger("timeout",{})},this.timeout)}trigger(e,t){this.refEvent&&this.channel._trigger(this.refEvent,{status:e,response:t})}destroy(){this._cancelRefEvent(),this._cancelTimeout()}_cancelRefEvent(){this.refEvent&&this.channel._off(this.refEvent,{})}_cancelTimeout(){clearTimeout(this.timeoutTimer),this.timeoutTimer=void 0}_matchReceive({status:e,response:t}){this.recHooks.filter(s=>s.status===e).forEach(s=>s.callback(t))}_hasReceived(e){return this.receivedResp&&this.receivedResp.status===e}}var wt;(function(i){i.SYNC="sync",i.JOIN="join",i.LEAVE="leave"})(wt||(wt={}));class we{constructor(e,t){this.channel=e,this.state={},this.pendingDiffs=[],this.joinRef=null,this.enabled=!1,this.caller={onJoin:()=>{},onLeave:()=>{},onSync:()=>{}};const s=t?.events||{state:"presence_state",diff:"presence_diff"};this.channel._on(s.state,{},r=>{const{onJoin:n,onLeave:a,onSync:o}=this.caller;this.joinRef=this.channel._joinRef(),this.state=we.syncState(this.state,r,n,a),this.pendingDiffs.forEach(c=>{this.state=we.syncDiff(this.state,c,n,a)}),this.pendingDiffs=[],o()}),this.channel._on(s.diff,{},r=>{const{onJoin:n,onLeave:a,onSync:o}=this.caller;this.inPendingSyncState()?this.pendingDiffs.push(r):(this.state=we.syncDiff(this.state,r,n,a),o())}),this.onJoin((r,n,a)=>{this.channel._trigger("presence",{event:"join",key:r,currentPresences:n,newPresences:a})}),this.onLeave((r,n,a)=>{this.channel._trigger("presence",{event:"leave",key:r,currentPresences:n,leftPresences:a})}),this.onSync(()=>{this.channel._trigger("presence",{event:"sync"})})}static syncState(e,t,s,r){const n=this.cloneDeep(e),a=this.transformState(t),o={},c={};return this.map(n,(l,u)=>{a[l]||(c[l]=u)}),this.map(a,(l,u)=>{const p=n[l];if(p){const m=u.map(b=>b.presence_ref),g=p.map(b=>b.presence_ref),f=u.filter(b=>g.indexOf(b.presence_ref)<0),v=p.filter(b=>m.indexOf(b.presence_ref)<0);f.length>0&&(o[l]=f),v.length>0&&(c[l]=v)}else o[l]=u}),this.syncDiff(n,{joins:o,leaves:c},s,r)}static syncDiff(e,t,s,r){const{joins:n,leaves:a}={joins:this.transformState(t.joins),leaves:this.transformState(t.leaves)};return s||(s=()=>{}),r||(r=()=>{}),this.map(n,(o,c)=>{var l;const u=(l=e[o])!==null&&l!==void 0?l:[];if(e[o]=this.cloneDeep(c),u.length>0){const p=e[o].map(g=>g.presence_ref),m=u.filter(g=>p.indexOf(g.presence_ref)<0);e[o].unshift(...m)}s(o,u,c)}),this.map(a,(o,c)=>{let l=e[o];if(!l)return;const u=c.map(p=>p.presence_ref);l=l.filter(p=>u.indexOf(p.presence_ref)<0),e[o]=l,r(o,l,c),l.length===0&&delete e[o]}),e}static map(e,t){return Object.getOwnPropertyNames(e).map(s=>t(s,e[s]))}static transformState(e){return e=this.cloneDeep(e),Object.getOwnPropertyNames(e).reduce((t,s)=>{const r=e[s];return"metas"in r?t[s]=r.metas.map(n=>(n.presence_ref=n.phx_ref,delete n.phx_ref,delete n.phx_ref_prev,n)):t[s]=r,t},{})}static cloneDeep(e){return JSON.parse(JSON.stringify(e))}onJoin(e){this.caller.onJoin=e}onLeave(e){this.caller.onLeave=e}onSync(e){this.caller.onSync=e}inPendingSyncState(){return!this.joinRef||this.joinRef!==this.channel._joinRef()}}var yt;(function(i){i.ALL="*",i.INSERT="INSERT",i.UPDATE="UPDATE",i.DELETE="DELETE"})(yt||(yt={}));var ye;(function(i){i.BROADCAST="broadcast",i.PRESENCE="presence",i.POSTGRES_CHANGES="postgres_changes",i.SYSTEM="system"})(ye||(ye={}));var z;(function(i){i.SUBSCRIBED="SUBSCRIBED",i.TIMED_OUT="TIMED_OUT",i.CLOSED="CLOSED",i.CHANNEL_ERROR="CHANNEL_ERROR"})(z||(z={}));class ue{constructor(e,t={config:{}},s){var r,n;if(this.topic=e,this.params=t,this.socket=s,this.bindings={},this.state=L.closed,this.joinedOnce=!1,this.pushBuffer=[],this.subTopic=e.replace(/^realtime:/i,""),this.params.config=Object.assign({broadcast:{ack:!1,self:!1},presence:{key:"",enabled:!1},private:!1},t.config),this.timeout=this.socket.timeout,this.joinPush=new ze(this,N.join,this.params,this.timeout),this.rejoinTimer=new Ft(()=>this._rejoinUntilConnected(),this.socket.reconnectAfterMs),this.joinPush.receive("ok",()=>{this.state=L.joined,this.rejoinTimer.reset(),this.pushBuffer.forEach(a=>a.send()),this.pushBuffer=[]}),this._onClose(()=>{this.rejoinTimer.reset(),this.socket.log("channel",`close ${this.topic} ${this._joinRef()}`),this.state=L.closed,this.socket._remove(this)}),this._onError(a=>{this._isLeaving()||this._isClosed()||(this.socket.log("channel",`error ${this.topic}`,a),this.state=L.errored,this.rejoinTimer.scheduleTimeout())}),this.joinPush.receive("timeout",()=>{this._isJoining()&&(this.socket.log("channel",`timeout ${this.topic}`,this.joinPush.timeout),this.state=L.errored,this.rejoinTimer.scheduleTimeout())}),this.joinPush.receive("error",a=>{this._isLeaving()||this._isClosed()||(this.socket.log("channel",`error ${this.topic}`,a),this.state=L.errored,this.rejoinTimer.scheduleTimeout())}),this._on(N.reply,{},(a,o)=>{this._trigger(this._replyEventName(o),a)}),this.presence=new we(this),this.broadcastEndpointURL=Wt(this.socket.endPoint),this.private=this.params.config.private||!1,!this.private&&(!((n=(r=this.params.config)===null||r===void 0?void 0:r.broadcast)===null||n===void 0)&&n.replay))throw`tried to use replay on public channel '${this.topic}'. It must be a private channel.`}subscribe(e,t=this.timeout){var s,r,n;if(this.socket.isConnected()||this.socket.connect(),this.state==L.closed){const{config:{broadcast:a,presence:o,private:c}}=this.params,l=(r=(s=this.bindings.postgres_changes)===null||s===void 0?void 0:s.map(g=>g.filter))!==null&&r!==void 0?r:[],u=!!this.bindings[ye.PRESENCE]&&this.bindings[ye.PRESENCE].length>0||((n=this.params.config.presence)===null||n===void 0?void 0:n.enabled)===!0,p={},m={broadcast:a,presence:Object.assign(Object.assign({},o),{enabled:u}),postgres_changes:l,private:c};this.socket.accessTokenValue&&(p.access_token=this.socket.accessTokenValue),this._onError(g=>e?.(z.CHANNEL_ERROR,g)),this._onClose(()=>e?.(z.CLOSED)),this.updateJoinPayload(Object.assign({config:m},p)),this.joinedOnce=!0,this._rejoin(t),this.joinPush.receive("ok",async({postgres_changes:g})=>{var f;if(this.socket._isManualToken()||this.socket.setAuth(),g===void 0){e?.(z.SUBSCRIBED);return}else{const v=this.bindings.postgres_changes,b=(f=v?.length)!==null&&f!==void 0?f:0,y=[];for(let E=0;E<b;E++){const w=v[E],{filter:{event:S,schema:P,table:$,filter:I}}=w,G=g&&g[E];if(G&&G.event===S&&ue.isFilterValueEqual(G.schema,P)&&ue.isFilterValueEqual(G.table,$)&&ue.isFilterValueEqual(G.filter,I))y.push(Object.assign(Object.assign({},w),{id:G.id}));else{this.unsubscribe(),this.state=L.errored,e?.(z.CHANNEL_ERROR,new Error("mismatch between server and client bindings for postgres changes"));return}}this.bindings.postgres_changes=y,e&&e(z.SUBSCRIBED);return}}).receive("error",g=>{this.state=L.errored,e?.(z.CHANNEL_ERROR,new Error(JSON.stringify(Object.values(g).join(", ")||"error")))}).receive("timeout",()=>{e?.(z.TIMED_OUT)})}return this}presenceState(){return this.presence.state}async track(e,t={}){return await this.send({type:"presence",event:"track",payload:e},t.timeout||this.timeout)}async untrack(e={}){return await this.send({type:"presence",event:"untrack"},e)}on(e,t,s){return this.state===L.joined&&e===ye.PRESENCE&&(this.socket.log("channel",`resubscribe to ${this.topic} due to change in presence callbacks on joined channel`),this.unsubscribe().then(async()=>await this.subscribe())),this._on(e,t,s)}async httpSend(e,t,s={}){var r;if(t==null)return Promise.reject("Payload is required for httpSend()");const n={apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":"application/json"};this.socket.accessTokenValue&&(n.Authorization=`Bearer ${this.socket.accessTokenValue}`);const a={method:"POST",headers:n,body:JSON.stringify({messages:[{topic:this.subTopic,event:e,payload:t,private:this.private}]})},o=await this._fetchWithTimeout(this.broadcastEndpointURL,a,(r=s.timeout)!==null&&r!==void 0?r:this.timeout);if(o.status===202)return{success:!0};let c=o.statusText;try{const l=await o.json();c=l.error||l.message||c}catch{}return Promise.reject(new Error(c))}async send(e,t={}){var s,r;if(!this._canPush()&&e.type==="broadcast"){console.warn("Realtime send() is automatically falling back to REST API. This behavior will be deprecated in the future. Please use httpSend() explicitly for REST delivery.");const{event:n,payload:a}=e,o={apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":"application/json"};this.socket.accessTokenValue&&(o.Authorization=`Bearer ${this.socket.accessTokenValue}`);const c={method:"POST",headers:o,body:JSON.stringify({messages:[{topic:this.subTopic,event:n,payload:a,private:this.private}]})};try{const l=await this._fetchWithTimeout(this.broadcastEndpointURL,c,(s=t.timeout)!==null&&s!==void 0?s:this.timeout);return await((r=l.body)===null||r===void 0?void 0:r.cancel()),l.ok?"ok":"error"}catch(l){return l.name==="AbortError"?"timed out":"error"}}else return new Promise(n=>{var a,o,c;const l=this._push(e.type,e,t.timeout||this.timeout);e.type==="broadcast"&&!(!((c=(o=(a=this.params)===null||a===void 0?void 0:a.config)===null||o===void 0?void 0:o.broadcast)===null||c===void 0)&&c.ack)&&n("ok"),l.receive("ok",()=>n("ok")),l.receive("error",()=>n("error")),l.receive("timeout",()=>n("timed out"))})}updateJoinPayload(e){this.joinPush.updatePayload(e)}unsubscribe(e=this.timeout){this.state=L.leaving;const t=()=>{this.socket.log("channel",`leave ${this.topic}`),this._trigger(N.close,"leave",this._joinRef())};this.joinPush.destroy();let s=null;return new Promise(r=>{s=new ze(this,N.leave,{},e),s.receive("ok",()=>{t(),r("ok")}).receive("timeout",()=>{t(),r("timed out")}).receive("error",()=>{r("error")}),s.send(),this._canPush()||s.trigger("ok",{})}).finally(()=>{s?.destroy()})}teardown(){this.pushBuffer.forEach(e=>e.destroy()),this.pushBuffer=[],this.rejoinTimer.reset(),this.joinPush.destroy(),this.state=L.closed,this.bindings={}}async _fetchWithTimeout(e,t,s){const r=new AbortController,n=setTimeout(()=>r.abort(),s),a=await this.socket.fetch(e,Object.assign(Object.assign({},t),{signal:r.signal}));return clearTimeout(n),a}_push(e,t,s=this.timeout){if(!this.joinedOnce)throw`tried to push '${e}' to '${this.topic}' before joining. Use channel.subscribe() before pushing events`;let r=new ze(this,e,t,s);return this._canPush()?r.send():this._addToPushBuffer(r),r}_addToPushBuffer(e){if(e.startTimeout(),this.pushBuffer.push(e),this.pushBuffer.length>ks){const t=this.pushBuffer.shift();t&&(t.destroy(),this.socket.log("channel",`discarded push due to buffer overflow: ${t.event}`,t.payload))}}_onMessage(e,t,s){return t}_isMember(e){return this.topic===e}_joinRef(){return this.joinPush.ref}_trigger(e,t,s){var r,n;const a=e.toLocaleLowerCase(),{close:o,error:c,leave:l,join:u}=N;if(s&&[o,c,l,u].indexOf(a)>=0&&s!==this._joinRef())return;let m=this._onMessage(a,t,s);if(t&&!m)throw"channel onMessage callbacks must return the payload, modified or unmodified";["insert","update","delete"].includes(a)?(r=this.bindings.postgres_changes)===null||r===void 0||r.filter(g=>{var f,v,b;return((f=g.filter)===null||f===void 0?void 0:f.event)==="*"||((b=(v=g.filter)===null||v===void 0?void 0:v.event)===null||b===void 0?void 0:b.toLocaleLowerCase())===a}).map(g=>g.callback(m,s)):(n=this.bindings[a])===null||n===void 0||n.filter(g=>{var f,v,b,y,E,w;if(["broadcast","presence","postgres_changes"].includes(a))if("id"in g){const S=g.id,P=(f=g.filter)===null||f===void 0?void 0:f.event;return S&&((v=t.ids)===null||v===void 0?void 0:v.includes(S))&&(P==="*"||P?.toLocaleLowerCase()===((b=t.data)===null||b===void 0?void 0:b.type.toLocaleLowerCase()))}else{const S=(E=(y=g?.filter)===null||y===void 0?void 0:y.event)===null||E===void 0?void 0:E.toLocaleLowerCase();return S==="*"||S===((w=t?.event)===null||w===void 0?void 0:w.toLocaleLowerCase())}else return g.type.toLocaleLowerCase()===a}).map(g=>{if(typeof m=="object"&&"ids"in m){const f=m.data,{schema:v,table:b,commit_timestamp:y,type:E,errors:w}=f;m=Object.assign(Object.assign({},{schema:v,table:b,commit_timestamp:y,eventType:E,new:{},old:{},errors:w}),this._getPayloadRecords(f))}g.callback(m,s)})}_isClosed(){return this.state===L.closed}_isJoined(){return this.state===L.joined}_isJoining(){return this.state===L.joining}_isLeaving(){return this.state===L.leaving}_replyEventName(e){return`chan_reply_${e}`}_on(e,t,s){const r=e.toLocaleLowerCase(),n={type:r,filter:t,callback:s};return this.bindings[r]?this.bindings[r].push(n):this.bindings[r]=[n],this}_off(e,t){const s=e.toLocaleLowerCase();return this.bindings[s]&&(this.bindings[s]=this.bindings[s].filter(r=>{var n;return!(((n=r.type)===null||n===void 0?void 0:n.toLocaleLowerCase())===s&&ue.isEqual(r.filter,t))})),this}static isEqual(e,t){if(Object.keys(e).length!==Object.keys(t).length)return!1;for(const s in e)if(e[s]!==t[s])return!1;return!0}static isFilterValueEqual(e,t){return(e??void 0)===(t??void 0)}_rejoinUntilConnected(){this.rejoinTimer.scheduleTimeout(),this.socket.isConnected()&&this._rejoin()}_onClose(e){this._on(N.close,{},e)}_onError(e){this._on(N.error,{},t=>e(t))}_canPush(){return this.socket.isConnected()&&this._isJoined()}_rejoin(e=this.timeout){this._isLeaving()||(this.socket._leaveOpenTopic(this.topic),this.state=L.joining,this.joinPush.resend(e))}_getPayloadRecords(e){const t={new:{},old:{}};return(e.type==="INSERT"||e.type==="UPDATE")&&(t.new=bt(e.columns,e.record)),(e.type==="UPDATE"||e.type==="DELETE")&&(t.old=bt(e.columns,e.old_record)),t}}const We=()=>{},Pe={HEARTBEAT_INTERVAL:25e3,RECONNECT_DELAY:10,HEARTBEAT_TIMEOUT_FALLBACK:100},Ps=[1e3,2e3,5e3,1e4],Is=1e4,Ls=`
  addEventListener("message", (e) => {
    if (e.data.event === "start") {
      setInterval(() => postMessage({ event: "keepAlive" }), e.data.interval);
    }
  });`;class Ms{constructor(e,t){var s;if(this.accessTokenValue=null,this.apiKey=null,this._manuallySetToken=!1,this.channels=new Array,this.endPoint="",this.httpEndpoint="",this.headers={},this.params={},this.timeout=et,this.transport=null,this.heartbeatIntervalMs=Pe.HEARTBEAT_INTERVAL,this.heartbeatTimer=void 0,this.pendingHeartbeatRef=null,this.heartbeatCallback=We,this.ref=0,this.reconnectTimer=null,this.vsn=vt,this.logger=We,this.conn=null,this.sendBuffer=[],this.serializer=new Ts,this.stateChangeCallbacks={open:[],close:[],error:[],message:[]},this.accessToken=null,this._connectionState="disconnected",this._wasManualDisconnect=!1,this._authPromise=null,this._heartbeatSentAt=null,this._resolveFetch=r=>r?(...n)=>r(...n):(...n)=>fetch(...n),!(!((s=t?.params)===null||s===void 0)&&s.apikey))throw new Error("API key is required to connect to Realtime");this.apiKey=t.params.apikey,this.endPoint=`${e}/${tt.websocket}`,this.httpEndpoint=Wt(e),this._initializeOptions(t),this._setupReconnectionTimer(),this.fetch=this._resolveFetch(t?.fetch)}connect(){if(!(this.isConnecting()||this.isDisconnecting()||this.conn!==null&&this.isConnected())){if(this._setConnectionState("connecting"),this.accessToken&&!this._authPromise&&this._setAuthSafely("connect"),this.transport)this.conn=new this.transport(this.endpointURL());else try{this.conn=bs.createWebSocket(this.endpointURL())}catch(e){this._setConnectionState("disconnected");const t=e.message;throw t.includes("Node.js")?new Error(`${t}

To use Realtime in Node.js, you need to provide a WebSocket implementation:

Option 1: Use Node.js 22+ which has native WebSocket support
Option 2: Install and provide the "ws" package:

  npm install ws

  import ws from "ws"
  const client = new RealtimeClient(url, {
    ...options,
    transport: ws
  })`):new Error(`WebSocket not available: ${t}`)}this._setupConnectionHandlers()}}endpointURL(){return this._appendParams(this.endPoint,Object.assign({},this.params,{vsn:this.vsn}))}disconnect(e,t){if(!this.isDisconnecting())if(this._setConnectionState("disconnecting",!0),this.conn){const s=setTimeout(()=>{this._setConnectionState("disconnected")},100);this.conn.onclose=()=>{clearTimeout(s),this._setConnectionState("disconnected")},typeof this.conn.close=="function"&&(e?this.conn.close(e,t??""):this.conn.close()),this._teardownConnection()}else this._setConnectionState("disconnected")}getChannels(){return this.channels}async removeChannel(e){const t=await e.unsubscribe();return this.channels.length===0&&this.disconnect(),t}async removeAllChannels(){const e=await Promise.all(this.channels.map(t=>t.unsubscribe()));return this.channels=[],this.disconnect(),e}log(e,t,s){this.logger(e,t,s)}connectionState(){switch(this.conn&&this.conn.readyState){case K.connecting:return Z.Connecting;case K.open:return Z.Open;case K.closing:return Z.Closing;default:return Z.Closed}}isConnected(){return this.connectionState()===Z.Open}isConnecting(){return this._connectionState==="connecting"}isDisconnecting(){return this._connectionState==="disconnecting"}channel(e,t={config:{}}){const s=`realtime:${e}`,r=this.getChannels().find(n=>n.topic===s);if(r)return r;{const n=new ue(`realtime:${e}`,t,this);return this.channels.push(n),n}}push(e){const{topic:t,event:s,payload:r,ref:n}=e,a=()=>{this.encode(e,o=>{var c;(c=this.conn)===null||c===void 0||c.send(o)})};this.log("push",`${t} ${s} (${n})`,r),this.isConnected()?a():this.sendBuffer.push(a)}async setAuth(e=null){this._authPromise=this._performAuth(e);try{await this._authPromise}finally{this._authPromise=null}}_isManualToken(){return this._manuallySetToken}async sendHeartbeat(){var e;if(!this.isConnected()){try{this.heartbeatCallback("disconnected")}catch(t){this.log("error","error in heartbeat callback",t)}return}if(this.pendingHeartbeatRef){this.pendingHeartbeatRef=null,this._heartbeatSentAt=null,this.log("transport","heartbeat timeout. Attempting to re-establish connection");try{this.heartbeatCallback("timeout")}catch(t){this.log("error","error in heartbeat callback",t)}this._wasManualDisconnect=!1,(e=this.conn)===null||e===void 0||e.close(Es,"heartbeat timeout"),setTimeout(()=>{var t;this.isConnected()||(t=this.reconnectTimer)===null||t===void 0||t.scheduleTimeout()},Pe.HEARTBEAT_TIMEOUT_FALLBACK);return}this._heartbeatSentAt=Date.now(),this.pendingHeartbeatRef=this._makeRef(),this.push({topic:"phoenix",event:"heartbeat",payload:{},ref:this.pendingHeartbeatRef});try{this.heartbeatCallback("sent")}catch(t){this.log("error","error in heartbeat callback",t)}this._setAuthSafely("heartbeat")}onHeartbeat(e){this.heartbeatCallback=e}flushSendBuffer(){this.isConnected()&&this.sendBuffer.length>0&&(this.sendBuffer.forEach(e=>e()),this.sendBuffer=[])}_makeRef(){let e=this.ref+1;return e===this.ref?this.ref=0:this.ref=e,this.ref.toString()}_leaveOpenTopic(e){let t=this.channels.find(s=>s.topic===e&&(s._isJoined()||s._isJoining()));t&&(this.log("transport",`leaving duplicate topic "${e}"`),t.unsubscribe())}_remove(e){this.channels=this.channels.filter(t=>t.topic!==e.topic)}_onConnMessage(e){this.decode(e.data,t=>{if(t.topic==="phoenix"&&t.event==="phx_reply"&&t.ref&&t.ref===this.pendingHeartbeatRef){const l=this._heartbeatSentAt?Date.now()-this._heartbeatSentAt:void 0;try{this.heartbeatCallback(t.payload.status==="ok"?"ok":"error",l)}catch(u){this.log("error","error in heartbeat callback",u)}this._heartbeatSentAt=null,this.pendingHeartbeatRef=null}const{topic:s,event:r,payload:n,ref:a}=t,o=a?`(${a})`:"",c=n.status||"";this.log("receive",`${c} ${s} ${r} ${o}`.trim(),n),this.channels.filter(l=>l._isMember(s)).forEach(l=>l._trigger(r,n,a)),this._triggerStateCallbacks("message",t)})}_clearTimer(e){var t;e==="heartbeat"&&this.heartbeatTimer?(clearInterval(this.heartbeatTimer),this.heartbeatTimer=void 0):e==="reconnect"&&((t=this.reconnectTimer)===null||t===void 0||t.reset())}_clearAllTimers(){this._clearTimer("heartbeat"),this._clearTimer("reconnect")}_setupConnectionHandlers(){this.conn&&("binaryType"in this.conn&&(this.conn.binaryType="arraybuffer"),this.conn.onopen=()=>this._onConnOpen(),this.conn.onerror=e=>this._onConnError(e),this.conn.onmessage=e=>this._onConnMessage(e),this.conn.onclose=e=>this._onConnClose(e),this.conn.readyState===K.open&&this._onConnOpen())}_teardownConnection(){if(this.conn){if(this.conn.readyState===K.open||this.conn.readyState===K.connecting)try{this.conn.close()}catch(e){this.log("error","Error closing connection",e)}this.conn.onopen=null,this.conn.onerror=null,this.conn.onmessage=null,this.conn.onclose=null,this.conn=null}this._clearAllTimers(),this._terminateWorker(),this.channels.forEach(e=>e.teardown())}_onConnOpen(){this._setConnectionState("connected"),this.log("transport",`connected to ${this.endpointURL()}`),(this._authPromise||(this.accessToken&&!this.accessTokenValue?this.setAuth():Promise.resolve())).then(()=>{this.accessTokenValue&&(this.channels.forEach(t=>{t.updateJoinPayload({access_token:this.accessTokenValue})}),this.sendBuffer=[],this.channels.forEach(t=>{t._isJoining()&&(t.joinPush.sent=!1,t.joinPush.send())})),this.flushSendBuffer()}).catch(t=>{this.log("error","error waiting for auth on connect",t),this.flushSendBuffer()}),this._clearTimer("reconnect"),this.worker?this.workerRef||this._startWorkerHeartbeat():this._startHeartbeat(),this._triggerStateCallbacks("open")}_startHeartbeat(){this.heartbeatTimer&&clearInterval(this.heartbeatTimer),this.heartbeatTimer=setInterval(()=>this.sendHeartbeat(),this.heartbeatIntervalMs)}_startWorkerHeartbeat(){this.workerUrl?this.log("worker",`starting worker for from ${this.workerUrl}`):this.log("worker","starting default worker");const e=this._workerObjectUrl(this.workerUrl);this.workerRef=new Worker(e),this.workerRef.onerror=t=>{this.log("worker","worker error",t.message),this._terminateWorker()},this.workerRef.onmessage=t=>{t.data.event==="keepAlive"&&this.sendHeartbeat()},this.workerRef.postMessage({event:"start",interval:this.heartbeatIntervalMs})}_terminateWorker(){this.workerRef&&(this.log("worker","terminating worker"),this.workerRef.terminate(),this.workerRef=void 0)}_onConnClose(e){var t;this._setConnectionState("disconnected"),this.log("transport","close",e),this._triggerChanError(),this._clearTimer("heartbeat"),this._wasManualDisconnect||(t=this.reconnectTimer)===null||t===void 0||t.scheduleTimeout(),this._triggerStateCallbacks("close",e)}_onConnError(e){this._setConnectionState("disconnected"),this.log("transport",`${e}`),this._triggerChanError(),this._triggerStateCallbacks("error",e);try{this.heartbeatCallback("error")}catch(t){this.log("error","error in heartbeat callback",t)}}_triggerChanError(){this.channels.forEach(e=>e._trigger(N.error))}_appendParams(e,t){if(Object.keys(t).length===0)return e;const s=e.match(/\?/)?"&":"?",r=new URLSearchParams(t);return`${e}${s}${r}`}_workerObjectUrl(e){let t;if(e)t=e;else{const s=new Blob([Ls],{type:"application/javascript"});t=URL.createObjectURL(s)}return t}_setConnectionState(e,t=!1){this._connectionState=e,e==="connecting"?this._wasManualDisconnect=!1:e==="disconnecting"&&(this._wasManualDisconnect=t)}async _performAuth(e=null){let t,s=!1;if(e)t=e,s=!0;else if(this.accessToken)try{t=await this.accessToken()}catch(r){this.log("error","Error fetching access token from callback",r),t=this.accessTokenValue}else t=this.accessTokenValue;s?this._manuallySetToken=!0:this.accessToken&&(this._manuallySetToken=!1),this.accessTokenValue!=t&&(this.accessTokenValue=t,this.channels.forEach(r=>{const n={access_token:t,version:ys};t&&r.updateJoinPayload(n),r.joinedOnce&&r._isJoined()&&r._push(N.access_token,{access_token:t})}))}async _waitForAuthIfNeeded(){this._authPromise&&await this._authPromise}_setAuthSafely(e="general"){this._isManualToken()||this.setAuth().catch(t=>{this.log("error",`Error setting auth in ${e}`,t)})}_triggerStateCallbacks(e,t){try{this.stateChangeCallbacks[e].forEach(s=>{try{s(t)}catch(r){this.log("error",`error in ${e} callback`,r)}})}catch(s){this.log("error",`error triggering ${e} callbacks`,s)}}_setupReconnectionTimer(){this.reconnectTimer=new Ft(async()=>{setTimeout(async()=>{await this._waitForAuthIfNeeded(),this.isConnected()||this.connect()},Pe.RECONNECT_DELAY)},this.reconnectAfterMs)}_initializeOptions(e){var t,s,r,n,a,o,c,l,u,p,m,g;switch(this.transport=(t=e?.transport)!==null&&t!==void 0?t:null,this.timeout=(s=e?.timeout)!==null&&s!==void 0?s:et,this.heartbeatIntervalMs=(r=e?.heartbeatIntervalMs)!==null&&r!==void 0?r:Pe.HEARTBEAT_INTERVAL,this.worker=(n=e?.worker)!==null&&n!==void 0?n:!1,this.accessToken=(a=e?.accessToken)!==null&&a!==void 0?a:null,this.heartbeatCallback=(o=e?.heartbeatCallback)!==null&&o!==void 0?o:We,this.vsn=(c=e?.vsn)!==null&&c!==void 0?c:vt,e?.params&&(this.params=e.params),e?.logger&&(this.logger=e.logger),(e?.logLevel||e?.log_level)&&(this.logLevel=e.logLevel||e.log_level,this.params=Object.assign(Object.assign({},this.params),{log_level:this.logLevel})),this.reconnectAfterMs=(l=e?.reconnectAfterMs)!==null&&l!==void 0?l:(f=>Ps[f-1]||Is),this.vsn){case _s:this.encode=(u=e?.encode)!==null&&u!==void 0?u:((f,v)=>v(JSON.stringify(f))),this.decode=(p=e?.decode)!==null&&p!==void 0?p:((f,v)=>v(JSON.parse(f)));break;case Ht:this.encode=(m=e?.encode)!==null&&m!==void 0?m:this.serializer.encode.bind(this.serializer),this.decode=(g=e?.decode)!==null&&g!==void 0?g:this.serializer.decode.bind(this.serializer);break;default:throw new Error(`Unsupported serializer version: ${this.vsn}`)}if(this.worker){if(typeof window<"u"&&!window.Worker)throw new Error("Web Worker is not supported");this.workerUrl=e?.workerUrl}}}var Ee=class extends Error{constructor(i,e){super(i),this.name="IcebergError",this.status=e.status,this.icebergType=e.icebergType,this.icebergCode=e.icebergCode,this.details=e.details,this.isCommitStateUnknown=e.icebergType==="CommitStateUnknownException"||[500,502,504].includes(e.status)&&e.icebergType?.includes("CommitState")===!0}isNotFound(){return this.status===404}isConflict(){return this.status===409}isAuthenticationTimeout(){return this.status===419}};function Os(i,e,t){const s=new URL(e,i);if(t)for(const[r,n]of Object.entries(t))n!==void 0&&s.searchParams.set(r,n);return s.toString()}async function js(i){return!i||i.type==="none"?{}:i.type==="bearer"?{Authorization:`Bearer ${i.token}`}:i.type==="header"?{[i.name]:i.value}:i.type==="custom"?await i.getHeaders():{}}function Bs(i){const e=i.fetchImpl??globalThis.fetch;return{async request({method:t,path:s,query:r,body:n,headers:a}){const o=Os(i.baseUrl,s,r),c=await js(i.auth),l=await e(o,{method:t,headers:{...n?{"Content-Type":"application/json"}:{},...c,...a},body:n?JSON.stringify(n):void 0}),u=await l.text(),p=(l.headers.get("content-type")||"").includes("application/json"),m=p&&u?JSON.parse(u):u;if(!l.ok){const g=p?m:void 0,f=g?.error;throw new Ee(f?.message??`Request failed with status ${l.status}`,{status:l.status,icebergType:f?.type,icebergCode:f?.code,details:g})}return{status:l.status,headers:l.headers,data:m}}}}function Ie(i){return i.join("")}var Us=class{constructor(i,e=""){this.client=i,this.prefix=e}async listNamespaces(i){const e=i?{parent:Ie(i.namespace)}:void 0;return(await this.client.request({method:"GET",path:`${this.prefix}/namespaces`,query:e})).data.namespaces.map(s=>({namespace:s}))}async createNamespace(i,e){const t={namespace:i.namespace,properties:e?.properties};return(await this.client.request({method:"POST",path:`${this.prefix}/namespaces`,body:t})).data}async dropNamespace(i){await this.client.request({method:"DELETE",path:`${this.prefix}/namespaces/${Ie(i.namespace)}`})}async loadNamespaceMetadata(i){return{properties:(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${Ie(i.namespace)}`})).data.properties}}async namespaceExists(i){try{return await this.client.request({method:"HEAD",path:`${this.prefix}/namespaces/${Ie(i.namespace)}`}),!0}catch(e){if(e instanceof Ee&&e.status===404)return!1;throw e}}async createNamespaceIfNotExists(i,e){try{return await this.createNamespace(i,e)}catch(t){if(t instanceof Ee&&t.status===409)return;throw t}}};function se(i){return i.join("")}var Ds=class{constructor(i,e="",t){this.client=i,this.prefix=e,this.accessDelegation=t}async listTables(i){return(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${se(i.namespace)}/tables`})).data.identifiers}async createTable(i,e){const t={};return this.accessDelegation&&(t["X-Iceberg-Access-Delegation"]=this.accessDelegation),(await this.client.request({method:"POST",path:`${this.prefix}/namespaces/${se(i.namespace)}/tables`,body:e,headers:t})).data.metadata}async updateTable(i,e){const t=await this.client.request({method:"POST",path:`${this.prefix}/namespaces/${se(i.namespace)}/tables/${i.name}`,body:e});return{"metadata-location":t.data["metadata-location"],metadata:t.data.metadata}}async dropTable(i,e){await this.client.request({method:"DELETE",path:`${this.prefix}/namespaces/${se(i.namespace)}/tables/${i.name}`,query:{purgeRequested:String(e?.purge??!1)}})}async loadTable(i){const e={};return this.accessDelegation&&(e["X-Iceberg-Access-Delegation"]=this.accessDelegation),(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${se(i.namespace)}/tables/${i.name}`,headers:e})).data.metadata}async tableExists(i){const e={};this.accessDelegation&&(e["X-Iceberg-Access-Delegation"]=this.accessDelegation);try{return await this.client.request({method:"HEAD",path:`${this.prefix}/namespaces/${se(i.namespace)}/tables/${i.name}`,headers:e}),!0}catch(t){if(t instanceof Ee&&t.status===404)return!1;throw t}}async createTableIfNotExists(i,e){try{return await this.createTable(i,e)}catch(t){if(t instanceof Ee&&t.status===409)return await this.loadTable({namespace:i.namespace,name:e.name});throw t}}},qs=class{constructor(i){let e="v1";i.catalogName&&(e+=`/${i.catalogName}`);const t=i.baseUrl.endsWith("/")?i.baseUrl:`${i.baseUrl}/`;this.client=Bs({baseUrl:t,auth:i.auth,fetchImpl:i.fetch}),this.accessDelegation=i.accessDelegation?.join(","),this.namespaceOps=new Us(this.client,e),this.tableOps=new Ds(this.client,e,this.accessDelegation)}async listNamespaces(i){return this.namespaceOps.listNamespaces(i)}async createNamespace(i,e){return this.namespaceOps.createNamespace(i,e)}async dropNamespace(i){await this.namespaceOps.dropNamespace(i)}async loadNamespaceMetadata(i){return this.namespaceOps.loadNamespaceMetadata(i)}async listTables(i){return this.tableOps.listTables(i)}async createTable(i,e){return this.tableOps.createTable(i,e)}async updateTable(i,e){return this.tableOps.updateTable(i,e)}async dropTable(i,e){await this.tableOps.dropTable(i,e)}async loadTable(i){return this.tableOps.loadTable(i)}async namespaceExists(i){return this.namespaceOps.namespaceExists(i)}async tableExists(i){return this.tableOps.tableExists(i)}async createNamespaceIfNotExists(i,e){return this.namespaceOps.createNamespaceIfNotExists(i,e)}async createTableIfNotExists(i,e){return this.tableOps.createTableIfNotExists(i,e)}},Ve=class extends Error{constructor(i,e="storage",t,s){super(i),this.__isStorageError=!0,this.namespace=e,this.name=e==="vectors"?"StorageVectorsError":"StorageError",this.status=t,this.statusCode=s}};function He(i){return typeof i=="object"&&i!==null&&"__isStorageError"in i}var fe=class extends Ve{constructor(i,e,t,s="storage"){super(i,s,e,t),this.name=s==="vectors"?"StorageVectorsApiError":"StorageApiError",this.status=e,this.statusCode=t}toJSON(){return{name:this.name,message:this.message,status:this.status,statusCode:this.statusCode}}},Gt=class extends Ve{constructor(i,e,t="storage"){super(i,t),this.name=t==="vectors"?"StorageVectorsUnknownError":"StorageUnknownError",this.originalError=e}};const Ns=i=>i?(...e)=>i(...e):(...e)=>fetch(...e),Vs=i=>{if(typeof i!="object"||i===null)return!1;const e=Object.getPrototypeOf(i);return(e===null||e===Object.prototype||Object.getPrototypeOf(e)===null)&&!(Symbol.toStringTag in i)&&!(Symbol.iterator in i)},rt=i=>{if(Array.isArray(i))return i.map(t=>rt(t));if(typeof i=="function"||i!==Object(i))return i;const e={};return Object.entries(i).forEach(([t,s])=>{const r=t.replace(/([-_][a-z])/gi,n=>n.toUpperCase().replace(/[-_]/g,""));e[r]=rt(s)}),e},Hs=i=>!i||typeof i!="string"||i.length===0||i.length>100||i.trim()!==i||i.includes("/")||i.includes("\\")?!1:/^[\w!.\*'() &$@=;:+,?-]+$/.test(i);function ke(i){"@babel/helpers - typeof";return ke=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},ke(i)}function Fs(i,e){if(ke(i)!="object"||!i)return i;var t=i[Symbol.toPrimitive];if(t!==void 0){var s=t.call(i,e);if(ke(s)!="object")return s;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(i)}function zs(i){var e=Fs(i,"string");return ke(e)=="symbol"?e:e+""}function Ws(i,e,t){return(e=zs(e))in i?Object.defineProperty(i,e,{value:t,enumerable:!0,configurable:!0,writable:!0}):i[e]=t,i}function _t(i,e){var t=Object.keys(i);if(Object.getOwnPropertySymbols){var s=Object.getOwnPropertySymbols(i);e&&(s=s.filter(function(r){return Object.getOwnPropertyDescriptor(i,r).enumerable})),t.push.apply(t,s)}return t}function T(i){for(var e=1;e<arguments.length;e++){var t=arguments[e]!=null?arguments[e]:{};e%2?_t(Object(t),!0).forEach(function(s){Ws(i,s,t[s])}):Object.getOwnPropertyDescriptors?Object.defineProperties(i,Object.getOwnPropertyDescriptors(t)):_t(Object(t)).forEach(function(s){Object.defineProperty(i,s,Object.getOwnPropertyDescriptor(t,s))})}return i}const Et=i=>{var e;return i.msg||i.message||i.error_description||(typeof i.error=="string"?i.error:(e=i.error)===null||e===void 0?void 0:e.message)||JSON.stringify(i)},Gs=async(i,e,t,s)=>{if(i&&typeof i=="object"&&"status"in i&&"ok"in i&&typeof i.status=="number"){const r=i,n=r.status||500;if(typeof r.json=="function")r.json().then(a=>{const o=a?.statusCode||a?.code||n+"";e(new fe(Et(a),n,o,s))}).catch(()=>{if(s==="vectors"){const a=n+"";e(new fe(r.statusText||`HTTP ${n} error`,n,a,s))}else{const a=n+"";e(new fe(r.statusText||`HTTP ${n} error`,n,a,s))}});else{const a=n+"";e(new fe(r.statusText||`HTTP ${n} error`,n,a,s))}}else e(new Gt(Et(i),i,s))},Ks=(i,e,t,s)=>{const r={method:i,headers:e?.headers||{}};return i==="GET"||i==="HEAD"||!s?T(T({},r),t):(Vs(s)?(r.headers=T({"Content-Type":"application/json"},e?.headers),r.body=JSON.stringify(s)):r.body=s,e?.duplex&&(r.duplex=e.duplex),T(T({},r),t))};async function ge(i,e,t,s,r,n,a){return new Promise((o,c)=>{i(t,Ks(e,s,r,n)).then(l=>{if(!l.ok)throw l;if(s?.noResolveJson)return l;if(a==="vectors"){const u=l.headers.get("content-type");if(l.headers.get("content-length")==="0"||l.status===204)return{};if(!u||!u.includes("application/json"))return{}}return l.json()}).then(l=>o(l)).catch(l=>Gs(l,c,s,a))})}function Kt(i="storage"){return{get:async(e,t,s,r)=>ge(e,"GET",t,s,r,void 0,i),post:async(e,t,s,r,n)=>ge(e,"POST",t,r,n,s,i),put:async(e,t,s,r,n)=>ge(e,"PUT",t,r,n,s,i),head:async(e,t,s,r)=>ge(e,"HEAD",t,T(T({},s),{},{noResolveJson:!0}),r,void 0,i),remove:async(e,t,s,r,n)=>ge(e,"DELETE",t,r,n,s,i)}}const Js=Kt("storage"),{get:Te,post:q,put:it,head:Ys,remove:ht}=Js,U=Kt("vectors");var me=class{constructor(i,e={},t,s="storage"){this.shouldThrowOnError=!1,this.url=i,this.headers=e,this.fetch=Ns(t),this.namespace=s}throwOnError(){return this.shouldThrowOnError=!0,this}setHeader(i,e){return this.headers=T(T({},this.headers),{},{[i]:e}),this}async handleOperation(i){var e=this;try{return{data:await i(),error:null}}catch(t){if(e.shouldThrowOnError)throw t;if(He(t))return{data:null,error:t};throw t}}},Xs=class{constructor(i,e){this.downloadFn=i,this.shouldThrowOnError=e}then(i,e){return this.execute().then(i,e)}async execute(){var i=this;try{return{data:(await i.downloadFn()).body,error:null}}catch(e){if(i.shouldThrowOnError)throw e;if(He(e))return{data:null,error:e};throw e}}};let Jt;Jt=Symbol.toStringTag;var Qs=class{constructor(i,e){this.downloadFn=i,this.shouldThrowOnError=e,this[Jt]="BlobDownloadBuilder",this.promise=null}asStream(){return new Xs(this.downloadFn,this.shouldThrowOnError)}then(i,e){return this.getPromise().then(i,e)}catch(i){return this.getPromise().catch(i)}finally(i){return this.getPromise().finally(i)}getPromise(){return this.promise||(this.promise=this.execute()),this.promise}async execute(){var i=this;try{return{data:await(await i.downloadFn()).blob(),error:null}}catch(e){if(i.shouldThrowOnError)throw e;if(He(e))return{data:null,error:e};throw e}}};const Zs={limit:100,offset:0,sortBy:{column:"name",order:"asc"}},kt={cacheControl:"3600",contentType:"text/plain;charset=UTF-8",upsert:!1};var er=class extends me{constructor(i,e={},t,s){super(i,e,s,"storage"),this.bucketId=t}async uploadOrUpdate(i,e,t,s){var r=this;return r.handleOperation(async()=>{let n;const a=T(T({},kt),s);let o=T(T({},r.headers),i==="POST"&&{"x-upsert":String(a.upsert)});const c=a.metadata;typeof Blob<"u"&&t instanceof Blob?(n=new FormData,n.append("cacheControl",a.cacheControl),c&&n.append("metadata",r.encodeMetadata(c)),n.append("",t)):typeof FormData<"u"&&t instanceof FormData?(n=t,n.has("cacheControl")||n.append("cacheControl",a.cacheControl),c&&!n.has("metadata")&&n.append("metadata",r.encodeMetadata(c))):(n=t,o["cache-control"]=`max-age=${a.cacheControl}`,o["content-type"]=a.contentType,c&&(o["x-metadata"]=r.toBase64(r.encodeMetadata(c))),(typeof ReadableStream<"u"&&n instanceof ReadableStream||n&&typeof n=="object"&&"pipe"in n&&typeof n.pipe=="function")&&!a.duplex&&(a.duplex="half")),s?.headers&&(o=T(T({},o),s.headers));const l=r._removeEmptyFolders(e),u=r._getFinalPath(l),p=await(i=="PUT"?it:q)(r.fetch,`${r.url}/object/${u}`,n,T({headers:o},a?.duplex?{duplex:a.duplex}:{}));return{path:l,id:p.Id,fullPath:p.Key}})}async upload(i,e,t){return this.uploadOrUpdate("POST",i,e,t)}async uploadToSignedUrl(i,e,t,s){var r=this;const n=r._removeEmptyFolders(i),a=r._getFinalPath(n),o=new URL(r.url+`/object/upload/sign/${a}`);return o.searchParams.set("token",e),r.handleOperation(async()=>{let c;const l=T({upsert:kt.upsert},s),u=T(T({},r.headers),{"x-upsert":String(l.upsert)});return typeof Blob<"u"&&t instanceof Blob?(c=new FormData,c.append("cacheControl",l.cacheControl),c.append("",t)):typeof FormData<"u"&&t instanceof FormData?(c=t,c.append("cacheControl",l.cacheControl)):(c=t,u["cache-control"]=`max-age=${l.cacheControl}`,u["content-type"]=l.contentType),{path:n,fullPath:(await it(r.fetch,o.toString(),c,{headers:u})).Key}})}async createSignedUploadUrl(i,e){var t=this;return t.handleOperation(async()=>{let s=t._getFinalPath(i);const r=T({},t.headers);e?.upsert&&(r["x-upsert"]="true");const n=await q(t.fetch,`${t.url}/object/upload/sign/${s}`,{},{headers:r}),a=new URL(t.url+n.url),o=a.searchParams.get("token");if(!o)throw new Ve("No token returned by API");return{signedUrl:a.toString(),path:i,token:o}})}async update(i,e,t){return this.uploadOrUpdate("PUT",i,e,t)}async move(i,e,t){var s=this;return s.handleOperation(async()=>await q(s.fetch,`${s.url}/object/move`,{bucketId:s.bucketId,sourceKey:i,destinationKey:e,destinationBucket:t?.destinationBucket},{headers:s.headers}))}async copy(i,e,t){var s=this;return s.handleOperation(async()=>({path:(await q(s.fetch,`${s.url}/object/copy`,{bucketId:s.bucketId,sourceKey:i,destinationKey:e,destinationBucket:t?.destinationBucket},{headers:s.headers})).Key}))}async createSignedUrl(i,e,t){var s=this;return s.handleOperation(async()=>{let r=s._getFinalPath(i),n=await q(s.fetch,`${s.url}/object/sign/${r}`,T({expiresIn:e},t?.transform?{transform:t.transform}:{}),{headers:s.headers});const a=t?.download?`&download=${t.download===!0?"":t.download}`:"",o=t?.transform&&n.signedURL.includes("/object/sign/")?n.signedURL.replace("/object/sign/","/render/image/sign/"):n.signedURL;return{signedUrl:encodeURI(`${s.url}${o}${a}`)}})}async createSignedUrls(i,e,t){var s=this;return s.handleOperation(async()=>{const r=await q(s.fetch,`${s.url}/object/sign/${s.bucketId}`,{expiresIn:e,paths:i},{headers:s.headers}),n=t?.download?`&download=${t.download===!0?"":t.download}`:"";return r.map(a=>T(T({},a),{},{signedUrl:a.signedURL?encodeURI(`${s.url}${a.signedURL}${n}`):null}))})}download(i,e,t){const s=typeof e?.transform<"u"?"render/image/authenticated":"object",r=this.transformOptsToQueryString(e?.transform||{}),n=r?`?${r}`:"",a=this._getFinalPath(i),o=()=>Te(this.fetch,`${this.url}/${s}/${a}${n}`,{headers:this.headers,noResolveJson:!0},t);return new Qs(o,this.shouldThrowOnError)}async info(i){var e=this;const t=e._getFinalPath(i);return e.handleOperation(async()=>rt(await Te(e.fetch,`${e.url}/object/info/${t}`,{headers:e.headers})))}async exists(i){var e=this;const t=e._getFinalPath(i);try{return await Ys(e.fetch,`${e.url}/object/${t}`,{headers:e.headers}),{data:!0,error:null}}catch(r){if(e.shouldThrowOnError)throw r;if(He(r)){var s;const n=r instanceof fe?r.status:r instanceof Gt?(s=r.originalError)===null||s===void 0?void 0:s.status:void 0;if(n!==void 0&&[400,404].includes(n))return{data:!1,error:r}}throw r}}getPublicUrl(i,e){const t=this._getFinalPath(i),s=[],r=e?.download?`download=${e.download===!0?"":e.download}`:"";r!==""&&s.push(r);const n=typeof e?.transform<"u"?"render/image":"object",a=this.transformOptsToQueryString(e?.transform||{});a!==""&&s.push(a);let o=s.join("&");return o!==""&&(o=`?${o}`),{data:{publicUrl:encodeURI(`${this.url}/${n}/public/${t}${o}`)}}}async remove(i){var e=this;return e.handleOperation(async()=>await ht(e.fetch,`${e.url}/object/${e.bucketId}`,{prefixes:i},{headers:e.headers}))}async list(i,e,t){var s=this;return s.handleOperation(async()=>{const r=T(T(T({},Zs),e),{},{prefix:i||""});return await q(s.fetch,`${s.url}/object/list/${s.bucketId}`,r,{headers:s.headers},t)})}async listV2(i,e){var t=this;return t.handleOperation(async()=>{const s=T({},i);return await q(t.fetch,`${t.url}/object/list-v2/${t.bucketId}`,s,{headers:t.headers},e)})}encodeMetadata(i){return JSON.stringify(i)}toBase64(i){return typeof Buffer<"u"?Buffer.from(i).toString("base64"):btoa(i)}_getFinalPath(i){return`${this.bucketId}/${i.replace(/^\/+/,"")}`}_removeEmptyFolders(i){return i.replace(/^\/|\/$/g,"").replace(/\/+/g,"/")}transformOptsToQueryString(i){const e=[];return i.width&&e.push(`width=${i.width}`),i.height&&e.push(`height=${i.height}`),i.resize&&e.push(`resize=${i.resize}`),i.format&&e.push(`format=${i.format}`),i.quality&&e.push(`quality=${i.quality}`),e.join("&")}};const tr="2.99.1",Re={"X-Client-Info":`storage-js/${tr}`};var sr=class extends me{constructor(i,e={},t,s){const r=new URL(i);s?.useNewHostname&&/supabase\.(co|in|red)$/.test(r.hostname)&&!r.hostname.includes("storage.supabase.")&&(r.hostname=r.hostname.replace("supabase.","storage.supabase."));const n=r.href.replace(/\/$/,""),a=T(T({},Re),e);super(n,a,t,"storage")}async listBuckets(i){var e=this;return e.handleOperation(async()=>{const t=e.listBucketOptionsToQueryString(i);return await Te(e.fetch,`${e.url}/bucket${t}`,{headers:e.headers})})}async getBucket(i){var e=this;return e.handleOperation(async()=>await Te(e.fetch,`${e.url}/bucket/${i}`,{headers:e.headers}))}async createBucket(i,e={public:!1}){var t=this;return t.handleOperation(async()=>await q(t.fetch,`${t.url}/bucket`,{id:i,name:i,type:e.type,public:e.public,file_size_limit:e.fileSizeLimit,allowed_mime_types:e.allowedMimeTypes},{headers:t.headers}))}async updateBucket(i,e){var t=this;return t.handleOperation(async()=>await it(t.fetch,`${t.url}/bucket/${i}`,{id:i,name:i,public:e.public,file_size_limit:e.fileSizeLimit,allowed_mime_types:e.allowedMimeTypes},{headers:t.headers}))}async emptyBucket(i){var e=this;return e.handleOperation(async()=>await q(e.fetch,`${e.url}/bucket/${i}/empty`,{},{headers:e.headers}))}async deleteBucket(i){var e=this;return e.handleOperation(async()=>await ht(e.fetch,`${e.url}/bucket/${i}`,{},{headers:e.headers}))}listBucketOptionsToQueryString(i){const e={};return i&&("limit"in i&&(e.limit=String(i.limit)),"offset"in i&&(e.offset=String(i.offset)),i.search&&(e.search=i.search),i.sortColumn&&(e.sortColumn=i.sortColumn),i.sortOrder&&(e.sortOrder=i.sortOrder)),Object.keys(e).length>0?"?"+new URLSearchParams(e).toString():""}},rr=class extends me{constructor(i,e={},t){const s=i.replace(/\/$/,""),r=T(T({},Re),e);super(s,r,t,"storage")}async createBucket(i){var e=this;return e.handleOperation(async()=>await q(e.fetch,`${e.url}/bucket`,{name:i},{headers:e.headers}))}async listBuckets(i){var e=this;return e.handleOperation(async()=>{const t=new URLSearchParams;i?.limit!==void 0&&t.set("limit",i.limit.toString()),i?.offset!==void 0&&t.set("offset",i.offset.toString()),i?.sortColumn&&t.set("sortColumn",i.sortColumn),i?.sortOrder&&t.set("sortOrder",i.sortOrder),i?.search&&t.set("search",i.search);const s=t.toString(),r=s?`${e.url}/bucket?${s}`:`${e.url}/bucket`;return await Te(e.fetch,r,{headers:e.headers})})}async deleteBucket(i){var e=this;return e.handleOperation(async()=>await ht(e.fetch,`${e.url}/bucket/${i}`,{},{headers:e.headers}))}from(i){var e=this;if(!Hs(i))throw new Ve("Invalid bucket name: File, folder, and bucket names must follow AWS object key naming guidelines and should avoid the use of any other characters.");const t=new qs({baseUrl:this.url,catalogName:i,auth:{type:"custom",getHeaders:async()=>e.headers},fetch:this.fetch}),s=this.shouldThrowOnError;return new Proxy(t,{get(r,n){const a=r[n];return typeof a!="function"?a:async(...o)=>{try{return{data:await a.apply(r,o),error:null}}catch(c){if(s)throw c;return{data:null,error:c}}}}})}},ir=class extends me{constructor(i,e={},t){const s=i.replace(/\/$/,""),r=T(T({},Re),{},{"Content-Type":"application/json"},e);super(s,r,t,"vectors")}async createIndex(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/CreateIndex`,i,{headers:e.headers})||{})}async getIndex(i,e){var t=this;return t.handleOperation(async()=>await U.post(t.fetch,`${t.url}/GetIndex`,{vectorBucketName:i,indexName:e},{headers:t.headers}))}async listIndexes(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/ListIndexes`,i,{headers:e.headers}))}async deleteIndex(i,e){var t=this;return t.handleOperation(async()=>await U.post(t.fetch,`${t.url}/DeleteIndex`,{vectorBucketName:i,indexName:e},{headers:t.headers})||{})}},nr=class extends me{constructor(i,e={},t){const s=i.replace(/\/$/,""),r=T(T({},Re),{},{"Content-Type":"application/json"},e);super(s,r,t,"vectors")}async putVectors(i){var e=this;if(i.vectors.length<1||i.vectors.length>500)throw new Error("Vector batch size must be between 1 and 500 items");return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/PutVectors`,i,{headers:e.headers})||{})}async getVectors(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/GetVectors`,i,{headers:e.headers}))}async listVectors(i){var e=this;if(i.segmentCount!==void 0){if(i.segmentCount<1||i.segmentCount>16)throw new Error("segmentCount must be between 1 and 16");if(i.segmentIndex!==void 0&&(i.segmentIndex<0||i.segmentIndex>=i.segmentCount))throw new Error(`segmentIndex must be between 0 and ${i.segmentCount-1}`)}return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/ListVectors`,i,{headers:e.headers}))}async queryVectors(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/QueryVectors`,i,{headers:e.headers}))}async deleteVectors(i){var e=this;if(i.keys.length<1||i.keys.length>500)throw new Error("Keys batch size must be between 1 and 500 items");return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/DeleteVectors`,i,{headers:e.headers})||{})}},ar=class extends me{constructor(i,e={},t){const s=i.replace(/\/$/,""),r=T(T({},Re),{},{"Content-Type":"application/json"},e);super(s,r,t,"vectors")}async createBucket(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/CreateVectorBucket`,{vectorBucketName:i},{headers:e.headers})||{})}async getBucket(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/GetVectorBucket`,{vectorBucketName:i},{headers:e.headers}))}async listBuckets(i={}){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/ListVectorBuckets`,i,{headers:e.headers}))}async deleteBucket(i){var e=this;return e.handleOperation(async()=>await U.post(e.fetch,`${e.url}/DeleteVectorBucket`,{vectorBucketName:i},{headers:e.headers})||{})}},or=class extends ar{constructor(i,e={}){super(i,e.headers||{},e.fetch)}from(i){return new cr(this.url,this.headers,i,this.fetch)}async createBucket(i){var e=()=>super.createBucket,t=this;return e().call(t,i)}async getBucket(i){var e=()=>super.getBucket,t=this;return e().call(t,i)}async listBuckets(i={}){var e=()=>super.listBuckets,t=this;return e().call(t,i)}async deleteBucket(i){var e=()=>super.deleteBucket,t=this;return e().call(t,i)}},cr=class extends ir{constructor(i,e,t,s){super(i,e,s),this.vectorBucketName=t}async createIndex(i){var e=()=>super.createIndex,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName}))}async listIndexes(i={}){var e=()=>super.listIndexes,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName}))}async getIndex(i){var e=()=>super.getIndex,t=this;return e().call(t,t.vectorBucketName,i)}async deleteIndex(i){var e=()=>super.deleteIndex,t=this;return e().call(t,t.vectorBucketName,i)}index(i){return new lr(this.url,this.headers,this.vectorBucketName,i,this.fetch)}},lr=class extends nr{constructor(i,e,t,s,r){super(i,e,r),this.vectorBucketName=t,this.indexName=s}async putVectors(i){var e=()=>super.putVectors,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName,indexName:t.indexName}))}async getVectors(i){var e=()=>super.getVectors,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName,indexName:t.indexName}))}async listVectors(i={}){var e=()=>super.listVectors,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName,indexName:t.indexName}))}async queryVectors(i){var e=()=>super.queryVectors,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName,indexName:t.indexName}))}async deleteVectors(i){var e=()=>super.deleteVectors,t=this;return e().call(t,T(T({},i),{},{vectorBucketName:t.vectorBucketName,indexName:t.indexName}))}},dr=class extends sr{constructor(i,e={},t,s){super(i,e,t,s)}from(i){return new er(this.url,this.headers,i,this.fetch)}get vectors(){return new or(this.url+"/vector",{headers:this.headers,fetch:this.fetch})}get analytics(){return new rr(this.url+"/iceberg",this.headers,this.fetch)}};const Yt="2.99.1",le=30*1e3,nt=3,Ge=nt*le,ur="http://localhost:9999",hr="supabase.auth.token",pr={"X-Client-Info":`gotrue-js/${Yt}`},at="X-Supabase-Api-Version",Xt={"2024-01-01":{timestamp:Date.parse("2024-01-01T00:00:00.0Z"),name:"2024-01-01"}},mr=/^([a-z0-9_-]{4})*($|[a-z0-9_-]{3}$|[a-z0-9_-]{2}$)$/i,gr=600*1e3;class Se extends Error{constructor(e,t,s){super(e),this.__isAuthError=!0,this.name="AuthError",this.status=t,this.code=s}}function _(i){return typeof i=="object"&&i!==null&&"__isAuthError"in i}class fr extends Se{constructor(e,t,s){super(e,t,s),this.name="AuthApiError",this.status=t,this.code=s}}function vr(i){return _(i)&&i.name==="AuthApiError"}class ee extends Se{constructor(e,t){super(e),this.name="AuthUnknownError",this.originalError=t}}class W extends Se{constructor(e,t,s,r){super(e,s,r),this.name=t,this.status=s}}class B extends W{constructor(){super("Auth session missing!","AuthSessionMissingError",400,void 0)}}function Ke(i){return _(i)&&i.name==="AuthSessionMissingError"}class re extends W{constructor(){super("Auth session or user missing","AuthInvalidTokenResponseError",500,void 0)}}class Le extends W{constructor(e){super(e,"AuthInvalidCredentialsError",400,void 0)}}class Me extends W{constructor(e,t=null){super(e,"AuthImplicitGrantRedirectError",500,void 0),this.details=null,this.details=t}toJSON(){return{name:this.name,message:this.message,status:this.status,details:this.details}}}function br(i){return _(i)&&i.name==="AuthImplicitGrantRedirectError"}class Tt extends W{constructor(e,t=null){super(e,"AuthPKCEGrantCodeExchangeError",500,void 0),this.details=null,this.details=t}toJSON(){return{name:this.name,message:this.message,status:this.status,details:this.details}}}class wr extends W{constructor(){super("PKCE code verifier not found in storage. This can happen if the auth flow was initiated in a different browser or device, or if the storage was cleared. For SSR frameworks (Next.js, SvelteKit, etc.), use @supabase/ssr on both the server and client to store the code verifier in cookies.","AuthPKCECodeVerifierMissingError",400,"pkce_code_verifier_not_found")}}class ot extends W{constructor(e,t){super(e,"AuthRetryableFetchError",t,void 0)}}function Je(i){return _(i)&&i.name==="AuthRetryableFetchError"}class St extends W{constructor(e,t,s){super(e,"AuthWeakPasswordError",t,"weak_password"),this.reasons=s}}class ct extends W{constructor(e){super(e,"AuthInvalidJwtError",400,"invalid_jwt")}}const Ue="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".split(""),$t=` 	
\r=`.split(""),yr=(()=>{const i=new Array(128);for(let e=0;e<i.length;e+=1)i[e]=-1;for(let e=0;e<$t.length;e+=1)i[$t[e].charCodeAt(0)]=-2;for(let e=0;e<Ue.length;e+=1)i[Ue[e].charCodeAt(0)]=e;return i})();function xt(i,e,t){if(i!==null)for(e.queue=e.queue<<8|i,e.queuedBits+=8;e.queuedBits>=6;){const s=e.queue>>e.queuedBits-6&63;t(Ue[s]),e.queuedBits-=6}else if(e.queuedBits>0)for(e.queue=e.queue<<6-e.queuedBits,e.queuedBits=6;e.queuedBits>=6;){const s=e.queue>>e.queuedBits-6&63;t(Ue[s]),e.queuedBits-=6}}function Qt(i,e,t){const s=yr[i];if(s>-1)for(e.queue=e.queue<<6|s,e.queuedBits+=6;e.queuedBits>=8;)t(e.queue>>e.queuedBits-8&255),e.queuedBits-=8;else{if(s===-2)return;throw new Error(`Invalid Base64-URL character "${String.fromCharCode(i)}"`)}}function At(i){const e=[],t=a=>{e.push(String.fromCodePoint(a))},s={utf8seq:0,codepoint:0},r={queue:0,queuedBits:0},n=a=>{kr(a,s,t)};for(let a=0;a<i.length;a+=1)Qt(i.charCodeAt(a),r,n);return e.join("")}function _r(i,e){if(i<=127){e(i);return}else if(i<=2047){e(192|i>>6),e(128|i&63);return}else if(i<=65535){e(224|i>>12),e(128|i>>6&63),e(128|i&63);return}else if(i<=1114111){e(240|i>>18),e(128|i>>12&63),e(128|i>>6&63),e(128|i&63);return}throw new Error(`Unrecognized Unicode codepoint: ${i.toString(16)}`)}function Er(i,e){for(let t=0;t<i.length;t+=1){let s=i.charCodeAt(t);if(s>55295&&s<=56319){const r=(s-55296)*1024&65535;s=(i.charCodeAt(t+1)-56320&65535|r)+65536,t+=1}_r(s,e)}}function kr(i,e,t){if(e.utf8seq===0){if(i<=127){t(i);return}for(let s=1;s<6;s+=1)if((i>>7-s&1)===0){e.utf8seq=s;break}if(e.utf8seq===2)e.codepoint=i&31;else if(e.utf8seq===3)e.codepoint=i&15;else if(e.utf8seq===4)e.codepoint=i&7;else throw new Error("Invalid UTF-8 sequence");e.utf8seq-=1}else if(e.utf8seq>0){if(i<=127)throw new Error("Invalid UTF-8 sequence");e.codepoint=e.codepoint<<6|i&63,e.utf8seq-=1,e.utf8seq===0&&t(e.codepoint)}}function he(i){const e=[],t={queue:0,queuedBits:0},s=r=>{e.push(r)};for(let r=0;r<i.length;r+=1)Qt(i.charCodeAt(r),t,s);return new Uint8Array(e)}function Tr(i){const e=[];return Er(i,t=>e.push(t)),new Uint8Array(e)}function te(i){const e=[],t={queue:0,queuedBits:0},s=r=>{e.push(r)};return i.forEach(r=>xt(r,t,s)),xt(null,t,s),e.join("")}function Sr(i){return Math.round(Date.now()/1e3)+i}function $r(){return Symbol("auth-callback")}const j=()=>typeof window<"u"&&typeof document<"u",Y={tested:!1,writable:!1},Zt=()=>{if(!j())return!1;try{if(typeof globalThis.localStorage!="object")return!1}catch{return!1}if(Y.tested)return Y.writable;const i=`lswt-${Math.random()}${Math.random()}`;try{globalThis.localStorage.setItem(i,i),globalThis.localStorage.removeItem(i),Y.tested=!0,Y.writable=!0}catch{Y.tested=!0,Y.writable=!1}return Y.writable};function xr(i){const e={},t=new URL(i);if(t.hash&&t.hash[0]==="#")try{new URLSearchParams(t.hash.substring(1)).forEach((r,n)=>{e[n]=r})}catch{}return t.searchParams.forEach((s,r)=>{e[r]=s}),e}const es=i=>i?(...e)=>i(...e):(...e)=>fetch(...e),Ar=i=>typeof i=="object"&&i!==null&&"status"in i&&"ok"in i&&"json"in i&&typeof i.json=="function",de=async(i,e,t)=>{await i.setItem(e,JSON.stringify(t))},X=async(i,e)=>{const t=await i.getItem(e);if(!t)return null;try{return JSON.parse(t)}catch{return t}},O=async(i,e)=>{await i.removeItem(e)};class Fe{constructor(){this.promise=new Fe.promiseConstructor((e,t)=>{this.resolve=e,this.reject=t})}}Fe.promiseConstructor=Promise;function Oe(i){const e=i.split(".");if(e.length!==3)throw new ct("Invalid JWT structure");for(let s=0;s<e.length;s++)if(!mr.test(e[s]))throw new ct("JWT not in base64url format");return{header:JSON.parse(At(e[0])),payload:JSON.parse(At(e[1])),signature:he(e[2]),raw:{header:e[0],payload:e[1]}}}async function Rr(i){return await new Promise(e=>{setTimeout(()=>e(null),i)})}function Cr(i,e){return new Promise((s,r)=>{(async()=>{for(let n=0;n<1/0;n++)try{const a=await i(n);if(!e(n,null,a)){s(a);return}}catch(a){if(!e(n,a)){r(a);return}}})()})}function Pr(i){return("0"+i.toString(16)).substr(-2)}function Ir(){const e=new Uint32Array(56);if(typeof crypto>"u"){const t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~",s=t.length;let r="";for(let n=0;n<56;n++)r+=t.charAt(Math.floor(Math.random()*s));return r}return crypto.getRandomValues(e),Array.from(e,Pr).join("")}async function Lr(i){const t=new TextEncoder().encode(i),s=await crypto.subtle.digest("SHA-256",t),r=new Uint8Array(s);return Array.from(r).map(n=>String.fromCharCode(n)).join("")}async function Mr(i){if(!(typeof crypto<"u"&&typeof crypto.subtle<"u"&&typeof TextEncoder<"u"))return console.warn("WebCrypto API is not supported. Code challenge method will default to use plain instead of sha256."),i;const t=await Lr(i);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}async function ie(i,e,t=!1){const s=Ir();let r=s;t&&(r+="/PASSWORD_RECOVERY"),await de(i,`${e}-code-verifier`,r);const n=await Mr(s);return[n,s===n?"plain":"s256"]}const Or=/^2[0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|1[0-9]|2[0-9]|3[0-1])$/i;function jr(i){const e=i.headers.get(at);if(!e||!e.match(Or))return null;try{return new Date(`${e}T00:00:00.0Z`)}catch{return null}}function Br(i){if(!i)throw new Error("Missing exp claim");const e=Math.floor(Date.now()/1e3);if(i<=e)throw new Error("JWT has expired")}function Ur(i){switch(i){case"RS256":return{name:"RSASSA-PKCS1-v1_5",hash:{name:"SHA-256"}};case"ES256":return{name:"ECDSA",namedCurve:"P-256",hash:{name:"SHA-256"}};default:throw new Error("Invalid alg claim")}}const Dr=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;function ne(i){if(!Dr.test(i))throw new Error("@supabase/auth-js: Expected parameter to be UUID but is not")}function Ye(){const i={};return new Proxy(i,{get:(e,t)=>{if(t==="__isUserNotAvailableProxy")return!0;if(typeof t=="symbol"){const s=t.toString();if(s==="Symbol(Symbol.toPrimitive)"||s==="Symbol(Symbol.toStringTag)"||s==="Symbol(util.inspect.custom)")return}throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Accessing the "${t}" property of the session object is not supported. Please use getUser() instead.`)},set:(e,t)=>{throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Setting the "${t}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`)},deleteProperty:(e,t)=>{throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Deleting the "${t}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`)}})}function qr(i,e){return new Proxy(i,{get:(t,s,r)=>{if(s==="__isInsecureUserWarningProxy")return!0;if(typeof s=="symbol"){const n=s.toString();if(n==="Symbol(Symbol.toPrimitive)"||n==="Symbol(Symbol.toStringTag)"||n==="Symbol(util.inspect.custom)"||n==="Symbol(nodejs.util.inspect.custom)")return Reflect.get(t,s,r)}return!e.value&&typeof s=="string"&&(console.warn("Using the user object as returned from supabase.auth.getSession() or from some supabase.auth.onAuthStateChange() events could be insecure! This value comes directly from the storage medium (usually cookies on the server) and may not be authentic. Use supabase.auth.getUser() instead which authenticates the data by contacting the Supabase Auth server."),e.value=!0),Reflect.get(t,s,r)}})}function Rt(i){return JSON.parse(JSON.stringify(i))}const Q=i=>i.msg||i.message||i.error_description||i.error||JSON.stringify(i),Nr=[502,503,504];async function Ct(i){var e;if(!Ar(i))throw new ot(Q(i),0);if(Nr.includes(i.status))throw new ot(Q(i),i.status);let t;try{t=await i.json()}catch(n){throw new ee(Q(n),n)}let s;const r=jr(i);if(r&&r.getTime()>=Xt["2024-01-01"].timestamp&&typeof t=="object"&&t&&typeof t.code=="string"?s=t.code:typeof t=="object"&&t&&typeof t.error_code=="string"&&(s=t.error_code),s){if(s==="weak_password")throw new St(Q(t),i.status,((e=t.weak_password)===null||e===void 0?void 0:e.reasons)||[]);if(s==="session_not_found")throw new B}else if(typeof t=="object"&&t&&typeof t.weak_password=="object"&&t.weak_password&&Array.isArray(t.weak_password.reasons)&&t.weak_password.reasons.length&&t.weak_password.reasons.reduce((n,a)=>n&&typeof a=="string",!0))throw new St(Q(t),i.status,t.weak_password.reasons);throw new fr(Q(t),i.status||500,s)}const Vr=(i,e,t,s)=>{const r={method:i,headers:e?.headers||{}};return i==="GET"?r:(r.headers=Object.assign({"Content-Type":"application/json;charset=UTF-8"},e?.headers),r.body=JSON.stringify(s),Object.assign(Object.assign({},r),t))};async function k(i,e,t,s){var r;const n=Object.assign({},s?.headers);n[at]||(n[at]=Xt["2024-01-01"].name),s?.jwt&&(n.Authorization=`Bearer ${s.jwt}`);const a=(r=s?.query)!==null&&r!==void 0?r:{};s?.redirectTo&&(a.redirect_to=s.redirectTo);const o=Object.keys(a).length?"?"+new URLSearchParams(a).toString():"",c=await Hr(i,e,t+o,{headers:n,noResolveJson:s?.noResolveJson},{},s?.body);return s?.xform?s?.xform(c):{data:Object.assign({},c),error:null}}async function Hr(i,e,t,s,r,n){const a=Vr(e,s,r,n);let o;try{o=await i(t,Object.assign({},a))}catch(c){throw console.error(c),new ot(Q(c),0)}if(o.ok||await Ct(o),s?.noResolveJson)return o;try{return await o.json()}catch(c){await Ct(c)}}function D(i){var e;let t=null;Wr(i)&&(t=Object.assign({},i),i.expires_at||(t.expires_at=Sr(i.expires_in)));const s=(e=i.user)!==null&&e!==void 0?e:i;return{data:{session:t,user:s},error:null}}function Pt(i){const e=D(i);return!e.error&&i.weak_password&&typeof i.weak_password=="object"&&Array.isArray(i.weak_password.reasons)&&i.weak_password.reasons.length&&i.weak_password.message&&typeof i.weak_password.message=="string"&&i.weak_password.reasons.reduce((t,s)=>t&&typeof s=="string",!0)&&(e.data.weak_password=i.weak_password),e}function J(i){var e;return{data:{user:(e=i.user)!==null&&e!==void 0?e:i},error:null}}function Fr(i){return{data:i,error:null}}function zr(i){const{action_link:e,email_otp:t,hashed_token:s,redirect_to:r,verification_type:n}=i,a=Ne(i,["action_link","email_otp","hashed_token","redirect_to","verification_type"]),o={action_link:e,email_otp:t,hashed_token:s,redirect_to:r,verification_type:n},c=Object.assign({},a);return{data:{properties:o,user:c},error:null}}function It(i){return i}function Wr(i){return i.access_token&&i.refresh_token&&i.expires_in}const Xe=["global","local","others"];class Gr{constructor({url:e="",headers:t={},fetch:s}){this.url=e,this.headers=t,this.fetch=es(s),this.mfa={listFactors:this._listFactors.bind(this),deleteFactor:this._deleteFactor.bind(this)},this.oauth={listClients:this._listOAuthClients.bind(this),createClient:this._createOAuthClient.bind(this),getClient:this._getOAuthClient.bind(this),updateClient:this._updateOAuthClient.bind(this),deleteClient:this._deleteOAuthClient.bind(this),regenerateClientSecret:this._regenerateOAuthClientSecret.bind(this)},this.customProviders={listProviders:this._listCustomProviders.bind(this),createProvider:this._createCustomProvider.bind(this),getProvider:this._getCustomProvider.bind(this),updateProvider:this._updateCustomProvider.bind(this),deleteProvider:this._deleteCustomProvider.bind(this)}}async signOut(e,t=Xe[0]){if(Xe.indexOf(t)<0)throw new Error(`@supabase/auth-js: Parameter scope must be one of ${Xe.join(", ")}`);try{return await k(this.fetch,"POST",`${this.url}/logout?scope=${t}`,{headers:this.headers,jwt:e,noResolveJson:!0}),{data:null,error:null}}catch(s){if(_(s))return{data:null,error:s};throw s}}async inviteUserByEmail(e,t={}){try{return await k(this.fetch,"POST",`${this.url}/invite`,{body:{email:e,data:t.data},headers:this.headers,redirectTo:t.redirectTo,xform:J})}catch(s){if(_(s))return{data:{user:null},error:s};throw s}}async generateLink(e){try{const{options:t}=e,s=Ne(e,["options"]),r=Object.assign(Object.assign({},s),t);return"newEmail"in s&&(r.new_email=s?.newEmail,delete r.newEmail),await k(this.fetch,"POST",`${this.url}/admin/generate_link`,{body:r,headers:this.headers,xform:zr,redirectTo:t?.redirectTo})}catch(t){if(_(t))return{data:{properties:null,user:null},error:t};throw t}}async createUser(e){try{return await k(this.fetch,"POST",`${this.url}/admin/users`,{body:e,headers:this.headers,xform:J})}catch(t){if(_(t))return{data:{user:null},error:t};throw t}}async listUsers(e){var t,s,r,n,a,o,c;try{const l={nextPage:null,lastPage:0,total:0},u=await k(this.fetch,"GET",`${this.url}/admin/users`,{headers:this.headers,noResolveJson:!0,query:{page:(s=(t=e?.page)===null||t===void 0?void 0:t.toString())!==null&&s!==void 0?s:"",per_page:(n=(r=e?.perPage)===null||r===void 0?void 0:r.toString())!==null&&n!==void 0?n:""},xform:It});if(u.error)throw u.error;const p=await u.json(),m=(a=u.headers.get("x-total-count"))!==null&&a!==void 0?a:0,g=(c=(o=u.headers.get("link"))===null||o===void 0?void 0:o.split(","))!==null&&c!==void 0?c:[];return g.length>0&&(g.forEach(f=>{const v=parseInt(f.split(";")[0].split("=")[1].substring(0,1)),b=JSON.parse(f.split(";")[1].split("=")[1]);l[`${b}Page`]=v}),l.total=parseInt(m)),{data:Object.assign(Object.assign({},p),l),error:null}}catch(l){if(_(l))return{data:{users:[]},error:l};throw l}}async getUserById(e){ne(e);try{return await k(this.fetch,"GET",`${this.url}/admin/users/${e}`,{headers:this.headers,xform:J})}catch(t){if(_(t))return{data:{user:null},error:t};throw t}}async updateUserById(e,t){ne(e);try{return await k(this.fetch,"PUT",`${this.url}/admin/users/${e}`,{body:t,headers:this.headers,xform:J})}catch(s){if(_(s))return{data:{user:null},error:s};throw s}}async deleteUser(e,t=!1){ne(e);try{return await k(this.fetch,"DELETE",`${this.url}/admin/users/${e}`,{headers:this.headers,body:{should_soft_delete:t},xform:J})}catch(s){if(_(s))return{data:{user:null},error:s};throw s}}async _listFactors(e){ne(e.userId);try{const{data:t,error:s}=await k(this.fetch,"GET",`${this.url}/admin/users/${e.userId}/factors`,{headers:this.headers,xform:r=>({data:{factors:r},error:null})});return{data:t,error:s}}catch(t){if(_(t))return{data:null,error:t};throw t}}async _deleteFactor(e){ne(e.userId),ne(e.id);try{return{data:await k(this.fetch,"DELETE",`${this.url}/admin/users/${e.userId}/factors/${e.id}`,{headers:this.headers}),error:null}}catch(t){if(_(t))return{data:null,error:t};throw t}}async _listOAuthClients(e){var t,s,r,n,a,o,c;try{const l={nextPage:null,lastPage:0,total:0},u=await k(this.fetch,"GET",`${this.url}/admin/oauth/clients`,{headers:this.headers,noResolveJson:!0,query:{page:(s=(t=e?.page)===null||t===void 0?void 0:t.toString())!==null&&s!==void 0?s:"",per_page:(n=(r=e?.perPage)===null||r===void 0?void 0:r.toString())!==null&&n!==void 0?n:""},xform:It});if(u.error)throw u.error;const p=await u.json(),m=(a=u.headers.get("x-total-count"))!==null&&a!==void 0?a:0,g=(c=(o=u.headers.get("link"))===null||o===void 0?void 0:o.split(","))!==null&&c!==void 0?c:[];return g.length>0&&(g.forEach(f=>{const v=parseInt(f.split(";")[0].split("=")[1].substring(0,1)),b=JSON.parse(f.split(";")[1].split("=")[1]);l[`${b}Page`]=v}),l.total=parseInt(m)),{data:Object.assign(Object.assign({},p),l),error:null}}catch(l){if(_(l))return{data:{clients:[]},error:l};throw l}}async _createOAuthClient(e){try{return await k(this.fetch,"POST",`${this.url}/admin/oauth/clients`,{body:e,headers:this.headers,xform:t=>({data:t,error:null})})}catch(t){if(_(t))return{data:null,error:t};throw t}}async _getOAuthClient(e){try{return await k(this.fetch,"GET",`${this.url}/admin/oauth/clients/${e}`,{headers:this.headers,xform:t=>({data:t,error:null})})}catch(t){if(_(t))return{data:null,error:t};throw t}}async _updateOAuthClient(e,t){try{return await k(this.fetch,"PUT",`${this.url}/admin/oauth/clients/${e}`,{body:t,headers:this.headers,xform:s=>({data:s,error:null})})}catch(s){if(_(s))return{data:null,error:s};throw s}}async _deleteOAuthClient(e){try{return await k(this.fetch,"DELETE",`${this.url}/admin/oauth/clients/${e}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(t){if(_(t))return{data:null,error:t};throw t}}async _regenerateOAuthClientSecret(e){try{return await k(this.fetch,"POST",`${this.url}/admin/oauth/clients/${e}/regenerate_secret`,{headers:this.headers,xform:t=>({data:t,error:null})})}catch(t){if(_(t))return{data:null,error:t};throw t}}async _listCustomProviders(e){try{const t={};return e?.type&&(t.type=e.type),await k(this.fetch,"GET",`${this.url}/admin/custom-providers`,{headers:this.headers,query:t,xform:s=>{var r;return{data:{providers:(r=s?.providers)!==null&&r!==void 0?r:[]},error:null}}})}catch(t){if(_(t))return{data:{providers:[]},error:t};throw t}}async _createCustomProvider(e){try{return await k(this.fetch,"POST",`${this.url}/admin/custom-providers`,{body:e,headers:this.headers,xform:t=>({data:t,error:null})})}catch(t){if(_(t))return{data:null,error:t};throw t}}async _getCustomProvider(e){try{return await k(this.fetch,"GET",`${this.url}/admin/custom-providers/${e}`,{headers:this.headers,xform:t=>({data:t,error:null})})}catch(t){if(_(t))return{data:null,error:t};throw t}}async _updateCustomProvider(e,t){try{return await k(this.fetch,"PUT",`${this.url}/admin/custom-providers/${e}`,{body:t,headers:this.headers,xform:s=>({data:s,error:null})})}catch(s){if(_(s))return{data:null,error:s};throw s}}async _deleteCustomProvider(e){try{return await k(this.fetch,"DELETE",`${this.url}/admin/custom-providers/${e}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(t){if(_(t))return{data:null,error:t};throw t}}}function Lt(i={}){return{getItem:e=>i[e]||null,setItem:(e,t)=>{i[e]=t},removeItem:e=>{delete i[e]}}}const H={debug:!!(globalThis&&Zt()&&globalThis.localStorage&&globalThis.localStorage.getItem("supabase.gotrue-js.locks.debug")==="true")};class ts extends Error{constructor(e){super(e),this.isAcquireTimeout=!0}}class Kr extends ts{}async function Jr(i,e,t){H.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire lock",i,e);const s=new globalThis.AbortController;e>0&&setTimeout(()=>{s.abort(),H.debug&&console.log("@supabase/gotrue-js: navigatorLock acquire timed out",i)},e),await Promise.resolve();try{return await globalThis.navigator.locks.request(i,e===0?{mode:"exclusive",ifAvailable:!0}:{mode:"exclusive",signal:s.signal},async r=>{if(r){H.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquired",i,r.name);try{return await t()}finally{H.debug&&console.log("@supabase/gotrue-js: navigatorLock: released",i,r.name)}}else{if(e===0)throw H.debug&&console.log("@supabase/gotrue-js: navigatorLock: not immediately available",i),new Kr(`Acquiring an exclusive Navigator LockManager lock "${i}" immediately failed`);if(H.debug)try{const n=await globalThis.navigator.locks.query();console.log("@supabase/gotrue-js: Navigator LockManager state",JSON.stringify(n,null,"  "))}catch(n){console.warn("@supabase/gotrue-js: Error when querying Navigator LockManager state",n)}return console.warn("@supabase/gotrue-js: Navigator LockManager returned a null lock when using #request without ifAvailable set to true, it appears this browser is not following the LockManager spec https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request"),await t()}})}catch(r){if(r?.name==="AbortError"&&e>0)return H.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire timeout, recovering by stealing lock",i),console.warn(`@supabase/gotrue-js: Lock "${i}" was not released within ${e}ms. This may indicate an orphaned lock from a component unmount (e.g., React Strict Mode). Forcefully acquiring the lock to recover.`),await Promise.resolve().then(()=>globalThis.navigator.locks.request(i,{mode:"exclusive",steal:!0},async n=>{if(n){H.debug&&console.log("@supabase/gotrue-js: navigatorLock: recovered (stolen)",i,n.name);try{return await t()}finally{H.debug&&console.log("@supabase/gotrue-js: navigatorLock: released (stolen)",i,n.name)}}else return console.warn("@supabase/gotrue-js: Navigator LockManager returned null lock even with steal: true"),await t()}));throw r}}function Yr(){if(typeof globalThis!="object")try{Object.defineProperty(Object.prototype,"__magic__",{get:function(){return this},configurable:!0}),__magic__.globalThis=__magic__,delete Object.prototype.__magic__}catch{typeof self<"u"&&(self.globalThis=self)}}function ss(i){if(!/^0x[a-fA-F0-9]{40}$/.test(i))throw new Error(`@supabase/auth-js: Address "${i}" is invalid.`);return i.toLowerCase()}function Xr(i){return parseInt(i,16)}function Qr(i){const e=new TextEncoder().encode(i);return"0x"+Array.from(e,s=>s.toString(16).padStart(2,"0")).join("")}function Zr(i){var e;const{chainId:t,domain:s,expirationTime:r,issuedAt:n=new Date,nonce:a,notBefore:o,requestId:c,resources:l,scheme:u,uri:p,version:m}=i;{if(!Number.isInteger(t))throw new Error(`@supabase/auth-js: Invalid SIWE message field "chainId". Chain ID must be a EIP-155 chain ID. Provided value: ${t}`);if(!s)throw new Error('@supabase/auth-js: Invalid SIWE message field "domain". Domain must be provided.');if(a&&a.length<8)throw new Error(`@supabase/auth-js: Invalid SIWE message field "nonce". Nonce must be at least 8 characters. Provided value: ${a}`);if(!p)throw new Error('@supabase/auth-js: Invalid SIWE message field "uri". URI must be provided.');if(m!=="1")throw new Error(`@supabase/auth-js: Invalid SIWE message field "version". Version must be '1'. Provided value: ${m}`);if(!((e=i.statement)===null||e===void 0)&&e.includes(`
`))throw new Error(`@supabase/auth-js: Invalid SIWE message field "statement". Statement must not include '\\n'. Provided value: ${i.statement}`)}const g=ss(i.address),f=u?`${u}://${s}`:s,v=i.statement?`${i.statement}
`:"",b=`${f} wants you to sign in with your Ethereum account:
${g}

${v}`;let y=`URI: ${p}
Version: ${m}
Chain ID: ${t}${a?`
Nonce: ${a}`:""}
Issued At: ${n.toISOString()}`;if(r&&(y+=`
Expiration Time: ${r.toISOString()}`),o&&(y+=`
Not Before: ${o.toISOString()}`),c&&(y+=`
Request ID: ${c}`),l){let E=`
Resources:`;for(const w of l){if(!w||typeof w!="string")throw new Error(`@supabase/auth-js: Invalid SIWE message field "resources". Every resource must be a valid string. Provided value: ${w}`);E+=`
- ${w}`}y+=E}return`${b}
${y}`}class C extends Error{constructor({message:e,code:t,cause:s,name:r}){var n;super(e,{cause:s}),this.__isWebAuthnError=!0,this.name=(n=r??(s instanceof Error?s.name:void 0))!==null&&n!==void 0?n:"Unknown Error",this.code=t}}class De extends C{constructor(e,t){super({code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:t,message:e}),this.name="WebAuthnUnknownError",this.originalError=t}}function ei({error:i,options:e}){var t,s,r;const{publicKey:n}=e;if(!n)throw Error("options was missing required publicKey property");if(i.name==="AbortError"){if(e.signal instanceof AbortSignal)return new C({message:"Registration ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:i})}else if(i.name==="ConstraintError"){if(((t=n.authenticatorSelection)===null||t===void 0?void 0:t.requireResidentKey)===!0)return new C({message:"Discoverable credentials were required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT",cause:i});if(e.mediation==="conditional"&&((s=n.authenticatorSelection)===null||s===void 0?void 0:s.userVerification)==="required")return new C({message:"User verification was required during automatic registration but it could not be performed",code:"ERROR_AUTO_REGISTER_USER_VERIFICATION_FAILURE",cause:i});if(((r=n.authenticatorSelection)===null||r===void 0?void 0:r.userVerification)==="required")return new C({message:"User verification was required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",cause:i})}else{if(i.name==="InvalidStateError")return new C({message:"The authenticator was previously registered",code:"ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",cause:i});if(i.name==="NotAllowedError")return new C({message:i.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:i});if(i.name==="NotSupportedError")return n.pubKeyCredParams.filter(o=>o.type==="public-key").length===0?new C({message:'No entry in pubKeyCredParams was of type "public-key"',code:"ERROR_MALFORMED_PUBKEYCREDPARAMS",cause:i}):new C({message:"No available authenticator supported any of the specified pubKeyCredParams algorithms",code:"ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",cause:i});if(i.name==="SecurityError"){const a=window.location.hostname;if(rs(a)){if(n.rp.id!==a)return new C({message:`The RP ID "${n.rp.id}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:i})}else return new C({message:`${window.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:i})}else if(i.name==="TypeError"){if(n.user.id.byteLength<1||n.user.id.byteLength>64)return new C({message:"User ID was not between 1 and 64 characters",code:"ERROR_INVALID_USER_ID_LENGTH",cause:i})}else if(i.name==="UnknownError")return new C({message:"The authenticator was unable to process the specified options, or could not create a new credential",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:i})}return new C({message:"a Non-Webauthn related error has occurred",code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:i})}function ti({error:i,options:e}){const{publicKey:t}=e;if(!t)throw Error("options was missing required publicKey property");if(i.name==="AbortError"){if(e.signal instanceof AbortSignal)return new C({message:"Authentication ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:i})}else{if(i.name==="NotAllowedError")return new C({message:i.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:i});if(i.name==="SecurityError"){const s=window.location.hostname;if(rs(s)){if(t.rpId!==s)return new C({message:`The RP ID "${t.rpId}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:i})}else return new C({message:`${window.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:i})}else if(i.name==="UnknownError")return new C({message:"The authenticator was unable to process the specified options, or could not create a new assertion signature",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:i})}return new C({message:"a Non-Webauthn related error has occurred",code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:i})}class si{createNewAbortSignal(){if(this.controller){const t=new Error("Cancelling existing WebAuthn API call for new one");t.name="AbortError",this.controller.abort(t)}const e=new AbortController;return this.controller=e,e.signal}cancelCeremony(){if(this.controller){const e=new Error("Manually cancelling existing WebAuthn API call");e.name="AbortError",this.controller.abort(e),this.controller=void 0}}}const ri=new si;function ii(i){if(!i)throw new Error("Credential creation options are required");if(typeof PublicKeyCredential<"u"&&"parseCreationOptionsFromJSON"in PublicKeyCredential&&typeof PublicKeyCredential.parseCreationOptionsFromJSON=="function")return PublicKeyCredential.parseCreationOptionsFromJSON(i);const{challenge:e,user:t,excludeCredentials:s}=i,r=Ne(i,["challenge","user","excludeCredentials"]),n=he(e).buffer,a=Object.assign(Object.assign({},t),{id:he(t.id).buffer}),o=Object.assign(Object.assign({},r),{challenge:n,user:a});if(s&&s.length>0){o.excludeCredentials=new Array(s.length);for(let c=0;c<s.length;c++){const l=s[c];o.excludeCredentials[c]=Object.assign(Object.assign({},l),{id:he(l.id).buffer,type:l.type||"public-key",transports:l.transports})}}return o}function ni(i){if(!i)throw new Error("Credential request options are required");if(typeof PublicKeyCredential<"u"&&"parseRequestOptionsFromJSON"in PublicKeyCredential&&typeof PublicKeyCredential.parseRequestOptionsFromJSON=="function")return PublicKeyCredential.parseRequestOptionsFromJSON(i);const{challenge:e,allowCredentials:t}=i,s=Ne(i,["challenge","allowCredentials"]),r=he(e).buffer,n=Object.assign(Object.assign({},s),{challenge:r});if(t&&t.length>0){n.allowCredentials=new Array(t.length);for(let a=0;a<t.length;a++){const o=t[a];n.allowCredentials[a]=Object.assign(Object.assign({},o),{id:he(o.id).buffer,type:o.type||"public-key",transports:o.transports})}}return n}function ai(i){var e;if("toJSON"in i&&typeof i.toJSON=="function")return i.toJSON();const t=i;return{id:i.id,rawId:i.id,response:{attestationObject:te(new Uint8Array(i.response.attestationObject)),clientDataJSON:te(new Uint8Array(i.response.clientDataJSON))},type:"public-key",clientExtensionResults:i.getClientExtensionResults(),authenticatorAttachment:(e=t.authenticatorAttachment)!==null&&e!==void 0?e:void 0}}function oi(i){var e;if("toJSON"in i&&typeof i.toJSON=="function")return i.toJSON();const t=i,s=i.getClientExtensionResults(),r=i.response;return{id:i.id,rawId:i.id,response:{authenticatorData:te(new Uint8Array(r.authenticatorData)),clientDataJSON:te(new Uint8Array(r.clientDataJSON)),signature:te(new Uint8Array(r.signature)),userHandle:r.userHandle?te(new Uint8Array(r.userHandle)):void 0},type:"public-key",clientExtensionResults:s,authenticatorAttachment:(e=t.authenticatorAttachment)!==null&&e!==void 0?e:void 0}}function rs(i){return i==="localhost"||/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i.test(i)}function Mt(){var i,e;return!!(j()&&"PublicKeyCredential"in window&&window.PublicKeyCredential&&"credentials"in navigator&&typeof((i=navigator?.credentials)===null||i===void 0?void 0:i.create)=="function"&&typeof((e=navigator?.credentials)===null||e===void 0?void 0:e.get)=="function")}async function ci(i){try{const e=await navigator.credentials.create(i);return e?e instanceof PublicKeyCredential?{data:e,error:null}:{data:null,error:new De("Browser returned unexpected credential type",e)}:{data:null,error:new De("Empty credential response",e)}}catch(e){return{data:null,error:ei({error:e,options:i})}}}async function li(i){try{const e=await navigator.credentials.get(i);return e?e instanceof PublicKeyCredential?{data:e,error:null}:{data:null,error:new De("Browser returned unexpected credential type",e)}:{data:null,error:new De("Empty credential response",e)}}catch(e){return{data:null,error:ti({error:e,options:i})}}}const di={hints:["security-key"],authenticatorSelection:{authenticatorAttachment:"cross-platform",requireResidentKey:!1,userVerification:"preferred",residentKey:"discouraged"},attestation:"direct"},ui={userVerification:"preferred",hints:["security-key"],attestation:"direct"};function qe(...i){const e=r=>r!==null&&typeof r=="object"&&!Array.isArray(r),t=r=>r instanceof ArrayBuffer||ArrayBuffer.isView(r),s={};for(const r of i)if(r)for(const n in r){const a=r[n];if(a!==void 0)if(Array.isArray(a))s[n]=a;else if(t(a))s[n]=a;else if(e(a)){const o=s[n];e(o)?s[n]=qe(o,a):s[n]=qe(a)}else s[n]=a}return s}function hi(i,e){return qe(di,i,e||{})}function pi(i,e){return qe(ui,i,e||{})}class mi{constructor(e){this.client=e,this.enroll=this._enroll.bind(this),this.challenge=this._challenge.bind(this),this.verify=this._verify.bind(this),this.authenticate=this._authenticate.bind(this),this.register=this._register.bind(this)}async _enroll(e){return this.client.mfa.enroll(Object.assign(Object.assign({},e),{factorType:"webauthn"}))}async _challenge({factorId:e,webauthn:t,friendlyName:s,signal:r},n){var a;try{const{data:o,error:c}=await this.client.mfa.challenge({factorId:e,webauthn:t});if(!o)return{data:null,error:c};const l=r??ri.createNewAbortSignal();if(o.webauthn.type==="create"){const{user:u}=o.webauthn.credential_options.publicKey;if(!u.name){const p=s;if(p)u.name=`${u.id}:${p}`;else{const g=(await this.client.getUser()).data.user,f=((a=g?.user_metadata)===null||a===void 0?void 0:a.name)||g?.email||g?.id||"User";u.name=`${u.id}:${f}`}}u.displayName||(u.displayName=u.name)}switch(o.webauthn.type){case"create":{const u=hi(o.webauthn.credential_options.publicKey,n?.create),{data:p,error:m}=await ci({publicKey:u,signal:l});return p?{data:{factorId:e,challengeId:o.id,webauthn:{type:o.webauthn.type,credential_response:p}},error:null}:{data:null,error:m}}case"request":{const u=pi(o.webauthn.credential_options.publicKey,n?.request),{data:p,error:m}=await li(Object.assign(Object.assign({},o.webauthn.credential_options),{publicKey:u,signal:l}));return p?{data:{factorId:e,challengeId:o.id,webauthn:{type:o.webauthn.type,credential_response:p}},error:null}:{data:null,error:m}}}}catch(o){return _(o)?{data:null,error:o}:{data:null,error:new ee("Unexpected error in challenge",o)}}}async _verify({challengeId:e,factorId:t,webauthn:s}){return this.client.mfa.verify({factorId:t,challengeId:e,webauthn:s})}async _authenticate({factorId:e,webauthn:{rpId:t=typeof window<"u"?window.location.hostname:void 0,rpOrigins:s=typeof window<"u"?[window.location.origin]:void 0,signal:r}={}},n){if(!t)return{data:null,error:new Se("rpId is required for WebAuthn authentication")};try{if(!Mt())return{data:null,error:new ee("Browser does not support WebAuthn",null)};const{data:a,error:o}=await this.challenge({factorId:e,webauthn:{rpId:t,rpOrigins:s},signal:r},{request:n});if(!a)return{data:null,error:o};const{webauthn:c}=a;return this._verify({factorId:e,challengeId:a.challengeId,webauthn:{type:c.type,rpId:t,rpOrigins:s,credential_response:c.credential_response}})}catch(a){return _(a)?{data:null,error:a}:{data:null,error:new ee("Unexpected error in authenticate",a)}}}async _register({friendlyName:e,webauthn:{rpId:t=typeof window<"u"?window.location.hostname:void 0,rpOrigins:s=typeof window<"u"?[window.location.origin]:void 0,signal:r}={}},n){if(!t)return{data:null,error:new Se("rpId is required for WebAuthn registration")};try{if(!Mt())return{data:null,error:new ee("Browser does not support WebAuthn",null)};const{data:a,error:o}=await this._enroll({friendlyName:e});if(!a)return await this.client.mfa.listFactors().then(u=>{var p;return(p=u.data)===null||p===void 0?void 0:p.all.find(m=>m.factor_type==="webauthn"&&m.friendly_name===e&&m.status!=="unverified")}).then(u=>u?this.client.mfa.unenroll({factorId:u?.id}):void 0),{data:null,error:o};const{data:c,error:l}=await this._challenge({factorId:a.id,friendlyName:a.friendly_name,webauthn:{rpId:t,rpOrigins:s},signal:r},{create:n});return c?this._verify({factorId:a.id,challengeId:c.challengeId,webauthn:{rpId:t,rpOrigins:s,type:c.webauthn.type,credential_response:c.webauthn.credential_response}}):{data:null,error:l}}catch(a){return _(a)?{data:null,error:a}:{data:null,error:new ee("Unexpected error in register",a)}}}}Yr();const gi={url:ur,storageKey:hr,autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,headers:pr,flowType:"implicit",debug:!1,hasCustomAuthorizationHeader:!1,throwOnError:!1,lockAcquireTimeout:5e3,skipAutoInitialize:!1};async function Ot(i,e,t){return await t()}const ae={};class $e{get jwks(){var e,t;return(t=(e=ae[this.storageKey])===null||e===void 0?void 0:e.jwks)!==null&&t!==void 0?t:{keys:[]}}set jwks(e){ae[this.storageKey]=Object.assign(Object.assign({},ae[this.storageKey]),{jwks:e})}get jwks_cached_at(){var e,t;return(t=(e=ae[this.storageKey])===null||e===void 0?void 0:e.cachedAt)!==null&&t!==void 0?t:Number.MIN_SAFE_INTEGER}set jwks_cached_at(e){ae[this.storageKey]=Object.assign(Object.assign({},ae[this.storageKey]),{cachedAt:e})}constructor(e){var t,s,r;this.userStorage=null,this.memoryStorage=null,this.stateChangeEmitters=new Map,this.autoRefreshTicker=null,this.autoRefreshTickTimeout=null,this.visibilityChangedCallback=null,this.refreshingDeferred=null,this.initializePromise=null,this.detectSessionInUrl=!0,this.hasCustomAuthorizationHeader=!1,this.suppressGetSessionWarning=!1,this.lockAcquired=!1,this.pendingInLock=[],this.broadcastChannel=null,this.logger=console.log;const n=Object.assign(Object.assign({},gi),e);if(this.storageKey=n.storageKey,this.instanceID=(t=$e.nextInstanceID[this.storageKey])!==null&&t!==void 0?t:0,$e.nextInstanceID[this.storageKey]=this.instanceID+1,this.logDebugMessages=!!n.debug,typeof n.debug=="function"&&(this.logger=n.debug),this.instanceID>0&&j()){const a=`${this._logPrefix()} Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.`;console.warn(a),this.logDebugMessages&&console.trace(a)}if(this.persistSession=n.persistSession,this.autoRefreshToken=n.autoRefreshToken,this.admin=new Gr({url:n.url,headers:n.headers,fetch:n.fetch}),this.url=n.url,this.headers=n.headers,this.fetch=es(n.fetch),this.lock=n.lock||Ot,this.detectSessionInUrl=n.detectSessionInUrl,this.flowType=n.flowType,this.hasCustomAuthorizationHeader=n.hasCustomAuthorizationHeader,this.throwOnError=n.throwOnError,this.lockAcquireTimeout=n.lockAcquireTimeout,n.lock?this.lock=n.lock:this.persistSession&&j()&&(!((s=globalThis?.navigator)===null||s===void 0)&&s.locks)?this.lock=Jr:this.lock=Ot,this.jwks||(this.jwks={keys:[]},this.jwks_cached_at=Number.MIN_SAFE_INTEGER),this.mfa={verify:this._verify.bind(this),enroll:this._enroll.bind(this),unenroll:this._unenroll.bind(this),challenge:this._challenge.bind(this),listFactors:this._listFactors.bind(this),challengeAndVerify:this._challengeAndVerify.bind(this),getAuthenticatorAssuranceLevel:this._getAuthenticatorAssuranceLevel.bind(this),webauthn:new mi(this)},this.oauth={getAuthorizationDetails:this._getAuthorizationDetails.bind(this),approveAuthorization:this._approveAuthorization.bind(this),denyAuthorization:this._denyAuthorization.bind(this),listGrants:this._listOAuthGrants.bind(this),revokeGrant:this._revokeOAuthGrant.bind(this)},this.persistSession?(n.storage?this.storage=n.storage:Zt()?this.storage=globalThis.localStorage:(this.memoryStorage={},this.storage=Lt(this.memoryStorage)),n.userStorage&&(this.userStorage=n.userStorage)):(this.memoryStorage={},this.storage=Lt(this.memoryStorage)),j()&&globalThis.BroadcastChannel&&this.persistSession&&this.storageKey){try{this.broadcastChannel=new globalThis.BroadcastChannel(this.storageKey)}catch(a){console.error("Failed to create a new BroadcastChannel, multi-tab state changes will not be available",a)}(r=this.broadcastChannel)===null||r===void 0||r.addEventListener("message",async a=>{this._debug("received broadcast notification from other tab or client",a);try{await this._notifyAllSubscribers(a.data.event,a.data.session,!1)}catch(o){this._debug("#broadcastChannel","error",o)}})}n.skipAutoInitialize||this.initialize().catch(a=>{this._debug("#initialize()","error",a)})}isThrowOnErrorEnabled(){return this.throwOnError}_returnResult(e){if(this.throwOnError&&e&&e.error)throw e.error;return e}_logPrefix(){return`GoTrueClient@${this.storageKey}:${this.instanceID} (${Yt}) ${new Date().toISOString()}`}_debug(...e){return this.logDebugMessages&&this.logger(this._logPrefix(),...e),this}async initialize(){return this.initializePromise?await this.initializePromise:(this.initializePromise=(async()=>await this._acquireLock(this.lockAcquireTimeout,async()=>await this._initialize()))(),await this.initializePromise)}async _initialize(){var e;try{let t={},s="none";if(j()&&(t=xr(window.location.href),this._isImplicitGrantCallback(t)?s="implicit":await this._isPKCECallback(t)&&(s="pkce")),j()&&this.detectSessionInUrl&&s!=="none"){const{data:r,error:n}=await this._getSessionFromURL(t,s);if(n){if(this._debug("#_initialize()","error detecting session from URL",n),br(n)){const c=(e=n.details)===null||e===void 0?void 0:e.code;if(c==="identity_already_exists"||c==="identity_not_found"||c==="single_identity_not_deletable")return{error:n}}return{error:n}}const{session:a,redirectType:o}=r;return this._debug("#_initialize()","detected session in URL",a,"redirect type",o),await this._saveSession(a),setTimeout(async()=>{o==="recovery"?await this._notifyAllSubscribers("PASSWORD_RECOVERY",a):await this._notifyAllSubscribers("SIGNED_IN",a)},0),{error:null}}return await this._recoverAndRefresh(),{error:null}}catch(t){return _(t)?this._returnResult({error:t}):this._returnResult({error:new ee("Unexpected error during initialization",t)})}finally{await this._handleVisibilityChange(),this._debug("#_initialize()","end")}}async signInAnonymously(e){var t,s,r;try{const n=await k(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{data:(s=(t=e?.options)===null||t===void 0?void 0:t.data)!==null&&s!==void 0?s:{},gotrue_meta_security:{captcha_token:(r=e?.options)===null||r===void 0?void 0:r.captchaToken}},xform:D}),{data:a,error:o}=n;if(o||!a)return this._returnResult({data:{user:null,session:null},error:o});const c=a.session,l=a.user;return a.session&&(await this._saveSession(a.session),await this._notifyAllSubscribers("SIGNED_IN",c)),this._returnResult({data:{user:l,session:c},error:null})}catch(n){if(_(n))return this._returnResult({data:{user:null,session:null},error:n});throw n}}async signUp(e){var t,s,r;try{let n;if("email"in e){const{email:u,password:p,options:m}=e;let g=null,f=null;this.flowType==="pkce"&&([g,f]=await ie(this.storage,this.storageKey)),n=await k(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,redirectTo:m?.emailRedirectTo,body:{email:u,password:p,data:(t=m?.data)!==null&&t!==void 0?t:{},gotrue_meta_security:{captcha_token:m?.captchaToken},code_challenge:g,code_challenge_method:f},xform:D})}else if("phone"in e){const{phone:u,password:p,options:m}=e;n=await k(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{phone:u,password:p,data:(s=m?.data)!==null&&s!==void 0?s:{},channel:(r=m?.channel)!==null&&r!==void 0?r:"sms",gotrue_meta_security:{captcha_token:m?.captchaToken}},xform:D})}else throw new Le("You must provide either an email or phone number and a password");const{data:a,error:o}=n;if(o||!a)return await O(this.storage,`${this.storageKey}-code-verifier`),this._returnResult({data:{user:null,session:null},error:o});const c=a.session,l=a.user;return a.session&&(await this._saveSession(a.session),await this._notifyAllSubscribers("SIGNED_IN",c)),this._returnResult({data:{user:l,session:c},error:null})}catch(n){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(n))return this._returnResult({data:{user:null,session:null},error:n});throw n}}async signInWithPassword(e){try{let t;if("email"in e){const{email:n,password:a,options:o}=e;t=await k(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{email:n,password:a,gotrue_meta_security:{captcha_token:o?.captchaToken}},xform:Pt})}else if("phone"in e){const{phone:n,password:a,options:o}=e;t=await k(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{phone:n,password:a,gotrue_meta_security:{captcha_token:o?.captchaToken}},xform:Pt})}else throw new Le("You must provide either an email or phone number and a password");const{data:s,error:r}=t;if(r)return this._returnResult({data:{user:null,session:null},error:r});if(!s||!s.session||!s.user){const n=new re;return this._returnResult({data:{user:null,session:null},error:n})}return s.session&&(await this._saveSession(s.session),await this._notifyAllSubscribers("SIGNED_IN",s.session)),this._returnResult({data:Object.assign({user:s.user,session:s.session},s.weak_password?{weakPassword:s.weak_password}:null),error:r})}catch(t){if(_(t))return this._returnResult({data:{user:null,session:null},error:t});throw t}}async signInWithOAuth(e){var t,s,r,n;return await this._handleProviderSignIn(e.provider,{redirectTo:(t=e.options)===null||t===void 0?void 0:t.redirectTo,scopes:(s=e.options)===null||s===void 0?void 0:s.scopes,queryParams:(r=e.options)===null||r===void 0?void 0:r.queryParams,skipBrowserRedirect:(n=e.options)===null||n===void 0?void 0:n.skipBrowserRedirect})}async exchangeCodeForSession(e){return await this.initializePromise,this._acquireLock(this.lockAcquireTimeout,async()=>this._exchangeCodeForSession(e))}async signInWithWeb3(e){const{chain:t}=e;switch(t){case"ethereum":return await this.signInWithEthereum(e);case"solana":return await this.signInWithSolana(e);default:throw new Error(`@supabase/auth-js: Unsupported chain "${t}"`)}}async signInWithEthereum(e){var t,s,r,n,a,o,c,l,u,p,m;let g,f;if("message"in e)g=e.message,f=e.signature;else{const{chain:v,wallet:b,statement:y,options:E}=e;let w;if(j())if(typeof b=="object")w=b;else{const V=window;if("ethereum"in V&&typeof V.ethereum=="object"&&"request"in V.ethereum&&typeof V.ethereum.request=="function")w=V.ethereum;else throw new Error("@supabase/auth-js: No compatible Ethereum wallet interface on the window object (window.ethereum) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'ethereum', wallet: resolvedUserWallet }) instead.")}else{if(typeof b!="object"||!E?.url)throw new Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");w=b}const S=new URL((t=E?.url)!==null&&t!==void 0?t:window.location.href),P=await w.request({method:"eth_requestAccounts"}).then(V=>V).catch(()=>{throw new Error("@supabase/auth-js: Wallet method eth_requestAccounts is missing or invalid")});if(!P||P.length===0)throw new Error("@supabase/auth-js: No accounts available. Please ensure the wallet is connected.");const $=ss(P[0]);let I=(s=E?.signInWithEthereum)===null||s===void 0?void 0:s.chainId;if(!I){const V=await w.request({method:"eth_chainId"});I=Xr(V)}const G={domain:S.host,address:$,statement:y,uri:S.href,version:"1",chainId:I,nonce:(r=E?.signInWithEthereum)===null||r===void 0?void 0:r.nonce,issuedAt:(a=(n=E?.signInWithEthereum)===null||n===void 0?void 0:n.issuedAt)!==null&&a!==void 0?a:new Date,expirationTime:(o=E?.signInWithEthereum)===null||o===void 0?void 0:o.expirationTime,notBefore:(c=E?.signInWithEthereum)===null||c===void 0?void 0:c.notBefore,requestId:(l=E?.signInWithEthereum)===null||l===void 0?void 0:l.requestId,resources:(u=E?.signInWithEthereum)===null||u===void 0?void 0:u.resources};g=Zr(G),f=await w.request({method:"personal_sign",params:[Qr(g),$]})}try{const{data:v,error:b}=await k(this.fetch,"POST",`${this.url}/token?grant_type=web3`,{headers:this.headers,body:Object.assign({chain:"ethereum",message:g,signature:f},!((p=e.options)===null||p===void 0)&&p.captchaToken?{gotrue_meta_security:{captcha_token:(m=e.options)===null||m===void 0?void 0:m.captchaToken}}:null),xform:D});if(b)throw b;if(!v||!v.session||!v.user){const y=new re;return this._returnResult({data:{user:null,session:null},error:y})}return v.session&&(await this._saveSession(v.session),await this._notifyAllSubscribers("SIGNED_IN",v.session)),this._returnResult({data:Object.assign({},v),error:b})}catch(v){if(_(v))return this._returnResult({data:{user:null,session:null},error:v});throw v}}async signInWithSolana(e){var t,s,r,n,a,o,c,l,u,p,m,g;let f,v;if("message"in e)f=e.message,v=e.signature;else{const{chain:b,wallet:y,statement:E,options:w}=e;let S;if(j())if(typeof y=="object")S=y;else{const $=window;if("solana"in $&&typeof $.solana=="object"&&("signIn"in $.solana&&typeof $.solana.signIn=="function"||"signMessage"in $.solana&&typeof $.solana.signMessage=="function"))S=$.solana;else throw new Error("@supabase/auth-js: No compatible Solana wallet interface on the window object (window.solana) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'solana', wallet: resolvedUserWallet }) instead.")}else{if(typeof y!="object"||!w?.url)throw new Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");S=y}const P=new URL((t=w?.url)!==null&&t!==void 0?t:window.location.href);if("signIn"in S&&S.signIn){const $=await S.signIn(Object.assign(Object.assign(Object.assign({issuedAt:new Date().toISOString()},w?.signInWithSolana),{version:"1",domain:P.host,uri:P.href}),E?{statement:E}:null));let I;if(Array.isArray($)&&$[0]&&typeof $[0]=="object")I=$[0];else if($&&typeof $=="object"&&"signedMessage"in $&&"signature"in $)I=$;else throw new Error("@supabase/auth-js: Wallet method signIn() returned unrecognized value");if("signedMessage"in I&&"signature"in I&&(typeof I.signedMessage=="string"||I.signedMessage instanceof Uint8Array)&&I.signature instanceof Uint8Array)f=typeof I.signedMessage=="string"?I.signedMessage:new TextDecoder().decode(I.signedMessage),v=I.signature;else throw new Error("@supabase/auth-js: Wallet method signIn() API returned object without signedMessage and signature fields")}else{if(!("signMessage"in S)||typeof S.signMessage!="function"||!("publicKey"in S)||typeof S!="object"||!S.publicKey||!("toBase58"in S.publicKey)||typeof S.publicKey.toBase58!="function")throw new Error("@supabase/auth-js: Wallet does not have a compatible signMessage() and publicKey.toBase58() API");f=[`${P.host} wants you to sign in with your Solana account:`,S.publicKey.toBase58(),...E?["",E,""]:[""],"Version: 1",`URI: ${P.href}`,`Issued At: ${(r=(s=w?.signInWithSolana)===null||s===void 0?void 0:s.issuedAt)!==null&&r!==void 0?r:new Date().toISOString()}`,...!((n=w?.signInWithSolana)===null||n===void 0)&&n.notBefore?[`Not Before: ${w.signInWithSolana.notBefore}`]:[],...!((a=w?.signInWithSolana)===null||a===void 0)&&a.expirationTime?[`Expiration Time: ${w.signInWithSolana.expirationTime}`]:[],...!((o=w?.signInWithSolana)===null||o===void 0)&&o.chainId?[`Chain ID: ${w.signInWithSolana.chainId}`]:[],...!((c=w?.signInWithSolana)===null||c===void 0)&&c.nonce?[`Nonce: ${w.signInWithSolana.nonce}`]:[],...!((l=w?.signInWithSolana)===null||l===void 0)&&l.requestId?[`Request ID: ${w.signInWithSolana.requestId}`]:[],...!((p=(u=w?.signInWithSolana)===null||u===void 0?void 0:u.resources)===null||p===void 0)&&p.length?["Resources",...w.signInWithSolana.resources.map(I=>`- ${I}`)]:[]].join(`
`);const $=await S.signMessage(new TextEncoder().encode(f),"utf8");if(!$||!($ instanceof Uint8Array))throw new Error("@supabase/auth-js: Wallet signMessage() API returned an recognized value");v=$}}try{const{data:b,error:y}=await k(this.fetch,"POST",`${this.url}/token?grant_type=web3`,{headers:this.headers,body:Object.assign({chain:"solana",message:f,signature:te(v)},!((m=e.options)===null||m===void 0)&&m.captchaToken?{gotrue_meta_security:{captcha_token:(g=e.options)===null||g===void 0?void 0:g.captchaToken}}:null),xform:D});if(y)throw y;if(!b||!b.session||!b.user){const E=new re;return this._returnResult({data:{user:null,session:null},error:E})}return b.session&&(await this._saveSession(b.session),await this._notifyAllSubscribers("SIGNED_IN",b.session)),this._returnResult({data:Object.assign({},b),error:y})}catch(b){if(_(b))return this._returnResult({data:{user:null,session:null},error:b});throw b}}async _exchangeCodeForSession(e){const t=await X(this.storage,`${this.storageKey}-code-verifier`),[s,r]=(t??"").split("/");try{if(!s&&this.flowType==="pkce")throw new wr;const{data:n,error:a}=await k(this.fetch,"POST",`${this.url}/token?grant_type=pkce`,{headers:this.headers,body:{auth_code:e,code_verifier:s},xform:D});if(await O(this.storage,`${this.storageKey}-code-verifier`),a)throw a;if(!n||!n.session||!n.user){const o=new re;return this._returnResult({data:{user:null,session:null,redirectType:null},error:o})}return n.session&&(await this._saveSession(n.session),await this._notifyAllSubscribers("SIGNED_IN",n.session)),this._returnResult({data:Object.assign(Object.assign({},n),{redirectType:r??null}),error:a})}catch(n){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(n))return this._returnResult({data:{user:null,session:null,redirectType:null},error:n});throw n}}async signInWithIdToken(e){try{const{options:t,provider:s,token:r,access_token:n,nonce:a}=e,o=await k(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,body:{provider:s,id_token:r,access_token:n,nonce:a,gotrue_meta_security:{captcha_token:t?.captchaToken}},xform:D}),{data:c,error:l}=o;if(l)return this._returnResult({data:{user:null,session:null},error:l});if(!c||!c.session||!c.user){const u=new re;return this._returnResult({data:{user:null,session:null},error:u})}return c.session&&(await this._saveSession(c.session),await this._notifyAllSubscribers("SIGNED_IN",c.session)),this._returnResult({data:c,error:l})}catch(t){if(_(t))return this._returnResult({data:{user:null,session:null},error:t});throw t}}async signInWithOtp(e){var t,s,r,n,a;try{if("email"in e){const{email:o,options:c}=e;let l=null,u=null;this.flowType==="pkce"&&([l,u]=await ie(this.storage,this.storageKey));const{error:p}=await k(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{email:o,data:(t=c?.data)!==null&&t!==void 0?t:{},create_user:(s=c?.shouldCreateUser)!==null&&s!==void 0?s:!0,gotrue_meta_security:{captcha_token:c?.captchaToken},code_challenge:l,code_challenge_method:u},redirectTo:c?.emailRedirectTo});return this._returnResult({data:{user:null,session:null},error:p})}if("phone"in e){const{phone:o,options:c}=e,{data:l,error:u}=await k(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{phone:o,data:(r=c?.data)!==null&&r!==void 0?r:{},create_user:(n=c?.shouldCreateUser)!==null&&n!==void 0?n:!0,gotrue_meta_security:{captcha_token:c?.captchaToken},channel:(a=c?.channel)!==null&&a!==void 0?a:"sms"}});return this._returnResult({data:{user:null,session:null,messageId:l?.message_id},error:u})}throw new Le("You must provide either an email or phone number.")}catch(o){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(o))return this._returnResult({data:{user:null,session:null},error:o});throw o}}async verifyOtp(e){var t,s;try{let r,n;"options"in e&&(r=(t=e.options)===null||t===void 0?void 0:t.redirectTo,n=(s=e.options)===null||s===void 0?void 0:s.captchaToken);const{data:a,error:o}=await k(this.fetch,"POST",`${this.url}/verify`,{headers:this.headers,body:Object.assign(Object.assign({},e),{gotrue_meta_security:{captcha_token:n}}),redirectTo:r,xform:D});if(o)throw o;if(!a)throw new Error("An error occurred on token verification.");const c=a.session,l=a.user;return c?.access_token&&(await this._saveSession(c),await this._notifyAllSubscribers(e.type=="recovery"?"PASSWORD_RECOVERY":"SIGNED_IN",c)),this._returnResult({data:{user:l,session:c},error:null})}catch(r){if(_(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithSSO(e){var t,s,r,n,a;try{let o=null,c=null;this.flowType==="pkce"&&([o,c]=await ie(this.storage,this.storageKey));const l=await k(this.fetch,"POST",`${this.url}/sso`,{body:Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({},"providerId"in e?{provider_id:e.providerId}:null),"domain"in e?{domain:e.domain}:null),{redirect_to:(s=(t=e.options)===null||t===void 0?void 0:t.redirectTo)!==null&&s!==void 0?s:void 0}),!((r=e?.options)===null||r===void 0)&&r.captchaToken?{gotrue_meta_security:{captcha_token:e.options.captchaToken}}:null),{skip_http_redirect:!0,code_challenge:o,code_challenge_method:c}),headers:this.headers,xform:Fr});return!((n=l.data)===null||n===void 0)&&n.url&&j()&&!(!((a=e.options)===null||a===void 0)&&a.skipBrowserRedirect)&&window.location.assign(l.data.url),this._returnResult(l)}catch(o){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(o))return this._returnResult({data:null,error:o});throw o}}async reauthenticate(){return await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>await this._reauthenticate())}async _reauthenticate(){try{return await this._useSession(async e=>{const{data:{session:t},error:s}=e;if(s)throw s;if(!t)throw new B;const{error:r}=await k(this.fetch,"GET",`${this.url}/reauthenticate`,{headers:this.headers,jwt:t.access_token});return this._returnResult({data:{user:null,session:null},error:r})})}catch(e){if(_(e))return this._returnResult({data:{user:null,session:null},error:e});throw e}}async resend(e){try{const t=`${this.url}/resend`;if("email"in e){const{email:s,type:r,options:n}=e,{error:a}=await k(this.fetch,"POST",t,{headers:this.headers,body:{email:s,type:r,gotrue_meta_security:{captcha_token:n?.captchaToken}},redirectTo:n?.emailRedirectTo});return this._returnResult({data:{user:null,session:null},error:a})}else if("phone"in e){const{phone:s,type:r,options:n}=e,{data:a,error:o}=await k(this.fetch,"POST",t,{headers:this.headers,body:{phone:s,type:r,gotrue_meta_security:{captcha_token:n?.captchaToken}}});return this._returnResult({data:{user:null,session:null,messageId:a?.message_id},error:o})}throw new Le("You must provide either an email or phone number and a type")}catch(t){if(_(t))return this._returnResult({data:{user:null,session:null},error:t});throw t}}async getSession(){return await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>this._useSession(async t=>t))}async _acquireLock(e,t){this._debug("#_acquireLock","begin",e);try{if(this.lockAcquired){const s=this.pendingInLock.length?this.pendingInLock[this.pendingInLock.length-1]:Promise.resolve(),r=(async()=>(await s,await t()))();return this.pendingInLock.push((async()=>{try{await r}catch{}})()),r}return await this.lock(`lock:${this.storageKey}`,e,async()=>{this._debug("#_acquireLock","lock acquired for storage key",this.storageKey);try{this.lockAcquired=!0;const s=t();for(this.pendingInLock.push((async()=>{try{await s}catch{}})()),await s;this.pendingInLock.length;){const r=[...this.pendingInLock];await Promise.all(r),this.pendingInLock.splice(0,r.length)}return await s}finally{this._debug("#_acquireLock","lock released for storage key",this.storageKey),this.lockAcquired=!1}})}finally{this._debug("#_acquireLock","end")}}async _useSession(e){this._debug("#_useSession","begin");try{const t=await this.__loadSession();return await e(t)}finally{this._debug("#_useSession","end")}}async __loadSession(){this._debug("#__loadSession()","begin"),this.lockAcquired||this._debug("#__loadSession()","used outside of an acquired lock!",new Error().stack);try{let e=null;const t=await X(this.storage,this.storageKey);if(this._debug("#getSession()","session from storage",t),t!==null&&(this._isValidSession(t)?e=t:(this._debug("#getSession()","session from storage is not valid"),await this._removeSession())),!e)return{data:{session:null},error:null};const s=e.expires_at?e.expires_at*1e3-Date.now()<Ge:!1;if(this._debug("#__loadSession()",`session has${s?"":" not"} expired`,"expires_at",e.expires_at),!s){if(this.userStorage){const a=await X(this.userStorage,this.storageKey+"-user");a?.user?e.user=a.user:e.user=Ye()}if(this.storage.isServer&&e.user&&!e.user.__isUserNotAvailableProxy){const a={value:this.suppressGetSessionWarning};e.user=qr(e.user,a),a.value&&(this.suppressGetSessionWarning=!0)}return{data:{session:e},error:null}}const{data:r,error:n}=await this._callRefreshToken(e.refresh_token);return n?this._returnResult({data:{session:null},error:n}):this._returnResult({data:{session:r},error:null})}finally{this._debug("#__loadSession()","end")}}async getUser(e){if(e)return await this._getUser(e);await this.initializePromise;const t=await this._acquireLock(this.lockAcquireTimeout,async()=>await this._getUser());return t.data.user&&(this.suppressGetSessionWarning=!0),t}async _getUser(e){try{return e?await k(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:e,xform:J}):await this._useSession(async t=>{var s,r,n;const{data:a,error:o}=t;if(o)throw o;return!(!((s=a.session)===null||s===void 0)&&s.access_token)&&!this.hasCustomAuthorizationHeader?{data:{user:null},error:new B}:await k(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:(n=(r=a.session)===null||r===void 0?void 0:r.access_token)!==null&&n!==void 0?n:void 0,xform:J})})}catch(t){if(_(t))return Ke(t)&&(await this._removeSession(),await O(this.storage,`${this.storageKey}-code-verifier`)),this._returnResult({data:{user:null},error:t});throw t}}async updateUser(e,t={}){return await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>await this._updateUser(e,t))}async _updateUser(e,t={}){try{return await this._useSession(async s=>{const{data:r,error:n}=s;if(n)throw n;if(!r.session)throw new B;const a=r.session;let o=null,c=null;this.flowType==="pkce"&&e.email!=null&&([o,c]=await ie(this.storage,this.storageKey));const{data:l,error:u}=await k(this.fetch,"PUT",`${this.url}/user`,{headers:this.headers,redirectTo:t?.emailRedirectTo,body:Object.assign(Object.assign({},e),{code_challenge:o,code_challenge_method:c}),jwt:a.access_token,xform:J});if(u)throw u;return a.user=l.user,await this._saveSession(a),await this._notifyAllSubscribers("USER_UPDATED",a),this._returnResult({data:{user:a.user},error:null})})}catch(s){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(s))return this._returnResult({data:{user:null},error:s});throw s}}async setSession(e){return await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>await this._setSession(e))}async _setSession(e){try{if(!e.access_token||!e.refresh_token)throw new B;const t=Date.now()/1e3;let s=t,r=!0,n=null;const{payload:a}=Oe(e.access_token);if(a.exp&&(s=a.exp,r=s<=t),r){const{data:o,error:c}=await this._callRefreshToken(e.refresh_token);if(c)return this._returnResult({data:{user:null,session:null},error:c});if(!o)return{data:{user:null,session:null},error:null};n=o}else{const{data:o,error:c}=await this._getUser(e.access_token);if(c)return this._returnResult({data:{user:null,session:null},error:c});n={access_token:e.access_token,refresh_token:e.refresh_token,user:o.user,token_type:"bearer",expires_in:s-t,expires_at:s},await this._saveSession(n),await this._notifyAllSubscribers("SIGNED_IN",n)}return this._returnResult({data:{user:n.user,session:n},error:null})}catch(t){if(_(t))return this._returnResult({data:{session:null,user:null},error:t});throw t}}async refreshSession(e){return await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>await this._refreshSession(e))}async _refreshSession(e){try{return await this._useSession(async t=>{var s;if(!e){const{data:a,error:o}=t;if(o)throw o;e=(s=a.session)!==null&&s!==void 0?s:void 0}if(!e?.refresh_token)throw new B;const{data:r,error:n}=await this._callRefreshToken(e.refresh_token);return n?this._returnResult({data:{user:null,session:null},error:n}):r?this._returnResult({data:{user:r.user,session:r},error:null}):this._returnResult({data:{user:null,session:null},error:null})})}catch(t){if(_(t))return this._returnResult({data:{user:null,session:null},error:t});throw t}}async _getSessionFromURL(e,t){try{if(!j())throw new Me("No browser detected.");if(e.error||e.error_description||e.error_code)throw new Me(e.error_description||"Error in URL with unspecified error_description",{error:e.error||"unspecified_error",code:e.error_code||"unspecified_code"});switch(t){case"implicit":if(this.flowType==="pkce")throw new Tt("Not a valid PKCE flow url.");break;case"pkce":if(this.flowType==="implicit")throw new Me("Not a valid implicit grant flow url.");break;default:}if(t==="pkce"){if(this._debug("#_initialize()","begin","is PKCE flow",!0),!e.code)throw new Tt("No code detected.");const{data:E,error:w}=await this._exchangeCodeForSession(e.code);if(w)throw w;const S=new URL(window.location.href);return S.searchParams.delete("code"),window.history.replaceState(window.history.state,"",S.toString()),{data:{session:E.session,redirectType:null},error:null}}const{provider_token:s,provider_refresh_token:r,access_token:n,refresh_token:a,expires_in:o,expires_at:c,token_type:l}=e;if(!n||!o||!a||!l)throw new Me("No session defined in URL");const u=Math.round(Date.now()/1e3),p=parseInt(o);let m=u+p;c&&(m=parseInt(c));const g=m-u;g*1e3<=le&&console.warn(`@supabase/gotrue-js: Session as retrieved from URL expires in ${g}s, should have been closer to ${p}s`);const f=m-p;u-f>=120?console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued over 120s ago, URL could be stale",f,m,u):u-f<0&&console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued in the future? Check the device clock for skew",f,m,u);const{data:v,error:b}=await this._getUser(n);if(b)throw b;const y={provider_token:s,provider_refresh_token:r,access_token:n,expires_in:p,expires_at:m,refresh_token:a,token_type:l,user:v.user};return window.location.hash="",this._debug("#_getSessionFromURL()","clearing window.location.hash"),this._returnResult({data:{session:y,redirectType:e.type},error:null})}catch(s){if(_(s))return this._returnResult({data:{session:null,redirectType:null},error:s});throw s}}_isImplicitGrantCallback(e){return typeof this.detectSessionInUrl=="function"?this.detectSessionInUrl(new URL(window.location.href),e):!!(e.access_token||e.error_description)}async _isPKCECallback(e){const t=await X(this.storage,`${this.storageKey}-code-verifier`);return!!(e.code&&t)}async signOut(e={scope:"global"}){return await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>await this._signOut(e))}async _signOut({scope:e}={scope:"global"}){return await this._useSession(async t=>{var s;const{data:r,error:n}=t;if(n&&!Ke(n))return this._returnResult({error:n});const a=(s=r.session)===null||s===void 0?void 0:s.access_token;if(a){const{error:o}=await this.admin.signOut(a,e);if(o&&!(vr(o)&&(o.status===404||o.status===401||o.status===403)||Ke(o)))return this._returnResult({error:o})}return e!=="others"&&(await this._removeSession(),await O(this.storage,`${this.storageKey}-code-verifier`)),this._returnResult({error:null})})}onAuthStateChange(e){const t=$r(),s={id:t,callback:e,unsubscribe:()=>{this._debug("#unsubscribe()","state change callback with id removed",t),this.stateChangeEmitters.delete(t)}};return this._debug("#onAuthStateChange()","registered callback with id",t),this.stateChangeEmitters.set(t,s),(async()=>(await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>{this._emitInitialSession(t)})))(),{data:{subscription:s}}}async _emitInitialSession(e){return await this._useSession(async t=>{var s,r;try{const{data:{session:n},error:a}=t;if(a)throw a;await((s=this.stateChangeEmitters.get(e))===null||s===void 0?void 0:s.callback("INITIAL_SESSION",n)),this._debug("INITIAL_SESSION","callback id",e,"session",n)}catch(n){await((r=this.stateChangeEmitters.get(e))===null||r===void 0?void 0:r.callback("INITIAL_SESSION",null)),this._debug("INITIAL_SESSION","callback id",e,"error",n),console.error(n)}})}async resetPasswordForEmail(e,t={}){let s=null,r=null;this.flowType==="pkce"&&([s,r]=await ie(this.storage,this.storageKey,!0));try{return await k(this.fetch,"POST",`${this.url}/recover`,{body:{email:e,code_challenge:s,code_challenge_method:r,gotrue_meta_security:{captcha_token:t.captchaToken}},headers:this.headers,redirectTo:t.redirectTo})}catch(n){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(n))return this._returnResult({data:null,error:n});throw n}}async getUserIdentities(){var e;try{const{data:t,error:s}=await this.getUser();if(s)throw s;return this._returnResult({data:{identities:(e=t.user.identities)!==null&&e!==void 0?e:[]},error:null})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}}async linkIdentity(e){return"token"in e?this.linkIdentityIdToken(e):this.linkIdentityOAuth(e)}async linkIdentityOAuth(e){var t;try{const{data:s,error:r}=await this._useSession(async n=>{var a,o,c,l,u;const{data:p,error:m}=n;if(m)throw m;const g=await this._getUrlForProvider(`${this.url}/user/identities/authorize`,e.provider,{redirectTo:(a=e.options)===null||a===void 0?void 0:a.redirectTo,scopes:(o=e.options)===null||o===void 0?void 0:o.scopes,queryParams:(c=e.options)===null||c===void 0?void 0:c.queryParams,skipBrowserRedirect:!0});return await k(this.fetch,"GET",g,{headers:this.headers,jwt:(u=(l=p.session)===null||l===void 0?void 0:l.access_token)!==null&&u!==void 0?u:void 0})});if(r)throw r;return j()&&!(!((t=e.options)===null||t===void 0)&&t.skipBrowserRedirect)&&window.location.assign(s?.url),this._returnResult({data:{provider:e.provider,url:s?.url},error:null})}catch(s){if(_(s))return this._returnResult({data:{provider:e.provider,url:null},error:s});throw s}}async linkIdentityIdToken(e){return await this._useSession(async t=>{var s;try{const{error:r,data:{session:n}}=t;if(r)throw r;const{options:a,provider:o,token:c,access_token:l,nonce:u}=e,p=await k(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,jwt:(s=n?.access_token)!==null&&s!==void 0?s:void 0,body:{provider:o,id_token:c,access_token:l,nonce:u,link_identity:!0,gotrue_meta_security:{captcha_token:a?.captchaToken}},xform:D}),{data:m,error:g}=p;return g?this._returnResult({data:{user:null,session:null},error:g}):!m||!m.session||!m.user?this._returnResult({data:{user:null,session:null},error:new re}):(m.session&&(await this._saveSession(m.session),await this._notifyAllSubscribers("USER_UPDATED",m.session)),this._returnResult({data:m,error:g}))}catch(r){if(await O(this.storage,`${this.storageKey}-code-verifier`),_(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}})}async unlinkIdentity(e){try{return await this._useSession(async t=>{var s,r;const{data:n,error:a}=t;if(a)throw a;return await k(this.fetch,"DELETE",`${this.url}/user/identities/${e.identity_id}`,{headers:this.headers,jwt:(r=(s=n.session)===null||s===void 0?void 0:s.access_token)!==null&&r!==void 0?r:void 0})})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}}async _refreshAccessToken(e){const t=`#_refreshAccessToken(${e.substring(0,5)}...)`;this._debug(t,"begin");try{const s=Date.now();return await Cr(async r=>(r>0&&await Rr(200*Math.pow(2,r-1)),this._debug(t,"refreshing attempt",r),await k(this.fetch,"POST",`${this.url}/token?grant_type=refresh_token`,{body:{refresh_token:e},headers:this.headers,xform:D})),(r,n)=>{const a=200*Math.pow(2,r);return n&&Je(n)&&Date.now()+a-s<le})}catch(s){if(this._debug(t,"error",s),_(s))return this._returnResult({data:{session:null,user:null},error:s});throw s}finally{this._debug(t,"end")}}_isValidSession(e){return typeof e=="object"&&e!==null&&"access_token"in e&&"refresh_token"in e&&"expires_at"in e}async _handleProviderSignIn(e,t){const s=await this._getUrlForProvider(`${this.url}/authorize`,e,{redirectTo:t.redirectTo,scopes:t.scopes,queryParams:t.queryParams});return this._debug("#_handleProviderSignIn()","provider",e,"options",t,"url",s),j()&&!t.skipBrowserRedirect&&window.location.assign(s),{data:{provider:e,url:s},error:null}}async _recoverAndRefresh(){var e,t;const s="#_recoverAndRefresh()";this._debug(s,"begin");try{const r=await X(this.storage,this.storageKey);if(r&&this.userStorage){let a=await X(this.userStorage,this.storageKey+"-user");!this.storage.isServer&&Object.is(this.storage,this.userStorage)&&!a&&(a={user:r.user},await de(this.userStorage,this.storageKey+"-user",a)),r.user=(e=a?.user)!==null&&e!==void 0?e:Ye()}else if(r&&!r.user&&!r.user){const a=await X(this.storage,this.storageKey+"-user");a&&a?.user?(r.user=a.user,await O(this.storage,this.storageKey+"-user"),await de(this.storage,this.storageKey,r)):r.user=Ye()}if(this._debug(s,"session from storage",r),!this._isValidSession(r)){this._debug(s,"session is not valid"),r!==null&&await this._removeSession();return}const n=((t=r.expires_at)!==null&&t!==void 0?t:1/0)*1e3-Date.now()<Ge;if(this._debug(s,`session has${n?"":" not"} expired with margin of ${Ge}s`),n){if(this.autoRefreshToken&&r.refresh_token){const{error:a}=await this._callRefreshToken(r.refresh_token);a&&(console.error(a),Je(a)||(this._debug(s,"refresh failed with a non-retryable error, removing the session",a),await this._removeSession()))}}else if(r.user&&r.user.__isUserNotAvailableProxy===!0)try{const{data:a,error:o}=await this._getUser(r.access_token);!o&&a?.user?(r.user=a.user,await this._saveSession(r),await this._notifyAllSubscribers("SIGNED_IN",r)):this._debug(s,"could not get user data, skipping SIGNED_IN notification")}catch(a){console.error("Error getting user data:",a),this._debug(s,"error getting user data, skipping SIGNED_IN notification",a)}else await this._notifyAllSubscribers("SIGNED_IN",r)}catch(r){this._debug(s,"error",r),console.error(r);return}finally{this._debug(s,"end")}}async _callRefreshToken(e){var t,s;if(!e)throw new B;if(this.refreshingDeferred)return this.refreshingDeferred.promise;const r=`#_callRefreshToken(${e.substring(0,5)}...)`;this._debug(r,"begin");try{this.refreshingDeferred=new Fe;const{data:n,error:a}=await this._refreshAccessToken(e);if(a)throw a;if(!n.session)throw new B;await this._saveSession(n.session),await this._notifyAllSubscribers("TOKEN_REFRESHED",n.session);const o={data:n.session,error:null};return this.refreshingDeferred.resolve(o),o}catch(n){if(this._debug(r,"error",n),_(n)){const a={data:null,error:n};return Je(n)||await this._removeSession(),(t=this.refreshingDeferred)===null||t===void 0||t.resolve(a),a}throw(s=this.refreshingDeferred)===null||s===void 0||s.reject(n),n}finally{this.refreshingDeferred=null,this._debug(r,"end")}}async _notifyAllSubscribers(e,t,s=!0){const r=`#_notifyAllSubscribers(${e})`;this._debug(r,"begin",t,`broadcast = ${s}`);try{this.broadcastChannel&&s&&this.broadcastChannel.postMessage({event:e,session:t});const n=[],a=Array.from(this.stateChangeEmitters.values()).map(async o=>{try{await o.callback(e,t)}catch(c){n.push(c)}});if(await Promise.all(a),n.length>0){for(let o=0;o<n.length;o+=1)console.error(n[o]);throw n[0]}}finally{this._debug(r,"end")}}async _saveSession(e){this._debug("#_saveSession()",e),this.suppressGetSessionWarning=!0,await O(this.storage,`${this.storageKey}-code-verifier`);const t=Object.assign({},e),s=t.user&&t.user.__isUserNotAvailableProxy===!0;if(this.userStorage){!s&&t.user&&await de(this.userStorage,this.storageKey+"-user",{user:t.user});const r=Object.assign({},t);delete r.user;const n=Rt(r);await de(this.storage,this.storageKey,n)}else{const r=Rt(t);await de(this.storage,this.storageKey,r)}}async _removeSession(){this._debug("#_removeSession()"),this.suppressGetSessionWarning=!1,await O(this.storage,this.storageKey),await O(this.storage,this.storageKey+"-code-verifier"),await O(this.storage,this.storageKey+"-user"),this.userStorage&&await O(this.userStorage,this.storageKey+"-user"),await this._notifyAllSubscribers("SIGNED_OUT",null)}_removeVisibilityChangedCallback(){this._debug("#_removeVisibilityChangedCallback()");const e=this.visibilityChangedCallback;this.visibilityChangedCallback=null;try{e&&j()&&window?.removeEventListener&&window.removeEventListener("visibilitychange",e)}catch(t){console.error("removing visibilitychange callback failed",t)}}async _startAutoRefresh(){await this._stopAutoRefresh(),this._debug("#_startAutoRefresh()");const e=setInterval(()=>this._autoRefreshTokenTick(),le);this.autoRefreshTicker=e,e&&typeof e=="object"&&typeof e.unref=="function"?e.unref():typeof Deno<"u"&&typeof Deno.unrefTimer=="function"&&Deno.unrefTimer(e);const t=setTimeout(async()=>{await this.initializePromise,await this._autoRefreshTokenTick()},0);this.autoRefreshTickTimeout=t,t&&typeof t=="object"&&typeof t.unref=="function"?t.unref():typeof Deno<"u"&&typeof Deno.unrefTimer=="function"&&Deno.unrefTimer(t)}async _stopAutoRefresh(){this._debug("#_stopAutoRefresh()");const e=this.autoRefreshTicker;this.autoRefreshTicker=null,e&&clearInterval(e);const t=this.autoRefreshTickTimeout;this.autoRefreshTickTimeout=null,t&&clearTimeout(t)}async startAutoRefresh(){this._removeVisibilityChangedCallback(),await this._startAutoRefresh()}async stopAutoRefresh(){this._removeVisibilityChangedCallback(),await this._stopAutoRefresh()}async _autoRefreshTokenTick(){this._debug("#_autoRefreshTokenTick()","begin");try{await this._acquireLock(0,async()=>{try{const e=Date.now();try{return await this._useSession(async t=>{const{data:{session:s}}=t;if(!s||!s.refresh_token||!s.expires_at){this._debug("#_autoRefreshTokenTick()","no session");return}const r=Math.floor((s.expires_at*1e3-e)/le);this._debug("#_autoRefreshTokenTick()",`access token expires in ${r} ticks, a tick lasts ${le}ms, refresh threshold is ${nt} ticks`),r<=nt&&await this._callRefreshToken(s.refresh_token)})}catch(t){console.error("Auto refresh tick failed with error. This is likely a transient error.",t)}}finally{this._debug("#_autoRefreshTokenTick()","end")}})}catch(e){if(e.isAcquireTimeout||e instanceof ts)this._debug("auto refresh token tick lock not available");else throw e}}async _handleVisibilityChange(){if(this._debug("#_handleVisibilityChange()"),!j()||!window?.addEventListener)return this.autoRefreshToken&&this.startAutoRefresh(),!1;try{this.visibilityChangedCallback=async()=>{try{await this._onVisibilityChanged(!1)}catch(e){this._debug("#visibilityChangedCallback","error",e)}},window?.addEventListener("visibilitychange",this.visibilityChangedCallback),await this._onVisibilityChanged(!0)}catch(e){console.error("_handleVisibilityChange",e)}}async _onVisibilityChanged(e){const t=`#_onVisibilityChanged(${e})`;this._debug(t,"visibilityState",document.visibilityState),document.visibilityState==="visible"?(this.autoRefreshToken&&this._startAutoRefresh(),e||(await this.initializePromise,await this._acquireLock(this.lockAcquireTimeout,async()=>{if(document.visibilityState!=="visible"){this._debug(t,"acquired the lock to recover the session, but the browser visibilityState is no longer visible, aborting");return}await this._recoverAndRefresh()}))):document.visibilityState==="hidden"&&this.autoRefreshToken&&this._stopAutoRefresh()}async _getUrlForProvider(e,t,s){const r=[`provider=${encodeURIComponent(t)}`];if(s?.redirectTo&&r.push(`redirect_to=${encodeURIComponent(s.redirectTo)}`),s?.scopes&&r.push(`scopes=${encodeURIComponent(s.scopes)}`),this.flowType==="pkce"){const[n,a]=await ie(this.storage,this.storageKey),o=new URLSearchParams({code_challenge:`${encodeURIComponent(n)}`,code_challenge_method:`${encodeURIComponent(a)}`});r.push(o.toString())}if(s?.queryParams){const n=new URLSearchParams(s.queryParams);r.push(n.toString())}return s?.skipBrowserRedirect&&r.push(`skip_http_redirect=${s.skipBrowserRedirect}`),`${e}?${r.join("&")}`}async _unenroll(e){try{return await this._useSession(async t=>{var s;const{data:r,error:n}=t;return n?this._returnResult({data:null,error:n}):await k(this.fetch,"DELETE",`${this.url}/factors/${e.factorId}`,{headers:this.headers,jwt:(s=r?.session)===null||s===void 0?void 0:s.access_token})})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}}async _enroll(e){try{return await this._useSession(async t=>{var s,r;const{data:n,error:a}=t;if(a)return this._returnResult({data:null,error:a});const o=Object.assign({friendly_name:e.friendlyName,factor_type:e.factorType},e.factorType==="phone"?{phone:e.phone}:e.factorType==="totp"?{issuer:e.issuer}:{}),{data:c,error:l}=await k(this.fetch,"POST",`${this.url}/factors`,{body:o,headers:this.headers,jwt:(s=n?.session)===null||s===void 0?void 0:s.access_token});return l?this._returnResult({data:null,error:l}):(e.factorType==="totp"&&c.type==="totp"&&(!((r=c?.totp)===null||r===void 0)&&r.qr_code)&&(c.totp.qr_code=`data:image/svg+xml;utf-8,${c.totp.qr_code}`),this._returnResult({data:c,error:null}))})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}}async _verify(e){return this._acquireLock(this.lockAcquireTimeout,async()=>{try{return await this._useSession(async t=>{var s;const{data:r,error:n}=t;if(n)return this._returnResult({data:null,error:n});const a=Object.assign({challenge_id:e.challengeId},"webauthn"in e?{webauthn:Object.assign(Object.assign({},e.webauthn),{credential_response:e.webauthn.type==="create"?ai(e.webauthn.credential_response):oi(e.webauthn.credential_response)})}:{code:e.code}),{data:o,error:c}=await k(this.fetch,"POST",`${this.url}/factors/${e.factorId}/verify`,{body:a,headers:this.headers,jwt:(s=r?.session)===null||s===void 0?void 0:s.access_token});return c?this._returnResult({data:null,error:c}):(await this._saveSession(Object.assign({expires_at:Math.round(Date.now()/1e3)+o.expires_in},o)),await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED",o),this._returnResult({data:o,error:c}))})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}})}async _challenge(e){return this._acquireLock(this.lockAcquireTimeout,async()=>{try{return await this._useSession(async t=>{var s;const{data:r,error:n}=t;if(n)return this._returnResult({data:null,error:n});const a=await k(this.fetch,"POST",`${this.url}/factors/${e.factorId}/challenge`,{body:e,headers:this.headers,jwt:(s=r?.session)===null||s===void 0?void 0:s.access_token});if(a.error)return a;const{data:o}=a;if(o.type!=="webauthn")return{data:o,error:null};switch(o.webauthn.type){case"create":return{data:Object.assign(Object.assign({},o),{webauthn:Object.assign(Object.assign({},o.webauthn),{credential_options:Object.assign(Object.assign({},o.webauthn.credential_options),{publicKey:ii(o.webauthn.credential_options.publicKey)})})}),error:null};case"request":return{data:Object.assign(Object.assign({},o),{webauthn:Object.assign(Object.assign({},o.webauthn),{credential_options:Object.assign(Object.assign({},o.webauthn.credential_options),{publicKey:ni(o.webauthn.credential_options.publicKey)})})}),error:null}}})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}})}async _challengeAndVerify(e){const{data:t,error:s}=await this._challenge({factorId:e.factorId});return s?this._returnResult({data:null,error:s}):await this._verify({factorId:e.factorId,challengeId:t.id,code:e.code})}async _listFactors(){var e;const{data:{user:t},error:s}=await this.getUser();if(s)return{data:null,error:s};const r={all:[],phone:[],totp:[],webauthn:[]};for(const n of(e=t?.factors)!==null&&e!==void 0?e:[])r.all.push(n),n.status==="verified"&&r[n.factor_type].push(n);return{data:r,error:null}}async _getAuthenticatorAssuranceLevel(e){var t,s,r,n;if(e)try{const{payload:g}=Oe(e);let f=null;g.aal&&(f=g.aal);let v=f;const{data:{user:b},error:y}=await this.getUser(e);if(y)return this._returnResult({data:null,error:y});((s=(t=b?.factors)===null||t===void 0?void 0:t.filter(S=>S.status==="verified"))!==null&&s!==void 0?s:[]).length>0&&(v="aal2");const w=g.amr||[];return{data:{currentLevel:f,nextLevel:v,currentAuthenticationMethods:w},error:null}}catch(g){if(_(g))return this._returnResult({data:null,error:g});throw g}const{data:{session:a},error:o}=await this.getSession();if(o)return this._returnResult({data:null,error:o});if(!a)return{data:{currentLevel:null,nextLevel:null,currentAuthenticationMethods:[]},error:null};const{payload:c}=Oe(a.access_token);let l=null;c.aal&&(l=c.aal);let u=l;((n=(r=a.user.factors)===null||r===void 0?void 0:r.filter(g=>g.status==="verified"))!==null&&n!==void 0?n:[]).length>0&&(u="aal2");const m=c.amr||[];return{data:{currentLevel:l,nextLevel:u,currentAuthenticationMethods:m},error:null}}async _getAuthorizationDetails(e){try{return await this._useSession(async t=>{const{data:{session:s},error:r}=t;return r?this._returnResult({data:null,error:r}):s?await k(this.fetch,"GET",`${this.url}/oauth/authorizations/${e}`,{headers:this.headers,jwt:s.access_token,xform:n=>({data:n,error:null})}):this._returnResult({data:null,error:new B})})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}}async _approveAuthorization(e,t){try{return await this._useSession(async s=>{const{data:{session:r},error:n}=s;if(n)return this._returnResult({data:null,error:n});if(!r)return this._returnResult({data:null,error:new B});const a=await k(this.fetch,"POST",`${this.url}/oauth/authorizations/${e}/consent`,{headers:this.headers,jwt:r.access_token,body:{action:"approve"},xform:o=>({data:o,error:null})});return a.data&&a.data.redirect_url&&j()&&!t?.skipBrowserRedirect&&window.location.assign(a.data.redirect_url),a})}catch(s){if(_(s))return this._returnResult({data:null,error:s});throw s}}async _denyAuthorization(e,t){try{return await this._useSession(async s=>{const{data:{session:r},error:n}=s;if(n)return this._returnResult({data:null,error:n});if(!r)return this._returnResult({data:null,error:new B});const a=await k(this.fetch,"POST",`${this.url}/oauth/authorizations/${e}/consent`,{headers:this.headers,jwt:r.access_token,body:{action:"deny"},xform:o=>({data:o,error:null})});return a.data&&a.data.redirect_url&&j()&&!t?.skipBrowserRedirect&&window.location.assign(a.data.redirect_url),a})}catch(s){if(_(s))return this._returnResult({data:null,error:s});throw s}}async _listOAuthGrants(){try{return await this._useSession(async e=>{const{data:{session:t},error:s}=e;return s?this._returnResult({data:null,error:s}):t?await k(this.fetch,"GET",`${this.url}/user/oauth/grants`,{headers:this.headers,jwt:t.access_token,xform:r=>({data:r,error:null})}):this._returnResult({data:null,error:new B})})}catch(e){if(_(e))return this._returnResult({data:null,error:e});throw e}}async _revokeOAuthGrant(e){try{return await this._useSession(async t=>{const{data:{session:s},error:r}=t;return r?this._returnResult({data:null,error:r}):s?(await k(this.fetch,"DELETE",`${this.url}/user/oauth/grants`,{headers:this.headers,jwt:s.access_token,query:{client_id:e.clientId},noResolveJson:!0}),{data:{},error:null}):this._returnResult({data:null,error:new B})})}catch(t){if(_(t))return this._returnResult({data:null,error:t});throw t}}async fetchJwk(e,t={keys:[]}){let s=t.keys.find(o=>o.kid===e);if(s)return s;const r=Date.now();if(s=this.jwks.keys.find(o=>o.kid===e),s&&this.jwks_cached_at+gr>r)return s;const{data:n,error:a}=await k(this.fetch,"GET",`${this.url}/.well-known/jwks.json`,{headers:this.headers});if(a)throw a;return!n.keys||n.keys.length===0||(this.jwks=n,this.jwks_cached_at=r,s=n.keys.find(o=>o.kid===e),!s)?null:s}async getClaims(e,t={}){try{let s=e;if(!s){const{data:g,error:f}=await this.getSession();if(f||!g.session)return this._returnResult({data:null,error:f});s=g.session.access_token}const{header:r,payload:n,signature:a,raw:{header:o,payload:c}}=Oe(s);t?.allowExpired||Br(n.exp);const l=!r.alg||r.alg.startsWith("HS")||!r.kid||!("crypto"in globalThis&&"subtle"in globalThis.crypto)?null:await this.fetchJwk(r.kid,t?.keys?{keys:t.keys}:t?.jwks);if(!l){const{error:g}=await this.getUser(s);if(g)throw g;return{data:{claims:n,header:r,signature:a},error:null}}const u=Ur(r.alg),p=await crypto.subtle.importKey("jwk",l,u,!0,["verify"]);if(!await crypto.subtle.verify(u,p,a,Tr(`${o}.${c}`)))throw new ct("Invalid JWT signature");return{data:{claims:n,header:r,signature:a},error:null}}catch(s){if(_(s))return this._returnResult({data:null,error:s});throw s}}}$e.nextInstanceID={};const fi=$e,vi="2.99.1";let ve="";typeof Deno<"u"?ve="deno":typeof document<"u"?ve="web":typeof navigator<"u"&&navigator.product==="ReactNative"?ve="react-native":ve="node";const bi={"X-Client-Info":`supabase-js-${ve}/${vi}`},wi={headers:bi},yi={schema:"public"},_i={autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,flowType:"implicit"},Ei={};function xe(i){"@babel/helpers - typeof";return xe=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(e){return typeof e}:function(e){return e&&typeof Symbol=="function"&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e},xe(i)}function ki(i,e){if(xe(i)!="object"||!i)return i;var t=i[Symbol.toPrimitive];if(t!==void 0){var s=t.call(i,e);if(xe(s)!="object")return s;throw new TypeError("@@toPrimitive must return a primitive value.")}return(e==="string"?String:Number)(i)}function Ti(i){var e=ki(i,"string");return xe(e)=="symbol"?e:e+""}function Si(i,e,t){return(e=Ti(e))in i?Object.defineProperty(i,e,{value:t,enumerable:!0,configurable:!0,writable:!0}):i[e]=t,i}function jt(i,e){var t=Object.keys(i);if(Object.getOwnPropertySymbols){var s=Object.getOwnPropertySymbols(i);e&&(s=s.filter(function(r){return Object.getOwnPropertyDescriptor(i,r).enumerable})),t.push.apply(t,s)}return t}function A(i){for(var e=1;e<arguments.length;e++){var t=arguments[e]!=null?arguments[e]:{};e%2?jt(Object(t),!0).forEach(function(s){Si(i,s,t[s])}):Object.getOwnPropertyDescriptors?Object.defineProperties(i,Object.getOwnPropertyDescriptors(t)):jt(Object(t)).forEach(function(s){Object.defineProperty(i,s,Object.getOwnPropertyDescriptor(t,s))})}return i}const $i=i=>i?(...e)=>i(...e):(...e)=>fetch(...e),xi=()=>Headers,Ai=(i,e,t)=>{const s=$i(t),r=xi();return async(n,a)=>{var o;const c=(o=await e())!==null&&o!==void 0?o:i;let l=new r(a?.headers);return l.has("apikey")||l.set("apikey",i),l.has("Authorization")||l.set("Authorization",`Bearer ${c}`),s(n,A(A({},a),{},{headers:l}))}};function Ri(i){return i.endsWith("/")?i:i+"/"}function Ci(i,e){var t,s;const{db:r,auth:n,realtime:a,global:o}=i,{db:c,auth:l,realtime:u,global:p}=e,m={db:A(A({},c),r),auth:A(A({},l),n),realtime:A(A({},u),a),storage:{},global:A(A(A({},p),o),{},{headers:A(A({},(t=p?.headers)!==null&&t!==void 0?t:{}),(s=o?.headers)!==null&&s!==void 0?s:{})}),accessToken:async()=>""};return i.accessToken?m.accessToken=i.accessToken:delete m.accessToken,m}function Pi(i){const e=i?.trim();if(!e)throw new Error("supabaseUrl is required.");if(!e.match(/^https?:\/\//i))throw new Error("Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL.");try{return new URL(Ri(e))}catch{throw Error("Invalid supabaseUrl: Provided URL is malformed.")}}var Ii=class extends fi{constructor(i){super(i)}},Li=class{constructor(i,e,t){var s,r;this.supabaseUrl=i,this.supabaseKey=e;const n=Pi(i);if(!e)throw new Error("supabaseKey is required.");this.realtimeUrl=new URL("realtime/v1",n),this.realtimeUrl.protocol=this.realtimeUrl.protocol.replace("http","ws"),this.authUrl=new URL("auth/v1",n),this.storageUrl=new URL("storage/v1",n),this.functionsUrl=new URL("functions/v1",n);const a=`sb-${n.hostname.split(".")[0]}-auth-token`,o={db:yi,realtime:Ei,auth:A(A({},_i),{},{storageKey:a}),global:wi},c=Ci(t??{},o);if(this.storageKey=(s=c.auth.storageKey)!==null&&s!==void 0?s:"",this.headers=(r=c.global.headers)!==null&&r!==void 0?r:{},c.accessToken)this.accessToken=c.accessToken,this.auth=new Proxy({},{get:(u,p)=>{throw new Error(`@supabase/supabase-js: Supabase Client is configured with the accessToken option, accessing supabase.auth.${String(p)} is not possible`)}});else{var l;this.auth=this._initSupabaseAuthClient((l=c.auth)!==null&&l!==void 0?l:{},this.headers,c.global.fetch)}this.fetch=Ai(e,this._getAccessToken.bind(this),c.global.fetch),this.realtime=this._initRealtimeClient(A({headers:this.headers,accessToken:this._getAccessToken.bind(this)},c.realtime)),this.accessToken&&Promise.resolve(this.accessToken()).then(u=>this.realtime.setAuth(u)).catch(u=>console.warn("Failed to set initial Realtime auth token:",u)),this.rest=new vs(new URL("rest/v1",n).href,{headers:this.headers,schema:c.db.schema,fetch:this.fetch,timeout:c.db.timeout,urlLengthLimit:c.db.urlLengthLimit}),this.storage=new dr(this.storageUrl.href,this.headers,this.fetch,t?.storage),c.accessToken||this._listenForAuthEvents()}get functions(){return new ls(this.functionsUrl.href,{headers:this.headers,customFetch:this.fetch})}from(i){return this.rest.from(i)}schema(i){return this.rest.schema(i)}rpc(i,e={},t={head:!1,get:!1,count:void 0}){return this.rest.rpc(i,e,t)}channel(i,e={config:{}}){return this.realtime.channel(i,e)}getChannels(){return this.realtime.getChannels()}removeChannel(i){return this.realtime.removeChannel(i)}removeAllChannels(){return this.realtime.removeAllChannels()}async _getAccessToken(){var i=this,e,t;if(i.accessToken)return await i.accessToken();const{data:s}=await i.auth.getSession();return(e=(t=s.session)===null||t===void 0?void 0:t.access_token)!==null&&e!==void 0?e:i.supabaseKey}_initSupabaseAuthClient({autoRefreshToken:i,persistSession:e,detectSessionInUrl:t,storage:s,userStorage:r,storageKey:n,flowType:a,lock:o,debug:c,throwOnError:l},u,p){const m={Authorization:`Bearer ${this.supabaseKey}`,apikey:`${this.supabaseKey}`};return new Ii({url:this.authUrl.href,headers:A(A({},m),u),storageKey:n,autoRefreshToken:i,persistSession:e,detectSessionInUrl:t,storage:s,userStorage:r,flowType:a,lock:o,debug:c,throwOnError:l,fetch:p,hasCustomAuthorizationHeader:Object.keys(this.headers).some(g=>g.toLowerCase()==="authorization")})}_initRealtimeClient(i){return new Ms(this.realtimeUrl.href,A(A({},i),{},{params:A(A({},{apikey:this.supabaseKey}),i?.params)}))}_listenForAuthEvents(){return this.auth.onAuthStateChange((i,e)=>{this._handleTokenChanged(i,"CLIENT",e?.access_token)})}_handleTokenChanged(i,e,t){(i==="TOKEN_REFRESHED"||i==="SIGNED_IN")&&this.changedAccessToken!==t?(this.changedAccessToken=t,this.realtime.setAuth(t)):i==="SIGNED_OUT"&&(this.realtime.setAuth(),e=="STORAGE"&&this.auth.signOut(),this.changedAccessToken=void 0)}};const Mi=(i,e,t)=>new Li(i,e,t);function Oi(){if(typeof window<"u")return!1;const i=globalThis.process;if(!i)return!1;const e=i.version;if(e==null)return!1;const t=e.match(/^v(\d+)\./);return t?parseInt(t[1],10)<=18:!1}Oi()&&console.warn("⚠️  Node.js 18 and below are deprecated and will no longer be supported in future versions of @supabase/supabase-js. Please upgrade to Node.js 20 or later. For more information, visit: https://github.com/orgs/supabase/discussions/37217");const ji=8e3,Bt=[5e3,15e3,45e3,12e4,3e5,6e5],je="vibehub:cache:v1:",Bi=1e3*60*60*6,Ui=400*1024;function Ae(){return Date.now()}function pe(){return typeof window<"u"&&typeof window.localStorage<"u"}function be(i){if(!i)return!1;const e=String(i.message||i||"").toLowerCase();return String(i.name||"").toLowerCase()==="aborterror"?!0:e.includes("failed to fetch")||e.includes("networkerror")||e.includes("network error")||e.includes("load failed")||e.includes("fetch failed")||e.includes("err_connection")||e.includes("err_name_not_resolved")||e.includes("timeout")||e.includes("timed out")||e.includes("connection")||e.includes("service unavailable")||e.includes("service is temporarily unavailable")||e.includes("bad gateway")||e.includes("gateway timeout")||i.status===502||i.status===503||i.status===504||i.code==="PGRST002"}function lt(i){return!i||typeof i.status!="number"?!0:i.status>=500}class Di{constructor(){this.state="unknown",this.consecutiveFailures=0,this.lastError=null,this.lastOkAt=null,this.lastFailureAt=null,this.listeners=new Set,this.probeAttempt=0,this._probeTimer=null,this._probing=!1,this._probeFn=null}subscribe(e){if(typeof e!="function")return()=>{};this.listeners.add(e);try{e(this.state,this.snapshot())}catch(t){console.warn("[resilience] status listener failed:",t)}return()=>this.listeners.delete(e)}snapshot(){return{state:this.state,consecutiveFailures:this.consecutiveFailures,lastError:this.lastError?String(this.lastError.message||this.lastError):null,lastOkAt:this.lastOkAt,lastFailureAt:this.lastFailureAt,retryInMs:this._nextDelay()}}_emit(){const e=this.snapshot();this.listeners.forEach(t=>{try{t(this.state,e)}catch(s){console.warn("[resilience] status listener failed:",s)}})}_setState(e){this.state!==e&&(this.state=e,this._emit())}registerProbe(e){this._probeFn=e}reportSuccess(){this.consecutiveFailures=0,this.lastError=null,this.lastOkAt=Ae(),this.probeAttempt=0,this._clearProbe(),this._setState("online")}reportFailure(e){if(this.consecutiveFailures+=1,this.lastError=e||new Error("Supabase request failed"),this.lastFailureAt=Ae(),!dt()){this._setState("reconnecting");return}this._setState(this.consecutiveFailures>=2?"unavailable":"reconnecting"),this._scheduleProbe()}_nextDelay(){const e=Math.min(this.probeAttempt,Bt.length-1);return Bt[e]}_clearProbe(){this._probeTimer&&(clearTimeout(this._probeTimer),this._probeTimer=null)}_scheduleProbe(){if(!this._probeFn||this._probeTimer)return;const e=this._nextDelay();this._probeTimer=setTimeout(()=>{this._probeTimer=null,this.probeNow({automatic:!0})},e)}async probeNow({automatic:e=!1}={}){if(!this._probeFn||this._probing)return null;if(e&&!dt())return this._setState("reconnecting"),null;this._probing=!0;try{return await this._probeFn()?(this.probeAttempt=0,this.reportSuccess(),!0):(this.probeAttempt+=1,this.consecutiveFailures=Math.max(this.consecutiveFailures,1),this._setState("unavailable"),this._scheduleProbe(),!1)}catch(t){return this.probeAttempt+=1,this.lastError=t,this._setState("unavailable"),this._scheduleProbe(),!1}finally{this._probing=!1}}probeSoon(e=1500){this._clearProbe(),this.probeAttempt=0,this._probeFn&&(this._probeTimer=setTimeout(()=>{this._probeTimer=null,this.probeNow({automatic:!0})},e))}get isOnline(){return this.state==="online"||this.state==="unknown"}}function dt(){return typeof navigator>"u"||typeof navigator.onLine!="boolean"?!0:navigator.onLine}const M=new Di;function qi(i){const e=typeof fetch<"u"?fetch.bind(window):null;return async function(s,r={}){if(!e){const o=new Error("fetch is not available in this environment");throw M.reportFailure(o),o}typeof s=="string"||s&&s.url;const n=String(r.method||s&&s.method||"GET").toUpperCase(),a=n==="GET"||n==="HEAD";try{const o=await e(s,r);return lt(o)?M.reportFailure(new Error(`Supabase responded ${o.status} (service unavailable)`)):M.reportSuccess(),o}catch(o){if(M.reportFailure(o),a&&dt())try{await Ni(700);const c=await e(s,r);return lt(c)?M.reportFailure(new Error(`Supabase responded ${c.status} (service unavailable)`)):M.reportSuccess(),c}catch(c){throw M.reportFailure(c),c}throw o}}}function Ni(i){return new Promise(e=>setTimeout(e,i))}const Vi=new Set(["feed","trending","apps"]),oe={isAllowed(i){return Vi.has(String(i))},get(i){if(!this.isAllowed(i)||!pe())return null;try{const e=window.localStorage.getItem(je+i);if(!e)return null;const t=JSON.parse(e);if(!t||typeof t!="object"||!("data"in t))return null;const s=Ae()-(t.ts||0);return{data:t.data,ts:t.ts||0,ageMs:s,stale:s>Bi}}catch(e){return console.warn("[resilience] cache read failed:",e),null}},set(i,e){if(!this.isAllowed(i)||!pe())return!1;try{const t=JSON.stringify({ts:Ae(),data:e});return t.length>Ui?!1:(window.localStorage.setItem(je+i,t),!0)}catch(t){return console.warn("[resilience] cache write skipped:",t),!1}},clear(i){if(pe())try{i?window.localStorage.removeItem(je+i):Object.keys(window.localStorage).filter(e=>e.startsWith(je)).forEach(e=>window.localStorage.removeItem(e))}catch(e){console.warn("[resilience] cache clear failed:",e)}}},Qe="vibehub:post-draft:v1",Be={save(i){if(pe())try{window.localStorage.setItem(Qe,JSON.stringify({ts:Ae(),draft:i}))}catch(e){console.warn("[resilience] draft save failed:",e)}},load(){if(!pe())return null;try{const i=window.localStorage.getItem(Qe);if(!i)return null;const e=JSON.parse(i);return e&&e.draft?e:null}catch{return null}},clear(){if(pe())try{window.localStorage.removeItem(Qe)}catch{}}};function Hi({url:i,anonKey:e}){return async function(){const s=typeof AbortController<"u"?new AbortController:null,r=s?setTimeout(()=>s.abort(),ji):null;try{const n=await fetch(`${i.replace(/\/$/,"")}/rest/v1/posts?select=id&limit=1`,{method:"GET",headers:{apikey:e,Authorization:`Bearer ${e}`,Accept:"application/json"},cache:"no-store",signal:s?s.signal:void 0});return r&&clearTimeout(r),!lt(n)}catch{return r&&clearTimeout(r),!1}}}typeof window<"u"&&window.addEventListener("online",()=>{M.isOnline||M.probeSoon(500)});const is="https://osfqlabtuqpynqcdmwff.supabase.co",ns="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9zZnFsYWJ0dXFweW5xY2Rtd2ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5ODQ3OTEsImV4cCI6MjA4NzU2MDc5MX0.LXZ-lbLiarXHSSlu8NXi0c_uvIVFxh8mw6amXGJAwtA",h=Mi(is,ns,{global:{fetch:qi()}});M.registerProbe(Hi({url:is,anonKey:ns}));class Fi extends Error{constructor(e,t){super(e),this.name="UnconfirmedWriteError",this.code="WRITE_NOT_CONFIRMED",this.cause=t}}function Ut(i){return!i||!i.trim()?{valid:!1,error:"Email is required"}:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.trim())?{valid:!0,error:null}:{valid:!1,error:"Please enter a valid email address"}}function zi(i){return!i||!i.trim()?{valid:!1,error:"Username is required"}:i.length<3?{valid:!1,error:"Username must be at least 3 characters"}:i.length>20?{valid:!1,error:"Username must be 20 characters or less"}:/^[a-zA-Z]/.test(i)?/^[a-zA-Z][a-zA-Z0-9_]*$/.test(i)?{valid:!0,error:null}:{valid:!1,error:"Username can only contain letters, numbers, and underscores"}:{valid:!1,error:"Username must start with a letter"}}function Wi(i){return i?i.length<8?{valid:!1,error:"Password must be at least 8 characters"}:/[A-Z]/.test(i)?/[a-z]/.test(i)?/[0-9]/.test(i)?{valid:!0,error:null}:{valid:!1,error:"Password needs at least one number"}:{valid:!1,error:"Password needs at least one lowercase letter"}:{valid:!1,error:"Password needs at least one uppercase letter"}:{valid:!1,error:"Password is required"}}class Gi{constructor(){this.user=null,this.initializeAuthListener()}initializeAuthListener(){h.auth.onAuthStateChange((e,t)=>{t?this.user=t.user:(this.user=null,localStorage.removeItem("vibehub_user"))})}async checkSession(){const{data:{session:e}}=await h.auth.getSession();return e?(this.user=e.user,await this.getFullProfile(e.user)):null}async login(e,t){const{data:s,error:r}=await h.auth.signInWithPassword({email:e,password:t});if(r)throw r;return this.user=s.user,await this.ensureProfileExists(s.user)}async signUp(e,t,s,r=null){const{data:n,error:a}=await h.auth.signUp({email:e,password:t,options:{data:{full_name:s,username:r||e.split("@")[0]}}});if(a)throw a;return n.user&&await this.ensureProfileExists(n.user),n}async checkUsernameAvailable(e){try{const{data:t}=await h.from("users").select("id").ilike("username",e).single();return!t}catch{return!0}}async logout(){try{await h.auth.signOut()}catch(e){console.warn("signOut error (forcing local cleanup):",e)}finally{this.user=null,localStorage.removeItem("vibehub_user")}}async ensureProfileExists(e){try{const{data:t,error:s}=await h.from("users").select("id, username, name, avatar_url, bio, email, role, created_at, verified").eq("id",e.id).single();if(t)return this.mergeAuthAndProfile(e,t);const r=e.email?e.email.split("@")[0]:"user",n={id:e.id,clerk_id:e.id,username:r.replace(/[^a-zA-Z0-9_]/g,"_"),name:e.user_metadata?.full_name||r,avatar_url:"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id,email:e.email,role:e.email==="yamasseetechnology@gmail.com"?"admin":"user"},{data:a,error:o}=await h.from("users").insert(n).select("id, username, name, avatar_url, bio, email, role, created_at, verified").single();if(o){console.error("Profile insert error:",o);const{data:c}=await h.from("users").select("id, username, name, avatar_url, bio, email, role, created_at, verified").eq("id",e.id).single();if(c)return this.mergeAuthAndProfile(e,c)}return this.mergeAuthAndProfile(e,a||n)}catch(t){console.error("ensureProfileExists error:",t);const s=e.email?e.email.split("@")[0]:"user";return{...e,role:e.email==="yamasseetechnology@gmail.com"?"admin":"user",username:s||"user",name:e.user_metadata?.full_name||s||"User",avatar_url:"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id}}}async getFullProfile(e){try{const{data:s}=await h.from("users").select("id, username, name, avatar_url, bio, email, role, created_at, verified").eq("id",e.id).single();if(s)return this.mergeAuthAndProfile(e,s)}catch(s){console.warn("Could not load profile, using auth user:",s)}const t=e.email?e.email.split("@")[0]:"user";return{...e,role:e.email==="yamasseetechnology@gmail.com"?"admin":"user",username:t||"user",name:e.user_metadata?.full_name||t||"User",avatar_url:"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id}}mergeAuthAndProfile(e,t){const s=e.email?e.email.split("@")[0]:null;return{id:e.id,email:e.email,role:t.role||"user",username:t.username||s||"user",name:t.name||e.user_metadata?.full_name||t.username||s||"User",avatar_url:t.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id,bio:t.bio||"",verified:t.verified||!1,created_at:t.created_at||e.created_at,user_metadata:e.user_metadata}}}class Ki{get supabase(){return h}async addPost(e){try{let t=null,s="none";if(e.mediaFile){const a=e.mediaFile.name.split(".").pop().toLowerCase(),o=`posts/${e.userId}/${Date.now()}_${Math.random().toString(36).substr(2,9)}.${a}`,{error:c}=await h.storage.from("post-media").upload(o,e.mediaFile);if(c)throw c;const{data:l}=h.storage.from("post-media").getPublicUrl(o);t=l.publicUrl,s=e.mediaFile.type.startsWith("video/")?"video":"image"}const{data:r,error:n}=await h.from("posts").insert({user_id:e.userId,text:e.content,media_url:t,media_type:s,username:e.handle,tags:e.tags||[]}).select("*, users (id, username, name, avatar_url, verified)").single();if(n)throw n;if(!r||!r.id)throw new Fi("Supabase did not confirm the new post.");return oe.clear("feed"),oe.clear("trending"),this.formatPost(r)}catch(t){throw console.error("Error adding post:",t),be(t)&&!t.code&&(t.isAvailabilityFailure=!0),t}}async getPostsRaw(e=20){const{data:t,error:s,count:r}=await h.from("posts").select("*",{count:"exact"}).order("created_at",{ascending:!1}).limit(e);return console.log("Raw posts (no join):",r,t?.map(n=>({id:n.id,user_id:n.user_id,text:n.text?.substring(0,30)}))),t||[]}async getPosts(e="all",t=null,s=50,r=0){try{let n=h.from("posts").select("*, users (id, username, name, avatar_url, verified, role)").order("created_at",{ascending:!1}).range(r,r+s-1);const{data:a,error:o}=await n;if(o)return console.error("Error with joined query:",o),this.getCachedFeed("feed");if(!a||a.length===0)return oe.set("feed",[]),[];let c=a.filter(p=>p.users&&p.users.id);const l=new Date;c=c.map(p=>{let m=0;p.reactions&&typeof p.reactions=="object"&&Object.values(p.reactions).forEach(v=>{Array.isArray(v)&&(m+=v.length)});const g=new Date(p.created_at),f=(l-g)/(1e3*60*60);return f<1?m+=50:f<6?m+=30:f<24?m+=15:f<72&&(m+=5),{...p,engagementScore:m}}),c.sort((p,m)=>m.engagementScore-p.engagementScore);const u=c.map(p=>this.formatPost(p));return oe.set("feed",u),u}catch(n){return console.error("Error getting posts:",n),this.getCachedFeed("feed")}}getCachedFeed(e="feed"){const t=oe.get(e);return!t||!Array.isArray(t.data)||t.data.length===0?[]:(console.warn(`[VibeHub] Serving cached public ${e} (age ${Math.round(t.ageMs/6e4)}m).`),t.data.map(s=>({...s,_fromCache:!0,_cachedAt:t.ts,_cacheStale:t.stale})))}async getComments(e,t=null,s=50,r=0){try{let n=h.from("comments").select("*, users!inner (id, username, name, avatar_url)").eq("post_id",e).order("created_at",{ascending:!1}).range(r,r+s-1);t===null?n=n.is("parent_id",null):n=n.eq("parent_id",t);const{data:a,error:o}=await n;if(o)throw o;if(t===null&&a)for(let c of a){const l=await this.getComments(e,c.id,20,0);c.replies=l||[]}return a||[]}catch(n){return console.error("Error getting comments:",n),[]}}async addComment(e,t,s,r=null,n=null){try{let a=null;if(r){const l=r.name.split(".").pop().toLowerCase(),u=`comments/${e}/${Date.now()}_${Math.random().toString(36).substr(2,9)}.${l}`,{error:p}=await h.storage.from("comment-media").upload(u,r);if(p)throw p;const{data:m}=h.storage.from("comment-media").getPublicUrl(u);a=m.publicUrl}const{data:o,error:c}=await h.from("comments").insert({post_id:e,user_id:t,text:s,audio_url:a,parent_id:n||null}).select("*, users!inner (id, username, name, avatar_url)").single();if(c)throw c;return o}catch(a){throw console.error("Error adding comment:",a),a}}async getCommunities(){try{const{data:e,error:t}=await h.from("channels").select("*").order("name");return t?(console.error("Error getting communities:",t),[]):e||[]}catch(e){return console.error("Error getting communities:",e),[]}}async getCommunityDetails(e){try{const{data:t,error:s}=await h.from("channels").select("*").eq("id",e).single();if(s)throw s;const{data:r}=await h.from("community_members").select("*, user:user_id(id, username, name, avatar_url)").eq("community_id",e),{data:n}=await h.from("community_posts").select("*, user:user_id(id, username, name, avatar_url)").eq("community_id",e).order("created_at",{ascending:!1});return{...t,memberCount:r?.length||0,members:r||[],posts:n||[]}}catch(t){return console.error("Error getting community details:",t),null}}async joinCommunity(e,t){try{const{error:s}=await h.from("community_members").insert({community_id:e,user_id:t});if(s)throw s;return{success:!0}}catch(s){throw console.error("Error joining community:",s),s}}async leaveCommunity(e,t){try{const{error:s}=await h.from("community_members").delete().eq("community_id",e).eq("user_id",t);if(s)throw s;return{success:!0}}catch(s){throw console.error("Error leaving community:",s),s}}async isCommunityMember(e,t){try{const{data:s,error:r}=await h.from("community_members").select("id").eq("community_id",e).eq("user_id",t).single();return!!s}catch{return!1}}async postToCommunity(e,t,s){try{const{data:r,error:n}=await h.from("community_posts").insert({community_id:e,user_id:t,content:s}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error posting to community:",r),r}}async getMarketplace(){try{const{data:e,error:t}=await h.from("marketplace").select("*").order("created_at",{ascending:!1});if(t)throw t;return e||[]}catch(e){return console.error("Error getting marketplace:",e),[]}}formatPost(e){if(!e)return null;const t={};return e.reactions&&typeof e.reactions=="object"&&Object.keys(e.reactions).forEach(s=>{t[s]=Array.isArray(e.reactions[s])?e.reactions[s].length:Number(e.reactions[s])||0}),{id:e.id,userId:e.user_id,displayName:e.users?.name||e.username||"Unknown User",handle:e.users?.username||e.username||"user",avatar:e.users?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.user_id,content:e.text||"",media:e.media_url||null,type:e.media_type||"none",engagement:(e.comment_count||0)+Object.values(t).reduce((s,r)=>s+r,0),reactions:t,comments:[],timestamp:this.formatTimestamp(e.created_at),isSponsored:!1,tab:e.mood||"all",hashtag:e.tags?.[0]||null}}formatTimestamp(e){if(!e)return"";const t=new Date(e),r=new Date-t,n=Math.floor(r/6e4),a=Math.floor(r/36e5),o=Math.floor(r/864e5);return n<1?"just now":n<60?`${n}m ago`:a<24?`${a}h ago`:o<7?`${o}d ago`:t.toLocaleDateString()}async toggleReaction(e,t,s){try{const{data:r,error:n}=await h.from("posts").select("reactions").eq("id",e).single();if(n)throw n;const a=r?.reactions||{};Array.isArray(a[s])||(a[s]=[]);const o=[...a[s]],c=o.indexOf(t);c>-1?o.splice(c,1):o.push(t),a[s]=o;const{error:l}=await h.from("posts").update({reactions:a}).eq("id",e);if(l)throw l;return{added:c===-1,count:o.length}}catch(r){throw console.error("Error toggling reaction:",r),r}}async getReactions(e){try{const{data:t,error:s}=await h.from("posts").select("reactions").eq("id",e).single();if(s)throw s;return t?.reactions||{}}catch(t){return console.error("Error getting reactions:",t),{}}}async updateProfile(e,t){try{const{data:s,error:r}=await h.from("users").update(t).eq("id",e).select("*").single();if(r)throw r;return s}catch(s){throw console.error("Error updating profile:",s),s}}async searchUsers(e){try{const{data:t,error:s}=await h.from("users").select("id, username, name, avatar_url, bio").or(`username.ilike.%${e}%,name.ilike.%${e}%`).limit(20);if(s)throw s;return t||[]}catch(t){return console.error("Error searching users:",t),[]}}async getSuggestedUsers(e,t=10){try{const{data:s,error:r}=await h.from("friends").select("friend_id, user_id").eq("status","accepted").or(`user_id.eq.${e},friend_id.eq.${e}`);if(r)throw r;const n=(s||[]).map(c=>c.user_id===e?c.friend_id:c.user_id);n.push(e);const{data:a,error:o}=await h.from("users").select("id, username, name, avatar_url, bio").not("id","in",`(${n.join(",")})`).limit(t);if(o)throw o;return a||[]}catch(s){return console.error("Error getting suggested users:",s),[]}}async getAllUsers(e=50,t=0){try{const{data:s,error:r}=await h.from("users").select("id, username, name, avatar_url, bio, created_at").order("created_at",{ascending:!1}).range(t,t+e-1);if(r)throw r;return s||[]}catch(s){return console.error("Error getting all users:",s),[]}}async getVibeMatches(e){try{const{data:t,error:s}=await h.from("friends").select("friend_id, user_id").eq("status","accepted").or(`user_id.eq.${e},friend_id.eq.${e}`);if(s)throw s;const r=(t||[]).map(o=>o.user_id===e?o.friend_id:o.user_id);r.push(e);const{data:n,error:a}=await h.from("users").select("id, username, name, avatar_url, bio, vibe_signals_count").not("id","in",`(${r.join(",")})`).order("vibe_signals_count",{ascending:!1}).limit(20);if(a)throw a;return(n||[]).map(o=>({...o,vibeMatch:Math.floor(Math.random()*30)+70}))}catch(t){return console.error("Error getting vibe matches:",t),[]}}async getUserPosts(e,t=20){try{const{data:s,error:r}=await h.from("posts").select("*, users (id, username, name, avatar_url, verified)").eq("user_id",e).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return s?.map(n=>this.formatPost(n))||[]}catch(s){return console.error("Error getting user posts:",s),[]}}subscribeToPosts(e){const t=h.channel("posts").on("postgres_changes",{event:"INSERT",schema:"public",table:"posts"},s=>{e(s.new)}).subscribe();return()=>h.removeChannel(t)}async getUserPostCount(e){try{const{count:t,error:s}=await h.from("posts").select("*",{count:"exact"}).eq("user_id",e);if(s)throw s;return t||0}catch(t){return console.error("Error getting user post count:",t),0}}async getUserVibeHits(e){try{const{data:t,error:s}=await h.from("posts").select("reactions").eq("user_id",e);if(s)throw s;let r=0;return t?.forEach(n=>{const a=n.reactions||{};Object.values(a).forEach(o=>{r+=parseInt(o)||0})}),r}catch(t){return console.error("Error getting user vibe hits:",t),0}}async getUserReplies(e,t=50){try{const{data:s,error:r}=await h.from("comments").select(`
                    *,
                    post:post_id (
                        id,
                        content,
                        user_id,
                        users:user_id (name, username)
                    )
                `).eq("user_id",e).not("parent_id","is",null).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return s?.map(n=>({id:n.id,content:n.content,post_id:n.post_id,post_author:n.post?.users?.name||n.post?.users?.username||"Unknown",post_preview:n.post?.content?.substring(0,60)+"...",timestamp:new Date(n.created_at).toLocaleDateString()}))||[]}catch(s){return console.error("Error getting user replies:",s),[]}}async getUserMedia(e,t=100){try{const{data:s,error:r}=await h.from("posts").select("id, media, media_type, created_at").eq("user_id",e).not("media","is",null).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return s?.map(n=>({id:n.id,url:n.media,type:n.media_type||"image",thumbnail:n.media,created_at:n.created_at}))||[]}catch(s){return console.error("Error getting user media:",s),[]}}async getUserLikedPosts(e,t=50){try{const{data:s,error:r}=await h.from("user_reactions").select(`
                    reaction_type,
                    post:post_id (
                        *,
                        users:user_id (id, name, username, avatar_url)
                    )
                `).eq("user_id",e).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return s?.map(n=>({reaction_type:n.reaction_type,post:{id:n.post?.id,content:n.post?.content,media:n.post?.media,userId:n.post?.users?.id,displayName:n.post?.users?.name||n.post?.users?.username,handle:n.post?.users?.username,avatar:n.post?.users?.avatar_url,timestamp:new Date(n.post?.created_at).toLocaleDateString(),reactions:n.post?.reactions||{},engagement:n.post?.engagement||0}}))||[]}catch(s){return console.error("Error getting user liked posts:",s),[]}}async getPostById(e){try{const{data:t,error:s}=await h.from("posts").select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `).eq("id",e).single();if(s)throw s;return t?{id:t.id,content:t.content,media:t.media,userId:t.user_id,displayName:t.users?.name||t.users?.username,handle:t.users?.username,avatar:t.users?.avatar_url,timestamp:new Date(t.created_at).toLocaleDateString(),reactions:t.reactions||{},engagement:t.engagement||0}:null}catch(t){return console.error("Error getting post by ID:",t),null}}async getCommentsBetweenUsers(e,t,s=30){try{const r=new Date;r.setDate(r.getDate()-s);const{data:n,error:a}=await h.from("comments").select("id").eq("user_id",e).gte("created_at",r.toISOString()),{data:o,error:c}=await h.from("comments").select("id").eq("user_id",t).gte("created_at",r.toISOString());if(a||c)throw a||c;return(n?.length||0)+(o?.length||0)}catch(r){return console.error("Error getting comments between users:",r),0}}async getReactionsBetweenUsers(e,t,s=30){try{const r=new Date;r.setDate(r.getDate()-s);const{count:n,error:a}=await h.from("user_reactions").select("*",{count:"exact"}).eq("user_id",e).gte("created_at",r.toISOString());if(a)throw a;return n||0}catch(r){return console.error("Error getting reactions between users:",r),0}}async getUserById(e){try{const{data:t,error:s}=await h.from("users").select("*").eq("id",e).single();if(s)throw s;return t}catch(t){return console.error("Error getting user by ID:",t),null}}async getTrendingPosts(e=24,t=50){try{const s=new Date;s.setHours(s.getHours()-e);const{data:r,error:n}=await h.from("posts").select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `).gte("created_at",s.toISOString()).order("engagement",{ascending:!1}).limit(t);if(n)throw n;const a=r?.map(o=>({id:o.id,content:o.content,media:o.media,userId:o.user_id,displayName:o.users?.name||o.users?.username,handle:o.users?.username,avatar:o.users?.avatar_url,timestamp:new Date(o.created_at).toLocaleDateString(),reactions:o.reactions||{},engagement:o.engagement||0}))||[];return a.length>0&&oe.set("trending",a),a}catch(s){return console.error("Error getting trending posts:",s),this.getCachedFeed("trending")}}async getPostsByVibe(e,t=50){try{const{data:s,error:r}=await h.from("posts").select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `).not("reactions","is",null).order("created_at",{ascending:!1}).limit(t*2);if(r)throw r;return s?.filter(a=>{const o=a.reactions||{};let c=0,l="";return Object.entries(o).forEach(([u,p])=>{const m=parseInt(p)||0;m>c&&(c=m,l=u)}),l===e}).slice(0,t)?.map(a=>({id:a.id,content:a.content,media:a.media,userId:a.user_id,displayName:a.users?.name||a.users?.username,handle:a.users?.username,avatar:a.users?.avatar_url,timestamp:new Date(a.created_at).toLocaleDateString(),reactions:a.reactions||{},engagement:a.engagement||0}))||[]}catch(s){return console.error("Error getting posts by vibe:",s),[]}}async getFriendsPosts(e,t=50){try{const{data:s,error:r}=await h.from("friends").select("friend_id, user_id").eq("status","accepted").or(`user_id.eq.${e},friend_id.eq.${e}`);if(r)throw r;const n=s?.map(c=>c.user_id===e?c.friend_id:c.user_id)||[];if(n.length===0)return[];const{data:a,error:o}=await h.from("posts").select(`
                    *,
                    users:user_id (id, name, username, avatar_url)
                `).in("user_id",n).order("created_at",{ascending:!1}).limit(t);if(o)throw o;return a?.map(c=>({id:c.id,content:c.content,media:c.media,userId:c.user_id,displayName:c.users?.name||c.users?.username,handle:c.users?.username,avatar:c.users?.avatar_url,timestamp:new Date(c.created_at).toLocaleDateString(),reactions:c.reactions||{},engagement:c.engagement||0}))||[]}catch(s){return console.error("Error getting friends posts:",s),[]}}}class Ji{async getVibeStream(){try{const{data:e,error:t}=await h.from("videos").select("*, channels!inner (id, name, owner_id)").order("created_at",{ascending:!1});if(t)throw t;return e||[]}catch(e){return console.error("Error getting vibe streams:",e),[]}}async createStream(e,t,s=""){try{const{data:r,error:n}=await h.from("videos").insert({user_id:e,title:t,description:s,is_live:!0}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error creating stream:",r),r}}}class Yi{async getSyncRooms(){try{const{data:e,error:t}=await h.from("sync_spaces").select("*, owner:users (id, username, name)").eq("is_active",!0).order("created_at",{ascending:!1});if(t)throw t;return e||[]}catch(e){return console.error("Error getting sync rooms:",e),[]}}async createSyncRoom({name:e,description:t,privacy:s,ownerId:r}){try{const{data:n,error:a}=await h.from("sync_spaces").insert({name:e,description:t||"",privacy:s||"public",owner_id:r,max_participants:125,expires_at:new Date(Date.now()+1728e5).toISOString()}).select().single();if(a)throw a;return n}catch(n){throw console.error("Error creating sync room:",n),n}}async sendSyncRoomMessage(e,t,s){try{const{data:r}=await h.from("users").select("username, avatar_url").eq("id",t).single(),{data:n,error:a}=await h.from("sync_messages").insert({room_id:e,sender_id:t,username:r?.username||"Anonymous",user_avatar:r?.avatar_url||"",content:s}).select().single();if(a)throw a;return n}catch(r){throw console.error("Error sending sync room message:",r),r}}async getSyncRoomMessages(e){try{const{data:t,error:s}=await h.from("sync_messages").select("*").eq("room_id",e).order("created_at",{ascending:!0}).limit(100);if(s)throw s;return t||[]}catch(t){return console.error("Error getting sync room messages:",t),[]}}subscribeToSyncRoom(e,t){return h.channel(`sync_room:${e}`).on("postgres_changes",{event:"INSERT",schema:"public",table:"sync_messages",filter:`room_id=eq.${e}`},s=>{t(s.new)}).subscribe()}async getMessages(e,t=null){try{let s=h.from("messages").select("*, users (id, username, name, avatar_url)").or(`sender_id.eq.${e},receiver_id.eq.${e}`).order("created_at",{ascending:!1}).limit(50);if(t){const a=[e,t].sort().join(":");s=h.from("messages").select("*, users (id, username, name, avatar_url)").eq("conversation_id",a).order("created_at",{ascending:!0})}const{data:r,error:n}=await s;if(n)throw n;return r||[]}catch(s){return console.error("Error getting messages:",s),[]}}async sendMessage(e,t,s){try{const{data:r,error:n}=await h.from("messages").insert({sender_id:e,receiver_id:t,text:s,conversation_id:[e,t].sort().join(":")}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error sending message:",r),r}}}class Xi{async getStats(){try{const[e,t,s]=await Promise.allSettled([h.from("users").select("id",{count:"exact",head:!0}),h.from("posts").select("id",{count:"exact",head:!0}),h.from("reports").select("id",{count:"exact",head:!0})]);return{users:e.status==="fulfilled"&&e.value.count||0,activeNow:e.status==="fulfilled"?Math.floor((e.value.count||0)*.1):0,postsToday:t.status==="fulfilled"&&t.value.count||0,reports:s.status==="fulfilled"&&s.value.count||0}}catch(e){return console.error("Error getting admin stats:",e),{users:0,activeNow:0,postsToday:0,reports:0}}}async getAllUsers(e=50,t=0){try{const{data:s,error:r}=await h.from("users").select("id, username, name, email, role, avatar_url, created_at").order("created_at",{ascending:!1}).range(t,t+e-1);if(r)throw r;return s||[]}catch(s){return console.error("Error getting all users:",s),[]}}async mergeAdminData(e,t="KingKool23"){try{const{data:s}=await h.from("users").select("id").eq("username",t).single();if(!s)throw new Error("Target user not found");const{data:r}=await h.from("users").select("id").eq("email",e).single();if(!r)throw new Error("Legacy user not found");return await h.from("posts").update({user_id:s.id}).eq("user_id",r.id),await h.from("comments").update({user_id:s.id}).eq("user_id",r.id),await h.from("users").delete().eq("id",r.id),{success:!0}}catch(s){return console.error("Merge error:",s),{success:!1,error:s.message}}}async banUser(e){return await h.from("users").update({role:"banned"}).eq("id",e)}async getPostById(e){try{const{data:t,error:s}=await h.from("posts").select("*").eq("id",e).single();if(s)throw s;return t}catch(t){return console.error("Error getting post:",t),null}}async updatePost(e,t){try{const{data:s,error:r}=await h.from("posts").update(t).eq("id",e).select().single();if(r)throw r;return s}catch(s){throw console.error("Error updating post:",s),s}}async deletePost(e){try{const{data:t,error:s}=await h.from("posts").delete().eq("id",e);if(s)throw console.error("Admin delete post error:",s),s;return{success:!0,data:t}}catch(t){throw console.error("Admin delete post exception:",t),t}}}class Qi{constructor(){}async sendFriendRequest(e,t){if(e===t)throw new Error("You can't befriend yourself");try{const{data:s}=await h.from("friends").select("*").or(`and(user_id.eq.${e},friend_id.eq.${t}),and(user_id.eq.${t},friend_id.eq.${e})`).single();if(s){if(s.status==="accepted")throw new Error("Already friends");if(s.status==="pending")throw s.friend_id===e?new Error("Friend request already received"):new Error("Friend request already sent")}const{data:r,error:n}=await h.from("friends").insert({user_id:e,friend_id:t,status:"pending"}).select().single();if(n)throw n;return r}catch(s){throw console.error("Error sending friend request:",s),s}}async acceptFriendRequest(e,t){try{const{error:s}=await h.from("friends").update({status:"accepted"}).eq("friend_id",e).eq("user_id",t).eq("status","pending");if(s)throw s;return{success:!0}}catch(s){throw console.error("Error accepting friend request:",s),s}}async rejectFriendRequest(e,t){try{const{error:s}=await h.from("friends").update({status:"rejected"}).eq("friend_id",e).eq("user_id",t).eq("status","pending");if(s)throw s;return{success:!0}}catch(s){throw console.error("Error rejecting friend request:",s),s}}async unfriend(e,t){try{const{error:s}=await h.from("friends").delete().or(`and(user_id.eq.${e},friend_id.eq.${t}),and(user_id.eq.${t},friend_id.eq.${e})`);if(s)throw s;return{success:!0}}catch(s){throw console.error("Error removing friend:",s),s}}async getFriends(e){try{const{data:t,error:s}=await h.from("friends").select(`
                    *,
                    user:user_id(id, username, name, avatar_url),
                    friend:friend_id(id, username, name, avatar_url)
                `).eq("status","accepted").or(`user_id.eq.${e},friend_id.eq.${e}`);if(s)throw s;return(t||[]).map(r=>{const n=r.user_id===e?r.friend:r.user;return{id:r.id,friendId:n.id,username:n.username,name:n.name,avatarUrl:n.avatar_url,friendSince:r.created_at}})}catch(t){return console.error("Error getting friends:",t),[]}}async getPendingRequests(e){try{const{data:t,error:s}=await h.from("friends").select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `).eq("status","pending").eq("friend_id",e);if(s)throw s;return(t||[]).map(r=>({id:r.id,requestId:r.user_id,username:r.user.username,name:r.user.name,avatarUrl:r.user.avatar_url,requestedAt:r.created_at}))}catch(t){return console.error("Error getting pending requests:",t),[]}}async getSentRequests(e){try{const{data:t,error:s}=await h.from("friends").select(`
                    *,
                    friend:friend_id(id, username, name, avatar_url)
                `).eq("status","pending").eq("user_id",e);if(s)throw s;return(t||[]).map(r=>({id:r.id,requestId:r.friend_id,username:r.friend.username,name:r.friend.name,avatarUrl:r.friend.avatar_url,sentAt:r.created_at}))}catch(t){return console.error("Error getting sent requests:",t),[]}}async updateTopEight(e,t){try{const{data:s,error:r}=await h.from("users").update({top_eight:t}).eq("id",e).select().single();if(r)throw r;return s}catch(s){throw console.error("Error updating top eight:",s),s}}async getFriendsCount(e){try{const{count:t,error:s}=await h.from("friends").select("*",{count:"exact"}).eq("status","accepted").or(`user_id.eq.${e},friend_id.eq.${e}`);if(s)throw s;return t||0}catch(t){return console.error("Error getting friends count:",t),0}}async getMutualFriends(e,t){try{const{data:s,error:r}=await h.rpc("get_mutual_friends",{user1_id:e,user2_id:t});if(r)throw r;return s||[]}catch(s){return console.error("Error getting mutual friends:",s),[]}}async getMutualFriendsCount(e,t){try{return(await this.getMutualFriends(e,t)).length}catch(s){return console.error("Error getting mutual friends count:",s),0}}async updateInteraction(e,t){try{const{error:s}=await h.from("friends").update({last_interaction:new Date().toISOString(),interaction_count:h.rpc("increment",{row_id:t})}).or(`and(user_id.eq.${e},friend_id.eq.${t}),and(user_id.eq.${t},friend_id.eq.${e})`).eq("status","accepted");if(s)throw s;return!0}catch(s){return console.error("Error updating interaction:",s),!1}}async getFriendSuggestions(e,t=10){try{const{data:s,error:r}=await h.from("friends").select("friend_id, user_id").eq("status","accepted").or(`user_id.eq.${e},friend_id.eq.${e}`);if(r)throw r;const n=s?.map(u=>u.user_id===e?u.friend_id:u.user_id)||[],{data:a,error:o}=await h.from("friends").select(`
                    user_id,
                    friend_id,
                    user:user_id(id, username, name, avatar_url, vibe_type),
                    friend:friend_id(id, username, name, avatar_url, vibe_type)
                `).eq("status","accepted").in("user_id",n).not("friend_id","in",`(${[e,...n].join(",")})`).limit(t*2);if(o)throw o;const c=[],l=new Set;for(const u of a||[]){const p=u.friend_id;if(l.has(p))continue;l.add(p);const m=a.filter(g=>g.friend_id===p).length;c.push({id:p,username:u.friend.username,name:u.friend.name,avatar_url:u.friend.avatar_url,vibe_type:u.friend.vibe_type,mutual_count:m,mutual_friend_ids:a.filter(g=>g.friend_id===p).map(g=>g.user_id)})}return c.sort((u,p)=>p.mutual_count-u.mutual_count).slice(0,t)}catch(s){return console.error("Error getting friend suggestions:",s),[]}}async toggleFavorite(e,t){try{const{data:s}=await h.from("friends").select("is_favorite").or(`and(user_id.eq.${e},friend_id.eq.${t}),and(user_id.eq.${t},friend_id.eq.${e})`).eq("status","accepted").single(),r=!s?.is_favorite,{error:n}=await h.from("friends").update({is_favorite:r}).or(`and(user_id.eq.${e},friend_id.eq.${t}),and(user_id.eq.${t},friend_id.eq.${e})`).eq("status","accepted");if(n)throw n;return{isFavorite:r}}catch(s){throw console.error("Error toggling favorite:",s),s}}async getFavoriteFriends(e){try{const{data:t,error:s}=await h.from("friends").select(`
                    *,
                    user:user_id(id, username, name, avatar_url, vibe_type),
                    friend:friend_id(id, username, name, avatar_url, vibe_type)
                `).eq("status","accepted").eq("is_favorite",!0).or(`user_id.eq.${e},friend_id.eq.${e}`);if(s)throw s;return(t||[]).map(r=>{const a=r.user_id===e?r.friend:r.user;return{id:a.id,username:a.username,name:a.name,avatarUrl:a.avatar_url,vibeType:a.vibe_type,since:r.created_at,lastInteraction:r.last_interaction,isFavorite:!0}})}catch(t){return console.error("Error getting favorite friends:",t),[]}}async getRecentlyActiveFriends(e,t=24){try{const s=new Date;s.setHours(s.getHours()-t);const{data:r,error:n}=await h.from("friends").select(`
                    *,
                    user:user_id(id, username, name, avatar_url),
                    friend:friend_id(id, username, name, avatar_url)
                `).eq("status","accepted").gte("last_interaction",s.toISOString()).or(`user_id.eq.${e},friend_id.eq.${e}`).order("last_interaction",{ascending:!1});if(n)throw n;return(r||[]).map(a=>{const c=a.user_id===e?a.friend:a.user;return{id:c.id,username:c.username,name:c.name,avatarUrl:c.avatar_url,lastInteraction:a.last_interaction}})}catch(s){return console.error("Error getting recently active friends:",s),[]}}}class Zi{constructor(){}async getOrCreateConversation(e){try{const t=[...e].sort(),{data:s,error:r}=await h.from("conversations").select(`
                    id,
                    participants:conversation_participants(user_id)
                `);if(r)throw r;const n=(s||[]).find(u=>{const p=u.participants.map(m=>m.user_id).sort();return JSON.stringify(p)===JSON.stringify(t)});if(n)return n.id;const{data:a,error:o}=await h.from("conversations").insert({}).select("id").single();if(o)throw o;const c=t.map(u=>({conversation_id:a.id,user_id:u})),{error:l}=await h.from("conversation_participants").insert(c);if(l)throw l;return a.id}catch(t){throw console.error("Error getting or creating conversation:",t),t}}async sendMessage(e,t,s){try{const{data:r,error:n}=await h.from("messages").insert({conversation_id:e,sender_id:t,content:s}).select("*").single();if(n)throw n;return r}catch(r){throw console.error("Error sending message:",r),r}}async getConversations(e){try{const{data:t,error:s}=await h.from("conversation_participants").select(`
                    conversation_id,
                    last_read_at,
                    conversation:conversations(
                        id,
                        updated_at,
                        participants:conversation_participants(
                            user_id,
                            user:user_id(id, username, name, avatar_url)
                        ),
                        messages(
                            id,
                            sender_id,
                            content,
                            created_at,
                            is_read
                        )
                    )
                `).eq("user_id",e).order("conversation.updated_at",{ascending:!1});if(s)throw s;return(t||[]).map(r=>{const n=r.conversation.participants.filter(o=>o.user_id!==e),a=r.conversation.messages?.[0];return{id:r.conversation_id,updatedAt:r.conversation.updated_at,lastMessage:a?{id:a.id,content:a.content,senderId:a.sender_id,createdAt:a.created_at,isRead:a.is_read}:null,unreadCount:r.conversation.messages?.filter(o=>!o.is_read&&o.sender_id!==e).length||0,participants:n.map(o=>({id:o.user.id,username:o.user.username,name:o.user.name,avatarUrl:o.user.avatar_url}))}})}catch(t){return console.error("Error getting conversations:",t),[]}}async getConversation(e,t){try{const{data:s,error:r}=await h.from("messages").select(`
                    *,
                    sender:sender_id(id, username, name, avatar_url)
                `).eq("conversation_id",e).order("created_at",{ascending:!0});if(r)throw r;const{data:n}=await h.from("conversation_participants").select(`
                    user:user_id(id, username, name, avatar_url)
                `).eq("conversation_id",e);return{id:e,messages:(s||[]).map(a=>({id:a.id,senderId:a.sender_id,senderName:a.sender.name,senderUsername:a.sender.username,senderAvatar:a.sender.avatar_url,content:a.content,mediaUrl:a.media_url,createdAt:a.created_at,isRead:a.is_read,isMine:a.sender_id===t})),participants:(n||[]).map(a=>a.user)}}catch(s){return console.error("Error getting conversation:",s),null}}async startConversation(e,t){try{const{data:s}=await h.from("conversation_participants").select("conversation_id").eq("user_id",e);if(s?.length)for(const a of s){const{data:o}=await h.from("conversation_participants").select("user_id").eq("conversation_id",a.conversation_id).eq("user_id",t).single();if(o)return a.conversation_id}const{data:r,error:n}=await h.from("conversations").insert({}).select().single();if(n)throw n;return await h.from("conversation_participants").insert([{conversation_id:r.id,user_id:e},{conversation_id:r.id,user_id:t}]),r.id}catch(s){throw console.error("Error starting conversation:",s),s}}async sendMessage(e,t,s,r=null){try{let n=null;if(r){const c=r.name.split(".").pop(),l=`messages/${e}/${Date.now()}_${Math.random().toString(36).substr(2,9)}.${c}`,{error:u}=await h.storage.from("message-media").upload(l,r);if(!u){const{data:p}=h.storage.from("message-media").getPublicUrl(l);n=p.publicUrl}}const{data:a,error:o}=await h.from("messages").insert({conversation_id:e,sender_id:t,content:s,media_url:n}).select().single();if(o)throw o;return a}catch(n){throw console.error("Error sending message:",n),n}}async markAsRead(e,t){try{await h.from("conversation_participants").update({last_read_at:new Date().toISOString()}).eq("conversation_id",e).eq("user_id",t),await h.from("messages").update({is_read:!0}).eq("conversation_id",e).neq("sender_id",t)}catch(s){console.error("Error marking as read:",s)}}async getMessageCount(e,t,s=30){try{const r=new Date;r.setDate(r.getDate()-s);const{data:n,error:a}=await h.from("conversation_participants").select("conversation_id").eq("user_id",e);if(a)throw a;if(!n||n.length===0)return 0;const o=n.map(g=>g.conversation_id),{data:c,error:l}=await h.from("conversation_participants").select("conversation_id").in("conversation_id",o).eq("user_id",t);if(l)throw l;if(!c||c.length===0)return 0;const u=c.map(g=>g.conversation_id),{count:p,error:m}=await h.from("messages").select("*",{count:"exact"}).in("conversation_id",u).gte("created_at",r.toISOString());if(m)throw m;return p||0}catch(r){return console.error("Error getting message count:",r),0}}async sendVoiceMessage(e,t,s){try{const r=`voice_${Date.now()}_${Math.random().toString(36).substr(2,9)}.webm`,n=`voice-messages/${e}/${r}`,{error:a}=await h.storage.from("message-media").upload(n,t);if(a)throw a;const{data:o}=h.storage.from("message-media").getPublicUrl(n),{data:c,error:l}=await h.from("messages").insert({conversation_id:e,sender_id:(await h.auth.getUser()).data.user?.id,content:"🎙️ Voice message",media_url:o.publicUrl,media_type:"voice"}).select().single();if(l)throw l;const{error:u}=await h.from("voice_messages").insert({message_id:c.id,duration:s,file_path:n});if(u)throw u;return c}catch(r){throw console.error("Error sending voice message:",r),r}}async getVoiceMessage(e){try{const{data:t,error:s}=await h.from("voice_messages").select("*").eq("message_id",e).single();if(s)throw s;return t}catch(t){return console.error("Error getting voice message:",t),null}}async addMessageReaction(e,t){try{const s=(await h.auth.getUser()).data.user?.id,{data:r,error:n}=await h.from("message_reactions").insert({message_id:e,user_id:s,reaction_type:t}).select().single();if(n)throw n;return r}catch(s){throw console.error("Error adding reaction:",s),s}}async removeMessageReaction(e,t){try{const s=(await h.auth.getUser()).data.user?.id,{error:r}=await h.from("message_reactions").delete().eq("message_id",e).eq("user_id",s).eq("reaction_type",t);if(r)throw r;return!0}catch(s){throw console.error("Error removing reaction:",s),s}}async getMessageReactions(e){try{const{data:t,error:s}=await h.from("message_reactions").select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `).eq("message_id",e);if(s)throw s;return t||[]}catch(t){return console.error("Error getting reactions:",t),[]}}async editMessage(e,t){try{const{data:s,error:r}=await h.from("messages").update({content:t,is_edited:!0,edited_at:new Date().toISOString()}).eq("id",e).select().single();if(r)throw r;return s}catch(s){throw console.error("Error editing message:",s),s}}async deleteMessage(e){try{const{error:t}=await h.from("messages").delete().eq("id",e);if(t)throw t;return!0}catch(t){throw console.error("Error deleting message:",t),t}}async replyToMessage(e,t,s){try{const r=(await h.auth.getUser()).data.user?.id,{data:n,error:a}=await h.from("messages").insert({conversation_id:s,sender_id:r,content:t,reply_to:e}).select().single();if(a)throw a;return n}catch(r){throw console.error("Error sending reply:",r),r}}async searchMessages(e,t){try{const{data:s,error:r}=await h.from("messages").select(`
                    *,
                    sender:sender_id(id, username, name, avatar_url)
                `).eq("conversation_id",e).ilike("content",`%${t}%`).order("created_at",{ascending:!1}).limit(50);if(r)throw r;return s||[]}catch(s){return console.error("Error searching messages:",s),[]}}async createGroupConversation(e,t,s=""){try{const r=(await h.auth.getUser()).data.user?.id;if(t.includes(r)||t.push(r),t.length<3||t.length>5)throw new Error("Group must have 3-5 members");const{data:n,error:a}=await h.from("conversations").insert({type:"group",title:e,description:s,created_by:r}).select().single();if(a)throw a;const o=t.map(l=>({conversation_id:n.id,user_id:l,role:l===r?"admin":"member"})),{error:c}=await h.from("conversation_participants").insert(o);if(c)throw c;return n}catch(r){throw console.error("Error creating group:",r),r}}async addGroupMember(e,t){try{const{data:s}=await h.from("conversation_participants").select("id").eq("conversation_id",e).eq("user_id",t).single();if(s)return{alreadyMember:!0};const{count:r}=await h.from("conversation_participants").select("id",{count:"exact"}).eq("conversation_id",e);if(r>=5)throw new Error("Group is full (max 5 members)");const{data:n,error:a}=await h.from("conversation_participants").insert({conversation_id:e,user_id:t,role:"member"}).select().single();if(a)throw a;return n}catch(s){throw console.error("Error adding member:",s),s}}async removeGroupMember(e,t){try{const{error:s}=await h.from("conversation_participants").delete().eq("conversation_id",e).eq("user_id",t);if(s)throw s;return!0}catch(s){throw console.error("Error removing member:",s),s}}async leaveGroup(e){try{const t=(await h.auth.getUser()).data.user?.id;return await this.removeGroupMember(e,t)}catch(t){throw console.error("Error leaving group:",t),t}}async updateGroupTitle(e,t){try{const{data:s,error:r}=await h.from("conversations").update({title:t}).eq("id",e).select().single();if(r)throw r;return s}catch(s){throw console.error("Error updating group title:",s),s}}async getGroupMembers(e){try{const{data:t,error:s}=await h.from("conversation_participants").select(`
                    *,
                    user:user_id(id, username, name, avatar_url, vibe_type)
                `).eq("conversation_id",e);if(s)throw s;return t||[]}catch(t){return console.error("Error getting group members:",t),[]}}subscribeToTyping(e,t){const s=h.channel(`typing:${e}`).on("broadcast",{event:"typing"},r=>{t(r.payload)}).subscribe();return()=>{h.removeChannel(s)}}async sendTypingStatus(e,t){try{const s=(await h.auth.getUser()).data.user?.id;await h.channel(`typing:${e}`).send({type:"broadcast",event:"typing",payload:{user_id:s,is_typing:t,timestamp:new Date().toISOString()}})}catch(s){console.error("Error sending typing status:",s)}}subscribeToPresence(e){const t=h.channel("online-users").on("presence",{event:"sync"},()=>{const s=t.presenceState(),r=Object.values(s).flat().map(n=>n.user_id);e(new Set(r))}).subscribe(async s=>{if(s==="SUBSCRIBED"){const r=(await h.auth.getUser()).data.user?.id;await t.track({user_id:r,online_at:new Date().toISOString()})}});return()=>{h.removeChannel(t)}}subscribeToMessages(e,t){const s=h.channel(`messages:${e}`).on("postgres_changes",{event:"INSERT",schema:"public",table:"messages",filter:`conversation_id=eq.${e}`},r=>{t(r.new)}).subscribe();return()=>{h.removeChannel(s)}}subscribeToMessageReactions(e,t){const s=h.channel(`reactions:${e}`).on("postgres_changes",{event:"*",schema:"public",table:"message_reactions"},r=>{t(r)}).subscribe();return()=>{h.removeChannel(s)}}}class en{constructor(){}async getNotifications(e,t=50){try{const{data:s,error:r}=await h.from("notifications").select("*").eq("user_id",e).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return s||[]}catch(s){return console.error("Error getting notifications:",s),[]}}async getUnreadCount(e){try{const{count:t,error:s}=await h.from("notifications").select("*",{count:"exact",head:!0}).eq("user_id",e).eq("is_read",!1);if(s)throw s;return t||0}catch(t){return console.error("Error getting unread count:",t),0}}async createNotification(e,t,s,r,n=null,a=null){try{const{data:o,error:c}=await h.from("notifications").insert({user_id:e,type:t,title:s,message:r,reference_id:n,reference_type:a}).select().single();if(c)throw c;return o}catch(o){throw console.error("Error creating notification:",o),o}}async markAsRead(e,t){try{const{error:s}=await h.from("notifications").update({is_read:!0}).eq("id",e).eq("user_id",t);if(s)throw s;return{success:!0}}catch(s){throw console.error("Error marking notification as read:",s),s}}async markAllAsRead(e){try{const{error:t}=await h.from("notifications").update({is_read:!0}).eq("user_id",e).eq("is_read",!1);if(t)throw t;return{success:!0}}catch(t){throw console.error("Error marking all as read:",t),t}}async deleteNotification(e,t){try{const{error:s}=await h.from("notifications").delete().eq("id",e).eq("user_id",t);if(s)throw s;return{success:!0}}catch(s){throw console.error("Error deleting notification:",s),s}}async notifyFriendRequest(e,t,s){await this.createNotification(t,"friend_request","New Friend Request",`${s} sent you a friend request`,e,"friend")}async notifyFriendAccepted(e,t){await this.createNotification(e,"friend_accepted","Friend Request Accepted",`${t} accepted your friend request`)}async notifyComment(e,t,s,r){await this.createNotification(t,"comment","New Comment",`${s} commented on your post: "${r.substring(0,50)}..."`,e,"post")}async notifyMessage(e,t,s){await this.createNotification(t,"message","New Message",`${s} sent you a message`,e,"conversation")}}class tn{constructor(){}async sendVibeSignal(e,t){if(e===t)throw new Error("Can't vibe with yourself!");try{const{error:s}=await h.from("vibe_signals").insert({from_user_id:e,to_user_id:t});if(s?.code==="23505")throw new Error("Already sent a vibe signal!");if(s)throw s;return await h.rpc("increment_vibe_signals",{user_id:t}),{success:!0}}catch(s){throw console.error("Error sending vibe signal:",s),s}}async removeVibeSignal(e,t){try{const{error:s}=await h.from("vibe_signals").delete().eq("from_user_id",e).eq("to_user_id",t);if(s)throw s;return await h.rpc("decrement_vibe_signals",{user_id:t}),{success:!0}}catch(s){throw console.error("Error removing vibe signal:",s),s}}async getVibeSignalsSent(e){try{const{data:t,error:s}=await h.from("vibe_signals").select("to_user_id, created_at").eq("from_user_id",e);if(s)throw s;return t||[]}catch(t){return console.error("Error getting vibe signals:",t),[]}}async hasSentVibeSignal(e,t){try{const{data:s,error:r}=await h.from("vibe_signals").select("id").eq("from_user_id",e).eq("to_user_id",t).single();return!!s}catch{return!1}}}class sn{constructor(){}async createDebateRoom(e,t,s,r="Side A",n="Side B",a){try{const{data:o,error:c}=await h.from("debate_rooms").insert({post_id:e,title:t,description:s,side_a_label:r,side_b_label:n,created_by:a}).select().single();if(c)throw c;return o}catch(o){throw console.error("Error creating debate room:",o),o}}async getDebateRoom(e){try{const{data:t,error:s}=await h.from("debate_rooms").select("*, users!inner (id, username, name, avatar_url)").eq("post_id",e).eq("is_active",!0).single();if(s)throw s;return t}catch(t){return console.error("Error getting debate room:",t),null}}async getDebateRoomById(e){try{const{data:t,error:s}=await h.from("debate_rooms").select("*, users!inner (id, username, name, avatar_url)").eq("id",e).eq("is_active",!0).single();if(s)throw s;return t}catch(t){return console.error("Error getting debate room by ID:",t),null}}async getActiveDebates(e=50){try{const{data:t,error:s}=await h.from("debate_rooms").select(`
                    *,
                    users!inner (id, username, name, avatar_url),
                    debate_participants (count),
                    debate_comments (count)
                `).eq("is_active",!0).order("created_at",{ascending:!1}).limit(e);if(s)throw s;return t?.map(r=>({id:r.id,title:r.title,description:r.description,side_a_label:r.side_a_label,side_b_label:r.side_b_label,status:r.status||"active",created_by:r.users,participant_count:r.debate_participants?.[0]?.count||0,comment_count:r.debate_comments?.[0]?.count||0,created_at:r.created_at}))||[]}catch(t){return console.error("Error getting active debates:",t),[]}}async joinDebateSide(e,t,s){try{const{data:r,error:n}=await h.from("debate_participants").upsert({debate_id:e,user_id:t,side:s},{onConflict:"debate_id,user_id"}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error joining debate side:",r),r}}async getDebateParticipants(e){try{const{data:t,error:s}=await h.from("debate_participants").select("*, users!inner (id, username, name, avatar_url)").eq("debate_id",e);if(s)throw s;return t||[]}catch(t){return console.error("Error getting debate participants:",t),[]}}async getDebateStats(e){try{const{data:t,error:s}=await h.rpc("get_debate_stats",{debate_uuid:e});if(s)throw s;return t||{side_a_count:0,side_b_count:0,total_participants:0}}catch(t){return console.error("Error getting debate stats:",t),{side_a_count:0,side_b_count:0,total_participants:0}}}async getDebateComments(e,t=null){try{let s=h.from("comments").select("*, users!inner (id, username, name, avatar_url)").eq("is_debate_comment",!0).order("created_at",{ascending:!0});t&&(s=s.eq("debate_side",t));const{data:r,error:n}=await s;if(n)throw n;return r||[]}catch(s){return console.error("Error getting debate comments:",s),[]}}async addDebateComment(e,t,s,r,n){try{const{data:a,error:o}=await h.from("comments").insert({post_id:t,user_id:s,text:r,is_debate_comment:!0,debate_side:n}).select("*, users!inner (id, username, name, avatar_url)").single();if(o)throw o;return a}catch(a){throw console.error("Error adding debate comment:",a),a}}async voteDebateComment(e,t,s){try{const{data:r,error:n}=await h.from("debate_comment_votes").upsert({comment_id:e,user_id:t,vote:s},{onConflict:"comment_id,user_id"}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error voting on debate comment:",r),r}}async closeDebateRoom(e,t){try{const{data:s,error:r}=await h.from("debate_rooms").select("created_by").eq("id",e).single();if(r)throw r;if(!s)throw new Error("Debate not found");if(s.created_by!==t)throw new Error("Only the debate creator can close this debate");const{data:n,error:a}=await h.from("debate_rooms").update({is_active:!1}).eq("id",e).select().single();if(a)throw a;return n}catch(s){throw console.error("Error closing debate room:",s),s}}async getDebateCommentVoteCounts(e){try{if(!e||e.length===0)return{};const{data:t,error:s}=await h.from("debate_comment_votes").select("comment_id, vote").in("comment_id",e);if(s)throw s;const r={};return(t||[]).forEach(n=>{r[n.comment_id]||(r[n.comment_id]={upvotes:0,downvotes:0,score:0}),n.vote===1?r[n.comment_id].upvotes++:r[n.comment_id].downvotes++,r[n.comment_id].score+=n.vote}),r}catch(t){return console.error("Error getting debate comment vote counts:",t),{}}}}class rn{constructor(){}async addVibeLike(e,t){try{const{data:s,error:r}=await h.from("user_vibe_likes").insert({user_id:e,liked_user_id:t}).select().single();if(r)throw r;return s}catch(s){throw console.error("Error adding vibe like:",s),s}}async removeVibeLike(e,t){try{const{error:s}=await h.from("user_vibe_likes").delete().eq("user_id",e).eq("liked_user_id",t);if(s)throw s;return!0}catch(s){throw console.error("Error removing vibe like:",s),s}}async hasVibeLiked(e,t){try{const{data:s,error:r}=await h.from("user_vibe_likes").select("id").eq("user_id",e).eq("liked_user_id",t).single();if(r&&r.code!=="PGRST116")throw r;return!!s}catch(s){return console.error("Error checking vibe like:",s),!1}}async getVibeLikesCount(e){try{const{count:t,error:s}=await h.from("user_vibe_likes").select("*",{count:"exact",head:!0}).eq("liked_user_id",e);if(s)throw s;return t||0}catch(t){return console.error("Error getting vibe likes count:",t),0}}async getUserTopVibes(e){try{const{data:t,error:s}=await h.rpc("get_user_top_vibes",{user_uuid:e});if(s)throw s;return t||[]}catch(t){return console.error("Error getting user top vibes:",t),[]}}async uploadAvatar(e,t){try{if(!t)throw new Error("No file provided for avatar upload.");const s=t.name.split(".").pop().toLowerCase(),r=`${e}/avatar.${s}`,{data:n,error:a}=await h.from("users").select("avatar_url").eq("id",e).single();a&&console.warn("Could not fetch user avatar_url for deletion:",a.message);const{error:o}=await h.storage.from("avatars").upload(r,t,{cacheControl:"3600",upsert:!0,contentType:t.type});if(o)throw o;const{data:c}=h.storage.from("avatars").getPublicUrl(r),l=c.publicUrl,{error:u}=await h.from("users").update({avatar_url:l}).eq("id",e);if(u)throw u;if(n?.avatar_url&&n.avatar_url!==l){const p=n.avatar_url.split("/public/avatars/")[1];if(p){const{error:m}=await h.storage.from("avatars").remove([p]);m&&console.warn("Error deleting old avatar:",m.message)}}return l}catch(s){throw console.error("Error uploading avatar:",s),s}}async getFriendshipStatus(e,t){try{const{data:s,error:r}=await h.from("friends").select("status, user_id, friend_id").or(`and(user_id.eq.${e},friend_id.eq.${t}),and(user_id.eq.${t},friend_id.eq.${e})`).single();if(r&&r.code!=="PGRST116")throw r;if(s){if(s.status==="accepted")return"friends";if(s.status==="pending")return s.user_id===e?"pending_sent":"pending_received"}return"not_friends"}catch(s){return console.error("Error getting friendship status:",s),"not_friends"}}async getUserReactedPosts(e,t=50){try{const{data:s,error:r}=await h.from("post_reactions").select(`
                    *,
                    post:post_id(
                        *,
                        user:user_id(id, username, name, avatar_url),
                        reactions:post_reactions(reaction_type, user_id)
                    )
                `).eq("user_id",e).order("created_at",{ascending:!1}).limit(t);if(r)throw r;const n=[],a=new Set;return(s||[]).forEach(o=>{o.post&&!a.has(o.post.id)&&(a.add(o.post.id),n.push({...o.post,userReaction:o.reaction_type,reactedAt:o.created_at}))}),n}catch(s){return console.error("Error getting user reacted posts:",s),[]}}}class nn{constructor(){}async createVibeRoom(e,t){try{const{data:s,error:r}=await h.from("channels").insert({name:t.name,description:t.description,emoji_banner:t.emoji||"🌊",cover_image_url:t.coverImage,vibe_tags:t.tags||[],is_private:t.isPrivate||!1,rules:t.rules,owner_id:e,category:t.category||"general"}).select().single();if(r)throw r;return await this.joinRoom(s.id,e,"owner"),s}catch(s){throw console.error("Error creating vibe room:",s),s}}async updateVibeRoom(e,t){try{const{data:s,error:r}=await h.from("channels").update(t).eq("id",e).select().single();if(r)throw r;return s}catch(s){throw console.error("Error updating vibe room:",s),s}}async deleteVibeRoom(e){try{const{error:t}=await h.from("channels").delete().eq("id",e);if(t)throw t;return!0}catch(t){throw console.error("Error deleting vibe room:",t),t}}async getVibeRooms(e={}){try{let t=h.from("channels").select(`
                    *,
                    owner:owner_id(id, username, name, avatar_url)
                `);e.includePrivate||(t=t.eq("is_private",!1)),e.sort==="trending"?t=t.order("energy_score",{ascending:!1}):e.sort==="members"?t=t.order("member_count",{ascending:!1}):t=t.order("created_at",{ascending:!1}),t=t.limit(e.limit||50);const{data:s,error:r}=await t;if(r)throw r;return s||[]}catch(t){return console.error("Error getting vibe rooms:",t),[]}}async searchVibeRooms(e,t=20){try{const{data:s,error:r}=await h.from("channels").select("*").or(`name.ilike.%${e}%,description.ilike.%${e}%`).eq("is_private",!1).limit(t);if(r)throw r;return s||[]}catch(s){return console.error("Error searching vibe rooms:",s),[]}}async getTrendingVibeRooms(e=10){return this.getVibeRooms({sort:"trending",limit:e})}async getSuggestedVibeRooms(e,t=10){try{const{data:s}=await h.from("post_reactions").select("reaction_type").eq("user_id",e).limit(100),r=[...new Set((s||[]).map(o=>o.reaction_type))],{data:n,error:a}=await h.from("channels").select("*").eq("is_private",!1).contains("vibe_tags",r).limit(t);if(a)throw a;return n||[]}catch(s){return console.error("Error getting suggested vibe rooms:",s),[]}}async getRoomDetails(e){try{const{data:t,error:s}=await h.from("channels").select(`
                    *,
                    owner:owner_id(id, username, name, avatar_url)
                `).eq("id",e).single();if(s)throw s;return t}catch(t){return console.error("Error getting room details:",t),null}}async getRoomPosts(e,t=50){try{const{data:s,error:r}=await h.from("community_posts").select(`
                    *,
                    user:user_id(id, username, name, avatar_url),
                    reactions:post_reactions(*)
                `).eq("community_id",e).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return(s||[]).map(a=>({...a,energy:this.calculatePostEnergy(a)})).sort((a,o)=>o.energy-a.energy)}catch(s){return console.error("Error getting room posts:",s),[]}}calculatePostEnergy(e){const t={heat:15,wild:12,mindblown:10,respect:8,admire:7,relate:6,laugh:5,like:3,dislike:-2,gross:-3,cap:-1};let s=0;(e.reactions||[]).forEach(o=>{s+=t[o.reaction_type]||1});const r=(e.comment_count||0)*5,a=(new Date-new Date(e.created_at))/(1e3*60*60)*2;return Math.max(s+r-a,0)}async joinRoom(e,t,s="new"){try{const{data:r,error:n}=await h.from("community_members").insert({community_id:e,user_id:t,role:s}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error joining room:",r),r}}async leaveRoom(e,t){try{const{error:s}=await h.from("community_members").delete().eq("community_id",e).eq("user_id",t);if(s)throw s;return!0}catch(s){throw console.error("Error leaving room:",s),s}}async isRoomMember(e,t){try{const{data:s,error:r}=await h.from("community_members").select("role").eq("community_id",e).eq("user_id",t).single();if(r&&r.code!=="PGRST116")throw r;return s?s.role:null}catch(s){return console.error("Error checking membership:",s),null}}async getRoomMembers(e,t=100){try{const{data:s,error:r}=await h.from("community_members").select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `).eq("community_id",e).order("reputation_score",{ascending:!1}).limit(t);if(r)throw r;return s||[]}catch(s){return console.error("Error getting room members:",s),[]}}async updateMemberRole(e,t,s){try{const{data:r,error:n}=await h.from("community_members").update({role:s}).eq("community_id",e).eq("user_id",t).select().single();if(n)throw n;return r}catch(r){throw console.error("Error updating member role:",r),r}}async updateReputation(e,t){try{const{data:s}=await h.from("community_posts").select("id").eq("user_id",e).eq("community_id",t),r=(s||[]).length,{data:n}=await h.from("post_reactions").select("*").in("post_id",(s||[]).map(p=>p.id)),a=(n||[]).length,{data:o}=await h.from("comments").select("*").in("post_id",(s||[]).map(p=>p.id)),c=(o||[]).length,l=r*10+a*5+c*3,{error:u}=await h.from("community_members").update({reputation_score:l}).eq("user_id",e).eq("community_id",t);if(u)throw u;return l}catch(s){return console.error("Error updating reputation:",s),0}}getReputationBadge(e){return e>=5e3?{icon:"👑",label:"Legend",class:"legend"}:e>=1e3?{icon:"⭐",label:"Core",class:"core"}:e>=500?{icon:"💫",label:"Regular",class:"regular"}:e>=100?{icon:"🌟",label:"Active",class:"active"}:{icon:"🆕",label:"New",class:"new"}}async getChatMessages(e,t=50){try{const{data:s,error:r}=await h.from("vibe_room_chat").select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `).eq("room_id",e).order("created_at",{ascending:!1}).limit(t);if(r)throw r;return(s||[]).reverse()}catch(s){return console.error("Error getting chat messages:",s),[]}}async sendChatMessage(e,t,s){try{const{data:r,error:n}=await h.from("vibe_room_chat").insert({room_id:e,user_id:t,content:s}).select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `).single();if(n)throw n;return r}catch(r){throw console.error("Error sending chat message:",r),r}}async addMedia(e,t,s){try{const{data:r,error:n}=await h.from("vibe_room_media").insert({room_id:e,user_id:t,title:s.title,media_url:s.url,media_type:s.type,embed_url:s.embedUrl}).select().single();if(n)throw n;return r}catch(r){throw console.error("Error adding media:",r),r}}async getRoomMedia(e,t=50){try{const{data:s,error:r}=await h.from("vibe_room_media").select(`
                    *,
                    user:user_id(id, username, name, avatar_url)
                `).eq("room_id",e).order("vote_count",{ascending:!1}).limit(t);if(r)throw r;return s||[]}catch(s){return console.error("Error getting room media:",s),[]}}async voteMedia(e,t=1){try{const{error:s}=await h.rpc("increment_media_votes",{media_id:e,increment_val:t});if(s)throw s;return!0}catch(s){return console.error("Error voting media:",s),!1}}async trackActivity(e,t){try{const{error:s}=await h.from("vibe_room_activity").upsert({room_id:e,user_id:t,last_active:new Date},{onConflict:"room_id,user_id"});if(s)throw s}catch(s){console.error("Error tracking activity:",s)}}async getActiveUserCount(e){try{const t=new Date(Date.now()-3e5).toISOString(),{count:s,error:r}=await h.from("vibe_room_activity").select("*",{count:"exact",head:!0}).eq("room_id",e).gte("last_active",t);if(r)throw r;return s||0}catch(t){return console.error("Error getting active count:",t),0}}}const R={getDominantMood(i){if(!i||Object.keys(i).length===0)return null;let e=0,t=null;for(const[s,r]of Object.entries(i))r>e&&(e=r,t=s);return t},post(i){const e=["Elevated","Deep Focus","Creative Flow","Zen","Hyper-Active"],t=e[Math.floor(Math.random()*e.length)],s=i.reactions||{},r=this.getDominantMood(s),n=window.App?.getCurrentUser?.()?.role==="admin";return`
            <div class="post-card glass-panel ${i.isSponsored?"sponsored-ad":""}" data-id="${i.id}" data-user-id="${i.userId}"${r?` data-mood="${r}"`:""}>
                ${i.isSponsored?'<span class="ad-label">Sponsored Vibe</span>':""}
                <div class="post-header">
                    <img src="${i.avatar}" class="user-avatar" alt="${i.displayName}" 
                         onclick="window.App.viewProfile('${i.userId}')" 
                         style="cursor: pointer;"
                         onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=default'">
                    <div class="user-info" onclick="window.App.viewProfile('${i.userId}')" style="cursor: pointer;">
                        <span class="name">${i.displayName} <span class="mind-state" title="Current Neural State">${t}</span></span>
                        <span class="handle">@${i.handle} • ${i.timestamp}</span>
                    </div>
                    <div class="post-options">
                        <button class="more-options" onclick="event.stopPropagation(); window.App.showPostMenu('${i.id}')">•••</button>
                    </div>
                </div>
                <div class="post-content">${i.content||""}</div>
                ${i.media?`<img src="${i.media}" class="post-media" loading="lazy" onerror="this.style.display='none'">`:""}
                <div class="post-actions">
                    <div class="reactions-container">
                        <div class="reactions-row row-1">
                            <button class="reaction-btn" data-type="like" title="Like">👍 <span>${s.like||0}</span></button>
                            <button class="reaction-btn" data-type="dislike" title="Dislike">👎 <span>${s.dislike||0}</span></button>
                            <button class="reaction-btn" data-type="gross" title="Gross">🤢 <span>${s.gross||0}</span></button>
                            <button class="reaction-btn" data-type="heat" title="Heat">🔥 <span>${s.heat||0}</span></button>
                            <button class="reaction-btn" data-type="cold" title="Cold">🥶 <span>${s.cold||0}</span></button>
                            <button class="reaction-btn" data-type="wild" title="Wild">🦁 <span>${s.wild||0}</span></button>
                        </div>
                        <div class="reactions-row row-2">
                            <button class="reaction-btn" data-type="mindblown" title="Mind Blown">🤯 <span>${s.mindblown||0}</span></button>
                            <button class="reaction-btn" data-type="respect" title="Respect">🙏 <span>${s.respect||0}</span></button>
                            <button class="reaction-btn" data-type="relate" title="Relate">💯 <span>${s.relate||0}</span></button>
                            <button class="reaction-btn" data-type="cap" title="Cap">🧢 <span>${s.cap||0}</span></button>
                            <button class="reaction-btn" data-type="laugh" title="Laugh">😂 <span>${s.laugh||0}</span></button>
                            <button class="reaction-btn" data-type="admire" title="Admire">✨ <span>${s.admire||0}</span></button>
                        </div>
                    </div>
                    <div class="actions-right">
                        <button class="action-btn action-debate" onclick="window.App.showDebateModal('${i.id}')">🗳️ Debate</button>
                        <button class="action-btn action-comment" onclick="window.App.showCommentModal('${i.id}')">💬 <span>${i.engagement||0}</span></button>
                    </div>
                </div>
                ${n?`
                <div class="admin-controls-inline">
                    <button class="admin-btn admin-btn-ban" onclick="window.App.handleBanUser('${i.userId}')">
                        <span class="admin-icon">🛡️</span> Ban User
                    </button>
                    <button class="admin-btn admin-btn-delete" onclick="window.App.handleDeletePost('${i.id}')">
                        <span class="admin-icon">🗑️</span> Delete Post
                    </button>
                </div>`:""}
            </div>`},room(i){let e="";if(i.expires_at){const r=new Date(i.expires_at)-new Date,n=Math.max(0,Math.floor(r/(1e3*60*60))),a=Math.max(0,Math.floor(r%(1e3*60*60)/(1e3*60)));e=`<span class="room-expiry ${n<2?"urgent":""}">⏳ ${n}h ${a}m left</span>`}return`
            <div class="room-card glass-panel animate-slide-up">
                <div class="room-status ${i.is_active?"online":""}"></div>
                <div class="room-header-info">
                    <h3>${i.name||"Unnamed Room"}</h3>
                    <span class="room-owner">by ${i.owner?.name||i.owner?.username||"System"}</span>
                </div>
                <p>${i.message_count||0} Interactions</p>
                ${e?`<div class="room-meta">${e}</div>`:""}
                <div class="room-avatars">
                    <img src="${i.owner?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+i.id}" class="mini-avatar" alt="">
                </div>
                <button class="btn-primary join-room-btn" onclick="window.App.joinSyncRoom('${i.id}')">Sync In</button>
            </div>`},chatMessage(i){const e=i.reactions||{},t=Object.entries(e).length>0?Object.entries(e).slice(0,3).map(([s,r])=>`<span class="chat-reaction">${this.getReactionEmoji(s)} ${r}</span>`).join(""):"";return`
            <div class="chat-message" data-id="${i.id}">
                <img src="${i.senderAvatar||"https://api.dicebear.com/7.x/avataaars/svg?seed="+i.senderId}" class="chat-avatar">
                <div class="chat-message-content">
                    <strong>${i.senderName||"User"}</strong>
                    <p>${i.content}</p>
                    <div class="chat-reactions-row">
                        ${t}
                        <button class="add-reaction-btn" onclick="window.App.showChatReactionPicker('${i.id}')">+</button>
                    </div>
                </div>
            </div>`},getReactionEmoji(i){return{like:"👍",dislike:"👎",gross:"🤢",heat:"🔥",cold:"🥶",wild:"🦁",mindblown:"🤯",respect:"🙏",relate:"💯",cap:"🧢",laugh:"😂",admire:"✨"}[i]||"👍"},getReactionLabel(i){return{like:"Like",dislike:"Dislike",gross:"Gross",heat:"Heat",cold:"Cold",wild:"Wild",mindblown:"Mind Blown",respect:"Respect",relate:"Relate",cap:"Cap",laugh:"Laugh",admire:"Admire"}[i]||i},video(i){return`
            <div class="vibe-video-card glass-panel">
                ${i.video_url?`<video src="${i.video_url}" loop muted playsinline style="width:100%;border-radius:8px"></video>`:`<div class="video-placeholder">📺 ${i.title||"Untitled Stream"}</div>`}
                <div class="video-overlay">
                    <div class="video-meta">
                        <h4>${i.title||"Untitled"}</h4>
                        <p>${i.description||""}</p>
                    </div>
                    <div class="video-reactions-sidebar">
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${i.id}', 'like')" title="Like">👍</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${i.id}', 'heat')" title="Heat">🔥</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${i.id}', 'wild')" title="Wild">🦁</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${i.id}', 'mindblown')" title="Mindblown">🤯</button>
                        <button class="stream-reaction" onclick="window.App.sendStreamReaction('${i.id}', 'admire')" title="Admire">✨</button>
                    </div>
                </div>
                <div class="floating-reactions" id="floating-reactions-${i.id}"></div>
            </div>`},adminPanel(i,e=[]){return`
            <div class="admin-dashboard animate-fade-in">
                <div class="admin-header">
                    <h2>Neural Network Administration</h2>
                    <p>Central Control Unit for VibeHub Ecosystem</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Total Consciousnesses</span>
                        <span class="stat-value">${i.users}</span>
                    </div>
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Active Vibrations</span>
                        <span class="stat-value">${i.activeNow}</span>
                    </div>
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Neural Signals (Total)</span>
                        <span class="stat-value">${i.postsToday}</span>
                    </div>
                    <div class="stat-card glass-panel">
                        <span class="stat-label">Pending Reports</span>
                        <span class="stat-value">${i.reports}</span>
                    </div>
                </div>

                <div class="admin-tools-grid">
                    <div class="tool-section glass-panel">
                        <h3><span class="icon">🔗</span> Neural Link (Account Merge)</h3>
                        <p>Consolidate neural patterns from legacy identities into a single unified stream.</p>
                        <div class="tool-inputs">
                            <input type="email" id="merge-legacy-email" placeholder="Legacy Email" class="login-input" style="margin:5px 0">
                            <input type="text" id="merge-target-username" placeholder="Target Username" class="login-input" style="margin:5px 0">
                            <button class="btn-primary" onclick="window.App.handleAccountMerge()">Initiate Neural Link</button>
                        </div>
                    </div>

                    <div class="tool-section glass-panel">
                        <h3><span class="icon">🛡️</span> Ecosystem Moderation</h3>
                        <p>Direct intervention in the vibe ecosystem.</p>
                        <div class="tool-actions">
                            <button class="btn-secondary" onclick="window.App.showToast('Reports view coming soon')">View Critical Reports</button>
                            <button class="btn-warning" onclick="window.App.showToast('Broadcast sent to all users')">Broadcast Global Vibe</button>
                        </div>
                    </div>
                </div>

                ${e.length>0?`
                <div class="tool-section glass-panel" style="margin-top:20px">
                    <h3><span class="icon">👥</span> User Management</h3>
                    <div style="overflow-x:auto">
                        <table style="width:100%;border-collapse:collapse;font-size:0.85rem">
                            <thead>
                                <tr style="text-align:left;border-bottom:1px solid rgba(255,255,255,0.1)">
                                    <th style="padding:8px">User</th>
                                    <th style="padding:8px">Email</th>
                                    <th style="padding:8px">Role</th>
                                    <th style="padding:8px">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${e.map(t=>`
                                <tr style="border-bottom:1px solid rgba(255,255,255,0.05)">
                                    <td style="padding:8px">
                                        <img src="${t.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+t.id}"
                                            style="width:24px;height:24px;border-radius:50%;vertical-align:middle;margin-right:6px">
                                        ${t.name||t.username||"Unknown"}
                                    </td>
                                    <td style="padding:8px;color:var(--text-secondary)">${t.email||""}</td>
                                    <td style="padding:8px">
                                        <span class="mind-state">${t.role||"user"}</span>
                                    </td>
                                    <td style="padding:8px">
                                        ${t.role!=="admin"?`<button class="btn-danger btn-small" onclick="window.App.handleBanUser('${t.id}')">Ban</button>`:""}
                                    </td>
                                </tr>`).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>`:""}
            </div>`},messagingView(i=[]){return`
            <div class="messaging-view">
                <div class="conversations-list glass-panel">
                    <h3>Conversations</h3>
                    <div id="conversation-items">
                        ${i.length>0?i.map(e=>this.conversationItem(e)).join(""):'<p class="empty-conversations">No conversations yet.</p>'}
                    </div>
                </div>
                <div class="chat-area glass-panel" id="chat-area">
                    <div class="chat-header">
                        <h3 id="chat-partner-name">Select a conversation</h3>
                    </div>
                    <div class="messages-list" id="messages-list">
                        <!-- Messages will be loaded here -->
                        <p class="empty-chat">Start a conversation or select one from the left.</p>
                    </div>
                    <div class="message-input-area hidden" id="message-input-area">
                        <textarea id="message-text" placeholder="Type your message..." rows="1"></textarea>
                        <button id="send-message-btn" class="btn-primary">Send</button>
                    </div>
                </div>
            </div>
        `},conversationItem(i){const e=i.last_message?`: ${i.last_message.content.substring(0,30)}...`:"",t=i.participants?i.participants.map(s=>s.username||s.display_name).join(", "):"Unknown Participants";return`
            <div class="conversation-item" data-conversation-id="${i.id}" onclick="window.App.selectConversation('${i.id}')">
                <div class="conversation-info">
                    <span class="conversation-title">${t}</span>
                    <span class="conversation-snippet">${e}</span>
                </div>
                ${i.unread_count?`<span class="unread-badge">${i.unread_count}</span>`:""}
            </div>
        `},comment(i,e=0){const t=i.reactions||{},s=i.replies&&i.replies.length>0,r=e>0?`style="margin-left: ${e*40}px"`:"";let n="";return s&&(n=`
                <div class="comment-replies">
                    ${i.replies.map(a=>this.comment(a,e+1)).join("")}
                </div>
            `),`
            <div class="comment-card" data-id="${i.id}" ${r}>
                <img src="${i.avatar||"https://api.dicebear.com/7.x/avataaars/svg?seed="+i.userId}" 
                     class="comment-avatar" alt="${i.displayName}">
                <div class="comment-body">
                    <div class="comment-header">
                        <strong>${i.displayName||"User"}</strong>
                        <span class="comment-time">${i.timestamp||""}</span>
                    </div>
                    <div class="comment-text">${i.content||""}</div>
                    ${i.audioUrl?`<audio controls src="${i.audioUrl}" style="width:100%;margin:8px 0"></audio>`:""}
                    <div class="comment-actions">
                        <div class="reactions-row">
                            <button class="reaction-btn" data-type="like">👍 <span>${t.like||0}</span></button>
                            <button class="reaction-btn" data-type="dislike">👎 <span>${t.dislike||0}</span></button>
                            <button class="reaction-btn" data-type="gross">🤢 <span>${t.gross||0}</span></button>
                            <button class="reaction-btn" data-type="heat">🔥 <span>${t.heat||0}</span></button>
                            <button class="reaction-btn" data-type="cold">🥶 <span>${t.cold||0}</span></button>
                            <button class="reaction-btn" data-type="wild">🦁 <span>${t.wild||0}</span></button>
                            <button class="reaction-btn" data-type="mindblown">🤯 <span>${t.mindblown||0}</span></button>
                            <button class="reaction-btn" data-type="respect">🙏 <span>${t.respect||0}</span></button>
                            <button class="reaction-btn" data-type="relate">💯 <span>${t.relate||0}</span></button>
                            <button class="reaction-btn" data-type="cap">🧢 <span>${t.cap||0}</span></button>
                            <button class="reaction-btn" data-type="laugh">😂 <span>${t.laugh||0}</span></button>
                            <button class="reaction-btn" data-type="admire">✨ <span>${t.admire||0}</span></button>
                        </div>
                        <button class="action-btn" onclick="window.App.showReplyModal('${i.id}')">Reply</button>
                    </div>
                    ${n}
                </div>
            </div>`},commentsModal(i,e=[]){return`
            <div class="comments-modal">
                <div class="modal-header">
                    <h2>Vibe Responses</h2>
                    <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
                </div>
                <div class="comments-list" id="comments-list">
                    ${e.length>0?e.map(t=>R.comment(t)).join(""):'<p class="empty-comments">No responses yet. Be the first!</p>'}
                </div>
                <div class="comment-input-area">
                    <img src="${window.App?.getCurrentUser?.()?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed=default"}" 
                         class="comment-avatar-input">
                    <div style="flex:1">
                        <textarea id="comment-text" placeholder="Add your response..." rows="2"></textarea>
                        <div class="comment-input-actions">
                            <label class="btn-secondary" style="cursor:pointer;padding:4px 8px;font-size:0.8rem">
                                🎤 Upload
                                <input type="file" accept="audio/*" id="comment-audio" style="display:none">
                            </label>
                            <button class="btn-secondary" style="padding:4px 8px;font-size:0.8rem" onclick="window.App.startCommentAudioRecording('${i}')">
                                🎤 Record
                            </button>
                            <label class="btn-secondary" style="cursor:pointer;padding:4px 8px;font-size:0.8rem">
                                📹 Upload
                                <input type="file" accept="video/*" id="comment-video" style="display:none">
                            </label>
                            <button class="btn-secondary" style="padding:4px 8px;font-size:0.8rem" onclick="window.App.startCommentVideoRecording('${i}')">
                                📹 Record
                            </button>
                            <button class="btn-primary" onclick="window.App.submitComment('${i}')">Respond</button>
                        </div>
                    </div>
                </div>
            </div>`},friendCard(i,e=!1){const t=i.friendId||i.requestId;return`
            <div class="friend-card glass-panel" data-id="${t}">
                <img src="${i.avatarUrl||"https://api.dicebear.com/7.x/avataaars/svg?seed="+t}" 
                     class="friend-avatar" alt="${i.name||i.username}">
                <div class="friend-info">
                    <strong>${i.name||i.username||"User"}</strong>
                    <p class="text-dim">@${i.username||"user"}</p>
                </div>
                <div class="friend-actions">
                    ${e?`<button class="btn-primary btn-small" onclick="window.App.acceptFriend('${i.requestId}')">Accept</button>
                           <button class="btn-secondary btn-small" onclick="window.App.rejectFriend('${i.requestId}')">Decline</button>`:`<button class="btn-vibe btn-small" onclick="window.App.sendVibeSignal('${t}')" title="Send Vibe">⚡</button>
                           <button class="btn-secondary btn-small" onclick="window.App.unfriend('${t}')">Remove</button>
                           <button class="btn-primary btn-small" onclick="window.App.startMessage('${t}')">Message</button>
                           <button class="btn-primary btn-small" onclick="window.App.navigateToProfile('${t}')">View</button>`}
                </div>
            </div>`},userSearchCard(i){return`
            <div class="friend-card glass-panel" data-id="${i.id}">
                <img src="${i.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+i.id}" 
                     class="friend-avatar" alt="${i.name||i.username}">
                <div class="friend-info">
                    <strong>${i.name||i.username||"User"}</strong>
                    <p class="text-dim">@${i.username||"user"}</p>
                </div>
                <div class="friend-actions">
                    <button class="btn-primary btn-small" onclick="window.App.sendFriendRequest('${i.id}')">Add Friend</button>
                </div>
            </div>`},topEight(i){const e=8-i.length;return`
            <div class="top-eight glass-panel">
                <h3>Top Eight</h3>
                <div class="top-eight-grid">
                    ${i.map(t=>`
                        <div class="top-eight-slot filled" onclick="window.App.navigateToProfile('${t.id}')">
                            <img src="${t.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+t.id}" 
                                 alt="${t.username}">
                            <span class="top-eight-name">${t.username}</span>
                        </div>
                    `).join("")}
                    ${Array(e).fill(0).map(()=>`
                        <div class="top-eight-slot empty">
                            <span>+</span>
                        </div>
                    `).join("")}
                </div>
            </div>`},debateRoom(i,e,t=null){const s=e.total_participants>0?Math.round(e.side_a_count/e.total_participants*100):50,r=100-s;return`
            <div class="debate-room glass-panel">
                <div class="debate-header">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
                        <h2 class="debate-title">${i.title}</h2>
                        ${i.created_by===window.App?.getCurrentUser?.()?.id?`<button class="btn-danger btn-small" onclick="window.App.closeDebateRoom('${i.id}')" title="Close this debate" style="font-size:0.75rem;padding:4px 12px;flex-shrink:0">Close Debate</button>`:""}
                    </div>
                    <p class="debate-description">${i.description||"Join the debate!"}</p>
                    <div class="debate-stats">
                        <div class="stat-bar">
                            <div class="stat-segment side-a" style="width: ${s}%"></div>
                            <div class="stat-segment side-b" style="width: ${r}%"></div>
                        </div>
                        <div class="stat-labels">
                            <span class="side-a-label">${i.side_a_label}: ${e.side_a_count}</span>
                            <span class="total-participants">${e.total_participants} participants</span>
                            <span class="side-b-label">${i.side_b_label}: ${e.side_b_count}</span>
                        </div>
                    </div>
                </div>
                
                ${t?`
                    <div class="debate-your-side">
                        <p>You're on <strong>${t==="a"?i.side_a_label:i.side_b_label}</strong></p>
                        <button class="btn-secondary btn-small" onclick="window.App.switchDebateSide('${i.id}')">Switch Side</button>
                    </div>
                `:`
                    <div class="debate-join-prompt">
                        <p>Choose your side to participate:</p>
                        <div class="debate-sides">
                            <button class="btn-debate-side side-a" onclick="window.App.joinDebateSide('${i.id}', 'a')">
                                <span class="side-emoji">🅰️</span>
                                <span class="side-name">${i.side_a_label}</span>
                            </button>
                            <button class="btn-debate-side side-b" onclick="window.App.joinDebateSide('${i.id}', 'b')">
                                <span class="side-emoji">🅱️</span>
                                <span class="side-name">${i.side_b_label}</span>
                            </button>
                        </div>
                    </div>
                `}
            </div>`},debateComments(i,e,t={}){return!i||i.length===0?'<div class="debate-empty"><p>No comments on this side yet. Be the first!</p></div>':`
            <div class="debate-comments-side ${e}">
                ${i.map(s=>{const r=t[s.id]||{score:0};return`
                    <div class="debate-comment">
                        <img src="${s.users?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+s.user_id}" 
                             class="debate-comment-avatar" alt="${s.users?.name||"User"}">
                        <div class="debate-comment-body">
                            <div class="debate-comment-header">
                                <strong>${s.users?.name||s.users?.username||"User"}</strong>
                                <span class="comment-time">${new Date(s.created_at).toLocaleString()}</span>
                            </div>
                            <p class="debate-comment-text">${s.text}</p>
                            <div class="debate-comment-votes">
                                <button class="vote-btn upvote" onclick="event.stopPropagation(); window.App.voteDebateComment('${s.id}', 1)" title="Upvote">&#9650;</button>
                                <span class="vote-score ${r.score>0?"positive":r.score<0?"negative":""}">${r.score||0}</span>
                                <button class="vote-btn downvote" onclick="event.stopPropagation(); window.App.voteDebateComment('${s.id}', -1)" title="Downvote">&#9660;</button>
                            </div>
                        </div>
                    </div>
                `}).join("")}
            </div>`},debateModal(i,e=null){return`
            <div class="debate-modal">
                <div class="modal-header">
                    <h2>${e?e.title:"Start a Debate"}</h2>
                    <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
                </div>
                ${e?`
                    <div id="debate-content" style="padding:20px">
                        <div class="debate-loading">Loading debate...</div>
                    </div>
                `:`
                    <div class="debate-create-form" style="padding:20px">
                        <input type="text" id="debate-title" placeholder="Debate topic..." 
                               style="width:100%;padding:12px;margin-bottom:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main)">
                        <textarea id="debate-description" placeholder="Describe the debate..." rows="3"
                                  style="width:100%;padding:12px;margin-bottom:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);resize:vertical"></textarea>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
                            <input type="text" id="debate-side-a" placeholder="Side A label" value="Side A"
                                   style="padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main)">
                            <input type="text" id="debate-side-b" placeholder="Side B label" value="Side B"
                                   style="padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main)">
                        </div>
                        <button class="btn-primary" style="width:100%" onclick="window.App.createDebateRoom('${i}')">Start Debate</button>
                    </div>
                `}
            </div>`}},d={user:null,currentView:"start",posts:[],notifications:[],syncRooms:[],messages:[],theme:"dark",viewData:{},navStack:[],modalOpen:!1},an=new Set(["home","vibestream","syncrooms","communities","debate","gameroom","search","applications","notifications","messages","profile","settings","rules","login","register","admin","friends","vibematch"]),Dt=new Set(["home","notifications","messages","profile","settings","friends","vibematch","syncrooms","admin","vibestream","gameroom","communities","debate"]);function F(i){return typeof i=="string"&&an.has(i)}function qt(i=typeof window<"u"?window.location.hash:""){const e=String(i||"").replace(/^#/,"").replace(/^\/+/,"").split("?")[0];if(!e)return null;const[t,...s]=e.split("/");return{view:t.toLowerCase(),param:s.join("/")||null}}function Nt(i,e){return i==="profile"&&e?`#profile/${encodeURIComponent(e)}`:`#${i}`}function on(){try{const i=typeof navigator<"u"&&navigator.userAgent||"",e=/Android/i.test(i)&&(/;\s?wv\)/.test(i)||/\bwv\b/.test(i)),t=/iPhone|iPad|iPod/i.test(i)&&!/Safari/i.test(i),s=typeof window<"u"&&window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches||typeof navigator<"u"&&navigator.standalone===!0;return!!(e||t||s)}catch{return!1}}class cn{constructor(){this.services={auth:new Gi,data:new Ki,video:new Ji,chat:new Yi,admin:new Xi,friends:new Qi,messaging:new Zi,notifications:new en,vibeSignals:new tn,debates:new sn,profile:new rn,vibeRooms:new nn},this.activeGlowPostId=null,this.glowTimeout=null,this.init()}getCurrentUser(){return d.user}async init(){console.log("Vibehub Initializing..."),window.triggerReactionPopup=this.triggerReactionPopup.bind(this);try{this.showLoadingScreen(),this.setupOfflineDetection(),this.setupGlobalErrorHandlers(),"serviceWorker"in navigator&&window.location.protocol==="https:"&&navigator.serviceWorker.register("./service-worker.js").catch(t=>console.log("Service Worker registration failed:",t)),this.setupEventListeners(),this.setupResilience();let e=null;try{e=await this.services.auth.checkSession()}catch(t){console.warn("Session restore failed (continuing signed out):",t)}e&&(d.user=e),this.setupRealtime(),this.initParticleBackground()}catch(e){console.error("VibeHub init error:",e),this.handleUnexpectedError(e)}finally{setTimeout(()=>{d.user?this.transitionToApp():this.transitionToLogin()},2e3)}}setupGlobalErrorHandlers(){window.addEventListener("error",e=>{if(e&&e.target&&e.target!==window){console.warn("[VibeHub] Resource failed to load:",e.target?.src||e.target?.href);return}console.error("[VibeHub] Uncaught error:",e?.error||e?.message),this.handleUnexpectedError(e?.error||e?.message)}),window.addEventListener("unhandledrejection",e=>{console.error("[VibeHub] Unhandled promise rejection:",e?.reason),this.handleUnexpectedError(e?.reason),e&&typeof e.preventDefault=="function"&&e.preventDefault()})}handleUnexpectedError(e){const t=Date.now();if(!(this._lastUnexpectedErrorAt&&t-this._lastUnexpectedErrorAt<4e3)){this._lastUnexpectedErrorAt=t;try{const s=document.getElementById("view-container");(!s||s.innerHTML.trim()==="")&&d.currentView&&d.currentView!=="start"&&this.renderFriendlyFallback(d.currentView,e),document.getElementById("app")&&!document.getElementById("app").classList.contains("hidden")&&this.showToast(be(e)?"Connection issue — we kept your page and session intact. 🔌":"Something hiccupped — your page and session are intact. ⚠️")}catch(s){console.error("[VibeHub] Error boundary failed:",s)}}}renderFriendlyFallback(e,t){const s=document.getElementById("view-container");if(!s)return;const r=be(t)||!M.isOnline;s.innerHTML=`
            <div class="view-header animate-fade">
                <h1 class="view-title">${r?"Reconnecting…":"We could not load that"}</h1>
                <p class="text-dim">
                    ${r?"The VibeHub server is temporarily unreachable. Your session is safe and we are retrying automatically.":"That section could not be displayed. Nothing was lost."}
                </p>
            </div>
            <div class="empty-state">
                <span style="font-size:3rem">${r?"🔌":"⚠️"}</span>
                <p>${r?"Waiting for the connection to come back.":"Try again or head back home."}</p>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px">
                    <button class="btn-primary" onclick="window.App.renderView('${String(e).replace(/'/g,"")}')">Try Again</button>
                    <button class="btn-secondary" onclick="window.App.navigate('home')">Go to Home</button>
                </div>
            </div>`}setupResilience(){try{M.subscribe((e,t)=>this.onSupabaseStateChange(e,t)),(typeof navigator>"u"||navigator.onLine)&&M.probeSoon(1500)}catch(e){console.warn("Resilience setup failed:",e)}}onSupabaseStateChange(e,t){if(e==="online"){this.hideConnectionBanner(),this._wasDegraded&&(this._wasDegraded=!1,this.showToast("Reconnected to VibeHub ✨"),this.refreshViewAfterRecovery());const s=Be.load();s&&s.draft&&s.draft.text&&this.showToast("Connection restored — tap “Broadcast Vibe” to publish your saved draft.");return}(e==="reconnecting"||e==="unavailable")&&(this._wasDegraded=!0,this.showConnectionBanner(e,t))}async refreshViewAfterRecovery(){if(!(!d.user||!F(d.currentView)))try{d.currentView==="home"?await this.renderHomeFeed(d.currentHomeTab||"vibeline"):await this.renderView(d.currentView,!1)}catch(e){console.warn("Post-recovery refresh failed:",e)}}showConnectionBanner(e,t){let s=document.getElementById("connection-banner");s||(s=document.createElement("div"),s.id="connection-banner",s.setAttribute("role","status"),s.setAttribute("aria-live","polite"),s.style.cssText=`
                position: fixed;
                left: 50%;
                transform: translateX(-50%) translateY(-140px);
                bottom: calc(78px + env(safe-area-inset-bottom, 0px));
                z-index: 10050;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 10px 14px;
                border-radius: 12px;
                background: rgba(20, 12, 28, 0.96);
                border: 1px solid rgba(255, 120, 60, 0.45);
                color: #fff;
                font-size: 0.85rem;
                max-width: 92vw;
                box-shadow: 0 10px 30px rgba(0,0,0,0.45);
                transition: transform 0.35s ease, opacity 0.35s ease;
                opacity: 0;
                pointer-events: none;
            `,document.body.appendChild(s));const r=t&&t.retryInMs?Math.round(t.retryInMs/1e3):null;s.innerHTML=`
            <span aria-hidden="true">🔌</span>
            <span>${e==="unavailable"?"VibeHub is offline. Everything on this page still works; retrying automatically":"Reconnecting to VibeHub…"}</span>
            <button id="connection-retry-btn" style="background:none;border:1px solid rgba(255,255,255,0.3);color:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;font-size:0.8rem">Retry now</button>
            ${r?`<span style="opacity:0.7">(${r}s)</span>`:""}
        `,s.style.pointerEvents="auto",requestAnimationFrame(()=>{s.style.opacity="1",s.style.transform="translateX(-50%) translateY(0)"});const n=document.getElementById("connection-retry-btn");n&&(n.onclick=async()=>{n.disabled=!0,n.textContent="Checking…",await M.probeNow({automatic:!0}),M.isOnline||(n.disabled=!1,n.textContent="Retry now")})}hideConnectionBanner(){const e=document.getElementById("connection-banner");e&&(e.style.opacity="0",e.style.transform="translateX(-50%) translateY(-140px)",e.style.pointerEvents="none")}setupOfflineDetection(){const e=document.createElement("div");e.id="offline-banner",e.className="offline-banner",e.innerHTML="⚠️ You are offline. Some features may not work.",document.body.appendChild(e),window.addEventListener("online",()=>{e.classList.remove("show"),this.showToast("Back online! 🌐")}),window.addEventListener("offline",()=>{e.classList.add("show"),this.showToast("You are offline 📵")}),navigator.onLine||e.classList.add("show")}showSkeletonLoading(e,t="posts"){if(!e)return;let s="";t==="posts"?s=Array(3).fill(0).map(()=>`
                <div class="post-card glass-panel skeleton-post">
                    <div class="skeleton-header">
                        <div class="skeleton-avatar skeleton"></div>
                        <div class="skeleton-text">
                            <div class="skeleton-line skeleton" style="width: 30%;"></div>
                            <div class="skeleton-line skeleton short"></div>
                        </div>
                    </div>
                    <div class="skeleton-content skeleton"></div>
                    <div class="skeleton-line skeleton" style="width: 60%;"></div>
                </div>
            `).join(""):t==="profile"&&(s=`
                <div class="profile-container">
                    <div class="profile-banner">
                        <div class="profile-header glass-panel">
                            <div class="skeleton-avatar skeleton" style="width: 140px; height: 140px;"></div>
                            <div style="flex: 1;">
                                <div class="skeleton-line skeleton" style="width: 40%; margin-bottom: 10px;"></div>
                                <div class="skeleton-line skeleton short"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `),e.innerHTML=s}handleError(e,t="operation"){if(console.error(`Error during ${t}:`,e),!navigator.onLine){this.showToast("No internet connection. Please check your network. 📵");return}if(e?.message?.includes("JWT")){this.showToast("Session expired. Please log in again. 🔑"),this.handleLogout();return}if(e?.code==="PGRST301"){this.showToast("Database error. Please try again later. 🗄️");return}this.showToast(`Failed to ${t}. Please try again. ⚠️`)}setupRealtime(){try{this.services.data.subscribeToPosts(e=>{console.log("New post received:",e),this.showNewPostToast(e),d.currentView==="home"&&d.currentHomeTab==="vibeline"&&this.showNewPostsIndicator()}),d.user&&this.subscribeToNotifications()}catch(e){console.warn("Realtime setup failed:",e)}}subscribeToNotifications(){if(d.user)try{const e=h.channel("notifications").on("postgres_changes",{event:"INSERT",schema:"public",table:"notifications",filter:`user_id=eq.${d.user.id}`},t=>{console.log("New notification:",t.new),this.handleNewNotification(t.new)}).subscribe();this.notificationSubscription=e}catch(e){console.error("Error subscribing to notifications:",e)}}handleNewNotification(e){this.showNotificationToast(e),this.updateNotificationBadges(),window.App?.playSound&&window.App.playSound("notification")}showNotificationToast(e){const s={friend_request:"🤝",friend_accepted:"✨",comment:"💬",message:"✉️",like:"❤️",mention:"@"}[e.type]||"🔔",r=document.createElement("div");r.className="notification-toast glass-panel",r.innerHTML=`
            <div class="notification-toast-icon">${s}</div>
            <div class="notification-toast-content">
                <div class="notification-toast-title">${e.title}</div>
                <div class="notification-toast-message">${e.message}</div>
            </div>
        `,r.style.cssText=`
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(-100px);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 15px 20px;
            border-radius: 12px;
            border: 1px solid rgba(157, 80, 187, 0.3);
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
            animation: toastSlideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            cursor: pointer;
            min-width: 300px;
            max-width: 90vw;
        `,r.addEventListener("click",()=>{this.navigateToNotificationSource(e),r.remove()}),document.body.appendChild(r),setTimeout(()=>{r.style.animation="toastSlideUp 0.3s ease forwards",setTimeout(()=>r.remove(),300)},5e3)}navigateToNotificationSource(e){switch(e.type){case"friend_request":case"friend_accepted":this.navigate("friends");break;case"comment":case"like":e.reference_id&&this.showCommentModal(e.reference_id);break;case"message":e.reference_id&&this.navigate("messages");break;default:this.navigate("notifications")}}async updateNotificationBadges(){if(d.user)try{const e=await this.services.notifications.getUnreadCount(d.user.id),t=document.getElementById("notif-badge");t&&(t.textContent=e,t.classList.toggle("hidden",e===0));const s=document.getElementById("sidebar-notif-badge");s&&(s.textContent=e,s.classList.toggle("hidden",e===0))}catch(e){console.error("Error updating notification badges:",e)}}showNewPostToast(e){const t=document.createElement("div");t.className="new-post-toast glass-panel",t.innerHTML=`
            <div class="new-post-toast-avatar">
                <img src="${e.avatar||"https://api.dicebear.com/7.x/avataaars/svg?seed=default"}" alt="">
            </div>
            <div class="new-post-toast-content">
                <strong>${e.displayName||"Someone"}</strong> just posted
            </div>
        `,t.style.cssText=`
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%) translateY(-100px);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 18px;
            border-radius: 25px;
            cursor: pointer;
            animation: toastSlideDown 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        `,t.addEventListener("click",()=>{this.navigate("home"),t.remove()}),document.body.appendChild(t),setTimeout(()=>{t.style.animation="toastSlideUp 0.3s ease forwards",setTimeout(()=>t.remove(),300)},4e3)}showNewPostsIndicator(){const e=document.getElementById("post-feed");if(!e||e.querySelector(".new-posts-indicator"))return;const t=document.createElement("div");t.className="new-posts-indicator",t.innerHTML=`
            <span>🆕 New posts available</span>
            <button onclick="window.App.renderHomeFeed('vibeline')">Load</button>
        `,t.style.cssText=`
            position: sticky;
            top: 10px;
            z-index: 100;
            background: linear-gradient(135deg, rgba(157, 80, 187, 0.9), rgba(255, 100, 50, 0.9));
            padding: 10px 15px;
            border-radius: 25px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            animation: indicatorPulse 2s ease-in-out infinite;
        `,e.insertBefore(t,e.firstChild)}initParticleBackground(){const e=document.getElementById("particle-background");if(!e)return;const t=30;for(let s=0;s<t;s++)this.createParticle(e)}createParticle(e){const t=document.createElement("div");t.className="bg-particle";const s=Math.random()*3+2,r=Math.random()*100,n=Math.random()*20+15,a=Math.random()*n,o=Math.random()*.3+.1;t.style.cssText=`
            position: absolute;
            width: ${s}px;
            height: ${s}px;
            background: rgba(255, 255, 255, ${o});
            border-radius: 50%;
            left: ${r}%;
            bottom: -10px;
            box-shadow: 0 0 ${s*2}px rgba(255, 255, 255, ${o*.5});
            animation: floatParticle ${n}s linear ${a}s infinite;
            pointer-events: none;
        `,e.appendChild(t)}showLoadingScreen(){const e=document.getElementById("loading-screen");e&&(e.style.visibility="visible",e.style.opacity="1",this.createStars(),this.initLoadingParticles())}transitionToLogin(){const e=document.getElementById("loading-screen"),t=document.getElementById("login-screen"),s=document.getElementById("app");e&&(e.style.opacity="0"),setTimeout(()=>{e&&(e.style.visibility="hidden"),t&&(t.style.opacity="1",t.style.visibility="visible",this.initLoginParticles()),s&&s.classList.add("hidden")},500),setTimeout(()=>{const r=document.getElementById("login-screen");r&&r.style.visibility!=="visible"&&(r.style.opacity="1",r.style.visibility="visible")},1200),this.resetAuthForms()}transitionToApp(){const e=document.getElementById("loading-screen"),t=document.getElementById("login-screen"),s=document.getElementById("app");e&&(e.style.opacity="0"),t&&(t.style.opacity="0"),setTimeout(()=>{e&&(e.style.visibility="hidden"),t&&(t.style.visibility="hidden"),s&&(s.classList.remove("hidden"),s.style.opacity="1"),this.enterAppAtRoute()},500),setTimeout(()=>{const r=document.getElementById("app");r&&r.classList.contains("hidden")&&(r.classList.remove("hidden"),r.style.opacity="1",this.enterAppAtRoute())},1200)}enterAppAtRoute(){if(!this._enteredApp){this._enteredApp=!0;try{this.restoreRouteFromHash()||this.navigate("home")}catch(e){console.error("[VibeHub] Route restore failed, showing home:",e),this.navigate("home")}}}async handleLogout(){await this.services.auth.logout(),d.user=null,this._enteredApp=!1,history.replaceState({view:"home"},"","#home"),this.resetAuthForms(),this.transitionToLogin()}resetAuthForms(){["login-email","login-password","signup-name","signup-username","signup-email","signup-password"].forEach(n=>{const a=document.getElementById(n);a&&(a.value="")});const e=document.querySelector("#login-form-view .login-submit");e&&(e.disabled=!1,e.innerHTML="<span>✨</span> Enter The Pulse");const t=document.querySelector("#signup-form-view .login-submit");t&&(t.disabled=!1,t.innerHTML="<span>🚀</span> Create Identity"),this._loginInProgress=!1,this._registerInProgress=!1;const s=document.getElementById("login-form-view"),r=document.getElementById("signup-form-view");s&&(s.style.display="block"),r&&(r.style.display="none")}openGameHub(){this.showLoadingScreen(),setTimeout(()=>{window.App.navigate("gameroom")},2e3)}viewProfile(e){this.navigate("profile",e)}createStars(){const e=document.getElementById("starfield");if(e)for(let t=0;t<200;t++){const s=document.createElement("div");s.className="star",s.style.left=`${Math.random()*100}%`,s.style.top=`${Math.random()*100}%`,s.style.animationDelay=`${Math.random()*2}s`,e.appendChild(s)}}initLoadingParticles(){const e=document.getElementById("loading-particles");if(e)for(let t=0;t<80;t++){const s=document.createElement("div");s.className="particle",s.style.left=`${Math.random()*100}%`,s.style.top=`${Math.random()*100}%`,e.appendChild(s)}}initLoginParticles(){const e=document.getElementById("login-particles");if(e)for(let t=0;t<60;t++){const s=document.createElement("div");s.className="particle",s.style.left=`${Math.random()*100}%`,s.style.top=`${Math.random()*100}%`,e.appendChild(s)}}setupEventListeners(){document.querySelectorAll(".nav-link").forEach(r=>{r.addEventListener("click",n=>{this.navigate(n.currentTarget.dataset.view)})});const e=document.getElementById("global-search");e&&e.addEventListener("input",r=>{r.target.value.length>0&&this.navigate("search")});const t=document.getElementById("create-post-btn");t&&t.addEventListener("click",()=>this.showCreatePostModal());const s=document.getElementById("admin-trigger");s&&s.addEventListener("click",()=>this.navigate("admin")),window.addEventListener("popstate",r=>{this.handleBackButton(r)}),window.addEventListener("hashchange",()=>{const r=qt();r&&F(r.view)&&r.view!==d.currentView&&this.navigate(r.view,r.view==="profile"?r.param:null)}),window.addEventListener("beforeunload",r=>{d.modalOpen&&(r.preventDefault(),r.returnValue="")})}restoreRouteFromHash({replace:e=!0}={}){const t=qt();if(!t)return!1;if(!F(t.view))return console.warn("[VibeHub] Unknown route in URL, falling back to home:",t.view),e&&history.replaceState({view:"home"},"","#home"),this.showToast("That link is not available — showing your feed instead."),!1;if(Dt.has(t.view)&&!d.user)return e&&history.replaceState({view:"home"},"","#home"),!1;const s=t.view==="profile"?t.param:null;return d.navStack=[],d.currentView=t.view,s&&(d.viewingUserId=s),this.renderView(t.view,!0),!0}handleBackButton(e){const t=document.getElementById("modal-container"),s=document.getElementById("mobile-sidebar");if(t&&!t.classList.contains("hidden")){this.closeModal(),history.pushState({view:d.currentView},"",`#${d.currentView}`);return}if(s&&!s.classList.contains("hidden")){this.toggleMobileMenu(),history.pushState({view:d.currentView},"",`#${d.currentView}`);return}if(e.state&&e.state.view){if(d.user&&e.state.view==="login"){history.pushState({view:d.currentView},"",`#${d.currentView}`);return}if(!F(e.state.view)){this.navigate("home");return}this.renderView(e.state.view,!1),e.state.view==="home"&&d.navStack.length<=1&&this.showExitConfirmation()}}showExitConfirmation(){this.showToast("Press back again to exit VibeHub 👋"),setTimeout(()=>{history.pushState({view:"home"},"","#home")},100)}navigate(e,t=null){if(F(e)||(e&&e!=="start"&&(console.warn("[VibeHub] navigate() blocked unknown view:",e),this.showToast("That section is not available yet.")),e="home",t=null),Dt.has(e)&&!d.user){this.handleLogout();return}d.currentView===e&&e!=="profile"&&d.currentView!=="start"||(d.navStack.push({view:d.currentView,data:d.viewData}),d.navStack.length>10&&d.navStack.shift(),e!=="profile"&&(d.viewingUserId=null),t&&(d.viewData=t,e==="profile"&&typeof t=="string"&&(d.viewingUserId=t)),history.pushState({view:e},"",Nt(e,typeof t=="string"?t:null)),this.renderView(e))}async renderView(e,t=!0){F(e)||(console.warn("[VibeHub] renderView() received invalid view:",e),e="home",history.replaceState({view:e},"","#home")),d.currentView=e;const s=document.getElementById("view-container");if(s){t&&document.querySelectorAll(".nav-link").forEach(r=>{r.classList.toggle("active",r.dataset.view===e)}),s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{switch(e){case"home":{await this.renderHomeFeed("vibeline");break}case"vibestream":{const r=await this.services.video.getVibeStream();s.innerHTML=this.getVibeStreamHTML(r),this.attachViewEvents();break}case"syncrooms":{const r=await this.services.chat.getSyncRooms();s.innerHTML=this.getSyncRoomsHTML(r);break}case"communities":{s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const[r,n,a]=await Promise.all([this.services.vibeRooms.getVibeRooms({sort:"newest",limit:50}),this.services.vibeRooms.getTrendingVibeRooms(6),d.user?this.services.vibeRooms.getSuggestedVibeRooms(d.user.id,6):Promise.resolve([])]);s.innerHTML=this.getCommunitiesHTML(r,n,a);break}case"debate":{s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const r=await this.services.debates.getActiveDebates();s.innerHTML=this.getDebatesListHTML(r);break}case"gameroom":{s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>',window.VibeHubUser={name:d.user?.name||d.user?.username||"Player",avatar:d.user?.avatar_emoji||"🧠"},s.innerHTML=`
                        <div class="gameroom-container">
                            <iframe 
                                src="vibehub-game-lobby-v9.html" 
                                class="gameroom-iframe"
                                allow="microphone; camera"
                            ></iframe>
                        </div>
                    `;break}case"search":{s.innerHTML=this.getSearchHTML(),this.attachSearchEvents();break}case"applications":{s.innerHTML=this.getApplicationsHTML();break}case"notifications":{s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const r=await this.services.notifications.getNotifications(d.user.id);s.innerHTML=this.getNotificationsHTML(r);break}case"messages":{s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const r=await this.services.messaging.getConversations(d.user.id);s.innerHTML=this.getMessagesHTML(r),this.attachMessagesEvents();break}case"profile":{if(d.viewingUserId&&d.viewingUserId!==d.user?.id){const r=await this.services.data.getUserById(d.viewingUserId);r?(s.innerHTML=await this.getProfileHTML(r,!1),this.attachProfileEvents()):s.innerHTML='<div class="error-view"><h2>User not found</h2></div>'}else s.innerHTML=await this.getProfileHTML(d.user,!0),this.attachProfileEvents();break}case"settings":{s.innerHTML=this.getSettingsHTML(),this.attachSettingsEvents();break}case"rules":{s.innerHTML=this.getRulesHTML();break}case"login":case"register":{s.innerHTML=this.getAuthHTML(e);break}case"admin":{if(d.user?.role!=="admin"&&d.user?.email!=="yamasseetechnology@gmail.com"){s.innerHTML='<div class="error-view"><h2>Access Denied</h2><p>Neural pattern not authorized for admin access.</p></div>';return}const r=await this.services.admin.getStats(),n=await this.services.admin.getAllUsers();s.innerHTML=R.adminPanel(r,n);break}case"friends":{s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const r=await this.getFriendsData();s.innerHTML=this.getFriendsHTML(r),this.attachFriendsEvents();break}case"vibematch":{if(!d.user){s.innerHTML='<div class="error-view"><h2>Please log in to see your vibe matches</h2></div>';break}s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const r=await this.services.data.getVibeMatches(d.user.id);s.innerHTML=this.getVibeMatchHTML(r);break}default:s.innerHTML=`
                        <div class="view-header animate-fade">
                            <h1 class="view-title">${e.charAt(0).toUpperCase()+e.slice(1)}</h1>
                            <p class="text-dim">This feature is coming soon to the Pulse.</p>
                        </div>
                        <div class="empty-state">
                            <span style="font-size:3rem">🚧</span>
                            <p>Nothing is broken — this section just has not launched yet.</p>
                            <button class="btn-primary" onclick="window.App.navigate('home')">Back to Home</button>
                        </div>`}}catch(r){console.error("renderView error:",r),be(r)||!M.isOnline?this.renderFriendlyFallback(e,r):s.innerHTML=`
                    <div class="error-view">
                        <h2>We could not load this section</h2>
                        <p class="text-dim">${r&&r.message?String(r.message).replace(/</g,"&lt;"):"Please try again in a moment."}</p>
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
                            <button class="btn-primary" onclick="window.App.renderView('${String(e).replace(/'/g,"")}')">Try Again</button>
                            <button class="btn-secondary" onclick="window.App.navigate('home')">Go to Home</button>
                        </div>
                    </div>`}}}getVibeStreamHTML(e){return`
            <div class="view-header animate-fade">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                    <div>
                        <h1 class="view-title">VibeStream</h1>
                        <p class="text-dim">Live neural broadcasts from the collective.</p>
                    </div>
                    <button class="btn-primary" onclick="window.App.showStartStreamModal()">📡 Start Stream</button>
                </div>
            </div>
            <div class="video-feed">
                ${e&&e.length>0?e.map(t=>R.video(t)).join(""):`<div class="empty-state">
                           <span style="font-size:3rem">📺</span>
                           <p>No streams active in the Pulse right now.</p>
                           <p class="text-dim">Be the first to go live!</p>
                       </div>`}
            </div>`}showStartStreamModal(){const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");!e||!t||(t.innerHTML='<div class="modal-header"><h2>Start a Stream</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:20px"><input type="text" id="stream-title" class="login-input" placeholder="Stream title" style="margin-bottom:15px;width:100%"><textarea id="stream-description" class="login-input" placeholder="What is your stream about?" rows="3" style="margin-bottom:15px;width:100%;resize:none"></textarea><button class="btn-primary" onclick="window.App.startStream()" style="width:100%">Go Live!</button></div>',e.classList.remove("hidden"),this.openModal())}async startStream(){const e=document.getElementById("stream-title")?.value?.trim(),t=document.getElementById("stream-description")?.value?.trim();if(!e){this.showToast("Please enter a stream title");return}try{await this.services.video.createStream(d.user.id,e,t||""),this.closeModal(),this.showToast("Stream created! Go live from your streaming tool."),this.navigate("vibestream")}catch(s){console.error("Error starting stream:",s),this.showToast("Could not start stream: "+s.message)}}getSyncRoomsHTML(e){return`
            <div class="view-header animate-fade">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                    <div>
                        <h1 class="view-title">Sync Rooms</h1>
                        <p class="text-dim">Real-time neural convergence spaces.</p>
                    </div>
                    <button class="btn-primary" onclick="window.App.showCreateSyncRoomModal()">+ Create Room</button>
                </div>
            </div>
            <div class="rooms-grid">
                ${e&&e.length>0?e.map(t=>R.room(t)).join(""):`<div class="empty-state">
                           <span style="font-size:3rem">💬</span>
                           <p>No active Sync Rooms. Be the first to open one.</p>
                       </div>`}
            </div>`}showCreateSyncRoomModal(){const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");!e||!t||(t.innerHTML=`
            <div class="modal-header">
                <h2>Create Sync Room</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div style="padding:20px">
                <input type="text" id="sync-room-name" class="login-input" placeholder="Room name" style="margin-bottom:15px;width:100%">
                <textarea id="sync-room-desc" class="login-input" placeholder="Description (optional)" rows="3" style="margin-bottom:15px;width:100%;resize:none"></textarea>
                <select id="sync-room-privacy" class="login-input" style="margin-bottom:15px;width:100%">
                    <option value="public">🌍 Public - Anyone can join</option>
                    <option value="friends">🤝 Friends Only</option>
                    <option value="private">🔒 Private - Invite only</option>
                </select>
                <button class="btn-primary" onclick="window.App.createSyncRoom()" style="width:100%">Create Room</button>
            </div>`,e.classList.remove("hidden"))}async createSyncRoom(){const e=document.getElementById("sync-room-name")?.value?.trim(),t=document.getElementById("sync-room-desc")?.value?.trim(),s=document.getElementById("sync-room-privacy")?.value;if(!e){this.showToast("Please enter a room name");return}try{await this.services.chat.createSyncRoom({name:e,description:t,privacy:s,ownerId:d.user.id}),this.closeModal(),this.showToast("Room created! 🎉"),this.navigate("syncrooms")}catch(r){this.showToast("Could not create room: "+r.message)}}async joinSyncRoom(e){const t=document.getElementById("view-container");t&&(t.innerHTML=`
            <div class="view-header animate-fade">
                <button class="btn-secondary" onclick="window.App.navigate('syncrooms')">← Back</button>
            </div>
            <div class="sync-room-chat glass-panel">
                <div class="sync-room-messages" id="sync-room-messages">
                    <div class="empty-state"><p>No messages yet. Start the conversation!</p></div>
                </div>
                <div class="sync-room-input">
                    <input type="text" id="sync-room-msg-input" placeholder="Type a message..." 
                           onkeydown="if(event.key==='Enter')window.App.sendSyncRoomMessage('${e}')">
                    <div class="quick-reactions">
                        <button onclick="window.App.sendQuickReaction('${e}', 'like')">👍</button>
                        <button onclick="window.App.sendQuickReaction('${e}', 'heat')">🔥</button>
                        <button onclick="window.App.sendQuickReaction('${e}', 'wild')">🦁</button>
                        <button onclick="window.App.sendQuickReaction('${e}', 'mindblown')">🤯</button>
                    </div>
                    <button class="btn-primary" onclick="window.App.sendSyncRoomMessage('${e}')">Send</button>
                </div>
            </div>`)}async sendSyncRoomMessage(e){const t=document.getElementById("sync-room-msg-input"),s=t?.value?.trim();if(s)try{await this.services.chat.sendSyncRoomMessage(e,d.user.id,s),t.value="",this.showToast("Message sent! ✨")}catch(r){this.showToast("Could not send: "+r.message)}}async sendQuickReaction(e,t){try{await this.services.chat.sendSyncRoomMessage(e,d.user.id,`[reaction:${t}]`)}catch(s){console.error("Quick reaction error:",s)}}async sendStreamReaction(e,t){const r={like:"👍",heat:"🔥",wild:"🦁",mindblown:"🤯",admire:"✨"}[t]||"👍",n=document.getElementById(`floating-reactions-${e}`);if(n){const a=document.createElement("span");a.className="floating-reaction",a.innerText=r,a.style.left=Math.random()*80+10+"%",n.appendChild(a),setTimeout(()=>a.remove(),2e3)}this.showToast(`Reacted ${r}`)}getCommunitiesHTML(e,t=[],s=[]){return`
            <div class="view-header animate-fade" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px">
                <div>
                    <h1 class="view-title">Vibe Rooms</h1>
                    <p class="text-dim">Find your frequency. Join the energy.</p>
                </div>
                <button class="btn-primary create-room-btn" onclick="window.App.showCreateRoomModal()">
                    <span class="btn-icon">+</span> Create Room
                </button>
            </div>
            
            <!-- Trending Section -->
            ${t.length>0?`
                <div class="vibe-rooms-section">
                    <h3 class="section-title">
                        <span class="title-icon">🔥</span> Trending Now
                    </h3>
                    <div class="vibe-rooms-grid">
                        ${t.map(r=>this.getVibeRoomCard(r)).join("")}
                    </div>
                </div>
            `:""}
            
            <!-- Suggested Section -->
            ${s.length>0?`
                <div class="vibe-rooms-section">
                    <h3 class="section-title">
                        <span class="title-icon">✨</span> Your Vibe Matches
                    </h3>
                    <div class="vibe-rooms-grid">
                        ${s.map(r=>this.getVibeRoomCard(r)).join("")}
                    </div>
                </div>
            `:""}
            
            <!-- All Rooms -->
            <div class="vibe-rooms-section">
                <h3 class="section-title">
                    <span class="title-icon">🌊</span> All Vibe Rooms
                </h3>
                <div class="vibe-rooms-grid">
                    ${e&&e.length>0?e.map(r=>this.getVibeRoomCard(r)).join(""):`<div class="empty-state">
                               <span style="font-size:3rem">🌊</span>
                               <p>No vibe rooms yet. Be the first to create one!</p>
                               <button class="btn-primary" onclick="window.App.showCreateRoomModal()" style="margin-top:15px">
                                   Create Vibe Room
                               </button>
                           </div>`}
                </div>
            </div>`}getVibeRoomCard(e){const t=e.energy_score>1e3?"high":e.energy_score>500?"medium":"low",s=e.active_count>5;return`
            <div class="vibe-room-card glass-panel animate-slide-up energy-${t}" 
                 onclick="window.App.openVibeRoom('${e.id}')"
                 style="background-image: ${e.cover_image_url?`url(${e.cover_image_url})`:"none"}">
                <div class="vibe-room-card-overlay"></div>
                <div class="vibe-room-content">
                    <div class="vibe-room-header">
                        <span class="vibe-room-emoji">${e.emoji_banner||"🌊"}</span>
                        ${s?'<span class="active-indicator">● Live</span>':""}
                    </div>
                    <h3 class="vibe-room-name">${e.name}</h3>
                    <p class="vibe-room-description">${e.description||"Join the energy."}</p>
                    <div class="vibe-room-tags">
                        ${(e.vibe_tags||[]).slice(0,3).map(r=>`
                            <span class="vibe-tag">${r}</span>
                        `).join("")}
                    </div>
                    <div class="vibe-room-stats">
                        <span class="stat">
                            <span class="stat-icon">👥</span> ${e.member_count||0}
                        </span>
                        <span class="stat">
                            <span class="stat-icon">⚡</span> ${e.energy_score||0}
                        </span>
                    </div>
                </div>
            </div>
        `}getDebatesListHTML(e){return`
            <div class="view-header animate-fade">
                <h1 class="view-title">Debate Rooms</h1>
                <p class="text-dim">Challenge perspectives. Shape the discourse.</p>
            </div>
            <div class="debates-list">
                ${e&&e.length>0?e.map(t=>`
                        <div class="debate-card glass-panel animate-slide-up" onclick="window.App.openDebateRoom('${t.id}')">
                            <div class="debate-header">
                                <h3>${t.title||"Untitled Debate"}</h3>
                                <div style="display:flex;align-items:center;gap:8px">
                                    <span class="debate-status ${t.status}">${t.status}</span>
                                    ${t.created_by?.id===window.App?.getCurrentUser?.()?.id?`<button class="btn-danger btn-small" onclick="event.stopPropagation(); window.App.closeDebateRoom('${t.id}')" title="Close Debate" style="font-size:0.7rem;padding:2px 8px">Close</button>`:""}
                                </div>
                            </div>
                            <p>${t.description||"Join the discussion."}</p>
                            <div class="debate-stats">
                                <span>👥 ${t.participant_count||0} participants</span>
                                <span>💬 ${t.comment_count||0} arguments</span>
                            </div>
                            <div class="debate-sides">
                                <span class="side-a">${t.side_a_label||"Side A"}</span>
                                <span class="vs">VS</span>
                                <span class="side-b">${t.side_b_label||"Side B"}</span>
                            </div>
                        </div>`).join(""):`<div class="empty-state">
                           <span style="font-size:3rem">🗳️</span>
                           <p>No active debates. Start one!</p>
                           <button class="btn-primary" onclick="window.App.showToast('Create debate feature coming soon!')">Start a Debate</button>
                       </div>`}
            </div>`}async openCommunity(e){const t=document.getElementById("view-container");if(t){t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{const s=await this.services.data.getCommunityDetails(e);if(!s){t.innerHTML='<div class="empty-state"><p>Community not found.</p></div>';return}const r=await this.services.data.isCommunityMember(e,d.user?.id);t.innerHTML=this.getCommunityDetailHTML(s,r),this.attachCommunityEvents(e)}catch{t.innerHTML='<div class="empty-state"><p>Could not load community.</p></div>'}}}getCommunityDetailHTML(e,t){const s=e.posts?.length>0?e.posts.map(r=>`
                <div class="post-card glass-panel">
                    <div class="post-header">
                        <img src="${r.avatar||"https://api.dicebear.com/7.x/avataaars/svg?seed="+r.userId}" class="post-avatar" onclick="window.App.navigate('profile', '${r.userId}')" style="cursor: pointer;">
                        <div>
                            <strong onclick="window.App.navigate('profile', '${r.userId}')" style="cursor: pointer;">${r.displayName||r.handle||"User"}</strong>
                            <span class="text-dim">@${r.user?.username||"user"}</span>
                        </div>
                    </div>
                    <p class="post-content">${r.content}</p>
                </div>
            `).join(""):'<div class="empty-state"><p>No posts yet. Be the first to post!</p></div>';return`
            <div class="view-header animate-fade">
                <button class="btn-secondary" onclick="window.App.navigate('communities')" style="margin-bottom:10px">← Back</button>
                <div class="community-header-main">
                    <span class="community-icon-large">${e.emoji_banner||"👥"}</span>
                    <div>
                        <h1 class="view-title">${e.name}</h1>
                        <p class="text-dim">${e.description||""}</p>
                        <span class="community-category">${e.category||"General"}</span>
                        <span class="text-dim" style="margin-left:10px">${e.memberCount||0} members</span>
                    </div>
                </div>
                ${t?`<button class="btn-secondary" onclick="window.App.leaveCommunity('${e.id}')">Leave</button>`:`<button class="btn-primary" onclick="window.App.joinCommunity('${e.id}')">Join Community</button>`}
            </div>
            ${t?`
                <div class="post-composer glass-panel" style="margin-bottom:20px;padding:15px">
                    <textarea id="community-post-input" placeholder="Post to ${e.name}..." rows="3" style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:12px;color:var(--text-primary);resize:none"></textarea>
                    <button class="btn-primary" onclick="window.App.postToCommunity('${e.id}')" style="margin-top:10px">Post</button>
                </div>
            `:'<div class="glass-panel" style="padding:20px;text-align:center;margin-bottom:20px"><p>Join this community to post and interact!</p></div>'}
            <div class="community-posts">
                ${s}
            </div>`}attachCommunityEvents(e){}async joinCommunity(e){try{await this.services.data.joinCommunity(e,d.user.id),this.showToast("Welcome to the community! 🎉"),await this.openCommunity(e)}catch(t){this.showToast("Could not join: "+t.message)}}async leaveCommunity(e){if(confirm("Leave this community?"))try{await this.services.data.leaveCommunity(e,d.user.id),this.showToast("You left the community."),this.navigate("communities")}catch(t){this.showToast("Could not leave: "+t.message)}}async postToCommunity(e){const t=document.getElementById("community-post-input"),s=t?.value?.trim();if(!s){this.showToast("Write something first!");return}try{await this.services.data.postToCommunity(e,d.user.id,s),t.value="",this.showToast("Posted to community! ✨"),await this.openCommunity(e)}catch(r){this.showToast("Could not post: "+r.message)}}showCreateRoomModal(){const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");t.innerHTML=`
            <div class="create-room-modal">
                <div class="modal-header">
                    <h2>Create Vibe Room</h2>
                    <button class="modal-close" onclick="window.App.closeModal()">×</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Room Name</label>
                        <input type="text" id="room-name" class="login-input" placeholder="Give your room a name..." maxlength="50">
                    </div>
                    
                    <div class="form-group">
                        <label>Description</label>
                        <textarea id="room-description" class="login-input" placeholder="What's the vibe?" rows="3" maxlength="200"></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Emoji</label>
                        <input type="text" id="room-emoji" class="login-input" placeholder="🌊" maxlength="2" value="🌊">
                    </div>
                    
                    <div class="form-group">
                        <label>Vibe Tags (comma separated)</label>
                        <input type="text" id="room-tags" class="login-input" placeholder="chill, music, art...">
                    </div>
                    
                    <div class="form-group">
                        <label>Cover Image URL (optional)</label>
                        <input type="text" id="room-cover" class="login-input" placeholder="https://...">
                    </div>
                    
                    <div class="form-group">
                        <label>Privacy</label>
                        <select id="room-privacy" class="login-input">
                            <option value="false">Public - Anyone can join</option>
                            <option value="true">Private - Request to join</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Rules (optional)</label>
                        <textarea id="room-rules" class="login-input" placeholder="Set the tone for your room..." rows="3"></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="window.App.closeModal()">Cancel</button>
                    <button class="btn-primary" onclick="window.App.createVibeRoom()">Create Room</button>
                </div>
            </div>
        `,e.classList.remove("hidden")}async createVibeRoom(){const e=document.getElementById("room-name")?.value?.trim(),t=document.getElementById("room-description")?.value?.trim(),s=document.getElementById("room-emoji")?.value?.trim()||"🌊",r=document.getElementById("room-tags")?.value?.trim(),n=document.getElementById("room-cover")?.value?.trim(),a=document.getElementById("room-privacy")?.value==="true",o=document.getElementById("room-rules")?.value?.trim();if(!e){this.showToast("Please enter a room name");return}const c=r?r.split(",").map(l=>l.trim()).filter(l=>l):[];try{const l=await this.services.vibeRooms.createVibeRoom(d.user.id,{name:e,description:t,emoji:s,tags:c,coverImage:n,isPrivate:a,rules:o});this.closeModal(),this.showToast("Vibe Room created! 🎉"),this.openVibeRoom(l.id)}catch(l){console.error("Error creating room:",l),this.showToast("Could not create room: "+l.message)}}async openVibeRoom(e){const t=document.getElementById("view-container");if(t){t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{const s=await this.services.vibeRooms.getRoomDetails(e);if(!s){t.innerHTML='<div class="empty-state"><p>Vibe Room not found.</p></div>';return}const r=await this.services.vibeRooms.isRoomMember(e,d.user?.id),n=!!r,a=r==="owner";n&&this.services.vibeRooms.trackActivity(e,d.user.id),t.innerHTML=this.getVibeRoomDetailHTML(s,n,a,r),this.attachVibeRoomEvents(e,n),n&&this.loadVibeRoomTab(e,"feed")}catch(s){console.error("Error opening vibe room:",s),t.innerHTML='<div class="empty-state"><p>Could not load Vibe Room.</p></div>'}}}getVibeRoomDetailHTML(e,t,s,r){const n=e.cover_image_url?`background-image: linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.8)), url(${e.cover_image_url})`:"background: linear-gradient(135deg, var(--primary-purple), var(--primary-orange))";return`
            <div class="vibe-room-container" data-room-id="${e.id}">
                <!-- Room Header -->
                <div class="vibe-room-header" style="${n}">
                    <button class="btn-back" onclick="window.App.navigate('communities')">← Back</button>
                    
                    <div class="vibe-room-identity">
                        <span class="room-emoji">${e.emoji_banner||"🌊"}</span>
                        <h1 class="room-name">${e.name}</h1>
                        <p class="room-description">${e.description||""}</p>
                        
                        <div class="room-tags">
                            ${(e.vibe_tags||[]).map(a=>`<span class="vibe-tag-large">${a}</span>`).join("")}
                        </div>
                        
                        <div class="room-stats-bar">
                            <span class="stat"><span class="stat-icon">👥</span> ${e.member_count||0} members</span>
                            <span class="stat"><span class="stat-icon">⚡</span> ${e.energy_score||0} energy</span>
                            ${e.is_private?'<span class="stat private">🔒 Private</span>':'<span class="stat public">🌐 Public</span>'}
                        </div>
                    </div>
                    
                    <div class="room-actions">
                        ${t?`
                                <button class="btn-secondary" onclick="window.App.leaveVibeRoom('${e.id}')">Leave</button>
                                ${s?`<button class="btn-secondary" onclick="window.App.showRoomSettings('${e.id}')">Settings</button>`:""}
                            `:`<button class="btn-primary join-room-btn" onclick="window.App.joinVibeRoom('${e.id}')">Join Room</button>`}
                    </div>
                </div>
                
                ${t?`
                    <!-- Room Tabs -->
                    <div class="vibe-room-tabs">
                        <button class="room-tab active" data-tab="feed" onclick="window.App.switchVibeRoomTab('${e.id}', 'feed')">
                            <span class="tab-icon">📝</span> Feed
                        </button>
                        <button class="room-tab" data-tab="chat" onclick="window.App.switchVibeRoomTab('${e.id}', 'chat')">
                            <span class="tab-icon">💬</span> Chat
                        </button>
                        <button class="room-tab" data-tab="media" onclick="window.App.switchVibeRoomTab('${e.id}', 'media')">
                            <span class="tab-icon">🎵</span> Media
                        </button>
                        <button class="room-tab" data-tab="members" onclick="window.App.switchVibeRoomTab('${e.id}', 'members')">
                            <span class="tab-icon">👥</span> Members
                        </button>
                    </div>
                    
                    <!-- Tab Content -->
                    <div class="vibe-room-content" id="vibe-room-content">
                        <div class="loader-view"><div class="spinner"></div></div>
                    </div>
                `:`
                    <div class="join-prompt glass-panel">
                        <p>Join this Vibe Room to see the feed, chat, and connect with members.</p>
                        <button class="btn-primary" onclick="window.App.joinVibeRoom('${e.id}')">Join Now</button>
                    </div>
                `}
            </div>
        `}async loadVibeRoomTab(e,t){const s=document.getElementById("vibe-room-content");if(s){s.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{let r="";switch(t){case"feed":r=await this.getVibeRoomFeed(e);break;case"chat":r=await this.getVibeRoomChat(e);break;case"media":r=await this.getVibeRoomMedia(e);break;case"members":r=await this.getVibeRoomMembers(e);break;default:r=await this.getVibeRoomFeed(e)}s.innerHTML=r,t==="chat"?this.startChatPolling(e):this.stopChatPolling()}catch(r){console.error("Error loading tab:",r),s.innerHTML='<div class="empty-state"><p>Could not load content.</p></div>'}}}async switchVibeRoomTab(e,t){document.querySelectorAll(".room-tab").forEach(s=>{s.classList.toggle("active",s.dataset.tab===t)}),await this.loadVibeRoomTab(e,t)}async getVibeRoomFeed(e){const t=await this.services.vibeRooms.getRoomPosts(e,50);return t.length===0?`
                <div class="empty-state">
                    <span style="font-size:3rem">📝</span>
                    <p>No posts yet. Start the conversation!</p>
                </div>
                <div class="post-composer glass-panel">
                    <textarea id="room-post-input" class="login-input" placeholder="Share your vibe..." rows="3"></textarea>
                    <button class="btn-primary" onclick="window.App.postToVibeRoom('${e}')">Post</button>
                </div>
            `:`
            <div class="vibe-room-feed">
                <div class="post-composer glass-panel">
                    <textarea id="room-post-input" class="login-input" placeholder="Share your vibe..." rows="3"></textarea>
                    <button class="btn-primary" onclick="window.App.postToVibeRoom('${e}')">Post</button>
                </div>
                
                ${t.map((s,r)=>`
                    <div class="room-post-card glass-panel energy-${s.energy>100?"high":s.energy>50?"medium":"low"}" style="--post-rank: ${r}">
                        ${r<3?`<div class="trending-badge">🔥 Trending #${r+1}</div>`:""}
                        <div class="post-header">
                            <img src="${s.avatar||"https://api.dicebear.com/7.x/avataaars/svg?seed="+s.userId}" class="post-avatar" onclick="window.App.navigate('profile', '${s.userId}')" style="cursor: pointer;">
                            <div class="post-meta">
                                <strong onclick="window.App.navigate('profile', '${s.userId}')" style="cursor: pointer;">${s.displayName||s.handle}</strong>
                                <span class="text-dim">@${s.user?.username}</span>
                            </div>
                            <span class="post-energy">⚡ ${s.energy}</span>
                        </div>
                        <p class="post-content">${s.content}</p>
                        ${s.media_url?`<img src="${s.media_url}" class="post-media">`:""}
                    </div>
                `).join("")}
            </div>
        `}async getVibeRoomChat(e){const t=await this.services.vibeRooms.getChatMessages(e,50);return`
            <div class="vibe-room-chat">
                <div class="chat-messages" id="chat-messages">
                    ${t.length===0?'<div class="chat-empty">No messages yet. Say hi! 👋</div>':t.map(s=>`
                            <div class="chat-message">
                                <img src="${s.avatar||"https://api.dicebear.com/7.x/avataaars/svg?seed="+s.userId}" class="chat-avatar" onclick="window.App.navigate('profile', '${s.userId}')" style="cursor: pointer;">
                                <div class="chat-content">
                                    <div class="chat-header">
                                        <strong onclick="window.App.navigate('profile', '${s.userId}')" style="cursor: pointer;">${s.displayName||s.handle}</strong>
                                        <span class="chat-time">${new Date(s.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>
                                    </div>
                                    <p class="chat-text">${s.content}</p>
                                </div>
                            </div>
                        `).join("")}
                </div>
                <div class="chat-input-area glass-panel">
                    <input type="text" id="chat-input" class="login-input" placeholder="Type a message..." onkeypress="if(event.key==='Enter')window.App.sendChatMessage('${e}')">
                    <button class="btn-primary" onclick="window.App.sendChatMessage('${e}')">Send</button>
                </div>
            </div>
        `}async getVibeRoomMedia(e){const t=await this.services.vibeRooms.getRoomMedia(e,50);return`
            <div class="vibe-room-media">
                <div class="media-upload glass-panel">
                    <button class="btn-secondary" onclick="window.App.showAddMediaModal('${e}')">+ Add Media</button>
                </div>
                
                ${t.length===0?'<div class="empty-state"><span style="font-size:3rem">🎵</span><p>No media yet. Add some vibes!</p></div>':`<div class="media-grid">
                        ${t.map(s=>`
                            <div class="media-card glass-panel">
                                ${s.embed_url?`<div class="media-embed">${s.embed_url}</div>`:`<div class="media-preview ${s.media_type}">${s.media_type==="video"?"▶️":s.media_type==="audio"?"🎵":"🖼️"}</div>`}
                                <div class="media-info">
                                    <h4>${s.title||"Untitled"}</h4>
                                    <p>by ${s.user?.name||s.user?.username}</p>
                                    <span class="media-votes">▲ ${s.vote_count}</span>
                                </div>
                            </div>
                        `).join("")}
                    </div>`}
            </div>
        `}async getVibeRoomMembers(e){return`
            <div class="vibe-room-members">
                <div class="members-grid">
                    ${(await this.services.vibeRooms.getRoomMembers(e,100)).map(s=>{const r=this.services.vibeRooms.getReputationBadge(s.reputation_score);return`
                            <div class="member-card glass-panel">
                                <img src="${s.user?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+s.user.id}" class="member-avatar" onclick="window.App.navigate('profile', '${s.user.id}')" style="cursor: pointer;">
                                <div class="member-info">
                                    <strong onclick="window.App.navigate('profile', '${s.user.id}')" style="cursor: pointer;">${s.user?.name||s.user?.username}</strong>
                                    <span class="member-role ${s.role}">${s.role}</span>
                                    <span class="reputation-badge ${r.class}">${r.icon} ${r.label} (${s.reputation_score})</span>
                                </div>
                            </div>
                        `}).join("")}
                </div>
            </div>
        `}startChatPolling(e){this.chatPollInterval=setInterval(async()=>{const t=await this.services.vibeRooms.getChatMessages(e,50);this.updateChatDisplay(t)},5e3)}stopChatPolling(){this.chatPollInterval&&(clearInterval(this.chatPollInterval),this.chatPollInterval=null)}updateChatDisplay(e){const t=document.getElementById("chat-messages");if(!t)return;const s=t.querySelectorAll(".chat-message").length;e.length!==s&&(t.innerHTML=e.map(r=>`
                <div class="chat-message">
                    <img src="${r.user?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+r.user.id}" class="chat-avatar" onclick="window.App.navigate('profile', '${r.user.id}')" style="cursor: pointer;">
                    <div class="chat-content">
                        <div class="chat-header">
                            <strong onclick="window.App.navigate('profile', '${r.user.id}')" style="cursor: pointer;">${r.user?.name||r.user?.username}</strong>
                            <span class="chat-time">${new Date(r.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>
                        </div>
                        <p class="chat-text">${r.content}</p>
                    </div>
                </div>
            `).join(""),t.scrollTop=t.scrollHeight)}async sendChatMessage(e){const t=document.getElementById("chat-input"),s=t?.value?.trim();if(s)try{await this.services.vibeRooms.sendChatMessage(e,d.user.id,s),t.value="";const r=await this.services.vibeRooms.getChatMessages(e,50);this.updateChatDisplay(r)}catch{this.showToast("Could not send message")}}async postToVibeRoom(e){const t=document.getElementById("room-post-input"),s=t?.value?.trim();if(!s){this.showToast("Write something first!");return}try{await this.services.data.postToCommunity(e,d.user.id,s),t.value="",this.showToast("Posted! ✨"),this.loadVibeRoomTab(e,"feed"),await this.services.vibeRooms.updateReputation(d.user.id,e)}catch(r){this.showToast("Could not post: "+r.message)}}async joinVibeRoom(e){try{await this.services.vibeRooms.joinRoom(e,d.user.id),this.showToast("Welcome to the Vibe Room! 🎉"),this.openVibeRoom(e)}catch(t){this.showToast("Could not join: "+t.message)}}async leaveVibeRoom(e){if(confirm("Leave this Vibe Room?"))try{await this.services.vibeRooms.leaveRoom(e,d.user.id),this.showToast("You left the room."),this.navigate("communities")}catch(t){this.showToast("Could not leave: "+t.message)}}showRoomSettings(e){this.showToast("Room settings coming soon!")}showAddMediaModal(e){this.showToast("Add media feature coming soon!")}attachVibeRoomEvents(e,t){window.addEventListener("beforeunload",()=>{this.stopChatPolling()})}getSearchHTML(){return`
            <div class="view-header animate-fade">
                <h1 class="view-title">Search</h1>
                <p class="text-dim">Find minds, vibes, and frequencies.</p>
            </div>
            <div class="search-view">
                <div class="search-bar-large glass-panel">
                    <input type="text" id="search-input-main" class="login-input" placeholder="Search users, posts, hashtags..." style="margin:0;width:100%">
                    <button class="btn-primary" id="search-execute-btn" style="margin-top:10px;width:100%">🔍 Search</button>
                </div>
                <div id="search-results" class="search-results" style="margin-top:20px"></div>
            </div>`}getApplicationsHTML(){const t=on()?"_self":"_blank";return`
            <div class="view-header animate-fade">
                <h1 class="view-title">Apps</h1>
                <p class="text-dim">Launch ecosystem applications, premium extensions and interactive experiences built around VibeHub.</p>
            </div>
            <h2 class="section-title" style="margin-top:6px">Yamassee Ecosystem</h2>
            <div class="apps-grid animate-fade" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding: 10px 0;">
                ${[{name:"SalonGo",url:"https://salongo.org",tag:"💈 BOOKING",accent:"rgba(255, 120, 180, 0.45)",gradient:"linear-gradient(135deg, #7b1e4b, #ff9ec7)",emoji:"💈",description:"Book and manage salon appointments, services and client schedules on the go."},{name:"ServicesGuru",url:"https://servicesguru.org",tag:"🛠️ SERVICES",accent:"rgba(90, 200, 250, 0.45)",gradient:"linear-gradient(135deg, #0f3d5c, #6fd6ff)",emoji:"🛠️",description:"Discover, offer and manage professional services with providers and clients in one place."},{name:"One Dollar Dynasty",url:"https://onedollardynasty.win",tag:"💵 COMMERCE",accent:"rgba(120, 230, 150, 0.45)",gradient:"linear-gradient(135deg, #10421f, #7bea9b)",emoji:"💵",description:"Access affordable everyday deals and micro-commerce experiences from the Dynasty network."},{name:"Yamassee",url:"https://yamassee.cc",tag:"🌐 ECOSYSTEM",accent:"rgba(200, 150, 255, 0.45)",gradient:"linear-gradient(135deg, #2b1055, #b07bff)",emoji:"🌐",description:"The Yamassee ecosystem home — explore the full network of community sites and services."}].map(n=>`
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative; background: #110e1a;">
                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; background: ${n.gradient};">
                            ${n.emoji}
                        </div>
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid ${n.accent};">
                            ${n.tag}
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">${n.name}</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            ${n.description}
                        </p>
                        <a href="${n.url}"
                           class="btn-primary app-launch-link"
                           target="${t}"
                           rel="noopener noreferrer"
                           style="text-align: center; text-decoration: none; padding: 10px; margin-top: 10px; display: block; border-radius: 8px;">
                            Open ${n.name} ↗
                        </a>
                    </div>
                </div>`).join("")}
            </div>

            <h2 class="section-title" style="margin-top:20px">VibeHub Originals</h2>
            <div class="apps-grid animate-fade" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; padding: 10px 0;">

                <!-- Grimoire App -->
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative;">
                        <img src="Applications/Grimoire%20App%201/cover.png" alt="Grimoire Cover" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='vibehub-os-wallpaper.png'">
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid rgba(157, 80, 187, 0.4);">
                            📖 HERBAL SCIENCE
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">The Grimoire of Herbal Science</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            Explore a premium herbal grimoire application featuring deep scientific knowledge, tarot card draws, astrological connections, and interactive herb mixing calculations.
                        </p>
                        <a href="Applications/Grimoire%20App%201/index.html" target="${t}" rel="noopener noreferrer" class="btn-primary app-launch-link" style="text-align: center; text-decoration: none; padding: 10px; margin-top: 10px; display: block; border-radius: 8px;">
                            Launch Application ✦
                        </a>
                    </div>
                </div>

                <!-- Shatterbound -->
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative; background: #110e1a;">
                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; background: linear-gradient(135deg, #4b1248, #f0c27b);">
                            ⚔️
                        </div>
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid rgba(255, 100, 50, 0.4);">
                            🎮 VIBEHUB ORIGINAL
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">SHATTERBOUND — Nexus Crawler</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            Dive into Shatterbound, an original VibeHub side-project game. Build your character, traverse the mysterious Nexus grid, unlock upgrades, and defeat digital threats.
                        </p>
                        <a href="vibehub-shatterbound-v1.html" target="${t}" rel="noopener noreferrer" class="btn-primary app-launch-link" style="text-align: center; text-decoration: none; padding: 10px; margin-top: 10px; display: block; border-radius: 8px;">
                            Play Standalone ✦
                        </a>
                    </div>
                </div>

                <!-- GameHub -->
                <div class="app-card glass-panel" style="display: flex; flex-direction: column; overflow: hidden; height: 100%; border: 1px solid rgba(157, 80, 187, 0.2);">
                    <div style="height: 150px; overflow: hidden; position: relative; background: #0c1a1e;">
                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);">
                            🎮
                        </div>
                        <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(5, 5, 5, 0.8); padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-family: 'Space Mono'; border: 1px solid rgba(0, 180, 216, 0.4);">
                            👥 MULTIPLAYER
                        </div>
                    </div>
                    <div style="padding: 20px; display: flex; flex-direction: column; flex-grow: 1; gap: 10px;">
                        <h3 style="margin: 0; font-family: 'Syne'; font-size: 1.25rem;">GameHub Lobby</h3>
                        <p style="margin: 0; font-size: 0.9rem; color: var(--text-dim, #888); line-height: 1.4; flex-grow: 1;">
                            Connect with other users in the multiplayer game lobby. Enjoy in-app voice, real-time chat, and start multiplayer lobby sessions.
                        </p>
                        <button onclick="window.App.navigate('gameroom')" class="btn-primary" style="padding: 10px; margin-top: 10px; border: none; border-radius: 8px; cursor: pointer; width: 100%;">
                            Enter Lobby ✦
                        </button>
                    </div>
                </div>

            </div>`}getNotificationsHTML(e=[]){const t=e.length>0?e.map(s=>`
                <div class="notification-item ${s.is_read?"":"unread"}" data-id="${s.id}">
                    <div class="notification-icon">${this.getNotificationIcon(s.type)}</div>
                    <div class="notification-content">
                        <strong>${s.title}</strong>
                        <p>${s.message||""}</p>
                        <span class="notification-time">${this.formatTimeAgo(s.created_at)}</span>
                    </div>
                    <button class="notification-dismiss" onclick="window.App.dismissNotification('${s.id}')">✕</button>
                </div>
            `).join(""):`<div class="empty-state">
                <span style="font-size:3rem">🔔</span>
                <p>No new signals detected.</p>
               </div>`;return`
            <div class="view-header animate-fade">
                <h1 class="view-title">Alerts</h1>
                <p class="text-dim">Signals from the neural network.</p>
                ${e.some(s=>!s.is_read)?'<button class="btn-secondary" onclick="window.App.markAllNotificationsRead()">Mark All Read</button>':""}
            </div>
            <div class="notifications-list">
                ${t}
            </div>`}getNotificationIcon(e){return{friend_request:"🤝",friend_accepted:"✨",comment:"💬",message:"✉️",like:"❤️",mention:"@"}[e]||"🔔"}async dismissNotification(e){try{await this.services.notifications.markAsRead(e,d.user.id),this.navigate("notifications")}catch(t){console.error("Error dismissing notification:",t)}}async markAllNotificationsRead(){try{await this.services.notifications.markAllAsRead(d.user.id),this.showToast("All notifications marked as read"),this.navigate("notifications")}catch(e){console.error("Error marking all as read:",e)}}formatTimeAgo(e){const t=new Date(e),r=new Date-t;return r<6e4?"Just now":r<36e5?Math.floor(r/6e4)+"m ago":r<864e5?Math.floor(r/36e5)+"h ago":r<6048e5?Math.floor(r/864e5)+"d ago":t.toLocaleDateString()}getMessagesHTML(e=[]){const t=e.length>0;return`
            <div class="view-header animate-fade" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px">
                <div>
                    <h1 class="view-title">Messages</h1>
                    <p class="text-dim">Direct neural transmissions.</p>
                </div>
                <button class="btn-primary new-message-btn" onclick="window.App.showNewMessageDialog()">
                    <span>+</span> New Message
                </button>
            </div>
            <div class="messages-layout">
                <div class="conversations-list glass-panel">
                    <div class="conversations-header">
                        <h3>Chats</h3>
                        <span class="conversation-count">${e.length}</span>
                    </div>
                    <div class="conversations-scroll">
                        ${t?e.map(s=>{const r=s.participants[0]||{},n=this.onlineUsers?.has(r.id),a=s.participants.length>1,o=a?s.title||"Group Chat":r.name||r.username||"User",c=a?"https://api.dicebear.com/7.x/identicon/svg?seed="+s.id:r.avatarUrl||"https://api.dicebear.com/7.x/avataaars/svg?seed="+r.id;return`
                                    <div class="conversation-item ${s.unreadCount>0?"unread":""}" 
                                         data-id="${s.id}" 
                                         onclick="window.App.openConversation('${s.id}')">
                                        <div class="conversation-avatar-container">
                                            <img src="${c}" class="conversation-avatar">
                                            ${!a&&n?'<span class="online-indicator"></span>':""}
                                        </div>
                                        <div class="conversation-info">
                                            <div class="conversation-name-row">
                                                <strong>${o}</strong>
                                                ${s.unreadCount>0?`<span class="unread-badge">${s.unreadCount}</span>`:""}
                                            </div>
                                            <p class="conversation-preview ${!s.lastMessage?.isRead&&!s.lastMessage?.isMine?"unread-text":""}">
                                                ${s.lastMessage?.isMine?"You: ":""}
                                                ${s.lastMessage?.mediaType==="voice"?"🎙️ Voice message":s.lastMessage?.content||"No messages yet"}
                                            </p>
                                            <span class="conversation-time">${s.lastMessage?this.formatMessageTime(s.lastMessage.createdAt):""}</span>
                                        </div>
                                    </div>
                                `}).join(""):`
                                <div class="empty-conversations">
                                    <span style="font-size:3rem">💬</span>
                                    <p class="text-dim">No conversations yet.</p>
                                    <button class="btn-secondary" onclick="window.App.showNewMessageDialog()" style="margin-top:15px">
                                        Start a conversation
                                    </button>
                                </div>
                            `}
                    </div>
                </div>
                <div class="conversation-view glass-panel" id="conversation-view">
                    <div class="empty-state">
                        <div class="empty-state-icon">💬</div>
                        <h3>Your Messages</h3>
                        <p>Select a conversation to start messaging,<br>or start a new one.</p>
                        <button class="btn-primary" onclick="window.App.showNewMessageDialog()" style="margin-top:20px">
                            New Message
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="new-message-modal" class="modal-overlay" style="display:none">
                <div class="modal-content glass-panel" style="max-width:500px">
                    <div class="modal-header">
                        <h3>New Message</h3>
                        <button class="modal-close" onclick="window.App.closeNewMessageDialog()">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="new-message-search">
                            <input type="text" 
                                   id="new-message-search" 
                                   class="login-input" 
                                   placeholder="Search for friends..."
                                   oninput="window.App.searchMessageRecipients(this.value)">
                        </div>
                        <div id="new-message-results" class="new-message-results">
                            <p class="text-dim" style="padding:20px;text-align:center">Type to search for friends</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="voice-record-modal" class="modal-overlay" style="display:none">
                <div class="modal-content glass-panel voice-modal">
                    <div class="voice-recording-container">
                        <div class="voice-waveform" id="voice-waveform">
                            ${Array(20).fill(0).map(()=>'<div class="waveform-bar" style="height:'+(Math.random()*40+10)+'px"></div>').join("")}
                        </div>
                        <div class="voice-timer" id="voice-timer">00:00</div>
                        <p class="voice-status">Recording...</p>
                        <div class="voice-actions">
                            <button class="voice-btn cancel" onclick="window.App.cancelVoiceRecording()">
                                <span>✕</span>
                            </button>
                            <button class="voice-btn record" id="voice-record-btn" onclick="window.App.stopVoiceRecording()">
                                <span>⏹</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>`}attachMessagesEvents(){this.subscribeToPresence()}subscribeToPresence(){this.presenceUnsubscribe&&this.presenceUnsubscribe(),this.presenceUnsubscribe=this.services.messaging.subscribeToPresence(e=>{this.onlineUsers=e,this.updateOnlineIndicators()})}updateOnlineIndicators(){document.querySelectorAll(".conversation-item").forEach(e=>{e.querySelector(".online-indicator")&&e.dataset.id})}showNewMessageDialog(){const e=document.getElementById("new-message-modal");e&&(e.style.display="flex",document.getElementById("new-message-search")?.focus())}closeNewMessageDialog(){const e=document.getElementById("new-message-modal");e&&(e.style.display="none")}async searchMessageRecipients(e){const t=document.getElementById("new-message-results");if(!e||e.length<2){t.innerHTML='<p class="text-dim" style="padding:20px;text-align:center">Type at least 2 characters to search</p>';return}t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{const r=(await this.services.friends.getFriends(d.user.id)).filter(n=>n.name?.toLowerCase().includes(e.toLowerCase())||n.username?.toLowerCase().includes(e.toLowerCase()));if(r.length===0){t.innerHTML='<p class="text-dim" style="padding:20px;text-align:center">No friends found</p>';return}t.innerHTML=r.map(n=>`
                <div class="recipient-item" onclick="window.App.startConversationWith('${n.friendId}')">
                    <img src="${n.avatarUrl||"https://api.dicebear.com/7.x/avataaars/svg?seed="+n.friendId}" 
                         class="recipient-avatar">
                    <div class="recipient-info">
                        <strong>${n.name||n.username}</strong>
                        <span class="text-dim">@${n.username}</span>
                    </div>
                </div>
            `).join("")}catch{t.innerHTML='<p class="text-dim" style="padding:20px;text-align:center">Error searching</p>'}}async startConversationWith(e){this.closeNewMessageDialog();try{const t=await this.services.messaging.startConversation(d.user.id,e);this.renderView("messages"),setTimeout(()=>this.openConversation(t),100)}catch(t){this.showToast("Could not start conversation: "+t.message)}}selectConversation(e){this.openConversation(e)}async openConversation(e){const t=document.getElementById("conversation-view");if(t){t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>',this.currentConversationId=e;try{const s=await this.services.messaging.getConversation(e,d.user.id);if(!s){t.innerHTML='<div class="empty-state"><p>Conversation not found.</p></div>';return}await this.services.messaging.markAsRead(e,d.user.id);const r=s.participants.filter(l=>l.id!==d.user.id),n=r.length>1||s.participants.length>2,a=n?s.title||"Group ("+s.participants.length+")":r[0]?.name||r[0]?.username||"User",o=!n&&this.onlineUsers?.has(r[0]?.id);t.innerHTML=`
                <div class="conversation-header">
                    <div class="conversation-header-info">
                        <img src="${n?"https://api.dicebear.com/7.x/identicon/svg?seed="+e:r[0]?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+r[0]?.id}" 
                             class="conversation-avatar-small">
                        <div class="conversation-header-text">
                            <strong>${a}</strong>
                            ${n?"":'<span class="online-status '+(o?"online":"offline")+'">'+(o?"● Online":"Offline")+"</span>"}
                        </div>
                    </div>
                    <button class="conversation-menu-btn" onclick="window.App.showConversationMenu('${e}')">
                        ⋮
                    </button>
                </div>
                
                <div class="messages-scroll" id="messages-scroll">
                    ${s.messages.length===0?'<div class="messages-empty"><p>No messages yet. Say hello! 👋</p></div>':s.messages.map((l,u)=>{const p=!l.isMine&&(u===0||s.messages[u-1].senderId!==l.senderId),m=l.reactions||[];return`
                                <div class="message ${l.isMine?"message-sent":"message-received"}" data-id="${l.id}">
                                    ${!l.isMine&&p?'<img src="'+(l.senderAvatar||"https://api.dicebear.com/7.x/avataaars/svg?seed="+l.senderId)+`" class="message-avatar" onclick="window.App.navigate('profile', '`+l.senderId+`')" style="cursor: pointer;">`:'<div class="message-avatar-placeholder"></div>'}
                                    <div class="message-content">
                                        ${l.replyTo?`
                                            <div class="message-reply">
                                                <span class="reply-line"></span>
                                                <span class="reply-text">${l.replyToContent||"Replying to message"}</span>
                                            </div>
                                        `:""}
                                        <div class="message-bubble" onclick="window.App.showMessageActions('${l.id}', '${l.isMine}')">
                                            ${l.mediaType==="voice"?`<div class="voice-message" onclick="event.stopPropagation();window.App.playVoiceMessage('`+l.id+"', '"+l.mediaUrl+`')"><button class="voice-play-btn" id="play-btn-`+l.id+'">▶</button><div class="voice-waveform-mini">'+Array(15).fill(0).map(()=>'<div class="waveform-mini-bar" style="height:'+(Math.random()*20+5)+'px"></div>').join("")+'</div><span class="voice-duration">'+(l.duration||"0:00")+"</span></div>":"<p>"+this.escapeHtml(l.content)+"</p>"}
                                            <div class="message-meta">
                                                <span class="message-time">${this.formatMessageTime(l.createdAt)}</span>
                                                ${l.isMine?`
                                                    <span class="read-status ${l.readBy?.length>1?"read":"sent"}">
                                                        ${l.readBy?.length>1?"✓✓":"✓"}
                                                    </span>
                                                `:""}
                                                ${l.isEdited?'<span class="edited-tag">edited</span>':""}
                                            </div>
                                        </div>
                                        ${m.length>0?`
                                            <div class="message-reactions">
                                                ${m.map(g=>'<span class="reaction-badge" title="'+(g.user?.name||"Someone")+'">'+g.reaction_type+"</span>").join("")}
                                            </div>
                                        `:""}
                                    </div>
                                </div>
                            `}).join("")}
                    <div id="typing-indicator" class="typing-indicator" style="display:none">
                        <div class="typing-dots">
                            <span></span><span></span><span></span>
                        </div>
                        <span class="typing-text">typing...</span>
                    </div>
                </div>
                
                <div class="message-input-area">
                    <button class="message-attach-btn" onclick="window.App.showAttachMenu()">
                        <span>+</span>
                    </button>
                    <div class="message-input-container">
                        <input type="text" 
                               id="message-input" 
                               placeholder="Type a message..." 
                               onkeydown="window.App.handleMessageKeydown(event, '${e}')"
                               oninput="window.App.handleTyping('${e}')">
                        <button class="voice-record-btn" onclick="window.App.startVoiceRecording('${e}')">
                            🎙️
                        </button>
                    </div>
                    <button class="message-send-btn" onclick="window.App.sendMessage('${e}')">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                        </svg>
                    </button>
                </div>
            `;const c=document.getElementById("messages-scroll");c&&(c.scrollTop=c.scrollHeight),this.subscribeToConversation(e)}catch(s){console.error("Error opening conversation:",s),t.innerHTML='<div class="empty-state"><p>Could not load conversation.</p></div>'}}}subscribeToConversation(e){this.messageSubscription&&this.messageSubscription(),this.typingSubscription&&this.typingSubscription(),this.messageSubscription=this.services.messaging.subscribeToMessages(e,t=>{t.sender_id!==d.user.id&&this.appendMessage(t)}),this.typingSubscription=this.services.messaging.subscribeToTyping(e,t=>{this.showTypingIndicator(t)})}appendMessage(e){const t=document.getElementById("messages-scroll");if(!t)return;const s=document.getElementById("typing-indicator");s&&(s.style.display="none");const r=`
            <div class="message message-received" data-id="${e.id}">
                <img src="${e.sender?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.sender_id}" class="message-avatar" onclick="window.App.navigate('profile', '${e.sender_id}')" style="cursor: pointer;">
                <div class="message-content">
                    <div class="message-bubble">
                        <p>${this.escapeHtml(e.content)}</p>
                        <div class="message-meta">
                            <span class="message-time">${this.formatMessageTime(e.created_at)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;t.insertAdjacentHTML("beforeend",r),t.scrollTop=t.scrollHeight}showTypingIndicator(e){const t=document.getElementById("typing-indicator");if(t)if(e.is_typing&&e.user_id!==d.user.id){t.style.display="flex";const s=document.getElementById("messages-scroll");s&&(s.scrollTop=s.scrollHeight)}else t.style.display="none"}handleTyping(e){this.typingTimeout&&clearTimeout(this.typingTimeout),this.services.messaging.sendTypingStatus(e,!0),this.typingTimeout=setTimeout(()=>{this.services.messaging.sendTypingStatus(e,!1)},3e3)}handleMessageKeydown(e,t){e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),this.sendMessage(t))}async sendMessage(e){const t=document.getElementById("message-input"),s=t?.value?.trim();if(s)try{await this.services.messaging.sendMessage(e,d.user.id,s),t.value="";const r=document.getElementById("messages-scroll");if(r){const n={id:"temp-"+Date.now(),content:s,created_at:new Date().toISOString(),isMine:!0,sender_id:d.user.id},a=`
                    <div class="message message-sent" data-id="${n.id}">
                        <div class="message-avatar-placeholder"></div>
                        <div class="message-content">
                            <div class="message-bubble">
                                <p>${this.escapeHtml(s)}</p>
                                <div class="message-meta">
                                    <span class="message-time">${this.formatMessageTime(n.created_at)}</span>
                                    <span class="read-status sent">✓</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;r.insertAdjacentHTML("beforeend",a),r.scrollTop=r.scrollHeight}this.services.messaging.sendTypingStatus(e,!1),this.typingTimeout&&clearTimeout(this.typingTimeout)}catch(r){this.showToast("Could not send message: "+r.message)}}startVoiceRecording(e){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){this.showToast("Voice recording not supported in your browser");return}this.voiceConversationId=e,this.voiceRecording=!0,this.voiceStartTime=Date.now();const t=document.getElementById("voice-record-modal");t&&(t.style.display="flex"),navigator.mediaDevices.getUserMedia({audio:!0}).then(s=>{this.voiceStream=s,this.voiceRecorder=new MediaRecorder(s),this.voiceChunks=[],this.voiceRecorder.ondataavailable=r=>{r.data.size>0&&this.voiceChunks.push(r.data)},this.voiceRecorder.start(),this.startVoiceTimer(),this.animateVoiceWaveform()}).catch(s=>{console.error("Error accessing microphone:",s),this.showToast("Could not access microphone"),this.cancelVoiceRecording()})}startVoiceTimer(){const e=document.getElementById("voice-timer");this.voiceTimerInterval=setInterval(()=>{const t=Math.floor((Date.now()-this.voiceStartTime)/1e3),s=Math.floor(t/60).toString().padStart(2,"0"),r=(t%60).toString().padStart(2,"0");e&&(e.textContent=s+":"+r)},1e3)}animateVoiceWaveform(){const e=document.querySelectorAll("#voice-waveform .waveform-bar");this.waveformInterval=setInterval(()=>{e.forEach(t=>{t.style.height=Math.random()*50+10+"px"})},100)}stopVoiceRecording(){if(!this.voiceRecorder||this.voiceRecorder.state==="inactive")return;this.voiceRecorder.stop(),this.voiceStream.getTracks().forEach(t=>t.stop()),clearInterval(this.voiceTimerInterval),clearInterval(this.waveformInterval);const e=Math.floor((Date.now()-this.voiceStartTime)/1e3);this.voiceRecorder.onstop=async()=>{const t=new Blob(this.voiceChunks,{type:"audio/webm"});try{await this.services.messaging.sendVoiceMessage(this.voiceConversationId,t,e),this.showToast("Voice message sent"),this.openConversation(this.voiceConversationId)}catch{this.showToast("Could not send voice message")}this.closeVoiceModal()}}cancelVoiceRecording(){this.voiceRecorder&&this.voiceRecorder.state!=="inactive"&&(this.voiceRecorder.stop(),this.voiceStream.getTracks().forEach(e=>e.stop())),clearInterval(this.voiceTimerInterval),clearInterval(this.waveformInterval),this.closeVoiceModal()}closeVoiceModal(){const e=document.getElementById("voice-record-modal");e&&(e.style.display="none"),this.voiceRecording=!1,this.voiceChunks=[]}playVoiceMessage(e,t){const s=document.getElementById("play-btn-"+e);if(s){if(this.currentAudio&&this.currentAudio.src===t){this.currentAudio.paused?(this.currentAudio.play(),s.textContent="⏸"):(this.currentAudio.pause(),s.textContent="▶");return}this.currentAudio&&(this.currentAudio.pause(),document.querySelectorAll(".voice-play-btn").forEach(r=>r.textContent="▶")),this.currentAudio=new Audio(t),this.currentAudio.play(),s.textContent="⏸",this.currentAudio.onended=()=>{s.textContent="▶",this.currentAudio=null}}}escapeHtml(e){const t=document.createElement("div");return t.textContent=e,t.innerHTML}showAttachMenu(){if(!this.currentConversationId)return;const e=document.createElement("input");e.type="file",e.accept="image/*,video/*",e.style.display="none",document.body.appendChild(e),e.onchange=async t=>{const s=t.target.files[0];if(!s){e.remove();return}if(s.size>10*1024*1024){this.showToast("File too large (max 10MB)"),e.remove();return}this.showToast("Uploading media...");try{const r=s.type.startsWith("image/")?"Image":"Video";await this.services.messaging.sendMessage(this.currentConversationId,d.user.id,r,s),this.showToast("Media sent"),this.openConversation(this.currentConversationId)}catch(r){console.error("Error sending media:",r),this.showToast("Could not send media")}e.remove()},e.click()}showMessageActions(e,t){console.log("Message actions:",e,t)}showConversationMenu(e){console.log("Conversation menu:",e)}formatMessageTime(e){const t=new Date(e),r=new Date-t;return r<6e4?"Just now":r<36e5?Math.floor(r/6e4)+"m ago":r<864e5?t.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):t.toLocaleDateString([],{month:"short",day:"numeric"})}getSettingsHTML(){const e=d.user;return`
            <div class="view-header animate-fade">
                <h1 class="view-title">Settings</h1>
                <p class="text-dim">Tune your neural interface.</p>
            </div>
            <div class="settings-sections">
                <div class="settings-section glass-panel">
                    <h3>Profile</h3>
                    <div class="settings-row">
                        <label>Display Name</label>
                        <input type="text" id="settings-name" class="login-input" value="${e?.name||""}" style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Username</label>
                        <input type="text" id="settings-username" class="login-input" value="${e?.username||""}" style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Bio</label>
                        <textarea id="settings-bio" class="login-input" style="margin:5px 0;height:80px;resize:none">${e?.bio||""}</textarea>
                    </div>
                    <div class="settings-row">
                        <label>Banner Image URL</label>
                        <input type="text" id="settings-banner" class="login-input" value="${e?.banner_url||""}" placeholder="https://..." style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Background Image URL</label>
                        <input type="text" id="settings-background" class="login-input" value="${e?.background_url||""}" placeholder="https://..." style="margin:5px 0">
                    </div>
                    <div class="settings-row">
                        <label>Profile Music URL (MP3)</label>
                        <input type="text" id="settings-music" class="login-input" value="${e?.music_url||""}" placeholder="https://..." style="margin:5px 0">
                    </div>
                    <button class="btn-primary" id="save-settings-btn">Save Changes</button>
                </div>

                <div class="settings-section glass-panel" style="margin-top:15px">
                    <h3>Privacy & Messaging</h3>
                    <div class="settings-row">
                        <label>Who can message you?</label>
                        <select id="settings-messaging" class="login-input" style="margin:5px 0">
                            <option value="everyone">Everyone</option>
                            <option value="friends_only">Friends Only</option>
                            <option value="nobody">Nobody</option>
                        </select>
                        <p class="settings-hint">Control who can send you direct messages</p>
                    </div>
                    <div class="settings-row">
                        <label>Who can send friend requests?</label>
                        <select id="settings-friend-requests" class="login-input" style="margin:5px 0">
                            <option value="everyone">Everyone</option>
                            <option value="friends_of_friends">Friends of Friends</option>
                            <option value="nobody">Nobody</option>
                        </select>
                        <p class="settings-hint">Control who can add you as a friend</p>
                    </div>
                    <div class="settings-row">
                        <label class="settings-checkbox-label">
                            <input type="checkbox" id="settings-online-status" checked>
                            <span>Show online status</span>
                        </label>
                        <p class="settings-hint">Let others see when you're online</p>
                    </div>
                    <div class="settings-row">
                        <label class="settings-checkbox-label">
                            <input type="checkbox" id="settings-read-receipts" checked>
                            <span>Show read receipts</span>
                        </label>
                        <p class="settings-hint">Let others know when you've read their messages</p>
                    </div>
                    <div class="settings-row">
                        <label class="settings-checkbox-label">
                            <input type="checkbox" id="settings-last-seen" checked>
                            <span>Show last seen</span>
                        </label>
                        <p class="settings-hint">Display when you were last active</p>
                    </div>
                    <button class="btn-primary" id="save-privacy-btn" style="margin-top:10px">Save Privacy Settings</button>
                </div>

                <div class="settings-section glass-panel" style="margin-top:15px">
                    <h3>Account</h3>
                    <p class="text-dim">${e?.email||""}</p>
                    <button class="btn-secondary" style="margin-top:10px"
                        onclick="window.App.handleLogout()">
                        Logout
                    </button>
                </div>
            </div>`}getRulesHTML(){return`
            <div class="view-header animate-fade">
                <h1 class="view-title">📜 Community Guidelines</h1>
                <p class="text-dim">Welcome to VibeHub. Let's keep the vibes positive.</p>
            </div>
            <div class="rules-container">
                <div class="rule-section glass-panel">
                    <h2>🎯 Core Values</h2>
                    <ul>
                        <li><strong>Be Authentic</strong> - Be yourself. Fake vibes get exposed.</li>
                        <li><strong>Spread Positive Energy</strong> - Lift others up, don't tear them down.</li>
                        <li><strong>Respect Everyone</strong> - Different vibes welcome here.</li>
                        <li><strong>Engage Genuinely</strong> - Real interactions over empty engagement.</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>🚫 What's Not Allowed</h2>
                    <ul>
                        <li>Hate speech, harassment, or bullying</li>
                        <li>Spam or artificial engagement boosting</li>
                        <li>Impersonating others</li>
                        <li>Sharing harmful or illegal content</li>
                        <li>Threats or violent content</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>⚡ Reaction Guidelines</h2>
                    <ul>
                        <li><strong>👍 Like</strong> - You enjoy or agree with content</li>
                        <li><strong>🔥 Heat</strong> - Content is exciting or trending</li>
                        <li><strong>✨ Admire</strong> - You respect or look up to the creator</li>
                        <li><strong>🦁 Thats Wild</strong> - Something surprising or bold</li>
                        <li><strong>🧢 Cap</strong> - You think it's exaggerated or untrue</li>
                        <li><strong>🥶 Cold</strong> - Lacking energy or unimpressive</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>💬 Communication Norms</h2>
                    <ul>
                        <li>Keep messages and comments respectful</li>
                        <li>Use audio/video responses for quick reactions</li>
                        <li>Sync Rooms are for live conversation - be present</li>
                        <li>Report behavior that violates community standards</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel">
                    <h2>🔒 Privacy & Safety</h2>
                    <ul>
                        <li>Don't share personal information of others</li>
                        <li>Keep your account secure</li>
                        <li>Report suspicious behavior to moderators</li>
                        <li>Minors: Be careful about what you share online</li>
                    </ul>
                </div>
                <div class="rule-section glass-panel disclaimer">
                    <h2>⚠️ Disclaimer</h2>
                    <p>VibeHub is a platform for social interaction. All content is user-generated. We reserve the right to remove content and suspend accounts that violate these guidelines. By using VibeHub, you agree to these terms.</p>
                    <p style="margin-top:15px"><strong>Questions?</strong> Contact support or use the Report feature.</p>
                </div>
            </div>`}async getFriendsData(){if(!d.user)return{friends:[],requests:[],sent:[]};try{const[e,t,s]=await Promise.all([this.services.friends.getFriends(d.user.id),this.services.friends.getPendingRequests(d.user.id),this.services.friends.getSentRequests(d.user.id)]);return{friends:e,requests:t,sent:s}}catch(e){return console.error("Error loading friends data:",e),{friends:[],requests:[],sent:[]}}}getFriendsHTML(e){const{friends:t,requests:s,sent:r}=e;return`
            <div class="view-header animate-fade" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:15px">
                <div>
                    <h1 class="view-title">Connections</h1>
                    <p class="text-dim">Your neural network.</p>
                </div>
                <div class="friends-stats">
                    <span class="stat-pill">${t.length} Friends</span>
                    ${s.length>0?`<span class="stat-pill requests">${s.length} Pending</span>`:""}
                </div>
            </div>
            <div class="friends-container">
                <div class="friends-header">
                    <button class="friends-tab active" data-tab="friends">Friends (${t.length})</button>
                    <button class="friends-tab" data-tab="requests">Requests (${s.length})</button>
                    <button class="friends-tab" data-tab="suggestions">People You May Know</button>
                    <button class="friends-tab" data-tab="search">Find Friends</button>
                </div>
                
                <div id="friends-content">
                    ${t.length>0?this.getEnhancedFriendsList(t):'<div class="empty-state"><span style="font-size:2rem">🤝</span><p>No connections yet.</p></div>'}
                </div>
            </div>`}getEnhancedFriendsList(e){const t=e.filter(r=>this.onlineUsers?.has(r.friendId)),s=e.filter(r=>!this.onlineUsers?.has(r.friendId));return`
            ${t.length>0?`
                <div class="friends-section">
                    <h4 class="friends-section-title">
                        <span class="online-dot"></span>
                        Online (${t.length})
                    </h4>
                    <div class="friends-grid">
                        ${t.map(r=>this.getEnhancedFriendCard(r,!0)).join("")}
                    </div>
                </div>
            `:""}
            ${s.length>0?`
                <div class="friends-section">
                    <h4 class="friends-section-title">Offline (${s.length})</h4>
                    <div class="friends-grid">
                        ${s.map(r=>this.getEnhancedFriendCard(r,!1)).join("")}
                    </div>
                </div>
            `:""}
        `}getEnhancedFriendCard(e,t){return`
            <div class="friend-card glass-panel" data-id="${e.friendId}">
                <div class="friend-avatar-container">
                    <img src="${e.avatarUrl||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.friendId}" 
                         class="friend-avatar" 
                         alt="${e.name||e.username}"
                         onclick="window.App.navigate('profile', '${e.friendId}')">
                    ${t?'<span class="online-indicator large"></span>':""}
                </div>
                <div class="friend-info">
                    <strong class="friend-name" onclick="window.App.navigate('profile', '${e.friendId}')">
                        ${e.name||e.username}
                    </strong>
                    <span class="friend-username">@${e.username}</span>
                    ${e.vibeType?`<span class="friend-vibe vibe-${e.vibeType}">${e.vibeType}</span>`:""}
                </div>
                <div class="friend-actions">
                    <button class="friend-action-btn message" 
                            onclick="window.App.startMessage('${e.friendId}')"
                            title="Send Message">
                        💬
                    </button>
                    <button class="friend-action-btn more" 
                            onclick="window.App.showFriendMenu('${e.friendId}')"
                            title="More Options">
                        ⋮
                    </button>
                </div>
            </div>
        `}attachFriendsEvents(){document.querySelectorAll(".friends-tab").forEach(e=>{e.addEventListener("click",async t=>{document.querySelectorAll(".friends-tab").forEach(r=>r.classList.remove("active")),t.target.classList.add("active");const s=t.target.dataset.tab;await this.loadFriendsTab(s)})})}getVibeMatchHTML(e=[]){return`
            <div class="view-header animate-fade">
                <h1 class="view-title">⚡ Vibe Match</h1>
                <p class="text-dim">People with compatible vibes.</p>
            </div>
            <div class="vibe-matches-grid">
                ${e.length>0?e.map(t=>`
                        <div class="vibe-match-card glass-panel animate-slide-up">
                            <div class="vibe-match-badge">${t.vibeMatch}% Match</div>
                            <img src="${t.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+t.id}" 
                                 class="vibe-match-avatar" alt="${t.name}"
                                 onclick="window.App.navigate('profile', '${t.id}')"
                                 style="cursor: pointer;">
                            <h3 onclick="window.App.navigate('profile', '${t.id}')" style="cursor: pointer;">${t.name||t.username}</h3>
                            <p class="text-dim">@${t.username}</p>
                            <p class="vibe-match-bio">${t.bio||""}</p>
                            <div class="vibe-match-actions">
                                <button class="btn-vibe" onclick="window.App.sendVibeSignal('${t.id}')">⚡ Send Vibe</button>
                                <button class="btn-primary" onclick="window.App.startMessage('${t.id}')">Message</button>
                            </div>
                        </div>
                    `).join(""):`<div class="empty-state">
                        <span style="font-size:3rem">⚡</span>
                        <p>No vibe matches found yet.</p>
                       </div>`}
            </div>`}async loadFriendsTab(e){const t=document.getElementById("friends-content");if(t)if(e==="friends"){const s=await this.services.friends.getFriends(d.user.id);t.innerHTML=s.length>0?this.getEnhancedFriendsList(s):'<div class="empty-state"><span style="font-size:2rem">🤝</span><p>No connections yet.</p></div>'}else if(e==="requests"){const s=await this.services.friends.getPendingRequests(d.user.id);t.innerHTML=s.length>0?`<div class="requests-grid">${s.map(r=>this.getRequestCard(r)).join("")}</div>`:'<div class="empty-state"><span style="font-size:2rem">📬</span><p>No pending requests.</p></div>'}else e==="suggestions"?(t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>',this.loadPeopleYouMayKnow()):e==="search"&&(t.innerHTML=`
                <div class="search-bar-large glass-panel" style="margin-bottom:20px">
                    <input type="text" id="friend-search-input" class="login-input" placeholder="Search users by username..." style="margin:0;width:100%">
                    <button class="btn-primary" id="friend-search-btn" style="margin-top:10px;width:100%">🔍 Search</button>
                </div>
                <div id="friend-search-results">
                    <p class="text-dim" style="text-align:center;padding:20px">Search for users by username</p>
                </div>
            `,document.getElementById("friend-search-btn")?.addEventListener("click",()=>this.searchFriends()),document.getElementById("friend-search-input")?.addEventListener("keydown",s=>{s.key==="Enter"&&this.searchFriends()}))}getRequestCard(e){return`
            <div class="request-card glass-panel">
                <div class="request-info">
                    <img src="${e.avatarUrl||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.requestId}" 
                         class="request-avatar"
                         onclick="window.App.navigate('profile', '${e.requestId}')"
                         style="cursor: pointer;">
                    <div class="request-details">
                        <strong onclick="window.App.navigate('profile', '${e.requestId}')" style="cursor: pointer;">${e.name||e.username}</strong>
                        <span class="text-dim">@${e.username}</span>
                        <span class="request-time">${this.formatMessageTime(e.requestedAt)}</span>
                    </div>
                </div>
                <div class="request-actions">
                    <button class="btn-primary" onclick="window.App.acceptFriendRequest('${e.requestId}')">
                        Accept
                    </button>
                    <button class="btn-secondary" onclick="window.App.rejectFriendRequest('${e.requestId}')">
                        Decline
                    </button>
                </div>
            </div>
        `}async loadPeopleYouMayKnow(){const e=document.getElementById("friends-content");if(e)try{const t=await this.services.friends.getFriendSuggestions(d.user.id,10);if(t.length===0){e.innerHTML=`
                    <div class="empty-state">
                        <span style="font-size:3rem">🌟</span>
                        <p>No suggestions yet.</p>
                        <span class="text-dim">Connect with more friends to get suggestions!</span>
                    </div>
                `;return}e.innerHTML=`
                <div class="suggestions-header">
                    <p class="text-dim">Based on mutual connections</p>
                </div>
                <div class="suggestions-grid">
                    ${t.map(s=>this.getSuggestionCard(s)).join("")}
                </div>
            `}catch(t){console.error("Error loading suggestions:",t),e.innerHTML='<div class="empty-state"><p>Could not load suggestions.</p></div>'}}getSuggestionCard(e){return`
            <div class="suggestion-card glass-panel">
                <div class="suggestion-mutuals">
                    <span class="mutual-count">${e.mutual_count} mutual friend${e.mutual_count!==1?"s":""}</span>
                </div>
                <img src="${e.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id}" 
                     class="suggestion-avatar"
                     onclick="window.App.navigate('profile', '${e.id}')">
                <div class="suggestion-info">
                    <strong onclick="window.App.navigate('profile', '${e.id}')">${e.name||e.username}</strong>
                    <span class="text-dim">@${e.username}</span>
                    ${e.vibe_type?`<span class="suggestion-vibe vibe-${e.vibe_type}">${e.vibe_type}</span>`:""}
                </div>
                <button class="btn-primary suggestion-add-btn" onclick="window.App.addFriend('${e.id}')">
                    + Add Friend
                </button>
            </div>
        `}async acceptFriendRequest(e){if(!d.user){this.showToast("Please log in first");return}try{await this.services.friends.acceptFriendRequest(d.user.id,e),this.showToast("Friend request accepted! 🤝"),this.renderView("friends")}catch(t){this.showToast("Could not accept request: "+t.message)}}async rejectFriendRequest(e){if(!d.user){this.showToast("Please log in first");return}try{await this.services.friends.rejectFriendRequest(d.user.id,e),this.showToast("Friend request declined"),this.renderView("friends")}catch(t){this.showToast("Could not decline request: "+t.message)}}async addFriend(e){if(!d.user){this.showToast("Please log in first");return}try{await this.services.friends.sendFriendRequest(d.user.id,e),this.showToast("Friend request sent! 📤")}catch(t){this.showToast(t.message)}}showFriendMenu(e){if(!d.user){this.showToast("Please log in first");return}confirm("Remove this friend?")&&this.services.friends.unfriend(d.user.id,e).then(()=>{this.showToast("Friend removed"),this.renderView("friends")}).catch(t=>this.showToast("Could not remove friend: "+t.message))}async loadSuggestedUsers(){if(!d.user)return;const e=document.getElementById("suggested-users-list");if(e)try{const t=await this.services.data.getSuggestedUsers(d.user.id,10);e.innerHTML=t.length>0?t.map(s=>R.userSearchCard(s)).join(""):'<p class="text-dim">No suggestions available.</p>'}catch{e.innerHTML='<p class="text-dim">Could not load suggestions.</p>'}}async searchFriends(){const e=document.getElementById("friend-search-input"),t=document.getElementById("friend-search-results"),s=e?.value?.trim();if(!(!s||!t)){t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{const r=await this.services.data.searchUsers(s),a=(await this.services.friends.getFriends(d.user.id)).map(c=>c.friendId),o=r.filter(c=>c.id!==d.user.id&&!a.includes(c.id));t.innerHTML=`
                <div class="section-title" style="margin-bottom:15px">Search Results</div>
                ${o.length>0?o.map(c=>R.userSearchCard(c)).join(""):'<div class="empty-state"><p>No users found.</p></div>'}
            `}catch{t.innerHTML='<div class="empty-state"><p>Search failed.</p></div>'}}}async sendFriendRequest(e){try{await this.services.friends.sendFriendRequest(d.user.id,e),this.showToast("Friend request sent! ✨"),await this.loadFriendsTab("search")}catch(t){this.showToast(t.message)}}async acceptFriend(e){try{await this.services.friends.acceptFriendRequest(d.user.id,e),this.showToast("Friend added! 🤝"),await this.loadFriendsTab("requests")}catch(t){this.showToast("Error: "+t.message)}}async rejectFriend(e){if(!d.user){this.showToast("Please log in first");return}try{await this.services.friends.rejectFriendRequest(d.user.id,e),this.showToast("Request declined."),await this.loadFriendsTab("requests")}catch(t){this.showToast("Error: "+t.message)}}async unfriend(e){if(!d.user){this.showToast("Please log in first");return}if(confirm("Remove this connection?"))try{await this.services.friends.unfriend(d.user.id,e),this.showToast("Connection removed."),await this.loadFriendsTab("friends")}catch(t){this.showToast("Error: "+t.message)}}async startMessage(e){if(!d.user){this.showToast("Please log in first");return}try{const t=await this.services.messaging.startConversation(d.user.id,e);this.navigate("messages"),setTimeout(()=>this.openConversation(t),100)}catch(t){this.showToast("Could not start conversation: "+t.message)}}async sendVibeSignal(e){if(!d.user){this.showToast("Please log in first");return}try{await this.services.vibeSignals.sendVibeSignal(d.user.id,e),this.showToast("⚡ Vibe sent! ✨")}catch(t){this.showToast(t.message||"Could not send vibe")}}navigateToProfile(e){this.navigate("profile",e)}async renderHomeFeed(e="vibeline"){const t=document.getElementById("view-container");if(t){d.currentHomeTab=e,t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{let s=[];switch(e){case"vibeline":s=await this.getVibelineFeed();break;case"trending":s=await this.getTrendingFeed();break;case"wevibin":s=await this.getWeVibinFeed();break;case"friends":s=await this.getFriendsFeed();break;default:s=await this.getVibelineFeed()}await new Promise(r=>setTimeout(r,100)),t.innerHTML=this.getHomeHTMLWithTabs(s,e),this.attachPostReactionEvents(),this.attachMoodGlowEvents(),this.attachHomeTabSwipe()}catch(s){console.error("Error rendering home feed:",s),t.innerHTML=`
                <div class="view-header animate-fade">
                    <h1 class="view-title">The Pulse</h1>
                    <p class="text-dim">Connect minds. Share vibes. Elevate consciousness.</p>
                </div>
                <div class="empty-state">
                    <span style="font-size:3rem">⚠️</span>
                    <p>Could not load feed. Please try again.</p>
                    <button class="btn-primary" onclick="window.App.renderHomeFeed('${e}')">Retry</button>
                </div>`}}}getHomeHTMLWithTabs(e,t){const s=e&&e.length>0?e.map(r=>R.post(r)).join(""):'<div class="empty-state"><p>No posts in this feed yet.</p></div>';return`
            <div class="view-header animate-fade">
                <h1 class="view-title">The Pulse</h1>
                <p class="text-dim">Connect minds. Share vibes. Elevate consciousness.</p>
            </div>
            
            <!-- Timeline Tabs -->
            <div class="timeline-tabs-container">
                <div class="timeline-tabs" id="timeline-tabs">
                    <button class="timeline-tab ${t==="vibeline"?"active":""}" 
                            data-tab="vibeline"
                            onclick="window.App.switchHomeTab('vibeline')">
                        <span class="tab-icon">🌊</span>
                        <span class="tab-label">Vibeline</span>
                    </button>
                    <button class="timeline-tab ${t==="trending"?"active":""}" 
                            data-tab="trending"
                            onclick="window.App.switchHomeTab('trending')">
                        <span class="tab-icon">🔥</span>
                        <span class="tab-label">Trending</span>
                    </button>
                    <button class="timeline-tab ${t==="wevibin"?"active":""}" 
                            data-tab="wevibin"
                            onclick="window.App.switchHomeTab('wevibin')">
                        <span class="tab-icon">💫</span>
                        <span class="tab-label">We Vibin'</span>
                    </button>
                    <button class="timeline-tab ${t==="friends"?"active":""}" 
                            data-tab="friends"
                            onclick="window.App.switchHomeTab('friends')">
                        <span class="tab-icon">👥</span>
                        <span class="tab-label">Friends</span>
                    </button>
                </div>
                <div class="tab-indicator" id="tab-indicator"></div>
            </div>
            
            <div class="trending-bar glass-panel">
                <span class="trending-label">🔥 Trending:</span>
                <span class="trending-topic">#Vibes</span>
                <span class="trending-topic">#Live</span>
                <span class="trending-topic">#SyncRooms</span>
            </div>
            
            <div id="post-feed" class="home-feed-${t}">
                ${s}
            </div>
            
            <div class="swipe-hint ${e&&e.length>0?"":"hidden"}">
                <span>👆 Swipe to switch feeds</span>
            </div>
        `}async switchHomeTab(e){d.currentHomeTab!==e&&await this.renderHomeFeed(e)}async getVibelineFeed(){try{return await this.services.data.getPosts(50)||[]}catch(e){return console.error("Error getting Vibeline feed:",e),[]}}async getTrendingFeed(){try{return await this.services.data.getTrendingPosts(24,50)||[]}catch(e){return console.error("Error getting Trending feed:",e),[]}}async getWeVibinFeed(){try{if(!d.user)return await this.getVibelineFeed();const e=await this.calculateUserVibe(d.user.id);return await this.services.data.getPostsByVibe(e.type,50)||[]}catch(e){return console.error("Error getting We Vibin feed:",e),[]}}async getFriendsFeed(){try{return d.user?await this.services.data.getFriendsPosts(d.user.id,50)||[]:[]}catch(e){return console.error("Error getting Friends feed:",e),[]}}attachHomeTabSwipe(){const e=["vibeline","trending","wevibin","friends"],t=document.getElementById("post-feed");if(!t)return;let s=0,r=0;const n=100;t.addEventListener("touchstart",o=>{s=o.changedTouches[0].screenX},{passive:!0}),t.addEventListener("touchend",o=>{r=o.changedTouches[0].screenX,a()},{passive:!0});const a=()=>{const o=r-s,c=d.currentHomeTab||"vibeline",l=e.indexOf(c);Math.abs(o)>n&&(o<0&&l<e.length-1?this.switchHomeTab(e[l+1]):o>0&&l>0&&this.switchHomeTab(e[l-1]))}}getAuthHTML(e){const t=e==="login";return`
            <div class="login-content glass-panel">
                <h2>${t?"Login":"Join"} Vibehub</h2>
                ${t?"":'<input type="text" id="signup-name" class="login-input" placeholder="Display Name">'}
                <div class="login-form">
                    <input type="email" id="${t?"login-email":"signup-email"}" class="login-input" placeholder="Email Address">
                    <input type="password" id="${t?"login-password":"signup-password"}" class="login-input" placeholder="Password">
                    <button class="login-submit" onclick="window.App.handle${t?"Login":"Register"}()">${t?"Enter The Pulse":"Create Identity"}</button>
                    <div class="login-footer">
                        <a href="javascript:void(0)" onclick="event.preventDefault(); ${t?"window.App?.showSignupForm()":"window.App?.showLoginForm()"};">${t?"Need an account? Register":"Already linked? Login"}</a>
                    </div>
                </div>
            </div>`}async handleRegister(){if(this._registerInProgress)return;const e=document.getElementById("signup-name")?.value?.trim(),t=document.getElementById("signup-username")?.value?.trim().replace(/\s+/g,""),s=document.getElementById("signup-email")?.value?.trim(),r=document.getElementById("signup-password")?.value;if(!e||!t||!s||!r){this.showToast("Please fill in all fields");return}if(!navigator.onLine){this.showToast("No internet connection. Please check your network. 📵");return}const n=Ut(s);if(!n.valid){this.showToast(n.error);return}const a=zi(t);if(!a.valid){this.showToast(a.error);return}const o=Wi(r);if(!o.valid){this.showToast(o.error);return}this._registerInProgress=!0;const c=document.querySelector("#signup-form-view .login-submit");c&&(c.disabled=!0,c.innerHTML="<span>⏳</span> Creating...");try{if(!await this.services.auth.checkUsernameAvailable(t)){this.showToast("Username already taken. Try another.");return}if(this.showToast("Creating your identity... 🚀"),(await this.services.auth.signUp(s,r,e,t)).user)try{const p=await this.services.auth.login(s,r);d.user=p,this.showToast("Welcome to the Pulse! ✨"),this.transitionToApp()}catch{this.showLoginForm(),this.showToast("Account created! Please log in.")}else this.showLoginForm(),this.showToast("Account created! Please log in.")}catch(l){const u=l?.message||"Something went wrong";u.includes("already registered")||u.includes("already been registered")?this.showToast("An account with this email already exists. Try logging in."):this.showToast("Registration failed: "+u)}finally{this._registerInProgress=!1,c&&(c.disabled=!1,c.innerHTML="<span>🚀</span> Create Identity")}}async getProfileHTML(e,t=!0){if(!e)return'<div class="error-view"><h2>Not Authenticated</h2></div>';const s=e.banner_url?`background-image: url(${e.banner_url});`:"",r=e.background_url?`background-image: url(${e.background_url}); background-size: cover; background-position: center;`:"",n=await this.getUserTopVibes(e.id),a=this.generateUserBadges(e),o=await this.getUserStats(e.id),c=await this.getTopEightWithGlow(e.id,e.top_eight||[]),l=await this.services.profile.getVibeLikesCount(e.id),u=!t&&d.user?await this.services.profile.hasVibeLiked(d.user.id,e.id):!1,p=!t&&d.user?await this.services.profile.getFriendshipStatus(d.user.id,e.id):null,m=e.pinned_post_id?await this.services.data.getPostById(e.pinned_post_id):null,g=this.buildTopEightSlots(c,t),f=this.buildMobileTopFriendsHTML(c,t);return`
            <!-- MOBILE PROFILE LAYOUT -->
            <div class="mobile-profile-container" data-user-id="${e.id}">
                <!-- Immersive Header with Banner -->
                <div class="mobile-profile-header">
                    <div class="mobile-profile-banner ${e.banner_url?"has-image":""}" style="${s}">
                        <div class="mobile-profile-banner-overlay"></div>
                    </div>
                </div>
                
                <!-- Profile Avatar (overlapping banner) -->
                <div class="mobile-profile-avatar-section">
                    <div class="mobile-profile-avatar-wrapper" onclick="window.App.showAvatarModal && window.App.showAvatarModal()">
                        <img src="${e.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id}" 
                             class="mobile-profile-avatar" 
                             alt="${e.name}">
                    </div>
                </div>
                
                <!-- Identity Section -->
                <div class="mobile-profile-identity">
                    <div class="mobile-profile-name-row">
                        <h1 class="mobile-profile-name">${e.name||e.username||"VibeUser"}</h1>
                        ${e.role==="admin"?'<span class="mobile-profile-badge-admin">Admin</span>':""}
                    </div>
                    <p class="mobile-profile-handle">@${e.username||"user"}</p>
                    <p class="mobile-profile-bio">${e.bio||"New Mind on VibeHub"}</p>
                    
                    ${n.length>0?`
                        <div class="mobile-profile-vibe-titles">
                            ${n.map(v=>`
                                <span class="mobile-vibe-title ${v.vibe_type}">
                                    ${this.getVibeEmoji(v.vibe_type)} ${this.getVibeLabel(v.vibe_type)}
                                </span>
                            `).join("")}
                        </div>
                    `:""}
                </div>
                
                <!-- Stats Section - Full Width -->
                <div class="mobile-profile-stats-section">
                    <div class="mobile-profile-stats-row">
                        <div class="mobile-stat-item">
                            <span class="mobile-stat-value">${o.posts||0}</span>
                            <span class="mobile-stat-label">Posts</span>
                        </div>
                        <div class="mobile-stat-item">
                            <span class="mobile-stat-value">${o.vibeHits||0}</span>
                            <span class="mobile-stat-label">Vibe Hits</span>
                        </div>
                        <div class="mobile-stat-item">
                            <span class="mobile-stat-value vibe-likes-count">${l}</span>
                            <span class="mobile-stat-label">Vibe Likes</span>
                        </div>
                    </div>
                </div>
                
                <!-- Badges Section -->
                ${a.length>0?`
                    <div class="mobile-profile-badges-section">
                        <div class="mobile-profile-badges-row">
                            ${a.map(v=>`
                                <span class="mobile-profile-badge ${v.class}" title="${v.description}">
                                    <span class="badge-icon">${v.icon}</span>
                                    <span class="badge-name">${v.label}</span>
                                </span>
                            `).join("")}
                        </div>
                    </div>
                `:""}
                
                <!-- Action Buttons -->
                <div class="mobile-profile-actions">
                    ${t?`
                        <button class="mobile-profile-btn mobile-profile-btn-primary" onclick="window.App.showEditProfileModal()">
                            <span>✏️</span> Edit Profile
                        </button>
                        <button class="mobile-profile-btn mobile-profile-btn-secondary" onclick="window.App.navigate('settings')">
                            <span>⚙️</span> Settings
                        </button>
                    `:`
                        <button class="mobile-profile-btn mobile-btn-vibe-like ${u?"liked":""}" 
                                onclick="window.App.toggleVibeLike('${e.id}')" 
                                id="mobile-vibe-like-btn-${e.id}">
                            <span class="vibe-heart">${u?"❤️":"🤍"}</span>
                            <span>${u?"Liked":"I Like Your Vibe"}</span>
                        </button>
                        <div class="mobile-action-row">
                            ${this.getMobileFriendButtonHTML(e.id,p)}
                            <button class="mobile-profile-btn mobile-profile-btn-secondary" onclick="window.App.startMessage && window.App.startMessage('${e.id}')">
                                <span>💬</span> Message
                            </button>
                        </div>
                    `}
                </div>
                
                <!-- Top Vibes Section (Horizontal Scroll) -->
                <div class="mobile-top-friends-section">
                    <div class="mobile-top-friends-header">
                        <h3>Top Vibes</h3>
                    </div>
                    <div class="mobile-top-friends-scroll">
                        ${f}
                    </div>
                </div>
                
                <!-- Music Player Section -->
                ${e.music_url?`
                    <div class="mobile-music-player-section">
                        <div class="mobile-music-player">
                            <div class="mobile-music-album-art">🎵</div>
                            <div class="mobile-music-info">
                                <p class="mobile-music-track">Profile Vibe Track</p>
                                <p class="mobile-music-artist">Click to play</p>
                            </div>
                            <button class="mobile-music-play-btn" onclick="window.App.toggleProfileMusicEnhanced && window.App.toggleProfileMusicEnhanced()">
                                ▶
                            </button>
                        </div>
                        <audio id="profile-music-audio" src="${e.music_url}" preload="metadata"></audio>
                    </div>
                `:""}
                
                <div class="mobile-section-spacer"></div>
                
                <!-- Profile Tabs -->
                <div class="profile-tabs-container">
                    <div class="profile-tabs" id="profile-tabs">
                        <button class="profile-tab active" data-tab="vibes" onclick="window.App.switchProfileTab('vibes', '${e.id}')">
                            <span class="tab-icon">📝</span>
                            <span class="tab-label">Vibes</span>
                        </button>
                        <button class="profile-tab" data-tab="media" onclick="window.App.switchProfileTab('media', '${e.id}')">
                            <span class="tab-icon">🖼️</span>
                            <span class="tab-label">Media</span>
                        </button>
                        <button class="profile-tab" data-tab="reactions" onclick="window.App.switchProfileTab('reactions', '${e.id}')">
                            <span class="tab-icon">❤️</span>
                            <span class="tab-label">Reactions</span>
                        </button>
                        <button class="profile-tab" data-tab="about" onclick="window.App.switchProfileTab('about', '${e.id}')">
                            <span class="tab-icon">ℹ️</span>
                            <span class="tab-label">About</span>
                        </button>
                    </div>
                    
                    <!-- Tab Content Container -->
                    <div class="profile-tab-content" id="profile-tab-content">
                        ${await this.renderProfileTabContent("vibes",e.id,m)}
                    </div>
                </div>
            </div>
            
            <!-- DESKTOP PROFILE LAYOUT (hidden on mobile) -->
            <div class="profile-container animate-fade-in desktop-only" ${r} data-user-id="${e.id}">
                <!-- Cover Section -->
                <div class="profile-cover" style="${s}">
                    <div class="profile-cover-overlay"></div>
                </div>
                
                <!-- Profile Header -->
                <div class="profile-header-section glass-panel">
                    <!-- Avatar -->
                    <div class="profile-avatar-wrapper">
                        <div class="profile-avatar-container">
                            <img src="${e.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+e.id}" 
                                 class="profile-avatar-large" 
                                 alt="${e.name}"
                                 id="profile-avatar">
                        </div>
                    </div>
                    
                    <!-- Identity Section -->
                    <div class="profile-identity">
                        <div class="profile-name-row">
                            <h1 class="profile-name">${e.name||e.username||"VibeUser"}</h1>
                            ${e.role==="admin"?'<span class="profile-badge-admin">Admin</span>':""}
                            ${e.verified?'<span class="profile-badge-verified">✓</span>':""}
                        </div>
                        <p class="profile-handle">@${e.username||"user"}</p>
                        <p class="profile-bio">${e.bio||"New Mind on VibeHub"}</p>
                        
                        <!-- Top 2 Vibe Titles -->
                        ${n.length>0?`
                            <div class="profile-vibe-titles">
                                ${n.map((v,b)=>`
                                    <span class="vibe-title ${v.vibe_type}" style="--vibe-index: ${b}">
                                        ${this.getVibeEmoji(v.vibe_type)} ${this.getVibeLabel(v.vibe_type)}
                                    </span>
                                `).join("")}
                            </div>
                        `:""}
                        
                        <!-- Badges -->
                        ${a.length>0?`
                            <div class="profile-badges">
                                ${a.map(v=>`
                                    <span class="profile-badge ${v.class}" title="${v.description}">
                                        ${v.icon} ${v.label}
                                    </span>
                                `).join("")}
                            </div>
                        `:""}
                        
                        <!-- Stats Row (NO friend count) -->
                        <div class="profile-stats-row">
                            <div class="stat-item">
                                <span class="stat-value" id="post-count">${o.posts||0}</span>
                                <span class="stat-label">Posts</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value">${o.vibeHits||0}</span>
                                <span class="stat-label">Vibe Hits</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-value vibe-likes-count">${l}</span>
                                <span class="stat-label">Vibe Likes</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Action Buttons -->
                    <div class="profile-actions">
                        ${t?`
                            <button class="btn-primary profile-action-btn" onclick="window.App.showEditProfileModal()">
                                <span class="action-icon">✏️</span> Edit Profile
                            </button>
                            <button class="btn-secondary profile-action-btn" onclick="window.App.navigate('settings')">
                                <span class="action-icon">⚙️</span> Settings
                            </button>
                        `:`
                            ${this.getFriendButtonHTML(e.id,p)}
                            <button class="btn-secondary profile-action-btn" onclick="window.App.startMessage('${e.id}')">
                                <span class="action-icon">💬</span> Message
                            </button>
                            <button class="btn-vibe-like ${u?"liked":""}" onclick="window.App.toggleVibeLike('${e.id}')" id="vibe-like-btn-${e.id}">
                                <span class="vibe-heart">${u?"❤️":"🤍"}</span>
                                <span class="vibe-like-text">${u?"Liked":"I Like Your Vibe"}</span>
                            </button>
                        `}
                    </div>
                </div>
                
                <!-- Top 8 Friends Section -->
                <div class="profile-top-eight glass-panel">
                    <div class="top-eight-header">
                        <h3>Top Eight</h3>
                        ${t?'<button class="top-eight-edit-btn" onclick="window.App.toggleTopEightEdit()">✏️ Edit</button>':""}
                    </div>
                    <div class="top-eight-container ${t?"editable":""}" id="top-eight-container">
                        ${g}
                    </div>
                </div>
                
                ${e.music_url?`
                    <div class="profile-music-player glass-panel">
                        <div class="music-player-content">
                            <button class="music-play-btn" id="music-play-btn" onclick="window.App.toggleProfileMusicEnhanced()">
                                <span class="play-icon">▶</span>
                            </button>
                            <div class="music-info">
                                <p class="music-label">🎵 Profile Vibe Track</p>
                                <div class="music-progress-container">
                                    <div class="music-progress-bar" id="music-progress-bar"></div>
                                </div>
                            </div>
                        </div>
                        <div class="music-visualizer" id="music-visualizer">
                            ${Array(12).fill(0).map(()=>'<div class="music-bar" style="height: 5px"></div>').join("")}
                        </div>
                        <audio id="profile-music-audio" src="${e.music_url}" preload="metadata"></audio>
                    </div>
                `:""}
                
                <!-- Profile Tabs -->
                <div class="profile-tabs-container">
                    <div class="profile-tabs" id="profile-tabs">
                        <button class="profile-tab active" data-tab="vibes" onclick="window.App.switchProfileTab('vibes', '${e.id}')">
                            <span class="tab-icon">📝</span>
                            <span class="tab-label">Vibes</span>
                        </button>
                        <button class="profile-tab" data-tab="media" onclick="window.App.switchProfileTab('media', '${e.id}')">
                            <span class="tab-icon">🖼️</span>
                            <span class="tab-label">Media</span>
                        </button>
                        <button class="profile-tab" data-tab="reactions" onclick="window.App.switchProfileTab('reactions', '${e.id}')">
                            <span class="tab-icon">❤️</span>
                            <span class="tab-label">Reactions</span>
                        </button>
                        <button class="profile-tab" data-tab="about" onclick="window.App.switchProfileTab('about', '${e.id}')">
                            <span class="tab-icon">ℹ️</span>
                            <span class="tab-label">About</span>
                        </button>
                    </div>
                    
                    <!-- Tab Content Container -->
                    <div class="profile-tab-content" id="profile-tab-content">
                        ${await this.renderProfileTabContent("vibes",e.id,m)}
                    </div>
                </div>
            </div>`}async calculateUserVibe(e){try{const t=await this.services.data.getUserPosts(e,30),s={};t.forEach(o=>{const c=o.reactions||{};Object.entries(c).forEach(([l,u])=>{s[l]=(s[l]||0)+(parseInt(u)||0)})});let r="like",n=0;return Object.entries(s).forEach(([o,c])=>{c>n&&(n=c,r=o)}),{type:r,...{like:{emoji:"👍",label:"Like",descriptor:"Genuine & Appreciated",color:"#3b82f6"},dislike:{emoji:"👎",label:"Dislike",descriptor:"Bold & Honest",color:"#ef4444"},gross:{emoji:"🤢",label:"Gross",descriptor:"Raw & Unfiltered",color:"#22c55e"},heat:{emoji:"🔥",label:"Heat",descriptor:"Radiating Positive Energy",color:"#f97316"},cold:{emoji:"🥶",label:"Cold",descriptor:"Cool & Calculated",color:"#06b6d4"},wild:{emoji:"🦁",label:"Wild",descriptor:"Untamed Creative Force",color:"#a855f7"},mindblown:{emoji:"🤯",label:"Mind Blown",descriptor:"Mind-Expanding",color:"#8b5cf6"},respect:{emoji:"🙏",label:"Respect",descriptor:"Highly Respected",color:"#eab308"},relate:{emoji:"💯",label:"Relate",descriptor:"Deeply Connected",color:"#14b8a6"},cap:{emoji:"🧢",label:"Cap",descriptor:"Keeping It Real",color:"#dc2626"},laugh:{emoji:"😂",label:"Laugh",descriptor:"Joy-Bringer",color:"#facc15"},admire:{emoji:"✨",label:"Admire",descriptor:"Inspiring Presence",color:"#ec4899"}}[r],counts:s}}catch(t){return console.error("Error calculating vibe:",t),{type:"like",emoji:"👍",label:"Like",descriptor:"Genuine & Appreciated",color:"#3b82f6",counts:{}}}}async getUserStats(e){try{const[t,s,r]=await Promise.all([this.services.data.getUserPostCount(e),this.services.friends.getFriendsCount(e),this.services.data.getUserVibeHits(e)]);return{posts:t||0,connections:s||0,vibeHits:r||0}}catch(t){return console.error("Error getting user stats:",t),{posts:0,connections:0,vibeHits:0}}}calculateVibeScore(e){const s=(e.posts||0)*5,r=(e.vibeHits||0)*2,n=(e.connections||0)*10;return 100+s+r+n}async getTopEightWithGlow(e,t){if(!t||t.length===0)return[];try{const s=await Promise.all(t.map(n=>this.services.data.getUserById(n)));return(await Promise.all(s.map(async n=>{if(!n)return null;const a=await this.calculateInteractionScore(e,n.id);let o="dim";return a>150?o="bright":a>50&&(o="medium"),{...n,glowIntensity:o}}))).filter(n=>n!==null)}catch(s){return console.error("Error getting Top Eight:",s),[]}}async calculateInteractionScore(e,t){try{let s=0;const r=await this.services.data.getCommentsBetweenUsers(e,t,30);s+=(r||0)*10;const n=await this.services.messaging.getMessageCount(e,t,30);s+=(n||0)*20;const a=await this.services.data.getReactionsBetweenUsers(e,t,30);return s+=(a||0)*5,s}catch{return 0}}async getUserTopVibes(e){try{return await this.services.profile.getUserTopVibes(e)||[]}catch(t){return console.error("Error getting user top vibes:",t),[]}}getVibeEmoji(e){return{like:"👍",dislike:"👎",gross:"🤢",heat:"🔥",cold:"🥶",wild:"🦁",mindblown:"🤯",respect:"🙏",relate:"💯",cap:"🧢",laugh:"😂",admire:"✨"}[e]||"💫"}getVibeLabel(e){return{like:"Chill",dislike:"Critical",gross:"Gross",heat:"Hot",cold:"Cold",wild:"Wild",mindblown:"Mind Blown",respect:"Respected",relate:"Relatable",cap:"Cap",laugh:"Funny",admire:"Admired"}[e]||e}getFriendButtonHTML(e,t){switch(t){case"friends":return`
                    <button class="btn-friends profile-action-btn" onclick="window.App.showFriendOptions('${e}')">
                        <span class="action-icon">🤝</span> Friends ✓
                    </button>
                `;case"pending_sent":return`
                    <button class="btn-pending profile-action-btn" disabled>
                        <span class="action-icon">⏳</span> Pending...
                    </button>
                `;case"pending_received":return`
                    <div class="friend-request-actions">
                        <button class="btn-accept profile-action-btn" onclick="window.App.acceptFriendRequestFromProfile('${e}')">
                            <span class="action-icon">✓</span> Accept
                        </button>
                        <button class="btn-decline profile-action-btn" onclick="window.App.rejectFriendRequestFromProfile('${e}')">
                            <span class="action-icon">✕</span> Decline
                        </button>
                    </div>
                `;default:return`
                    <button class="btn-add-friend profile-action-btn" onclick="window.App.sendFriendRequest('${e}')">
                        <span class="action-icon">+</span> Add Friend
                    </button>
                `}}buildTopEightSlots(e,t){const s=[];for(let r=0;r<8;r++){const n=e[r];n?s.push(`
                    <div class="top-eight-slot ${t?"draggable":""}" 
                         data-friend-id="${n.id}" 
                         data-index="${r}"
                         ${t?'draggable="true"':""}>
                        <div class="top-eight-avatar-ring ${n.glowIntensity}">
                            <img src="${n.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+n.id}" 
                                 class="top-eight-avatar" 
                                 alt="${n.name}"
                                 onclick="window.App.navigate('profile', '${n.id}')">
                        </div>
                        <span class="top-eight-name">${n.name||n.username}</span>
                        ${t?`<button class="top-eight-remove" onclick="window.App.removeFromTopEight('${n.id}')">×</button>`:""}
                    </div>
                `):t?s.push(`
                    <div class="top-eight-slot empty" data-index="${r}" onclick="window.App.showAddToTopEight()">
                        <div class="top-eight-avatar-ring empty-ring">
                            <span class="add-icon">+</span>
                        </div>
                        <span class="top-eight-name">Add</span>
                    </div>
                `):s.push(`
                    <div class="top-eight-slot empty-visitor" data-index="${r}">
                        <div class="top-eight-avatar-ring empty-ring">
                            <span class="empty-dot"></span>
                        </div>
                        <span class="top-eight-name">-</span>
                    </div>
                `)}return s.join("")}buildMobileTopFriendsHTML(e,t){const s=[];for(let r=0;r<8;r++){const n=e[r];n?s.push(`
                    <div class="mobile-top-friend-item">
                        <div class="mobile-top-friend-avatar-wrapper ${n.glowIntensity}">
                            <img src="${n.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+n.id}" 
                                 class="mobile-top-friend-avatar" 
                                 alt="${n.name}"
                                 onclick="window.App.navigate('profile', '${n.id}')">
                        </div>
                        <span class="mobile-top-friend-name">${n.name||n.username}</span>
                    </div>
                `):t?s.push(`
                    <div class="mobile-top-friend-item" onclick="window.App.showAddToTopEight()">
                        <div class="mobile-top-friend-empty">+</div>
                        <span class="mobile-top-friend-name">Add</span>
                    </div>
                `):s.push(`
                    <div class="mobile-top-friend-item">
                        <div class="mobile-top-friend-empty">·</div>
                        <span class="mobile-top-friend-name">-</span>
                    </div>
                `)}return s.join("")}getMobileFriendButtonHTML(e,t){switch(t){case"friends":return`
                    <button class="mobile-profile-btn mobile-profile-btn-secondary" onclick="window.App.showFriendOptions('${e}')">
                        <span>🤝</span> Friends
                    </button>
                `;case"pending_sent":return`
                    <button class="mobile-profile-btn mobile-profile-btn-secondary" disabled>
                        <span>⏳</span> Pending
                    </button>
                `;case"pending_received":return`
                    <button class="mobile-profile-btn mobile-profile-btn-primary" onclick="window.App.acceptFriendRequestFromProfile('${e}')">
                        <span>✓</span> Accept
                    </button>
                `;default:return`
                    <button class="mobile-profile-btn mobile-profile-btn-primary" onclick="window.App.sendFriendRequest('${e}')">
                        <span>+</span> Add Friend
                    </button>
                `}}async toggleVibeLike(e){if(!d.user){this.showToast("Please log in first");return}const t=document.getElementById(`vibe-like-btn-${e}`);if(t)try{t.classList.contains("liked")?(await this.services.profile.removeVibeLike(d.user.id,e),t.classList.remove("liked"),t.innerHTML='<span class="vibe-heart">🤍</span><span class="vibe-like-text">I Like Your Vibe</span>'):(await this.services.profile.addVibeLike(d.user.id,e),t.classList.add("liked"),t.innerHTML='<span class="vibe-heart">❤️</span><span class="vibe-like-text">Liked</span>',this.animateHeart(t));const r=await this.services.profile.getVibeLikesCount(e),n=document.querySelector(".vibe-likes-count");n&&(n.textContent=r)}catch(s){console.error("Error toggling vibe like:",s),this.showToast("Could not update vibe like")}}animateHeart(e){e.style.transform="scale(1.2)",setTimeout(()=>{e.style.transform="scale(1)"},200)}async toggleProfileMusicEnhanced(){const e=document.getElementById("profile-music-audio"),t=document.getElementById("music-play-btn"),s=document.getElementById("music-visualizer"),r=document.querySelector(".profile-music-player");!e||!t||(e.paused?(e.play(),t.innerHTML='<span class="play-icon">⏸</span>',r.classList.add("playing"),this.startMusicVisualizer(s,r)):(e.pause(),t.innerHTML='<span class="play-icon">▶</span>',r.classList.remove("playing"),this.stopMusicVisualizer()))}startMusicVisualizer(e,t){if(!e)return;const s=e.querySelectorAll(".music-bar");this.visualizerInterval=setInterval(()=>{s.forEach((r,n)=>{const a=Math.random()*30+5;r.style.height=`${a}px`,a>20?(r.style.background="var(--primary-orange)",t.style.boxShadow="0 0 30px rgba(255, 157, 0, 0.5)"):(r.style.background="var(--primary-purple)",t.style.boxShadow="0 0 30px rgba(157, 80, 187, 0.5)")})},100),this.updateMusicProgress()}stopMusicVisualizer(){this.visualizerInterval&&(clearInterval(this.visualizerInterval),this.visualizerInterval=null);const e=document.getElementById("music-visualizer");e&&e.querySelectorAll(".music-bar").forEach(r=>{r.style.height="5px",r.style.background="var(--text-muted)"});const t=document.querySelector(".profile-music-player");t&&(t.style.boxShadow="none")}updateMusicProgress(){const e=document.getElementById("profile-music-audio"),t=document.getElementById("music-progress-bar");!e||!t||(this.progressInterval=setInterval(()=>{if(e.paused){clearInterval(this.progressInterval);return}const s=e.currentTime/e.duration*100;t.style.width=`${s}%`},1e3))}async toggleTopEightEdit(){const e=document.getElementById("top-eight-container");e&&(e.classList.toggle("editing"),e.classList.contains("editing")?(this.initDragAndDrop(),this.showToast("Drag to reorder your Top 8")):this.destroyDragAndDrop())}initDragAndDrop(){const e=document.getElementById("top-eight-container");if(!e)return;e.querySelectorAll(".top-eight-slot.draggable").forEach(s=>{s.addEventListener("dragstart",r=>{r.dataTransfer.setData("text/plain",s.dataset.friendId),s.classList.add("dragging")}),s.addEventListener("dragend",()=>{s.classList.remove("dragging")}),s.addEventListener("dragover",r=>{r.preventDefault();const n=this.getDragAfterElement(e,r.clientY),a=document.querySelector(".dragging");n==null?e.appendChild(a):e.insertBefore(a,n)})})}getDragAfterElement(e,t){return[...e.querySelectorAll(".top-eight-slot.draggable:not(.dragging)")].reduce((r,n)=>{const a=n.getBoundingClientRect(),o=t-a.top-a.height/2;return o<0&&o>r.offset?{offset:o,element:n}:r},{offset:Number.NEGATIVE_INFINITY}).element}destroyDragAndDrop(){this.saveTopEightOrder()}async saveTopEightOrder(){if(!d.user){this.showToast("Please log in first");return}const e=document.getElementById("top-eight-container");if(!e)return;const t=e.querySelectorAll(".top-eight-slot"),s=[];t.forEach(r=>{r.dataset.friendId&&s.push(r.dataset.friendId)});try{await this.services.friends.updateTopEight(d.user.id,s),this.showToast("Top 8 updated!")}catch(r){console.error("Error saving Top 8 order:",r),this.showToast("Could not save changes")}}async removeFromTopEight(e){if(!d.user){this.showToast("Please log in first");return}if(confirm("Remove this friend from your Top 8?"))try{const s=(d.user.top_eight||[]).filter(r=>r!==e);await this.services.friends.updateTopEight(d.user.id,s),d.user.top_eight=s,this.renderView("profile"),this.showToast("Friend removed from Top 8")}catch(t){console.error("Error removing from Top 8:",t),this.showToast("Could not remove friend")}}showAddToTopEight(){if(!d.user){this.showToast("Please log in first");return}const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");!e||!t||(t.innerHTML='<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:20px;text-align:center"><div class="spinner"></div><p style="margin-top:10px">Loading friends...</p></div>',e.classList.remove("hidden"),this.openModal(),e.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),this.loadAddToTopEightContent())}async loadAddToTopEightContent(){const e=document.getElementById("modal-content");if(e)try{const t=await this.services.friends.getFriends(d.user.id),s=d.user.top_eight||[],r=t.filter(o=>!s.includes(o.friendId)),n=8-s.length;if(r.length===0){e.innerHTML='<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>No available friends to add.</p><p class="text-dim">Make more friends to fill your Top 8!</p></div>';return}const a=r.map(o=>{const c=o.avatarUrl||"https://api.dicebear.com/7.x/avataaars/svg?seed="+o.friendId,l=this.escapeHtml(o.name||o.username),u=this.escapeHtml(o.username||"user");return`<div class="friend-card glass-panel" style="display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px;cursor:pointer" onclick="window.App.addToTopEight('`+o.friendId+`');window.App.closeModal()"><img src="`+c+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover" alt=""><div style="flex:1"><strong>'+l+'</strong><p class="text-dim">@'+u+'</p></div><span style="color:var(--primary-purple);font-size:1.2rem">+</span></div>'}).join("");e.innerHTML='<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><p style="padding:0 20px;color:var(--text-dim)">'+n+" slot"+(n!==1?"s":"")+' available</p><div style="padding:10px 20px 20px;max-height:400px;overflow-y:auto">'+a+"</div>"}catch(t){console.error("Error loading friends for Top 8:",t),e.innerHTML='<div class="modal-header"><h2>Add to Top 8</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>Could not load friends.</p></div>'}}async addToTopEight(e){if(d.user)try{const t=d.user.top_eight||[];if(t.length>=8){this.showToast("Top 8 is full! Remove someone first.");return}if(t.includes(e)){this.showToast("Already in your Top 8");return}const s=[...t,e];await this.services.friends.updateTopEight(d.user.id,s),d.user.top_eight=s,this.showToast("Added to Top 8!"),d.currentView==="profile"&&this.renderView("profile")}catch(t){console.error("Error adding to Top 8:",t),this.showToast("Could not add to Top 8: "+t.message)}}async acceptFriendRequestFromProfile(e){try{await this.services.friends.acceptFriendRequest(d.user.id,e),this.showToast("Friend request accepted! 🤝"),this.renderView("profile")}catch(t){console.error("Error accepting friend request:",t),this.showToast("Could not accept request")}}async rejectFriendRequestFromProfile(e){try{await this.services.friends.rejectFriendRequest(d.user.id,e),this.showToast("Friend request declined"),this.renderView("profile")}catch(t){console.error("Error rejecting friend request:",t),this.showToast("Could not decline request")}}showFriendOptions(e){confirm("Remove this friend?")&&this.services.friends.unfriend(d.user.id,e).then(()=>{this.showToast("Friend removed"),this.renderView("profile")}).catch(t=>{console.error("Error removing friend:",t),this.showToast("Could not remove friend")})}async renderProfileTabContent(e,t,s=null){try{switch(e){case"vibes":return await this.renderVibesTab(t,s);case"media":return await this.renderMediaTab(t);case"reactions":return await this.renderReactionsTab(t);case"about":return await this.renderAboutTab(t);default:return await this.renderVibesTab(t,s)}}catch(r){return console.error("Error rendering tab:",r),'<div class="empty-state"><p>Could not load content.</p></div>'}}async renderVibesTab(e,t){const s=await this.services.data.getUserPosts(e,50);let r='<div class="profile-posts-feed">';t&&(r+=`
                <div class="pinned-post-container">
                    <div class="pinned-label">📌 Pinned</div>
                    ${R.post(t)}
                </div>
            `);const n=s.filter(a=>!t||a.id!==t.id);return n.length===0?r+='<div class="empty-state"><p>No vibes posted yet.</p></div>':r+=n.map(a=>R.post(a)).join(""),r+="</div>",r}async renderReactionsTab(e){const t=await this.services.profile.getUserReactedPosts(e,50);return!t||t.length===0?'<div class="empty-state"><p>No reactions yet. Go explore and vibe with some posts!</p></div>':`
            <div class="profile-reactions-feed">
                ${t.map(s=>`
                    <div class="reacted-post-card glass-panel" onclick="window.App.viewPost('${s.id}')">
                        <div class="reacted-post-header">
                            <img src="${s.user.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+s.user.id}" 
                                 class="reacted-author-avatar">
                            <div class="reacted-author-info">
                                <strong>${s.user.name||s.user.username}</strong>
                                <span class="text-dim">@${s.user.username}</span>
                            </div>
                            <span class="user-reaction-badge">${this.getVibeEmoji(s.userReaction)}</span>
                        </div>
                        <div class="reacted-post-content">
                            ${s.media_url?`<img src="${s.media_url}" class="reacted-post-media">`:""}
                            <p>${s.content?.substring(0,200)}${s.content?.length>200?"...":""}</p>
                        </div>
                        <div class="reacted-post-footer">
                            <span class="reacted-time">${this.formatMessageTime(s.reactedAt)}</span>
                        </div>
                    </div>
                `).join("")}
            </div>
        `}async renderAboutTab(e){const t=await this.services.data.getUserById(e);return t?`
            <div class="profile-about-section">
                <div class="about-card glass-panel">
                    <h3>About</h3>
                    <p class="about-bio">${t.bio||"No bio yet."}</p>
                </div>
                
                <div class="about-card glass-panel">
                    <h3>Info</h3>
                    <div class="about-info-grid">
                        <div class="about-info-item">
                            <span class="info-label">Joined</span>
                            <span class="info-value">${new Date(t.created_at).toLocaleDateString("en-US",{month:"long",year:"numeric"})}</span>
                        </div>
                        ${t.location?`
                            <div class="about-info-item">
                                <span class="info-label">Location</span>
                                <span class="info-value">${t.location}</span>
                            </div>
                        `:""}
                        ${t.website?`
                            <div class="about-info-item">
                                <span class="info-label">Website</span>
                                <a href="${t.website}" target="_blank" class="info-value link">${t.website}</a>
                            </div>
                        `:""}
                    </div>
                </div>
            </div>
        `:'<div class="empty-state"><p>Could not load profile info.</p></div>'}async renderPostsTab(e,t){const s=await this.services.data.getUserPosts(e,50);let r='<div class="profile-posts-feed">';t&&(r+=`
                <div class="pinned-post-container">
                    <div class="pinned-label">📌 Pinned</div>
                    ${R.post(t)}
                </div>
            `);const n=s.filter(a=>!t||a.id!==t.id);return n.length===0?r+='<div class="empty-state"><p>No posts yet.</p></div>':r+=n.map(a=>R.post(a)).join(""),r+="</div>",r}async renderRepliesTab(e){const t=await this.services.data.getUserReplies(e,50);return!t||t.length===0?'<div class="empty-state"><p>No replies yet.</p></div>':`
            <div class="profile-replies-feed">
                ${t.map(s=>`
                    <div class="reply-card glass-panel" onclick="window.App.viewPost('${s.post_id}')">
                        <div class="reply-context">
                            <span class="reply-label">💬 Replied to ${s.post_author}'s post</span>
                            <span class="reply-time">${s.timestamp}</span>
                        </div>
                        <div class="reply-preview">"${s.content.substring(0,100)}${s.content.length>100?"...":""}"</div>
                        <div class="reply-post-preview">${s.post_preview}</div>
                    </div>
                `).join("")}
            </div>
        `}async renderMediaTab(e){const t=await this.services.data.getUserMedia(e,100);return!t||t.length===0?'<div class="empty-state"><p>No media yet.</p></div>':`
            <div class="profile-media-grid">
                <div class="media-filter-tabs">
                    <button class="media-filter active" data-filter="all">All</button>
                    <button class="media-filter" data-filter="images">Images</button>
                    <button class="media-filter" data-filter="videos">Videos</button>
                </div>
                <div class="media-grid">
                    ${t.map(s=>`
                        <div class="media-grid-item ${s.type}" onclick="window.App.openMediaLightbox('${s.url}', '${s.type}')">
                            ${s.type==="video"?'<span class="video-indicator">▶</span>':""}
                            <img src="${s.thumbnail||s.url}" loading="lazy" alt="Media">
                        </div>
                    `).join("")}
                </div>
            </div>
        `}async renderLikedTab(e){const t=await this.services.data.getUserLikedPosts(e,50);return!t||t.length===0?'<div class="empty-state"><p>No liked posts yet.</p></div>':`
            <div class="profile-liked-feed">
                ${t.map(s=>`
                    <div class="liked-post-card" data-reaction="${s.reaction_type}">
                        ${R.post(s.post)}
                        <div class="liked-indicator">
                            <span class="reaction-badge">${this.getReactionEmoji(s.reaction_type)}</span>
                            <span class="liked-text">You reacted ${s.reaction_type}</span>
                        </div>
                    </div>
                `).join("")}
            </div>
        `}getReactionEmoji(e){return{like:"👍",dislike:"👎",gross:"🤢",heat:"🔥",cold:"🥶",wild:"🦁",mindblown:"🤯",respect:"🙏",relate:"💯",cap:"🧢",laugh:"😂",admire:"✨"}[e]||"👍"}async switchProfileTab(e){document.querySelectorAll(".profile-tab").forEach(a=>{a.classList.toggle("active",a.dataset.tab===e)});const s=document.querySelector(".profile-container")?.dataset.userId;if(!s)return;const r=document.getElementById("profile-tab-content");r.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const n=await this.renderProfileTabContent(e,s);r.innerHTML=n,this.attachPostReactionEvents(),this.attachMoodGlowEvents()}showQuickPreview(e){this.services.data.getUserById(e).then(t=>{if(!t){this.showToast("User not found");return}const s=document.getElementById("modal-container"),r=document.getElementById("modal-content");r.innerHTML=`
                <div class="quick-preview-modal">
                    <div class="preview-header">
                        <img src="${t.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+t.id}" class="preview-avatar">
                        <h3>${t.name||t.username}</h3>
                        <p class="preview-handle">@${t.username}</p>
                        <p class="preview-bio">${t.bio||"No bio yet"}</p>
                    </div>
                    <div class="preview-stats">
                        <span>${t.posts_count||0} Posts</span>
                        <span>${t.friends_count||0} Connections</span>
                    </div>
                    <div class="preview-actions">
                        <button class="btn-primary" onclick="window.App.viewProfile('${t.id}'); window.App.closeModal();">View Profile</button>
                        <button class="btn-secondary" onclick="window.App.startMessage('${t.id}'); window.App.closeModal();">Message</button>
                        <button class="btn-secondary like-vibe-btn" onclick="window.App.sendVibeSignal('${t.id}'); window.App.closeModal();">
                            <span class="heart-icon">🤍</span> I Like Your Vibe
                        </button>
                    </div>
                    <button class="close-preview" onclick="window.App.closeModal()">✕</button>
                </div>
            `,s.classList.remove("hidden")})}async pinPost(e){if(d.user)try{await this.services.data.updateUserProfile(d.user.id,{pinned_post_id:e}),d.user.pinned_post_id=e,this.showToast("Post pinned to profile! 📌"),this.renderView("profile",!1)}catch(t){this.showToast("Could not pin post: "+t.message)}}async unpinPost(){if(d.user)try{await this.services.data.updateUserProfile(d.user.id,{pinned_post_id:null}),d.user.pinned_post_id=null,this.showToast("Post unpinned"),this.renderView("profile",!1)}catch(e){this.showToast("Could not unpin post: "+e.message)}}generateUserBadges(e){const t=[],s=e.reaction_stats||{};return s.heat>=500&&t.push({icon:"🔥",label:"Heat Master",class:"heat-badge",description:"Received 500+ Heat reactions"}),s.wild>=500&&t.push({icon:"🦁",label:"Wild Child",class:"wild-badge",description:"Received 500+ Wild reactions"}),s.respect>=500&&t.push({icon:"🙏",label:"Respected",class:"respect-badge",description:"Received 500+ Respect reactions"}),s.mindblown>=500&&t.push({icon:"🤯",label:"Mind Blown",class:"mindblown-badge",description:"Received 500+ Mind Blown reactions"}),e.posts_count>=500&&t.push({icon:"✨",label:"Vibe Creator",class:"creator-badge",description:"Posted 500+ vibes"}),e.friends_count>=500&&t.push({icon:"🦋",label:"Social Butterfly",class:"social-badge",description:"Connected with 500+ minds"}),t.slice(0,3)}toggleProfileMusic(e){const t=document.getElementById("profile-music"),s=e?.querySelector(".play-icon");t&&(t.paused?(t.play(),s&&(s.innerText="⏸")):(t.pause(),s&&(s.innerText="▶")))}showEditProfileModal(){const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");!e||!t||!d.user||(t.innerHTML=`
            <div class="modal-header">
                <h2>Edit Profile</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div class="edit-profile-form" style="padding:20px;max-height:70vh;overflow-y:auto">
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Display Name</label>
                    <input type="text" id="edit-name" value="${d.user.name||""}" 
                        style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);font-family:inherit">
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Username</label>
                    <input type="text" id="edit-username" value="${d.user.username||""}" 
                        style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);font-family:inherit">
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Bio</label>
                    <textarea id="edit-bio" rows="3" 
                        style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;color:var(--text-main);font-family:inherit;resize:vertical">${d.user.bio||""}</textarea>
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Profile Photo</label>
                    <div style="display:flex;gap:15px;align-items:center;margin-bottom:10px">
                        <img src="${d.user.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+d.user.id}" 
                            style="width:60px;height:60px;border-radius:50%;object-fit:cover" id="edit-avatar-preview">
                        <label class="btn-secondary" style="cursor:pointer">
                            📷 Upload Photo
                            <input type="file" id="edit-avatar" accept="image/*" style="display:none" onchange="window.App.previewImage(this, 'edit-avatar-preview')">
                        </label>
                    </div>
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Banner Image</label>
                    <div style="background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:8px;padding:10px;margin-bottom:10px;height:100px;overflow:hidden" id="edit-banner-preview">
                        ${d.user.banner_url?`<img src="${d.user.banner_url}" style="width:100%;height:100%;object-fit:cover">`:'<p style="text-align:center;color:var(--text-dim);margin:0;line-height:80px">No banner set</p>'}
                    </div>
                    <label class="btn-secondary" style="cursor:pointer;display:inline-block">
                        🖼️ Upload Banner
                        <input type="file" id="edit-banner" accept="image/*" style="display:none" onchange="window.App.previewBanner(this, 'edit-banner-preview')">
                    </label>
                </div>
                
                <div class="form-group" style="margin-bottom:20px">
                    <label style="display:block;margin-bottom:8px;color:var(--text-dim)">Profile Music</label>
                    <label class="btn-secondary" style="cursor:pointer;display:inline-block">
                        🎵 Upload Music
                        <input type="file" id="edit-music" accept="audio/*" style="display:none">
                    </label>
                    <span id="edit-music-name" style="margin-left:10px;color:var(--text-dim);font-size:0.9rem">${d.user.music_url?"Music set":"No music"}</span>
                </div>
                
                <button class="btn-primary" style="width:100%;margin-top:10px" onclick="window.App.saveProfileChanges()">Save Changes</button>
            </div>
        `,e.classList.remove("hidden"),e.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),document.getElementById("edit-music")?.addEventListener("change",s=>{const r=s.target.files[0]?.name;r&&(document.getElementById("edit-music-name").innerText=r)}))}previewImage(e,t){const s=e.files[0];if(s){const r=new FileReader;r.onload=n=>{const a=document.getElementById(t);a&&(a.src=n.target.result)},r.readAsDataURL(s)}}previewBanner(e,t){const s=e.files[0];if(s){const r=new FileReader;r.onload=n=>{const a=document.getElementById(t);a&&(a.innerHTML=`<img src="${n.target.result}" style="width:100%;height:100%;object-fit:cover">`)},r.readAsDataURL(s)}}async saveProfileChanges(){const e=document.getElementById("edit-name")?.value?.trim(),t=document.getElementById("edit-username")?.value?.trim(),s=document.getElementById("edit-bio")?.value?.trim(),r=document.getElementById("edit-avatar")?.files[0],n=document.getElementById("edit-banner")?.files[0],a=document.getElementById("edit-music")?.files[0];if(d.user){this.showToast("Saving profile...");try{const o={};if(e&&(o.name=e),t&&(o.username=t),s!==void 0&&(o.bio=s),r){const c=await this.uploadProfileFile(r,"avatars");c&&(o.avatar_url=c)}if(n){const c=await this.uploadProfileFile(n,"banners");c&&(o.banner_url=c)}if(a){const c=await this.uploadProfileFile(a,"music");c&&(o.music_url=c)}await this.services.data.updateProfile(d.user.id,o),Object.assign(d.user,o),this.showToast("Profile updated! ✨"),this.closeModal(),this.renderView("profile",!1)}catch(o){console.error("Profile update error:",o),this.showToast("Could not update profile: "+o.message)}}}async uploadProfileFile(e,t){try{const s=`${Date.now()}_${e.name}`,{data:r,error:n}=await this.services.data.supabase.storage.from("profile-assets").upload(`${t}/${d.user.id}/${s}`,e);if(n)throw n;const{data:a}=this.services.data.supabase.storage.from("profile-assets").getPublicUrl(`${t}/${d.user.id}/${s}`);return a?.publicUrl}catch(s){return console.error("File upload error:",s),null}}viewProfile(e){d.viewingUserId=e,d.viewData=e,d.currentView="invalid",this.navigate("profile",e)}navigateToOwnProfile(){d.viewingUserId=null,this.navigate("profile",userId)}attachPostReactionEvents(){document.querySelectorAll(".reaction-btn[data-type]").forEach(e=>{e.addEventListener("click",t=>{const r=t.target.closest(".post-card")?.dataset.id,n=e.dataset.type;!r||!n||this.handleReaction(r,n,e,t)})})}attachMoodGlowEvents(){const e=document.getElementById("post-feed")||document.getElementById("user-posts-feed")||document.getElementById("view-container");e&&(e.addEventListener("click",t=>{const s=t.target.closest(".post-card");s&&this.activatePostGlow(s)}),e.addEventListener("focusin",t=>{const s=t.target.closest(".post-card");s&&this.activatePostGlow(s)}),e.addEventListener("touchstart",t=>{const s=t.target.closest(".post-card");s&&this.activatePostGlow(s)},{passive:!0}))}activatePostGlow(e){const t=e.dataset.id;if(!t)return;if(this.glowTimeout&&clearTimeout(this.glowTimeout),this.activeGlowPostId&&this.activeGlowPostId!==t){const n=document.querySelector(`.post-card[data-id="${this.activeGlowPostId}"]`);n&&(n.classList.remove("active-glow","glow-enter"),n.classList.add("glow-exit"),setTimeout(()=>{n.classList.remove("glow-exit"),n.removeAttribute("data-active-glow")},300))}this.activeGlowPostId=t;const s=this.getPostReactionTypes(e),r=this.determineGlowType(s);e.setAttribute("data-active-glow",r),e.classList.remove("glow-exit"),e.classList.add("active-glow","glow-enter"),s.length>1&&this.applyBlendedGlow(e,s),setTimeout(()=>{e.classList.remove("glow-enter")},400),this.glowTimeout=setTimeout(()=>{this.deactivatePostGlow(t)},5e3)}deactivatePostGlow(e){const t=document.querySelector(`.post-card[data-id="${e}"]`);t&&this.activeGlowPostId===e&&(t.classList.remove("active-glow","glow-enter"),t.classList.add("glow-exit"),setTimeout(()=>{t.classList.remove("glow-exit"),t.removeAttribute("data-active-glow")},300),this.activeGlowPostId=null)}getPostReactionTypes(e){const t=[];return e.querySelectorAll(".reaction-btn.active").forEach(r=>{const n=r.dataset.type;n&&t.push(n)}),t}determineGlowType(e){return e.length===0?"like":e.length===1?e[0]:"mixed"}applyBlendedGlow(e,t){if(t.length<=1)return;const s=this.blendReactionColors(t);e.style.setProperty("--blended-glow-color",s),e.classList.add("blended-glow"),e.querySelector("::before")&&(e.style.boxShadow=`
                0 0 40px ${s},
                0 0 80px ${s}80,
                inset 0 0 20px ${s}20
            `)}attachProfileEvents(){const e=document.getElementById("user-posts-feed"),t=document.getElementById("post-count"),s=document.getElementById("friend-count");!e||!d.user||(this.services.data.getUserPosts(d.user.id).then(r=>{t&&(t.innerText=r.length);const n=r.length>0?r.map(a=>R.post(a)).join(""):'<div class="empty-state"><p>No vibes posted yet.</p></div>';e.innerHTML=n,this.attachPostReactionEvents(),this.attachMoodGlowEvents()}).catch(()=>{t&&(t.innerText="0"),e.innerHTML='<div class="empty-state"><p>Could not load posts.</p></div>'}),s&&this.services.friends.getFriends(d.user.id).then(r=>{s.innerText=r.length}).catch(()=>{s.innerText="0"}))}async loadMutualFriends(e){const t=document.getElementById("mutuals-list"),s=document.getElementById("mutuals-count");if(!(!t||!d.user))try{const r=await this.services.friends.getMutualFriends(d.user.id,e);if(s&&(s.textContent=r.length+" mutual"+(r.length!==1?"s":"")),r.length===0){t.innerHTML='<p class="text-dim" style="padding:20px;text-align:center">No mutual connections yet</p>';return}t.innerHTML=`
                <div class="mutuals-avatars">
                    ${r.slice(0,5).map(n=>`
                        <img src="${n.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+n.id}" 
                             class="mutual-avatar" 
                             alt="${n.name||n.username}"
                             onclick="window.App.navigate('profile', '${n.id}')"
                             title="${n.name||n.username}">
                    `).join("")}
                    ${r.length>5?`
                        <div class="mutual-avatar more" onclick="window.App.showAllMutuals('${e}')">
                            +${r.length-5}
                        </div>
                    `:""}
                </div>
                <p class="mutuals-names">
                    ${r.slice(0,3).map(n=>n.name||n.username).join(", ")}
                    ${r.length>3?` and ${r.length-3} others`:""}
                </p>
            `}catch(r){console.error("Error loading mutual friends:",r),t.innerHTML='<p class="text-dim" style="padding:20px;text-align:center">Could not load mutual connections</p>'}}showAllMutuals(e){if(!d.user)return;const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");!t||!s||(s.innerHTML='<div class="modal-header"><h2>Mutual Friends</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><div class="spinner"></div><p style="margin-top:10px">Loading mutual friends...</p></div>',t.classList.remove("hidden"),this.openModal(),t.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),this.loadAllMutuals(e))}async loadAllMutuals(e){const t=document.getElementById("modal-content");if(t)try{const s=await this.services.friends.getMutualFriends(d.user.id,e);if(!s||s.length===0){t.innerHTML='<div class="modal-header"><h2>Mutual Friends</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>No mutual friends found.</p></div>';return}const r=s.map(n=>{const a=n.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+n.id,o=this.escapeHtml(n.name||n.username||"User"),c=this.escapeHtml(n.username||"user"),l=`window.App.navigate('profile','${n.id}');window.App.closeModal()`,u=`event.stopPropagation();window.App.startMessage('${n.id}');window.App.closeModal()`;return'<div class="friend-card glass-panel" style="display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px"><img src="'+a+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover;cursor:pointer" onclick="'+l+'" alt=""><div style="flex:1;cursor:pointer" onclick="'+l+'"><strong>'+o+'</strong><p class="text-dim">@'+c+'</p></div><button class="btn-primary btn-small" onclick="'+u+'">Message</button></div>'}).join("");t.innerHTML='<div class="modal-header"><h2>Mutual Friends ('+s.length+')</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:10px 20px 20px;max-height:450px;overflow-y:auto">'+r+"</div>"}catch(s){console.error("Error loading mutual friends:",s),t.innerHTML='<div class="modal-header"><h2>Mutual Friends</h2><button class="modal-close" onclick="window.App.closeModal()">&times;</button></div><div style="padding:40px;text-align:center"><p>Could not load mutual friends.</p></div>'}}attachSettingsEvents(){const e=document.getElementById("save-settings-btn");e&&e.addEventListener("click",()=>this.handleSaveSettings());const t=document.getElementById("save-privacy-btn");t&&t.addEventListener("click",()=>this.savePrivacySettings()),this.loadPrivacySettings()}async loadPrivacySettings(){try{const e=await this.services.privacy?.getSettings(d.user.id);if(e){const t=document.getElementById("settings-messaging"),s=document.getElementById("settings-friend-requests"),r=document.getElementById("settings-online-status"),n=document.getElementById("settings-read-receipts"),a=document.getElementById("settings-last-seen");t&&(t.value=e.who_can_message||"everyone"),s&&(s.value=e.who_can_friend_request||"everyone"),r&&(r.checked=e.show_online_status!==!1),n&&(n.checked=e.show_read_receipts!==!1),a&&(a.checked=e.show_last_seen!==!1)}}catch(e){console.error("Error loading privacy settings:",e)}}async savePrivacySettings(){const e=document.getElementById("settings-messaging"),t=document.getElementById("settings-friend-requests"),s=document.getElementById("settings-online-status"),r=document.getElementById("settings-read-receipts"),n=document.getElementById("settings-last-seen"),a={who_can_message:e?.value||"everyone",who_can_friend_request:t?.value||"everyone",show_online_status:s?.checked??!0,show_read_receipts:r?.checked??!0,show_last_seen:n?.checked??!0};try{await this.services.privacy?.updateSettings(d.user.id,a),this.showToast("Privacy settings saved successfully")}catch(o){console.error("Error saving privacy settings:",o),this.showToast("Could not save privacy settings")}}attachSearchEvents(){const e=document.getElementById("search-execute-btn"),t=document.getElementById("search-input-main"),s=()=>{const r=t?.value?.trim();r&&this.executeSearch(r)};e&&e.addEventListener("click",s),t&&t.addEventListener("keydown",r=>r.key==="Enter"&&s())}attachViewEvents(){if(d.currentView==="vibestream"){const e=document.querySelectorAll(".vibe-video-card video"),t=new IntersectionObserver(s=>{s.forEach(r=>r.isIntersecting?r.target.play().catch(()=>{}):r.target.pause())},{threshold:.8});e.forEach(s=>t.observe(s))}}async handleLogin(){if(this._loginInProgress)return;const e=document.getElementById("login-email")?.value?.trim(),t=document.getElementById("login-password")?.value;if(!e||!t){this.showToast("Please fill in all fields");return}if(!navigator.onLine){this.showToast("No internet connection. Please check your network. 📵");return}const s=Ut(e);if(!s.valid){this.showToast(s.error);return}this._loginInProgress=!0;const r=document.querySelector("#login-form-view .login-submit");r&&(r.disabled=!0,r.innerHTML="<span>⏳</span> Connecting...");try{const n=await this.services.auth.login(e,t);d.user=n,["login-email","login-password"].forEach(a=>{const o=document.getElementById(a);o&&(o.value="")}),this.showToast(n.role==="admin"?"Welcome, Admin! 🎉":"Welcome to the Pulse! ✨"),this.transitionToApp()}catch(n){const a=n?.message||"Something went wrong";a.includes("Invalid login")?this.showToast("Invalid email or password. Please try again."):this.showToast("Login failed: "+a)}finally{this._loginInProgress=!1,r&&(r.disabled=!1,r.innerHTML="<span>✨</span> Enter The Pulse")}}showSignupForm(){const e=document.getElementById("login-form-view"),t=document.getElementById("signup-form-view");e&&(e.style.display="none"),t&&(t.style.display="block"),["signup-name","signup-username","signup-email","signup-password"].forEach(s=>{const r=document.getElementById(s);r&&(r.value="")})}showLoginForm(){const e=document.getElementById("login-form-view"),t=document.getElementById("signup-form-view");e&&(e.style.display="block"),t&&(t.style.display="none"),["login-email","login-password"].forEach(s=>{const r=document.getElementById(s);r&&(r.value="")})}async handleReaction(e,t,s,r){if(!d.user){this.showToast("Login to react");return}const n=s.querySelector("span"),a=parseInt(n?.innerText||"0");let o,c;if(r)o=r.clientX||r.touches&&r.touches[0]?.clientX||0,c=r.clientY||r.touches&&r.touches[0]?.clientY||0;else{const l=s.getBoundingClientRect();o=l.left+l.width/2,c=l.top+l.height/2}if(n&&(n.innerText=a+1),s.dataset.processing!=="true"){s.dataset.processing="true";try{const l=await this.services.data.toggleReaction(e,d.user.id,t);n&&(l.added?n.innerText=a+1:n.innerText=Math.max(0,a-1)),s.classList.toggle("active",l.added);const u={like:"👍",dislike:"👎",gross:"🤢",heat:"🔥",cold:"🥶",wild:"🦁",mindblown:"🤯",respect:"🙏",relate:"💯",cap:"🧢",laugh:"😂",admire:"✨"};this.triggerReactionPopup(o,c,u[t]||"✨",t),navigator.vibrate&&window.matchMedia("(pointer: coarse)").matches&&navigator.vibrate(50)}catch(l){console.error("Reaction error:",l),n&&(n.innerText=a),this.showToast("Could not react: "+l.message)}finally{setTimeout(()=>{s.dataset.processing="false"},150)}}}showCreatePostModal(){const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");!e||!t||(t.innerHTML=`
            <div class="modal-header">
                <h2>Create a Vibe</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div class="post-composer">
                <div style="display:flex;gap:12px;align-items:flex-start">
                    <img src="${d.user?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed=default"}"
                        style="width:40px;height:40px;border-radius:50%;object-fit:cover" alt="You">
                    <textarea id="post-text-input" placeholder="What's your vibe right now?"
                        style="flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:var(--text-primary);border-radius:12px;padding:12px;min-height:100px;resize:none;font-family:inherit"></textarea>
                </div>
                <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                    <label class="btn-secondary" style="cursor:pointer">
                        📷 Add Image
                        <input type="file" id="post-media-input" accept="image/*,video/*" style="display:none">
                    </label>
                    <span id="post-media-name" class="text-dim" style="font-size:0.8rem"></span>
                    <button class="btn-primary" id="submit-post-btn">Broadcast Vibe ✨</button>
                </div>
            </div>`,e.classList.remove("hidden"),this.openModal(),e.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),document.getElementById("post-media-input")?.addEventListener("change",s=>{const r=s.target.files[0]?.name;r&&(document.getElementById("post-media-name").innerText=r)}),document.getElementById("submit-post-btn")?.addEventListener("click",()=>this.submitPost()))}showPostMenu(e){const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");if(!t||!s)return;const r=document.querySelector(`.post-card[data-id="${e}"]`),n=r&&r.dataset.userId===d.user?.id,a=d.user?.role==="admin";s.innerHTML=`
            <div class="modal-header">
                <h2>Post Options</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div style="padding:20px;display:flex;flex-direction:column;gap:12px">
                ${n?`
                    <button class="btn-primary" onclick="window.App.editPost('${e}')">✏️ Edit Post</button>
                    <button class="btn-danger" onclick="window.App.deletePost('${e}')">🗑️ Delete Post</button>
                `:""}
                ${a?`
                    <button class="btn-warning" onclick="window.App.handleDeletePost('${e}')">🗑️ Admin: Delete Post</button>
                    <button class="btn-secondary" onclick="window.App.handleBanUser('${e}')">🚫 Admin: Ban User</button>
                `:""}
                ${!n&&!a?`
                    <button class="btn-secondary" onclick="window.App.reportPost('${e}')">🚩 Report Post</button>
                `:""}
            </div>
        `,t.classList.remove("hidden"),t.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal())}async editPost(e){const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");if(!(!t||!s))try{const r=await this.services.data.getPostById(e);if(!r){this.showToast("Post not found");return}s.innerHTML=`
                <div class="modal-header">
                    <h2>Edit Your Vibe</h2>
                    <button onclick="window.App.closeModal()" style="background:none;border:none;color:white;font-size:1.5rem;cursor:pointer">✕</button>
                </div>
                <div class="post-composer" style="padding:20px">
                    <textarea id="edit-post-text" placeholder="What's your vibe?" style="width:100%;min-height:120px;background:rgba(255,255,255,0.05);border:1px solid var(--border-light);border-radius:12px;padding:12px;color:var(--text-main);font-family:inherit;resize:vertical">${r.text||""}</textarea>
                    <div style="margin-top:15px;display:flex;justify-content:flex-end;gap:10px">
                        <button class="btn-secondary" onclick="window.App.closeModal()">Cancel</button>
                        <button class="btn-primary" onclick="window.App.savePostEdit('${e}')">Save Changes</button>
                    </div>
                </div>
            `}catch(r){console.error("Error loading post for edit:",r),this.showToast("Could not load post")}}async savePostEdit(e){const s=document.getElementById("edit-post-text")?.value?.trim();if(!s){this.showToast("Post cannot be empty");return}try{await this.services.data.updatePost(e,{text:s}),this.showToast("Post updated! ✨"),this.closeModal(),d.currentView==="home"?this.renderView("home",!1):d.currentView==="profile"&&this.renderView("profile",!1)}catch(r){console.error("Error updating post:",r),this.showToast("Could not update post: "+r.message)}}async deletePost(e){if(confirm("Are you sure you want to delete this post?"))try{await this.services.data.deletePost(e),this.showToast("Post deleted"),this.closeModal(),d.currentView==="home"?this.renderView("home",!1):d.currentView==="profile"&&this.renderView("profile",!1)}catch(t){console.error("Error deleting post:",t),this.showToast("Could not delete post")}}showCommentModal(e){const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");!t||!s||(s.innerHTML=R.commentsModal(e,[]),t.classList.remove("hidden"),this.openModal(),t.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),this.loadComments(e))}async loadComments(e){const t=document.getElementById("comments-list");if(t){t.dataset.postId=e;try{const r=(await this.services.data.getComments(e)).map(n=>({id:n.id,userId:n.user_id,postId:n.post_id,content:n.text,audioUrl:n.audio_url,displayName:n.users?.name||n.username||"User",avatar:n.users?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+n.user_id,timestamp:this.services.data.formatTimestamp(n.created_at),reactions:n.reactions||{},replies:n.replies||[]}));t.innerHTML=r.length>0?r.map(n=>R.comment(n)).join(""):'<p class="empty-comments">No responses yet. Be the first!</p>'}catch(s){console.error("Error loading comments:",s),t.innerHTML='<p class="empty-comments">Could not load comments.</p>'}}}startCommentAudioRecording(e){this.showToast("Audio recording coming soon! 🎤")}startCommentVideoRecording(e){this.showToast("Video recording coming soon! 📹")}async submitComment(e,t=null){const s=document.getElementById("comment-text"),r=document.getElementById("comment-audio"),n=document.getElementById("comment-video"),a=s?.value?.trim(),o=r?.files[0],c=n?.files[0];if(!a&&!o&&!c){this.showToast("Add a message, audio, or video!");return}if(!d.user){this.showToast("Please log in first");return}try{const l=o||c;await this.services.data.addComment(e,d.user.id,a||"",l||null,t),this.showToast(t?"Reply added! ✨":"Response added! ✨"),this.loadComments(e),s.value="",r&&(r.value=""),n&&(n.value="");const u=document.getElementById("reply-context");u&&u.remove()}catch(l){console.error("Error adding comment:",l),this.showToast("Could not add response: "+l.message)}}showReplyModal(e){const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");if(!t||!s)return;const n=document.getElementById("comments-list")?.dataset?.postId;if(!n){this.showToast("Could not find post");return}const a=document.querySelector(".comment-input-area");if(a){const c=document.getElementById("reply-context");c&&c.remove();const l=document.createElement("div");l.id="reply-context",l.style.cssText="padding: 8px 12px; background: rgba(157, 80, 187, 0.2); border-radius: 8px; margin-bottom: 10px; font-size: 0.85rem; color: var(--text-dim); display: flex; justify-content: space-between; align-items: center;",l.innerHTML=`
                <span>Replying to comment...</span>
                <button onclick="window.App.cancelReply()" style="background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.2rem;">✕</button>
            `,a.insertBefore(l,a.firstChild);const u=a.querySelector('button[onclick^="window.App.submitComment"]');u&&(u.onclick=()=>window.App.submitComment(n,e))}const o=document.getElementById("comment-text");o&&o.focus()}cancelReply(){const e=document.getElementById("reply-context");e&&e.remove();const t=document.querySelector('.comment-input-area button[onclick^="window.App.submitComment"]');if(t){const r=document.getElementById("comments-list")?.dataset?.postId;r&&(t.onclick=()=>window.App.submitComment(r))}}closeModal(){const e=document.getElementById("modal-container");e&&(e.classList.add("hidden"),d.modalOpen=!1)}openModal(){d.modalOpen=!0,history.pushState({modal:!0,view:d.currentView},"",`#${d.currentView}`)}toggleMobileMenu(){const e=document.getElementById("mobile-sidebar"),t=document.getElementById("hamburger-menu-btn");if(!e)return;e.classList.contains("hidden")?(e.classList.remove("hidden"),t?.classList.add("active"),document.body.style.overflow="hidden",this.updateSidebarUserProfile(),this.updateSidebarActiveTab()):(e.classList.add("hidden"),t?.classList.remove("active"),document.body.style.overflow="")}async updateSidebarUserProfile(){if(d.user)try{const e=document.getElementById("sidebar-user-avatar");e&&(e.src=d.user.avatar_url||`https://api.dicebear.com/7.x/avataaars/svg?seed=${d.user.id}`);const t=document.getElementById("sidebar-user-name"),s=document.getElementById("sidebar-user-handle");t&&(t.textContent=d.user.name||d.user.username||"User"),s&&(s.textContent=`@${d.user.username||"user"}`);const r=document.getElementById("sidebar-posts-count"),n=document.getElementById("sidebar-connections-count");if(r){const l=await this.services.data.getUserPostCount(d.user.id);r.textContent=`${l} posts`}if(n){const l=await this.services.friends.getFriendsCount(d.user.id);n.textContent=`${l} connections`}const a=document.getElementById("sidebar-user-aura");if(a){const l=await this.calculateUserVibe(d.user.id);a.className=`sidebar-user-aura ${l.type}`}const o=document.getElementById("sidebar-admin-link");o&&(o.style.display=d.user.role==="admin"?"flex":"none");const c=document.getElementById("sidebar-user-profile");c&&(c.onclick=()=>{this.navigate("profile",userId),this.toggleMobileMenu()})}catch(e){console.error("Error updating sidebar profile:",e)}}updateSidebarActiveTab(){const e=d.currentView;document.querySelectorAll(".sidebar-link").forEach(t=>{t.dataset.view===e?t.classList.add("active"):t.classList.remove("active")})}async submitPost(){const e=document.getElementById("post-text-input"),t=document.getElementById("post-media-input"),s=e?.value?.trim(),r=t?.files[0];if(!s&&!r){this.showToast("Add some content to your vibe!");return}if(!d.user){this.showToast("Please log in first.");return}let n=r;if(r&&r.type.startsWith("video/")){if(!await this.validateVideoDuration(r,30)){this.showToast("Video must be 30 seconds or less ⏱️");return}if(r.size>10*1024*1024)try{this.showToast("Optimizing video..."),n=await this.compressVideo(r,30,720,720),this.showToast(`Compressed from ${(r.size/1024/1024).toFixed(1)}MB to ${(n.size/1024/1024).toFixed(1)}MB`)}catch(c){console.error("Video compression failed:",c),this.showToast("Using original video (compression failed)"),n=r}}const a=document.getElementById("submit-post-btn");a&&(a.disabled=!0),this.showToast("Broadcasting vibe...");try{await this.services.data.addPost({userId:d.user.id,handle:d.user.username,content:s||"",mediaFile:n||null,tags:[]}),this.closeModal(),this.showToast("Vibe broadcast! ✨"),this.renderView(d.currentView)}catch(o){console.error("Post submission error:",o),this.showToast("Post failed: "+(o.message||"Please try again")),a&&(a.disabled=!1)}}validateVideoDuration(e,t){return new Promise(s=>{const r=document.createElement("video");r.preload="metadata",r.onloadedmetadata=()=>{window.URL.revokeObjectURL(r.src),s(r.duration<=t)},r.onerror=()=>{s(!1)},r.src=window.URL.createObjectURL(e)})}async compressVideo(e,t=30,s=720,r=720){return new Promise((n,a)=>{const o=document.createElement("video"),c=document.createElement("canvas"),l=c.getContext("2d");o.onloadedmetadata=()=>{let u=o.videoWidth,p=o.videoHeight;if(u>s||p>r){const S=u/p;u>p?(u=s,p=Math.round(s/S)):(p=r,u=Math.round(r*S))}c.width=u,c.height=p;const m=Math.min(o.duration,t),g=24,f=Math.floor(m*g),v=c.captureStream(g),b=new MediaRecorder(v,{mimeType:"video/webm;codecs=vp9",videoBitsPerSecond:25e5}),y=[];b.ondataavailable=S=>{S.data.size>0&&y.push(S.data)},b.onstop=()=>{const S=new Blob(y,{type:"video/webm"}),P=new File([S],`compressed_${e.name.replace(/\.[^/.]+$/,"")}.webm`,{type:"video/webm"});n(P)},b.onerror=S=>{a(new Error("Video compression failed: "+S.message))},b.start(100);let E=0;const w=()=>{if(E>=f||o.currentTime>=m){b.stop();return}l.drawImage(o,0,0,u,p),E++,o.currentTime=E/g,requestAnimationFrame(w)};o.play(),w()},o.onerror=()=>{a(new Error("Could not load video for compression"))},o.src=window.URL.createObjectURL(e)})}async executeSearch(e){const t=document.getElementById("search-results");if(t){t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';try{const r=(await this.services.data.getPosts()).filter(o=>o.content?.toLowerCase().includes(e.toLowerCase())||o.handle?.toLowerCase().includes(e.toLowerCase())||o.displayName?.toLowerCase().includes(e.toLowerCase())),n=await this.services.data.searchUsers(e);let a="";n.length>0&&(a+='<div class="section-title">Users</div>',a+=n.map(o=>`
                    <div class="post-card glass-panel" style="display:flex;align-items:center;gap:12px;cursor:pointer" onclick="window.App.navigate('profile', '${o.id}')">
                        <img src="${o.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed="+o.id}" 
                            style="width:48px;height:48px;border-radius:50%">
                        <div>
                            <strong>${o.name||o.username}</strong>
                            <p class="text-dim">@${o.username}</p>
                        </div>
                    </div>
                `).join("")),r.length>0&&(a+=`<p class="text-dim" style="margin:20px 0 10px">${r.length} post(s) for "${e}"</p>`,a+=r.map(o=>R.post(o)).join("")),a||(a=`<div class="empty-state"><p>No vibes found for "${e}".</p></div>`),t.innerHTML=a,this.attachPostReactionEvents(),this.attachMoodGlowEvents()}catch(s){t.innerHTML=`<div class="error-view"><p>Search failed: ${s.message}</p></div>`}}}async handleSaveSettings(){const e=document.getElementById("settings-name")?.value?.trim(),t=document.getElementById("settings-username")?.value?.trim(),s=document.getElementById("settings-bio")?.value?.trim(),r=document.getElementById("settings-banner")?.value?.trim(),n=document.getElementById("settings-background")?.value?.trim(),a=document.getElementById("settings-music")?.value?.trim();if(d.user)try{const o={name:e,username:t,bio:s};r&&(o.banner_url=r),n&&(o.background_url=n),a&&(o.music_url=a);const c=await this.services.data.updateProfile(d.user.id,o);d.user.name=c.name,d.user.username=c.username,d.user.bio=c.bio,d.user.banner_url=c.banner_url,d.user.background_url=c.background_url,d.user.music_url=c.music_url,this.showToast("Profile updated ✨"),this.navigate("profile",userId)}catch(o){this.showToast("Update failed: "+o.message)}}async handleAccountMerge(){const e=document.getElementById("merge-legacy-email")?.value,t=document.getElementById("merge-target-username")?.value;if(!e||!t){this.showToast("Please provide both legacy email and target username");return}this.showToast("Initiating Neural Link...");const s=await this.services.admin.mergeAdminData(e,t);s.success?(this.showToast("Neural identities successfully merged! ✨"),this.renderView("admin")):this.showToast("Merge failed: "+s.error)}async handleBanUser(e){if(!confirm("Are you sure you want to ban this user?"))return;const t=await this.services.admin.banUser(e);t.error?this.showToast("Ban failed: "+t.error.message):(this.showToast("User has been banned from the ecosystem."),this.renderView(d.currentView))}async handleDeletePost(e){if(confirm("Are you sure you want to delete this post?"))try{const t=await this.services.admin.deletePost(e);console.log("Admin delete result:",t),this.showToast("Vibe removed from the Pulse."),this.renderView(d.currentView)}catch(t){console.error("Admin delete post failed:",t),this.showToast("Delete failed: "+(t.message||"Unknown error"))}}showToast(e){const t=document.createElement("div");t.className="glass-panel animate-fade",t.style.cssText="position:fixed;bottom:20px;right:20px;padding:15px 25px;border-color:var(--primary-orange);z-index:9999;max-width:300px;word-wrap:break-word;pointer-events:none",t.innerText=e,document.body.appendChild(t),setTimeout(()=>t.remove(),3e3)}triggerReactionPopup(e,t,s,r){const n=this.getReactionLabel(r),a=this.getReactionColor(r);this.showStageOneAnimation(s,r,a),setTimeout(()=>{this.showStageTwoAnimation(s,n,r,a,e,t)},150),this.trackReactionForEnergyBuild(r),window.App?.playSound&&window.App.playSound("reaction")}showStageOneAnimation(e,t,s){const r=this.getReactionLabel(t),n=document.createElement("div");n.className=`reaction-stage-one ${t}`,n.innerHTML=`
            <div class="stage-one-glow-ring" style="color: ${s}"></div>
            <div class="stage-one-emoji">${e}</div>
            <div class="stage-one-label" style="color: ${s}">${r}</div>
        `;const a=this.getReactionAnimationClass(t);n.querySelector(".stage-one-emoji").classList.add(a),document.body.appendChild(n),setTimeout(()=>{n.remove()},900)}showStageTwoAnimation(e,t,s,r,n,a){const o=document.createElement("div");o.className=`reaction-stage-two ${s}`,o.innerHTML=`
            <div class="stage-two-content" style="color: ${r}">
                <div class="stage-two-emoji">${e}</div>
                <div class="stage-two-label">${t}</div>
            </div>
        `;const c=Math.min(Math.max(n-70,20),window.innerWidth-160),l=Math.max(a-90,100);o.style.left=`${c}px`,o.style.top=`${l}px`,document.body.appendChild(o),setTimeout(()=>{o.remove()},1100)}getReactionLabel(e){return{like:"Like",dislike:"Dislike",gross:"Gross",heat:"Heat",cold:"Cold",wild:"Wild",mindblown:"Mind Blown",respect:"Respect",relate:"Relate",cap:"Cap",laugh:"Laugh",admire:"Admire"}[e]||e}getReactionColor(e){return{like:"#3b82f6",dislike:"#ef4444",gross:"#22c55e",heat:"#f97316",cold:"#06b6d4",wild:"#a855f7",mindblown:"#8b5cf6",respect:"#eab308",relate:"#14b8a6",cap:"#dc2626",laugh:"#facc15",admire:"#ec4899"}[e]||"#9d50bb"}getReactionAnimationClass(e){return{like:"anim-like",dislike:"anim-dislike",gross:"anim-gross",heat:"anim-heat",cold:"anim-cold",wild:"anim-wild",mindblown:"anim-mindblown",respect:"anim-respect",relate:"anim-relate",cap:"anim-cap",laugh:"anim-laugh",admire:"anim-admire"}[e]||"anim-default"}blendReactionColors(e){const t={like:[59,130,246],dislike:[239,68,68],gross:[34,197,94],heat:[249,115,22],cold:[6,182,212],wild:[168,85,247],mindblown:[139,92,246],respect:[234,179,8],relate:[20,184,166],cap:[220,38,38],laugh:[250,204,21],admire:[236,72,153]};if(e.length===0)return"#9d50bb";if(e.length===1)return this.getReactionColor(e[0]);let s=0,r=0,n=0;return e.forEach(a=>{const[o,c,l]=t[a]||[157,80,187];s+=o,r+=c,n+=l}),`rgb(${Math.round(s/e.length)}, ${Math.round(r/e.length)}, ${Math.round(n/e.length)})`}trackReactionForEnergyBuild(e){const t=Date.now();this.reactionTracker||(this.reactionTracker={}),this.reactionTracker[e]||(this.reactionTracker[e]=[]),this.reactionTracker[e].push(t),Object.keys(this.reactionTracker).forEach(r=>{this.reactionTracker[r]=this.reactionTracker[r].filter(n=>t-n<5e3)});const s=Object.values(this.reactionTracker).flat().length;s>=3&&this.triggerEnergyBuild(s)}triggerEnergyBuild(e){const t=document.querySelector(".post-card.active-glow");t&&(t.classList.add("energy-build"),e>=5&&this.showTrendingBadge(t),setTimeout(()=>{t.classList.remove("energy-build")},1e4))}showTrendingBadge(e){if(e.querySelector(".trending-badge"))return;const t=document.createElement("div");t.className="trending-badge",t.innerHTML="🔥 TRENDING";const s=e.querySelector(".post-header");s&&s.insertBefore(t,s.firstChild),setTimeout(()=>{t.remove()},1e4)}async showDebateModal(e){const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");if(!(!t||!s))try{const r=await this.services.debates.getDebateRoom(e);s.innerHTML=R.debateModal(e,r),t.classList.remove("hidden"),this.openModal(),t.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),r&&await this.loadDebateContent(r)}catch(r){console.error("Error loading debate:",r),this.showToast("Could not load debate")}}async openDebateRoom(e){const t=document.getElementById("modal-container"),s=document.getElementById("modal-content");if(!(!t||!s))try{const r=await this.services.debates.getDebateRoomById(e);if(!r){this.showToast("Debate not found");return}s.innerHTML=R.debateModal(r.post_id,r),t.classList.remove("hidden"),this.openModal(),t.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),await this.loadDebateContent(r)}catch(r){console.error("Error opening debate room:",r),this.showToast("Could not open debate")}}async createDebateRoom(e){const t=document.getElementById("debate-title"),s=document.getElementById("debate-description"),r=document.getElementById("debate-side-a"),n=document.getElementById("debate-side-b"),a=t?.value?.trim(),o=s?.value?.trim(),c=r?.value?.trim()||"Side A",l=n?.value?.trim()||"Side B";if(!a){this.showToast("Please enter a debate topic");return}if(!d.user){this.showToast("Please log in first");return}try{const u=await this.services.debates.createDebateRoom(e,a,o,c,l,d.user.id);this.showToast("Debate created! 🎉"),this.closeModal(),this.renderView("home",!1)}catch(u){console.error("Error creating debate:",u),this.showToast("Could not create debate: "+u.message)}}async loadDebateContent(e){const t=document.getElementById("debate-content");if(t)try{const s=await this.services.debates.getDebateStats(e.id);let r=null;d.user&&(r=(await this.services.debates.getDebateParticipants(e.id)).find(p=>p.user_id===d.user.id)?.side);const n=await this.services.debates.getDebateComments(e.id,"a"),a=await this.services.debates.getDebateComments(e.id,"b"),o=[...n,...a].map(l=>l.id),c=await this.services.debates.getDebateCommentVoteCounts(o);t.innerHTML=`
                <div data-debate-id="${e.id}">
                ${R.debateRoom(e,s,r)}
                ${r?`
                    <div class="debate-comments-container">
                        <div class="debate-side-column">
                            <h4 style="color: #60a5fa; margin-bottom: 10px;">${e.side_a_label}</h4>
                            ${R.debateComments(n,"a",c)}
                        </div>
                        <div class="debate-side-column">
                            <h4 style="color: #f87171; margin-bottom: 10px;">${e.side_b_label}</h4>
                            ${R.debateComments(a,"b",c)}
                        </div>
                    </div>
                    <div class="debate-input-area" style="margin-top: 20px; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 12px;">
                        <textarea id="debate-comment-text" placeholder="Add your argument..." rows="2" 
                                  style="width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid var(--border-light); border-radius: 8px; color: var(--text-main); resize: vertical;"></textarea>
                        <button class="btn-primary" style="margin-top: 10px; width: 100%;" 
                                onclick="window.App.addDebateComment('${e.id}', '${e.post_id}')">Post Argument</button>
                    </div>
                `:""}
                </div>
            `}catch(s){console.error("Error loading debate content:",s),t.innerHTML='<p class="error">Could not load debate content</p>'}}async joinDebateSide(e,t){if(!d.user){this.showToast("Please log in to join the debate");return}try{await this.services.debates.joinDebateSide(e,d.user.id,t),this.showToast(`Joined ${t==="a"?"Side A":"Side B"}! 🎉`);const s=await this.services.debates.getDebateRoomById(e);s&&await this.loadDebateContent(s)}catch(s){console.error("Error joining debate:",s),this.showToast("Could not join debate: "+s.message)}}async switchDebateSide(e){if(d.user)try{const n=(await this.services.debates.getDebateParticipants(e)).find(o=>o.user_id===d.user.id)?.side==="a"?"b":"a";await this.services.debates.joinDebateSide(e,d.user.id,n),this.showToast(`Switched to ${n==="a"?"Side A":"Side B"}! 🔄`);const a=await this.services.debates.getDebateRoomById(e);a&&await this.loadDebateContent(a)}catch(t){console.error("Error switching side:",t),this.showToast("Could not switch side")}}async addDebateComment(e,t){const s=document.getElementById("debate-comment-text"),r=s?.value?.trim();if(!r){this.showToast("Please enter your argument");return}if(!d.user){this.showToast("Please log in first");return}try{const a=(await this.services.debates.getDebateParticipants(e)).find(c=>c.user_id===d.user.id);if(!a){this.showToast("Please join a side first");return}await this.services.debates.addDebateComment(e,t,d.user.id,r,a.side),this.showToast("Argument posted! 💬"),s.value="";const o=await this.services.debates.getDebateRoomById(e);o&&await this.loadDebateContent(o)}catch(n){console.error("Error adding debate comment:",n),this.showToast("Could not post argument: "+n.message)}}async closeDebateRoom(e){if(!d.user){this.showToast("Log in to manage debates");return}if(confirm("Close this debate? It will no longer appear in the active debates list."))try{if(await this.services.debates.closeDebateRoom(e,d.user.id),this.showToast("Debate closed"),this.closeModal(),d.currentView==="debate"){const t=document.getElementById("view-container");if(t){t.innerHTML='<div class="loader-view"><div class="spinner"></div></div>';const s=await this.services.debates.getActiveDebates();t.innerHTML=this.getDebatesListHTML(s)}}}catch(t){console.error("Error closing debate:",t),this.showToast("Could not close debate: "+t.message)}}async voteDebateComment(e,t){if(!d.user){this.showToast("Log in to vote on arguments");return}try{await this.services.debates.voteDebateComment(e,d.user.id,t),this.showToast(t===1?"Upvoted!":"Downvoted");const s=document.querySelector("[data-debate-id]")?.dataset?.debateId;if(s){const r=await this.services.debates.getDebateRoomById(s);r&&await this.loadDebateContent(r)}}catch(s){console.error("Error voting on debate comment:",s),this.showToast("Could not vote: "+s.message)}}showCreatePostModal(){const e=document.getElementById("modal-container"),t=document.getElementById("modal-content");if(!e||!t)return;this.composerOrigin={view:F(d.currentView)?d.currentView:"home",tab:d.currentHomeTab||"vibeline",viewingUserId:d.viewingUserId||null};const s=Be.load(),r=new ln({onSubmit:n=>this.submitPost(n),onClose:()=>this.closeModal()});if(t.innerHTML=r.render(),e.classList.remove("hidden"),this.openModal(),e.querySelector(".modal-backdrop")?.addEventListener("click",()=>this.closeModal()),r.attachEvents(),s&&s.draft&&s.draft.text){const n=document.getElementById("composer-text");n&&!n.value&&(n.value=s.draft.text,this.showToast("Restored your unsent draft."))}}async submitPost(e){const{text:t,mediaFile:s}=e||{};if(!t&&!s){this.showToast("Add some content to your vibe!");return}if(!d.user){this.showToast("Please log in first.");return}const r=this.composerOrigin||{view:F(d.currentView)?d.currentView:"home",tab:d.currentHomeTab||"vibeline",viewingUserId:d.viewingUserId||null};let n=s;if(s&&s.type.startsWith("video/")){if(!await this.validateVideoDuration(s,30)){this.showToast("Video must be 30 seconds or less ⏱️");return}if(s.size>10*1024*1024)try{this.showToast("Optimizing video..."),n=await this.compressVideo(s,30,720,720)}catch(l){console.warn("Video compression failed, using original:",l),n=s}}const a=document.getElementById("composer-submit-btn"),o=a?a.textContent:null;a&&(a.disabled=!0,a.textContent="Broadcasting…"),this.showToast("Broadcasting vibe...");try{const c=await this.services.data.addPost({userId:d.user.id,handle:d.user.username,content:t||"",mediaFile:n||null,tags:[]});if(!c||!c.id){const l=new Error("The server did not confirm this post.");throw l.code="WRITE_NOT_CONFIRMED",l}Be.clear(),this.closeModal(),this.showToast("Vibe broadcast! ✨"),await this.returnAfterPost(r)}catch(c){console.error("Error posting:",c),this.onPostFailure(c,t,a,o)}}async returnAfterPost(e={}){let t=F(e.view)?e.view:null;(!t||t==="login"||t==="register"||t==="start")&&(t="home");try{t==="home"?(d.currentHomeTab=e.tab||d.currentHomeTab||"vibeline",await this.renderHomeFeed(d.currentHomeTab)):t==="profile"?(d.viewingUserId=e.viewingUserId||d.viewingUserId||null,await this.renderView("profile",!0)):await this.renderView(t,!0);const s=Nt(t,t==="profile"&&d.viewingUserId||null);window.location.hash!==s&&history.replaceState({view:t},"",s),requestAnimationFrame(()=>this.flashNewestPost())}catch(s){console.error("[VibeHub] Refresh after publish failed:",s);try{this.navigate("home")}catch(r){console.error("[VibeHub] Home fallback failed:",r)}}}onPostFailure(e,t,s,r){const n=e?.isAvailabilityFailure===!0||e?.code==="WRITE_NOT_CONFIRMED"||be(e)||!M.isOnline;t&&Be.save({text:String(t)}),n?(this.showConnectionBanner(M.isOnline?"reconnecting":"unavailable",M.snapshot()),this.showToast("Your vibe was NOT published — the server could not be reached. It is saved as a draft.")):this.showToast("Could not broadcast vibe: "+(e?.message||"Please try again")),s&&(s.disabled=!1,s.textContent=r||"Broadcast Vibe ✨")}flashNewestPost(){try{const e=document.getElementById("post-feed")||document.querySelector(".feed-container"),t=e?e.querySelector(".post-card"):null;if(!t)return;t.classList.add("post-freshly-created"),t.style.transition="box-shadow 0.6s ease",t.style.boxShadow="0 0 0 2px rgba(157, 80, 187, 0.8)",setTimeout(()=>{t.style.boxShadow="",t.classList.remove("post-freshly-created")},2600)}catch(e){console.warn("Could not highlight the new post:",e)}}}class ln{constructor(e={}){this.mode="text",this.mediaFile=null,this.mediaPreview=null,this.onSubmit=e.onSubmit||(()=>{}),this.onClose=e.onClose||(()=>{})}render(){return`
            <div class="modal-header">
                <h2>Create a Vibe</h2>
                <button onclick="window.App.closeModal()" style="background:none;border:none;color:var(--text-primary);font-size:1.5rem;cursor:pointer">✕</button>
            </div>
            <div class="composer-container">
                <!-- Mode Switcher -->
                <div class="composer-modes">
                    <button class="composer-mode-btn ${this.mode==="text"?"active":""}" data-mode="text">
                        <span class="mode-icon">📝</span>
                        <span class="mode-label">Text</span>
                    </button>
                    <button class="composer-mode-btn ${this.mode==="image"?"active":""}" data-mode="image">
                        <span class="mode-icon">📷</span>
                        <span class="mode-label">Image</span>
                    </button>
                    <button class="composer-mode-btn ${this.mode==="video"?"active":""}" data-mode="video">
                        <span class="mode-icon">🎥</span>
                        <span class="mode-label">Video</span>
                    </button>
                </div>

                <!-- Content Area -->
                <div class="composer-content">
                    <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:15px">
                        <img src="${d.user?.avatar_url||"https://api.dicebear.com/7.x/avataaars/svg?seed=default"}"
                            style="width:40px;height:40px;border-radius:50%;object-fit:cover" alt="You">
                        <textarea id="composer-text" placeholder="${this.getPlaceholder()}"
                            style="flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:var(--text-primary);border-radius:12px;padding:12px;min-height:100px;resize:none;font-family:inherit"></textarea>
                    </div>

                    <!-- Media Preview Area -->
                    <div id="composer-media-preview" class="media-preview-area" style="display:none">
                        ${this.renderMediaPreview()}
                    </div>

                    <!-- Media Info -->
                    <div id="composer-media-info" class="media-info" style="display:none">
                        <span class="media-name"></span>
                        <button class="remove-media-btn" onclick="window.App.composer.removeMedia()">✕</button>
                    </div>
                </div>

                <!-- Actions -->
                <div class="composer-actions">
                    <input type="file" id="composer-media-input" accept="${this.getAcceptTypes()}" style="display:none">
                    <button class="btn-secondary" id="composer-attach-btn" style="display:${this.mode==="text"?"none":"inline-block"}">
                        📎 Attach ${this.mode==="image"?"Image":"Video"}
                    </button>
                    <span id="composer-error" class="composer-error"></span>
                    <button class="btn-primary" id="composer-submit-btn">Broadcast Vibe ✨</button>
                </div>
            </div>
        `}getPlaceholder(){const e={text:"What's your vibe right now?",image:"Add a caption to your image...",video:"Describe your video..."};return e[this.mode]||e.text}getAcceptTypes(){return{text:"",image:"image/*",video:"video/*"}[this.mode]||""}renderMediaPreview(){return this.mediaFile?this.mode==="image"?`<img src="${this.mediaPreview}" style="max-width:100%;max-height:300px;border-radius:12px;object-fit:contain" alt="Preview">`:this.mode==="video"?`
                <video 
                    src="${this.mediaPreview}" 
                    style="max-width:100%;max-height:300px;border-radius:12px" 
                    controls 
                    muted 
                    autoplay
                    playsinline
                ></video>
                <div class="video-info">
                    <span>Duration: ${this.videoDuration||"Unknown"}</span>
                    <span>Size: ${this.formatFileSize(this.mediaFile.size)}</span>
                </div>
            `:"":""}formatFileSize(e){if(e===0)return"0 Bytes";const t=1024,s=["Bytes","KB","MB","GB"],r=Math.floor(Math.log(e)/Math.log(t));return Math.round(e/Math.pow(t,r)*100)/100+" "+s[r]}attachEvents(){window.App.composer=this,document.querySelectorAll(".composer-mode-btn").forEach(r=>{r.addEventListener("click",n=>{const a=n.currentTarget.dataset.mode;this.switchMode(a)})});const e=document.getElementById("composer-attach-btn"),t=document.getElementById("composer-media-input");e&&t&&(e.addEventListener("click",()=>t.click()),t.addEventListener("change",r=>this.handleFileSelect(r)));const s=document.getElementById("composer-submit-btn");s&&s.addEventListener("click",()=>this.submit())}switchMode(e){this.mode=e,this.mediaFile=null,this.mediaPreview=null;const t=document.getElementById("modal-content");t&&(t.innerHTML=this.render(),this.attachEvents())}async handleFileSelect(e){const t=e.target.files[0];if(!t)return;if(this.mode==="image"&&!t.type.startsWith("image/")){this.showError("Please select an image file");return}if(this.mode==="video"&&!t.type.startsWith("video/")){this.showError("Please select a video file");return}this.mediaFile=t;const s=new FileReader;s.onload=r=>{if(this.mediaPreview=r.target.result,this.mode==="video"){const n=document.createElement("video");n.preload="metadata",n.onloadedmetadata=()=>{this.videoDuration=Math.round(n.duration)+"s",this.updatePreview()},n.src=r.target.result}else this.updatePreview()},s.readAsDataURL(t)}updatePreview(){const e=document.getElementById("composer-media-preview"),t=document.getElementById("composer-media-info");e&&(e.innerHTML=this.renderMediaPreview(),e.style.display="block"),t&&(t.querySelector(".media-name").textContent=this.mediaFile.name,t.style.display="flex")}removeMedia(){this.mediaFile=null,this.mediaPreview=null;const e=document.getElementById("composer-media-preview"),t=document.getElementById("composer-media-info"),s=document.getElementById("composer-media-input");e&&(e.style.display="none"),t&&(t.style.display="none"),s&&(s.value="")}showError(e){const t=document.getElementById("composer-error");t&&(t.textContent=e,t.style.display="block",setTimeout(()=>{t.style.display="none"},3e3))}submit(){const t=document.getElementById("composer-text")?.value?.trim()||"";if(!t&&!this.mediaFile){this.showError("Please add some content");return}if(this.mode!=="text"&&!this.mediaFile){this.showError(`Please attach a ${this.mode}`);return}this.onSubmit({text:t,mediaFile:this.mediaFile,mediaType:this.mode})}}document.addEventListener("DOMContentLoaded",()=>{window.App=new cn});
