var it=Object.defineProperty;var rt=Object.getOwnPropertyDescriptor;var h=(a,i,e,t)=>{for(var s=t>1?void 0:t?rt(i,e):i,r=a.length-1,n;r>=0;r--)(n=a[r])&&(s=(t?n(i,e,s):n(s))||s);return t&&s&&it(i,e,s),s};var Y=globalThis,ee=Y.ShadowRoot&&(Y.ShadyCSS===void 0||Y.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,oe=Symbol(),we=new WeakMap,W=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==oe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(ee&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=we.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&we.set(e,i))}return i}toString(){return this.cssText}},Ee=a=>new W(typeof a=="string"?a:a+"",void 0,oe),A=(a,...i)=>{let e=a.length===1?a[0]:i.reduce((t,s,r)=>t+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+a[r+1],a[0]);return new W(e,a,oe)},Ae=(a,i)=>{if(ee)a.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),s=Y.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,a.appendChild(t)}},le=ee?a=>a:a=>a instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return Ee(e)})(a):a;var{is:nt,defineProperty:at,getOwnPropertyDescriptor:ot,getOwnPropertyNames:lt,getOwnPropertySymbols:dt,getPrototypeOf:ct}=Object,te=globalThis,Pe=te.trustedTypes,pt=Pe?Pe.emptyScript:"",ht=te.reactiveElementPolyfillSupport,B=(a,i)=>a,G={toAttribute(a,i){switch(i){case Boolean:a=a?pt:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,i){let e=a;switch(i){case Boolean:e=a!==null;break;case Number:e=a===null?null:Number(a);break;case Object:case Array:try{e=JSON.parse(a)}catch{e=null}}return e}},se=(a,i)=>!nt(a,i),Se={attribute:!0,type:String,converter:G,reflect:!1,useDefault:!1,hasChanged:se};Symbol.metadata??=Symbol("metadata"),te.litPropertyMetadata??=new WeakMap;var j=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=Se){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&at(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){let{get:s,set:r}=ot(this.prototype,i)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let o=s?.call(this);r?.call(this,n),this.requestUpdate(i,o,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Se}static _$Ei(){if(this.hasOwnProperty(B("elementProperties")))return;let i=ct(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(B("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(B("properties"))){let e=this.properties,t=[...lt(e),...dt(e)];for(let s of t)this.createProperty(s,e[s])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let s of t)e.unshift(le(s))}else i!==void 0&&e.push(le(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ae(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:G).toAttribute(e,t.type);this._$Em=i,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(i,e){let t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let r=t.getPropertyOptions(s),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:G;this._$Em=s;let o=n.fromAttribute(e,r.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(i,e,t,s=!1,r){if(i!==void 0){let n=this.constructor;if(s===!1&&(r=this[i]),t??=n.getPropertyOptions(i),!((t.hasChanged??se)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(n._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:r},n){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,n??e??this[i]),r!==!0||n!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,r]of t){let{wrapped:n}=r,o=this[s];n!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,r,o)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};j.elementStyles=[],j.shadowRootOptions={mode:"open"},j[B("elementProperties")]=new Map,j[B("finalized")]=new Map,ht?.({ReactiveElement:j}),(te.reactiveElementVersions??=[]).push("2.1.2");var me=globalThis,ke=a=>a,ie=me.trustedTypes,Ce=ie?ie.createPolicy("lit-html",{createHTML:a=>a}):void 0,He="$lit$",H=`lit$${Math.random().toFixed(9).slice(2)}$`,Me="?"+H,ut=`<${Me}>`,U=document,V=()=>U.createComment(""),X=a=>a===null||typeof a!="object"&&typeof a!="function",_e=Array.isArray,gt=a=>_e(a)||typeof a?.[Symbol.iterator]=="function",de=`[ 	
\f\r]`,K=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Te=/-->/g,je=/>/g,L=RegExp(`>|${de}(?:([^\\s"'>=/]+)(${de}*=${de}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ne=/'/g,Re=/"/g,Le=/^(?:script|style|textarea|title)$/i,fe=a=>(i,...e)=>({_$litType$:a,strings:i,values:e}),d=fe(1),be=fe(2),Ht=fe(3),F=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Oe=new WeakMap,D=U.createTreeWalker(U,129);function De(a,i){if(!_e(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ce!==void 0?Ce.createHTML(i):i}var mt=(a,i)=>{let e=a.length-1,t=[],s,r=i===2?"<svg>":i===3?"<math>":"",n=K;for(let o=0;o<e;o++){let l=a[o],c,g,u=-1,v=0;for(;v<l.length&&(n.lastIndex=v,g=n.exec(l),g!==null);)v=n.lastIndex,n===K?g[1]==="!--"?n=Te:g[1]!==void 0?n=je:g[2]!==void 0?(Le.test(g[2])&&(s=RegExp("</"+g[2],"g")),n=L):g[3]!==void 0&&(n=L):n===L?g[0]===">"?(n=s??K,u=-1):g[1]===void 0?u=-2:(u=n.lastIndex-g[2].length,c=g[1],n=g[3]===void 0?L:g[3]==='"'?Re:Ne):n===Re||n===Ne?n=L:n===Te||n===je?n=K:(n=L,s=void 0);let P=n===L&&a[o+1].startsWith("/>")?" ":"";r+=n===K?l+ut:u>=0?(t.push(c),l.slice(0,u)+He+l.slice(u)+H+P):l+H+(u===-2?o:P)}return[De(a,r+(a[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},Z=class a{constructor({strings:i,_$litType$:e},t){let s;this.parts=[];let r=0,n=0,o=i.length-1,l=this.parts,[c,g]=mt(i,e);if(this.el=a.createElement(c,t),D.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=D.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(He)){let v=g[n++],P=s.getAttribute(u).split(H),k=/([.?@])?(.*)/.exec(v);l.push({type:1,index:r,name:k[2],strings:P,ctor:k[1]==="."?pe:k[1]==="?"?he:k[1]==="@"?ue:q}),s.removeAttribute(u)}else u.startsWith(H)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(Le.test(s.tagName)){let u=s.textContent.split(H),v=u.length-1;if(v>0){s.textContent=ie?ie.emptyScript:"";for(let P=0;P<v;P++)s.append(u[P],V()),D.nextNode(),l.push({type:2,index:++r});s.append(u[v],V())}}}else if(s.nodeType===8)if(s.data===Me)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(H,u+1))!==-1;)l.push({type:7,index:r}),u+=H.length-1}r++}}static createElement(i,e){let t=U.createElement("template");return t.innerHTML=i,t}};function z(a,i,e=a,t){if(i===F)return i;let s=t!==void 0?e._$Co?.[t]:e._$Cl,r=X(i)?void 0:i._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(a),s._$AT(a,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(i=z(a,s._$AS(a,i.values),s,t)),i}var ce=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,s=(i?.creationScope??U).importNode(e,!0);D.currentNode=s;let r=D.nextNode(),n=0,o=0,l=t[0];for(;l!==void 0;){if(n===l.index){let c;l.type===2?c=new J(r,r.nextSibling,this,i):l.type===1?c=new l.ctor(r,l.name,l.strings,this,i):l.type===6&&(c=new ge(r,this,i)),this._$AV.push(c),l=t[++o]}n!==l?.index&&(r=D.nextNode(),n++)}return D.currentNode=U,s}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},J=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=z(this,i,e),X(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==F&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):gt(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&X(this._$AH)?this._$AA.nextSibling.data=i:this.T(U.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,s=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=Z.createElement(De(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new ce(s,this),n=r.u(this.options);r.p(e),this.T(n),this._$AH=r}}_$AC(i){let e=Oe.get(i.strings);return e===void 0&&Oe.set(i.strings,e=new Z(i)),e}k(i){_e(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let r of i)s===e.length?e.push(t=new a(this.O(V()),this.O(V()),this,this.options)):t=e[s],t._$AI(r),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=ke(i).nextSibling;ke(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,s,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=s,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,s){let r=this.strings,n=!1;if(r===void 0)i=z(this,i,e,0),n=!X(i)||i!==this._$AH&&i!==F,n&&(this._$AH=i);else{let o=i,l,c;for(i=r[0],l=0;l<r.length-1;l++)c=z(this,o[t+l],e,l),c===F&&(c=this._$AH[l]),n||=!X(c)||c!==this._$AH[l],c===p?i=p:i!==p&&(i+=(c??"")+r[l+1]),this._$AH[l]=c}n&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},pe=class extends q{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},he=class extends q{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},ue=class extends q{constructor(i,e,t,s,r){super(i,e,t,s,r),this.type=5}_$AI(i,e=this){if((i=z(this,i,e,0)??p)===F)return;let t=this._$AH,s=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,r=i!==p&&(t===p||s);s&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},ge=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){z(this,i)}};var _t=me.litHtmlPolyfillSupport;_t?.(Z,J),(me.litHtmlVersions??=[]).push("3.3.3");var Ue=(a,i,e)=>{let t=e?.renderBefore??i,s=t._$litPart$;if(s===void 0){let r=e?.renderBefore??null;t._$litPart$=s=new J(i.insertBefore(V(),r),r,void 0,e??{})}return s._$AI(a),s};var ve=globalThis,$=class extends j{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Ue(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};$._$litElement$=!0,$.finalized=!0,ve.litElementHydrateSupport?.({LitElement:$});var ft=ve.litElementPolyfillSupport;ft?.({LitElement:$});(ve.litElementVersions??=[]).push("4.2.2");var bt={attribute:!0,type:String,converter:G,reflect:!1,hasChanged:se},vt=(a=bt,i,e)=>{let{kind:t,metadata:s}=e,r=globalThis.litPropertyMetadata.get(s);if(r===void 0&&globalThis.litPropertyMetadata.set(s,r=new Map),t==="setter"&&((a=Object.create(a)).wrapped=!0),r.set(e.name,a),t==="accessor"){let{name:n}=e;return{set(o){let l=i.get.call(this);i.set.call(this,o),this.requestUpdate(n,l,a,!0,o)},init(o){return o!==void 0&&this.C(n,void 0,a,o),o}}}if(t==="setter"){let{name:n}=e;return function(o){let l=this[n];i.call(this,o),this.requestUpdate(n,l,a,!0,o)}}throw Error("Unsupported decorator location: "+t)};function _(a){return(i,e)=>typeof e=="object"?vt(a,i,e):((t,s,r)=>{let n=s.hasOwnProperty(r);return s.constructor.createProperty(r,t),n?Object.getOwnPropertyDescriptor(s,r):void 0})(a,i,e)}function m(a){return _({...a,state:!0,attribute:!1})}var I=(a,i,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof i!="object"&&Object.defineProperty(a,i,e),e);function Fe(a,i){return(e,t,s)=>{let r=n=>n.renderRoot?.querySelector(a)??null;if(i){let{get:n,set:o}=typeof t=="object"?e:s??(()=>{let l=Symbol();return{get(){return this[l]},set(c){this[l]=c}}})();return I(e,t,{get(){let l=n.call(this);return l===void 0&&(l=r(this),(l!==null||this.hasUpdated)&&o.call(this,l)),l}})}return I(e,t,{get(){return r(this)}})}}var $t="ta_cmi_pages";function y(a,i,e={}){return a.callWS({type:`${$t}/${i}`,...e})}var Ie=a=>y(a,"list_cmis"),ze=(a,i)=>y(a,"get_nodes",{entry_id:i}),$e=(a,i,e,t)=>y(a,"get_groups",{entry_id:i,node:e,...t?{parent:t}:{}}),re=(a,i,e,t,s=!1)=>y(a,"get_objects",{entry_id:i,node:e,group:t,cached:s}),qe=(a,i,e)=>y(a,"get_function_types",{entry_id:i,node:e}),We=(a,i,e,t,s,r,n=!1)=>y(a,"get_details",{entry_id:i,node:e,group:t,instance:s,...r?{section:r}:{},refresh:n}),Be=(a,i,e,t)=>y(a,"get_function_links",{entry_id:i,node:e,instance:t}),Ge=(a,i,e,t)=>y(a,"get_function_type",{entry_id:i,node:e,instance:t}),Ke=(a,i,e)=>y(a,"refresh",{entry_id:i,node:e}),Ve=(a,i,e,t,s)=>y(a,"set_credentials",{entry_id:i,node:e,level:t,password:s}),Xe=(a,i)=>y(a,"list_pages",{entry_id:i}),ye=(a,i,e,t)=>y(a,"save_draft",{entry_id:i,page:e,...t}),Ze=(a,i,e)=>y(a,"discard_draft",{entry_id:i,page:e}),Je=(a,i,e)=>y(a,"publish_page",{entry_id:i,page:e}),Qe=(a,i,e)=>y(a,"delete_page",{entry_id:i,page:e});function b(a){return a.draft??{title:a.title,scan_interval:a.scan_interval,objects:a.objects}}function C(a,i){return a.node===i.node&&a.object_class===i.object_class&&a.instance===i.instance&&a.point===i.point}var Ye={"tab.devices":"Devices","tab.pages":"API pages","header.publish":"Publish","header.published":"{count} page(s) published.","header.dismiss":"Dismiss","common.loading":"Loading\u2026","common.refresh":"Read again","common.none":"None","common.cancel":"Cancel","cmi.not_loaded":"Not loaded","cmi.empty":"No C.M.I. is configured yet. Add one under Settings \u2192 Devices & services.","tree.can_id":"CAN {node}","tree.no_menu":"No x2 menu, not supported","tree.changed":"Configuration changed, read again","tree.later":"Later","tree.no_objects":"No used objects","tree.no_devices":"No devices found on the CAN bus","tree.select":"Select a device or an object in the tree.","tree.pair":"Output pair","details.summary":"Summary","details.settings":"All settings","details.values":"Values","details.no_value":"The current value is not available here","details.export":"Export","details.choose_page":"Choose a page\u2026","details.remove":"Remove from \u201C{page}\u201D","details.create_page":"Create page","details.new_page":"New page","details.new_page_name":"Name of the new page","details.writable":"Changeable","details.writable_hint":"Allows Home Assistant to change this value on the controller.","details.draft_hint":"Unpublished changes are waiting under API pages.","node.title":"Device","node.type":"Type","node.version":"Version","node.serial":"Serial number","node.credentials":"User level passwords","node.credentials_hint":"Optional. They give access to the settings pages of the controller. User level \u201CAnwender\u201D has no password. Stored unencrypted in Home Assistant.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Stored","node.save":"Check and save","node.remove":"Remove","node.refresh":"Read device again","pages.new":"New page","pages.device":"Open device","pages.designer":"TA-Designer page, read only","pages.generated":"Generated page","pages.draft":"Unpublished changes","pages.not_published":"Not published yet","pages.id":"Page ID {id}","pages.title":"Name","pages.interval":"Poll interval (seconds)","pages.objects":"Values","pages.no_objects":"No values yet. Add them from the Devices tab.","pages.description":"Name in Home Assistant","pages.publish":"Publish","pages.republish":"Upload again","pages.discard":"Discard changes","pages.delete":"Delete","pages.remove_object":"Remove","pages.confirm_delete":"Delete page \u201C{title}\u201D including its file on the C.M.I. and its entities?","pages.confirm_discard":"Discard the unpublished changes of \u201C{title}\u201D?","pages.published":"Published as page {id}.","pages.warnings":"The C.M.I. does not deliver these values: {keys}","pages.default_name":"New page","error.cannot_connect":"The C.M.I. cannot be reached.","error.auth_failed":"The C.M.I. rejected the login.","error.invalid_password":"The controller did not accept this password.","error.login_required":"This needs the Fachmann or Experte password, which you can store on the device in the tree.","error.not_found":"This item no longer exists. Read the device again.","error.foreign_page":"The file on the C.M.I. was not generated here, so it was not overwritten.","error.no_objects":"A page needs at least one value.","error.no_free_page_id":"There is no free page ID left.","error.page_unreadable":"The uploaded page delivers no values, the upload was undone.","error.invalid_object":"A value on this page is not valid.","error.invalid_title":"The page needs a name.","field.type":"Type","field.variable":"Measured variable","field.sensor":"Sensor","field.manual_by":"Manual mode changeable by","field.function_type":"Function","section.inputs":"Inputs","section.parameters":"Parameters","section.outputs":"Outputs","details.empty":"No values here.","details.actions":"Actions","details.action_confirm":"\u201C{name}\u201D becomes a button in Home Assistant. The controller carries it out on a press without asking again, and some actions, such as deleting counters, cannot be undone. Export it?","tree.exported":"Exported to an API page","tree.error":"Error","on_error.label":"On error","on_error.unavailable":"Unavailable","on_error.substitute":"Substitute value","on_error.status":"Value + status","details.error":"The controller reports an error here. The value shown is probably not a current reading.","details.complete":"Add what is missing","details.edit_name":"Edit name in Home Assistant: {name}","details.partly":"Partly","schedule.days":"Days","schedule.window":"Window {number}","schedule.begin":"Begin","schedule.end":"End","schedule.program":"Program {number}","schedule.program_all":"Whole program","schedule.hint":"These are 17 values. A time program rarely changes, so a long poll interval is enough for this page.","point.function_day":"Day {number}","point.function_action":"Action {number}","point.system_value":"Field {number}","class.system":"System values","point.function_input":"Input {number}","point.function_output":"Output {number}","point.function_parameter":"Parameter {number}","class.function":"Function","field.quantity":"Quantity","field.minimum":"Minimum","field.maximum":"Maximum","field.changeable_by":"Changeable by","field.source_node":"Node","field.source":"Source","field.source_object":"Object","point.measured_value":"Measured value","point.mode":"Mode","point.state":"Switching state","point.value":"Value","point.hours_total":"Operating hours","point.hours_today":"Operating hours today","class.input":"Input","class.output":"Output","class.fixed_value":"Fixed value","class.can_analog_input":"CAN analog input","class.can_digital_input":"CAN digital input","class.can_analog_output":"CAN analog output","class.can_digital_output":"CAN digital output","class.dl_input":"DL input","class.dl_output":"DL output","class.modbus_input":"Modbus input","class.modbus_output":"Modbus output"},yt={"tab.devices":"Ger\xE4te","tab.pages":"API-Pages","header.publish":"Ver\xF6ffentlichen","header.published":"{count} Page(s) ver\xF6ffentlicht.","header.dismiss":"Schlie\xDFen","common.loading":"Wird geladen\u2026","common.refresh":"Neu einlesen","common.none":"Keine","common.cancel":"Abbrechen","cmi.not_loaded":"Nicht geladen","cmi.empty":"Es ist noch keine C.M.I. eingerichtet. F\xFCge sie unter Einstellungen \u2192 Ger\xE4te & Dienste hinzu.","tree.can_id":"CAN {node}","tree.no_menu":"Kein x2-Men\xFC, nicht unterst\xFCtzt","tree.changed":"Konfiguration ge\xE4ndert, neu einlesen","tree.later":"Sp\xE4ter","tree.no_objects":"Keine benutzten Objekte","tree.no_devices":"Keine Ger\xE4te am CAN-Bus gefunden","tree.select":"W\xE4hle im Baum ein Ger\xE4t oder ein Objekt aus.","tree.pair":"Ausgangspaar","details.summary":"Zusammenfassung","details.settings":"Alle Einstellungen","details.values":"Werte","details.no_value":"Der aktuelle Wert ist hier nicht verf\xFCgbar","details.export":"Exportieren","details.choose_page":"Page ausw\xE4hlen\u2026","details.remove":"Von \u201E{page}\u201C entfernen","details.create_page":"Page anlegen","details.new_page":"Neue Page","details.new_page_name":"Name der neuen Page","details.writable":"\xC4nderbar","details.writable_hint":"Erlaubt Home Assistant, diesen Wert am Regler zu \xE4ndern.","details.draft_hint":"Unver\xF6ffentlichte \xC4nderungen warten unter API-Pages.","node.title":"Ger\xE4t","node.type":"Typ","node.version":"Version","node.serial":"Seriennummer","node.credentials":"Passw\xF6rter der Benutzerebenen","node.credentials_hint":"Optional. Sie geben Zugriff auf die Einstellungsseiten des Reglers. Die Ebene \u201EAnwender\u201C hat kein Passwort. Die Speicherung in Home Assistant erfolgt unverschl\xFCsselt.","node.level.fachmann":"Fachmann","node.level.experte":"Experte","node.stored":"Hinterlegt","node.save":"Pr\xFCfen und speichern","node.remove":"Entfernen","node.refresh":"Ger\xE4t neu einlesen","pages.new":"Neue Page","pages.device":"Ger\xE4t \xF6ffnen","pages.designer":"TA-Designer-Page, nur lesbar","pages.generated":"Erzeugte Page","pages.draft":"Unver\xF6ffentlichte \xC4nderungen","pages.not_published":"Noch nicht ver\xF6ffentlicht","pages.id":"Page-ID {id}","pages.title":"Name","pages.interval":"Abfrageintervall (Sekunden)","pages.objects":"Werte","pages.no_objects":"Noch keine Werte. F\xFCge sie im Tab Ger\xE4te hinzu.","pages.description":"Name in Home Assistant","pages.publish":"Ver\xF6ffentlichen","pages.republish":"Erneut hochladen","pages.discard":"\xC4nderungen verwerfen","pages.delete":"L\xF6schen","pages.remove_object":"Entfernen","pages.confirm_delete":"Page \u201E{title}\u201C samt Datei auf der C.M.I. und Entit\xE4ten l\xF6schen?","pages.confirm_discard":"Unver\xF6ffentlichte \xC4nderungen von \u201E{title}\u201C verwerfen?","pages.published":"Als Page {id} ver\xF6ffentlicht.","pages.warnings":"Diese Werte liefert die C.M.I. nicht: {keys}","pages.default_name":"Neue Page","error.cannot_connect":"Die C.M.I. ist nicht erreichbar.","error.auth_failed":"Die C.M.I. hat die Anmeldung abgelehnt.","error.invalid_password":"Der Regler hat dieses Passwort nicht akzeptiert.","error.login_required":"Daf\xFCr wird das Fachmann- oder Experte-Passwort gebraucht. Du kannst es beim Ger\xE4t im Baum hinterlegen.","error.not_found":"Dieser Eintrag existiert nicht mehr. Lies das Ger\xE4t neu ein.","error.foreign_page":"Die Datei auf der C.M.I. wurde nicht hier erzeugt und deshalb nicht \xFCberschrieben.","error.no_objects":"Eine Page braucht mindestens einen Wert.","error.no_free_page_id":"Es ist keine Page-ID mehr frei.","error.page_unreadable":"Die hochgeladene Page liefert keine Werte, der Upload wurde r\xFCckg\xE4ngig gemacht.","error.invalid_object":"Ein Wert auf dieser Page ist ung\xFCltig.","error.invalid_title":"Die Page braucht einen Namen.","field.type":"Typ","field.variable":"Messgr\xF6\xDFe","field.sensor":"Sensor","field.manual_by":"Handbetrieb \xE4nderbar durch","field.function_type":"Funktion","section.inputs":"Eing\xE4nge","section.parameters":"Parameter","section.outputs":"Ausg\xE4nge","details.empty":"Hier gibt es keine Werte.","details.actions":"Aktionen","details.action_confirm":"\u201E{name}\u201C wird in Home Assistant zu einer Schaltfl\xE4che. Der Regler f\xFChrt sie beim Dr\xFCcken ohne weitere R\xFCckfrage aus, und manche Aktionen, etwa das L\xF6schen von Z\xE4hlern, lassen sich nicht r\xFCckg\xE4ngig machen. Exportieren?","tree.exported":"Auf eine API-Page exportiert","tree.error":"Fehler","on_error.label":"Bei Fehler","on_error.unavailable":"Nicht verf\xFCgbar","on_error.substitute":"Ersatzwert","on_error.status":"Wert + Status","details.error":"Der Regler meldet hier einen Fehler. Der angezeigte Wert ist vermutlich kein aktueller Messwert.","details.complete":"Fehlendes erg\xE4nzen","details.edit_name":"Name in Home Assistant bearbeiten: {name}","details.partly":"Teilweise","schedule.days":"Tage","schedule.window":"Fenster {number}","schedule.begin":"Beginn","schedule.end":"Ende","schedule.program":"Programm {number}","schedule.program_all":"Ganzes Programm","schedule.hint":"Das sind 17 Werte. Ein Zeitprogramm \xE4ndert sich selten, f\xFCr diese Page reicht ein langes Abfrageintervall.","point.function_day":"Tag {number}","point.function_action":"Aktion {number}","point.system_value":"Feld {number}","class.system":"Systemwerte","point.function_input":"Eingang {number}","point.function_output":"Ausgang {number}","point.function_parameter":"Parameter {number}","class.function":"Funktion","field.quantity":"Gr\xF6\xDFe","field.minimum":"Minimum","field.maximum":"Maximum","field.changeable_by":"\xC4nderbar durch","field.source_node":"Knoten","field.source":"Quelle","field.source_object":"Objekt","point.measured_value":"Messwert","point.mode":"Modus","point.state":"Schaltzustand","point.value":"Wert","point.hours_total":"Betriebsstunden","point.hours_today":"Betriebsstunden heute","class.input":"Eingang","class.output":"Ausgang","class.fixed_value":"Fixwert","class.can_analog_input":"CAN-Analogeingang","class.can_digital_input":"CAN-Digitaleingang","class.can_analog_output":"CAN-Analogausgang","class.can_digital_output":"CAN-Digitalausgang","class.dl_input":"DL-Eingang","class.dl_output":"DL-Ausgang","class.modbus_input":"Modbus-Eingang","class.modbus_output":"Modbus-Ausgang"};function N(a){let i=a.toLowerCase().startsWith("de")?yt:Ye;return(e,t={})=>Object.entries(t).reduce((s,[r,n])=>s.replaceAll(`{${r}}`,String(n)),i[e])}function w(a,i){let{code:e,message:t}=i,s=`error.${e}`;return s in Ye?a(s):t??String(i)}function ne(a,i,e){if(i==="system")return a("point.system_value",{number:e.slice(1)});let t=/^([iopdat])(.+)$/.exec(e);return i==="function"&&t?a({i:"point.function_input",o:"point.function_output",p:"point.function_parameter",d:"point.function_day",a:"point.function_action",t:"point.function_action"}[t[1]],{number:t[2]}):i.endsWith("input")&&e==="value"?a("point.measured_value"):a(`point.${e}`)}var R=A`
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
`;var wt=30,et="__new_page__",tt=be`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23,12L19,8V11H10V13H19V16M1,18V6C1,4.89 1.9,4 3,4H15A2,2 0 0,1 17,6V9H15V6H3V18H15V15H17V18A2,2 0 0,1 15,20H3A2,2 0 0,1 1,18Z"/></svg>`,Et=be`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7,13V11H17V13H7M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"/></svg>`,At="value",f=class extends ${constructor(){super(...arguments);this.entryId="";this.node=0;this.group="";this.instance=0;this.section=null;this.pages=[];this._details=null;this._error="";this._loading=!1;this._exporting=null;this._creatingPage=!1;this._newPageName="";this._editing=null;this._editName="";this._focused=!1}get _t(){return N(this.hass.language)}get _managedPages(){return this.pages.filter(e=>e.managed).sort((e,t)=>b(e).title.localeCompare(b(t).title))}willUpdate(e){["entryId","node","group","instance","section"].some(t=>e.has(t))&&this._load(!1)}get _requestKey(){return[this.entryId,this.node,this.group,this.instance,this.section].join("/")}async _load(e){let t=this._requestKey;this._loading=!0,this._error="",e||(this._details=null,this._closeExport());try{let s=await We(this.hass,this.entryId,this.node,this.group,this.instance,this.section,e);t===this._requestKey&&(this._details=s)}catch(s){t===this._requestKey&&(this._error=w(this._t,s))}finally{this._loading=!1}}_pointLabel(e){return e.label??ne(this._t,this.group,e.point??"")}_newObject(e,t){return{node:this.node,object_class:this._details?.object_class??this.group,instance:this._details?.instance??this.instance,point:e,description:t,writable:!1}}_pointRow(e){let t=this._pointLabel(e),s=this._details?.name??"",r=this._details?.object_class?t:e.point===At?s:`${s} ${t}`.trim();return{id:e.point??t,label:t,value:e.value,emptyHint:e.action?void 0:this._t("details.no_value"),action:e.action,onError:e.on_error,objects:e.point?[{...this._newObject(e.point,r),...e.on_error?{on_error:e.on_error.default}:{}}]:[],changeable:e.changeable}}_scheduleRows(e){let t=this._t,s=e.programs.find(c=>c.selected)?.label??"",r=`${this._details?.name??""} P${s}`.trim(),n={id:"days",label:t("schedule.days"),value:d`<span class="days">
        ${e.days.map(c=>d`<span class="day ${c.active?"active":""}">${c.label}</span>`)}
      </span>`,objects:e.days.map(c=>this._newObject(c.point,`${r} ${c.label}`)),changeable:!0},o=e.windows.map((c,g)=>{let u=g+1;return{id:`window${u}`,label:t("schedule.window",{number:u}),value:`${c.begin.value} \u2013 ${c.end.value}`,objects:[this._newObject(c.begin.point,`${r} F${u} ${t("schedule.begin")}`),this._newObject(c.end.point,`${r} F${u} ${t("schedule.end")}`)],changeable:!0}});return[{id:"all",label:t("schedule.program_all"),value:null,objects:[...n.objects,...o.flatMap(c=>c.objects)],changeable:!0,hint:t("schedule.hint")},n,...o]}async _edit(e,t){this._error="";try{await this.store.edit(this.entryId,e.id,s=>({objects:t(s.objects)}))}catch(s){this._error=w(this._t,s)}}_confirmed(e){return!e.action||confirm(this._t("details.action_confirm",{name:e.label}))}_addToPage(e,t){this._closeExport(),this._confirmed(t)&&this._edit(e,s=>[...s,...t.objects.filter(r=>!s.some(n=>C(n,r)))])}_removeFromPage(e,t){this._edit(e,s=>s.filter(r=>!t.objects.some(n=>C(r,n))))}_toggleWritable(e,t,s){this._edit(e,r=>r.map(n=>t.objects.some(o=>C(n,o))?{...n,writable:s}:n))}_startEditing(e,t){this._editing=e,this._editName=t}_saveName(e,t){let s=this._editName.trim();this._editing=null,s&&this._edit(e,r=>r.map(n=>C(n,t.objects[0])?{...n,description:s}:n))}_renderOnError(e,t,s){let r=this._t;if(!t.onError)return p;let n=s.on_error??"unavailable",o=t.onError.modes.includes(n)?t.onError.modes:[...t.onError.modes,n];return d`<select
      class="on-error small"
      title=${r("on_error.label")}
      aria-label=${r("on_error.label")}
      @change=${l=>{let c=l.target.value;this._edit(e,g=>g.map(u=>C(u,t.objects[0])?{...u,on_error:c}:u))}}
    >
      ${o.map(l=>d`<option value=${l} ?selected=${l===n}>
            ${r(`on_error.${l}`)}
          </option>`)}
    </select>`}_renderName(e,t,s){let r=this._t,n=`${e.id}/${t.id}`;return this._editing!==n?d`<button
        class="name"
        title=${r("details.edit_name",{name:s})}
        aria-label=${r("details.edit_name",{name:s})}
        @click=${()=>this._startEditing(n,s)}
      >
        ${s}
      </button>`:d`<input
      class="name-input"
      type="text"
      maxlength=${100}
      aria-label=${r("details.edit_name",{name:s})}
      .value=${this._editName}
      @input=${o=>{this._editName=o.target.value}}
      @keydown=${o=>{o.key==="Enter"?o.target.blur():o.key==="Escape"&&(this._editing=null)}}
      @blur=${()=>{this._editing===n&&this._saveName(e,t)}}
    />`}updated(){let e=this.renderRoot.querySelector(".name-input");e&&!this._focused?(e.focus(),e.select(),this._focused=!0):e||(this._focused=!1)}async _createPage(e){if(!this._confirmed(e)){this._closeExport();return}this._error="";try{await this.store.create(this.entryId,{title:this._newPageName,scan_interval:wt,objects:e.objects}),this._closeExport()}catch(t){this._error=w(this._t,t)}}_closeExport(){this._exporting=null,this._creatingPage=!1,this._newPageName=""}_renderLink(e,t,s){let r=this._t,n=b(e).title,o=s.length<t.objects.length;return d`<li class="link">
      <span class="page-title">
        ${n}
        ${o?d`<span class="chip">${r("details.partly")}</span>`:p}
      </span>
      ${t.objects.length===1?this._renderName(e,t,s[0].description):d`<span class="spacer"></span>`}
      ${this._renderOnError(e,t,s[0])}
      ${t.changeable?d`<label class="check small" title=${r("details.writable_hint")}>
            <input
              type="checkbox"
              .checked=${s.every(l=>l.writable)}
              @change=${l=>this._toggleWritable(e,t,l.target.checked)}
            />
            ${r("details.writable")}
          </label>`:p}
      ${o?d`<button
            class="icon"
            title=${r("details.complete")}
            aria-label=${r("details.complete")}
            @click=${()=>this._addToPage(e,t)}
          >
            ${tt}
          </button>`:p}
      <button
        class="icon danger"
        title=${r("details.remove",{page:n})}
        aria-label=${r("details.remove",{page:n})}
        @click=${()=>this._removeFromPage(e,t)}
      >
        ${Et}
      </button>
    </li>`}_renderExportButton(e,t){let s=this._t,r=this._exporting===e.id;return d`<button
      class="icon"
      title=${s("details.export")}
      aria-label=${s("details.export")}
      aria-expanded=${r?"true":"false"}
      @click=${()=>{this._closeExport(),r||(this._exporting=e.id,this._creatingPage=!t.length)}}
    >
      ${tt}
    </button>`}_renderExportForm(e,t){let s=this._t,r=d`<button type="button" @click=${this._closeExport}>
      ${s("common.cancel")}
    </button>`,n=e.hint?d`<p class="muted small export-hint">${e.hint}</p>`:p;return this._creatingPage?d`${n}<form
          class="row export-form"
          @submit=${o=>{o.preventDefault(),this._createPage(e)}}
        >
          <input
            class="grow"
            type="text"
            maxlength=${100}
            aria-label=${s("details.new_page_name")}
            placeholder=${s("details.new_page_name")}
            .value=${this._newPageName}
            @input=${o=>{this._newPageName=o.target.value}}
          />
          <button class="primary" ?disabled=${!this._newPageName.trim()}>
            ${s("details.create_page")}
          </button>
          ${r}
        </form>`:d`${n}
      <div class="row export-form">
        <select
          class="grow"
          aria-label=${s("details.choose_page")}
          @change=${o=>{let l=o.target.value,c=t.find(g=>g.id===l);c?this._addToPage(c,e):l===et&&(this._creatingPage=!0)}}
        >
          <option value="" selected disabled>${s("details.choose_page")}</option>
          ${t.map(o=>d`<option value=${o.id}>${b(o).title}</option>`)}
          <option value=${et}>+ ${s("details.new_page")}</option>
        </select>
        ${r}
      </div>`}_renderRow(e){if(!e.objects.length)return d`<div class="point-head">
        <span class="point-label">${e.label}</span>
        <span class="point-value">${e.value??"\u2013"}</span>
        <span class="icon-gap"></span>
      </div>`;let t=this._managedPages.flatMap(r=>{let n=b(r).objects.filter(o=>e.objects.some(l=>C(o,l)));return n.length?[{page:r,linked:n}]:[]}),s=this._managedPages.filter(r=>!t.some(n=>n.page.id===r.id));return d`<div class="point">
      <div class="point-head">
        <span class="point-label">${e.label}</span>
        ${e.value!==null?d`<span
              class="point-value ${this._details?.has_error?"error-value":""}"
              >${e.value}</span
            >`:e.emptyHint?d`<span class="point-value muted" title=${e.emptyHint}>–</span>`:p}
        ${this._renderExportButton(e,s)}
      </div>
      ${t.length?d`<ul>
            ${t.map(({page:r,linked:n})=>this._renderLink(r,e,n))}
          </ul>`:p}
      ${this._exporting===e.id?this._renderExportForm(e,s):p}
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
        <h2>
          ${t.object_class?t.name:`${t.instance}: ${t.name}`}
        </h2>
        ${t.pair?d`<span class="chip">${e("tree.pair")}</span>`:p}
        <span class="spacer"></span>
        <button ?disabled=${this._loading} @click=${()=>this._load(!0)}>
          ${e("common.refresh")}
        </button>
      </div>
      ${this._error?d`<div class="error">${this._error}</div>`:p}
      ${t.has_error?d`<p class="error small" role="status">${e("details.error")}</p>`:p}
      ${Object.keys(t.fields).length?d`<h3>${e("details.summary")}</h3>
            <dl>
              ${Object.entries(t.fields).map(([s,r])=>d`<dt>${e(`field.${s}`)}</dt>
                    <dd>${r??"\u2013"}</dd>`)}
            </dl>`:p}
      ${t.settings.length?d`<details>
            <summary>${e("details.settings")}</summary>
            <dl>
              ${t.settings.map(s=>d`<dt>${s.label??s.section??""}</dt>
                    <dd>${s.value}</dd>`)}
            </dl>
          </details>`:p}
      <h3>
        ${t.section_label??(this.section?e(`section.${this.section}`):e("details.values"))}
      </h3>
      ${t.schedule?this._renderSchedule(t.schedule):p}
      ${t.points.length||t.schedule?p:d`<p class="muted small">${e("details.empty")}</p>`}
      ${t.points.map((s,r)=>{let n=c=>c?.action?e("details.actions"):c?.section??null,o=n(s),l=n(t.points[r-1]);return d`${o&&o!==l?d`<div class="point-section muted small">${o}</div>`:p}
        ${this._renderRow(this._pointRow(s))}`})}
      ${this.pages.some(s=>s.managed&&s.draft)?d`<p class="muted small">${e("details.draft_hint")}</p>`:p}
    `:d`<div class="muted">${e("common.loading")}</div>`}};f.styles=[R,A`
      .point-section {
        margin-top: 8px;
      }
      .error-value {
        color: var(--error-color);
      }
      .link select.on-error {
        min-height: 24px;
        padding: 2px 4px;
        font-size: 0.75rem;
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
    `],h([_({attribute:!1})],f.prototype,"hass",2),h([_()],f.prototype,"entryId",2),h([_({type:Number})],f.prototype,"node",2),h([_()],f.prototype,"group",2),h([_({type:Number})],f.prototype,"instance",2),h([_()],f.prototype,"section",2),h([_({attribute:!1})],f.prototype,"pages",2),h([_({attribute:!1})],f.prototype,"store",2),h([m()],f.prototype,"_details",2),h([m()],f.prototype,"_error",2),h([m()],f.prototype,"_loading",2),h([m()],f.prototype,"_exporting",2),h([m()],f.prototype,"_creatingPage",2),h([m()],f.prototype,"_newPageName",2),h([m()],f.prototype,"_editing",2),h([m()],f.prototype,"_editName",2);var Pt=["fachmann","experte"],S=class extends ${constructor(){super(...arguments);this.entryId="";this._passwords={};this._stored={fachmann:!1,experte:!1};this._errors={};this._busy=!1}get _t(){return N(this.hass.language)}willUpdate(e){e.has("node")&&(this._stored={...this.node.credentials},this._passwords={},this._errors={})}async _save(e,t){this._busy=!0,this._errors={...this._errors,[e]:void 0};try{await Ve(this.hass,this.entryId,this.node.node,e,t),this._stored={...this._stored,[e]:t!==null},this._passwords={...this._passwords,[e]:""}}catch(s){this._errors={...this._errors,[e]:w(this._t,s)}}finally{this._busy=!1}}async _refresh(){this._busy=!0;try{await Ke(this.hass,this.entryId,this.node.node),this.dispatchEvent(new CustomEvent("node-refreshed",{detail:{entryId:this.entryId,node:this.node.node},composed:!0}))}finally{this._busy=!1}}_renderLevel(e){let t=this._t,s=this._passwords[e]??"";return d`<form
      class="level"
      @submit=${r=>{r.preventDefault(),this._save(e,s)}}
    >
      <div class="row">
        <label for=${e}>${t(`node.level.${e}`)}</label>
        ${this._stored[e]?d`<span class="chip">${t("node.stored")}</span>`:p}
      </div>
      <div class="row">
        <input
          id=${e}
          type="password"
          autocomplete="off"
          maxlength=${64}
          .value=${s}
          @input=${r=>{this._passwords={...this._passwords,[e]:r.target.value}}}
        />
        <button ?disabled=${this._busy||!s}>${t("node.save")}</button>
        ${this._stored[e]?d`<button
              type="button"
              class="danger"
              ?disabled=${this._busy}
              @click=${()=>this._save(e,null)}
            >
              ${t("node.remove")}
            </button>`:p}
      </div>
      ${this._errors[e]?d`<div class="error small">${this._errors[e]}</div>`:p}
    </form>`}render(){let e=this._t,t=this.node;return d`
      <div class="row">
        <h2>${e("tree.can_id",{node:t.node})} · ${t.type}</h2>
        <span class="spacer"></span>
        ${t.supported?d`<button ?disabled=${this._busy} @click=${this._refresh}>
              ${e("node.refresh")}
            </button>`:p}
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
            ${Pt.map(s=>this._renderLevel(s))}`:d`<p class="muted">${e("tree.no_menu")}</p>`}
    `}};S.styles=[R,A`
      .level {
        margin-top: 12px;
      }
      .level label {
        font-weight: 500;
      }
      .level .row + .row {
        margin-top: 4px;
      }
    `],h([_({attribute:!1})],S.prototype,"hass",2),h([_()],S.prototype,"entryId",2),h([_({attribute:!1})],S.prototype,"node",2),h([m()],S.prototype,"_passwords",2),h([m()],S.prototype,"_stored",2),h([m()],S.prototype,"_errors",2),h([m()],S.prototype,"_busy",2);customElements.get("ta-cmi-object-details")||customElements.define("ta-cmi-object-details",f);customElements.get("ta-cmi-node-details")||customElements.define("ta-cmi-node-details",S);var ae=class{constructor(i,e){this._hass=i;this._changed=e;this.pages={};this._queue=Promise.resolve()}async _reload(i){this.pages={...this.pages,[i]:await Xe(this._hass(),i)},this._changed()}_enqueue(i,e){let t=this._queue.then(async()=>{try{return await e()}finally{await this._reload(i).catch(()=>{})}});return this._queue=t.catch(()=>{}),t}load(i){return this._enqueue(i,async()=>{})}edit(i,e,t){return this._enqueue(i,async()=>{let s=this.pages[i]?.find(r=>r.id===e);if(s){let r=b(s);await ye(this._hass(),i,e,{...r,...t(r)})}})}create(i,e){return this._enqueue(i,async()=>{await ye(this._hass(),i,null,e)})}publish(i,e){return this._enqueue(i,()=>Je(this._hass(),i,e))}discard(i,e){return this._enqueue(i,async()=>{await Ze(this._hass(),i,e)})}remove(i,e){return this._enqueue(i,async()=>{await Qe(this._hass(),i,e)})}};var St=30,T=class extends ${constructor(){super(...arguments);this.cmis=[];this.pages={};this._busy=new Set;this._messages={}}get _t(){return N(this.hass.language)}async _run(e,t,{blocking:s=!0}={}){s&&(this._busy=new Set(this._busy).add(e));let{[e]:r,...n}=this._messages;this._messages=n;try{let o=await t();o&&(this._messages={...this._messages,[e]:{text:o,error:!1}})}catch(o){this._messages={...this._messages,[e]:{text:w(this._t,o),error:!0}}}finally{if(s){let o=new Set(this._busy);o.delete(e),this._busy=o}}}_save(e,t,s){this._run(t.id,async()=>{await this.store.edit(e,t.id,s)},{blocking:!1})}_new(e){this._run(e,async()=>{await this.store.create(e,{title:this._t("pages.default_name"),scan_interval:St,objects:[]})})}_publish(e,t){this._run(t.id,async()=>{let s=await this.store.publish(e,t.id),r=this._t("pages.published",{id:s.page_id});return s.warnings.length?`${r} ${this._t("pages.warnings",{keys:s.warnings.join(", ")})}`:r})}_discard(e,t){let s=b(t).title;confirm(this._t("pages.confirm_discard",{title:s}))&&this._run(t.id,()=>this.store.discard(e,t.id))}_delete(e,t){let s=b(t).title;confirm(this._t("pages.confirm_delete",{title:s}))&&this._run(t.id,()=>this.store.remove(e,t.id))}_openInApp(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;e.preventDefault();let t=e.currentTarget;history.pushState(null,"",t.getAttribute("href")),window.dispatchEvent(new CustomEvent("location-changed",{bubbles:!0,composed:!0,detail:{replace:!1}}))}_objectLabel(e){let t=this._t,s=t(`class.${e.object_class}`),r=ne(t,e.object_class,e.point);return`${t("tree.can_id",{node:e.node})} \xB7 ${s} ${e.instance} \xB7 ${r}`}_renderOnError(e,t){let s=this._t,r=e.on_error??"unavailable",n=r==="substitute"?["unavailable","substitute","status"]:["unavailable","status"];return d`<label class="on-error small muted">
      ${s("on_error.label")}
      <select
        @change=${o=>t({on_error:o.target.value})}
      >
        ${n.map(o=>d`<option value=${o} ?selected=${o===r}>
              ${s(`on_error.${o}`)}
            </option>`)}
      </select>
    </label>`}_renderObject(e,t,s){let r=this._t,n=o=>this._save(e,t,l=>({objects:l.objects.map(c=>C(c,s)?{...c,...o}:c)}));return d`<li class="object">
      <div class="muted small">
        ${this._objectLabel(s)}
        ${s.writable?d` · <span class="chip">${r("details.writable")}</span>`:p}
      </div>
      ${/_input$/.test(s.object_class)?this._renderOnError(s,n):p}
      <div class="row">
        <input
          class="grow"
          type="text"
          maxlength=${100}
          aria-label=${r("pages.description")}
          .value=${s.description}
          @change=${o=>n({description:o.target.value})}
        />
        <button
          class="danger"
          @click=${()=>this._save(e,t,o=>({objects:o.objects.filter(l=>!C(l,s))}))}
        >
          ${r("pages.remove_object")}
        </button>
      </div>
    </li>`}_renderManaged(e,t){let s=this._t,r=b(t),n=this._busy.has(t.id);return d`
      <div class="fields">
        <label>
          <span class="muted small">${s("pages.title")}</span>
          <input
            type="text"
            maxlength=${100}
            .value=${r.title}
            @change=${o=>this._save(e,t,()=>({title:o.target.value}))}
          />
        </label>
        <label>
          <span class="muted small">${s("pages.interval")}</span>
          <input
            type="number"
            min="1"
            max="300"
            .value=${String(r.scan_interval)}
            @change=${o=>this._save(e,t,()=>({scan_interval:Number(o.target.value)}))}
          />
        </label>
      </div>
      <h3>${s("pages.objects")} (${r.objects.length})</h3>
      ${r.objects.length?d`<ul>
            ${r.objects.map(o=>this._renderObject(e,t,o))}
          </ul>`:d`<p class="muted small">${s("pages.no_objects")}</p>`}
      <div class="row actions">
        <button
          class="primary"
          ?disabled=${n||!r.objects.length}
          @click=${()=>this._publish(e,t)}
        >
          ${t.draft||t.page_id===null?s("pages.publish"):s("pages.republish")}
        </button>
        ${t.draft&&t.page_id!==null?d`<button
              ?disabled=${n}
              @click=${()=>this._discard(e,t)}
            >
              ${s("pages.discard")}
            </button>`:p}
        <span class="spacer"></span>
        <button
          class="danger"
          ?disabled=${n}
          @click=${()=>this._delete(e,t)}
        >
          ${s("pages.delete")}
        </button>
      </div>
    `}_renderPage(e,t){let s=this._t,r=this._messages[t.id];return d`<section class="card page">
      <div class="row">
        <h2>${b(t).title}</h2>
        ${t.page_id!==null?d`<span class="chip">${s("pages.id",{id:t.page_id})}</span>`:d`<span class="chip warning">${s("pages.not_published")}</span>`}
        ${t.draft&&t.page_id!==null?d`<span class="chip warning">${s("pages.draft")}</span>`:p}
        <span class="spacer"></span>
        ${t.device_id?d`<a
              class="device-link"
              href="/config/devices/device/${t.device_id}"
              @click=${this._openInApp}
              >${s("pages.device")}</a
            >`:p}
      </div>
      ${t.managed?this._renderManaged(e,t):d`<p class="muted small">${s("pages.designer")}</p>`}
      ${r?d`<div class=${r.error?"error":"notice"} role="status">
            ${r.text}
          </div>`:p}
    </section>`}render(){let e=this._t;return this.cmis.map(t=>{let s=this._messages[t.entry_id];return d`<div class="cmi">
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
        ${s?.error?d`<div class="error">${s.text}</div>`:p}
        ${(this.pages[t.entry_id]??[]).map(r=>this._renderPage(t.entry_id,r))}
      </div>`})}};T.styles=[R,A`
      .on-error {
        display: block;
        margin: 2px 0 4px;
      }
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
    `],h([_({attribute:!1})],T.prototype,"hass",2),h([_({attribute:!1})],T.prototype,"cmis",2),h([_({attribute:!1})],T.prototype,"pages",2),h([_({attribute:!1})],T.prototype,"store",2),h([m()],T.prototype,"_busy",2),h([m()],T.prototype,"_messages",2);customElements.get("ta-cmi-pages-view")||customElements.define("ta-cmi-pages-view",T);var O="function",xe="parameters",kt=[["can_","can_bus"],["dl_","dl_bus"],["modbus_","modbus"]],Ct=["inputs",xe,"outputs"],E=class extends ${constructor(){super(...arguments);this.cmis=[];this.selection=null;this.pages={};this._open=new Set;this._nodes={};this._groups={};this._objects={};this._links={};this._exported=new Set;this._exportedPoints=new Map}get _t(){return N(this.hass.language)}_collectExported(){this._exported=new Set,this._exportedPoints=new Map;let e=t=>this._exported.add(t);for(let[t,s]of Object.entries(this.pages))for(let r of s)for(let n of b(r).objects){let o=`${t}/${n.node}`,l=`${o}/${n.object_class}`;e(t),e(o),e(l),e(`${l}/${n.instance}`);let c=kt.find(([g])=>n.object_class.startsWith(g));if(c&&e(`${o}/${c[1]}`),n.object_class==="system"&&e(`${o}/system_${n.instance}`),n.object_class===O){let g=n.point.startsWith("i")?"inputs":n.point.startsWith("o")?"outputs":xe;e(`${l}/${n.instance}/${g}`);let u=`${l}/${n.instance}`,v=this._exportedPoints.get(u)??new Set;this._exportedPoints.set(u,v.add(n.point))}}}_dot(e){if(!e)return p;let t=this._t("tree.exported");return d`<span class="dot" title=${t} aria-label=${t}></span>`}willUpdate(e){if(e.has("pages")&&this._collectExported(),e.has("cmis"))for(let t of this.cmis)this._nodes[t.entry_id]||(this._open=new Set(this._open).add(t.entry_id),this._loadNodes(t.entry_id))}async _load(e,t){t({loading:!0});try{t({loading:!1,items:await e()})}catch(s){t({loading:!1,error:w(this._t,s)})}}_loadNodes(e){return this._load(()=>ze(this.hass,e),t=>{this._nodes={...this._nodes,[e]:t}})}_toggle(e){let t=new Set(this._open),s=!t.delete(e);return s&&t.add(e),this._open=t,s}_select(e){this.dispatchEvent(new CustomEvent("select-item",{detail:e,composed:!0}))}_nodeClicked(e,t){this._select({kind:"node",entryId:e,node:t});let s=`${e}/${t.node}`;t.supported&&this._toggle(s)&&!this._groups[s]&&this._load(()=>$e(this.hass,e,t.node),r=>{this._groups={...this._groups,[s]:r}})}_groupClicked(e,t,s){let r=`${e}/${t}/${s.key}`;if(s.system_group!==null){this._select({kind:"object",entryId:e,node:t,group:s.key,instance:s.system_group,section:null});return}if(!(!s.implemented||!this._toggle(r))){if(s.folder){this._groups[r]||this._load(()=>$e(this.hass,e,t,s.key),n=>{this._groups={...this._groups,[r]:n}});return}this._loadObjects(e,t,s.key,r)}}async _loadObjects(e,t,s,r){let n=l=>{this._objects={...this._objects,[r]:l}};if(s===O){await this._load(async()=>await re(this.hass,e,t,s)??[],n),await this._loadFunctionTypes(e,t,r);return}let o=await re(this.hass,e,t,s,!0).catch(()=>null);o&&n({loading:!1,items:o});try{let l=await re(this.hass,e,t,s);n({loading:!1,items:l??[]})}catch(l){n({loading:!1,items:o??void 0,error:w(this._t,l)})}}async _loadFunctionTypes(e,t,s){let r=l=>{let c=this._objects[s];this._objects={...this._objects,[s]:{...c,loading:!1,items:c?.items?.map(g=>l[g.instance]?{...g,function_type:l[g.instance]}:g)}}},n=l=>!l.function_type;(this._objects[s]?.items??[]).some(n)&&await qe(this.hass,e,t).then(r,()=>{});let o=(this._objects[s]?.items??[]).filter(l=>l.unnamed&&n(l));for(let l of o){if(!this._open.has(s))return;try{r({[l.instance]:await Ge(this.hass,e,t,l.instance)})}catch{return}}}reloadNode(e,t){let s=`${e}/${t}`,r=n=>Object.fromEntries(Object.entries(n).filter(([o])=>o!==s&&!o.startsWith(`${s}/`)));this._groups=r(this._groups),this._objects=r(this._objects),this._links=r(this._links),this._open=new Set([...this._open].filter(n=>n!==s&&!n.startsWith(`${s}/`))),this._loadNodes(e)}_status(e,t){return!e||e.loading?d`<div class="status muted small">
        ${this._t("common.loading")}
      </div>`:e.error?d`<div class="status error small">${e.error}</div>`:e.items?.length?p:d`<div class="status muted small">${t}</div>`}_caret(e,t=!0){return d`<span class="caret" aria-hidden="true"
      >${t?e?"\u25BE":"\u25B8":""}</span
    >`}_renderObject(e,t,s,r,n){let o=this.selection;if(s===O)return this._renderFunction(e,t,r,n);let l=o?.kind==="object"&&o.entryId===e&&o.node===t&&o.group===s&&o.instance===r.instance;return d`<li>
      <button
        class="item depth${n} ${l?"selected":""}"
        aria-current=${l?"true":"false"}
        @click=${()=>this._select({kind:"object",entryId:e,node:t,group:s,instance:r.instance,section:null})}
      >
        ${this._caret(!1,!1)}
        <span class="name">${r.instance}: ${r.name}</span>
        ${this._dot(this._exported.has(`${e}/${t}/${s}/${r.instance}`))}
        ${r.has_error?d`<span class="chip error-chip">${this._t("tree.error")}</span>`:p}
        <span class="value small ${r.has_error?"error-value":"muted"}">
          ${r.values.join(" \xB7 ")}
        </span>
      </button>
    </li>`}_renderFunction(e,t,s,r){let n=`${e}/${t}/${O}/${s.instance}`,o=this._open.has(n),l=s.unnamed?s.function_type??s.name:s.name;return d`<li>
      <button
        class="item depth${r}"
        aria-expanded=${o?"true":"false"}
        @click=${()=>this._toggle(n)}
      >
        ${this._caret(o)}
        <span class="name">${s.instance}: ${l}</span>
        ${this._dot(this._exported.has(n))}
        ${!s.unnamed&&s.function_type?d`<span class="value muted small">${s.function_type}</span>`:p}
      </button>
      ${o?d`<ul>
            ${Ct.map(c=>this._renderSection(e,t,s.instance,c,this._t(`section.${c}`),r+1))}
          </ul>`:p}
    </li>`}_renderSection(e,t,s,r,n,o,l){let c=this.selection,g=c?.kind==="object"&&c.entryId===e&&c.node===t&&c.group===O&&c.instance===s&&c.section===r,u=r===xe,v=`${e}/${t}/${O}/${s}/${r}`,P=u&&this._open.has(v),k=this._links[v],st=u&&!k?.error&&k?.items?.length!==0;return d`<li>
      <button
        class="item depth${o} ${g?"selected":""}"
        aria-current=${g?"true":"false"}
        @click=${()=>{this._select({kind:"object",entryId:e,node:t,group:O,instance:s,section:r}),u&&this._toggle(v)&&!k?.items&&this._load(()=>Be(this.hass,e,t,s),M=>{this._links={...this._links,[v]:M}})}}
      >
        ${this._caret(P,st)}
        <span class="name">${n}</span>
        ${this._dot(this._exported.has(`${e}/${t}/${O}/${s}/${r}`)||(l??[]).some(M=>this._exportedPoints.get(`${e}/${t}/${O}/${s}`)?.has(M)))}
      </button>
      ${P&&k?.items?.length?d`<ul>
            ${k.items.map(M=>this._renderSection(e,t,s,M.section,M.label,o+1,M.points))}
          </ul>`:p}
    </li>`}_renderGroup(e,t,s,r=2){let n=this._t,o=`${e}/${t}/${s.key}`,l=this._open.has(o),c=s.system_group!==null&&this.selection?.kind==="object"&&this.selection.entryId===e&&this.selection.node===t&&this.selection.group===s.key,g=s.folder?this._groups[o]:this._objects[o];return d`<li>
      <button
        class="item depth${r} ${c?"selected":""}"
        ?disabled=${!s.implemented}
        aria-expanded=${l?"true":"false"}
        @click=${()=>this._groupClicked(e,t,s)}
      >
        ${this._caret(l,s.implemented&&s.system_group===null)}
        <span class="name">${s.label}</span>
        ${this._dot(this._exported.has(o))}
        ${s.implemented?p:d`<span class="chip">${n("tree.later")}</span>`}
      </button>
      ${l?d`${this._status(g,n("tree.no_objects"))}
            <ul>
              ${s.folder?this._groups[o]?.items?.map(u=>this._renderGroup(e,t,u,r+1)):this._objects[o]?.items?.map(u=>this._renderObject(e,t,s.key,u,r+1))}
            </ul>`:p}
    </li>`}_renderNode(e,t){let s=this._t,r=`${e}/${t.node}`,n=this._open.has(r),o=this._groups[r],l=this.selection?.kind==="node"&&this.selection.entryId===e&&this.selection.node.node===t.node;return d`<li>
      <button
        class="item depth1 ${l?"selected":""}"
        aria-expanded=${n?"true":"false"}
        @click=${()=>this._nodeClicked(e,t)}
      >
        ${this._caret(n,t.supported)}
        <span class="name">${s("tree.can_id",{node:t.node})} · ${t.type}</span>
        ${this._dot(this._exported.has(r))}
        <span class="value muted small">
          ${t.version?`v${t.version}`:""}
          ${t.serial?` \xB7 ${t.serial}`:""}
          ${t.supported?"":s("tree.no_menu")}
        </span>
        ${t.changed?d`<span class="chip warning">${s("tree.changed")}</span>`:p}
      </button>
      ${n?d`${this._status(o,s("common.none"))}
            <ul>
              ${o?.items?.map(c=>this._renderGroup(e,t.node,c))}
            </ul>`:p}
    </li>`}_renderCmi(e){let t=this._t,s=this._open.has(e.entry_id),r=this._nodes[e.entry_id];return d`<li>
      <button
        class="item depth0"
        aria-expanded=${s?"true":"false"}
        @click=${()=>this._toggle(e.entry_id)}
      >
        ${this._caret(s)}
        <span class="name cmi">${e.title}</span>
        ${this._dot(this._exported.has(e.entry_id))}
        ${e.state==="loaded"?p:d`<span class="chip warning">${t("cmi.not_loaded")}</span>`}
      </button>
      ${s?d`${this._status(r,t("tree.no_devices"))}
            <ul>
              ${r?.items?.map(n=>this._renderNode(e.entry_id,n))}
            </ul>`:p}
    </li>`}render(){return d`<ul class="root">
      ${this.cmis.map(e=>this._renderCmi(e))}
    </ul>`}};E.styles=[R,A`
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
      .error-chip {
        color: var(--error-color);
        background: transparent;
        border: 1px solid var(--error-color);
      }
      .error-value {
        color: var(--error-color);
      }
      .dot {
        flex: none;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--primary-color);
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
    `],h([_({attribute:!1})],E.prototype,"hass",2),h([_({attribute:!1})],E.prototype,"cmis",2),h([_({attribute:!1})],E.prototype,"selection",2),h([_({attribute:!1})],E.prototype,"pages",2),h([m()],E.prototype,"_open",2),h([m()],E.prototype,"_nodes",2),h([m()],E.prototype,"_groups",2),h([m()],E.prototype,"_objects",2),h([m()],E.prototype,"_links",2);customElements.get("ta-cmi-tree-view")||customElements.define("ta-cmi-tree-view",E);var x=class extends ${constructor(){super(...arguments);this.narrow=!1;this._tab="devices";this._cmis=null;this._pages={};this._selection=null;this._error="";this._publishing=!1;this._published=null;this._store=new ae(()=>this.hass,()=>{this._pages=this._store.pages})}get _t(){return N(this.hass.language)}firstUpdated(){this._load()}async _load(){try{this._cmis=await Ie(this.hass),await Promise.all(this._cmis.map(e=>this._store.load(e.entry_id)))}catch(e){this._error=w(this._t,e)}}get _pending(){return Object.entries(this._pages).flatMap(([e,t])=>t.filter(s=>s.draft&&(s.page_id!==null||s.draft.objects.length)).map(s=>({entryId:e,page:s})))}async _publishAll(){let e=this._t;this._publishing=!0,this._published=null;let t={count:0,messages:[]};for(let{entryId:s,page:r}of this._pending){let n=b(r).title;try{let o=await this._store.publish(s,r.id);t.count+=1,o.warnings.length&&t.messages.push({text:`${n}: ${e("pages.warnings",{keys:o.warnings.join(", ")})}`,error:!0})}catch(o){t.messages.push({text:`${n}: ${w(e,o)}`,error:!0})}}this._published=t,this._publishing=!1}_renderPublished(){let e=this._published;if(!e)return p;let t=this._t;return d`<div class="published" role="status">
      <div>
        ${e.count?d`<div class="notice">
              ${t("header.published",{count:e.count})}
            </div>`:p}
        ${e.messages.map(s=>d`<div class="error">${s.text}</div>`)}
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
          .pages=${this._pages}
          @select-item=${t=>{this._selection=t.detail}}
        ></ta-cmi-tree-view>
      </div>
      <div class="card details">${this._renderDetails()}</div>
    </div>`:d`<p class="muted">${e("cmi.empty")}</p>`}_renderTab(e,t=0,s=""){return d`<button
      role="tab"
      class="tab ${this._tab===e?"active":""}"
      aria-selected=${this._tab===e?"true":"false"}
      title=${s}
      @click=${()=>{this._tab=e}}
    >
      ${this._t(`tab.${e}`)}
      ${t?d`<span class="count">${t}</span>`:p}
    </button>`}render(){let e=this._pending,t=e.map(({page:s})=>b(s).title).join(", ");return d`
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
            </button>`:p}
      </header>
      <main>
        ${this._error?d`<div class="error">${this._error}</div>`:p}
        ${this._renderPublished()}
        ${this._renderContent()}
      </main>
    `}};x.styles=[R,A`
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
    `],h([_({attribute:!1})],x.prototype,"hass",2),h([_({type:Boolean})],x.prototype,"narrow",2),h([m()],x.prototype,"_tab",2),h([m()],x.prototype,"_cmis",2),h([m()],x.prototype,"_pages",2),h([m()],x.prototype,"_selection",2),h([m()],x.prototype,"_error",2),h([m()],x.prototype,"_publishing",2),h([m()],x.prototype,"_published",2),h([Fe("ta-cmi-tree-view")],x.prototype,"_tree",2);customElements.get("ta-cmi-panel")||customElements.define("ta-cmi-panel",x);
