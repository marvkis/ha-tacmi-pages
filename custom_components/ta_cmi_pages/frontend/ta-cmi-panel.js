var Ke=Object.defineProperty;var Fe=Object.getOwnPropertyDescriptor;var c=(n,t,e,s)=>{for(var r=s>1?void 0:s?Fe(t,e):t,i=n.length-1,a;i>=0;i--)(a=n[i])&&(r=(s?a(t,e,r):a(r))||r);return s&&r&&Ke(t,e,r),r};var J=globalThis,Q=J.ShadowRoot&&(J.ShadyCSS===void 0||J.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,se=Symbol(),me=new WeakMap,q=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==se)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(Q&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=me.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&me.set(e,t))}return t}toString(){return this.cssText}},_e=n=>new q(typeof n=="string"?n:n+"",void 0,se),$=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((s,r,i)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+n[i+1],n[0]);return new q(e,n,se)},ve=(n,t)=>{if(Q)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),r=J.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=e.cssText,n.appendChild(s)}},re=Q?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return _e(e)})(n):n;var{is:Ve,defineProperty:Ze,getOwnPropertyDescriptor:Je,getOwnPropertyNames:Qe,getOwnPropertySymbols:Xe,getPrototypeOf:Ye}=Object,X=globalThis,fe=X.trustedTypes,et=fe?fe.emptyScript:"",tt=X.reactiveElementPolyfillSupport,z=(n,t)=>n,W={toAttribute(n,t){switch(t){case Boolean:n=n?et:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},Y=(n,t)=>!Ve(n,t),be={attribute:!0,type:String,converter:W,reflect:!1,useDefault:!1,hasChanged:Y};Symbol.metadata??=Symbol("metadata"),X.litPropertyMetadata??=new WeakMap;var C=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=be){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(t,s,e);r!==void 0&&Ze(this.prototype,t,r)}}static getPropertyDescriptor(t,e,s){let{get:r,set:i}=Je(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:r,set(a){let o=r?.call(this);i?.call(this,a),this.requestUpdate(t,o,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??be}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let t=Ye(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let e=this.properties,s=[...Qe(e),...Xe(e)];for(let r of s)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,r]of e)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let r=this._$Eu(e,s);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let r of s)e.unshift(re(r))}else t!==void 0&&e.push(re(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ve(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,s);if(r!==void 0&&s.reflect===!0){let i=(s.converter?.toAttribute!==void 0?s.converter:W).toAttribute(e,s.type);this._$Em=t,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,e){let s=this.constructor,r=s._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let i=s.getPropertyOptions(r),a=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:W;this._$Em=r;let o=a.fromAttribute(e,i.type);this[r]=o??this._$Ej?.get(r)??o,this._$Em=null}}requestUpdate(t,e,s,r=!1,i){if(t!==void 0){let a=this.constructor;if(r===!1&&(i=this[t]),s??=a.getPropertyOptions(t),!((s.hasChanged??Y)(i,e)||s.useDefault&&s.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:r,wrapped:i},a){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),i!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,i]of s){let{wrapped:a}=i,o=this[r];a!==!0||this._$AL.has(r)||o===void 0||this.C(r,void 0,i,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[z("elementProperties")]=new Map,C[z("finalized")]=new Map,tt?.({ReactiveElement:C}),(X.reactiveElementVersions??=[]).push("2.1.2");var ce=globalThis,$e=n=>n,ee=ce.trustedTypes,ye=ee?ee.createPolicy("lit-html",{createHTML:n=>n}):void 0,Se="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,Ce="?"+N,st=`<${Ce}>`,O=document,G=()=>O.createComment(""),K=n=>n===null||typeof n!="object"&&typeof n!="function",pe=Array.isArray,rt=n=>pe(n)||typeof n?.[Symbol.iterator]=="function",ie=`[ 	
\f\r]`,B=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,xe=/-->/g,we=/>/g,H=RegExp(`>|${ie}(?:([^\\s"'>=/]+)(${ie}*=${ie}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Pe=/'/g,Ae=/"/g,ke=/^(?:script|style|textarea|title)$/i,he=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),l=he(1),$t=he(2),yt=he(3),U=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Ee=new WeakMap,M=O.createTreeWalker(O,129);function je(n,t){if(!pe(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return ye!==void 0?ye.createHTML(t):t}var it=(n,t)=>{let e=n.length-1,s=[],r,i=t===2?"<svg>":t===3?"<math>":"",a=B;for(let o=0;o<e;o++){let d=n[o],h,v,m=-1,S=0;for(;S<d.length&&(a.lastIndex=S,v=a.exec(d),v!==null);)S=a.lastIndex,a===B?v[1]==="!--"?a=xe:v[1]!==void 0?a=we:v[2]!==void 0?(ke.test(v[2])&&(r=RegExp("</"+v[2],"g")),a=H):v[3]!==void 0&&(a=H):a===H?v[0]===">"?(a=r??B,m=-1):v[1]===void 0?m=-2:(m=a.lastIndex-v[2].length,h=v[1],a=v[3]===void 0?H:v[3]==='"'?Ae:Pe):a===Ae||a===Pe?a=H:a===xe||a===we?a=B:(a=H,r=void 0);let T=a===H&&n[o+1].startsWith("/>")?" ":"";i+=a===B?d+st:m>=0?(s.push(h),d.slice(0,m)+Se+d.slice(m)+N+T):d+N+(m===-2?o:T)}return[je(n,i+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},F=class n{constructor({strings:t,_$litType$:e},s){let r;this.parts=[];let i=0,a=0,o=t.length-1,d=this.parts,[h,v]=it(t,e);if(this.el=n.createElement(h,s),M.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=M.nextNode())!==null&&d.length<o;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Se)){let S=v[a++],T=r.getAttribute(m).split(N),Z=/([.?@])?(.*)/.exec(S);d.push({type:1,index:i,name:Z[2],strings:T,ctor:Z[1]==="."?ae:Z[1]==="?"?oe:Z[1]==="@"?le:I}),r.removeAttribute(m)}else m.startsWith(N)&&(d.push({type:6,index:i}),r.removeAttribute(m));if(ke.test(r.tagName)){let m=r.textContent.split(N),S=m.length-1;if(S>0){r.textContent=ee?ee.emptyScript:"";for(let T=0;T<S;T++)r.append(m[T],G()),M.nextNode(),d.push({type:2,index:++i});r.append(m[S],G())}}}else if(r.nodeType===8)if(r.data===Ce)d.push({type:2,index:i});else{let m=-1;for(;(m=r.data.indexOf(N,m+1))!==-1;)d.push({type:7,index:i}),m+=N.length-1}i++}}static createElement(t,e){let s=O.createElement("template");return s.innerHTML=t,s}};function L(n,t,e=n,s){if(t===U)return t;let r=s!==void 0?e._$Co?.[s]:e._$Cl,i=K(t)?void 0:t._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(n),r._$AT(n,e,s)),s!==void 0?(e._$Co??=[])[s]=r:e._$Cl=r),r!==void 0&&(t=L(n,r._$AS(n,t.values),r,s)),t}var ne=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,r=(t?.creationScope??O).importNode(e,!0);M.currentNode=r;let i=M.nextNode(),a=0,o=0,d=s[0];for(;d!==void 0;){if(a===d.index){let h;d.type===2?h=new V(i,i.nextSibling,this,t):d.type===1?h=new d.ctor(i,d.name,d.strings,this,t):d.type===6&&(h=new de(i,this,t)),this._$AV.push(h),d=s[++o]}a!==d?.index&&(i=M.nextNode(),a++)}return M.currentNode=O,r}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},V=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=L(this,t,e),K(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==U&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):rt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&K(this._$AH)?this._$AA.nextSibling.data=t:this.T(O.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,r=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=F.createElement(je(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(e);else{let i=new ne(r,this),a=i.u(this.options);i.p(e),this.T(a),this._$AH=i}}_$AC(t){let e=Ee.get(t.strings);return e===void 0&&Ee.set(t.strings,e=new F(t)),e}k(t){pe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,r=0;for(let i of t)r===e.length?e.push(s=new n(this.O(G()),this.O(G()),this,this.options)):s=e[r],s._$AI(i),r++;r<e.length&&(this._$AR(s&&s._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=$e(t).nextSibling;$e(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,r,i){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=i,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=p}_$AI(t,e=this,s,r){let i=this.strings,a=!1;if(i===void 0)t=L(this,t,e,0),a=!K(t)||t!==this._$AH&&t!==U,a&&(this._$AH=t);else{let o=t,d,h;for(t=i[0],d=0;d<i.length-1;d++)h=L(this,o[s+d],e,d),h===U&&(h=this._$AH[d]),a||=!K(h)||h!==this._$AH[d],h===p?t=p:t!==p&&(t+=(h??"")+i[d+1]),this._$AH[d]=h}a&&!r&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ae=class extends I{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},oe=class extends I{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},le=class extends I{constructor(t,e,s,r,i){super(t,e,s,r,i),this.type=5}_$AI(t,e=this){if((t=L(this,t,e,0)??p)===U)return;let s=this._$AH,r=t===p&&s!==p||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,i=t!==p&&(s===p||r);r&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},de=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){L(this,t)}};var nt=ce.litHtmlPolyfillSupport;nt?.(F,V),(ce.litHtmlVersions??=[]).push("3.3.3");var Te=(n,t,e)=>{let s=e?.renderBefore??t,r=s._$litPart$;if(r===void 0){let i=e?.renderBefore??null;s._$litPart$=r=new V(t.insertBefore(G(),i),i,void 0,e??{})}return r._$AI(n),r};var ue=globalThis,f=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Te(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return U}};f._$litElement$=!0,f.finalized=!0,ue.litElementHydrateSupport?.({LitElement:f});var at=ue.litElementPolyfillSupport;at?.({LitElement:f});(ue.litElementVersions??=[]).push("4.2.2");var ot={attribute:!0,type:String,converter:W,reflect:!1,hasChanged:Y},lt=(n=ot,t,e)=>{let{kind:s,metadata:r}=e,i=globalThis.litPropertyMetadata.get(r);if(i===void 0&&globalThis.litPropertyMetadata.set(r,i=new Map),s==="setter"&&((n=Object.create(n)).wrapped=!0),i.set(e.name,n),s==="accessor"){let{name:a}=e;return{set(o){let d=t.get.call(this);t.set.call(this,o),this.requestUpdate(a,d,n,!0,o)},init(o){return o!==void 0&&this.C(a,void 0,n,o),o}}}if(s==="setter"){let{name:a}=e;return function(o){let d=this[a];t.call(this,o),this.requestUpdate(a,d,n,!0,o)}}throw Error("Unsupported decorator location: "+s)};function u(n){return(t,e)=>typeof e=="object"?lt(n,t,e):((s,r,i)=>{let a=r.hasOwnProperty(i);return r.constructor.createProperty(i,s),a?Object.getOwnPropertyDescriptor(r,i):void 0})(n,t,e)}function g(n){return u({...n,state:!0,attribute:!1})}var D=(n,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(n,t,e),e);function Ne(n,t){return(e,s,r)=>{let i=a=>a.renderRoot?.querySelector(n)??null;if(t){let{get:a,set:o}=typeof s=="object"?e:r??(()=>{let d=Symbol();return{get(){return this[d]},set(h){this[d]=h}}})();return D(e,s,{get(){let d=a.call(this);return d===void 0&&(d=i(this),(d!==null||this.hasUpdated)&&o.call(this,d)),d}})}return D(e,s,{get(){return i(this)}})}}var dt="ta_cmi_pages";function y(n,t,e={}){return n.callWS({type:`${dt}/${t}`,...e})}var Re=n=>y(n,"list_cmis"),He=(n,t)=>y(n,"get_nodes",{entry_id:t}),Me=(n,t,e)=>y(n,"get_groups",{entry_id:t,node:e}),Oe=(n,t,e,s)=>y(n,"get_objects",{entry_id:t,node:e,group:s}),Ue=(n,t,e,s,r,i=!1)=>y(n,"get_details",{entry_id:t,node:e,group:s,instance:r,refresh:i}),De=(n,t,e)=>y(n,"refresh",{entry_id:t,node:e}),Le=(n,t,e,s,r)=>y(n,"set_credentials",{entry_id:t,node:e,level:s,password:r}),Ie=(n,t)=>y(n,"list_pages",{entry_id:t}),ge=(n,t,e,s)=>y(n,"save_draft",{entry_id:t,page:e,...s}),qe=(n,t,e)=>y(n,"discard_draft",{entry_id:t,page:e}),ze=(n,t,e)=>y(n,"publish_page",{entry_id:t,page:e}),We=(n,t,e)=>y(n,"delete_page",{entry_id:t,page:e});function b(n){return n.draft??{title:n.title,scan_interval:n.scan_interval,objects:n.objects}}function R(n,t){return n.node===t.node&&n.object_class===t.object_class&&n.instance===t.instance&&n.point===t.point}var Be={"tab.devices":"Devices","tab.pages":"API pages","common.loading":"Loading\u2026","common.refresh":"Read again","common.none":"None","common.cancel":"Cancel","cmi.not_loaded":"Not loaded","cmi.empty":"No C.M.I. is configured yet. Add one under Settings \u2192 Devices & services.","tree.can_id":"CAN {node}","tree.no_menu":"No x2 menu, not supported","tree.changed":"Configuration changed, read again","tree.later":"Later","tree.no_objects":"No used objects","tree.no_devices":"No devices found on the CAN bus","tree.select":"Select a device or an object in the tree.","tree.pair":"Output pair","details.summary":"Summary","details.settings":"All settings","details.values":"Values","details.no_value":"Shown once it is on a page","details.export":"Export","details.choose_page":"Choose a page\u2026","details.remove":"Remove from \u201C{page}\u201D","details.create_page":"Create page","details.new_page":"New page","details.new_page_name":"Name of the new page","details.writable":"Changeable","details.writable_hint":"Allows Home Assistant to change this value on the controller.","details.draft_hint":"Unpublished changes are waiting under API pages.","node.title":"Device","node.type":"Type","node.version":"Version","node.serial":"Serial number","node.credentials":"User level passwords","node.credentials_hint":"Optional. They give access to the settings pages of the controller. User level \u201CAnwender\u201D has no password. Stored unencrypted in Home Assistant.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Stored","node.save":"Check and save","node.remove":"Remove","node.refresh":"Read device again","pages.new":"New page","pages.designer":"TA-Designer page, read only","pages.generated":"Generated page","pages.draft":"Unpublished changes","pages.not_published":"Not published yet","pages.id":"Page ID {id}","pages.title":"Name","pages.interval":"Poll interval (seconds)","pages.objects":"Values","pages.no_objects":"No values yet. Add them from the Devices tab.","pages.description":"Name in Home Assistant","pages.publish":"Publish","pages.republish":"Upload again","pages.discard":"Discard changes","pages.delete":"Delete","pages.remove_object":"Remove","pages.confirm_delete":"Delete page \u201C{title}\u201D including its file on the C.M.I. and its entities?","pages.confirm_discard":"Discard the unpublished changes of \u201C{title}\u201D?","pages.published":"Published as page {id}.","pages.warnings":"The C.M.I. does not deliver these values: {keys}","pages.default_name":"New page","error.cannot_connect":"The C.M.I. cannot be reached.","error.auth_failed":"The C.M.I. rejected the login.","error.invalid_password":"The controller did not accept this password.","error.login_required":"This page needs a stored password.","error.not_found":"This item no longer exists. Read the device again.","error.foreign_page":"The file on the C.M.I. was not generated here, so it was not overwritten.","error.no_objects":"A page needs at least one value.","error.no_free_page_id":"There is no free page ID left.","error.page_unreadable":"The uploaded page delivers no values, the upload was undone.","error.invalid_object":"A value on this page is not valid.","error.invalid_title":"The page needs a name.","field.type":"Type","field.variable":"Measured variable","field.sensor":"Sensor","field.manual_by":"Manual mode changeable by","point.input.value":"Measured value","point.output.mode":"Mode","point.output.state":"Switching state","point.output.value":"Value","point.output.hours_total":"Operating hours","point.output.hours_today":"Operating hours today"},ct={"tab.devices":"Ger\xE4te","tab.pages":"API-Pages","common.loading":"Wird geladen\u2026","common.refresh":"Neu einlesen","common.none":"Keine","common.cancel":"Abbrechen","cmi.not_loaded":"Nicht geladen","cmi.empty":"Es ist noch keine C.M.I. eingerichtet. F\xFCge sie unter Einstellungen \u2192 Ger\xE4te & Dienste hinzu.","tree.can_id":"CAN {node}","tree.no_menu":"Kein x2-Men\xFC, nicht unterst\xFCtzt","tree.changed":"Konfiguration ge\xE4ndert, neu einlesen","tree.later":"Sp\xE4ter","tree.no_objects":"Keine benutzten Objekte","tree.no_devices":"Keine Ger\xE4te am CAN-Bus gefunden","tree.select":"W\xE4hle im Baum ein Ger\xE4t oder ein Objekt aus.","tree.pair":"Ausgangspaar","details.summary":"Zusammenfassung","details.settings":"Alle Einstellungen","details.values":"Werte","details.no_value":"Sichtbar, sobald er auf einer Page liegt","details.export":"Exportieren","details.choose_page":"Page ausw\xE4hlen\u2026","details.remove":"Von \u201E{page}\u201C entfernen","details.create_page":"Page anlegen","details.new_page":"Neue Page","details.new_page_name":"Name der neuen Page","details.writable":"\xC4nderbar","details.writable_hint":"Erlaubt Home Assistant, diesen Wert am Regler zu \xE4ndern.","details.draft_hint":"Unver\xF6ffentlichte \xC4nderungen warten unter API-Pages.","node.title":"Ger\xE4t","node.type":"Typ","node.version":"Version","node.serial":"Seriennummer","node.credentials":"Passw\xF6rter der Benutzerebenen","node.credentials_hint":"Optional. Sie geben Zugriff auf die Einstellungsseiten des Reglers. Die Ebene \u201EAnwender\u201C hat kein Passwort. Die Speicherung in Home Assistant erfolgt unverschl\xFCsselt.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Hinterlegt","node.save":"Pr\xFCfen und speichern","node.remove":"Entfernen","node.refresh":"Ger\xE4t neu einlesen","pages.new":"Neue Page","pages.designer":"TA-Designer-Page, nur lesbar","pages.generated":"Erzeugte Page","pages.draft":"Unver\xF6ffentlichte \xC4nderungen","pages.not_published":"Noch nicht ver\xF6ffentlicht","pages.id":"Page-ID {id}","pages.title":"Name","pages.interval":"Abfrageintervall (Sekunden)","pages.objects":"Werte","pages.no_objects":"Noch keine Werte. F\xFCge sie im Tab Ger\xE4te hinzu.","pages.description":"Name in Home Assistant","pages.publish":"Ver\xF6ffentlichen","pages.republish":"Erneut hochladen","pages.discard":"\xC4nderungen verwerfen","pages.delete":"L\xF6schen","pages.remove_object":"Entfernen","pages.confirm_delete":"Page \u201E{title}\u201C samt Datei auf der C.M.I. und Entit\xE4ten l\xF6schen?","pages.confirm_discard":"Unver\xF6ffentlichte \xC4nderungen von \u201E{title}\u201C verwerfen?","pages.published":"Als Page {id} ver\xF6ffentlicht.","pages.warnings":"Diese Werte liefert die C.M.I. nicht: {keys}","pages.default_name":"Neue Page","error.cannot_connect":"Die C.M.I. ist nicht erreichbar.","error.auth_failed":"Die C.M.I. hat die Anmeldung abgelehnt.","error.invalid_password":"Der Regler hat dieses Passwort nicht akzeptiert.","error.login_required":"Diese Seite braucht ein hinterlegtes Passwort.","error.not_found":"Dieser Eintrag existiert nicht mehr. Lies das Ger\xE4t neu ein.","error.foreign_page":"Die Datei auf der C.M.I. wurde nicht hier erzeugt und deshalb nicht \xFCberschrieben.","error.no_objects":"Eine Page braucht mindestens einen Wert.","error.no_free_page_id":"Es ist keine Page-ID mehr frei.","error.page_unreadable":"Die hochgeladene Page liefert keine Werte, der Upload wurde r\xFCckg\xE4ngig gemacht.","error.invalid_object":"Ein Wert auf dieser Page ist ung\xFCltig.","error.invalid_title":"Die Page braucht einen Namen.","field.type":"Typ","field.variable":"Messgr\xF6\xDFe","field.sensor":"Sensor","field.manual_by":"Handbetrieb \xE4nderbar durch","point.input.value":"Messwert","point.output.mode":"Modus","point.output.state":"Schaltzustand","point.output.value":"Wert","point.output.hours_total":"Betriebsstunden","point.output.hours_today":"Betriebsstunden heute"};function k(n){let t=n.toLowerCase().startsWith("de")?ct:Be;return(e,s={})=>Object.entries(s).reduce((r,[i,a])=>r.replaceAll(`{${i}}`,String(a)),t[e])}function w(n,t){let{code:e,message:s}=t,r=`error.${e}`;return r in Be?n(r):s??String(t)}var j=$`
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
`;var pt=30,Ge="__new_page__",ht={input:"value",output:"value"},_=class extends f{constructor(){super(...arguments);this.entryId="";this.node=0;this.group="";this.instance=0;this.pages=[];this._details=null;this._error="";this._loading=!1;this._exporting=null;this._creatingPage=!1;this._newPageName=""}get _t(){return k(this.hass.language)}get _managedPages(){return this.pages.filter(e=>e.managed).sort((e,s)=>b(e).title.localeCompare(b(s).title))}willUpdate(e){["entryId","node","group","instance"].some(s=>e.has(s))&&this._load(!1)}async _load(e){let s=`${this.entryId}/${this.node}/${this.group}/${this.instance}`;this._loading=!0,this._error="",e||(this._details=null,this._closeExport());try{let r=await Ue(this.hass,this.entryId,this.node,this.group,this.instance,e);s===`${this.entryId}/${this.node}/${this.group}/${this.instance}`&&(this._details=r)}catch(r){this._error=w(this._t,r)}finally{this._loading=!1}}_pointLabel(e){return this._t(`point.${this.group}.${e}`)}_description(e){let s=this._details?.name??"";return ht[this.group]===e.point?s:`${s} ${this._pointLabel(e.point)}`.trim()}_object(e){return{node:this.node,object_class:this.group,instance:this.instance,point:e.point,description:this._description(e),writable:!1}}async _edit(e,s){this._error="";try{await this.store.edit(this.entryId,e.id,r=>({objects:s(r.objects)}))}catch(r){this._error=w(this._t,r)}}_addToPage(e,s){let r=this._object(s);this._closeExport(),this._edit(e,i=>[...i.filter(a=>!R(a,r)),r])}_removeFromPage(e,s){let r=this._object(s);this._edit(e,i=>i.filter(a=>!R(a,r)))}_toggleWritable(e,s,r){let i=this._object(s);this._edit(e,a=>a.map(o=>R(o,i)?{...o,writable:r}:o))}async _createPage(e){this._error="";try{await this.store.create(this.entryId,{title:this._newPageName,scan_interval:pt,objects:[this._object(e)]}),this._closeExport()}catch(s){this._error=w(this._t,s)}}_closeExport(){this._exporting=null,this._creatingPage=!1,this._newPageName=""}_renderLink(e,s,r){let i=this._t,a=b(e).title;return l`<li class="link">
      <span class="page-title">${a}</span>
      ${s.changeable?l`<label class="check small" title=${i("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${r.writable}
              @change=${o=>this._toggleWritable(e,s,o.target.checked)}
            />
            ${i("details.writable")}
          </label>`:p}
      <button
        class="remove danger"
        title=${i("details.remove",{page:a})}
        aria-label=${i("details.remove",{page:a})}
        @click=${()=>this._removeFromPage(e,s)}
      >
        −
      </button>
    </li>`}_renderExport(e,s){let r=this._t;if(this._exporting!==e.point)return l`<button
        class="export"
        @click=${()=>{this._closeExport(),this._exporting=e.point,this._creatingPage=!s.length}}
      >
        + ${r("details.export")}
      </button>`;let i=l`<button type="button" @click=${this._closeExport}>
      ${r("common.cancel")}
    </button>`;return this._creatingPage?l`<form
        class="row export-form"
        @submit=${a=>{a.preventDefault(),this._createPage(e)}}
      >
        <input
          class="grow"
          type="text"
          aria-label=${r("details.new_page_name")}
          placeholder=${r("details.new_page_name")}
          .value=${this._newPageName}
          @input=${a=>{this._newPageName=a.target.value}}
        />
        <button class="primary" ?disabled=${!this._newPageName.trim()}>
          ${r("details.create_page")}
        </button>
        ${i}
      </form>`:l`<div class="row export-form">
      <select
        class="grow"
        aria-label=${r("details.choose_page")}
        @change=${a=>{let o=a.target.value,d=s.find(h=>h.id===o);d?this._addToPage(d,e):o===Ge&&(this._creatingPage=!0)}}
      >
        <option value="" selected disabled>${r("details.choose_page")}</option>
        ${s.map(a=>l`<option value=${a.id}>${b(a).title}</option>`)}
        <option value=${Ge}>+ ${r("details.new_page")}</option>
      </select>
      ${i}
    </div>`}_renderPoint(e){let s=this._t,r=this._object(e),i=this._managedPages.flatMap(o=>{let d=b(o).objects.find(h=>R(h,r));return d?[{page:o,linked:d}]:[]}),a=this._managedPages.filter(o=>!i.some(d=>d.page.id===o.id));return l`<div class="point">
      <div class="row">
        <strong>${this._pointLabel(e.point)}</strong>
        <span class="spacer"></span>
        ${e.value!==null?l`<span>${e.value}</span>`:l`<span class="muted small">${s("details.no_value")}</span>`}
      </div>
      ${i.length?l`<ul>
            ${i.map(({page:o,linked:d})=>this._renderLink(o,e,d))}
          </ul>`:p}
      ${this._renderExport(e,a)}
    </div>`}render(){let e=this._t,s=this._details;return this._error&&!s?l`<div class="error">${this._error}</div>`:s?l`
      <div class="row">
        <h2>${s.instance}: ${s.name}</h2>
        ${s.pair?l`<span class="chip">${e("tree.pair")}</span>`:p}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${()=>this._load(!0)}>
          ${e("common.refresh")}
        </button>
      </div>
      ${this._error?l`<div class="error">${this._error}</div>`:p}
      <h3>${e("details.summary")}</h3>
      <dl>
        ${Object.entries(s.fields).map(([r,i])=>l`<dt>${e(`field.${r}`)}</dt>
              <dd>${i??"\u2013"}</dd>`)}
      </dl>
      ${s.settings.length?l`<details>
            <summary>${e("details.settings")}</summary>
            <dl>
              ${s.settings.map(r=>l`<dt>${r.label??r.section??""}</dt>
                    <dd>${r.value}</dd>`)}
            </dl>
          </details>`:p}
      <h3>${e("details.values")}</h3>
      ${s.points.map(r=>this._renderPoint(r))}
      ${this.pages.some(r=>r.managed&&r.draft)?l`<p class="muted small">${e("details.draft_hint")}</p>`:p}
    `:l`<div class="muted">${e("common.loading")}</div>`}};_.styles=[j,$`
      .point {
        border-top: 1px solid var(--divider-color);
        padding: 12px 0;
      }
      ul {
        list-style: none;
        margin: 8px 0 0;
        padding: 0;
      }
      .link {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 12px;
        padding: 2px 0;
      }
      .page-title {
        flex: 1 1 120px;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .remove {
        min-width: 36px;
        padding: 0 8px;
      }
      .export,
      .export-form {
        margin-top: 8px;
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
    `],c([u({attribute:!1})],_.prototype,"hass",2),c([u()],_.prototype,"entryId",2),c([u({type:Number})],_.prototype,"node",2),c([u()],_.prototype,"group",2),c([u({type:Number})],_.prototype,"instance",2),c([u({attribute:!1})],_.prototype,"pages",2),c([u({attribute:!1})],_.prototype,"store",2),c([g()],_.prototype,"_details",2),c([g()],_.prototype,"_error",2),c([g()],_.prototype,"_loading",2),c([g()],_.prototype,"_exporting",2),c([g()],_.prototype,"_creatingPage",2),c([g()],_.prototype,"_newPageName",2);var ut=["fachmann","experte"],P=class extends f{constructor(){super(...arguments);this.entryId="";this._passwords={};this._stored={fachmann:!1,experte:!1};this._errors={};this._busy=!1}get _t(){return k(this.hass.language)}willUpdate(e){e.has("node")&&(this._stored={...this.node.credentials},this._passwords={},this._errors={})}async _save(e,s){this._busy=!0,this._errors={...this._errors,[e]:void 0};try{await Le(this.hass,this.entryId,this.node.node,e,s),this._stored={...this._stored,[e]:s!==null},this._passwords={...this._passwords,[e]:""}}catch(r){this._errors={...this._errors,[e]:w(this._t,r)}}finally{this._busy=!1}}async _refresh(){this._busy=!0;try{await De(this.hass,this.entryId,this.node.node),this.dispatchEvent(new CustomEvent("node-refreshed",{detail:{entryId:this.entryId,node:this.node.node},composed:!0}))}finally{this._busy=!1}}_renderLevel(e){let s=this._t,r=this._passwords[e]??"";return l`<form
      class="level"
      @submit=${i=>{i.preventDefault(),this._save(e,r)}}
    >
      <div class="row">
        <label for=${e}>${s(`node.level.${e}`)}</label>
        ${this._stored[e]?l`<span class="chip">${s("node.stored")}</span>`:p}
      </div>
      <div class="row">
        <input
          id=${e}
          type="password"
          autocomplete="off"
          .value=${r}
          @input=${i=>{this._passwords={...this._passwords,[e]:i.target.value}}}
        />
        <button ?disabled=${this._busy||!r}>${s("node.save")}</button>
        ${this._stored[e]?l`<button
              type="button"
              class="danger"
              ?disabled=${this._busy}
              @click=${()=>this._save(e,null)}
            >
              ${s("node.remove")}
            </button>`:p}
      </div>
      ${this._errors[e]?l`<div class="error small">${this._errors[e]}</div>`:p}
    </form>`}render(){let e=this._t,s=this.node;return l`
      <div class="row">
        <h2>${e("tree.can_id",{node:s.node})} · ${s.type}</h2>
        <span class="spacer"></span>
        ${s.supported?l`<button ?disabled=${this._busy} @click=${this._refresh}>
              ${e("node.refresh")}
            </button>`:p}
      </div>
      <h3>${e("node.title")}</h3>
      <dl>
        <dt>${e("node.type")}</dt>
        <dd>${s.type}</dd>
        <dt>${e("node.version")}</dt>
        <dd>${s.version??"\u2013"}</dd>
        <dt>${e("node.serial")}</dt>
        <dd>${s.serial??"\u2013"}</dd>
      </dl>
      ${s.supported?l`<h3>${e("node.credentials")}</h3>
            <p class="muted small">${e("node.credentials_hint")}</p>
            ${ut.map(r=>this._renderLevel(r))}`:l`<p class="muted">${e("tree.no_menu")}</p>`}
    `}};P.styles=[j,$`
      .level {
        margin-top: 12px;
      }
      .level label {
        font-weight: 500;
      }
      .level .row + .row {
        margin-top: 4px;
      }
    `],c([u({attribute:!1})],P.prototype,"hass",2),c([u()],P.prototype,"entryId",2),c([u({attribute:!1})],P.prototype,"node",2),c([g()],P.prototype,"_passwords",2),c([g()],P.prototype,"_stored",2),c([g()],P.prototype,"_errors",2),c([g()],P.prototype,"_busy",2);customElements.get("ta-cmi-object-details")||customElements.define("ta-cmi-object-details",_);customElements.get("ta-cmi-node-details")||customElements.define("ta-cmi-node-details",P);var te=class{constructor(t,e){this._hass=t;this._changed=e;this.pages={};this._queue=Promise.resolve()}async _reload(t){this.pages={...this.pages,[t]:await Ie(this._hass(),t)},this._changed()}_enqueue(t,e){let s=this._queue.then(async()=>{try{return await e()}finally{await this._reload(t).catch(()=>{})}});return this._queue=s.catch(()=>{}),s}load(t){return this._enqueue(t,async()=>{})}edit(t,e,s){return this._enqueue(t,async()=>{let r=this.pages[t]?.find(i=>i.id===e);if(r){let i=b(r);await ge(this._hass(),t,e,{...i,...s(i)})}})}create(t,e){return this._enqueue(t,async()=>{await ge(this._hass(),t,null,e)})}publish(t,e){return this._enqueue(t,()=>ze(this._hass(),t,e))}discard(t,e){return this._enqueue(t,async()=>{await qe(this._hass(),t,e)})}remove(t,e){return this._enqueue(t,async()=>{await We(this._hass(),t,e)})}};var gt=30,E=class extends f{constructor(){super(...arguments);this.cmis=[];this.pages={};this._busy=new Set;this._messages={}}get _t(){return k(this.hass.language)}async _run(e,s,{blocking:r=!0}={}){r&&(this._busy=new Set(this._busy).add(e));let{[e]:i,...a}=this._messages;this._messages=a;try{let o=await s();o&&(this._messages={...this._messages,[e]:{text:o,error:!1}})}catch(o){this._messages={...this._messages,[e]:{text:w(this._t,o),error:!0}}}finally{if(r){let o=new Set(this._busy);o.delete(e),this._busy=o}}}_save(e,s,r){this._run(s.id,async()=>{await this.store.edit(e,s.id,r)},{blocking:!1})}_new(e){this._run(e,async()=>{await this.store.create(e,{title:this._t("pages.default_name"),scan_interval:gt,objects:[]})})}_publish(e,s){this._run(s.id,async()=>{let r=await this.store.publish(e,s.id),i=this._t("pages.published",{id:r.page_id});return r.warnings.length?`${i} ${this._t("pages.warnings",{keys:r.warnings.join(", ")})}`:i})}_discard(e,s){let r=b(s).title;confirm(this._t("pages.confirm_discard",{title:r}))&&this._run(s.id,()=>this.store.discard(e,s.id))}_delete(e,s){let r=b(s).title;confirm(this._t("pages.confirm_delete",{title:r}))&&this._run(s.id,()=>this.store.remove(e,s.id))}_objectLabel(e){let s=this._t(`point.${e.object_class}.${e.point}`);return`CAN ${e.node} \xB7 ${e.object_class==="input"?"In":"Out"} ${e.instance} \xB7 ${s}`}_renderObject(e,s,r){let i=this._t,a=o=>this._save(e,s,d=>({objects:d.objects.map(h=>R(h,r)?{...h,...o}:h)}));return l`<li class="object">
      <div class="muted small">
        ${this._objectLabel(r)}
        ${r.writable?l` · <span class="chip">${i("details.writable")}</span>`:p}
      </div>
      <div class="row">
        <input
          class="grow"
          type="text"
          aria-label=${i("pages.description")}
          .value=${r.description}
          @change=${o=>a({description:o.target.value})}
        />
        <button
          class="danger"
          @click=${()=>this._save(e,s,o=>({objects:o.objects.filter(d=>!R(d,r))}))}
        >
          ${i("pages.remove_object")}
        </button>
      </div>
    </li>`}_renderManaged(e,s){let r=this._t,i=b(s),a=this._busy.has(s.id);return l`
      <div class="fields">
        <label>
          <span class="muted small">${r("pages.title")}</span>
          <input
            type="text"
            .value=${i.title}
            @change=${o=>this._save(e,s,()=>({title:o.target.value}))}
          />
        </label>
        <label>
          <span class="muted small">${r("pages.interval")}</span>
          <input
            type="number"
            min="1"
            max="300"
            .value=${String(i.scan_interval)}
            @change=${o=>this._save(e,s,()=>({scan_interval:Number(o.target.value)}))}
          />
        </label>
      </div>
      <h3>${r("pages.objects")} (${i.objects.length})</h3>
      ${i.objects.length?l`<ul>
            ${i.objects.map(o=>this._renderObject(e,s,o))}
          </ul>`:l`<p class="muted small">${r("pages.no_objects")}</p>`}
      <div class="row actions">
        <button
          class="primary"
          ?disabled=${a||!i.objects.length}
          @click=${()=>this._publish(e,s)}
        >
          ${s.draft||s.page_id===null?r("pages.publish"):r("pages.republish")}
        </button>
        ${s.draft&&s.page_id!==null?l`<button
              ?disabled=${a}
              @click=${()=>this._discard(e,s)}
            >
              ${r("pages.discard")}
            </button>`:p}
        <span class="spacer"></span>
        <button
          class="danger"
          ?disabled=${a}
          @click=${()=>this._delete(e,s)}
        >
          ${r("pages.delete")}
        </button>
      </div>
    `}_renderPage(e,s){let r=this._t,i=this._messages[s.id];return l`<section class="card page">
      <div class="row">
        <h2>${b(s).title}</h2>
        ${s.page_id!==null?l`<span class="chip">${r("pages.id",{id:s.page_id})}</span>`:l`<span class="chip warning">${r("pages.not_published")}</span>`}
        ${s.draft&&s.page_id!==null?l`<span class="chip warning">${r("pages.draft")}</span>`:p}
      </div>
      ${s.managed?this._renderManaged(e,s):l`<p class="muted small">${r("pages.designer")}</p>`}
      ${i?l`<div class=${i.error?"error":"notice"} role="status">
            ${i.text}
          </div>`:p}
    </section>`}render(){let e=this._t;return this.cmis.map(s=>{let r=this._messages[s.entry_id];return l`<div class="cmi">
        <div class="row">
          <h2 class="cmi-title">${s.title}</h2>
          <span class="spacer"></span>
          <button
            ?disabled=${this._busy.has(s.entry_id)}
            @click=${()=>this._new(s.entry_id)}
          >
            + ${e("pages.new")}
          </button>
        </div>
        ${r?.error?l`<div class="error">${r.text}</div>`:p}
        ${(this.pages[s.entry_id]??[]).map(i=>this._renderPage(s.entry_id,i))}
      </div>`})}};E.styles=[j,$`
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
    `],c([u({attribute:!1})],E.prototype,"hass",2),c([u({attribute:!1})],E.prototype,"cmis",2),c([u({attribute:!1})],E.prototype,"pages",2),c([u({attribute:!1})],E.prototype,"store",2),c([g()],E.prototype,"_busy",2),c([g()],E.prototype,"_messages",2);customElements.get("ta-cmi-pages-view")||customElements.define("ta-cmi-pages-view",E);var A=class extends f{constructor(){super(...arguments);this.cmis=[];this.selection=null;this._open=new Set;this._nodes={};this._groups={};this._objects={}}get _t(){return k(this.hass.language)}willUpdate(e){if(e.has("cmis"))for(let s of this.cmis)this._nodes[s.entry_id]||(this._open=new Set(this._open).add(s.entry_id),this._loadNodes(s.entry_id))}async _load(e,s){s({loading:!0});try{s({loading:!1,items:await e()})}catch(r){s({loading:!1,error:w(this._t,r)})}}_loadNodes(e){return this._load(()=>He(this.hass,e),s=>{this._nodes={...this._nodes,[e]:s}})}_toggle(e){let s=new Set(this._open),r=!s.delete(e);return r&&s.add(e),this._open=s,r}_select(e){this.dispatchEvent(new CustomEvent("select-item",{detail:e,composed:!0}))}_nodeClicked(e,s){this._select({kind:"node",entryId:e,node:s});let r=`${e}/${s.node}`;s.supported&&this._toggle(r)&&!this._groups[r]&&this._load(()=>Me(this.hass,e,s.node),i=>{this._groups={...this._groups,[r]:i}})}_groupClicked(e,s,r){let i=`${e}/${s}/${r.key}`;r.implemented&&this._toggle(i)&&this._load(()=>Oe(this.hass,e,s,r.key),a=>{this._objects={...this._objects,[i]:a}})}reloadNode(e,s){let r=`${e}/${s}`,i=a=>Object.fromEntries(Object.entries(a).filter(([o])=>o!==r&&!o.startsWith(`${r}/`)));this._groups=i(this._groups),this._objects=i(this._objects),this._open=new Set([...this._open].filter(a=>a!==r&&!a.startsWith(`${r}/`))),this._loadNodes(e)}_status(e,s){return!e||e.loading?l`<div class="status muted small">
        ${this._t("common.loading")}
      </div>`:e.error?l`<div class="status error small">${e.error}</div>`:e.items?.length?p:l`<div class="status muted small">${s}</div>`}_caret(e,s=!0){return l`<span class="caret" aria-hidden="true"
      >${s?e?"\u25BE":"\u25B8":""}</span
    >`}_renderObject(e,s,r,i){let a=this.selection,o=a?.kind==="object"&&a.entryId===e&&a.node===s&&a.group===r&&a.instance===i.instance;return l`<li>
      <button
        class="item depth3 ${o?"selected":""}"
        aria-current=${o?"true":"false"}
        @click=${()=>this._select({kind:"object",entryId:e,node:s,group:r,instance:i.instance})}
      >
        ${this._caret(!1,!1)}
        <span class="name">${i.instance}: ${i.name}</span>
        <span class="value muted small">${i.values.join(" \xB7 ")}</span>
      </button>
    </li>`}_renderGroup(e,s,r){let i=`${e}/${s}/${r.key}`,a=this._open.has(i),o=this._objects[i];return l`<li>
      <button
        class="item depth2"
        ?disabled=${!r.implemented}
        aria-expanded=${a?"true":"false"}
        @click=${()=>this._groupClicked(e,s,r)}
      >
        ${this._caret(a,r.implemented)}
        <span class="name">${r.label}</span>
        ${r.implemented?p:l`<span class="chip">${this._t("tree.later")}</span>`}
      </button>
      ${a?l`${this._status(o,this._t("tree.no_objects"))}
            <ul>
              ${o?.items?.map(d=>this._renderObject(e,s,r.key,d))}
            </ul>`:p}
    </li>`}_renderNode(e,s){let r=this._t,i=`${e}/${s.node}`,a=this._open.has(i),o=this._groups[i],d=this.selection?.kind==="node"&&this.selection.entryId===e&&this.selection.node.node===s.node;return l`<li>
      <button
        class="item depth1 ${d?"selected":""}"
        aria-expanded=${a?"true":"false"}
        @click=${()=>this._nodeClicked(e,s)}
      >
        ${this._caret(a,s.supported)}
        <span class="name">${r("tree.can_id",{node:s.node})} · ${s.type}</span>
        <span class="value muted small">
          ${s.version?`v${s.version}`:""}
          ${s.serial?` \xB7 ${s.serial}`:""}
          ${s.supported?"":r("tree.no_menu")}
        </span>
        ${s.changed?l`<span class="chip warning">${r("tree.changed")}</span>`:p}
      </button>
      ${a?l`${this._status(o,r("common.none"))}
            <ul>
              ${o?.items?.map(h=>this._renderGroup(e,s.node,h))}
            </ul>`:p}
    </li>`}_renderCmi(e){let s=this._t,r=this._open.has(e.entry_id),i=this._nodes[e.entry_id];return l`<li>
      <button
        class="item depth0"
        aria-expanded=${r?"true":"false"}
        @click=${()=>this._toggle(e.entry_id)}
      >
        ${this._caret(r)}
        <span class="name cmi">${e.title}</span>
        ${e.state==="loaded"?p:l`<span class="chip warning">${s("cmi.not_loaded")}</span>`}
      </button>
      ${r?l`${this._status(i,s("tree.no_devices"))}
            <ul>
              ${i?.items?.map(a=>this._renderNode(e.entry_id,a))}
            </ul>`:p}
    </li>`}render(){return l`<ul class="root">
      ${this.cmis.map(e=>this._renderCmi(e))}
    </ul>`}};A.styles=[j,$`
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
        .status {
          padding-left: 32px;
        }
      }
    `],c([u({attribute:!1})],A.prototype,"hass",2),c([u({attribute:!1})],A.prototype,"cmis",2),c([u({attribute:!1})],A.prototype,"selection",2),c([g()],A.prototype,"_open",2),c([g()],A.prototype,"_nodes",2),c([g()],A.prototype,"_groups",2),c([g()],A.prototype,"_objects",2);customElements.get("ta-cmi-tree-view")||customElements.define("ta-cmi-tree-view",A);var x=class extends f{constructor(){super(...arguments);this.narrow=!1;this._tab="devices";this._cmis=null;this._pages={};this._selection=null;this._error="";this._store=new te(()=>this.hass,()=>{this._pages=this._store.pages})}get _t(){return k(this.hass.language)}firstUpdated(){this._load()}async _load(){try{this._cmis=await Re(this.hass),await Promise.all(this._cmis.map(e=>this._store.load(e.entry_id)))}catch(e){this._error=w(this._t,e)}}_nodeRefreshed(e){this._tree?.reloadNode(e.detail.entryId,e.detail.node)}_renderDetails(){let e=this._selection;return e?e.kind==="node"?l`<ta-cmi-node-details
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
          @select-item=${s=>{this._selection=s.detail}}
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
        ${this._error?l`<div class="error">${this._error}</div>`:p}
        ${this._renderContent()}
      </main>
    `}};x.styles=[j,$`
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
    `],c([u({attribute:!1})],x.prototype,"hass",2),c([u({type:Boolean})],x.prototype,"narrow",2),c([g()],x.prototype,"_tab",2),c([g()],x.prototype,"_cmis",2),c([g()],x.prototype,"_pages",2),c([g()],x.prototype,"_selection",2),c([g()],x.prototype,"_error",2),c([Ne("ta-cmi-tree-view")],x.prototype,"_tree",2);customElements.get("ta-cmi-panel")||customElements.define("ta-cmi-panel",x);
