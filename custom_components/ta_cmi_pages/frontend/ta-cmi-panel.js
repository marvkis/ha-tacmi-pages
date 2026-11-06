var Ve=Object.defineProperty;var Fe=Object.getOwnPropertyDescriptor;var p=(n,t,e,s)=>{for(var i=s>1?void 0:s?Fe(t,e):t,r=n.length-1,a;r>=0;r--)(a=n[r])&&(i=(s?a(t,e,i):a(i))||i);return s&&i&&Ve(t,e,i),i};var J=globalThis,X=J.ShadowRoot&&(J.ShadyCSS===void 0||J.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,se=Symbol(),_e=new WeakMap,q=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==se)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(X&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=_e.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&_e.set(e,t))}return t}toString(){return this.cssText}},ve=n=>new q(typeof n=="string"?n:n+"",void 0,se),$=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((s,i,r)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+n[r+1],n[0]);return new q(e,n,se)},fe=(n,t)=>{if(X)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=J.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,n.appendChild(s)}},ie=X?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return ve(e)})(n):n;var{is:Ze,defineProperty:Je,getOwnPropertyDescriptor:Xe,getOwnPropertyNames:Qe,getOwnPropertySymbols:Ye,getPrototypeOf:et}=Object,Q=globalThis,be=Q.trustedTypes,tt=be?be.emptyScript:"",st=Q.reactiveElementPolyfillSupport,z=(n,t)=>n,B={toAttribute(n,t){switch(t){case Boolean:n=n?tt:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},Y=(n,t)=>!Ze(n,t),$e={attribute:!0,type:String,converter:B,reflect:!1,useDefault:!1,hasChanged:Y};Symbol.metadata??=Symbol("metadata"),Q.litPropertyMetadata??=new WeakMap;var C=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=$e){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Je(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:r}=Xe(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:i,set(a){let o=i?.call(this);r?.call(this,a),this.requestUpdate(t,o,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??$e}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let t=et(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let e=this.properties,s=[...Qe(e),...Ye(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(ie(i))}else t!==void 0&&e.push(ie(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return fe(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:B).toAttribute(e,s.type);this._$Em=t,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:B;this._$Em=i;let o=a.fromAttribute(e,r.type);this[i]=o??this._$Ej?.get(i)??o,this._$Em=null}}requestUpdate(t,e,s,i=!1,r){if(t!==void 0){let a=this.constructor;if(i===!1&&(r=this[t]),s??=a.getPropertyOptions(t),!((s.hasChanged??Y)(r,e)||s.useDefault&&s.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:r},a){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:a}=r,o=this[i];a!==!0||this._$AL.has(i)||o===void 0||this.C(i,void 0,r,o)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[z("elementProperties")]=new Map,C[z("finalized")]=new Map,st?.({ReactiveElement:C}),(Q.reactiveElementVersions??=[]).push("2.1.2");var ce=globalThis,ye=n=>n,ee=ce.trustedTypes,xe=ee?ee.createPolicy("lit-html",{createHTML:n=>n}):void 0,Ce="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,ke="?"+N,it=`<${ke}>`,O=document,G=()=>O.createComment(""),K=n=>n===null||typeof n!="object"&&typeof n!="function",pe=Array.isArray,rt=n=>pe(n)||typeof n?.[Symbol.iterator]=="function",re=`[ 	
\f\r]`,W=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,we=/-->/g,Ae=/>/g,R=RegExp(`>|${re}(?:([^\\s"'>=/]+)(${re}*=${re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Pe=/'/g,Ee=/"/g,je=/^(?:script|style|textarea|title)$/i,he=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),l=he(1),ue=he(2),wt=he(3),D=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),Se=new WeakMap,M=O.createTreeWalker(O,129);function Te(n,t){if(!pe(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return xe!==void 0?xe.createHTML(t):t}var nt=(n,t)=>{let e=n.length-1,s=[],i,r=t===2?"<svg>":t===3?"<math>":"",a=W;for(let o=0;o<e;o++){let d=n[o],h,v,m=-1,S=0;for(;S<d.length&&(a.lastIndex=S,v=a.exec(d),v!==null);)S=a.lastIndex,a===W?v[1]==="!--"?a=we:v[1]!==void 0?a=Ae:v[2]!==void 0?(je.test(v[2])&&(i=RegExp("</"+v[2],"g")),a=R):v[3]!==void 0&&(a=R):a===R?v[0]===">"?(a=i??W,m=-1):v[1]===void 0?m=-2:(m=a.lastIndex-v[2].length,h=v[1],a=v[3]===void 0?R:v[3]==='"'?Ee:Pe):a===Ee||a===Pe?a=R:a===we||a===Ae?a=W:(a=R,i=void 0);let T=a===R&&n[o+1].startsWith("/>")?" ":"";r+=a===W?d+it:m>=0?(s.push(h),d.slice(0,m)+Ce+d.slice(m)+N+T):d+N+(m===-2?o:T)}return[Te(n,r+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},V=class n{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let r=0,a=0,o=t.length-1,d=this.parts,[h,v]=nt(t,e);if(this.el=n.createElement(h,s),M.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(i=M.nextNode())!==null&&d.length<o;){if(i.nodeType===1){if(i.hasAttributes())for(let m of i.getAttributeNames())if(m.endsWith(Ce)){let S=v[a++],T=i.getAttribute(m).split(N),Z=/([.?@])?(.*)/.exec(S);d.push({type:1,index:r,name:Z[2],strings:T,ctor:Z[1]==="."?ae:Z[1]==="?"?oe:Z[1]==="@"?le:I}),i.removeAttribute(m)}else m.startsWith(N)&&(d.push({type:6,index:r}),i.removeAttribute(m));if(je.test(i.tagName)){let m=i.textContent.split(N),S=m.length-1;if(S>0){i.textContent=ee?ee.emptyScript:"";for(let T=0;T<S;T++)i.append(m[T],G()),M.nextNode(),d.push({type:2,index:++r});i.append(m[S],G())}}}else if(i.nodeType===8)if(i.data===ke)d.push({type:2,index:r});else{let m=-1;for(;(m=i.data.indexOf(N,m+1))!==-1;)d.push({type:7,index:r}),m+=N.length-1}r++}}static createElement(t,e){let s=O.createElement("template");return s.innerHTML=t,s}};function U(n,t,e=n,s){if(t===D)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,r=K(t)?void 0:t._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(n),i._$AT(n,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=U(n,i._$AS(n,t.values),i,s)),t}var ne=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??O).importNode(e,!0);M.currentNode=i;let r=M.nextNode(),a=0,o=0,d=s[0];for(;d!==void 0;){if(a===d.index){let h;d.type===2?h=new F(r,r.nextSibling,this,t):d.type===1?h=new d.ctor(r,d.name,d.strings,this,t):d.type===6&&(h=new de(r,this,t)),this._$AV.push(h),d=s[++o]}a!==d?.index&&(r=M.nextNode(),a++)}return M.currentNode=O,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},F=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=U(this,t,e),K(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==D&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):rt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&K(this._$AH)?this._$AA.nextSibling.data=t:this.T(O.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=V.createElement(Te(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let r=new ne(i,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=Se.get(t.strings);return e===void 0&&Se.set(t.strings,e=new V(t)),e}k(t){pe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let r of t)i===e.length?e.push(s=new n(this.O(G()),this.O(G()),this,this.options)):s=e[i],s._$AI(r),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=ye(t).nextSibling;ye(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,r){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(t,e=this,s,i){let r=this.strings,a=!1;if(r===void 0)t=U(this,t,e,0),a=!K(t)||t!==this._$AH&&t!==D,a&&(this._$AH=t);else{let o=t,d,h;for(t=r[0],d=0;d<r.length-1;d++)h=U(this,o[s+d],e,d),h===D&&(h=this._$AH[d]),a||=!K(h)||h!==this._$AH[d],h===c?t=c:t!==c&&(t+=(h??"")+r[d+1]),this._$AH[d]=h}a&&!i&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ae=class extends I{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}},oe=class extends I{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}},le=class extends I{constructor(t,e,s,i,r){super(t,e,s,i,r),this.type=5}_$AI(t,e=this){if((t=U(this,t,e,0)??c)===D)return;let s=this._$AH,i=t===c&&s!==c||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==c&&(s===c||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},de=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){U(this,t)}};var at=ce.litHtmlPolyfillSupport;at?.(V,F),(ce.litHtmlVersions??=[]).push("3.3.3");var Ne=(n,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let r=e?.renderBefore??null;s._$litPart$=i=new F(t.insertBefore(G(),r),r,void 0,e??{})}return i._$AI(n),i};var ge=globalThis,f=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ne(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return D}};f._$litElement$=!0,f.finalized=!0,ge.litElementHydrateSupport?.({LitElement:f});var ot=ge.litElementPolyfillSupport;ot?.({LitElement:f});(ge.litElementVersions??=[]).push("4.2.2");var lt={attribute:!0,type:String,converter:B,reflect:!1,hasChanged:Y},dt=(n=lt,t,e)=>{let{kind:s,metadata:i}=e,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),s==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(e.name,n),s==="accessor"){let{name:a}=e;return{set(o){let d=t.get.call(this);t.set.call(this,o),this.requestUpdate(a,d,n,!0,o)},init(o){return o!==void 0&&this.C(a,void 0,n,o),o}}}if(s==="setter"){let{name:a}=e;return function(o){let d=this[a];t.call(this,o),this.requestUpdate(a,d,n,!0,o)}}throw Error("Unsupported decorator location: "+s)};function u(n){return(t,e)=>typeof e=="object"?dt(n,t,e):((s,i,r)=>{let a=i.hasOwnProperty(r);return i.constructor.createProperty(r,s),a?Object.getOwnPropertyDescriptor(i,r):void 0})(n,t,e)}function g(n){return u({...n,state:!0,attribute:!1})}var L=(n,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(n,t,e),e);function He(n,t){return(e,s,i)=>{let r=a=>a.renderRoot?.querySelector(n)??null;if(t){let{get:a,set:o}=typeof s=="object"?e:i??(()=>{let d=Symbol();return{get(){return this[d]},set(h){this[d]=h}}})();return L(e,s,{get(){let d=a.call(this);return d===void 0&&(d=r(this),(d!==null||this.hasUpdated)&&o.call(this,d)),d}})}return L(e,s,{get(){return r(this)}})}}var ct="ta_cmi_pages";function y(n,t,e={}){return n.callWS({type:`${ct}/${t}`,...e})}var Re=n=>y(n,"list_cmis"),Me=(n,t)=>y(n,"get_nodes",{entry_id:t}),Oe=(n,t,e)=>y(n,"get_groups",{entry_id:t,node:e}),De=(n,t,e,s)=>y(n,"get_objects",{entry_id:t,node:e,group:s}),Le=(n,t,e,s,i,r=!1)=>y(n,"get_details",{entry_id:t,node:e,group:s,instance:i,refresh:r}),Ue=(n,t,e)=>y(n,"refresh",{entry_id:t,node:e}),Ie=(n,t,e,s,i)=>y(n,"set_credentials",{entry_id:t,node:e,level:s,password:i}),qe=(n,t)=>y(n,"list_pages",{entry_id:t}),me=(n,t,e,s)=>y(n,"save_draft",{entry_id:t,page:e,...s}),ze=(n,t,e)=>y(n,"discard_draft",{entry_id:t,page:e}),Be=(n,t,e)=>y(n,"publish_page",{entry_id:t,page:e}),We=(n,t,e)=>y(n,"delete_page",{entry_id:t,page:e});function b(n){return n.draft??{title:n.title,scan_interval:n.scan_interval,objects:n.objects}}function H(n,t){return n.node===t.node&&n.object_class===t.object_class&&n.instance===t.instance&&n.point===t.point}var Ge={"tab.devices":"Devices","tab.pages":"API pages","common.loading":"Loading\u2026","common.refresh":"Read again","common.none":"None","common.cancel":"Cancel","cmi.not_loaded":"Not loaded","cmi.empty":"No C.M.I. is configured yet. Add one under Settings \u2192 Devices & services.","tree.can_id":"CAN {node}","tree.no_menu":"No x2 menu, not supported","tree.changed":"Configuration changed, read again","tree.later":"Later","tree.no_objects":"No used objects","tree.no_devices":"No devices found on the CAN bus","tree.select":"Select a device or an object in the tree.","tree.pair":"Output pair","details.summary":"Summary","details.settings":"All settings","details.values":"Values","details.no_value":"The current value is not available here","details.export":"Export","details.choose_page":"Choose a page\u2026","details.remove":"Remove from \u201C{page}\u201D","details.create_page":"Create page","details.new_page":"New page","details.new_page_name":"Name of the new page","details.writable":"Changeable","details.writable_hint":"Allows Home Assistant to change this value on the controller.","details.draft_hint":"Unpublished changes are waiting under API pages.","node.title":"Device","node.type":"Type","node.version":"Version","node.serial":"Serial number","node.credentials":"User level passwords","node.credentials_hint":"Optional. They give access to the settings pages of the controller. User level \u201CAnwender\u201D has no password. Stored unencrypted in Home Assistant.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Stored","node.save":"Check and save","node.remove":"Remove","node.refresh":"Read device again","pages.new":"New page","pages.designer":"TA-Designer page, read only","pages.generated":"Generated page","pages.draft":"Unpublished changes","pages.not_published":"Not published yet","pages.id":"Page ID {id}","pages.title":"Name","pages.interval":"Poll interval (seconds)","pages.objects":"Values","pages.no_objects":"No values yet. Add them from the Devices tab.","pages.description":"Name in Home Assistant","pages.publish":"Publish","pages.republish":"Upload again","pages.discard":"Discard changes","pages.delete":"Delete","pages.remove_object":"Remove","pages.confirm_delete":"Delete page \u201C{title}\u201D including its file on the C.M.I. and its entities?","pages.confirm_discard":"Discard the unpublished changes of \u201C{title}\u201D?","pages.published":"Published as page {id}.","pages.warnings":"The C.M.I. does not deliver these values: {keys}","pages.default_name":"New page","error.cannot_connect":"The C.M.I. cannot be reached.","error.auth_failed":"The C.M.I. rejected the login.","error.invalid_password":"The controller did not accept this password.","error.login_required":"This page needs a stored password.","error.not_found":"This item no longer exists. Read the device again.","error.foreign_page":"The file on the C.M.I. was not generated here, so it was not overwritten.","error.no_objects":"A page needs at least one value.","error.no_free_page_id":"There is no free page ID left.","error.page_unreadable":"The uploaded page delivers no values, the upload was undone.","error.invalid_object":"A value on this page is not valid.","error.invalid_title":"The page needs a name.","field.type":"Type","field.variable":"Measured variable","field.sensor":"Sensor","field.manual_by":"Manual mode changeable by","point.input.value":"Measured value","point.output.mode":"Mode","point.output.state":"Switching state","point.output.value":"Value","point.output.hours_total":"Operating hours","point.output.hours_today":"Operating hours today"},pt={"tab.devices":"Ger\xE4te","tab.pages":"API-Pages","common.loading":"Wird geladen\u2026","common.refresh":"Neu einlesen","common.none":"Keine","common.cancel":"Abbrechen","cmi.not_loaded":"Nicht geladen","cmi.empty":"Es ist noch keine C.M.I. eingerichtet. F\xFCge sie unter Einstellungen \u2192 Ger\xE4te & Dienste hinzu.","tree.can_id":"CAN {node}","tree.no_menu":"Kein x2-Men\xFC, nicht unterst\xFCtzt","tree.changed":"Konfiguration ge\xE4ndert, neu einlesen","tree.later":"Sp\xE4ter","tree.no_objects":"Keine benutzten Objekte","tree.no_devices":"Keine Ger\xE4te am CAN-Bus gefunden","tree.select":"W\xE4hle im Baum ein Ger\xE4t oder ein Objekt aus.","tree.pair":"Ausgangspaar","details.summary":"Zusammenfassung","details.settings":"Alle Einstellungen","details.values":"Werte","details.no_value":"Der aktuelle Wert ist hier nicht verf\xFCgbar","details.export":"Exportieren","details.choose_page":"Page ausw\xE4hlen\u2026","details.remove":"Von \u201E{page}\u201C entfernen","details.create_page":"Page anlegen","details.new_page":"Neue Page","details.new_page_name":"Name der neuen Page","details.writable":"\xC4nderbar","details.writable_hint":"Erlaubt Home Assistant, diesen Wert am Regler zu \xE4ndern.","details.draft_hint":"Unver\xF6ffentlichte \xC4nderungen warten unter API-Pages.","node.title":"Ger\xE4t","node.type":"Typ","node.version":"Version","node.serial":"Seriennummer","node.credentials":"Passw\xF6rter der Benutzerebenen","node.credentials_hint":"Optional. Sie geben Zugriff auf die Einstellungsseiten des Reglers. Die Ebene \u201EAnwender\u201C hat kein Passwort. Die Speicherung in Home Assistant erfolgt unverschl\xFCsselt.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Hinterlegt","node.save":"Pr\xFCfen und speichern","node.remove":"Entfernen","node.refresh":"Ger\xE4t neu einlesen","pages.new":"Neue Page","pages.designer":"TA-Designer-Page, nur lesbar","pages.generated":"Erzeugte Page","pages.draft":"Unver\xF6ffentlichte \xC4nderungen","pages.not_published":"Noch nicht ver\xF6ffentlicht","pages.id":"Page-ID {id}","pages.title":"Name","pages.interval":"Abfrageintervall (Sekunden)","pages.objects":"Werte","pages.no_objects":"Noch keine Werte. F\xFCge sie im Tab Ger\xE4te hinzu.","pages.description":"Name in Home Assistant","pages.publish":"Ver\xF6ffentlichen","pages.republish":"Erneut hochladen","pages.discard":"\xC4nderungen verwerfen","pages.delete":"L\xF6schen","pages.remove_object":"Entfernen","pages.confirm_delete":"Page \u201E{title}\u201C samt Datei auf der C.M.I. und Entit\xE4ten l\xF6schen?","pages.confirm_discard":"Unver\xF6ffentlichte \xC4nderungen von \u201E{title}\u201C verwerfen?","pages.published":"Als Page {id} ver\xF6ffentlicht.","pages.warnings":"Diese Werte liefert die C.M.I. nicht: {keys}","pages.default_name":"Neue Page","error.cannot_connect":"Die C.M.I. ist nicht erreichbar.","error.auth_failed":"Die C.M.I. hat die Anmeldung abgelehnt.","error.invalid_password":"Der Regler hat dieses Passwort nicht akzeptiert.","error.login_required":"Diese Seite braucht ein hinterlegtes Passwort.","error.not_found":"Dieser Eintrag existiert nicht mehr. Lies das Ger\xE4t neu ein.","error.foreign_page":"Die Datei auf der C.M.I. wurde nicht hier erzeugt und deshalb nicht \xFCberschrieben.","error.no_objects":"Eine Page braucht mindestens einen Wert.","error.no_free_page_id":"Es ist keine Page-ID mehr frei.","error.page_unreadable":"Die hochgeladene Page liefert keine Werte, der Upload wurde r\xFCckg\xE4ngig gemacht.","error.invalid_object":"Ein Wert auf dieser Page ist ung\xFCltig.","error.invalid_title":"Die Page braucht einen Namen.","field.type":"Typ","field.variable":"Messgr\xF6\xDFe","field.sensor":"Sensor","field.manual_by":"Handbetrieb \xE4nderbar durch","point.input.value":"Messwert","point.output.mode":"Modus","point.output.state":"Schaltzustand","point.output.value":"Wert","point.output.hours_total":"Betriebsstunden","point.output.hours_today":"Betriebsstunden heute"};function k(n){let t=n.toLowerCase().startsWith("de")?pt:Ge;return(e,s={})=>Object.entries(s).reduce((i,[r,a])=>i.replaceAll(`{${r}}`,String(a)),t[e])}function w(n,t){let{code:e,message:s}=t,i=`error.${e}`;return i in Ge?n(i):s??String(t)}var j=$`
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
`;var ht=30,Ke="__new_page__",ut=ue`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23,12L19,8V11H10V13H19V16M1,18V6C1,4.89 1.9,4 3,4H15A2,2 0 0,1 17,6V9H15V6H3V18H15V15H17V18A2,2 0 0,1 15,20H3A2,2 0 0,1 1,18Z"/></svg>`,gt=ue`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7,13V11H17V13H7M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"/></svg>`,mt={input:"value",output:"value"},_=class extends f{constructor(){super(...arguments);this.entryId="";this.node=0;this.group="";this.instance=0;this.pages=[];this._details=null;this._error="";this._loading=!1;this._exporting=null;this._creatingPage=!1;this._newPageName=""}get _t(){return k(this.hass.language)}get _managedPages(){return this.pages.filter(e=>e.managed).sort((e,s)=>b(e).title.localeCompare(b(s).title))}willUpdate(e){["entryId","node","group","instance"].some(s=>e.has(s))&&this._load(!1)}async _load(e){let s=`${this.entryId}/${this.node}/${this.group}/${this.instance}`;this._loading=!0,this._error="",e||(this._details=null,this._closeExport());try{let i=await Le(this.hass,this.entryId,this.node,this.group,this.instance,e);s===`${this.entryId}/${this.node}/${this.group}/${this.instance}`&&(this._details=i)}catch(i){this._error=w(this._t,i)}finally{this._loading=!1}}_pointLabel(e){return this._t(`point.${this.group}.${e}`)}_description(e){let s=this._details?.name??"";return mt[this.group]===e.point?s:`${s} ${this._pointLabel(e.point)}`.trim()}_object(e){return{node:this.node,object_class:this.group,instance:this.instance,point:e.point,description:this._description(e),writable:!1}}async _edit(e,s){this._error="";try{await this.store.edit(this.entryId,e.id,i=>({objects:s(i.objects)}))}catch(i){this._error=w(this._t,i)}}_addToPage(e,s){let i=this._object(s);this._closeExport(),this._edit(e,r=>[...r.filter(a=>!H(a,i)),i])}_removeFromPage(e,s){let i=this._object(s);this._edit(e,r=>r.filter(a=>!H(a,i)))}_toggleWritable(e,s,i){let r=this._object(s);this._edit(e,a=>a.map(o=>H(o,r)?{...o,writable:i}:o))}async _createPage(e){this._error="";try{await this.store.create(this.entryId,{title:this._newPageName,scan_interval:ht,objects:[this._object(e)]}),this._closeExport()}catch(s){this._error=w(this._t,s)}}_closeExport(){this._exporting=null,this._creatingPage=!1,this._newPageName=""}_renderLink(e,s,i){let r=this._t,a=b(e).title;return l`<li class="link">
      <span class="page-title">${a}</span>
      ${s.changeable?l`<label class="check small" title=${r("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${i.writable}
              @change=${o=>this._toggleWritable(e,s,o.target.checked)}
            />
            ${r("details.writable")}
          </label>`:c}
      <button
        class="icon danger"
        title=${r("details.remove",{page:a})}
        aria-label=${r("details.remove",{page:a})}
        @click=${()=>this._removeFromPage(e,s)}
      >
        ${gt}
      </button>
    </li>`}_renderExportButton(e,s){let i=this._t,r=this._exporting===e.point;return l`<button
      class="icon"
      title=${i("details.export")}
      aria-label=${i("details.export")}
      aria-expanded=${r?"true":"false"}
      @click=${()=>{this._closeExport(),r||(this._exporting=e.point,this._creatingPage=!s.length)}}
    >
      ${ut}
    </button>`}_renderExportForm(e,s){let i=this._t,r=l`<button type="button" @click=${this._closeExport}>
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
        @change=${a=>{let o=a.target.value,d=s.find(h=>h.id===o);d?this._addToPage(d,e):o===Ke&&(this._creatingPage=!0)}}
      >
        <option value="" selected disabled>${i("details.choose_page")}</option>
        ${s.map(a=>l`<option value=${a.id}>${b(a).title}</option>`)}
        <option value=${Ke}>+ ${i("details.new_page")}</option>
      </select>
      ${r}
    </div>`}_renderPoint(e){let s=this._t,i=this._object(e),r=this._managedPages.flatMap(o=>{let d=b(o).objects.find(h=>H(h,i));return d?[{page:o,linked:d}]:[]}),a=this._managedPages.filter(o=>!r.some(d=>d.page.id===o.id));return l`<div class="point">
      <div class="point-head">
        <span class="point-label">${this._pointLabel(e.point)}</span>
        ${e.value!==null?l`<span class="point-value">${e.value}</span>`:l`<span class="point-value muted" title=${s("details.no_value")}>–</span>`}
        ${this._renderExportButton(e,a)}
      </div>
      ${r.length?l`<ul>
            ${r.map(({page:o,linked:d})=>this._renderLink(o,e,d))}
          </ul>`:c}
      ${this._exporting===e.point?this._renderExportForm(e,a):c}
    </div>`}render(){let e=this._t,s=this._details;return this._error&&!s?l`<div class="error">${this._error}</div>`:s?l`
      <div class="row">
        <h2>${s.instance}: ${s.name}</h2>
        ${s.pair?l`<span class="chip">${e("tree.pair")}</span>`:c}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${()=>this._load(!0)}>
          ${e("common.refresh")}
        </button>
      </div>
      ${this._error?l`<div class="error">${this._error}</div>`:c}
      <h3>${e("details.summary")}</h3>
      <dl>
        ${Object.entries(s.fields).map(([i,r])=>l`<dt>${e(`field.${i}`)}</dt>
              <dd>${r??"\u2013"}</dd>`)}
      </dl>
      ${s.settings.length?l`<details>
            <summary>${e("details.settings")}</summary>
            <dl>
              ${s.settings.map(i=>l`<dt>${i.label??i.section??""}</dt>
                    <dd>${i.value}</dd>`)}
            </dl>
          </details>`:c}
      <h3>${e("details.values")}</h3>
      ${s.points.map(i=>this._renderPoint(i))}
      ${this.pages.some(i=>i.managed&&i.draft)?l`<p class="muted small">${e("details.draft_hint")}</p>`:c}
    `:l`<div class="muted">${e("common.loading")}</div>`}};_.styles=[j,$`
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
    `],p([u({attribute:!1})],_.prototype,"hass",2),p([u()],_.prototype,"entryId",2),p([u({type:Number})],_.prototype,"node",2),p([u()],_.prototype,"group",2),p([u({type:Number})],_.prototype,"instance",2),p([u({attribute:!1})],_.prototype,"pages",2),p([u({attribute:!1})],_.prototype,"store",2),p([g()],_.prototype,"_details",2),p([g()],_.prototype,"_error",2),p([g()],_.prototype,"_loading",2),p([g()],_.prototype,"_exporting",2),p([g()],_.prototype,"_creatingPage",2),p([g()],_.prototype,"_newPageName",2);var _t=["fachmann","experte"],A=class extends f{constructor(){super(...arguments);this.entryId="";this._passwords={};this._stored={fachmann:!1,experte:!1};this._errors={};this._busy=!1}get _t(){return k(this.hass.language)}willUpdate(e){e.has("node")&&(this._stored={...this.node.credentials},this._passwords={},this._errors={})}async _save(e,s){this._busy=!0,this._errors={...this._errors,[e]:void 0};try{await Ie(this.hass,this.entryId,this.node.node,e,s),this._stored={...this._stored,[e]:s!==null},this._passwords={...this._passwords,[e]:""}}catch(i){this._errors={...this._errors,[e]:w(this._t,i)}}finally{this._busy=!1}}async _refresh(){this._busy=!0;try{await Ue(this.hass,this.entryId,this.node.node),this.dispatchEvent(new CustomEvent("node-refreshed",{detail:{entryId:this.entryId,node:this.node.node},composed:!0}))}finally{this._busy=!1}}_renderLevel(e){let s=this._t,i=this._passwords[e]??"";return l`<form
      class="level"
      @submit=${r=>{r.preventDefault(),this._save(e,i)}}
    >
      <div class="row">
        <label for=${e}>${s(`node.level.${e}`)}</label>
        ${this._stored[e]?l`<span class="chip">${s("node.stored")}</span>`:c}
      </div>
      <div class="row">
        <input
          id=${e}
          type="password"
          autocomplete="off"
          .value=${i}
          @input=${r=>{this._passwords={...this._passwords,[e]:r.target.value}}}
        />
        <button ?disabled=${this._busy||!i}>${s("node.save")}</button>
        ${this._stored[e]?l`<button
              type="button"
              class="danger"
              ?disabled=${this._busy}
              @click=${()=>this._save(e,null)}
            >
              ${s("node.remove")}
            </button>`:c}
      </div>
      ${this._errors[e]?l`<div class="error small">${this._errors[e]}</div>`:c}
    </form>`}render(){let e=this._t,s=this.node;return l`
      <div class="row">
        <h2>${e("tree.can_id",{node:s.node})} · ${s.type}</h2>
        <span class="spacer"></span>
        ${s.supported?l`<button ?disabled=${this._busy} @click=${this._refresh}>
              ${e("node.refresh")}
            </button>`:c}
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
            ${_t.map(i=>this._renderLevel(i))}`:l`<p class="muted">${e("tree.no_menu")}</p>`}
    `}};A.styles=[j,$`
      .level {
        margin-top: 12px;
      }
      .level label {
        font-weight: 500;
      }
      .level .row + .row {
        margin-top: 4px;
      }
    `],p([u({attribute:!1})],A.prototype,"hass",2),p([u()],A.prototype,"entryId",2),p([u({attribute:!1})],A.prototype,"node",2),p([g()],A.prototype,"_passwords",2),p([g()],A.prototype,"_stored",2),p([g()],A.prototype,"_errors",2),p([g()],A.prototype,"_busy",2);customElements.get("ta-cmi-object-details")||customElements.define("ta-cmi-object-details",_);customElements.get("ta-cmi-node-details")||customElements.define("ta-cmi-node-details",A);var te=class{constructor(t,e){this._hass=t;this._changed=e;this.pages={};this._queue=Promise.resolve()}async _reload(t){this.pages={...this.pages,[t]:await qe(this._hass(),t)},this._changed()}_enqueue(t,e){let s=this._queue.then(async()=>{try{return await e()}finally{await this._reload(t).catch(()=>{})}});return this._queue=s.catch(()=>{}),s}load(t){return this._enqueue(t,async()=>{})}edit(t,e,s){return this._enqueue(t,async()=>{let i=this.pages[t]?.find(r=>r.id===e);if(i){let r=b(i);await me(this._hass(),t,e,{...r,...s(r)})}})}create(t,e){return this._enqueue(t,async()=>{await me(this._hass(),t,null,e)})}publish(t,e){return this._enqueue(t,()=>Be(this._hass(),t,e))}discard(t,e){return this._enqueue(t,async()=>{await ze(this._hass(),t,e)})}remove(t,e){return this._enqueue(t,async()=>{await We(this._hass(),t,e)})}};var vt=30,E=class extends f{constructor(){super(...arguments);this.cmis=[];this.pages={};this._busy=new Set;this._messages={}}get _t(){return k(this.hass.language)}async _run(e,s,{blocking:i=!0}={}){i&&(this._busy=new Set(this._busy).add(e));let{[e]:r,...a}=this._messages;this._messages=a;try{let o=await s();o&&(this._messages={...this._messages,[e]:{text:o,error:!1}})}catch(o){this._messages={...this._messages,[e]:{text:w(this._t,o),error:!0}}}finally{if(i){let o=new Set(this._busy);o.delete(e),this._busy=o}}}_save(e,s,i){this._run(s.id,async()=>{await this.store.edit(e,s.id,i)},{blocking:!1})}_new(e){this._run(e,async()=>{await this.store.create(e,{title:this._t("pages.default_name"),scan_interval:vt,objects:[]})})}_publish(e,s){this._run(s.id,async()=>{let i=await this.store.publish(e,s.id),r=this._t("pages.published",{id:i.page_id});return i.warnings.length?`${r} ${this._t("pages.warnings",{keys:i.warnings.join(", ")})}`:r})}_discard(e,s){let i=b(s).title;confirm(this._t("pages.confirm_discard",{title:i}))&&this._run(s.id,()=>this.store.discard(e,s.id))}_delete(e,s){let i=b(s).title;confirm(this._t("pages.confirm_delete",{title:i}))&&this._run(s.id,()=>this.store.remove(e,s.id))}_objectLabel(e){let s=this._t(`point.${e.object_class}.${e.point}`);return`CAN ${e.node} \xB7 ${e.object_class==="input"?"In":"Out"} ${e.instance} \xB7 ${s}`}_renderObject(e,s,i){let r=this._t,a=o=>this._save(e,s,d=>({objects:d.objects.map(h=>H(h,i)?{...h,...o}:h)}));return l`<li class="object">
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
          @click=${()=>this._save(e,s,o=>({objects:o.objects.filter(d=>!H(d,i))}))}
        >
          ${r("pages.remove_object")}
        </button>
      </div>
    </li>`}_renderManaged(e,s){let i=this._t,r=b(s),a=this._busy.has(s.id);return l`
      <div class="fields">
        <label>
          <span class="muted small">${i("pages.title")}</span>
          <input
            type="text"
            .value=${r.title}
            @change=${o=>this._save(e,s,()=>({title:o.target.value}))}
          />
        </label>
        <label>
          <span class="muted small">${i("pages.interval")}</span>
          <input
            type="number"
            min="1"
            max="300"
            .value=${String(r.scan_interval)}
            @change=${o=>this._save(e,s,()=>({scan_interval:Number(o.target.value)}))}
          />
        </label>
      </div>
      <h3>${i("pages.objects")} (${r.objects.length})</h3>
      ${r.objects.length?l`<ul>
            ${r.objects.map(o=>this._renderObject(e,s,o))}
          </ul>`:l`<p class="muted small">${i("pages.no_objects")}</p>`}
      <div class="row actions">
        <button
          class="primary"
          ?disabled=${a||!r.objects.length}
          @click=${()=>this._publish(e,s)}
        >
          ${s.draft||s.page_id===null?i("pages.publish"):i("pages.republish")}
        </button>
        ${s.draft&&s.page_id!==null?l`<button
              ?disabled=${a}
              @click=${()=>this._discard(e,s)}
            >
              ${i("pages.discard")}
            </button>`:c}
        <span class="spacer"></span>
        <button
          class="danger"
          ?disabled=${a}
          @click=${()=>this._delete(e,s)}
        >
          ${i("pages.delete")}
        </button>
      </div>
    `}_renderPage(e,s){let i=this._t,r=this._messages[s.id];return l`<section class="card page">
      <div class="row">
        <h2>${b(s).title}</h2>
        ${s.page_id!==null?l`<span class="chip">${i("pages.id",{id:s.page_id})}</span>`:l`<span class="chip warning">${i("pages.not_published")}</span>`}
        ${s.draft&&s.page_id!==null?l`<span class="chip warning">${i("pages.draft")}</span>`:c}
      </div>
      ${s.managed?this._renderManaged(e,s):l`<p class="muted small">${i("pages.designer")}</p>`}
      ${r?l`<div class=${r.error?"error":"notice"} role="status">
            ${r.text}
          </div>`:c}
    </section>`}render(){let e=this._t;return this.cmis.map(s=>{let i=this._messages[s.entry_id];return l`<div class="cmi">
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
        ${i?.error?l`<div class="error">${i.text}</div>`:c}
        ${(this.pages[s.entry_id]??[]).map(r=>this._renderPage(s.entry_id,r))}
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
    `],p([u({attribute:!1})],E.prototype,"hass",2),p([u({attribute:!1})],E.prototype,"cmis",2),p([u({attribute:!1})],E.prototype,"pages",2),p([u({attribute:!1})],E.prototype,"store",2),p([g()],E.prototype,"_busy",2),p([g()],E.prototype,"_messages",2);customElements.get("ta-cmi-pages-view")||customElements.define("ta-cmi-pages-view",E);var P=class extends f{constructor(){super(...arguments);this.cmis=[];this.selection=null;this._open=new Set;this._nodes={};this._groups={};this._objects={}}get _t(){return k(this.hass.language)}willUpdate(e){if(e.has("cmis"))for(let s of this.cmis)this._nodes[s.entry_id]||(this._open=new Set(this._open).add(s.entry_id),this._loadNodes(s.entry_id))}async _load(e,s){s({loading:!0});try{s({loading:!1,items:await e()})}catch(i){s({loading:!1,error:w(this._t,i)})}}_loadNodes(e){return this._load(()=>Me(this.hass,e),s=>{this._nodes={...this._nodes,[e]:s}})}_toggle(e){let s=new Set(this._open),i=!s.delete(e);return i&&s.add(e),this._open=s,i}_select(e){this.dispatchEvent(new CustomEvent("select-item",{detail:e,composed:!0}))}_nodeClicked(e,s){this._select({kind:"node",entryId:e,node:s});let i=`${e}/${s.node}`;s.supported&&this._toggle(i)&&!this._groups[i]&&this._load(()=>Oe(this.hass,e,s.node),r=>{this._groups={...this._groups,[i]:r}})}_groupClicked(e,s,i){let r=`${e}/${s}/${i.key}`;i.implemented&&this._toggle(r)&&this._load(()=>De(this.hass,e,s,i.key),a=>{this._objects={...this._objects,[r]:a}})}reloadNode(e,s){let i=`${e}/${s}`,r=a=>Object.fromEntries(Object.entries(a).filter(([o])=>o!==i&&!o.startsWith(`${i}/`)));this._groups=r(this._groups),this._objects=r(this._objects),this._open=new Set([...this._open].filter(a=>a!==i&&!a.startsWith(`${i}/`))),this._loadNodes(e)}_status(e,s){return!e||e.loading?l`<div class="status muted small">
        ${this._t("common.loading")}
      </div>`:e.error?l`<div class="status error small">${e.error}</div>`:e.items?.length?c:l`<div class="status muted small">${s}</div>`}_caret(e,s=!0){return l`<span class="caret" aria-hidden="true"
      >${s?e?"\u25BE":"\u25B8":""}</span
    >`}_renderObject(e,s,i,r){let a=this.selection,o=a?.kind==="object"&&a.entryId===e&&a.node===s&&a.group===i&&a.instance===r.instance;return l`<li>
      <button
        class="item depth3 ${o?"selected":""}"
        aria-current=${o?"true":"false"}
        @click=${()=>this._select({kind:"object",entryId:e,node:s,group:i,instance:r.instance})}
      >
        ${this._caret(!1,!1)}
        <span class="name">${r.instance}: ${r.name}</span>
        <span class="value muted small">${r.values.join(" \xB7 ")}</span>
      </button>
    </li>`}_renderGroup(e,s,i){let r=`${e}/${s}/${i.key}`,a=this._open.has(r),o=this._objects[r];return l`<li>
      <button
        class="item depth2"
        ?disabled=${!i.implemented}
        aria-expanded=${a?"true":"false"}
        @click=${()=>this._groupClicked(e,s,i)}
      >
        ${this._caret(a,i.implemented)}
        <span class="name">${i.label}</span>
        ${i.implemented?c:l`<span class="chip">${this._t("tree.later")}</span>`}
      </button>
      ${a?l`${this._status(o,this._t("tree.no_objects"))}
            <ul>
              ${o?.items?.map(d=>this._renderObject(e,s,i.key,d))}
            </ul>`:c}
    </li>`}_renderNode(e,s){let i=this._t,r=`${e}/${s.node}`,a=this._open.has(r),o=this._groups[r],d=this.selection?.kind==="node"&&this.selection.entryId===e&&this.selection.node.node===s.node;return l`<li>
      <button
        class="item depth1 ${d?"selected":""}"
        aria-expanded=${a?"true":"false"}
        @click=${()=>this._nodeClicked(e,s)}
      >
        ${this._caret(a,s.supported)}
        <span class="name">${i("tree.can_id",{node:s.node})} · ${s.type}</span>
        <span class="value muted small">
          ${s.version?`v${s.version}`:""}
          ${s.serial?` \xB7 ${s.serial}`:""}
          ${s.supported?"":i("tree.no_menu")}
        </span>
        ${s.changed?l`<span class="chip warning">${i("tree.changed")}</span>`:c}
      </button>
      ${a?l`${this._status(o,i("common.none"))}
            <ul>
              ${o?.items?.map(h=>this._renderGroup(e,s.node,h))}
            </ul>`:c}
    </li>`}_renderCmi(e){let s=this._t,i=this._open.has(e.entry_id),r=this._nodes[e.entry_id];return l`<li>
      <button
        class="item depth0"
        aria-expanded=${i?"true":"false"}
        @click=${()=>this._toggle(e.entry_id)}
      >
        ${this._caret(i)}
        <span class="name cmi">${e.title}</span>
        ${e.state==="loaded"?c:l`<span class="chip warning">${s("cmi.not_loaded")}</span>`}
      </button>
      ${i?l`${this._status(r,s("tree.no_devices"))}
            <ul>
              ${r?.items?.map(a=>this._renderNode(e.entry_id,a))}
            </ul>`:c}
    </li>`}render(){return l`<ul class="root">
      ${this.cmis.map(e=>this._renderCmi(e))}
    </ul>`}};P.styles=[j,$`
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
    `],p([u({attribute:!1})],P.prototype,"hass",2),p([u({attribute:!1})],P.prototype,"cmis",2),p([u({attribute:!1})],P.prototype,"selection",2),p([g()],P.prototype,"_open",2),p([g()],P.prototype,"_nodes",2),p([g()],P.prototype,"_groups",2),p([g()],P.prototype,"_objects",2);customElements.get("ta-cmi-tree-view")||customElements.define("ta-cmi-tree-view",P);var x=class extends f{constructor(){super(...arguments);this.narrow=!1;this._tab="devices";this._cmis=null;this._pages={};this._selection=null;this._error="";this._store=new te(()=>this.hass,()=>{this._pages=this._store.pages})}get _t(){return k(this.hass.language)}firstUpdated(){this._load()}async _load(){try{this._cmis=await Re(this.hass),await Promise.all(this._cmis.map(e=>this._store.load(e.entry_id)))}catch(e){this._error=w(this._t,e)}}_nodeRefreshed(e){this._tree?.reloadNode(e.detail.entryId,e.detail.node)}_renderDetails(){let e=this._selection;return e?e.kind==="node"?l`<ta-cmi-node-details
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
        ${this._error?l`<div class="error">${this._error}</div>`:c}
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
    `],p([u({attribute:!1})],x.prototype,"hass",2),p([u({type:Boolean})],x.prototype,"narrow",2),p([g()],x.prototype,"_tab",2),p([g()],x.prototype,"_cmis",2),p([g()],x.prototype,"_pages",2),p([g()],x.prototype,"_selection",2),p([g()],x.prototype,"_error",2),p([He("ta-cmi-tree-view")],x.prototype,"_tree",2);customElements.get("ta-cmi-panel")||customElements.define("ta-cmi-panel",x);
