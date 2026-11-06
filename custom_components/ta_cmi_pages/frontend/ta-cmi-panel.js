var tt=Object.defineProperty;var st=Object.getOwnPropertyDescriptor;var h=(r,s,e,t)=>{for(var i=t>1?void 0:t?st(s,e):s,n=r.length-1,a;n>=0;n--)(a=r[n])&&(i=(t?a(s,e,i):a(i))||i);return t&&i&&tt(s,e,i),i};var X=globalThis,Y=X.ShadowRoot&&(X.ShadyCSS===void 0||X.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ae=Symbol(),ye=new WeakMap,z=class{constructor(s,e,t){if(this._$cssResult$=!0,t!==ae)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=e}get styleSheet(){let s=this.o,e=this.t;if(Y&&s===void 0){let t=e!==void 0&&e.length===1;t&&(s=ye.get(e)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),t&&ye.set(e,s))}return s}toString(){return this.cssText}},xe=r=>new z(typeof r=="string"?r:r+"",void 0,ae),P=(r,...s)=>{let e=r.length===1?r[0]:s.reduce((t,i,n)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[n+1],r[0]);return new z(e,r,ae)},we=(r,s)=>{if(Y)r.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of s){let t=document.createElement("style"),i=X.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,r.appendChild(t)}},oe=Y?r=>r:r=>r instanceof CSSStyleSheet?(s=>{let e="";for(let t of s.cssRules)e+=t.cssText;return xe(e)})(r):r;var{is:it,defineProperty:nt,getOwnPropertyDescriptor:rt,getOwnPropertyNames:at,getOwnPropertySymbols:ot,getPrototypeOf:lt}=Object,ee=globalThis,Ae=ee.trustedTypes,dt=Ae?Ae.emptyScript:"",ct=ee.reactiveElementPolyfillSupport,B=(r,s)=>r,W={toAttribute(r,s){switch(s){case Boolean:r=r?dt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,s){let e=r;switch(s){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},te=(r,s)=>!it(r,s),Pe={attribute:!0,type:String,converter:W,reflect:!1,useDefault:!1,hasChanged:te};Symbol.metadata??=Symbol("metadata"),ee.litPropertyMetadata??=new WeakMap;var C=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,e=Pe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(s,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(s,t,e);i!==void 0&&nt(this.prototype,s,i)}}static getPropertyDescriptor(s,e,t){let{get:i,set:n}=rt(this.prototype,s)??{get(){return this[e]},set(a){this[e]=a}};return{get:i,set(a){let o=i?.call(this);n?.call(this,a),this.requestUpdate(s,o,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Pe}static _$Ei(){if(this.hasOwnProperty(B("elementProperties")))return;let s=lt(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(B("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(B("properties"))){let e=this.properties,t=[...at(e),...ot(e)];for(let i of t)this.createProperty(i,e[i])}let s=this[Symbol.metadata];if(s!==null){let e=litPropertyMetadata.get(s);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let e=[];if(Array.isArray(s)){let t=new Set(s.flat(1/0).reverse());for(let i of t)e.unshift(oe(i))}else s!==void 0&&e.push(oe(s));return e}static _$Eu(s,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(s.set(t,this[t]),delete this[t]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return we(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,e,t){this._$AK(s,t)}_$ET(s,e){let t=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,t);if(i!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:W).toAttribute(e,t.type);this._$Em=s,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(s,e){let t=this.constructor,i=t._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let n=t.getPropertyOptions(i),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:W;this._$Em=i;let o=a.fromAttribute(e,n.type);this[i]=o??this._$Ej?.get(i)??o,this._$Em=null}}requestUpdate(s,e,t,i=!1,n){if(s!==void 0){let a=this.constructor;if(i===!1&&(n=this[s]),t??=a.getPropertyOptions(s),!((t.hasChanged??te)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(s)&&!this.hasAttribute(a._$Eu(s,t))))return;this.C(s,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,e,{useDefault:t,reflect:i,wrapped:n},a){t&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,a??e??this[s]),n!==!0||a!==void 0)||(this._$AL.has(s)||(this.hasUpdated||t||(e=void 0),this._$AL.set(s,e)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,n]of t){let{wrapped:a}=n,o=this[i];a!==!0||this._$AL.has(i)||o===void 0||this.C(i,void 0,n,o)}}let s=!1,e=this._$AL;try{s=this.shouldUpdate(e),s?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw s=!1,this._$EM(),t}s&&this._$AE(e)}willUpdate(s){}_$AE(s){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(s){}firstUpdated(s){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[B("elementProperties")]=new Map,C[B("finalized")]=new Map,ct?.({ReactiveElement:C}),(ee.reactiveElementVersions??=[]).push("2.1.2");var ge=globalThis,Ee=r=>r,se=ge.trustedTypes,Se=se?se.createPolicy("lit-html",{createHTML:r=>r}):void 0,Re="$lit$",R=`lit$${Math.random().toFixed(9).slice(2)}$`,He="?"+R,pt=`<${He}>`,O=document,G=()=>O.createComment(""),V=r=>r===null||typeof r!="object"&&typeof r!="function",me=Array.isArray,ht=r=>me(r)||typeof r?.[Symbol.iterator]=="function",le=`[ 	
\f\r]`,K=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ke=/-->/g,Ce=/>/g,H=RegExp(`>|${le}(?:([^\\s"'>=/]+)(${le}*=${le}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Te=/'/g,je=/"/g,Me=/^(?:script|style|textarea|title)$/i,_e=r=>(s,...e)=>({_$litType$:r,strings:s,values:e}),d=_e(1),fe=_e(2),jt=_e(3),L=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),Ne=new WeakMap,M=O.createTreeWalker(O,129);function Oe(r,s){if(!me(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Se!==void 0?Se.createHTML(s):s}var ut=(r,s)=>{let e=r.length-1,t=[],i,n=s===2?"<svg>":s===3?"<math>":"",a=K;for(let o=0;o<e;o++){let l=r[o],p,g,u=-1,A=0;for(;A<l.length&&(a.lastIndex=A,g=a.exec(l),g!==null);)A=a.lastIndex,a===K?g[1]==="!--"?a=ke:g[1]!==void 0?a=Ce:g[2]!==void 0?(Me.test(g[2])&&(i=RegExp("</"+g[2],"g")),a=H):g[3]!==void 0&&(a=H):a===H?g[0]===">"?(a=i??K,u=-1):g[1]===void 0?u=-2:(u=a.lastIndex-g[2].length,p=g[1],a=g[3]===void 0?H:g[3]==='"'?je:Te):a===je||a===Te?a=H:a===ke||a===Ce?a=K:(a=H,i=void 0);let y=a===H&&r[o+1].startsWith("/>")?" ":"";n+=a===K?l+pt:u>=0?(t.push(p),l.slice(0,u)+Re+l.slice(u)+R+y):l+R+(u===-2?o:y)}return[Oe(r,n+(r[e]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),t]},Z=class r{constructor({strings:s,_$litType$:e},t){let i;this.parts=[];let n=0,a=0,o=s.length-1,l=this.parts,[p,g]=ut(s,e);if(this.el=r.createElement(p,t),M.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=M.nextNode())!==null&&l.length<o;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith(Re)){let A=g[a++],y=i.getAttribute(u).split(R),U=/([.?@])?(.*)/.exec(A);l.push({type:1,index:n,name:U[2],strings:y,ctor:U[1]==="."?ce:U[1]==="?"?pe:U[1]==="@"?he:q}),i.removeAttribute(u)}else u.startsWith(R)&&(l.push({type:6,index:n}),i.removeAttribute(u));if(Me.test(i.tagName)){let u=i.textContent.split(R),A=u.length-1;if(A>0){i.textContent=se?se.emptyScript:"";for(let y=0;y<A;y++)i.append(u[y],G()),M.nextNode(),l.push({type:2,index:++n});i.append(u[A],G())}}}else if(i.nodeType===8)if(i.data===He)l.push({type:2,index:n});else{let u=-1;for(;(u=i.data.indexOf(R,u+1))!==-1;)l.push({type:7,index:n}),u+=R.length-1}n++}}static createElement(s,e){let t=O.createElement("template");return t.innerHTML=s,t}};function I(r,s,e=r,t){if(s===L)return s;let i=t!==void 0?e._$Co?.[t]:e._$Cl,n=V(s)?void 0:s._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(r),i._$AT(r,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(s=I(r,i._$AS(r,s.values),i,t)),s}var de=class{constructor(s,e){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:e},parts:t}=this._$AD,i=(s?.creationScope??O).importNode(e,!0);M.currentNode=i;let n=M.nextNode(),a=0,o=0,l=t[0];for(;l!==void 0;){if(a===l.index){let p;l.type===2?p=new J(n,n.nextSibling,this,s):l.type===1?p=new l.ctor(n,l.name,l.strings,this,s):l.type===6&&(p=new ue(n,this,s)),this._$AV.push(p),l=t[++o]}a!==l?.index&&(n=M.nextNode(),a++)}return M.currentNode=O,i}p(s){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(s,t,e),e+=t.strings.length-2):t._$AI(s[e])),e++}},J=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,e,t,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=s,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,e=this._$AM;return e!==void 0&&s?.nodeType===11&&(s=e.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,e=this){s=I(this,s,e),V(s)?s===c||s==null||s===""?(this._$AH!==c&&this._$AR(),this._$AH=c):s!==this._$AH&&s!==L&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):ht(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==c&&V(this._$AH)?this._$AA.nextSibling.data=s:this.T(O.createTextNode(s)),this._$AH=s}$(s){let{values:e,_$litType$:t}=s,i=typeof t=="number"?this._$AC(s):(t.el===void 0&&(t.el=Z.createElement(Oe(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let n=new de(i,this),a=n.u(this.options);n.p(e),this.T(a),this._$AH=n}}_$AC(s){let e=Ne.get(s.strings);return e===void 0&&Ne.set(s.strings,e=new Z(s)),e}k(s){me(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let n of s)i===e.length?e.push(t=new r(this.O(G()),this.O(G()),this,this.options)):t=e[i],t._$AI(n),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(s=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);s!==this._$AB;){let t=Ee(s).nextSibling;Ee(s).remove(),s=t}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,e,t,i,n){this.type=1,this._$AH=c,this._$AN=void 0,this.element=s,this.name=e,this._$AM=i,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=c}_$AI(s,e=this,t,i){let n=this.strings,a=!1;if(n===void 0)s=I(this,s,e,0),a=!V(s)||s!==this._$AH&&s!==L,a&&(this._$AH=s);else{let o=s,l,p;for(s=n[0],l=0;l<n.length-1;l++)p=I(this,o[t+l],e,l),p===L&&(p=this._$AH[l]),a||=!V(p)||p!==this._$AH[l],p===c?s=c:s!==c&&(s+=(p??"")+n[l+1]),this._$AH[l]=p}a&&!i&&this.j(s)}j(s){s===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ce=class extends q{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===c?void 0:s}},pe=class extends q{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==c)}},he=class extends q{constructor(s,e,t,i,n){super(s,e,t,i,n),this.type=5}_$AI(s,e=this){if((s=I(this,s,e,0)??c)===L)return;let t=this._$AH,i=s===c&&t!==c||s.capture!==t.capture||s.once!==t.once||s.passive!==t.passive,n=s!==c&&(t===c||i);i&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},ue=class{constructor(s,e,t){this.element=s,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(s){I(this,s)}};var gt=ge.litHtmlPolyfillSupport;gt?.(Z,J),(ge.litHtmlVersions??=[]).push("3.3.3");var Le=(r,s,e)=>{let t=e?.renderBefore??s,i=t._$litPart$;if(i===void 0){let n=e?.renderBefore??null;t._$litPart$=i=new J(s.insertBefore(G(),n),n,void 0,e??{})}return i._$AI(r),i};var be=globalThis,v=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Le(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return L}};v._$litElement$=!0,v.finalized=!0,be.litElementHydrateSupport?.({LitElement:v});var mt=be.litElementPolyfillSupport;mt?.({LitElement:v});(be.litElementVersions??=[]).push("4.2.2");var _t={attribute:!0,type:String,converter:W,reflect:!1,hasChanged:te},ft=(r=_t,s,e)=>{let{kind:t,metadata:i}=e,n=globalThis.litPropertyMetadata.get(i);if(n===void 0&&globalThis.litPropertyMetadata.set(i,n=new Map),t==="setter"&&((r=Object.create(r)).wrapped=!0),n.set(e.name,r),t==="accessor"){let{name:a}=e;return{set(o){let l=s.get.call(this);s.set.call(this,o),this.requestUpdate(a,l,r,!0,o)},init(o){return o!==void 0&&this.C(a,void 0,r,o),o}}}if(t==="setter"){let{name:a}=e;return function(o){let l=this[a];s.call(this,o),this.requestUpdate(a,l,r,!0,o)}}throw Error("Unsupported decorator location: "+t)};function _(r){return(s,e)=>typeof e=="object"?ft(r,s,e):((t,i,n)=>{let a=i.hasOwnProperty(n);return i.constructor.createProperty(n,t),a?Object.getOwnPropertyDescriptor(i,n):void 0})(r,s,e)}function m(r){return _({...r,state:!0,attribute:!1})}var D=(r,s,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof s!="object"&&Object.defineProperty(r,s,e),e);function De(r,s){return(e,t,i)=>{let n=a=>a.renderRoot?.querySelector(r)??null;if(s){let{get:a,set:o}=typeof t=="object"?e:i??(()=>{let l=Symbol();return{get(){return this[l]},set(p){this[l]=p}}})();return D(e,t,{get(){let l=a.call(this);return l===void 0&&(l=n(this),(l!==null||this.hasUpdated)&&o.call(this,l)),l}})}return D(e,t,{get(){return n(this)}})}}var bt="ta_cmi_pages";function $(r,s,e={}){return r.callWS({type:`${bt}/${s}`,...e})}var Ue=r=>$(r,"list_cmis"),Ie=(r,s)=>$(r,"get_nodes",{entry_id:s}),ve=(r,s,e,t)=>$(r,"get_groups",{entry_id:s,node:e,...t?{parent:t}:{}}),ie=(r,s,e,t,i=!1)=>$(r,"get_objects",{entry_id:s,node:e,group:t,cached:i}),qe=(r,s,e)=>$(r,"get_function_types",{entry_id:s,node:e}),Fe=(r,s,e,t,i,n,a=!1)=>$(r,"get_details",{entry_id:s,node:e,group:t,instance:i,...n?{section:n}:{},refresh:a}),ze=(r,s,e,t)=>$(r,"get_function_links",{entry_id:s,node:e,instance:t}),Be=(r,s,e,t)=>$(r,"get_function_type",{entry_id:s,node:e,instance:t}),We=(r,s,e)=>$(r,"refresh",{entry_id:s,node:e}),Ke=(r,s,e,t,i)=>$(r,"set_credentials",{entry_id:s,node:e,level:t,password:i}),Ge=(r,s)=>$(r,"list_pages",{entry_id:s}),$e=(r,s,e,t)=>$(r,"save_draft",{entry_id:s,page:e,...t}),Ve=(r,s,e)=>$(r,"discard_draft",{entry_id:s,page:e}),Ze=(r,s,e)=>$(r,"publish_page",{entry_id:s,page:e}),Je=(r,s,e)=>$(r,"delete_page",{entry_id:s,page:e});function b(r){return r.draft??{title:r.title,scan_interval:r.scan_interval,objects:r.objects}}function T(r,s){return r.node===s.node&&r.object_class===s.object_class&&r.instance===s.instance&&r.point===s.point}var Qe={"tab.devices":"Devices","tab.pages":"API pages","header.publish":"Publish","header.published":"{count} page(s) published.","header.dismiss":"Dismiss","common.loading":"Loading\u2026","common.refresh":"Read again","common.none":"None","common.cancel":"Cancel","cmi.not_loaded":"Not loaded","cmi.empty":"No C.M.I. is configured yet. Add one under Settings \u2192 Devices & services.","tree.can_id":"CAN {node}","tree.no_menu":"No x2 menu, not supported","tree.changed":"Configuration changed, read again","tree.later":"Later","tree.no_objects":"No used objects","tree.no_devices":"No devices found on the CAN bus","tree.select":"Select a device or an object in the tree.","tree.pair":"Output pair","details.summary":"Summary","details.settings":"All settings","details.values":"Values","details.no_value":"The current value is not available here","details.export":"Export","details.choose_page":"Choose a page\u2026","details.remove":"Remove from \u201C{page}\u201D","details.create_page":"Create page","details.new_page":"New page","details.new_page_name":"Name of the new page","details.writable":"Changeable","details.writable_hint":"Allows Home Assistant to change this value on the controller.","details.draft_hint":"Unpublished changes are waiting under API pages.","node.title":"Device","node.type":"Type","node.version":"Version","node.serial":"Serial number","node.credentials":"User level passwords","node.credentials_hint":"Optional. They give access to the settings pages of the controller. User level \u201CAnwender\u201D has no password. Stored unencrypted in Home Assistant.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Stored","node.save":"Check and save","node.remove":"Remove","node.refresh":"Read device again","pages.new":"New page","pages.device":"Open device","pages.designer":"TA-Designer page, read only","pages.generated":"Generated page","pages.draft":"Unpublished changes","pages.not_published":"Not published yet","pages.id":"Page ID {id}","pages.title":"Name","pages.interval":"Poll interval (seconds)","pages.objects":"Values","pages.no_objects":"No values yet. Add them from the Devices tab.","pages.description":"Name in Home Assistant","pages.publish":"Publish","pages.republish":"Upload again","pages.discard":"Discard changes","pages.delete":"Delete","pages.remove_object":"Remove","pages.confirm_delete":"Delete page \u201C{title}\u201D including its file on the C.M.I. and its entities?","pages.confirm_discard":"Discard the unpublished changes of \u201C{title}\u201D?","pages.published":"Published as page {id}.","pages.warnings":"The C.M.I. does not deliver these values: {keys}","pages.default_name":"New page","error.cannot_connect":"The C.M.I. cannot be reached.","error.auth_failed":"The C.M.I. rejected the login.","error.invalid_password":"The controller did not accept this password.","error.login_required":"This needs the Fachmann or Experte password, which you can store on the device in the tree.","error.not_found":"This item no longer exists. Read the device again.","error.foreign_page":"The file on the C.M.I. was not generated here, so it was not overwritten.","error.no_objects":"A page needs at least one value.","error.no_free_page_id":"There is no free page ID left.","error.page_unreadable":"The uploaded page delivers no values, the upload was undone.","error.invalid_object":"A value on this page is not valid.","error.invalid_title":"The page needs a name.","field.type":"Type","field.variable":"Measured variable","field.sensor":"Sensor","field.manual_by":"Manual mode changeable by","field.function_type":"Function","section.inputs":"Inputs","section.parameters":"Parameters","section.outputs":"Outputs","details.empty":"No values here.","details.complete":"Add what is missing","details.edit_name":"Edit name in Home Assistant: {name}","details.partly":"Partly","schedule.days":"Days","schedule.window":"Window {number}","schedule.begin":"Begin","schedule.end":"End","schedule.program":"Program {number}","schedule.program_all":"Whole program","schedule.hint":"These are 17 values. A time program rarely changes, so a long poll interval is enough for this page.","point.function_day":"Day {number}","point.function_input":"Input {number}","point.function_output":"Output {number}","point.function_parameter":"Parameter {number}","class.function":"Function","field.quantity":"Quantity","field.minimum":"Minimum","field.maximum":"Maximum","field.changeable_by":"Changeable by","field.source_node":"Node","field.source":"Source","field.source_object":"Object","point.measured_value":"Measured value","point.mode":"Mode","point.state":"Switching state","point.value":"Value","point.hours_total":"Operating hours","point.hours_today":"Operating hours today","class.input":"Input","class.output":"Output","class.fixed_value":"Fixed value","class.can_analog_input":"CAN analog input","class.can_digital_input":"CAN digital input","class.can_analog_output":"CAN analog output","class.can_digital_output":"CAN digital output","class.dl_input":"DL input","class.dl_output":"DL output","class.modbus_input":"Modbus input","class.modbus_output":"Modbus output"},vt={"tab.devices":"Ger\xE4te","tab.pages":"API-Pages","header.publish":"Ver\xF6ffentlichen","header.published":"{count} Page(s) ver\xF6ffentlicht.","header.dismiss":"Schlie\xDFen","common.loading":"Wird geladen\u2026","common.refresh":"Neu einlesen","common.none":"Keine","common.cancel":"Abbrechen","cmi.not_loaded":"Nicht geladen","cmi.empty":"Es ist noch keine C.M.I. eingerichtet. F\xFCge sie unter Einstellungen \u2192 Ger\xE4te & Dienste hinzu.","tree.can_id":"CAN {node}","tree.no_menu":"Kein x2-Men\xFC, nicht unterst\xFCtzt","tree.changed":"Konfiguration ge\xE4ndert, neu einlesen","tree.later":"Sp\xE4ter","tree.no_objects":"Keine benutzten Objekte","tree.no_devices":"Keine Ger\xE4te am CAN-Bus gefunden","tree.select":"W\xE4hle im Baum ein Ger\xE4t oder ein Objekt aus.","tree.pair":"Ausgangspaar","details.summary":"Zusammenfassung","details.settings":"Alle Einstellungen","details.values":"Werte","details.no_value":"Der aktuelle Wert ist hier nicht verf\xFCgbar","details.export":"Exportieren","details.choose_page":"Page ausw\xE4hlen\u2026","details.remove":"Von \u201E{page}\u201C entfernen","details.create_page":"Page anlegen","details.new_page":"Neue Page","details.new_page_name":"Name der neuen Page","details.writable":"\xC4nderbar","details.writable_hint":"Erlaubt Home Assistant, diesen Wert am Regler zu \xE4ndern.","details.draft_hint":"Unver\xF6ffentlichte \xC4nderungen warten unter API-Pages.","node.title":"Ger\xE4t","node.type":"Typ","node.version":"Version","node.serial":"Seriennummer","node.credentials":"Passw\xF6rter der Benutzerebenen","node.credentials_hint":"Optional. Sie geben Zugriff auf die Einstellungsseiten des Reglers. Die Ebene \u201EAnwender\u201C hat kein Passwort. Die Speicherung in Home Assistant erfolgt unverschl\xFCsselt.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Hinterlegt","node.save":"Pr\xFCfen und speichern","node.remove":"Entfernen","node.refresh":"Ger\xE4t neu einlesen","pages.new":"Neue Page","pages.device":"Ger\xE4t \xF6ffnen","pages.designer":"TA-Designer-Page, nur lesbar","pages.generated":"Erzeugte Page","pages.draft":"Unver\xF6ffentlichte \xC4nderungen","pages.not_published":"Noch nicht ver\xF6ffentlicht","pages.id":"Page-ID {id}","pages.title":"Name","pages.interval":"Abfrageintervall (Sekunden)","pages.objects":"Werte","pages.no_objects":"Noch keine Werte. F\xFCge sie im Tab Ger\xE4te hinzu.","pages.description":"Name in Home Assistant","pages.publish":"Ver\xF6ffentlichen","pages.republish":"Erneut hochladen","pages.discard":"\xC4nderungen verwerfen","pages.delete":"L\xF6schen","pages.remove_object":"Entfernen","pages.confirm_delete":"Page \u201E{title}\u201C samt Datei auf der C.M.I. und Entit\xE4ten l\xF6schen?","pages.confirm_discard":"Unver\xF6ffentlichte \xC4nderungen von \u201E{title}\u201C verwerfen?","pages.published":"Als Page {id} ver\xF6ffentlicht.","pages.warnings":"Diese Werte liefert die C.M.I. nicht: {keys}","pages.default_name":"Neue Page","error.cannot_connect":"Die C.M.I. ist nicht erreichbar.","error.auth_failed":"Die C.M.I. hat die Anmeldung abgelehnt.","error.invalid_password":"Der Regler hat dieses Passwort nicht akzeptiert.","error.login_required":"Daf\xFCr wird das Fachmann- oder Experte-Passwort gebraucht. Du kannst es beim Ger\xE4t im Baum hinterlegen.","error.not_found":"Dieser Eintrag existiert nicht mehr. Lies das Ger\xE4t neu ein.","error.foreign_page":"Die Datei auf der C.M.I. wurde nicht hier erzeugt und deshalb nicht \xFCberschrieben.","error.no_objects":"Eine Page braucht mindestens einen Wert.","error.no_free_page_id":"Es ist keine Page-ID mehr frei.","error.page_unreadable":"Die hochgeladene Page liefert keine Werte, der Upload wurde r\xFCckg\xE4ngig gemacht.","error.invalid_object":"Ein Wert auf dieser Page ist ung\xFCltig.","error.invalid_title":"Die Page braucht einen Namen.","field.type":"Typ","field.variable":"Messgr\xF6\xDFe","field.sensor":"Sensor","field.manual_by":"Handbetrieb \xE4nderbar durch","field.function_type":"Funktion","section.inputs":"Eing\xE4nge","section.parameters":"Parameter","section.outputs":"Ausg\xE4nge","details.empty":"Hier gibt es keine Werte.","details.complete":"Fehlendes erg\xE4nzen","details.edit_name":"Name in Home Assistant bearbeiten: {name}","details.partly":"Teilweise","schedule.days":"Tage","schedule.window":"Fenster {number}","schedule.begin":"Beginn","schedule.end":"Ende","schedule.program":"Programm {number}","schedule.program_all":"Ganzes Programm","schedule.hint":"Das sind 17 Werte. Ein Zeitprogramm \xE4ndert sich selten, f\xFCr diese Page reicht ein langes Abfrageintervall.","point.function_day":"Tag {number}","point.function_input":"Eingang {number}","point.function_output":"Ausgang {number}","point.function_parameter":"Parameter {number}","class.function":"Funktion","field.quantity":"Gr\xF6\xDFe","field.minimum":"Minimum","field.maximum":"Maximum","field.changeable_by":"\xC4nderbar durch","field.source_node":"Knoten","field.source":"Quelle","field.source_object":"Objekt","point.measured_value":"Messwert","point.mode":"Modus","point.state":"Schaltzustand","point.value":"Wert","point.hours_total":"Betriebsstunden","point.hours_today":"Betriebsstunden heute","class.input":"Eingang","class.output":"Ausgang","class.fixed_value":"Fixwert","class.can_analog_input":"CAN-Analogeingang","class.can_digital_input":"CAN-Digitaleingang","class.can_analog_output":"CAN-Analogausgang","class.can_digital_output":"CAN-Digitalausgang","class.dl_input":"DL-Eingang","class.dl_output":"DL-Ausgang","class.modbus_input":"Modbus-Eingang","class.modbus_output":"Modbus-Ausgang"};function j(r){let s=r.toLowerCase().startsWith("de")?vt:Qe;return(e,t={})=>Object.entries(t).reduce((i,[n,a])=>i.replaceAll(`{${n}}`,String(a)),s[e])}function w(r,s){let{code:e,message:t}=s,i=`error.${e}`;return i in Qe?r(i):t??String(s)}function ne(r,s,e){let t=/^([iopd])(.+)$/.exec(e);return s==="function"&&t?r({i:"point.function_input",o:"point.function_output",p:"point.function_parameter",d:"point.function_day"}[t[1]],{number:t[2]}):s.endsWith("input")&&e==="value"?r("point.measured_value"):r(`point.${e}`)}var N=P`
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
`;var $t=30,Xe="__new_page__",Ye=fe`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23,12L19,8V11H10V13H19V16M1,18V6C1,4.89 1.9,4 3,4H15A2,2 0 0,1 17,6V9H15V6H3V18H15V15H17V18A2,2 0 0,1 15,20H3A2,2 0 0,1 1,18Z"/></svg>`,yt=fe`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7,13V11H17V13H7M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"/></svg>`,xt="value",f=class extends v{constructor(){super(...arguments);this.entryId="";this.node=0;this.group="";this.instance=0;this.section=null;this.pages=[];this._details=null;this._error="";this._loading=!1;this._exporting=null;this._creatingPage=!1;this._newPageName="";this._editing=null;this._editName="";this._focused=!1}get _t(){return j(this.hass.language)}get _managedPages(){return this.pages.filter(e=>e.managed).sort((e,t)=>b(e).title.localeCompare(b(t).title))}willUpdate(e){["entryId","node","group","instance","section"].some(t=>e.has(t))&&this._load(!1)}get _requestKey(){return[this.entryId,this.node,this.group,this.instance,this.section].join("/")}async _load(e){let t=this._requestKey;this._loading=!0,this._error="",e||(this._details=null,this._closeExport());try{let i=await Fe(this.hass,this.entryId,this.node,this.group,this.instance,this.section,e);t===this._requestKey&&(this._details=i)}catch(i){t===this._requestKey&&(this._error=w(this._t,i))}finally{this._loading=!1}}_pointLabel(e){return e.label??ne(this._t,this.group,e.point??"")}_newObject(e,t){return{node:this.node,object_class:this.group,instance:this.instance,point:e,description:t,writable:!1}}_pointRow(e){let t=this._pointLabel(e),i=this._details?.name??"",n=e.point===xt?i:`${i} ${t}`.trim();return{id:e.point??t,label:t,value:e.value,emptyHint:this._t("details.no_value"),objects:e.point?[this._newObject(e.point,n)]:[],changeable:e.changeable}}_scheduleRows(e){let t=this._t,i=e.programs.find(p=>p.selected)?.label??"",n=`${this._details?.name??""} P${i}`.trim(),a={id:"days",label:t("schedule.days"),value:d`<span class="days">
        ${e.days.map(p=>d`<span class="day ${p.active?"active":""}">${p.label}</span>`)}
      </span>`,objects:e.days.map(p=>this._newObject(p.point,`${n} ${p.label}`)),changeable:!0},o=e.windows.map((p,g)=>{let u=g+1;return{id:`window${u}`,label:t("schedule.window",{number:u}),value:`${p.begin.value} \u2013 ${p.end.value}`,objects:[this._newObject(p.begin.point,`${n} F${u} ${t("schedule.begin")}`),this._newObject(p.end.point,`${n} F${u} ${t("schedule.end")}`)],changeable:!0}});return[{id:"all",label:t("schedule.program_all"),value:null,objects:[...a.objects,...o.flatMap(p=>p.objects)],changeable:!0,hint:t("schedule.hint")},a,...o]}async _edit(e,t){this._error="";try{await this.store.edit(this.entryId,e.id,i=>({objects:t(i.objects)}))}catch(i){this._error=w(this._t,i)}}_addToPage(e,t){this._closeExport(),this._edit(e,i=>[...i,...t.objects.filter(n=>!i.some(a=>T(a,n)))])}_removeFromPage(e,t){this._edit(e,i=>i.filter(n=>!t.objects.some(a=>T(n,a))))}_toggleWritable(e,t,i){this._edit(e,n=>n.map(a=>t.objects.some(o=>T(a,o))?{...a,writable:i}:a))}_startEditing(e,t){this._editing=e,this._editName=t}_saveName(e,t){let i=this._editName.trim();this._editing=null,i&&this._edit(e,n=>n.map(a=>T(a,t.objects[0])?{...a,description:i}:a))}_renderName(e,t,i){let n=this._t,a=`${e.id}/${t.id}`;return this._editing!==a?d`<button
        class="name"
        title=${n("details.edit_name",{name:i})}
        aria-label=${n("details.edit_name",{name:i})}
        @click=${()=>this._startEditing(a,i)}
      >
        ${i}
      </button>`:d`<input
      class="name-input"
      type="text"
      aria-label=${n("details.edit_name",{name:i})}
      .value=${this._editName}
      @input=${o=>{this._editName=o.target.value}}
      @keydown=${o=>{o.key==="Enter"?o.target.blur():o.key==="Escape"&&(this._editing=null)}}
      @blur=${()=>{this._editing===a&&this._saveName(e,t)}}
    />`}updated(){let e=this.renderRoot.querySelector(".name-input");e&&!this._focused?(e.focus(),e.select(),this._focused=!0):e||(this._focused=!1)}async _createPage(e){this._error="";try{await this.store.create(this.entryId,{title:this._newPageName,scan_interval:$t,objects:e.objects}),this._closeExport()}catch(t){this._error=w(this._t,t)}}_closeExport(){this._exporting=null,this._creatingPage=!1,this._newPageName=""}_renderLink(e,t,i){let n=this._t,a=b(e).title,o=i.length<t.objects.length;return d`<li class="link">
      <span class="page-title">
        ${a}
        ${o?d`<span class="chip">${n("details.partly")}</span>`:c}
      </span>
      ${t.objects.length===1?this._renderName(e,t,i[0].description):d`<span class="spacer"></span>`}
      ${t.changeable?d`<label class="check small" title=${n("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${i.every(l=>l.writable)}
              @change=${l=>this._toggleWritable(e,t,l.target.checked)}
            />
            ${n("details.writable")}
          </label>`:c}
      ${o?d`<button
            class="icon"
            title=${n("details.complete")}
            aria-label=${n("details.complete")}
            @click=${()=>this._addToPage(e,t)}
          >
            ${Ye}
          </button>`:c}
      <button
        class="icon danger"
        title=${n("details.remove",{page:a})}
        aria-label=${n("details.remove",{page:a})}
        @click=${()=>this._removeFromPage(e,t)}
      >
        ${yt}
      </button>
    </li>`}_renderExportButton(e,t){let i=this._t,n=this._exporting===e.id;return d`<button
      class="icon"
      title=${i("details.export")}
      aria-label=${i("details.export")}
      aria-expanded=${n?"true":"false"}
      @click=${()=>{this._closeExport(),n||(this._exporting=e.id,this._creatingPage=!t.length)}}
    >
      ${Ye}
    </button>`}_renderExportForm(e,t){let i=this._t,n=d`<button type="button" @click=${this._closeExport}>
      ${i("common.cancel")}
    </button>`,a=e.hint?d`<p class="muted small export-hint">${e.hint}</p>`:c;return this._creatingPage?d`${a}<form
          class="row export-form"
          @submit=${o=>{o.preventDefault(),this._createPage(e)}}
        >
          <input
            class="grow"
            type="text"
            aria-label=${i("details.new_page_name")}
            placeholder=${i("details.new_page_name")}
            .value=${this._newPageName}
            @input=${o=>{this._newPageName=o.target.value}}
          />
          <button class="primary" ?disabled=${!this._newPageName.trim()}>
            ${i("details.create_page")}
          </button>
          ${n}
        </form>`:d`${a}
      <div class="row export-form">
        <select
          class="grow"
          aria-label=${i("details.choose_page")}
          @change=${o=>{let l=o.target.value,p=t.find(g=>g.id===l);p?this._addToPage(p,e):l===Xe&&(this._creatingPage=!0)}}
        >
          <option value="" selected disabled>${i("details.choose_page")}</option>
          ${t.map(o=>d`<option value=${o.id}>${b(o).title}</option>`)}
          <option value=${Xe}>+ ${i("details.new_page")}</option>
        </select>
        ${n}
      </div>`}_renderRow(e){if(!e.objects.length)return d`<div class="point-head">
        <span class="point-label">${e.label}</span>
        <span class="point-value">${e.value??"\u2013"}</span>
        <span class="icon-gap"></span>
      </div>`;let t=this._managedPages.flatMap(n=>{let a=b(n).objects.filter(o=>e.objects.some(l=>T(o,l)));return a.length?[{page:n,linked:a}]:[]}),i=this._managedPages.filter(n=>!t.some(a=>a.page.id===n.id));return d`<div class="point">
      <div class="point-head">
        <span class="point-label">${e.label}</span>
        ${e.value!==null?d`<span class="point-value">${e.value}</span>`:e.emptyHint?d`<span class="point-value muted" title=${e.emptyHint}>–</span>`:c}
        ${this._renderExportButton(e,i)}
      </div>
      ${t.length?d`<ul>
            ${t.map(({page:n,linked:a})=>this._renderLink(n,e,a))}
          </ul>`:c}
      ${this._exporting===e.id?this._renderExportForm(e,i):c}
    </div>`}_renderSchedule(e){return d`<div class="tabs" role="tablist">
        ${e.programs.map(t=>d`<button
              role="tab"
              class=${t.selected?"selected":""}
              aria-selected=${t.selected?"true":"false"}
              title=${this._t("schedule.program",{number:t.label})}
              ?disabled=${this._loading}
              @click=${()=>{this.section=t.section}}
            >
              ${t.label}
            </button>`)}
      </div>
      ${this._scheduleRows(e).map(t=>this._renderRow(t))}`}render(){let e=this._t,t=this._details;return this._error&&!t?d`<div class="error">${this._error}</div>`:t?d`
      <div class="row">
        <h2>${t.instance}: ${t.name}</h2>
        ${t.pair?d`<span class="chip">${e("tree.pair")}</span>`:c}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${()=>this._load(!0)}>
          ${e("common.refresh")}
        </button>
      </div>
      ${this._error?d`<div class="error">${this._error}</div>`:c}
      <h3>${e("details.summary")}</h3>
      <dl>
        ${Object.entries(t.fields).map(([i,n])=>d`<dt>${e(`field.${i}`)}</dt>
              <dd>${n??"\u2013"}</dd>`)}
      </dl>
      ${t.settings.length?d`<details>
            <summary>${e("details.settings")}</summary>
            <dl>
              ${t.settings.map(i=>d`<dt>${i.label??i.section??""}</dt>
                    <dd>${i.value}</dd>`)}
            </dl>
          </details>`:c}
      <h3>
        ${t.section_label??(this.section?e(`section.${this.section}`):e("details.values"))}
      </h3>
      ${t.schedule?this._renderSchedule(t.schedule):c}
      ${t.points.length||t.schedule?c:d`<p class="muted small">${e("details.empty")}</p>`}
      ${t.points.map((i,n)=>{let a=i.section??null,o=t.points[n-1]?.section??null;return d`${a&&a!==o?d`<div class="point-section muted small">${a}</div>`:c}
        ${this._renderRow(this._pointRow(i))}`})}
      ${this.pages.some(i=>i.managed&&i.draft)?d`<p class="muted small">${e("details.draft_hint")}</p>`:c}
    `:d`<div class="muted">${e("common.loading")}</div>`}};f.styles=[N,P`
      .point-section {
        margin-top: 8px;
      }
      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 8px;
      }
      .tabs button {
        min-width: 36px;
        min-height: 32px;
        padding: 0 8px;
      }
      .tabs button.selected {
        color: var(--text-primary-color, #fff);
        background: var(--primary-color);
        border-color: var(--primary-color);
      }
      .days {
        display: inline-flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 2px;
      }
      .day {
        font-size: 0.75rem;
        padding: 1px 4px;
        border-radius: 4px;
        color: var(--secondary-text-color);
        opacity: 0.6;
      }
      .day.active {
        color: var(--text-primary-color, #fff);
        background: var(--primary-color);
        opacity: 1;
      }
      .export-hint {
        padding-left: 16px;
        margin: 4px 0;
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
        flex: 0 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      button.name {
        flex: 1 1 0;
        min-width: 60px;
        min-height: 28px;
        padding: 0 6px;
        border: 0;
        text-align: left;
        color: var(--secondary-text-color);
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      button.name:hover {
        color: var(--primary-color);
      }
      .link .name-input {
        flex: 1 1 0;
        min-width: 60px;
        min-height: 20px;
        padding: 2px 6px;
        font-size: 0.875rem;
      }
      .spacer {
        flex: 1;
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
    `],h([_({attribute:!1})],f.prototype,"hass",2),h([_()],f.prototype,"entryId",2),h([_({type:Number})],f.prototype,"node",2),h([_()],f.prototype,"group",2),h([_({type:Number})],f.prototype,"instance",2),h([_()],f.prototype,"section",2),h([_({attribute:!1})],f.prototype,"pages",2),h([_({attribute:!1})],f.prototype,"store",2),h([m()],f.prototype,"_details",2),h([m()],f.prototype,"_error",2),h([m()],f.prototype,"_loading",2),h([m()],f.prototype,"_exporting",2),h([m()],f.prototype,"_creatingPage",2),h([m()],f.prototype,"_newPageName",2),h([m()],f.prototype,"_editing",2),h([m()],f.prototype,"_editName",2);var wt=["fachmann","experte"],S=class extends v{constructor(){super(...arguments);this.entryId="";this._passwords={};this._stored={fachmann:!1,experte:!1};this._errors={};this._busy=!1}get _t(){return j(this.hass.language)}willUpdate(e){e.has("node")&&(this._stored={...this.node.credentials},this._passwords={},this._errors={})}async _save(e,t){this._busy=!0,this._errors={...this._errors,[e]:void 0};try{await Ke(this.hass,this.entryId,this.node.node,e,t),this._stored={...this._stored,[e]:t!==null},this._passwords={...this._passwords,[e]:""}}catch(i){this._errors={...this._errors,[e]:w(this._t,i)}}finally{this._busy=!1}}async _refresh(){this._busy=!0;try{await We(this.hass,this.entryId,this.node.node),this.dispatchEvent(new CustomEvent("node-refreshed",{detail:{entryId:this.entryId,node:this.node.node},composed:!0}))}finally{this._busy=!1}}_renderLevel(e){let t=this._t,i=this._passwords[e]??"";return d`<form
      class="level"
      @submit=${n=>{n.preventDefault(),this._save(e,i)}}
    >
      <div class="row">
        <label for=${e}>${t(`node.level.${e}`)}</label>
        ${this._stored[e]?d`<span class="chip">${t("node.stored")}</span>`:c}
      </div>
      <div class="row">
        <input
          id=${e}
          type="password"
          autocomplete="off"
          .value=${i}
          @input=${n=>{this._passwords={...this._passwords,[e]:n.target.value}}}
        />
        <button ?disabled=${this._busy||!i}>${t("node.save")}</button>
        ${this._stored[e]?d`<button
              type="button"
              class="danger"
              ?disabled=${this._busy}
              @click=${()=>this._save(e,null)}
            >
              ${t("node.remove")}
            </button>`:c}
      </div>
      ${this._errors[e]?d`<div class="error small">${this._errors[e]}</div>`:c}
    </form>`}render(){let e=this._t,t=this.node;return d`
      <div class="row">
        <h2>${e("tree.can_id",{node:t.node})} · ${t.type}</h2>
        <span class="spacer"></span>
        ${t.supported?d`<button ?disabled=${this._busy} @click=${this._refresh}>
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
      ${t.supported?d`<h3>${e("node.credentials")}</h3>
            <p class="muted small">${e("node.credentials_hint")}</p>
            ${wt.map(i=>this._renderLevel(i))}`:d`<p class="muted">${e("tree.no_menu")}</p>`}
    `}};S.styles=[N,P`
      .level {
        margin-top: 12px;
      }
      .level label {
        font-weight: 500;
      }
      .level .row + .row {
        margin-top: 4px;
      }
    `],h([_({attribute:!1})],S.prototype,"hass",2),h([_()],S.prototype,"entryId",2),h([_({attribute:!1})],S.prototype,"node",2),h([m()],S.prototype,"_passwords",2),h([m()],S.prototype,"_stored",2),h([m()],S.prototype,"_errors",2),h([m()],S.prototype,"_busy",2);customElements.get("ta-cmi-object-details")||customElements.define("ta-cmi-object-details",f);customElements.get("ta-cmi-node-details")||customElements.define("ta-cmi-node-details",S);var re=class{constructor(s,e){this._hass=s;this._changed=e;this.pages={};this._queue=Promise.resolve()}async _reload(s){this.pages={...this.pages,[s]:await Ge(this._hass(),s)},this._changed()}_enqueue(s,e){let t=this._queue.then(async()=>{try{return await e()}finally{await this._reload(s).catch(()=>{})}});return this._queue=t.catch(()=>{}),t}load(s){return this._enqueue(s,async()=>{})}edit(s,e,t){return this._enqueue(s,async()=>{let i=this.pages[s]?.find(n=>n.id===e);if(i){let n=b(i);await $e(this._hass(),s,e,{...n,...t(n)})}})}create(s,e){return this._enqueue(s,async()=>{await $e(this._hass(),s,null,e)})}publish(s,e){return this._enqueue(s,()=>Ze(this._hass(),s,e))}discard(s,e){return this._enqueue(s,async()=>{await Ve(this._hass(),s,e)})}remove(s,e){return this._enqueue(s,async()=>{await Je(this._hass(),s,e)})}};var At=30,k=class extends v{constructor(){super(...arguments);this.cmis=[];this.pages={};this._busy=new Set;this._messages={}}get _t(){return j(this.hass.language)}async _run(e,t,{blocking:i=!0}={}){i&&(this._busy=new Set(this._busy).add(e));let{[e]:n,...a}=this._messages;this._messages=a;try{let o=await t();o&&(this._messages={...this._messages,[e]:{text:o,error:!1}})}catch(o){this._messages={...this._messages,[e]:{text:w(this._t,o),error:!0}}}finally{if(i){let o=new Set(this._busy);o.delete(e),this._busy=o}}}_save(e,t,i){this._run(t.id,async()=>{await this.store.edit(e,t.id,i)},{blocking:!1})}_new(e){this._run(e,async()=>{await this.store.create(e,{title:this._t("pages.default_name"),scan_interval:At,objects:[]})})}_publish(e,t){this._run(t.id,async()=>{let i=await this.store.publish(e,t.id),n=this._t("pages.published",{id:i.page_id});return i.warnings.length?`${n} ${this._t("pages.warnings",{keys:i.warnings.join(", ")})}`:n})}_discard(e,t){let i=b(t).title;confirm(this._t("pages.confirm_discard",{title:i}))&&this._run(t.id,()=>this.store.discard(e,t.id))}_delete(e,t){let i=b(t).title;confirm(this._t("pages.confirm_delete",{title:i}))&&this._run(t.id,()=>this.store.remove(e,t.id))}_openInApp(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;e.preventDefault();let t=e.currentTarget;history.pushState(null,"",t.getAttribute("href")),window.dispatchEvent(new CustomEvent("location-changed",{bubbles:!0,composed:!0,detail:{replace:!1}}))}_objectLabel(e){let t=this._t,i=t(`class.${e.object_class}`),n=ne(t,e.object_class,e.point);return`${t("tree.can_id",{node:e.node})} \xB7 ${i} ${e.instance} \xB7 ${n}`}_renderObject(e,t,i){let n=this._t,a=o=>this._save(e,t,l=>({objects:l.objects.map(p=>T(p,i)?{...p,...o}:p)}));return d`<li class="object">
      <div class="muted small">
        ${this._objectLabel(i)}
        ${i.writable?d` · <span class="chip">${n("details.writable")}</span>`:c}
      </div>
      <div class="row">
        <input
          class="grow"
          type="text"
          aria-label=${n("pages.description")}
          .value=${i.description}
          @change=${o=>a({description:o.target.value})}
        />
        <button
          class="danger"
          @click=${()=>this._save(e,t,o=>({objects:o.objects.filter(l=>!T(l,i))}))}
        >
          ${n("pages.remove_object")}
        </button>
      </div>
    </li>`}_renderManaged(e,t){let i=this._t,n=b(t),a=this._busy.has(t.id);return d`
      <div class="fields">
        <label>
          <span class="muted small">${i("pages.title")}</span>
          <input
            type="text"
            .value=${n.title}
            @change=${o=>this._save(e,t,()=>({title:o.target.value}))}
          />
        </label>
        <label>
          <span class="muted small">${i("pages.interval")}</span>
          <input
            type="number"
            min="1"
            max="300"
            .value=${String(n.scan_interval)}
            @change=${o=>this._save(e,t,()=>({scan_interval:Number(o.target.value)}))}
          />
        </label>
      </div>
      <h3>${i("pages.objects")} (${n.objects.length})</h3>
      ${n.objects.length?d`<ul>
            ${n.objects.map(o=>this._renderObject(e,t,o))}
          </ul>`:d`<p class="muted small">${i("pages.no_objects")}</p>`}
      <div class="row actions">
        <button
          class="primary"
          ?disabled=${a||!n.objects.length}
          @click=${()=>this._publish(e,t)}
        >
          ${t.draft||t.page_id===null?i("pages.publish"):i("pages.republish")}
        </button>
        ${t.draft&&t.page_id!==null?d`<button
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
    `}_renderPage(e,t){let i=this._t,n=this._messages[t.id];return d`<section class="card page">
      <div class="row">
        <h2>${b(t).title}</h2>
        ${t.page_id!==null?d`<span class="chip">${i("pages.id",{id:t.page_id})}</span>`:d`<span class="chip warning">${i("pages.not_published")}</span>`}
        ${t.draft&&t.page_id!==null?d`<span class="chip warning">${i("pages.draft")}</span>`:c}
        <span class="spacer"></span>
        ${t.device_id?d`<a
              class="device-link"
              href="/config/devices/device/${t.device_id}"
              @click=${this._openInApp}
              >${i("pages.device")}</a
            >`:c}
      </div>
      ${t.managed?this._renderManaged(e,t):d`<p class="muted small">${i("pages.designer")}</p>`}
      ${n?d`<div class=${n.error?"error":"notice"} role="status">
            ${n.text}
          </div>`:c}
    </section>`}render(){let e=this._t;return this.cmis.map(t=>{let i=this._messages[t.entry_id];return d`<div class="cmi">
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
        ${i?.error?d`<div class="error">${i.text}</div>`:c}
        ${(this.pages[t.entry_id]??[]).map(n=>this._renderPage(t.entry_id,n))}
      </div>`})}};k.styles=[N,P`
      .device-link {
        color: var(--primary-color);
        font-size: 0.875rem;
      }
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
    `],h([_({attribute:!1})],k.prototype,"hass",2),h([_({attribute:!1})],k.prototype,"cmis",2),h([_({attribute:!1})],k.prototype,"pages",2),h([_({attribute:!1})],k.prototype,"store",2),h([m()],k.prototype,"_busy",2),h([m()],k.prototype,"_messages",2);customElements.get("ta-cmi-pages-view")||customElements.define("ta-cmi-pages-view",k);var F="function",et="parameters",Pt=["inputs",et,"outputs"],E=class extends v{constructor(){super(...arguments);this.cmis=[];this.selection=null;this._open=new Set;this._nodes={};this._groups={};this._objects={};this._links={}}get _t(){return j(this.hass.language)}willUpdate(e){if(e.has("cmis"))for(let t of this.cmis)this._nodes[t.entry_id]||(this._open=new Set(this._open).add(t.entry_id),this._loadNodes(t.entry_id))}async _load(e,t){t({loading:!0});try{t({loading:!1,items:await e()})}catch(i){t({loading:!1,error:w(this._t,i)})}}_loadNodes(e){return this._load(()=>Ie(this.hass,e),t=>{this._nodes={...this._nodes,[e]:t}})}_toggle(e){let t=new Set(this._open),i=!t.delete(e);return i&&t.add(e),this._open=t,i}_select(e){this.dispatchEvent(new CustomEvent("select-item",{detail:e,composed:!0}))}_nodeClicked(e,t){this._select({kind:"node",entryId:e,node:t});let i=`${e}/${t.node}`;t.supported&&this._toggle(i)&&!this._groups[i]&&this._load(()=>ve(this.hass,e,t.node),n=>{this._groups={...this._groups,[i]:n}})}_groupClicked(e,t,i){let n=`${e}/${t}/${i.key}`;if(!(!i.implemented||!this._toggle(n))){if(i.folder){this._groups[n]||this._load(()=>ve(this.hass,e,t,i.key),a=>{this._groups={...this._groups,[n]:a}});return}this._loadObjects(e,t,i.key,n)}}async _loadObjects(e,t,i,n){let a=l=>{this._objects={...this._objects,[n]:l}};if(i===F){await this._load(async()=>await ie(this.hass,e,t,i)??[],a),await this._loadFunctionTypes(e,t,n);return}let o=await ie(this.hass,e,t,i,!0).catch(()=>null);o&&a({loading:!1,items:o});try{let l=await ie(this.hass,e,t,i);a({loading:!1,items:l??[]})}catch(l){a({loading:!1,items:o??void 0,error:w(this._t,l)})}}async _loadFunctionTypes(e,t,i){let n=l=>{let p=this._objects[i];this._objects={...this._objects,[i]:{...p,loading:!1,items:p?.items?.map(g=>l[g.instance]?{...g,function_type:l[g.instance]}:g)}}},a=l=>!l.function_type;(this._objects[i]?.items??[]).some(a)&&await qe(this.hass,e,t).then(n,()=>{});let o=(this._objects[i]?.items??[]).filter(l=>l.unnamed&&a(l));for(let l of o){if(!this._open.has(i))return;try{n({[l.instance]:await Be(this.hass,e,t,l.instance)})}catch{return}}}reloadNode(e,t){let i=`${e}/${t}`,n=a=>Object.fromEntries(Object.entries(a).filter(([o])=>o!==i&&!o.startsWith(`${i}/`)));this._groups=n(this._groups),this._objects=n(this._objects),this._links=n(this._links),this._open=new Set([...this._open].filter(a=>a!==i&&!a.startsWith(`${i}/`))),this._loadNodes(e)}_status(e,t){return!e||e.loading?d`<div class="status muted small">
        ${this._t("common.loading")}
      </div>`:e.error?d`<div class="status error small">${e.error}</div>`:e.items?.length?c:d`<div class="status muted small">${t}</div>`}_caret(e,t=!0){return d`<span class="caret" aria-hidden="true"
      >${t?e?"\u25BE":"\u25B8":""}</span
    >`}_renderObject(e,t,i,n,a){let o=this.selection;if(i===F)return this._renderFunction(e,t,n,a);let l=o?.kind==="object"&&o.entryId===e&&o.node===t&&o.group===i&&o.instance===n.instance;return d`<li>
      <button
        class="item depth${a} ${l?"selected":""}"
        aria-current=${l?"true":"false"}
        @click=${()=>this._select({kind:"object",entryId:e,node:t,group:i,instance:n.instance,section:null})}
      >
        ${this._caret(!1,!1)}
        <span class="name">${n.instance}: ${n.name}</span>
        <span class="value muted small">${n.values.join(" \xB7 ")}</span>
      </button>
    </li>`}_renderFunction(e,t,i,n){let a=`${e}/${t}/${F}/${i.instance}`,o=this._open.has(a),l=i.unnamed?i.function_type??i.name:i.name;return d`<li>
      <button
        class="item depth${n}"
        aria-expanded=${o?"true":"false"}
        @click=${()=>this._toggle(a)}
      >
        ${this._caret(o)}
        <span class="name">${i.instance}: ${l}</span>
        ${!i.unnamed&&i.function_type?d`<span class="value muted small">${i.function_type}</span>`:c}
      </button>
      ${o?d`<ul>
            ${Pt.map(p=>this._renderSection(e,t,i.instance,p,this._t(`section.${p}`),n+1))}
          </ul>`:c}
    </li>`}_renderSection(e,t,i,n,a,o){let l=this.selection,p=l?.kind==="object"&&l.entryId===e&&l.node===t&&l.group===F&&l.instance===i&&l.section===n,g=n===et,u=`${e}/${t}/${F}/${i}/${n}`,A=g&&this._open.has(u),y=this._links[u],U=g&&!y?.error&&y?.items?.length!==0;return d`<li>
      <button
        class="item depth${o} ${p?"selected":""}"
        aria-current=${p?"true":"false"}
        @click=${()=>{this._select({kind:"object",entryId:e,node:t,group:F,instance:i,section:n}),g&&this._toggle(u)&&!y?.items&&this._load(()=>ze(this.hass,e,t,i),Q=>{this._links={...this._links,[u]:Q}})}}
      >
        ${this._caret(A,U)}
        <span class="name">${a}</span>
      </button>
      ${A&&y?.items?.length?d`<ul>
            ${y.items.map(Q=>this._renderSection(e,t,i,Q.section,Q.label,o+1))}
          </ul>`:c}
    </li>`}_renderGroup(e,t,i,n=2){let a=this._t,o=`${e}/${t}/${i.key}`,l=this._open.has(o),p=i.folder?this._groups[o]:this._objects[o];return d`<li>
      <button
        class="item depth${n}"
        ?disabled=${!i.implemented}
        aria-expanded=${l?"true":"false"}
        @click=${()=>this._groupClicked(e,t,i)}
      >
        ${this._caret(l,i.implemented)}
        <span class="name">${i.label}</span>
        ${i.implemented?c:d`<span class="chip">${a("tree.later")}</span>`}
      </button>
      ${l?d`${this._status(p,a("tree.no_objects"))}
            <ul>
              ${i.folder?this._groups[o]?.items?.map(g=>this._renderGroup(e,t,g,n+1)):this._objects[o]?.items?.map(g=>this._renderObject(e,t,i.key,g,n+1))}
            </ul>`:c}
    </li>`}_renderNode(e,t){let i=this._t,n=`${e}/${t.node}`,a=this._open.has(n),o=this._groups[n],l=this.selection?.kind==="node"&&this.selection.entryId===e&&this.selection.node.node===t.node;return d`<li>
      <button
        class="item depth1 ${l?"selected":""}"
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
        ${t.changed?d`<span class="chip warning">${i("tree.changed")}</span>`:c}
      </button>
      ${a?d`${this._status(o,i("common.none"))}
            <ul>
              ${o?.items?.map(p=>this._renderGroup(e,t.node,p))}
            </ul>`:c}
    </li>`}_renderCmi(e){let t=this._t,i=this._open.has(e.entry_id),n=this._nodes[e.entry_id];return d`<li>
      <button
        class="item depth0"
        aria-expanded=${i?"true":"false"}
        @click=${()=>this._toggle(e.entry_id)}
      >
        ${this._caret(i)}
        <span class="name cmi">${e.title}</span>
        ${e.state==="loaded"?c:d`<span class="chip warning">${t("cmi.not_loaded")}</span>`}
      </button>
      ${i?d`${this._status(n,t("tree.no_devices"))}
            <ul>
              ${n?.items?.map(a=>this._renderNode(e.entry_id,a))}
            </ul>`:c}
    </li>`}render(){return d`<ul class="root">
      ${this.cmis.map(e=>this._renderCmi(e))}
    </ul>`}};E.styles=[N,P`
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
      .depth5 {
        padding-left: 88px;
      }
      .depth6 {
        padding-left: 104px;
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
        .depth5 {
          padding-left: 48px;
        }
        .depth6 {
          padding-left: 56px;
        }
        .status {
          padding-left: 32px;
        }
      }
    `],h([_({attribute:!1})],E.prototype,"hass",2),h([_({attribute:!1})],E.prototype,"cmis",2),h([_({attribute:!1})],E.prototype,"selection",2),h([m()],E.prototype,"_open",2),h([m()],E.prototype,"_nodes",2),h([m()],E.prototype,"_groups",2),h([m()],E.prototype,"_objects",2),h([m()],E.prototype,"_links",2);customElements.get("ta-cmi-tree-view")||customElements.define("ta-cmi-tree-view",E);var x=class extends v{constructor(){super(...arguments);this.narrow=!1;this._tab="devices";this._cmis=null;this._pages={};this._selection=null;this._error="";this._publishing=!1;this._published=null;this._store=new re(()=>this.hass,()=>{this._pages=this._store.pages})}get _t(){return j(this.hass.language)}firstUpdated(){this._load()}async _load(){try{this._cmis=await Ue(this.hass),await Promise.all(this._cmis.map(e=>this._store.load(e.entry_id)))}catch(e){this._error=w(this._t,e)}}get _pending(){return Object.entries(this._pages).flatMap(([e,t])=>t.filter(i=>i.draft&&(i.page_id!==null||i.draft.objects.length)).map(i=>({entryId:e,page:i})))}async _publishAll(){let e=this._t;this._publishing=!0,this._published=null;let t={count:0,messages:[]};for(let{entryId:i,page:n}of this._pending){let a=b(n).title;try{let o=await this._store.publish(i,n.id);t.count+=1,o.warnings.length&&t.messages.push({text:`${a}: ${e("pages.warnings",{keys:o.warnings.join(", ")})}`,error:!0})}catch(o){t.messages.push({text:`${a}: ${w(e,o)}`,error:!0})}}this._published=t,this._publishing=!1}_renderPublished(){let e=this._published;if(!e)return c;let t=this._t;return d`<div class="published" role="status">
      <div>
        ${e.count?d`<div class="notice">
              ${t("header.published",{count:e.count})}
            </div>`:c}
        ${e.messages.map(i=>d`<div class="error">${i.text}</div>`)}
      </div>
      <button
        @click=${()=>{this._published=null}}
      >
        ${t("header.dismiss")}
      </button>
    </div>`}_nodeRefreshed(e){this._tree?.reloadNode(e.detail.entryId,e.detail.node)}_renderDetails(){let e=this._selection;return e?e.kind==="node"?d`<ta-cmi-node-details
        .hass=${this.hass}
        .entryId=${e.entryId}
        .node=${e.node}
        @node-refreshed=${this._nodeRefreshed}
      ></ta-cmi-node-details>`:d`<ta-cmi-object-details
      .hass=${this.hass}
      .entryId=${e.entryId}
      .node=${e.node}
      .group=${e.group}
      .instance=${e.instance}
      .section=${e.section}
      .pages=${this._pages[e.entryId]??[]}
      .store=${this._store}
    ></ta-cmi-object-details>`:d`<p class="muted">${this._t("tree.select")}</p>`}_renderContent(){let e=this._t;return this._cmis===null?d`<p class="muted">${e("common.loading")}</p>`:this._cmis.length?d`<ta-cmi-pages-view
        ?hidden=${this._tab!=="pages"}
        .hass=${this.hass}
        .cmis=${this._cmis}
        .pages=${this._pages}
        .store=${this._store}
      ></ta-cmi-pages-view>
      <div class="columns" ?hidden=${this._tab!=="devices"}>
      <div class="card tree">
        <ta-cmi-tree-view
          .hass=${this.hass}
          .cmis=${this._cmis}
          .selection=${this._selection}
          @select-item=${t=>{this._selection=t.detail}}
        ></ta-cmi-tree-view>
      </div>
      <div class="card details">${this._renderDetails()}</div>
    </div>`:d`<p class="muted">${e("cmi.empty")}</p>`}_renderTab(e,t=0,i=""){return d`<button
      role="tab"
      class="tab ${this._tab===e?"active":""}"
      aria-selected=${this._tab===e?"true":"false"}
      title=${i}
      @click=${()=>{this._tab=e}}
    >
      ${this._t(`tab.${e}`)}
      ${t?d`<span class="count">${t}</span>`:c}
    </button>`}render(){let e=this._pending,t=e.map(({page:i})=>b(i).title).join(", ");return d`
      <header>
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>TA C.M.I.</h1>
        <nav role="tablist">
          ${this._renderTab("devices")}
          ${this._renderTab("pages",e.length,t)}
        </nav>
        <span class="spacer"></span>
        ${e.length?d`<button
              class="publish"
              title=${t}
              ?disabled=${this._publishing}
              @click=${this._publishAll}
            >
              ${this._publishing?this._t("common.loading"):this._t("header.publish")}
              (${e.length})
            </button>`:c}
      </header>
      <main>
        ${this._error?d`<div class="error">${this._error}</div>`:c}
        ${this._renderPublished()}
        ${this._renderContent()}
      </main>
    `}};x.styles=[N,P`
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
      .count {
        display: inline-block;
        min-width: 1.2em;
        margin-left: 4px;
        padding: 0 4px;
        border-radius: 10px;
        font-size: 0.75rem;
        text-align: center;
        color: var(--text-primary-color, #fff);
        background: var(--warning-color, #ff9800);
      }
      .publish {
        color: inherit;
        border-color: currentColor;
      }
      [hidden] {
        display: none !important;
      }
      .published {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
      }
      .published .notice,
      .published .error {
        margin: 2px 0;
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
    `],h([_({attribute:!1})],x.prototype,"hass",2),h([_({type:Boolean})],x.prototype,"narrow",2),h([m()],x.prototype,"_tab",2),h([m()],x.prototype,"_cmis",2),h([m()],x.prototype,"_pages",2),h([m()],x.prototype,"_selection",2),h([m()],x.prototype,"_error",2),h([m()],x.prototype,"_publishing",2),h([m()],x.prototype,"_published",2),h([De("ta-cmi-tree-view")],x.prototype,"_tree",2);customElements.get("ta-cmi-panel")||customElements.define("ta-cmi-panel",x);
