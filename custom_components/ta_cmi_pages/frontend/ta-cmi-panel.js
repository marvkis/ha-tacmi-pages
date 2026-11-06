var Je=Object.defineProperty;var Qe=Object.getOwnPropertyDescriptor;var p=(n,s,e,t)=>{for(var i=t>1?void 0:t?Qe(s,e):s,r=n.length-1,a;r>=0;r--)(a=n[r])&&(i=(t?a(s,e,i):a(i))||i);return t&&i&&Je(s,e,i),i};var Q=globalThis,X=Q.ShadowRoot&&(Q.ShadyCSS===void 0||Q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,re=Symbol(),be=new WeakMap,q=class{constructor(s,e,t){if(this._$cssResult$=!0,t!==re)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=e}get styleSheet(){let s=this.o,e=this.t;if(X&&s===void 0){let t=e!==void 0&&e.length===1;t&&(s=be.get(e)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),t&&be.set(e,s))}return s}toString(){return this.cssText}},$e=n=>new q(typeof n=="string"?n:n+"",void 0,re),y=(n,...s)=>{let e=n.length===1?n[0]:s.reduce((t,i,r)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+n[r+1],n[0]);return new q(e,n,re)},ye=(n,s)=>{if(X)n.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of s){let t=document.createElement("style"),i=Q.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,n.appendChild(t)}},ne=X?n=>n:n=>n instanceof CSSStyleSheet?(s=>{let e="";for(let t of s.cssRules)e+=t.cssText;return $e(e)})(n):n;var{is:Xe,defineProperty:Ye,getOwnPropertyDescriptor:et,getOwnPropertyNames:tt,getOwnPropertySymbols:st,getPrototypeOf:it}=Object,Y=globalThis,xe=Y.trustedTypes,rt=xe?xe.emptyScript:"",nt=Y.reactiveElementPolyfillSupport,z=(n,s)=>n,B={toAttribute(n,s){switch(s){case Boolean:n=n?rt:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,s){let e=n;switch(s){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},ee=(n,s)=>!Xe(n,s),we={attribute:!0,type:String,converter:B,reflect:!1,useDefault:!1,hasChanged:ee};Symbol.metadata??=Symbol("metadata"),Y.litPropertyMetadata??=new WeakMap;var C=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,e=we){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(s,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(s,t,e);i!==void 0&&Ye(this.prototype,s,i)}}static getPropertyDescriptor(s,e,t){let{get:i,set:r}=et(this.prototype,s)??{get(){return this[e]},set(a){this[e]=a}};return{get:i,set(a){let o=i?.call(this);r?.call(this,a),this.requestUpdate(s,o,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??we}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let s=it(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let e=this.properties,t=[...tt(e),...st(e)];for(let i of t)this.createProperty(i,e[i])}let s=this[Symbol.metadata];if(s!==null){let e=litPropertyMetadata.get(s);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let e=[];if(Array.isArray(s)){let t=new Set(s.flat(1/0).reverse());for(let i of t)e.unshift(ne(i))}else s!==void 0&&e.push(ne(s));return e}static _$Eu(s,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(s.set(t,this[t]),delete this[t]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ye(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,e,t){this._$AK(s,t)}_$ET(s,e){let t=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,t);if(i!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:B).toAttribute(e,t.type);this._$Em=s,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(s,e){let t=this.constructor,i=t._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let r=t.getPropertyOptions(i),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:B;this._$Em=i;let o=a.fromAttribute(e,r.type);this[i]=o??this._$Ej?.get(i)??o,this._$Em=null}}requestUpdate(s,e,t,i=!1,r){if(s!==void 0){let a=this.constructor;if(i===!1&&(r=this[s]),t??=a.getPropertyOptions(s),!((t.hasChanged??ee)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(s)&&!this.hasAttribute(a._$Eu(s,t))))return;this.C(s,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,e,{useDefault:t,reflect:i,wrapped:r},a){t&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,a??e??this[s]),r!==!0||a!==void 0)||(this._$AL.has(s)||(this.hasUpdated||t||(e=void 0),this._$AL.set(s,e)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,r]of t){let{wrapped:a}=r,o=this[i];a!==!0||this._$AL.has(i)||o===void 0||this.C(i,void 0,r,o)}}let s=!1,e=this._$AL;try{s=this.shouldUpdate(e),s?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw s=!1,this._$EM(),t}s&&this._$AE(e)}willUpdate(s){}_$AE(s){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(s){}firstUpdated(s){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[z("elementProperties")]=new Map,C[z("finalized")]=new Map,nt?.({ReactiveElement:C}),(Y.reactiveElementVersions??=[]).push("2.1.2");var he=globalThis,Ae=n=>n,te=he.trustedTypes,Pe=te?te.createPolicy("lit-html",{createHTML:n=>n}):void 0,Ne="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,je="?"+j,at=`<${je}>`,O=document,F=()=>O.createComment(""),K=n=>n===null||typeof n!="object"&&typeof n!="function",ue=Array.isArray,ot=n=>ue(n)||typeof n?.[Symbol.iterator]=="function",ae=`[ 	
\f\r]`,W=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ee=/-->/g,Se=/>/g,H=RegExp(`>|${ae}(?:([^\\s"'>=/]+)(${ae}*=${ae}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ce=/'/g,ke=/"/g,Me=/^(?:script|style|textarea|title)$/i,ge=n=>(s,...e)=>({_$litType$:n,strings:s,values:e}),l=ge(1),me=ge(2),St=ge(3),L=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),Te=new WeakMap,R=O.createTreeWalker(O,129);function He(n,s){if(!ue(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Pe!==void 0?Pe.createHTML(s):s}var lt=(n,s)=>{let e=n.length-1,t=[],i,r=s===2?"<svg>":s===3?"<math>":"",a=W;for(let o=0;o<e;o++){let d=n[o],h,u,g=-1,S=0;for(;S<d.length&&(a.lastIndex=S,u=a.exec(d),u!==null);)S=a.lastIndex,a===W?u[1]==="!--"?a=Ee:u[1]!==void 0?a=Se:u[2]!==void 0?(Me.test(u[2])&&(i=RegExp("</"+u[2],"g")),a=H):u[3]!==void 0&&(a=H):a===H?u[0]===">"?(a=i??W,g=-1):u[1]===void 0?g=-2:(g=a.lastIndex-u[2].length,h=u[1],a=u[3]===void 0?H:u[3]==='"'?ke:Ce):a===ke||a===Ce?a=H:a===Ee||a===Se?a=W:(a=H,i=void 0);let N=a===H&&n[o+1].startsWith("/>")?" ":"";r+=a===W?d+at:g>=0?(t.push(h),d.slice(0,g)+Ne+d.slice(g)+j+N):d+j+(g===-2?o:N)}return[He(n,r+(n[e]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),t]},G=class n{constructor({strings:s,_$litType$:e},t){let i;this.parts=[];let r=0,a=0,o=s.length-1,d=this.parts,[h,u]=lt(s,e);if(this.el=n.createElement(h,t),R.currentNode=this.el.content,e===2||e===3){let g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(i=R.nextNode())!==null&&d.length<o;){if(i.nodeType===1){if(i.hasAttributes())for(let g of i.getAttributeNames())if(g.endsWith(Ne)){let S=u[a++],N=i.getAttribute(g).split(j),J=/([.?@])?(.*)/.exec(S);d.push({type:1,index:r,name:J[2],strings:N,ctor:J[1]==="."?le:J[1]==="?"?de:J[1]==="@"?ce:I}),i.removeAttribute(g)}else g.startsWith(j)&&(d.push({type:6,index:r}),i.removeAttribute(g));if(Me.test(i.tagName)){let g=i.textContent.split(j),S=g.length-1;if(S>0){i.textContent=te?te.emptyScript:"";for(let N=0;N<S;N++)i.append(g[N],F()),R.nextNode(),d.push({type:2,index:++r});i.append(g[S],F())}}}else if(i.nodeType===8)if(i.data===je)d.push({type:2,index:r});else{let g=-1;for(;(g=i.data.indexOf(j,g+1))!==-1;)d.push({type:7,index:r}),g+=j.length-1}r++}}static createElement(s,e){let t=O.createElement("template");return t.innerHTML=s,t}};function U(n,s,e=n,t){if(s===L)return s;let i=t!==void 0?e._$Co?.[t]:e._$Cl,r=K(s)?void 0:s._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(n),i._$AT(n,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(s=U(n,i._$AS(n,s.values),i,t)),s}var oe=class{constructor(s,e){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:e},parts:t}=this._$AD,i=(s?.creationScope??O).importNode(e,!0);R.currentNode=i;let r=R.nextNode(),a=0,o=0,d=t[0];for(;d!==void 0;){if(a===d.index){let h;d.type===2?h=new V(r,r.nextSibling,this,s):d.type===1?h=new d.ctor(r,d.name,d.strings,this,s):d.type===6&&(h=new pe(r,this,s)),this._$AV.push(h),d=t[++o]}a!==d?.index&&(r=R.nextNode(),a++)}return R.currentNode=O,i}p(s){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(s,t,e),e+=t.strings.length-2):t._$AI(s[e])),e++}},V=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,e,t,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=s,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,e=this._$AM;return e!==void 0&&s?.nodeType===11&&(s=e.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,e=this){s=U(this,s,e),K(s)?s===c||s==null||s===""?(this._$AH!==c&&this._$AR(),this._$AH=c):s!==this._$AH&&s!==L&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):ot(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==c&&K(this._$AH)?this._$AA.nextSibling.data=s:this.T(O.createTextNode(s)),this._$AH=s}$(s){let{values:e,_$litType$:t}=s,i=typeof t=="number"?this._$AC(s):(t.el===void 0&&(t.el=G.createElement(He(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let r=new oe(i,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(s){let e=Te.get(s.strings);return e===void 0&&Te.set(s.strings,e=new G(s)),e}k(s){ue(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let r of s)i===e.length?e.push(t=new n(this.O(F()),this.O(F()),this,this.options)):t=e[i],t._$AI(r),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(s=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);s!==this._$AB;){let t=Ae(s).nextSibling;Ae(s).remove(),s=t}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,e,t,i,r){this.type=1,this._$AH=c,this._$AN=void 0,this.element=s,this.name=e,this._$AM=i,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=c}_$AI(s,e=this,t,i){let r=this.strings,a=!1;if(r===void 0)s=U(this,s,e,0),a=!K(s)||s!==this._$AH&&s!==L,a&&(this._$AH=s);else{let o=s,d,h;for(s=r[0],d=0;d<r.length-1;d++)h=U(this,o[t+d],e,d),h===L&&(h=this._$AH[d]),a||=!K(h)||h!==this._$AH[d],h===c?s=c:s!==c&&(s+=(h??"")+r[d+1]),this._$AH[d]=h}a&&!i&&this.j(s)}j(s){s===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},le=class extends I{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===c?void 0:s}},de=class extends I{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==c)}},ce=class extends I{constructor(s,e,t,i,r){super(s,e,t,i,r),this.type=5}_$AI(s,e=this){if((s=U(this,s,e,0)??c)===L)return;let t=this._$AH,i=s===c&&t!==c||s.capture!==t.capture||s.once!==t.once||s.passive!==t.passive,r=s!==c&&(t===c||i);i&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},pe=class{constructor(s,e,t){this.element=s,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(s){U(this,s)}};var dt=he.litHtmlPolyfillSupport;dt?.(G,V),(he.litHtmlVersions??=[]).push("3.3.3");var Re=(n,s,e)=>{let t=e?.renderBefore??s,i=t._$litPart$;if(i===void 0){let r=e?.renderBefore??null;t._$litPart$=i=new V(s.insertBefore(F(),r),r,void 0,e??{})}return i._$AI(n),i};var _e=globalThis,v=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Re(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return L}};v._$litElement$=!0,v.finalized=!0,_e.litElementHydrateSupport?.({LitElement:v});var ct=_e.litElementPolyfillSupport;ct?.({LitElement:v});(_e.litElementVersions??=[]).push("4.2.2");var pt={attribute:!0,type:String,converter:B,reflect:!1,hasChanged:ee},ht=(n=pt,s,e)=>{let{kind:t,metadata:i}=e,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),t==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(e.name,n),t==="accessor"){let{name:a}=e;return{set(o){let d=s.get.call(this);s.set.call(this,o),this.requestUpdate(a,d,n,!0,o)},init(o){return o!==void 0&&this.C(a,void 0,n,o),o}}}if(t==="setter"){let{name:a}=e;return function(o){let d=this[a];s.call(this,o),this.requestUpdate(a,d,n,!0,o)}}throw Error("Unsupported decorator location: "+t)};function m(n){return(s,e)=>typeof e=="object"?ht(n,s,e):((t,i,r)=>{let a=i.hasOwnProperty(r);return i.constructor.createProperty(r,t),a?Object.getOwnPropertyDescriptor(i,r):void 0})(n,s,e)}function _(n){return m({...n,state:!0,attribute:!1})}var D=(n,s,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof s!="object"&&Object.defineProperty(n,s,e),e);function Oe(n,s){return(e,t,i)=>{let r=a=>a.renderRoot?.querySelector(n)??null;if(s){let{get:a,set:o}=typeof t=="object"?e:i??(()=>{let d=Symbol();return{get(){return this[d]},set(h){this[d]=h}}})();return D(e,t,{get(){let d=a.call(this);return d===void 0&&(d=r(this),(d!==null||this.hasUpdated)&&o.call(this,d)),d}})}return D(e,t,{get(){return r(this)}})}}var ut="ta_cmi_pages";function b(n,s,e={}){return n.callWS({type:`${ut}/${s}`,...e})}var Le=n=>b(n,"list_cmis"),De=(n,s)=>b(n,"get_nodes",{entry_id:s}),fe=(n,s,e,t)=>b(n,"get_groups",{entry_id:s,node:e,...t?{parent:t}:{}}),Ue=(n,s,e,t)=>b(n,"get_objects",{entry_id:s,node:e,group:t}),Ie=(n,s,e,t,i,r,a=!1)=>b(n,"get_details",{entry_id:s,node:e,group:t,instance:i,...r?{section:r}:{},refresh:a}),qe=(n,s,e,t)=>b(n,"get_function_type",{entry_id:s,node:e,instance:t}),ze=(n,s,e)=>b(n,"refresh",{entry_id:s,node:e}),Be=(n,s,e,t,i)=>b(n,"set_credentials",{entry_id:s,node:e,level:t,password:i}),We=(n,s)=>b(n,"list_pages",{entry_id:s}),ve=(n,s,e,t)=>b(n,"save_draft",{entry_id:s,page:e,...t}),Fe=(n,s,e)=>b(n,"discard_draft",{entry_id:s,page:e}),Ke=(n,s,e)=>b(n,"publish_page",{entry_id:s,page:e}),Ge=(n,s,e)=>b(n,"delete_page",{entry_id:s,page:e});function $(n){return n.draft??{title:n.title,scan_interval:n.scan_interval,objects:n.objects}}function M(n,s){return n.node===s.node&&n.object_class===s.object_class&&n.instance===s.instance&&n.point===s.point}var Ve={"tab.devices":"Devices","tab.pages":"API pages","common.loading":"Loading\u2026","common.refresh":"Read again","common.none":"None","common.cancel":"Cancel","cmi.not_loaded":"Not loaded","cmi.empty":"No C.M.I. is configured yet. Add one under Settings \u2192 Devices & services.","tree.can_id":"CAN {node}","tree.no_menu":"No x2 menu, not supported","tree.changed":"Configuration changed, read again","tree.later":"Later","tree.no_objects":"No used objects","tree.no_devices":"No devices found on the CAN bus","tree.select":"Select a device or an object in the tree.","tree.pair":"Output pair","details.summary":"Summary","details.settings":"All settings","details.values":"Values","details.no_value":"The current value is not available here","details.export":"Export","details.choose_page":"Choose a page\u2026","details.remove":"Remove from \u201C{page}\u201D","details.create_page":"Create page","details.new_page":"New page","details.new_page_name":"Name of the new page","details.writable":"Changeable","details.writable_hint":"Allows Home Assistant to change this value on the controller.","details.draft_hint":"Unpublished changes are waiting under API pages.","node.title":"Device","node.type":"Type","node.version":"Version","node.serial":"Serial number","node.credentials":"User level passwords","node.credentials_hint":"Optional. They give access to the settings pages of the controller. User level \u201CAnwender\u201D has no password. Stored unencrypted in Home Assistant.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Stored","node.save":"Check and save","node.remove":"Remove","node.refresh":"Read device again","pages.new":"New page","pages.designer":"TA-Designer page, read only","pages.generated":"Generated page","pages.draft":"Unpublished changes","pages.not_published":"Not published yet","pages.id":"Page ID {id}","pages.title":"Name","pages.interval":"Poll interval (seconds)","pages.objects":"Values","pages.no_objects":"No values yet. Add them from the Devices tab.","pages.description":"Name in Home Assistant","pages.publish":"Publish","pages.republish":"Upload again","pages.discard":"Discard changes","pages.delete":"Delete","pages.remove_object":"Remove","pages.confirm_delete":"Delete page \u201C{title}\u201D including its file on the C.M.I. and its entities?","pages.confirm_discard":"Discard the unpublished changes of \u201C{title}\u201D?","pages.published":"Published as page {id}.","pages.warnings":"The C.M.I. does not deliver these values: {keys}","pages.default_name":"New page","error.cannot_connect":"The C.M.I. cannot be reached.","error.auth_failed":"The C.M.I. rejected the login.","error.invalid_password":"The controller did not accept this password.","error.login_required":"This needs the Fachmann or Experte password, which you can store on the device in the tree.","error.not_found":"This item no longer exists. Read the device again.","error.foreign_page":"The file on the C.M.I. was not generated here, so it was not overwritten.","error.no_objects":"A page needs at least one value.","error.no_free_page_id":"There is no free page ID left.","error.page_unreadable":"The uploaded page delivers no values, the upload was undone.","error.invalid_object":"A value on this page is not valid.","error.invalid_title":"The page needs a name.","field.type":"Type","field.variable":"Measured variable","field.sensor":"Sensor","field.manual_by":"Manual mode changeable by","field.function_type":"Function","section.inputs":"Inputs","section.parameters":"Parameters","section.outputs":"Outputs","details.empty":"No values here.","point.function_input":"Input {number}","point.function_output":"Output {number}","point.function_parameter":"Parameter {number}","class.function":"Function","field.quantity":"Quantity","field.minimum":"Minimum","field.maximum":"Maximum","field.changeable_by":"Changeable by","field.source_node":"Node","field.source":"Source","field.source_object":"Object","point.measured_value":"Measured value","point.mode":"Mode","point.state":"Switching state","point.value":"Value","point.hours_total":"Operating hours","point.hours_today":"Operating hours today","class.input":"Input","class.output":"Output","class.fixed_value":"Fixed value","class.can_analog_input":"CAN analog input","class.can_digital_input":"CAN digital input","class.can_analog_output":"CAN analog output","class.can_digital_output":"CAN digital output","class.dl_input":"DL input","class.dl_output":"DL output","class.modbus_input":"Modbus input","class.modbus_output":"Modbus output"},gt={"tab.devices":"Ger\xE4te","tab.pages":"API-Pages","common.loading":"Wird geladen\u2026","common.refresh":"Neu einlesen","common.none":"Keine","common.cancel":"Abbrechen","cmi.not_loaded":"Nicht geladen","cmi.empty":"Es ist noch keine C.M.I. eingerichtet. F\xFCge sie unter Einstellungen \u2192 Ger\xE4te & Dienste hinzu.","tree.can_id":"CAN {node}","tree.no_menu":"Kein x2-Men\xFC, nicht unterst\xFCtzt","tree.changed":"Konfiguration ge\xE4ndert, neu einlesen","tree.later":"Sp\xE4ter","tree.no_objects":"Keine benutzten Objekte","tree.no_devices":"Keine Ger\xE4te am CAN-Bus gefunden","tree.select":"W\xE4hle im Baum ein Ger\xE4t oder ein Objekt aus.","tree.pair":"Ausgangspaar","details.summary":"Zusammenfassung","details.settings":"Alle Einstellungen","details.values":"Werte","details.no_value":"Der aktuelle Wert ist hier nicht verf\xFCgbar","details.export":"Exportieren","details.choose_page":"Page ausw\xE4hlen\u2026","details.remove":"Von \u201E{page}\u201C entfernen","details.create_page":"Page anlegen","details.new_page":"Neue Page","details.new_page_name":"Name der neuen Page","details.writable":"\xC4nderbar","details.writable_hint":"Erlaubt Home Assistant, diesen Wert am Regler zu \xE4ndern.","details.draft_hint":"Unver\xF6ffentlichte \xC4nderungen warten unter API-Pages.","node.title":"Ger\xE4t","node.type":"Typ","node.version":"Version","node.serial":"Seriennummer","node.credentials":"Passw\xF6rter der Benutzerebenen","node.credentials_hint":"Optional. Sie geben Zugriff auf die Einstellungsseiten des Reglers. Die Ebene \u201EAnwender\u201C hat kein Passwort. Die Speicherung in Home Assistant erfolgt unverschl\xFCsselt.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Hinterlegt","node.save":"Pr\xFCfen und speichern","node.remove":"Entfernen","node.refresh":"Ger\xE4t neu einlesen","pages.new":"Neue Page","pages.designer":"TA-Designer-Page, nur lesbar","pages.generated":"Erzeugte Page","pages.draft":"Unver\xF6ffentlichte \xC4nderungen","pages.not_published":"Noch nicht ver\xF6ffentlicht","pages.id":"Page-ID {id}","pages.title":"Name","pages.interval":"Abfrageintervall (Sekunden)","pages.objects":"Werte","pages.no_objects":"Noch keine Werte. F\xFCge sie im Tab Ger\xE4te hinzu.","pages.description":"Name in Home Assistant","pages.publish":"Ver\xF6ffentlichen","pages.republish":"Erneut hochladen","pages.discard":"\xC4nderungen verwerfen","pages.delete":"L\xF6schen","pages.remove_object":"Entfernen","pages.confirm_delete":"Page \u201E{title}\u201C samt Datei auf der C.M.I. und Entit\xE4ten l\xF6schen?","pages.confirm_discard":"Unver\xF6ffentlichte \xC4nderungen von \u201E{title}\u201C verwerfen?","pages.published":"Als Page {id} ver\xF6ffentlicht.","pages.warnings":"Diese Werte liefert die C.M.I. nicht: {keys}","pages.default_name":"Neue Page","error.cannot_connect":"Die C.M.I. ist nicht erreichbar.","error.auth_failed":"Die C.M.I. hat die Anmeldung abgelehnt.","error.invalid_password":"Der Regler hat dieses Passwort nicht akzeptiert.","error.login_required":"Daf\xFCr wird das Fachmann- oder Experte-Passwort gebraucht. Du kannst es beim Ger\xE4t im Baum hinterlegen.","error.not_found":"Dieser Eintrag existiert nicht mehr. Lies das Ger\xE4t neu ein.","error.foreign_page":"Die Datei auf der C.M.I. wurde nicht hier erzeugt und deshalb nicht \xFCberschrieben.","error.no_objects":"Eine Page braucht mindestens einen Wert.","error.no_free_page_id":"Es ist keine Page-ID mehr frei.","error.page_unreadable":"Die hochgeladene Page liefert keine Werte, der Upload wurde r\xFCckg\xE4ngig gemacht.","error.invalid_object":"Ein Wert auf dieser Page ist ung\xFCltig.","error.invalid_title":"Die Page braucht einen Namen.","field.type":"Typ","field.variable":"Messgr\xF6\xDFe","field.sensor":"Sensor","field.manual_by":"Handbetrieb \xE4nderbar durch","field.function_type":"Funktion","section.inputs":"Eing\xE4nge","section.parameters":"Parameter","section.outputs":"Ausg\xE4nge","details.empty":"Hier gibt es keine Werte.","point.function_input":"Eingang {number}","point.function_output":"Ausgang {number}","point.function_parameter":"Parameter {number}","class.function":"Funktion","field.quantity":"Gr\xF6\xDFe","field.minimum":"Minimum","field.maximum":"Maximum","field.changeable_by":"\xC4nderbar durch","field.source_node":"Knoten","field.source":"Quelle","field.source_object":"Objekt","point.measured_value":"Messwert","point.mode":"Modus","point.state":"Schaltzustand","point.value":"Wert","point.hours_total":"Betriebsstunden","point.hours_today":"Betriebsstunden heute","class.input":"Eingang","class.output":"Ausgang","class.fixed_value":"Fixwert","class.can_analog_input":"CAN-Analogeingang","class.can_digital_input":"CAN-Digitaleingang","class.can_analog_output":"CAN-Analogausgang","class.can_digital_output":"CAN-Digitalausgang","class.dl_input":"DL-Eingang","class.dl_output":"DL-Ausgang","class.modbus_input":"Modbus-Eingang","class.modbus_output":"Modbus-Ausgang"};function k(n){let s=n.toLowerCase().startsWith("de")?gt:Ve;return(e,t={})=>Object.entries(t).reduce((i,[r,a])=>i.replaceAll(`{${r}}`,String(a)),s[e])}function w(n,s){let{code:e,message:t}=s,i=`error.${e}`;return i in Ve?n(i):t??String(s)}function se(n,s,e){let t=/^([iop])(.+)$/.exec(e);return s==="function"&&t?n({i:"point.function_input",o:"point.function_output",p:"point.function_parameter"}[t[1]],{number:t[2]}):s.endsWith("input")&&e==="value"?n("point.measured_value"):n(`point.${e}`)}var T=y`
  :host {
    display: block;
    color: var(--primary-text-color);
    font-family: var(--paper-font-body1_-_font-family, inherit);
  }
  button {
    font: inherit;
    color: var(--primary-color);
    background: transparent;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    padding: 6px 12px;
    cursor: pointer;
    min-height: 36px;
  }
  button:hover:not(:disabled) {
    background: var(--secondary-background-color);
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  button.primary {
    color: var(--text-primary-color, #fff);
    background: var(--primary-color);
    border-color: var(--primary-color);
  }
  button.primary:hover:not(:disabled) {
    background: var(--primary-color);
    filter: brightness(1.1);
  }
  button.danger {
    color: var(--error-color);
  }
  select,
  input[type="text"],
  input[type="password"],
  input[type="number"] {
    font: inherit;
    color: var(--primary-text-color);
    background: var(--card-background-color, var(--primary-background-color));
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    padding: 6px 10px;
    min-height: 24px;
    box-sizing: content-box;
    max-width: 100%;
  }
  .card {
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    padding: 16px;
  }
  h2,
  h3 {
    font-weight: 500;
    margin: 0;
  }
  h2 {
    font-size: 1.15rem;
  }
  h3 {
    font-size: 1rem;
    margin-top: 20px;
    margin-bottom: 8px;
  }
  .muted {
    color: var(--secondary-text-color);
  }
  .small {
    font-size: 0.875rem;
  }
  .chip {
    display: inline-block;
    font-size: 0.75rem;
    padding: 1px 8px;
    border-radius: 10px;
    background: var(--secondary-background-color);
    color: var(--secondary-text-color);
    white-space: nowrap;
  }
  .chip.warning {
    background: transparent;
    border: 1px solid var(--warning-color);
    color: var(--warning-color);
  }
  .error {
    color: var(--error-color);
    margin: 8px 0;
  }
  .notice {
    color: var(--success-color);
    margin: 8px 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .spacer {
    flex: 1;
  }
  label.check {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    cursor: pointer;
  }
  dl {
    display: grid;
    grid-template-columns: minmax(100px, max-content) 1fr;
    gap: 4px 16px;
    margin: 0;
  }
  dt {
    color: var(--secondary-text-color);
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
`;var mt=30,Ze="__new_page__",_t=me`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23,12L19,8V11H10V13H19V16M1,18V6C1,4.89 1.9,4 3,4H15A2,2 0 0,1 17,6V9H15V6H3V18H15V15H17V18A2,2 0 0,1 15,20H3A2,2 0 0,1 1,18Z"/></svg>`,ft=me`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7,13V11H17V13H7M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"/></svg>`,vt="value",f=class extends v{constructor(){super(...arguments);this.entryId="";this.node=0;this.group="";this.instance=0;this.section=null;this.pages=[];this._details=null;this._error="";this._loading=!1;this._exporting=null;this._creatingPage=!1;this._newPageName=""}get _t(){return k(this.hass.language)}get _managedPages(){return this.pages.filter(e=>e.managed).sort((e,t)=>$(e).title.localeCompare($(t).title))}willUpdate(e){["entryId","node","group","instance","section"].some(t=>e.has(t))&&this._load(!1)}get _requestKey(){return[this.entryId,this.node,this.group,this.instance,this.section].join("/")}async _load(e){let t=this._requestKey;this._loading=!0,this._error="",e||(this._details=null,this._closeExport());try{let i=await Ie(this.hass,this.entryId,this.node,this.group,this.instance,this.section,e);t===this._requestKey&&(this._details=i)}catch(i){t===this._requestKey&&(this._error=w(this._t,i))}finally{this._loading=!1}}_pointLabel(e){return e.label??se(this._t,this.group,e.point??"")}_description(e){let t=this._details?.name??"";return e.point===vt?t:`${t} ${this._pointLabel(e)}`.trim()}_object(e){return{node:this.node,object_class:this.group,instance:this.instance,point:e.point??"",description:this._description(e),writable:!1}}async _edit(e,t){this._error="";try{await this.store.edit(this.entryId,e.id,i=>({objects:t(i.objects)}))}catch(i){this._error=w(this._t,i)}}_addToPage(e,t){let i=this._object(t);this._closeExport(),this._edit(e,r=>[...r.filter(a=>!M(a,i)),i])}_removeFromPage(e,t){let i=this._object(t);this._edit(e,r=>r.filter(a=>!M(a,i)))}_toggleWritable(e,t,i){let r=this._object(t);this._edit(e,a=>a.map(o=>M(o,r)?{...o,writable:i}:o))}async _createPage(e){this._error="";try{await this.store.create(this.entryId,{title:this._newPageName,scan_interval:mt,objects:[this._object(e)]}),this._closeExport()}catch(t){this._error=w(this._t,t)}}_closeExport(){this._exporting=null,this._creatingPage=!1,this._newPageName=""}_renderLink(e,t,i){let r=this._t,a=$(e).title;return l`<li class="link">
      <span class="page-title">${a}</span>
      ${t.changeable?l`<label class="check small" title=${r("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${i.writable}
              @change=${o=>this._toggleWritable(e,t,o.target.checked)}
            />
            ${r("details.writable")}
          </label>`:c}
      <button
        class="icon danger"
        title=${r("details.remove",{page:a})}
        aria-label=${r("details.remove",{page:a})}
        @click=${()=>this._removeFromPage(e,t)}
      >
        ${ft}
      </button>
    </li>`}_renderExportButton(e,t){let i=this._t,r=this._exporting===e.point;return l`<button
      class="icon"
      title=${i("details.export")}
      aria-label=${i("details.export")}
      aria-expanded=${r?"true":"false"}
      @click=${()=>{this._closeExport(),r||(this._exporting=e.point,this._creatingPage=!t.length)}}
    >
      ${_t}
    </button>`}_renderExportForm(e,t){let i=this._t,r=l`<button type="button" @click=${this._closeExport}>
      ${i("common.cancel")}
    </button>`;return this._creatingPage?l`<form
        class="row export-form"
        @submit=${a=>{a.preventDefault(),this._createPage(e)}}
      >
        <input
          class="grow"
          type="text"
          aria-label=${i("details.new_page_name")}
          placeholder=${i("details.new_page_name")}
          .value=${this._newPageName}
          @input=${a=>{this._newPageName=a.target.value}}
        />
        <button class="primary" ?disabled=${!this._newPageName.trim()}>
          ${i("details.create_page")}
        </button>
        ${r}
      </form>`:l`<div class="row export-form">
      <select
        class="grow"
        aria-label=${i("details.choose_page")}
        @change=${a=>{let o=a.target.value,d=t.find(h=>h.id===o);d?this._addToPage(d,e):o===Ze&&(this._creatingPage=!0)}}
      >
        <option value="" selected disabled>${i("details.choose_page")}</option>
        ${t.map(a=>l`<option value=${a.id}>${$(a).title}</option>`)}
        <option value=${Ze}>+ ${i("details.new_page")}</option>
      </select>
      ${r}
    </div>`}_renderPoint(e){let t=this._t,i=this._pointLabel(e);if(e.point===null)return l`<div class="point-head">
        <span class="point-label">${i}</span>
        <span class="point-value">${e.value??"\u2013"}</span>
        <span class="icon-gap"></span>
      </div>`;let r=this._object(e),a=this._managedPages.flatMap(d=>{let h=$(d).objects.find(u=>M(u,r));return h?[{page:d,linked:h}]:[]}),o=this._managedPages.filter(d=>!a.some(h=>h.page.id===d.id));return l`<div class="point">
      <div class="point-head">
        <span class="point-label">${i}</span>
        ${e.value!==null?l`<span class="point-value">${e.value}</span>`:l`<span class="point-value muted" title=${t("details.no_value")}>–</span>`}
        ${this._renderExportButton(e,o)}
      </div>
      ${a.length?l`<ul>
            ${a.map(({page:d,linked:h})=>this._renderLink(d,e,h))}
          </ul>`:c}
      ${this._exporting===e.point?this._renderExportForm(e,o):c}
    </div>`}render(){let e=this._t,t=this._details;return this._error&&!t?l`<div class="error">${this._error}</div>`:t?l`
      <div class="row">
        <h2>${t.instance}: ${t.name}</h2>
        ${t.pair?l`<span class="chip">${e("tree.pair")}</span>`:c}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${()=>this._load(!0)}>
          ${e("common.refresh")}
        </button>
      </div>
      ${this._error?l`<div class="error">${this._error}</div>`:c}
      <h3>${e("details.summary")}</h3>
      <dl>
        ${Object.entries(t.fields).map(([i,r])=>l`<dt>${e(`field.${i}`)}</dt>
              <dd>${r??"\u2013"}</dd>`)}
      </dl>
      ${t.settings.length?l`<details>
            <summary>${e("details.settings")}</summary>
            <dl>
              ${t.settings.map(i=>l`<dt>${i.label??i.section??""}</dt>
                    <dd>${i.value}</dd>`)}
            </dl>
          </details>`:c}
      <h3>
        ${this.section?e(`section.${this.section}`):e("details.values")}
      </h3>
      ${t.points.length?c:l`<p class="muted small">${e("details.empty")}</p>`}
      ${t.points.map((i,r)=>{let a=i.section??null,o=t.points[r-1]?.section??null;return l`${a&&a!==o?l`<div class="point-section muted small">${a}</div>`:c}
        ${this._renderPoint(i)}`})}
      ${this.pages.some(i=>i.managed&&i.draft)?l`<p class="muted small">${e("details.draft_hint")}</p>`:c}
    `:l`<div class="muted">${e("common.loading")}</div>`}};f.styles=[T,y`
      .point-section {
        margin-top: 8px;
      }
      .icon-gap {
        flex: none;
        width: 32px;
      }
      .point-head,
      .link {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 32px;
      }
      .point-label {
        flex: 1 1 auto;
        min-width: 0;
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .point-value {
        text-align: right;
        overflow-wrap: anywhere;
      }
      button.icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 32px;
        height: 32px;
        min-height: 0;
        padding: 0;
        border: 0;
      }
      button.icon[aria-expanded="true"] {
        background: var(--secondary-background-color);
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .link {
        padding-left: 16px;
        font-size: 0.875rem;
      }
      .page-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .link label.check {
        min-height: 0;
        white-space: nowrap;
      }
      .export-form {
        padding-left: 16px;
        margin: 4px 0 8px;
      }
      .grow {
        flex: 1 1 160px;
        min-width: 0;
      }
      details {
        margin-top: 12px;
      }
      summary {
        cursor: pointer;
        color: var(--primary-color);
        margin-bottom: 8px;
      }
    `],p([m({attribute:!1})],f.prototype,"hass",2),p([m()],f.prototype,"entryId",2),p([m({type:Number})],f.prototype,"node",2),p([m()],f.prototype,"group",2),p([m({type:Number})],f.prototype,"instance",2),p([m()],f.prototype,"section",2),p([m({attribute:!1})],f.prototype,"pages",2),p([m({attribute:!1})],f.prototype,"store",2),p([_()],f.prototype,"_details",2),p([_()],f.prototype,"_error",2),p([_()],f.prototype,"_loading",2),p([_()],f.prototype,"_exporting",2),p([_()],f.prototype,"_creatingPage",2),p([_()],f.prototype,"_newPageName",2);var bt=["fachmann","experte"],A=class extends v{constructor(){super(...arguments);this.entryId="";this._passwords={};this._stored={fachmann:!1,experte:!1};this._errors={};this._busy=!1}get _t(){return k(this.hass.language)}willUpdate(e){e.has("node")&&(this._stored={...this.node.credentials},this._passwords={},this._errors={})}async _save(e,t){this._busy=!0,this._errors={...this._errors,[e]:void 0};try{await Be(this.hass,this.entryId,this.node.node,e,t),this._stored={...this._stored,[e]:t!==null},this._passwords={...this._passwords,[e]:""}}catch(i){this._errors={...this._errors,[e]:w(this._t,i)}}finally{this._busy=!1}}async _refresh(){this._busy=!0;try{await ze(this.hass,this.entryId,this.node.node),this.dispatchEvent(new CustomEvent("node-refreshed",{detail:{entryId:this.entryId,node:this.node.node},composed:!0}))}finally{this._busy=!1}}_renderLevel(e){let t=this._t,i=this._passwords[e]??"";return l`<form
      class="level"
      @submit=${r=>{r.preventDefault(),this._save(e,i)}}
    >
      <div class="row">
        <label for=${e}>${t(`node.level.${e}`)}</label>
        ${this._stored[e]?l`<span class="chip">${t("node.stored")}</span>`:c}
      </div>
      <div class="row">
        <input
          id=${e}
          type="password"
          autocomplete="off"
          .value=${i}
          @input=${r=>{this._passwords={...this._passwords,[e]:r.target.value}}}
        />
        <button ?disabled=${this._busy||!i}>${t("node.save")}</button>
        ${this._stored[e]?l`<button
              type="button"
              class="danger"
              ?disabled=${this._busy}
              @click=${()=>this._save(e,null)}
            >
              ${t("node.remove")}
            </button>`:c}
      </div>
      ${this._errors[e]?l`<div class="error small">${this._errors[e]}</div>`:c}
    </form>`}render(){let e=this._t,t=this.node;return l`
      <div class="row">
        <h2>${e("tree.can_id",{node:t.node})} · ${t.type}</h2>
        <span class="spacer"></span>
        ${t.supported?l`<button ?disabled=${this._busy} @click=${this._refresh}>
              ${e("node.refresh")}
            </button>`:c}
      </div>
      <h3>${e("node.title")}</h3>
      <dl>
        <dt>${e("node.type")}</dt>
        <dd>${t.type}</dd>
        <dt>${e("node.version")}</dt>
        <dd>${t.version??"\u2013"}</dd>
        <dt>${e("node.serial")}</dt>
        <dd>${t.serial??"\u2013"}</dd>
      </dl>
      ${t.supported?l`<h3>${e("node.credentials")}</h3>
            <p class="muted small">${e("node.credentials_hint")}</p>
            ${bt.map(i=>this._renderLevel(i))}`:l`<p class="muted">${e("tree.no_menu")}</p>`}
    `}};A.styles=[T,y`
      .level {
        margin-top: 12px;
      }
      .level label {
        font-weight: 500;
      }
      .level .row + .row {
        margin-top: 4px;
      }
    `],p([m({attribute:!1})],A.prototype,"hass",2),p([m()],A.prototype,"entryId",2),p([m({attribute:!1})],A.prototype,"node",2),p([_()],A.prototype,"_passwords",2),p([_()],A.prototype,"_stored",2),p([_()],A.prototype,"_errors",2),p([_()],A.prototype,"_busy",2);customElements.get("ta-cmi-object-details")||customElements.define("ta-cmi-object-details",f);customElements.get("ta-cmi-node-details")||customElements.define("ta-cmi-node-details",A);var ie=class{constructor(s,e){this._hass=s;this._changed=e;this.pages={};this._queue=Promise.resolve()}async _reload(s){this.pages={...this.pages,[s]:await We(this._hass(),s)},this._changed()}_enqueue(s,e){let t=this._queue.then(async()=>{try{return await e()}finally{await this._reload(s).catch(()=>{})}});return this._queue=t.catch(()=>{}),t}load(s){return this._enqueue(s,async()=>{})}edit(s,e,t){return this._enqueue(s,async()=>{let i=this.pages[s]?.find(r=>r.id===e);if(i){let r=$(i);await ve(this._hass(),s,e,{...r,...t(r)})}})}create(s,e){return this._enqueue(s,async()=>{await ve(this._hass(),s,null,e)})}publish(s,e){return this._enqueue(s,()=>Ke(this._hass(),s,e))}discard(s,e){return this._enqueue(s,async()=>{await Fe(this._hass(),s,e)})}remove(s,e){return this._enqueue(s,async()=>{await Ge(this._hass(),s,e)})}};var $t=30,E=class extends v{constructor(){super(...arguments);this.cmis=[];this.pages={};this._busy=new Set;this._messages={}}get _t(){return k(this.hass.language)}async _run(e,t,{blocking:i=!0}={}){i&&(this._busy=new Set(this._busy).add(e));let{[e]:r,...a}=this._messages;this._messages=a;try{let o=await t();o&&(this._messages={...this._messages,[e]:{text:o,error:!1}})}catch(o){this._messages={...this._messages,[e]:{text:w(this._t,o),error:!0}}}finally{if(i){let o=new Set(this._busy);o.delete(e),this._busy=o}}}_save(e,t,i){this._run(t.id,async()=>{await this.store.edit(e,t.id,i)},{blocking:!1})}_new(e){this._run(e,async()=>{await this.store.create(e,{title:this._t("pages.default_name"),scan_interval:$t,objects:[]})})}_publish(e,t){this._run(t.id,async()=>{let i=await this.store.publish(e,t.id),r=this._t("pages.published",{id:i.page_id});return i.warnings.length?`${r} ${this._t("pages.warnings",{keys:i.warnings.join(", ")})}`:r})}_discard(e,t){let i=$(t).title;confirm(this._t("pages.confirm_discard",{title:i}))&&this._run(t.id,()=>this.store.discard(e,t.id))}_delete(e,t){let i=$(t).title;confirm(this._t("pages.confirm_delete",{title:i}))&&this._run(t.id,()=>this.store.remove(e,t.id))}_objectLabel(e){let t=this._t,i=t(`class.${e.object_class}`),r=se(t,e.object_class,e.point);return`${t("tree.can_id",{node:e.node})} \xB7 ${i} ${e.instance} \xB7 ${r}`}_renderObject(e,t,i){let r=this._t,a=o=>this._save(e,t,d=>({objects:d.objects.map(h=>M(h,i)?{...h,...o}:h)}));return l`<li class="object">
      <div class="muted small">
        ${this._objectLabel(i)}
        ${i.writable?l` · <span class="chip">${r("details.writable")}</span>`:c}
      </div>
      <div class="row">
        <input
          class="grow"
          type="text"
          aria-label=${r("pages.description")}
          .value=${i.description}
          @change=${o=>a({description:o.target.value})}
        />
        <button
          class="danger"
          @click=${()=>this._save(e,t,o=>({objects:o.objects.filter(d=>!M(d,i))}))}
        >
          ${r("pages.remove_object")}
        </button>
      </div>
    </li>`}_renderManaged(e,t){let i=this._t,r=$(t),a=this._busy.has(t.id);return l`
      <div class="fields">
        <label>
          <span class="muted small">${i("pages.title")}</span>
          <input
            type="text"
            .value=${r.title}
            @change=${o=>this._save(e,t,()=>({title:o.target.value}))}
          />
        </label>
        <label>
          <span class="muted small">${i("pages.interval")}</span>
          <input
            type="number"
            min="1"
            max="300"
            .value=${String(r.scan_interval)}
            @change=${o=>this._save(e,t,()=>({scan_interval:Number(o.target.value)}))}
          />
        </label>
      </div>
      <h3>${i("pages.objects")} (${r.objects.length})</h3>
      ${r.objects.length?l`<ul>
            ${r.objects.map(o=>this._renderObject(e,t,o))}
          </ul>`:l`<p class="muted small">${i("pages.no_objects")}</p>`}
      <div class="row actions">
        <button
          class="primary"
          ?disabled=${a||!r.objects.length}
          @click=${()=>this._publish(e,t)}
        >
          ${t.draft||t.page_id===null?i("pages.publish"):i("pages.republish")}
        </button>
        ${t.draft&&t.page_id!==null?l`<button
              ?disabled=${a}
              @click=${()=>this._discard(e,t)}
            >
              ${i("pages.discard")}
            </button>`:c}
        <span class="spacer"></span>
        <button
          class="danger"
          ?disabled=${a}
          @click=${()=>this._delete(e,t)}
        >
          ${i("pages.delete")}
        </button>
      </div>
    `}_renderPage(e,t){let i=this._t,r=this._messages[t.id];return l`<section class="card page">
      <div class="row">
        <h2>${$(t).title}</h2>
        ${t.page_id!==null?l`<span class="chip">${i("pages.id",{id:t.page_id})}</span>`:l`<span class="chip warning">${i("pages.not_published")}</span>`}
        ${t.draft&&t.page_id!==null?l`<span class="chip warning">${i("pages.draft")}</span>`:c}
      </div>
      ${t.managed?this._renderManaged(e,t):l`<p class="muted small">${i("pages.designer")}</p>`}
      ${r?l`<div class=${r.error?"error":"notice"} role="status">
            ${r.text}
          </div>`:c}
    </section>`}render(){let e=this._t;return this.cmis.map(t=>{let i=this._messages[t.entry_id];return l`<div class="cmi">
        <div class="row">
          <h2 class="cmi-title">${t.title}</h2>
          <span class="spacer"></span>
          <button
            ?disabled=${this._busy.has(t.entry_id)}
            @click=${()=>this._new(t.entry_id)}
          >
            + ${e("pages.new")}
          </button>
        </div>
        ${i?.error?l`<div class="error">${i.text}</div>`:c}
        ${(this.pages[t.entry_id]??[]).map(r=>this._renderPage(t.entry_id,r))}
      </div>`})}};E.styles=[T,y`
      .cmi + .cmi {
        margin-top: 32px;
      }
      .cmi-title {
        font-size: 1.25rem;
      }
      .page {
        margin-top: 12px;
      }
      .fields {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 12px;
      }
      .fields label {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .object {
        padding: 8px 0;
        border-top: 1px solid var(--divider-color);
      }
      .grow {
        flex: 1 1 200px;
        min-width: 0;
      }
      .actions {
        margin-top: 16px;
      }
    `],p([m({attribute:!1})],E.prototype,"hass",2),p([m({attribute:!1})],E.prototype,"cmis",2),p([m({attribute:!1})],E.prototype,"pages",2),p([m({attribute:!1})],E.prototype,"store",2),p([_()],E.prototype,"_busy",2),p([_()],E.prototype,"_messages",2);customElements.get("ta-cmi-pages-view")||customElements.define("ta-cmi-pages-view",E);var Z="function",yt=["inputs","parameters","outputs"],P=class extends v{constructor(){super(...arguments);this.cmis=[];this.selection=null;this._open=new Set;this._nodes={};this._groups={};this._objects={}}get _t(){return k(this.hass.language)}willUpdate(e){if(e.has("cmis"))for(let t of this.cmis)this._nodes[t.entry_id]||(this._open=new Set(this._open).add(t.entry_id),this._loadNodes(t.entry_id))}async _load(e,t){t({loading:!0});try{t({loading:!1,items:await e()})}catch(i){t({loading:!1,error:w(this._t,i)})}}_loadNodes(e){return this._load(()=>De(this.hass,e),t=>{this._nodes={...this._nodes,[e]:t}})}_toggle(e){let t=new Set(this._open),i=!t.delete(e);return i&&t.add(e),this._open=t,i}_select(e){this.dispatchEvent(new CustomEvent("select-item",{detail:e,composed:!0}))}_nodeClicked(e,t){this._select({kind:"node",entryId:e,node:t});let i=`${e}/${t.node}`;t.supported&&this._toggle(i)&&!this._groups[i]&&this._load(()=>fe(this.hass,e,t.node),r=>{this._groups={...this._groups,[i]:r}})}_groupClicked(e,t,i){let r=`${e}/${t}/${i.key}`;if(!(!i.implemented||!this._toggle(r))){if(i.folder){this._groups[r]||this._load(()=>fe(this.hass,e,t,i.key),a=>{this._groups={...this._groups,[r]:a}});return}this._load(()=>Ue(this.hass,e,t,i.key),a=>{this._objects={...this._objects,[r]:a}}).then(()=>{i.key===Z&&this._loadFunctionTypes(e,t,r)})}}async _loadFunctionTypes(e,t,i){let r=(this._objects[i]?.items??[]).filter(a=>a.unnamed&&!a.function_type);for(let a of r){if(!this._open.has(i))return;try{let o=await qe(this.hass,e,t,a.instance),d=this._objects[i];this._objects={...this._objects,[i]:{...d,items:d?.items?.map(h=>h.instance===a.instance?{...h,function_type:o}:h)}}}catch{return}}}reloadNode(e,t){let i=`${e}/${t}`,r=a=>Object.fromEntries(Object.entries(a).filter(([o])=>o!==i&&!o.startsWith(`${i}/`)));this._groups=r(this._groups),this._objects=r(this._objects),this._open=new Set([...this._open].filter(a=>a!==i&&!a.startsWith(`${i}/`))),this._loadNodes(e)}_status(e,t){return!e||e.loading?l`<div class="status muted small">
        ${this._t("common.loading")}
      </div>`:e.error?l`<div class="status error small">${e.error}</div>`:e.items?.length?c:l`<div class="status muted small">${t}</div>`}_caret(e,t=!0){return l`<span class="caret" aria-hidden="true"
      >${t?e?"\u25BE":"\u25B8":""}</span
    >`}_renderObject(e,t,i,r,a){let o=this.selection;if(i===Z)return this._renderFunction(e,t,r,a);let d=o?.kind==="object"&&o.entryId===e&&o.node===t&&o.group===i&&o.instance===r.instance;return l`<li>
      <button
        class="item depth${a} ${d?"selected":""}"
        aria-current=${d?"true":"false"}
        @click=${()=>this._select({kind:"object",entryId:e,node:t,group:i,instance:r.instance,section:null})}
      >
        ${this._caret(!1,!1)}
        <span class="name">${r.instance}: ${r.name}</span>
        <span class="value muted small">${r.values.join(" \xB7 ")}</span>
      </button>
    </li>`}_renderFunction(e,t,i,r){let a=`${e}/${t}/${Z}/${i.instance}`,o=this._open.has(a),d=i.unnamed?i.function_type??i.name:i.name;return l`<li>
      <button
        class="item depth${r}"
        aria-expanded=${o?"true":"false"}
        @click=${()=>this._toggle(a)}
      >
        ${this._caret(o)}
        <span class="name">${i.instance}: ${d}</span>
        ${!i.unnamed&&i.function_type?l`<span class="value muted small">${i.function_type}</span>`:c}
      </button>
      ${o?l`<ul>
            ${yt.map(h=>{let u=this.selection,g=u?.kind==="object"&&u.entryId===e&&u.node===t&&u.group===Z&&u.instance===i.instance&&u.section===h;return l`<li>
                <button
                  class="item depth${r+1} ${g?"selected":""}"
                  aria-current=${g?"true":"false"}
                  @click=${()=>this._select({kind:"object",entryId:e,node:t,group:Z,instance:i.instance,section:h})}
                >
                  ${this._caret(!1,!1)}
                  <span class="name">
                    ${this._t(`section.${h}`)}
                  </span>
                </button>
              </li>`})}
          </ul>`:c}
    </li>`}_renderGroup(e,t,i,r=2){let a=this._t,o=`${e}/${t}/${i.key}`,d=this._open.has(o),h=i.folder?this._groups[o]:this._objects[o];return l`<li>
      <button
        class="item depth${r}"
        ?disabled=${!i.implemented}
        aria-expanded=${d?"true":"false"}
        @click=${()=>this._groupClicked(e,t,i)}
      >
        ${this._caret(d,i.implemented)}
        <span class="name">${i.label}</span>
        ${i.implemented?c:l`<span class="chip">${a("tree.later")}</span>`}
      </button>
      ${d?l`${this._status(h,a("tree.no_objects"))}
            <ul>
              ${i.folder?this._groups[o]?.items?.map(u=>this._renderGroup(e,t,u,r+1)):this._objects[o]?.items?.map(u=>this._renderObject(e,t,i.key,u,r+1))}
            </ul>`:c}
    </li>`}_renderNode(e,t){let i=this._t,r=`${e}/${t.node}`,a=this._open.has(r),o=this._groups[r],d=this.selection?.kind==="node"&&this.selection.entryId===e&&this.selection.node.node===t.node;return l`<li>
      <button
        class="item depth1 ${d?"selected":""}"
        aria-expanded=${a?"true":"false"}
        @click=${()=>this._nodeClicked(e,t)}
      >
        ${this._caret(a,t.supported)}
        <span class="name">${i("tree.can_id",{node:t.node})} · ${t.type}</span>
        <span class="value muted small">
          ${t.version?`v${t.version}`:""}
          ${t.serial?` \xB7 ${t.serial}`:""}
          ${t.supported?"":i("tree.no_menu")}
        </span>
        ${t.changed?l`<span class="chip warning">${i("tree.changed")}</span>`:c}
      </button>
      ${a?l`${this._status(o,i("common.none"))}
            <ul>
              ${o?.items?.map(h=>this._renderGroup(e,t.node,h))}
            </ul>`:c}
    </li>`}_renderCmi(e){let t=this._t,i=this._open.has(e.entry_id),r=this._nodes[e.entry_id];return l`<li>
      <button
        class="item depth0"
        aria-expanded=${i?"true":"false"}
        @click=${()=>this._toggle(e.entry_id)}
      >
        ${this._caret(i)}
        <span class="name cmi">${e.title}</span>
        ${e.state==="loaded"?c:l`<span class="chip warning">${t("cmi.not_loaded")}</span>`}
      </button>
      ${i?l`${this._status(r,t("tree.no_devices"))}
            <ul>
              ${r?.items?.map(a=>this._renderNode(e.entry_id,a))}
            </ul>`:c}
    </li>`}render(){return l`<ul class="root">
      ${this.cmis.map(e=>this._renderCmi(e))}
    </ul>`}};P.styles=[T,y`
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .item {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 8px;
        width: 100%;
        text-align: left;
        color: var(--primary-text-color);
        border: 0;
        border-radius: 8px;
        padding: 8px;
      }
      .item:disabled {
        color: var(--secondary-text-color);
        opacity: 1;
      }
      .item.selected {
        background: var(--secondary-background-color);
        box-shadow: inset 3px 0 0 var(--primary-color);
      }
      .depth1 {
        padding-left: 24px;
      }
      .depth2 {
        padding-left: 40px;
      }
      .depth3 {
        padding-left: 56px;
      }
      .depth4 {
        padding-left: 72px;
      }
      .caret {
        display: inline-block;
        width: 1em;
        color: var(--secondary-text-color);
      }
      .name {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .name.cmi {
        font-weight: 500;
      }
      .value {
        margin-left: auto;
        overflow-wrap: anywhere;
      }
      .status {
        padding: 6px 8px 6px 64px;
      }
      @media (max-width: 500px) {
        .depth1 {
          padding-left: 16px;
        }
        .depth2 {
          padding-left: 24px;
        }
        .depth3 {
          padding-left: 32px;
        }
        .depth4 {
          padding-left: 40px;
        }
        .status {
          padding-left: 32px;
        }
      }
    `],p([m({attribute:!1})],P.prototype,"hass",2),p([m({attribute:!1})],P.prototype,"cmis",2),p([m({attribute:!1})],P.prototype,"selection",2),p([_()],P.prototype,"_open",2),p([_()],P.prototype,"_nodes",2),p([_()],P.prototype,"_groups",2),p([_()],P.prototype,"_objects",2);customElements.get("ta-cmi-tree-view")||customElements.define("ta-cmi-tree-view",P);var x=class extends v{constructor(){super(...arguments);this.narrow=!1;this._tab="devices";this._cmis=null;this._pages={};this._selection=null;this._error="";this._store=new ie(()=>this.hass,()=>{this._pages=this._store.pages})}get _t(){return k(this.hass.language)}firstUpdated(){this._load()}async _load(){try{this._cmis=await Le(this.hass),await Promise.all(this._cmis.map(e=>this._store.load(e.entry_id)))}catch(e){this._error=w(this._t,e)}}_nodeRefreshed(e){this._tree?.reloadNode(e.detail.entryId,e.detail.node)}_renderDetails(){let e=this._selection;return e?e.kind==="node"?l`<ta-cmi-node-details
        .hass=${this.hass}
        .entryId=${e.entryId}
        .node=${e.node}
        @node-refreshed=${this._nodeRefreshed}
      ></ta-cmi-node-details>`:l`<ta-cmi-object-details
      .hass=${this.hass}
      .entryId=${e.entryId}
      .node=${e.node}
      .group=${e.group}
      .instance=${e.instance}
      .section=${e.section}
      .pages=${this._pages[e.entryId]??[]}
      .store=${this._store}
    ></ta-cmi-object-details>`:l`<p class="muted">${this._t("tree.select")}</p>`}_renderContent(){let e=this._t;return this._cmis===null?l`<p class="muted">${e("common.loading")}</p>`:this._cmis.length?this._tab==="pages"?l`<ta-cmi-pages-view
        .hass=${this.hass}
        .cmis=${this._cmis}
        .pages=${this._pages}
        .store=${this._store}
      ></ta-cmi-pages-view>`:l`<div class="columns">
      <div class="card tree">
        <ta-cmi-tree-view
          .hass=${this.hass}
          .cmis=${this._cmis}
          .selection=${this._selection}
          @select-item=${t=>{this._selection=t.detail}}
        ></ta-cmi-tree-view>
      </div>
      <div class="card details">${this._renderDetails()}</div>
    </div>`:l`<p class="muted">${e("cmi.empty")}</p>`}_renderTab(e){return l`<button
      role="tab"
      class="tab ${this._tab===e?"active":""}"
      aria-selected=${this._tab===e?"true":"false"}
      @click=${()=>{this._tab=e}}
    >
      ${this._t(`tab.${e}`)}
    </button>`}render(){return l`
      <header>
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>TA C.M.I.</h1>
        <nav role="tablist">${this._renderTab("devices")}${this._renderTab("pages")}</nav>
      </header>
      <main>
        ${this._error?l`<div class="error">${this._error}</div>`:c}
        ${this._renderContent()}
      </main>
    `}};x.styles=[T,y`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--primary-background-color);
      }
      header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 16px;
        padding: 4px 16px;
        min-height: 56px;
        box-sizing: border-box;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }
      h1 {
        font-size: 1.25rem;
        font-weight: 400;
        margin: 0;
      }
      nav {
        display: flex;
        gap: 4px;
      }
      .tab {
        color: inherit;
        border: 0;
        border-radius: 0;
        border-bottom: 2px solid transparent;
        opacity: 0.8;
      }
      .tab:hover:not(:disabled) {
        background: transparent;
        opacity: 1;
      }
      .tab.active {
        border-bottom-color: currentColor;
        opacity: 1;
      }
      main {
        padding: 16px;
        max-width: 1400px;
        margin: 0 auto;
      }
      .columns {
        display: grid;
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        gap: 16px;
        align-items: start;
      }
      .details {
        position: sticky;
        top: 16px;
        max-height: calc(100vh - 32px);
        overflow-y: auto;
        box-sizing: border-box;
      }
      @media (max-width: 900px) {
        .columns {
          grid-template-columns: minmax(0, 1fr);
        }
        .details {
          position: static;
          max-height: none;
        }
      }
    `],p([m({attribute:!1})],x.prototype,"hass",2),p([m({type:Boolean})],x.prototype,"narrow",2),p([_()],x.prototype,"_tab",2),p([_()],x.prototype,"_cmis",2),p([_()],x.prototype,"_pages",2),p([_()],x.prototype,"_selection",2),p([_()],x.prototype,"_error",2),p([Oe("ta-cmi-tree-view")],x.prototype,"_tree",2);customElements.get("ta-cmi-panel")||customElements.define("ta-cmi-panel",x);
