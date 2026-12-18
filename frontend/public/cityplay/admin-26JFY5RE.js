import{j as Z,l as ee,n as te,o as ae,p as z,q as R,t as J,u as ie}from"./chunk-IKA4AE33.js";import{a as V,b as re}from"./chunk-2I4RDP2C.js";import{a as Q,e as oe,h as j}from"./chunk-O2JDMA2E.js";var _=ee,me=te,U=location.protocol==="file:"?"*":location.origin,ne=["menuSubscription","menuProducts","menuConfig","customerClub","theme"],c="cafe1",T="plan",l=null;function de(){try{let t=localStorage.getItem(R);t&&(l=JSON.parse(t))}catch{l=null}(!l||typeof l!="object"||Array.isArray(l))&&(l={}),l.menuSubscription=l.menuSubscription||{periods:[],invoices:[],version:"MENU-1.0"},Array.isArray(l.menuSubscription.periods)||(l.menuSubscription.periods=[]),Array.isArray(l.menuSubscription.invoices)||(l.menuSubscription.invoices=[]),l.menuProducts=l.menuProducts||{};for(let t of z)Array.isArray(l.menuProducts[t.id])||(l.menuProducts[t.id]=JSON.parse(JSON.stringify(me[t.id]||[])));l.menuConfig=l.menuConfig||{};for(let t of z){l.menuConfig[t.id]=Object.assign({tpl:"modern",acc:"#0e9c93"},ae[t.id],{phone:t.phone,hours:t.hours,address:t.address},l.menuConfig[t.id]);let r=l.menuConfig[t.id];/^#[0-9a-f]{6}$/i.test(String(r.acc||""))||(r.acc="#0e9c93"),["modern","classic","dark"].includes(r.tpl)||(r.tpl="modern")}l.customerClub=l.customerClub||{since:Date.now(),version:"JL-COOP-7.1",members:{},onboarding:{},tokens:[],visits:[],customer:"CUST-DEMO",trialDays:14},l.customerClub.members||(l.customerClub.members={}),Array.isArray(l.customerClub.acceptances)||(l.customerClub.acceptances=[]),(!l.customerClub.onboarding||typeof l.customerClub.onboarding!="object")&&(l.customerClub.onboarding={}),Array.isArray(l.customerClub.tokens)||(l.customerClub.tokens=[]),Array.isArray(l.customerClub.visits)||(l.customerClub.visits=[]),Array.isArray(l.customerClub.coupons)||(l.customerClub.coupons=[])}function v(){try{let t=null;try{t=JSON.parse(localStorage.getItem(R)||"null")}catch{}let r=t&&typeof t=="object"&&!Array.isArray(t)?t:{},e=Object.keys(r).length?{...r}:{...l};for(let o of ne)l[o]!==void 0&&(e[o]=l[o]);l={...l,...r};for(let o of ne)e[o]!==void 0&&(l[o]=e[o]);return localStorage.setItem(R,JSON.stringify(e)),!0}catch(t){console.error("Save error",t);try{g("\u0630\u062E\u06CC\u0631\u0647\u200C\u0633\u0627\u0632\u06CC \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F\u061B \u062D\u0627\u0641\u0638\u0647\u0654 \u0645\u0631\u0648\u0631\u06AF\u0631 \u067E\u0631 \u06CC\u0627 \u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u0627\u0633\u062A. \u0686\u0646\u062F \u062A\u0635\u0648\u06CC\u0631 \u062D\u062C\u06CC\u0645 \u0631\u0627 \u062D\u0630\u0641 \u06A9\u0646\u06CC\u062F \u0648 \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.","warn")}catch{}return!1}}var $=t=>Math.round(Number(t)||0).toLocaleString("fa-IR"),m=t=>String(t??"").replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r]),k=()=>Date.now(),G=t=>String(t??"").replace(/[۰-۹]/g,r=>"\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9".indexOf(r)).replace(/[٠-٩]/g,r=>"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(r)),be=t=>parseInt(G(t).replace(/[^\d]/g,""),10);function g(t,r="ok"){let e=document.getElementById("toastContainer"),o=document.createElement("div");o.className="toast-item",o.innerHTML=`<span>${r==="ok"?"\u2713":"\u26A0\uFE0F"}</span><span>${m(t)}</span>`,e.appendChild(o),setTimeout(()=>o.remove(),3200)}var O=null;function B({title:t="",body:r="",actions:e=[],cls:o="",onClose:d=null,wide:p=!1}){D(!0),O=document.activeElement;let u=document.getElementById("modalContainer"),s=document.createElement("div");return s.className=`modal-overlay ${o}`,s.setAttribute("role","presentation"),s.innerHTML=`
  <div class="modal-box ${p?"wide":""}" role="dialog" aria-modal="true" ${t?`aria-label="${m(t).replace(/<[^>]*>/g,"")}"`:""}>
   ${t?`
    <div class="modal-head">
     <h3>${t}</h3>
     <button class="btn ghost sm" data-close aria-label="\u0628\u0633\u062A\u0646" style="min-width:36px;padding:0;font-size:1.1rem;line-height:1">\u2715</button>
    </div>`:`
    <div style="text-align:left;margin-bottom:8px">
     <button class="btn ghost sm" data-close aria-label="\u0628\u0633\u062A\u0646" style="min-width:36px;padding:0;font-size:1.1rem;line-height:1">\u2715</button>
    </div>`}
   <div class="modal-body" style="line-height:1.6">${r}</div>
   ${e.length?`
    <div class="modal-foot">
     ${e.map((a,i)=>`<button class="btn ${a.cls||"ghost"}" data-mact="${i}" ${a.disabled?"disabled":""}>${a.t}</button>`).join("")}
    </div>`:""}
  </div>
 `,u.appendChild(s),document.body.style.overflow="hidden",s._onClose=d,s.addEventListener("click",a=>{if(a.target===s||a.target.closest("[data-close]"))return D();let i=a.target.closest("[data-mact]");if(i){let n=e[+i.dataset.mact];n.close&&D(),n.fn&&n.fn(i)}}),requestAnimationFrame(()=>{s.classList.add("in");let a=s.querySelector(".modal-foot .btn:not([disabled]), .modal-body button, .modal-body input")||s.querySelector("[data-close]");a==null||a.focus({preventScroll:!0})}),s}function D(t=!1){let r=document.querySelector(".modal-overlay");if(!r)return;let e=r._onClose;r.remove(),document.body.style.overflow="",!t&&O&&document.contains(O)&&O.focus({preventScroll:!0}),!t&&e&&e()}document.addEventListener("keydown",t=>{let r=document.querySelector(".modal-overlay");if(r){if(t.key==="Escape"){D();return}if(t.key==="Tab"){let e=[...r.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="file"]), select, textarea, a[href]')];if(!e.length)return;let o=e[0],d=e[e.length-1];r.contains(document.activeElement)?t.shiftKey&&document.activeElement===o?(t.preventDefault(),d.focus()):!t.shiftKey&&document.activeElement===d&&(t.preventDefault(),o.focus()):(t.preventDefault(),o.focus())}}});function q(t){return z.find(r=>r.id===t)||z[0]}function K(t){let r=l.menuSubscription,e=r.periods.find(u=>u.sid===t&&u.start<=k()&&u.end>k()),o=r.periods.filter(u=>u.sid===t&&u.start>k()).sort((u,s)=>u.start-s.start),d=(r.invoices||[]).filter(u=>u.sid===t).sort((u,s)=>(s.created||0)-(u.created||0)),p=e?_.find(u=>u.id===e.plan):null;return{active:e,upcoming:o,invoices:d,curPlan:p}}function ue(t,r="menu-qr.png",e="#14202B"){try{ie(t,r,e)}catch{g("\u0633\u0627\u062E\u062A \u062A\u0635\u0648\u06CC\u0631 QR \u0645\u0645\u06A9\u0646 \u0646\u0634\u062F\u061B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.","warn")}}function se(){let t=location.href,r=window.parent&&window.parent!==window;if(r)try{t=window.parent.location.href}catch{document.referrer&&(t=document.referrer)}try{let e=new URL(t);return/^(https?|file):$/.test(e.protocol)?(e.search="",e.hash="",r||(e.pathname=e.pathname.replace(/[^\/]*$/,"index.html")),e.href):"index.html"}catch{return"index.html"}}function le(t){return se()+"#menu/"+encodeURIComponent(t)}function ge(t){return se()+"#club?sid="+encodeURIComponent(t)}function he(){let t=document.getElementById("storeSelect");t&&(t.innerHTML=z.map(r=>`<option value="${r.id}" ${r.id===c?"selected":""}>${m(r.name)} (${m(r.cat)})</option>`).join(""),t.value=c)}function I(t=T){let{active:r}=K(c);document.querySelectorAll(".tab-btn").forEach(o=>{let d=!r&&o.dataset.tab!=="plan";o.classList.toggle("locked",d),o.setAttribute("aria-disabled",d?"true":"false"),o.setAttribute("role","tab"),o.title=d?"\u0628\u0631\u0627\u06CC \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0627\u0632 \u0627\u06CC\u0646 \u0628\u062E\u0634\u060C \u0627\u0628\u062A\u062F\u0627 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u0631\u0627 \u0641\u0639\u0627\u0644 \u06A9\u0646\u06CC\u062F.":""}),!r&&t!=="plan"&&(t="plan",g("\u0628\u0631\u0627\u06CC \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0627\u0632 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A\u060C \u0644\u0637\u0641\u0627\u064B \u06CC\u06A9\u06CC \u0627\u0632 \u067E\u0644\u0646\u200C\u0647\u0627\u06CC \u0627\u0634\u062A\u0631\u0627\u06A9 \u0631\u0627 \u0641\u0639\u0627\u0644 \u06A9\u0646\u06CC\u062F.","warn")),T=t,document.querySelectorAll(".tab-btn").forEach(o=>{let d=o.dataset.tab===t;o.classList.toggle("on",d),o.setAttribute("aria-selected",d?"true":"false")});let e=document.getElementById("mainTabContainer");t==="plan"?fe(e):t==="products"?A(e):t==="theme"?F(e):t==="qr"?Se(e):t==="club"&&H(e)}function fe(t){var s,a;let r=q(c),{active:e,upcoming:o,invoices:d,curPlan:p}=K(c),u=e?"":`
  <div class="sub-gating-banner">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
   <div>
    <strong>\u062F\u0633\u062A\u0631\u0633\u06CC \u0628\u0647 \u067E\u0646\u0644 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0641\u0639\u0644\u0627\u064B \u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u0627\u0633\u062A:</strong>
    \u0627\u06CC\u0646 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0641\u0639\u0627\u0644 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u0646\u062F\u0627\u0631\u062F. \u0628\u0631\u0627\u06CC \u062F\u0633\u062A\u0631\u0633\u06CC \u0628\u0647 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0645\u062D\u0635\u0648\u0644\u0627\u062A\u060C \u0642\u0627\u0644\u0628 \u0645\u0646\u0648\u060C \u06A9\u062F QR \u0648 \u0628\u0627\u0634\u06AF\u0627\u0647 \u0645\u0634\u062A\u0631\u06CC\u0627\u0646\u060C \u06CC\u06A9\u06CC \u0627\u0632 \u067E\u0644\u0646\u200C\u0647\u0627\u06CC \u06F3\u06F0\u0631\u0648\u0632\u0647\u0654 \u0632\u06CC\u0631 \u0631\u0627 \u0627\u0646\u062A\u062E\u0627\u0628 \u0648 \u0641\u0639\u0627\u0644 \u06A9\u0646\u06CC\u062F.
   </div>
  </div>`;t.innerHTML=u+`
  <div class="sub-status-box">
   <div class="sub-icon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
   </div>
   <div class="sub-details">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px">
     <h3>${p?`\u067E\u0644\u0646 ${m(p.name)}`:"\u0627\u0634\u062A\u0631\u0627\u06A9 \u0641\u0639\u0627\u0644 \u06CC\u0627\u0641\u062A \u0646\u0634\u062F"}</h3>
     <span class="pill ${e?"active":""}">${e?"\u2713 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0641\u0639\u0627\u0644 \u0627\u0633\u062A":"\u063A\u06CC\u0631\u0641\u0639\u0627\u0644"}</span>
    </div>
    <p>
     ${e?`\u0627\u0639\u062A\u0628\u0627\u0631 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0641\u0639\u0644\u06CC \u0634\u0645\u0627 \u062A\u0627 <b>${new Date(e.end).toLocaleDateString("fa-IR")}</b> \u0627\u0633\u062A (\u0628\u062F\u0648\u0646 \u062A\u0645\u062F\u06CC\u062F \u0627\u062C\u0628\u0627\u0631\u06CC).`:"\u0628\u0627 \u0641\u0639\u0627\u0644\u200C\u06A9\u0631\u062F\u0646 \u06CC\u06A9\u06CC \u0627\u0632 \u067E\u0644\u0646\u200C\u0647\u0627\u06CC \u0632\u06CC\u0631\u060C \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644\u060C \u0644\u06CC\u0646\u06A9 \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0648 \u06A9\u062F QR \u0641\u0648\u0631\u0627\u064B \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0645\u0634\u062A\u0631\u06CC\u200C\u0647\u0627 \u0642\u0631\u0627\u0631 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F."}
    </p>
    ${o.length?`<div style="margin-top:10px;font-size:.84rem;color:var(--teal-ink);font-weight:800">
      \u062F\u0648\u0631\u0647\u0654 \u0628\u0639\u062F\u06CC \u0631\u0632\u0631\u0648 \u0634\u062F\u0647 \u062F\u0631 \u0635\u0641: \u067E\u0644\u0646 ${((s=_.find(i=>i.id===o[0].plan))==null?void 0:s.name)||o[0].plan} \u0627\u0632 ${new Date(o[0].start).toLocaleDateString("fa-IR")} \u062A\u0627 ${new Date(o[0].end).toLocaleDateString("fa-IR")}
    </div>`:""}
   </div>
   <div>
    <button class="btn gold sm" id="quickRenewBtn">\u0627\u0646\u062A\u062E\u0627\u0628 \u06CC\u0627 \u062A\u0645\u062F\u06CC\u062F \u067E\u0644\u0646</button>
   </div>
  </div>

  <div class="card">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u067E\u0644\u0646\u200C\u0647\u0627\u06CC \u0627\u0634\u062A\u0631\u0627\u06A9 \u06F3\u06F0 \u0631\u0648\u0632\u0647 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644</h2>
     <p class="card-subtitle">\u0647\u0631 \u062F\u0648\u0631\u0647 \u06F3\u06F0 \u0631\u0648\u0632 \u0627\u0633\u062A \u0648 \u062A\u0645\u062F\u06CC\u062F \u062E\u0648\u062F\u06A9\u0627\u0631 \u0646\u062F\u0627\u0631\u062F. \u0627\u06AF\u0631 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0641\u0639\u0627\u0644\u06CC \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u06CC\u062F\u060C \u062F\u0648\u0631\u0647\u0654 \u0628\u0639\u062F\u06CC \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u062F\u0631 \u0635\u0641 \u0642\u0631\u0627\u0631 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F.</p>
    </div>
   </div>
   <div class="plans-grid">
    ${_.map(i=>{let n=e&&e.plan===i.id;return`
      <div class="plan-card ${i.pop?"recommended":""}">
       ${i.pop?'<span class="plan-ribbon">\u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0645\u0627</span>':""}
       <h3 class="plan-name">\u067E\u0644\u0646 ${m(i.name)}</h3>
       <p class="plan-desc">${m(i.desc)}</p>
       <div class="plan-price">
        <b>${$(i.price)}</b>
        <small>\u062A\u0648\u0645\u0627\u0646 / \u06F3\u06F0 \u0631\u0648\u0632</small>
       </div>
       <button class="btn ${i.pop?"teal":"ghost"} wide" type="button" data-admin-act="choosePlan" data-id="${i.id}">
        ${n?"\u062A\u0645\u062F\u06CC\u062F \u0628\u0631\u0627\u06CC \u062F\u0648\u0631\u0647 \u0628\u0639\u062F\u06CC":`\u0627\u0646\u062A\u062E\u0627\u0628 \u067E\u0644\u0646 ${i.name}`}
       </button>
       <ul class="plan-features">
        ${i.feats.map(([b,h])=>`
         <li class="${h?"inc":"exc"}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${h?'<path d="M20 6L9 17l-5-5"/>':'<path d="M18 6L6 18M6 6l12 12"/>'}</svg>
          <span>${m(b)}</span>
         </li>
        `).join("")}
       </ul>
      </div>`}).join("")}
   </div>
  </div>

  <div class="card">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628\u200C\u0647\u0627 \u0648 \u0633\u0648\u0627\u0628\u0642 \u067E\u0631\u062F\u0627\u062E\u062A</h2>
     <p class="card-subtitle">\u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628\u200C\u0647\u0627\u06CC ${m(r.name)}\u061B \u0627\u0645\u06A9\u0627\u0646 \u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0648 \u0641\u0639\u0627\u0644\u200C\u0633\u0627\u0632\u06CC \u0641\u0648\u0631\u06CC.</p>
    </div>
   </div>
   <div class="table-responsive">
    <table class="data-table">
     <thead>
      <tr>
       <th>\u0634\u0646\u0627\u0633\u0647 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628</th>
       <th>\u0639\u0646\u0648\u0627\u0646 \u0648 \u067E\u0644\u0646</th>
       <th>\u0645\u0628\u0644\u063A (\u062A\u0648\u0645\u0627\u0646)</th>
       <th>\u062A\u0627\u0631\u06CC\u062E \u0635\u062F\u0648\u0631</th>
       <th>\u0648\u0636\u0639\u06CC\u062A</th>
       <th>\u0639\u0645\u0644\u06CC\u0627\u062A</th>
      </tr>
     </thead>
     <tbody>
      ${d.length===0?'<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--muted)">\u0647\u0646\u0648\u0632 \u0647\u06CC\u0686 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.</td></tr>':d.map(i=>`
        <tr>
         <td data-th="\u0634\u0646\u0627\u0633\u0647 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628"><code>${m(i.id)}</code></td>
         <td data-th="\u0639\u0646\u0648\u0627\u0646 \u0648 \u067E\u0644\u0646"><b>${m(i.title)}</b></td>
         <td data-th="\u0645\u0628\u0644\u063A (\u062A\u0648\u0645\u0627\u0646)"><b>${$(i.amount)} \u062A\u0648\u0645\u0627\u0646</b></td>
         <td data-th="\u062A\u0627\u0631\u06CC\u062E \u0635\u062F\u0648\u0631">${new Date(i.created||k()).toLocaleDateString("fa-IR")}</td>
         <td data-th="\u0648\u0636\u0639\u06CC\u062A">
          ${i.paid?'<span class="pill active">\u2713 \u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u062B\u0628\u062A \u0634\u062F</span>':i.canceled?'<span class="pill danger">\u0644\u063A\u0648 \u0634\u062F\u0647</span>':'<span class="pill gold">\u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u067E\u0631\u062F\u0627\u062E\u062A</span>'}
         </td>
         <td data-th="\u0639\u0645\u0644\u06CC\u0627\u062A">
          ${!i.paid&&!i.canceled?`
           <div style="display:flex;gap:6px">
            <button class="btn teal sm" type="button" data-admin-act="payInvoiceSim" data-id="${i.id}">\u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC</button>
            <button class="btn danger sm" type="button" data-admin-act="cancelInvoice" data-id="${i.id}">\u0644\u063A\u0648</button>
           </div>
          `:'<small class="muted">\u2014</small>'}
         </td>
        </tr>
      `).join("")}
     </tbody>
    </table>
   </div>
  </div>
 `,(a=document.getElementById("quickRenewBtn"))==null||a.addEventListener("click",()=>{var i;(i=document.querySelector(".plans-grid"))==null||i.scrollIntoView({behavior:"smooth",block:"start"})})}function xe(t){let r=_.find(d=>d.id===t);if(!r)return;let e=q(c),o=l.menuSubscription;if(o.invoices.some(d=>d.sid===c&&!d.paid&&!d.canceled))return g("\u06CC\u06A9 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628 \u067E\u0631\u062F\u0627\u062E\u062A\u200C\u0646\u0634\u062F\u0647 \u062F\u0627\u0631\u06CC\u062F\u061B \u0627\u0628\u062A\u062F\u0627 \u0622\u0646 \u0631\u0627 \u067E\u0631\u062F\u0627\u062E\u062A \u06CC\u0627 \u0644\u063A\u0648 \u06A9\u0646\u06CC\u062F.","warn");B({title:`\u0627\u0646\u062A\u062E\u0627\u0628 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0645\u0646\u0648\u06CC ${m(r.name)}`,body:`
   <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
    <div style="font-size:1.8rem">\u{1F4CB}</div>
    <div>
     <div style="font-size:1.05rem;font-weight:900">\u067E\u0644\u0646 ${m(r.name)} \xB7 \u06F3\u06F0 \u0631\u0648\u0632\u0647</div>
     <div style="color:var(--teal-ink);font-weight:800">${$(r.price)} \u062A\u0648\u0645\u0627\u0646 / \u062F\u0648\u0631\u0647 \u06F3\u06F0 \u0631\u0648\u0632\u0647</div>
    </div>
   </div>
   <p style="margin:0 0 10px;color:var(--text);font-size:.9rem;line-height:1.6">
    \u0627\u06CC\u0646 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0628\u0631\u0627\u06CC \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u0648 \u06A9\u062F QR \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 <b>${m(e.name)}</b> \u0635\u0627\u062F\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F. \u062A\u0645\u062F\u06CC\u062F \u062E\u0648\u062F\u06A9\u0627\u0631 \u0627\u062C\u0628\u0627\u0631\u06CC \u0646\u062F\u0627\u0631\u062F \u0648 \u062F\u0631 \u0635\u0648\u0631\u062A \u062F\u0627\u0634\u062A\u0646 \u062F\u0648\u0631\u0647 \u0641\u0639\u0627\u0644\u060C \u062F\u0648\u0631\u0647 \u062C\u062F\u06CC\u062F \u0628\u0647 \u0635\u0641 \u0627\u0636\u0627\u0641\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.
   </p>
   <div style="background:var(--surface2);padding:10px 14px;border-radius:12px;border:1px solid var(--line);font-size:.82rem;color:var(--muted)">
    \u2139\uFE0F \u0627\u06CC\u0646 \u0641\u0631\u0627\u06CC\u0646\u062F \u062F\u0631 \u0646\u0633\u062E\u0647\u0654 \u0646\u0645\u0627\u06CC\u0634\u06CC \u0634\u0628\u06CC\u0647\u200C\u0633\u0627\u0632\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u062A\u0631\u0627\u06A9\u0646\u0634 \u0648\u0627\u0642\u0639\u06CC \u0627\u0646\u062C\u0627\u0645 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \u067E\u0633 \u0627\u0632 \u0635\u062F\u0648\u0631 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628\u060C \u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0631\u0627 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u06CC\u062F \u062A\u0627 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0645\u0646\u0648 \u0641\u0639\u0627\u0644 \u0634\u0648\u062F.
   </div>
  `,actions:[{t:"\u0627\u0646\u0635\u0631\u0627\u0641",cls:"ghost",close:!0},{t:"\u0635\u062F\u0648\u0631 \u0648 \u062B\u0628\u062A \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628",cls:"teal",close:!0,fn:()=>{if(o.invoices.some(u=>u.sid===c&&!u.paid&&!u.canceled))return;let d;do d="INV-M"+Math.floor(1e5+Math.random()*9e5);while(o.invoices.some(u=>u.id===d));let p={id:d,sid:c,title:`\u0627\u0634\u062A\u0631\u0627\u06A9 \u06F3\u06F0 \u0631\u0648\u0632\u0647 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \xB7 \u067E\u0644\u0646 ${r.name}`,plan:r.id,amount:r.price,days:30,paid:!1,created:k()};o.invoices.push(p),v(),g(`\u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628 \u067E\u0644\u0646 ${r.name} \u0635\u0627\u062F\u0631 \u0634\u062F\u061B \u062D\u0627\u0644\u0627 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u06CC\u062F \u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0631\u0627 \u0627\u0646\u062C\u0627\u0645 \u062F\u0647\u06CC\u062F.`),I("plan")}}]})}function ve(t){let r=l.menuSubscription,e=r.invoices.find(n=>n.id===t);if(!e||e.paid||e.canceled)return;let o=_.find(n=>n.id===e.plan)||{name:e.plan,price:e.amount},d=e.sid,p=r.periods.filter(n=>n.sid===d&&n.end>k()),u=p.length?Math.max(...p.map(n=>n.end)):0,s=Math.max(k(),u),a=s+(e.days||30)*864e5,i=u>k();B({title:"\u062A\u0623\u06CC\u06CC\u062F \u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0627\u0634\u062A\u0631\u0627\u06A9",body:`
   <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
    <div style="font-size:1.8rem">\u{1F4B3}</div>
    <div>
     <div style="font-size:1.05rem;font-weight:900">${m(e.title)}</div>
     <div style="color:var(--teal-ink);font-weight:800">\u0645\u0628\u0644\u063A \u0642\u0627\u0628\u0644 \u067E\u0631\u062F\u0627\u062E\u062A: ${$(e.amount)} \u062A\u0648\u0645\u0627\u0646</div>
    </div>
   </div>
   <div style="background:var(--surface2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:12px;font-size:.88rem">
    <div style="display:flex;justify-content:space-between;margin-bottom:6px">
     <span class="muted">\u062A\u0627\u0631\u06CC\u062E \u0634\u0631\u0648\u0639 \u0627\u0639\u062A\u0628\u0627\u0631:</span>
     <b>${new Date(s).toLocaleDateString("fa-IR")}</b>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:6px">
     <span class="muted">\u062A\u0627\u0631\u06CC\u062E \u067E\u0627\u06CC\u0627\u0646 \u0627\u0639\u062A\u0628\u0627\u0631:</span>
     <b>${new Date(a).toLocaleDateString("fa-IR")}</b>
    </div>
    <div style="display:flex;justify-content:space-between">
     <span class="muted">\u0648\u0636\u0639\u06CC\u062A \u062F\u0648\u0631\u0647:</span>
     <b>${i?"\u0631\u0632\u0631\u0648 \u062F\u0631 \u0635\u0641 (\u067E\u0633 \u0627\u0632 \u062F\u0648\u0631\u0647 \u0641\u0639\u0644\u06CC)":"\u0641\u0639\u0627\u0644\u200C\u0633\u0627\u0632\u06CC \u0641\u0648\u0631\u06CC \u0627\u0632 \u0627\u0645\u0631\u0648\u0632"}</b>
    </div>
   </div>
   <p style="margin:0;font-size:.82rem;color:var(--muted);line-height:1.5">
    \u{1F4A1} \u0627\u06CC\u0646 \u067E\u0631\u062F\u0627\u062E\u062A \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u0634\u0628\u06CC\u0647\u200C\u0633\u0627\u0632\u06CC \u0627\u0633\u062A \u0648 \u062A\u0631\u0627\u06A9\u0646\u0634 \u0628\u0627\u0646\u06A9\u06CC \u0648\u0627\u0642\u0639\u06CC \u0627\u0646\u062C\u0627\u0645 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \u0628\u0639\u062F \u0627\u0632 \u062A\u0623\u06CC\u06CC\u062F\u060C \u062F\u0648\u0631\u0647\u0654 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0645\u0646\u0648 \u062B\u0628\u062A \u0645\u06CC\u200C\u0634\u0648\u062F.
   </p>
  `,actions:[{t:"\u0627\u0646\u0635\u0631\u0627\u0641",cls:"ghost",close:!0},{t:"\u062A\u0623\u06CC\u06CC\u062F \u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC",cls:"teal",close:!0,fn:()=>{e.paid||e.canceled||(e.paid=!0,e.paidAt=k(),e.start=s,e.end=a,r.periods.push({sid:d,plan:e.plan,start:s,end:a,invoice:e.id}),v(),g("\u067E\u0631\u062F\u0627\u062E\u062A \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u062B\u0628\u062A \u0634\u062F \u0648 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u0641\u0639\u0627\u0644 \u0634\u062F."),I("plan"))}}]})}function we(t){let e=l.menuSubscription.invoices.find(o=>o.id===t);!e||e.paid||e.canceled||B({title:"\u0644\u063A\u0648 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644",body:`
   <p style="margin:0 0 10px;font-size:.92rem;line-height:1.6">
    \u0622\u06CC\u0627 \u0627\u0632 \u0644\u063A\u0648 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628 <b>\xAB${m(e.title)}\xBB</b> \u0628\u0647 \u0645\u0628\u0644\u063A <b>${$(e.amount)} \u062A\u0648\u0645\u0627\u0646</b> \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062F\u0627\u0631\u06CC\u062F\u061F
   </p>
   <p style="margin:0;font-size:.82rem;color:var(--muted)">
    \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628 \u067E\u0631\u062F\u0627\u062E\u062A\u200C\u0646\u0634\u062F\u0647 \u0644\u063A\u0648 \u062E\u0648\u0627\u0647\u062F \u0634\u062F \u0648 \u062F\u0648\u0631\u0647\u200C\u0647\u0627\u06CC \u0641\u0639\u0627\u0644 \u0642\u0628\u0644\u06CC \u062A\u063A\u06CC\u06CC\u0631\u06CC \u0646\u062E\u0648\u0627\u0647\u0646\u062F \u06A9\u0631\u062F.
   </p>
  `,actions:[{t:"\u0627\u0646\u0635\u0631\u0627\u0641",cls:"ghost",close:!0},{t:"\u0644\u063A\u0648 \u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628",cls:"danger",close:!0,fn:()=>{e.paid||(e.canceled=!0,e.canceledAt=k(),v(),g("\u0635\u0648\u0631\u062A\u062D\u0633\u0627\u0628 \u0644\u063A\u0648 \u0634\u062F."),I("plan"))}}]})}var Y="",P="all";function ce(){let{curPlan:t}=K(c);return t&&t.id==="basic"?80:1/0}function ye(t,r){let e=l.menuProducts[c]||[],o=e.findIndex(s=>s.id===t);if(o===-1)return;let d=e[o].sec||"\u0639\u0645\u0648\u0645\u06CC",p=o+r;for(;p>=0&&p<e.length&&(e[p].sec||"\u0639\u0645\u0648\u0645\u06CC")!==d;)p+=r;if(p<0||p>=e.length)return g("\u0627\u06CC\u0646 \u0645\u062D\u0635\u0648\u0644 \u062F\u0631 \u062F\u0633\u062A\u0647\u0654 \u062E\u0648\u062F\u0634 \u062C\u0627\u06CC \u0628\u0627\u0644\u0627\u062A\u0631 \u06CC\u0627 \u067E\u0627\u06CC\u06CC\u0646\u200C\u062A\u0631\u06CC \u0646\u062F\u0627\u0631\u062F.","warn");let u=e[o];e[o]=e[p],e[p]=u,v(),A(document.getElementById("mainTabContainer"))}function ke(){var u;let t=l.menuProducts[c]||[],r=()=>{let s=[];return t.forEach(a=>{let i=a.sec||"\u0639\u0645\u0648\u0645\u06CC";s.includes(i)||s.push(i)}),s},e=()=>{let s=r();return s.map((a,i)=>{let n=t.filter(b=>(b.sec||"\u0639\u0645\u0648\u0645\u06CC")===a).length;return`
    <div class="cat-row" style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--surface2);border:1px solid var(--line);border-radius:12px;gap:8px">
     <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0">
      <span class="pill" style="flex:none">${$(n)} \u0645\u062D\u0635\u0648\u0644</span>
      <b style="font-size:.92rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m(a)}</b>
     </div>
     <div class="cat-actions" style="display:flex;gap:4px;flex:none">
      <button class="btn ghost sm" data-cat-up="${i}" ${i===0?"disabled":""} title="\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u0628\u0627\u0644\u0627">\u25B2</button>
      <button class="btn ghost sm" data-cat-down="${i}" ${i===s.length-1?"disabled":""} title="\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u067E\u0627\u06CC\u06CC\u0646">\u25BC</button>
      <button class="btn ghost sm" data-cat-rename="${m(a)}" title="\u062A\u063A\u06CC\u06CC\u0631 \u0646\u0627\u0645">\u0648\u06CC\u0631\u0627\u06CC\u0634</button>
      <button class="btn danger sm" data-cat-del="${m(a)}" title="\u062D\u0630\u0641 \u062F\u0633\u062A\u0647">\u2715</button>
     </div>
    </div>
   `}).join("")||'<div style="text-align:center;color:var(--muted);padding:14px">\u0647\u0646\u0648\u0632 \u062F\u0633\u062A\u0647\u200C\u0627\u06CC \u0628\u0631\u0627\u06CC \u0645\u062D\u0635\u0648\u0644\u0627\u062A \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.</div>'},o=B({title:"\u0645\u062F\u06CC\u0631\u06CC\u062A \u062F\u0633\u062A\u0647\u200C\u0647\u0627\u06CC \u0645\u0646\u0648",wide:!0,body:`
   <div style="margin-bottom:16px">
    <div class="cat-input-row" style="display:flex;gap:8px;margin-bottom:12px">
     <input type="text" class="form-control" id="newCatInp" placeholder="\u0646\u0627\u0645 \u062F\u0633\u062A\u0647\u0654 \u062C\u062F\u06CC\u062F\u061B \u0645\u062B\u0644\u0627\u064B \u0646\u0648\u0634\u06CC\u062F\u0646\u06CC \u06AF\u0631\u0645 \u06CC\u0627 \u062F\u0633\u0631" style="flex:1">
     <button class="btn teal" id="addCatBtn">\u0627\u0641\u0632\u0648\u062F\u0646 \u062F\u0633\u062A\u0647</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto" id="catItemsWrap">
     ${e()}
    </div>
   </div>
  `,actions:[{t:"\u0628\u0633\u062A\u0646",cls:"ghost",close:!0}]}),d=()=>{let s=o.querySelector("#catItemsWrap");s&&(s.innerHTML=e()),p(),A(document.getElementById("mainTabContainer"))},p=()=>{o.querySelectorAll("[data-cat-rename]").forEach(s=>{s.onclick=()=>{let a=s.dataset.catRename,i=prompt(`\u0646\u0627\u0645 \u062C\u062F\u06CC\u062F \u0628\u0631\u0627\u06CC \u062F\u0633\u062A\u0647 \xAB${a}\xBB:`,a);if(i&&i.trim()&&i.trim()!==a){let n=i.trim();t.forEach(b=>{(b.sec||"\u0639\u0645\u0648\u0645\u06CC")===a&&(b.sec=n)}),v(),g(`\u0646\u0627\u0645 \u062F\u0633\u062A\u0647\u0654 \xAB${a}\xBB \u0628\u0647 \xAB${n}\xBB \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0631\u062F.`),d()}}}),o.querySelectorAll("[data-cat-del]").forEach(s=>{s.onclick=()=>{let a=s.dataset.catDel,i=t.filter(n=>(n.sec||"\u0639\u0645\u0648\u0645\u06CC")===a).length;confirm(`\u062F\u0633\u062A\u0647\u0654 \xAB${a}\xBB \u062D\u0630\u0641 \u0634\u0648\u062F\u061F ${i>0?`(${i} \u0645\u062D\u0635\u0648\u0644 \u0628\u0647 \u062F\u0633\u062A\u0647\u0654 \u0639\u0645\u0648\u0645\u06CC \u0645\u0646\u062A\u0642\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F)`:""}`)&&(t.forEach(n=>{(n.sec||"\u0639\u0645\u0648\u0645\u06CC")===a&&(n.sec="\u0639\u0645\u0648\u0645\u06CC")}),v(),g(`\u062F\u0633\u062A\u0647\u0654 \u0645\u0646\u0648 \xAB${a}\xBB \u062D\u0630\u0641 \u0634\u062F.`),d())}}),o.querySelectorAll("[data-cat-up]").forEach(s=>{s.onclick=()=>{let a=+s.dataset.catUp,i=r();if(a<=0)return;let n=i[a-1],b=i[a];i[a-1]=b,i[a]=n;let h=[];i.forEach(w=>{t.filter(y=>(y.sec||"\u0639\u0645\u0648\u0645\u06CC")===w).forEach(y=>h.push(y))}),t.splice(0,t.length,...h),v(),d()}}),o.querySelectorAll("[data-cat-down]").forEach(s=>{s.onclick=()=>{let a=+s.dataset.catDown,i=r();if(a>=i.length-1)return;let n=i[a+1],b=i[a];i[a+1]=b,i[a]=n;let h=[];i.forEach(w=>{t.filter(y=>(y.sec||"\u0639\u0645\u0648\u0645\u06CC")===w).forEach(y=>h.push(y))}),t.splice(0,t.length,...h),v(),d()}})};(u=o.querySelector("#addCatBtn"))==null||u.addEventListener("click",()=>{let s=o.querySelector("#newCatInp"),a=s==null?void 0:s.value.trim();if(!a)return g("\u0646\u0627\u0645 \u062F\u0633\u062A\u0647 \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F.","warn");if(r().includes(a))return g("\u0627\u06CC\u0646 \u062F\u0633\u062A\u0647 \u0627\u0632 \u0642\u0628\u0644 \u0648\u062C\u0648\u062F \u062F\u0627\u0631\u062F.","warn");if(t.length>=ce())return g("\u062F\u0631 \u067E\u0644\u0646 \u067E\u0627\u06CC\u0647 \u062D\u062F\u0627\u06A9\u062B\u0631 \u06F8\u06F0 \u0645\u062D\u0635\u0648\u0644 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u06CC\u062F \u062B\u0628\u062A \u06A9\u0646\u06CC\u062F. \u0628\u0631\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u062D\u0635\u0648\u0644 \u0628\u06CC\u0634\u062A\u0631\u060C \u067E\u0644\u0646 \u0631\u0627 \u0627\u0631\u062A\u0642\u0627 \u062F\u0647\u06CC\u062F.","warn");t.push({id:"p_"+c+"_"+Date.now().toString(36),title:"\u0645\u062D\u0635\u0648\u0644 \u062C\u062F\u06CC\u062F "+a,price:5e4,sec:a,desc:"",avail:1}),v(),s.value="",g(`\u062F\u0633\u062A\u0647\u0654 \xAB${a}\xBB \u0627\u06CC\u062C\u0627\u062F \u0634\u062F.`),d()}),p()}function A(t){var p,u,s;let r=q(c),e=l.menuProducts[c]||[],o=["all",...new Set(e.map(a=>a.sec).filter(Boolean))];o.includes(P)||(P="all");let d=e.filter(a=>{let i=P==="all"||a.sec===P,n=Y.trim().toLowerCase(),b=!n||a.title.toLowerCase().includes(n)||a.desc&&a.desc.toLowerCase().includes(n);return i&&b});t.innerHTML=`
  <div class="card">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u0645\u062D\u0635\u0648\u0644\u0627\u062A \u0645\u0646\u0648 (${$(e.length)} \u0645\u062D\u0635\u0648\u0644)</h2>
     <p class="card-subtitle">\u0642\u06CC\u0645\u062A \u0648 \u0645\u0648\u062C\u0648\u062F\u06CC \u0631\u0627 \u0628\u0647\u200C\u0631\u0648\u0632 \u06A9\u0646\u06CC\u062F\u061B \u0645\u062D\u0635\u0648\u0644\u0627\u062A \u0631\u0627 \u0647\u0645 \u0645\u0631\u062A\u0628 \u06CC\u0627 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u06A9\u0646\u06CC\u062F.</p>
    </div>
    <div style="display:flex;gap:8px">
     <button class="btn ghost" id="manageCatsBtn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
      \u0645\u062F\u06CC\u0631\u06CC\u062A \u062F\u0633\u062A\u0647\u200C\u0647\u0627
     </button>
     <button class="btn teal" id="addNewProdBtn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
      \u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u062D\u0635\u0648\u0644 \u062C\u062F\u06CC\u062F
     </button>
    </div>
   </div>

   <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap">
    <div style="flex:1;min-width:240px">
     <input type="search" class="form-control" id="prodSearchInp" aria-label="\u062C\u0633\u062A\u062C\u0648\u06CC \u0645\u062D\u0635\u0648\u0644" placeholder="\u062C\u0633\u062A\u062C\u0648 \u062F\u0631 \u0646\u0627\u0645 \u0648 \u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0645\u062D\u0635\u0648\u0644\u2026" value="${m(Y)}">
    </div>
    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px" id="prodCatChips">
     ${o.map(a=>`
      <button class="btn sm ${P===a?"teal":"ghost"}" data-cat="${m(a)}">
       ${a==="all"?"\u0647\u0645\u0647 \u062F\u0633\u062A\u0647\u200C\u0647\u0627":m(a)}
      </button>
     `).join("")}
    </div>
   </div>

   <div class="table-responsive">
    <table class="data-table">
     <thead>
      <tr>
       <th>\u062A\u0635\u0648\u06CC\u0631</th>
       <th>\u0646\u0627\u0645 \u0648 \u0645\u0634\u062E\u0635\u0627\u062A</th>
       <th>\u062F\u0633\u062A\u0647 \u0645\u0646\u0648</th>
       <th>\u0642\u06CC\u0645\u062A (\u062A\u0648\u0645\u0627\u0646)</th>
       <th>\u0645\u0648\u062C\u0648\u062F</th>
       <th>\u062A\u0631\u062A\u06CC\u0628</th>
       <th>\u0639\u0645\u0644\u06CC\u0627\u062A</th>
      </tr>
     </thead>
     <tbody>
      ${d.length===0?'<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--muted)">\u0645\u062D\u0635\u0648\u0644\u06CC \u0628\u0627 \u0627\u06CC\u0646 \u0639\u0628\u0627\u0631\u062A \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.</td></tr>':d.map((a,i)=>`
        <tr class="${a.avail===0?"na":""}">
         <td data-th="\u062A\u0635\u0648\u06CC\u0631" class="td-thumb">
          <div class="prod-thumb">
           <img ${j(a.img||"data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2394a3b8%22 stroke-width=%222%22><path d=%22M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z%22/></svg>",{cssWidth:56})} alt="">
          </div>
         </td>
         <td data-th="\u0646\u0627\u0645 \u0648 \u0645\u0634\u062E\u0635\u0627\u062A" class="td-main">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
           <b>${m(a.title)}</b>
           ${a.pop?'<span class="pill gold" style="font-size:.68rem">\u0645\u062D\u0628\u0648\u0628</span>':""}
          </div>
          <small class="muted" style="display:block;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m(a.desc||"")}</small>
         </td>
         <td data-th="\u062F\u0633\u062A\u0647 \u0645\u0646\u0648"><span class="pill">${m(a.sec||"\u0639\u0645\u0648\u0645\u06CC")}</span></td>
         <td data-th="\u0642\u06CC\u0645\u062A (\u062A\u0648\u0645\u0627\u0646)">
          <input class="price-input" type="text" inputmode="numeric" aria-label="\u0642\u06CC\u0645\u062A ${m(a.title)}" value="${$(a.price)}" data-pid="${a.id}" title="\u0642\u06CC\u0645\u062A \u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u06CC\u062F \u0648 Enter \u0628\u0632\u0646\u06CC\u062F \u06CC\u0627 \u0628\u06CC\u0631\u0648\u0646 \u0627\u0632 \u06A9\u0627\u062F\u0631 \u06A9\u0644\u06CC\u06A9 \u06A9\u0646\u06CC\u062F.">
         </td>
         <td data-th="\u0645\u0648\u062C\u0648\u062F">
          <label class="switch" title="\u062A\u063A\u06CC\u06CC\u0631 \u0648\u0636\u0639\u06CC\u062A \u0645\u0648\u062C\u0648\u062F\u06CC \u0645\u062D\u0635\u0648\u0644">
           <input type="checkbox" ${a.avail!==0?"checked":""} data-avail-pid="${a.id}" aria-label="\u0645\u0648\u062C\u0648\u062F\u06CC ${m(a.title)}">
           <span class="slider"></span>
          </label>
         </td>
         <td data-th="\u062A\u0631\u062A\u06CC\u0628">
          <div style="display:flex;gap:4px">
           <button class="btn ghost sm" type="button" data-admin-act="moveProduct" data-id="${a.id}" data-dir="-1" title="\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u0628\u0627\u0644\u0627" aria-label="\u0627\u0646\u062A\u0642\u0627\u0644 ${m(a.title)} \u0628\u0647 \u0628\u0627\u0644\u0627" style="padding:4px 8px">\u25B2</button>
           <button class="btn ghost sm" type="button" data-admin-act="moveProduct" data-id="${a.id}" data-dir="1" title="\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u067E\u0627\u06CC\u06CC\u0646" aria-label="\u0627\u0646\u062A\u0642\u0627\u0644 ${m(a.title)} \u0628\u0647 \u067E\u0627\u06CC\u06CC\u0646" style="padding:4px 8px">\u25BC</button>
          </div>
         </td>
         <td data-th="\u0639\u0645\u0644\u06CC\u0627\u062A" class="td-actions">
          <div style="display:flex;gap:6px">
           <button class="btn ghost sm" type="button" data-admin-act="openProductModal" data-id="${a.id}" title="\u0648\u06CC\u0631\u0627\u06CC\u0634">\u0648\u06CC\u0631\u0627\u06CC\u0634</button>
           <button class="btn danger sm" type="button" data-admin-act="deleteProduct" data-id="${a.id}" title="\u062D\u0630\u0641">\u062D\u0630\u0641</button>
          </div>
         </td>
        </tr>
      `).join("")}
     </tbody>
    </table>
   </div>
  </div>
 `,(p=document.getElementById("addNewProdBtn"))==null||p.addEventListener("click",()=>pe()),(u=document.getElementById("manageCatsBtn"))==null||u.addEventListener("click",()=>ke()),(s=document.getElementById("prodSearchInp"))==null||s.addEventListener("input",a=>{let i=a.target.selectionStart;Y=a.target.value,A(t);let n=document.getElementById("prodSearchInp");if(n){n.focus();try{n.setSelectionRange(i,i)}catch{}}}),document.querySelectorAll("#prodCatChips button").forEach(a=>{a.addEventListener("click",()=>{P=a.dataset.cat,A(t)})}),document.querySelectorAll(".price-input").forEach(a=>{a.addEventListener("blur",()=>{let i=be(a.value),b=l.menuProducts[c].find(h=>h.id===a.dataset.pid);b&&(i>0?b.price!==i&&(b.price=i,v(),g("\u0642\u06CC\u0645\u062A \u0645\u062D\u0635\u0648\u0644 \u0628\u0647\u200C\u0631\u0648\u0632 \u0634\u062F.")):g("\u0642\u06CC\u0645\u062A \u0648\u0627\u0631\u062F\u0634\u062F\u0647 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A\u061B \u0642\u06CC\u0645\u062A \u0642\u0628\u0644\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06A9\u0631\u062F.","warn"),a.value=$(b.price),re(a))}),a.addEventListener("keydown",i=>{i.key==="Enter"&&a.blur()})}),document.querySelectorAll("[data-avail-pid]").forEach(a=>{a.addEventListener("change",()=>{let n=l.menuProducts[c].find(b=>b.id===a.dataset.availPid);n&&(n.avail=a.checked?1:0,v(),g(n.avail?"\u0645\u062D\u0635\u0648\u0644 \u0645\u0648\u062C\u0648\u062F \u0634\u062F.":"\u0645\u062D\u0635\u0648\u0644 \u0646\u0627\u0645\u0648\u062C\u0648\u062F \u0634\u062F."),A(t))})})}function pe(t=null){let r=l.menuProducts[c]||[],e=t?r.find(s=>s.id===t):null,o=[...new Set(r.map(s=>s.sec).filter(Boolean))],d=(e==null?void 0:e.img)||"",p=B({title:e?"\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u062D\u0635\u0648\u0644":"\u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u062D\u0635\u0648\u0644 \u062C\u062F\u06CC\u062F",wide:!1,body:`
   <form id="pForm" data-prevent-submit>
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:16px">
     <div class="prod-thumb" style="width:72px;height:72px;border-radius:16px;border:1px solid var(--line);overflow:hidden;flex:none">
      <img id="pPreviewImg" ${j(d||"data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2394a3b8%22 stroke-width=%222%22><path d=%22M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z%22/></svg>",{cssWidth:72,eager:!0})} style="width:100%;height:100%;object-fit:cover" alt="">
     </div>
     <div>
      <label class="btn ghost sm" style="cursor:pointer">
       \u0627\u0646\u062A\u062E\u0627\u0628 \u062A\u0635\u0648\u06CC\u0631 \u0645\u062D\u0635\u0648\u0644
       <input type="file" id="pImgInput" accept="image/*" style="display:none">
      </label>
      <small class="muted" style="display:block;margin-top:4px">\u0639\u06A9\u0633 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u0628\u0647 \u06F6\u06F4\u06F0 \u067E\u06CC\u06A9\u0633\u0644 \u0641\u0634\u0631\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F</small>
     </div>
    </div>

    <div class="form-group">
     <label for="pTitle">\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644 *</label>
     <input type="text" class="form-control" id="pTitle" value="${m((e==null?void 0:e.title)||"")}" required placeholder="\u0645\u062B\u0627\u0644: \u062F\u0628\u0644 \u0627\u0633\u067E\u0631\u0633\u0648">
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:12px">
     <div class="form-group">
      <label for="pPrice">\u0642\u06CC\u0645\u062A (\u062A\u0648\u0645\u0627\u0646) *</label>
      <input type="number" class="form-control" id="pPrice" value="${(e==null?void 0:e.price)||""}" required placeholder="\u0645\u062B\u0627\u0644: 65000">
     </div>
     <div class="form-group">
      <label for="pOld">\u0642\u06CC\u0645\u062A \u0642\u0628\u0644 (\u062A\u062E\u0641\u06CC\u0641)</label>
      <input type="number" class="form-control" id="pOld" value="${(e==null?void 0:e.old)||""}" placeholder="\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC">
     </div>
    </div>

    <div class="form-group">
     <label for="pSec">\u062F\u0633\u062A\u0647 \u0645\u0646\u0648</label>
     <input type="text" class="form-control" id="pSec" list="secDatalist" value="${m((e==null?void 0:e.sec)||o[0]||"\u0627\u0635\u0644\u06CC")}" placeholder="\u0627\u0646\u062A\u062E\u0627\u0628 \u06CC\u0627 \u062A\u0627\u06CC\u067E \u062F\u0633\u062A\u0647 \u062C\u062F\u06CC\u062F">
     <datalist id="secDatalist">
      ${o.map(s=>`<option value="${m(s)}">`).join("")}
     </datalist>
    </div>

    <div class="form-group">
     <label for="pDesc">\u062A\u0648\u0636\u06CC\u062D\u0627\u062A \u0648 \u062A\u0631\u06A9\u06CC\u0628\u0627\u062A</label>
     <textarea class="form-control" id="pDesc" rows="3" placeholder="\u062A\u0648\u0636\u06CC\u062D \u0645\u0648\u0627\u062F \u0627\u0648\u0644\u06CC\u0647\u060C \u0637\u0639\u0645 \u06CC\u0627 \u062C\u0632\u0626\u06CC\u0627\u062A">${m((e==null?void 0:e.desc)||"")}</textarea>
    </div>

    <div style="display:flex;align-items:center;gap:10px;margin-top:12px">
     <label class="switch">
      <input type="checkbox" id="pPop" aria-label="\u0645\u062D\u0635\u0648\u0644 \u0648\u06CC\u0698\u0647 \u0648 \u0645\u062D\u0628\u0648\u0628" ${e!=null&&e.pop?"checked":""}>
      <span class="slider"></span>
     </label>
     <span style="font-size:.88rem;font-weight:800">\u0639\u0644\u0627\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0628\u0647 \u0639\u0646\u0648\u0627\u0646 \u0645\u062D\u0635\u0648\u0644 \u0645\u062D\u0628\u0648\u0628 \u0645\u0646\u0648</span>
    </div>

    <div style="display:flex;align-items:center;gap:10px;margin-top:12px">
     <label class="switch">
      <input type="checkbox" id="pAvail" aria-label="\u0645\u062D\u0635\u0648\u0644 \u0645\u0648\u062C\u0648\u062F \u0627\u0633\u062A" ${e?e.avail!==0?"checked":"":"checked"}>
      <span class="slider"></span>
     </label>
     <span style="font-size:.88rem;font-weight:800">\u0627\u06CC\u0646 \u0645\u062D\u0635\u0648\u0644 \u0645\u0648\u062C\u0648\u062F \u0627\u0633\u062A \u0648 \u062F\u0631 \u0645\u0646\u0648 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.</span>
    </div>
   </form>
  `,actions:[{t:"\u0627\u0646\u0635\u0631\u0627\u0641",cls:"ghost",close:!0},{t:"\u0630\u062E\u06CC\u0631\u0647 \u0645\u062D\u0635\u0648\u0644",cls:"teal",close:!1,fn:()=>{let s=p.querySelector("#pTitle").value.trim(),a=parseInt(p.querySelector("#pPrice").value||"0",10),i=parseInt(p.querySelector("#pOld").value||"0",10),n=p.querySelector("#pSec").value.trim()||"\u0639\u0645\u0648\u0645\u06CC",b=p.querySelector("#pDesc").value.trim(),h=p.querySelector("#pAvail").checked?1:0,w=p.querySelector("#pPop").checked?1:0;if(!s)return g("\u0646\u0627\u0645 \u0645\u062D\u0635\u0648\u0644 \u0627\u0644\u0632\u0627\u0645\u06CC \u0627\u0633\u062A.","warn");if(!(a>0))return g("\u0642\u06CC\u0645\u062A \u0628\u0627\u06CC\u062F \u0628\u06CC\u0634\u062A\u0631 \u0627\u0632 \u0635\u0641\u0631 \u0628\u0627\u0634\u062F.","warn");if(i>0&&i<=a)return g("\xAB\u0642\u06CC\u0645\u062A \u0642\u0628\u0644\xBB \u0628\u0627\u06CC\u062F \u0628\u06CC\u0634\u062A\u0631 \u0627\u0632 \u0642\u06CC\u0645\u062A \u0641\u0639\u0644\u06CC \u0628\u0627\u0634\u062F.","warn");if(e)e.title=s,e.price=a,i>0?e.old=i:delete e.old,e.sec=n,e.desc=b,e.avail=h,w?e.pop=1:delete e.pop,d&&(e.img=d);else{if(r.length>=ce())return g("\u062F\u0631 \u067E\u0644\u0646 \u067E\u0627\u06CC\u0647 \u062D\u062F\u0627\u06A9\u062B\u0631 \u06F8\u06F0 \u0645\u062D\u0635\u0648\u0644 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u06CC\u062F \u062B\u0628\u062A \u06A9\u0646\u06CC\u062F. \u0628\u0631\u0627\u06CC \u0627\u0641\u0632\u0648\u062F\u0646 \u0645\u062D\u0635\u0648\u0644 \u0628\u06CC\u0634\u062A\u0631\u060C \u067E\u0644\u0646 \u0631\u0627 \u0627\u0631\u062A\u0642\u0627 \u062F\u0647\u06CC\u062F.","warn");r.unshift({id:"p_"+c+"_"+Date.now().toString(36),title:s,price:a,...i>0?{old:i}:{},sec:n,desc:b,avail:h,...w?{pop:1}:{},...d?{img:d}:{}})}v(),g("\u0645\u062D\u0635\u0648\u0644 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F."),D(),A(document.getElementById("mainTabContainer"))}}]}),u=p.querySelector("#pImgInput");u==null||u.addEventListener("change",()=>{var i;let s=(i=u.files)==null?void 0:i[0];if(!s)return;if(!s.type.startsWith("image/"))return g("\u0644\u0637\u0641\u0627\u064B \u06CC\u06A9 \u0641\u0627\u06CC\u0644 \u062A\u0635\u0648\u06CC\u0631\u06CC \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.","warn");if(s.size>15*1024*1024)return g("\u062D\u062C\u0645 \u062A\u0635\u0648\u06CC\u0631 \u0628\u06CC\u0634\u062A\u0631 \u0627\u0632 \u06F1\u06F5 \u0645\u06AF\u0627\u0628\u0627\u06CC\u062A \u0627\u0633\u062A\u061B \u0644\u0637\u0641\u0627\u064B \u062A\u0635\u0648\u06CC\u0631 \u06A9\u0645\u200C\u062D\u062C\u0645\u200C\u062A\u0631\u06CC \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.","warn");let a=new FileReader;a.onload=n=>{let b=new Image;b.onload=()=>{let h=document.createElement("canvas"),w=640,y=b.width,S=b.height;(y>w||S>w)&&(y>S?(S=Math.round(S*w/y),y=w):(y=Math.round(y*w/S),S=w)),h.width=y,h.height=S;let M=h.getContext("2d");M.fillStyle="#fff",M.fillRect(0,0,y,S),M.drawImage(b,0,0,y,S),d=h.toDataURL("image/jpeg",.82);let N=p.querySelector("#pPreviewImg");N&&(N.src=d)},b.onerror=()=>g("\u062E\u0648\u0627\u0646\u062F\u0646 \u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631 \u0645\u0645\u06A9\u0646 \u0646\u0634\u062F\u061B \u0641\u0627\u06CC\u0644 \u062F\u06CC\u06AF\u0631\u06CC \u0631\u0627 \u0627\u0645\u062A\u062D\u0627\u0646 \u06A9\u0646\u06CC\u062F.","warn"),b.src=n.target.result},a.readAsDataURL(s)})}function $e(t){let r=l.menuProducts[c]||[],e=r.find(o=>o.id===t);e&&B({title:"\u062D\u0630\u0641 \u0645\u062D\u0635\u0648\u0644 \u0627\u0632 \u0645\u0646\u0648",body:`
   <p style="margin:0 0 10px;font-size:.92rem;line-height:1.6">
    \u0645\u062D\u0635\u0648\u0644 <b>\xAB${m(e.title)}\xBB</b> \u0627\u0632 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u062D\u0630\u0641 \u0634\u0648\u062F\u061F
   </p>
   <p style="margin:0;font-size:.82rem;color:var(--danger)">
    \u26A0\uFE0F \u0627\u06CC\u0646 \u0639\u0645\u0644\u06CC\u0627\u062A \u0642\u0627\u0628\u0644 \u0628\u0627\u0632\u06AF\u0634\u062A \u0646\u06CC\u0633\u062A.
   </p>
  `,actions:[{t:"\u0627\u0646\u0635\u0631\u0627\u0641",cls:"ghost",close:!0},{t:"\u062D\u0630\u0641 \u0645\u062D\u0635\u0648\u0644",cls:"danger",close:!0,fn:()=>{let o=r.findIndex(d=>d.id===t);o!==-1&&(r.splice(o,1),v(),g("\u0645\u062D\u0635\u0648\u0644 \u0627\u0632 \u0645\u0646\u0648 \u062D\u0630\u0641 \u0634\u062F."),A(document.getElementById("mainTabContainer")))}}]})}function F(t){var a;let r=q(c),e=l.menuConfig[c]||{tpl:"modern",acc:"#0e9c93"},o=l.menuProducts[c]||[],d=Z[c],p=d!=null&&d.img?Q[d.img]||d.img:Q.p_bazaar,u=(d==null?void 0:d.d)||r.address||"",s=["#0e9c93","#1f5faf","#d97706","#dc2626","#16a34a","#7c3aed","#1e293b"];t.innerHTML=`
  <div class="theme-grid">
   <div>
    <div class="card">
     <div class="card-header">
      <div>
       <h2 class="card-title">\u0642\u0627\u0644\u0628 \u0645\u0646\u0648\u06CC \u0645\u0634\u062A\u0631\u06CC\u0627\u0646</h2>
       <p class="card-subtitle">\u0642\u0627\u0644\u0628\u06CC \u0645\u062A\u0646\u0627\u0633\u0628 \u0628\u0627 \u062D\u0627\u0644\u200C\u0648\u0647\u0648\u0627\u06CC \u06A9\u0627\u0641\u0647 \u06CC\u0627 \u0631\u0633\u062A\u0648\u0631\u0627\u0646\u062A\u0627\u0646 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.</p>
      </div>
     </div>
     <div class="tpl-selector">
      <div class="tpl-card ${e.tpl==="modern"?"on":""}" data-set-tpl="modern" role="button" tabindex="0" aria-pressed="${e.tpl==="modern"}">
       <div class="tpl-preview-box" style="background:#fff;border:1px solid #e2e8f0">
        <i style="background:${e.acc};width:60%"></i>
        <i style="background:#e2e8f0;width:80%"></i>
        <i style="background:#e2e8f0;width:40%"></i>
       </div>
       <b>\u0645\u062F\u0631\u0646</b>
       <small class="muted" style="display:block;font-size:.76rem">\u0631\u0648\u0634\u0646 \u0648 \u0645\u06CC\u0646\u06CC\u0645\u0627\u0644</small>
      </div>
      <div class="tpl-card ${e.tpl==="classic"?"on":""}" data-set-tpl="classic" role="button" tabindex="0" aria-pressed="${e.tpl==="classic"}">
       <div class="tpl-preview-box" style="background:#fdfbf7;border:1px solid #ebd9c5">
        <i style="background:#b45309;width:60%"></i>
        <i style="background:#ebd9c5;width:80%"></i>
        <i style="background:#ebd9c5;width:40%"></i>
       </div>
       <b>\u06A9\u0644\u0627\u0633\u06CC\u06A9</b>
       <small class="muted" style="display:block;font-size:.76rem">\u06A9\u0631\u0645\u06CC \u0648 \u0633\u0646\u062A\u06CC</small>
      </div>
      <div class="tpl-card ${e.tpl==="dark"?"on":""}" data-set-tpl="dark" role="button" tabindex="0" aria-pressed="${e.tpl==="dark"}">
       <div class="tpl-preview-box" style="background:#111827;border:1px solid #374151">
        <i style="background:${e.acc};width:60%"></i>
        <i style="background:#374151;width:80%"></i>
        <i style="background:#374151;width:40%"></i>
       </div>
       <b>\u062A\u06CC\u0631\u0647</b>
       <small class="muted" style="display:block;font-size:.76rem">\u062A\u06CC\u0631\u0647 \u0648 \u0686\u0634\u0645\u200C\u0646\u0648\u0627\u0632</small>
      </div>
     </div>

     <label style="font-size:.88rem;font-weight:800;display:block">\u0631\u0646\u06AF \u0627\u0635\u0644\u06CC \u0645\u0646\u0648:</label>
     <div class="swatches-bar">
      ${s.map(i=>`
       <button class="color-swatch ${e.acc===i?"on":""}" style="background:${i}" data-set-acc="${i}" aria-label="\u0631\u0646\u06AF ${i}" aria-pressed="${e.acc===i}"></button>
      `).join("")}
     </div>
    </div>

    <div class="card">
     <div class="card-header">
      <div>
       <h2 class="card-title">\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0645\u0646\u0648 \u0648 \u0631\u0627\u0647\u200C\u0647\u0627\u06CC \u062A\u0645\u0627\u0633</h2>
       <p class="card-subtitle">\u0627\u06CC\u0646 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062F\u0631 \u0628\u0627\u0644\u0627\u06CC \u0645\u0646\u0648 \u0628\u0647 \u0645\u0634\u062A\u0631\u06CC\u200C\u0647\u0627 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.</p>
      </div>
     </div>
     <form id="storeInfoForm" data-prevent-submit>
      <div class="form-group">
       <label for="cfgPhone">\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633\u06CC \u06A9\u0647 \u0645\u0634\u062A\u0631\u06CC\u200C\u0647\u0627 \u0645\u06CC\u200C\u0628\u06CC\u0646\u0646\u062F</label>
       <input type="tel" inputmode="tel" class="form-control" id="cfgPhone" value="${m(e.phone||r.phone)}">
      </div>
      <div class="form-group">
       <label for="cfgHours">\u0633\u0627\u0639\u0627\u062A \u06A9\u0627\u0631\u06CC</label>
       <input type="text" class="form-control" id="cfgHours" value="${m(e.hours||r.hours)}">
      </div>
      <div class="form-group">
       <label for="cfgAddress">\u0646\u0634\u0627\u0646\u06CC \u062F\u0642\u06CC\u0642</label>
       <input type="text" class="form-control" id="cfgAddress" value="${m(e.address||r.address)}">
      </div>
      <button type="button" class="btn teal sm" id="saveStoreInfoBtn">\u0630\u062E\u06CC\u0631\u0647 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062A\u0645\u0627\u0633</button>
     </form>
    </div>
   </div>

   <div>
    <div style="text-align:center;margin-bottom:8px">
     <b style="font-size:.9rem">\u067E\u06CC\u0634\u200C\u0646\u0645\u0627\u06CC\u0634 \u0645\u0646\u0648 \u0631\u0648\u06CC \u06AF\u0648\u0634\u06CC \u0645\u0634\u062A\u0631\u06CC</b>
    </div>
    <div class="phone-preview">
     <div class="dm-view t-${e.tpl}" style="--acc:${e.acc};font-size:.82rem">
      <div class="dm-head-cover" style="height:100px">${p?`<img ${j(p,{cssWidth:380,eager:!0})} alt="">`:""}<div class="dm-head-shade"></div><div class="dm-head-info" style="bottom:6px;inset-inline:8px"><h1 style="font-size:1.05rem">${m(r.name)}</h1><p style="font-size:.7rem">${m(u)}</p></div></div>
      <div class="dm-items" style="padding:8px;gap:6px;max-height:320px;overflow-y:auto">${o.slice(0,4).map(i=>`<div class="dm-item" style="padding:6px;gap:8px"><div class="dm-item-th" style="width:48px;height:48px">${i.img||p?`<img ${j(i.img||p,{cssWidth:48})} alt="">`:""}</div><div class="dm-item-content"><h3 style="font-size:.85rem;margin:0">${m(i.title)}</h3><div class="dm-item-foot" style="padding-top:2px"><span class="dm-item-price" style="font-size:.82rem">${$(i.price)} \u062A</span><span class="pill" style="font-size:.65rem">${i.avail!==0?"\u0645\u0648\u062C\u0648\u062F":"\u0646\u0627\u0645\u0648\u062C\u0648\u062F"}</span></div></div></div>`).join("")}</div>
     </div>
    </div>
   </div>
  </div>
 `,document.querySelectorAll("[data-set-tpl]").forEach(i=>{i.addEventListener("keydown",n=>{(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),i.click())}),i.addEventListener("click",()=>{e.tpl=i.dataset.setTpl,v(),g(`\u0642\u0627\u0644\u0628 \u0645\u0646\u0648 \u0628\u0647 \xAB${{modern:"\u0645\u062F\u0631\u0646",classic:"\u06A9\u0644\u0627\u0633\u06CC\u06A9",dark:"\u062A\u06CC\u0631\u0647"}[e.tpl]}\xBB \u062A\u063A\u06CC\u06CC\u0631 \u06CC\u0627\u0641\u062A.`),F(t)})}),document.querySelectorAll("[data-set-acc]").forEach(i=>{i.addEventListener("click",()=>{e.acc=i.dataset.setAcc,v(),g("\u0631\u0646\u06AF \u0633\u0627\u0632\u0645\u0627\u0646\u06CC \u0645\u0646\u0648 \u0628\u0647\u200C\u0631\u0648\u0632 \u0634\u062F."),F(t)})}),(a=document.getElementById("saveStoreInfoBtn"))==null||a.addEventListener("click",()=>{e.phone=document.getElementById("cfgPhone").value.trim(),e.hours=document.getElementById("cfgHours").value.trim(),e.address=document.getElementById("cfgAddress").value.trim(),v(),g("\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062A\u0645\u0627\u0633 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F."),F(t)})}function Se(t){var u,s,a;let r=q(c),o=(l.menuConfig[c]||{tpl:"modern",acc:"#0e9c93"}).acc||"#0e9c93",d=le(c),p=J(d,o);t.innerHTML=`
  <div class="card">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u06A9\u062F QR \u0648 \u0627\u0633\u062A\u0646\u062F \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0645\u0646\u0648</h2>
     <p class="card-subtitle">\u06A9\u062F QR \u0631\u0627 \u062F\u0627\u0646\u0644\u0648\u062F \u06A9\u0646\u06CC\u062F \u06CC\u0627 \u0627\u0633\u062A\u0646\u062F \u0631\u0648\u0645\u06CC\u0632\u06CC \u0631\u0627 \u0628\u0631\u0627\u06CC \u0686\u0627\u067E \u0622\u0645\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F.</p>
    </div>
   </div>

   <div class="qr-box-wrap">
    <div>
     <div class="qr-stage" id="qrStageContainer">
      ${p||'<span class="muted">\u0633\u0627\u062E\u062A QR \u0645\u0645\u06A9\u0646 \u0646\u0634\u062F</span>'}
     </div>
    </div>
    <div>
     <h3 style="margin:0 0 8px;font-size:1.3rem">${m(r.name)}</h3>
     <p style="margin:0 0 16px;color:var(--muted);font-size:.9rem;line-height:1.6">
      \u0645\u0634\u062A\u0631\u06CC\u200C\u0647\u0627 \u0628\u0627 \u0627\u0633\u06A9\u0646 \u06A9\u062F\u060C \u0645\u0646\u0648\u06CC \u062A\u0645\u0627\u0645\u200C\u0635\u0641\u062D\u0647\u0654 \u0634\u0645\u0627 \u0631\u0627 \u0645\u06CC\u200C\u0628\u06CC\u0646\u0646\u062F\u061B \u0628\u0631\u0627\u06CC \u062F\u06CC\u062F\u0646 \u0645\u0646\u0648 \u0646\u06CC\u0627\u0632\u06CC \u0628\u0647 \u0646\u0635\u0628 \u0628\u0631\u0646\u0627\u0645\u0647 \u0646\u062F\u0627\u0631\u0646\u062F.
     </p>

     <div style="background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;display:flex;align-items:center;gap:10px;margin-bottom:16px;direction:ltr">
      <code style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.82rem">${m(d)}</code>
      <button class="btn ghost sm" id="copyUrlBtn">\u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9</button>
     </div>

     <div class="qr-actions-row" style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn teal" id="downloadPngBtn">
       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
       \u062F\u0627\u0646\u0644\u0648\u062F PNG \u0628\u0627 \u06A9\u06CC\u0641\u06CC\u062A \u0628\u0627\u0644\u0627
      </button>
      <button class="btn gold" id="printStandBtn">
       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>
       \u0686\u0627\u067E \u0627\u0633\u062A\u0646\u062F QR
      </button>
      <a href="${m(d)}" target="_blank" rel="noopener" class="btn ghost">
       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>
       \u0645\u0634\u0627\u0647\u062F\u0647 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0645\u0646\u0648
      </a>
     </div>
    </div>
   </div>
  </div>
 `,(u=document.getElementById("copyUrlBtn"))==null||u.addEventListener("click",()=>{navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(d).then(()=>g("\u0644\u06CC\u0646\u06A9 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u062F\u0631 \u06A9\u0644\u06CC\u067E\u200C\u0628\u0648\u0631\u062F \u06A9\u067E\u06CC \u0634\u062F.")).catch(()=>prompt("\u0644\u06CC\u0646\u06A9 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644:",d)):prompt("\u0644\u06CC\u0646\u06A9 \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644:",d)}),(s=document.getElementById("downloadPngBtn"))==null||s.addEventListener("click",()=>{ue(d,`qr-${c}.png`,o),g("\u062A\u0635\u0648\u06CC\u0631 \u06A9\u062F QR \u062F\u0627\u0646\u0644\u0648\u062F \u0634\u062F \u0648 \u0622\u0645\u0627\u062F\u0647\u0654 \u0686\u0627\u067E \u0627\u0633\u062A.")}),(a=document.getElementById("printStandBtn"))==null||a.addEventListener("click",()=>{let i=window.open("","_blank");if(!i)return g("\u0644\u0637\u0641\u0627\u064B \u0627\u062C\u0627\u0632\u0647 \u062F\u0647\u06CC\u062F \u067E\u0646\u062C\u0631\u0647\u0654 \u0686\u0627\u067E \u062F\u0631 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0628\u0627\u0632 \u0634\u0648\u062F.","warn");let n="";try{for(let b of document.styleSheets)for(let h of b.cssRules)h instanceof CSSFontFaceRule&&(n+=h.cssText+`
`)}catch{}i.document.write(`
   <!doctype html>
   <html dir="rtl" lang="fa">
   <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>\u0627\u0633\u062A\u0646\u062F \u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 ${m(r.name)}</title>
    <style>
     ${n}
     body { font-family: IsfahanSans, Tahoma, sans-serif; margin: 0; background: #f8f9fa; display: flex; flex-direction: column; align-items: center; min-height: 100vh; padding: 24px 16px; box-sizing: border-box; }
     .nav-bar { width: 100%; max-width: 9.6cm; display: flex; justify-content: space-between; gap: 10px; margin-bottom: 16px; }
     .nav-btn { background: #fff; border: 1.5px solid #cbd5e1; padding: 8px 14px; border-radius: 12px; font-family: inherit; font-weight: 800; font-size: 13px; cursor: pointer; color: #1e293b; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 6px rgba(0,0,0,.04); transition: all .15s; }
     .nav-btn:hover { background: #f1f5f9; border-color: ${o}; color: ${o}; }
     .stand-card { width: 100%; max-width: 9.6cm; border: 3px solid ${o}; border-radius: 26px; padding: 36px 28px; text-align: center; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,0.06); box-sizing: border-box; }
     h1 { margin: 0 0 6px; font-size: 24px; color: #1e293b; font-family: IsfahanDisplay, IsfahanSans, Tahoma, sans-serif; font-weight: 900; }
     p { margin: 0 0 24px; color: #64748b; font-size: 13.5px; line-height: 1.6; }
     svg { width: 6.4cm; height: 6.4cm; max-width: 100%; margin: 0 auto 20px; display: block; }
     b { display: block; color: ${o}; font-size: 16px; margin-bottom: 4px; font-weight: 900; }
     small { display: block; color: #94a3b8; font-size: 11px; direction: ltr; word-break: break-all; }
     @media print {
      body { padding: 0; background: #fff; display: block; }
      .no-print { display: none !important; }
      .stand-card { box-shadow: none; border-color: #000; margin: 0 auto; page-break-inside: avoid; }
     }
    </style>
   </head>
   <body>
    <div class="nav-bar no-print">
     <button class="nav-btn" onclick="if(window.opener&&!window.opener.closed){window.opener.focus();window.close();}else{location.href='index.html#menu/${c}';}">\u2190 \u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0635\u0641\u062D\u0647 \u0642\u0628\u0644</button>
     <button class="nav-btn" onclick="if(window.opener&&!window.opener.closed){try{window.opener.focus();window.opener.location.hash='';if(window.opener.IsfahanApp)window.opener.IsfahanApp.go('home');}catch(e){}window.close();}else{location.href='index.html';}">\u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u062E\u0627\u0646\u0647 \u{1F3E0}</button>
    </div>
    <div class="stand-card">
     <h1>${m(r.name)}</h1>
     <p>\u0628\u0631\u0627\u06CC \u062F\u06CC\u062F\u0646 \u0645\u0646\u0648 \u0648 \u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u06CC \u0628\u0647\u200C\u0631\u0648\u0632\u060C \u06A9\u062F \u0631\u0627 \u0628\u0627 \u062F\u0648\u0631\u0628\u06CC\u0646 \u06AF\u0648\u0634\u06CC \u0627\u0633\u06A9\u0646 \u06A9\u0646\u06CC\u062F.</p>
     ${p}
     <b>\u0645\u0646\u0648\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644 \u0634\u0647\u0631 \u062C\u0645\u200C\u067E\u0644\u06CC</b>
     <small>${m(d)}</small>
    </div>
    <script>(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => window.print(), 250));<\/script>
   </body>
   </html>
  `),i.document.close()})}function Ee(t){let r=String(t||"").replace(/[\s-]/g,"").toUpperCase();if(!/^IR\d{24}$/.test(r))return!1;let e=r.slice(4)+"1827"+r.slice(2,4),o=0;for(let d of e)o=(o*10+Number(d))%97;return o===1}function H(t){var S,M,N,X;let r=q(c),e=l.customerClub=l.customerClub||{since:Date.now(),version:"JL-COOP-7.1",members:{},acceptances:[],onboarding:{},tokens:[],visits:[],customer:"CUST-DEMO",trialDays:14};e.members=e.members||{},e.tokens=Array.isArray(e.tokens)?e.tokens:[],e.visits=Array.isArray(e.visits)?e.visits:[],e.acceptances=Array.isArray(e.acceptances)?e.acceptances:[],e.onboarding=e.onboarding||{};let o=e.members[c]=e.members[c]||{perk:""},d=e.onboarding[c]=e.onboarding[c]||{legalName:r.name||"",iban:"",mockVerified:!0},p=e.acceptances.find(f=>f.sid===c&&f.version===e.version),u=e.visits.filter(f=>f.sid===c),s=e.tokens.filter(f=>f.sid===c),a=e.tokens.filter(f=>(f.sid===c||f.sid==="global")&&f.state==="issued"&&f.expires>k()),i=s.filter(f=>f.state==="confirmed"),n=a,h=[...new Set(i.map(f=>f.customer))].filter(f=>i.filter(E=>E.customer===f).length>1).length,w=ge(c),y=J(w,"#14202B");t.innerHTML=`
  <div class="club-metrics-grid">
   <div class="club-metric-card">
    <span>\u0628\u0627\u0632\u062F\u06CC\u062F\u0647\u0627\u06CC \u062B\u0628\u062A\u200C\u0634\u062F\u0647</span>
    <strong>${$(u.length)}</strong>
   </div>
   <div class="club-metric-card">
    <span>\u06A9\u062F\u0647\u0627\u06CC \u062E\u0631\u06CC\u062F \u0645\u0639\u062A\u0628\u0631</span>
    <strong>${$(n.length)}</strong>
   </div>
   <div class="club-metric-card">
    <span>\u062E\u0631\u06CC\u062F\u0647\u0627\u06CC \u062D\u0636\u0648\u0631\u06CC \u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647</span>
    <strong>${$(i.length)}</strong>
   </div>
   <div class="club-metric-card">
    <span>\u0645\u0634\u062A\u0631\u06CC\u0627\u0646 \u0628\u0627\u0632\u06AF\u0634\u062A\u06CC</span>
    <strong>${$(h)}</strong>
   </div>
  </div>

  <div class="card" style="margin-bottom:24px">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u06CC\u062F \u062D\u0636\u0648\u0631\u06CC \u0645\u0634\u062A\u0631\u06CC</h2>
     <p class="card-subtitle">\u06A9\u062F \u06CC\u06A9\u200C\u0628\u0627\u0631\u0645\u0635\u0631\u0641 \u0645\u0634\u062A\u0631\u06CC (\u0628\u0627 \u067E\u06CC\u0634\u0648\u0646\u062F JL) \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F. \u0628\u0631\u0627\u06CC \u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u06CC\u062F\u060C \u062B\u0628\u062A \u0645\u0628\u0644\u063A \u0641\u0627\u06A9\u062A\u0648\u0631 \u0644\u0627\u0632\u0645 \u0646\u06CC\u0633\u062A \u0648 \u062E\u0631\u06CC\u062F \u062D\u0636\u0648\u0631\u06CC \u0647\u0645 \u06A9\u0627\u0631\u0645\u0632\u062F \u0646\u062F\u0627\u0631\u062F.</p>
    </div>
   </div>
   <form id="verifyTokenForm" style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end">
    <div style="flex:1;min-width:240px">
     <label for="tokenCodeInput" style="display:block;margin-bottom:6px;font-size:.85rem;font-weight:700">\u06A9\u062F \u06CC\u06A9\u200C\u0628\u0627\u0631\u0645\u0635\u0631\u0641 \u062E\u0631\u06CC\u062F (\u0645\u062B\u0627\u0644: JL4A9B12)</label>
     <input type="text" id="tokenCodeInput" placeholder="JL..." style="width:100%;padding:10px 14px;border:1.5px solid var(--line);border-radius:var(--r);font-family:monospace;direction:ltr;font-size:1.1rem;text-transform:uppercase" required>
    </div>
    <button type="submit" class="btn primary" style="height:44px;padding:0 24px">
     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
     \u062A\u0623\u06CC\u06CC\u062F \u0648 \u062B\u0628\u062A \u062E\u0631\u06CC\u062F
    </button>
   </form>
  </div>

  <div class="card" style="margin-bottom:24px">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u06A9\u062F QR \u0628\u0627\u0634\u06AF\u0627\u0647 \u0645\u0634\u062A\u0631\u06CC\u0627\u0646 \u0628\u0631\u0627\u06CC \u06A9\u0646\u0627\u0631 \u0635\u0646\u062F\u0648\u0642</h2>
     <p class="card-subtitle">\u0627\u06CC\u0646 \u06A9\u062F QR \u0631\u0627 \u0686\u0627\u067E \u06A9\u0646\u06CC\u062F \u0648 \u06A9\u0646\u0627\u0631 \u0635\u0646\u062F\u0648\u0642 \u0628\u06AF\u0630\u0627\u0631\u06CC\u062F \u062A\u0627 \u0645\u0634\u062A\u0631\u06CC\u200C\u0647\u0627 \u0628\u0627 \u0627\u0633\u06A9\u0646 \u0622\u0646 \u0648\u0627\u0631\u062F \u0628\u0627\u0634\u06AF\u0627\u0647 \u0634\u0648\u0646\u062F \u0648 \u06A9\u062F \u062E\u0631\u06CC\u062F\u0634\u0627\u0646 \u0631\u0627 \u062F\u0631\u06CC\u0627\u0641\u062A \u06A9\u0646\u0646\u062F.</p>
    </div>
   </div>
   <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;background:var(--surface2);padding:18px;border-radius:var(--r);border:1px dashed var(--line)">
    <div style="background:#fff;padding:10px;border-radius:14px;box-shadow:var(--sh1);display:inline-flex;flex-shrink:0;width:150px;height:150px;align-items:center;justify-content:center">
     ${y}
    </div>
    <div style="flex:1;min-width:220px">
     <div style="font-weight:800;font-size:.88rem;margin-bottom:6px">\u0644\u06CC\u0646\u06A9 \u0635\u0641\u062D\u0647 \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u062F\u0631 \u0628\u0627\u0634\u06AF\u0627\u0647:</div>
     <code style="display:block;padding:8px 12px;background:var(--surface);border:1px solid var(--line);border-radius:8px;font-family:monospace;direction:ltr;font-size:.82rem;margin-bottom:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m(w)}</code>
     <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="btn secondary sm" id="copyCounterUrlBtn">
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
       \u06A9\u067E\u06CC \u0644\u06CC\u0646\u06A9 \u0645\u0634\u062A\u0631\u06CC
      </button>
      <a href="${m(w)}" target="_blank" rel="noopener" class="btn ghost sm">
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
       \u0628\u0627\u0632\u06A9\u0631\u062F\u0646 \u0635\u0641\u062D\u0647 \u0645\u0634\u062A\u0631\u06CC
      </a>
     </div>
    </div>
   </div>
  </div>

  <div class="card" style="margin-bottom:24px">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0648\u06CC\u0698\u0647 \u0648 \u0645\u0632\u06CC\u062A \u0628\u0627\u0634\u06AF\u0627\u0647 \u0628\u0631\u0627\u06CC \u0645\u0634\u062A\u0631\u06CC\u0627\u0646</h2>
     <p class="card-subtitle">\u0645\u062A\u0646 \u062A\u062E\u0641\u06CC\u0641 \u06CC\u0627 \u0627\u0645\u062A\u06CC\u0627\u0632\u06CC \u06A9\u0647 \u0645\u0634\u062A\u0631\u06CC\u0627\u0646 \u0628\u0627 \u062E\u0631\u06CC\u062F \u0627\u0632 \u0627\u06CC\u0646 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u062F\u0631\u06CC\u0627\u0641\u062A \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F.</p>
    </div>
   </div>
   <form id="clubPerkForm" style="display:flex;gap:12px;flex-wrap:wrap">
    <input type="text" id="clubPerkInput" aria-label="\u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0648\u06CC\u0698\u0647\u0654 \u0628\u0627\u0634\u06AF\u0627\u0647" value="${m(o.perk||"")}" placeholder="\u0645\u062B\u0627\u0644: \u06F1\u06F0\u066A \u062A\u062E\u0641\u06CC\u0641 \u0631\u0648\u06CC \u0633\u0641\u0627\u0631\u0634 \u0628\u0639\u062F\u06CC \u0628\u0627\u0644\u0627\u06CC \u06F1\u06F5\u06F0 \u0647\u0632\u0627\u0631 \u062A\u0648\u0645\u0627\u0646" style="flex:1;min-width:280px;padding:10px 14px;border:1.5px solid var(--line);border-radius:var(--r);font-size:.92rem" maxlength="150">
    <button type="submit" class="btn secondary">\u0630\u062E\u06CC\u0631\u0647 \u067E\u06CC\u0634\u0646\u0647\u0627\u062F</button>
   </form>
  </div>

  <div class="card" style="margin-bottom:24px">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0647\u0645\u06A9\u0627\u0631\u06CC \u062A\u062C\u0627\u0631\u06CC \u0648 \u062D\u0633\u0627\u0628 \u062A\u0633\u0648\u06CC\u0647 (JL-COOP-7.1)</h2>
     <p class="card-subtitle">\u067E\u0630\u06CC\u0631\u0634 \u0634\u0631\u0627\u06CC\u0637 \u0647\u0645\u06A9\u0627\u0631\u06CC \u0648 \u0627\u0639\u062A\u0628\u0627\u0631\u0633\u0646\u062C\u06CC \u0634\u0645\u0627\u0631\u0647 \u0634\u0628\u0627\u06CC \u0628\u0627\u0646\u06A9\u06CC \u0635\u0627\u062D\u0628 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631</p>
    </div>
   </div>
   <div style="background:var(--surface2);padding:14px;border-radius:var(--r);border:1px solid var(--line);margin-bottom:14px;font-size:.85rem;line-height:1.6">
    <p style="margin:0 0 8px"><b>\u0642\u0648\u0627\u0646\u06CC\u0646 \u0647\u0645\u06A9\u0627\u0631\u06CC \u062A\u062C\u0627\u0631\u06CC:</b> \u062E\u0631\u06CC\u062F \u062D\u0636\u0648\u0631\u06CC \u0628\u0627 \u06A9\u062F \u0645\u0634\u062A\u0631\u06CC \u06A9\u0627\u0631\u0645\u0632\u062F \u0646\u062F\u0627\u0631\u062F. \u06A9\u0645\u06CC\u0633\u06CC\u0648\u0646 \u0633\u0641\u0627\u0631\u0634\u200C\u0647\u0627\u06CC \u0622\u0646\u0644\u0627\u06CC\u0646 \u06F5\u066A \u0627\u0633\u062A \u0648 \u062A\u0633\u0648\u06CC\u0647\u200C\u062D\u0633\u0627\u0628 \u067E\u0633 \u0627\u0632 \u062A\u0623\u06CC\u06CC\u062F \u062A\u062D\u0648\u06CC\u0644 \u0633\u0641\u0627\u0631\u0634 \u0627\u0646\u062C\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F.</p>
    <div style="display:flex;align-items:center;gap:8px">
     <span class="pill ${p?"active":""}">${p?"\u2713 \u0634\u0631\u0627\u06CC\u0637 \u0647\u0645\u06A9\u0627\u0631\u06CC \u067E\u0630\u06CC\u0631\u0641\u062A\u0647 \u0634\u062F\u0647 \u0627\u0633\u062A":"\u0634\u0631\u0627\u06CC\u0637 \u0647\u0646\u0648\u0632 \u062B\u0628\u062A \u0646\u0634\u062F\u0647"}</span>
     ${p?`<small class="muted">\u067E\u0630\u06CC\u0631\u0646\u062F\u0647: ${m(p.name)}</small>`:""}
    </div>
   </div>
   <form id="onboardingForm" style="display:flex;gap:12px;flex-wrap:wrap">
    <div style="flex:1;min-width:200px">
     <label for="legalNameInput" style="display:block;margin-bottom:6px;font-size:.82rem;font-weight:700">\u0646\u0627\u0645 \u06A9\u0627\u0645\u0644 \u0635\u0627\u062D\u0628 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631</label>
     <input type="text" id="legalNameInput" value="${m(d.legalName||"")}" placeholder="\u0646\u0627\u0645 \u0648 \u0646\u0627\u0645 \u062E\u0627\u0646\u0648\u0627\u062F\u06AF\u06CC" style="width:100%;padding:10px 14px;border:1.5px solid var(--line);border-radius:var(--r);font-size:.9rem" required minlength="3">
    </div>
    <div style="flex:1.5;min-width:240px">
     <label for="ibanInput" style="display:block;margin-bottom:6px;font-size:.82rem;font-weight:700">\u0634\u0645\u0627\u0631\u0647\u0654 \u0634\u0628\u0627 (IBAN)</label>
     <input type="text" id="ibanInput" value="${m(d.iban||"")}" placeholder="IR..." maxlength="32" style="width:100%;padding:10px 14px;border:1.5px solid var(--line);border-radius:var(--r);font-family:monospace;direction:ltr;font-size:.9rem" required>
    </div>
    ${p?"":'<label style="flex-basis:100%;display:flex;gap:8px;align-items:center;font-size:.85rem;font-weight:700"><input type="checkbox" id="acceptTerms" required> \u0634\u0631\u0627\u06CC\u0637 \u0647\u0645\u06A9\u0627\u0631\u06CC \u062A\u062C\u0627\u0631\u06CC (JL-COOP-7.1) \u0631\u0627 \u062E\u0648\u0627\u0646\u062F\u0647\u200C\u0627\u0645 \u0648 \u0645\u06CC\u200C\u067E\u0630\u06CC\u0631\u0645</label>'}
    <div style="align-self:flex-end">
     <button type="submit" class="btn secondary" style="height:44px">\u0628\u0631\u0631\u0633\u06CC \u0648 \u0630\u062E\u06CC\u0631\u0647\u0654 \u0634\u0628\u0627</button>
    </div>
   </form>
  </div>

  <div class="card">
   <div class="card-header">
    <div>
     <h2 class="card-title">\u0633\u0648\u0627\u0628\u0642 \u062E\u0631\u06CC\u062F \u062D\u0636\u0648\u0631\u06CC \u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647</h2>
     <p class="card-subtitle">\u062E\u0631\u06CC\u062F\u0647\u0627\u06CC\u06CC \u06A9\u0647 \u0635\u0646\u062F\u0648\u0642\u062F\u0627\u0631 \u0627\u06CC\u0646 \u06A9\u0627\u0641\u0647 \u06CC\u0627 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0631\u062F\u0647 \u0627\u0633\u062A.</p>
    </div>
   </div>
   ${i.length?`
    <div class="table-responsive">
     <table class="data-table">
      <thead>
       <tr>
        <th>\u06A9\u062F \u062E\u0631\u06CC\u062F</th>
        <th>\u062A\u0627\u0631\u06CC\u062E \u0648 \u0633\u0627\u0639\u062A</th>
        <th>\u0645\u0634\u062A\u0631\u06CC</th>
        <th>\u0648\u0636\u0639\u06CC\u062A</th>
        <th>\u0639\u0645\u0644\u06CC\u0627\u062A</th>
       </tr>
      </thead>
      <tbody>
       ${i.slice().reverse().map(f=>`
        <tr>
         <td data-th="\u06A9\u062F \u062E\u0631\u06CC\u062F"><code style="font-weight:700;color:var(--teal-ink)">${m(f.code)}</code></td>
         <td data-th="\u062A\u0627\u0631\u06CC\u062E \u0648 \u0633\u0627\u0639\u062A">${new Date(f.confirmedAt||f.issuedAt).toLocaleString("fa-IR")}</td>
         <td data-th="\u0645\u0634\u062A\u0631\u06CC">${m(f.customer||"\u0645\u0634\u062A\u0631\u06CC \u0646\u0627\u0634\u0646\u0627\u0633")}</td>
         <td data-th="\u0648\u0636\u0639\u06CC\u062A"><span class="pill active">\u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647</span></td>
         <td data-th="\u0639\u0645\u0644\u06CC\u0627\u062A">
          <button type="button" class="btn ghost sm revoke-token-btn" data-tid="${m(f.id||f.code)}" style="color:var(--danger)">\u0644\u063A\u0648 \u062A\u0623\u06CC\u06CC\u062F</button>
         </td>
        </tr>
       `).join("")}
      </tbody>
     </table>
    </div>
   `:'<p class="muted" style="text-align:center;padding:24px 0">\u0647\u0646\u0648\u0632 \u062E\u0631\u06CC\u062F \u062D\u0636\u0648\u0631\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u062A\u0623\u06CC\u06CC\u062F \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.</p>'}
  </div>
 `,(S=document.getElementById("copyCounterUrlBtn"))==null||S.addEventListener("click",()=>{navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(w).then(()=>g("\u0644\u06CC\u0646\u06A9 \u0635\u0641\u062D\u0647 \u0645\u0634\u062A\u0631\u06CC \u06A9\u067E\u06CC \u0634\u062F.")).catch(()=>prompt("\u0644\u06CC\u0646\u06A9 \u0645\u0634\u062A\u0631\u06CC:",w)):prompt("\u0644\u06CC\u0646\u06A9 \u0645\u0634\u062A\u0631\u06CC:",w)}),(M=document.getElementById("verifyTokenForm"))==null||M.addEventListener("submit",f=>{f.preventDefault();let E=G(document.getElementById("tokenCodeInput").value).trim().toUpperCase();if(!E)return;let x=e.tokens.find(L=>L.code===E);if(!x)return g("\u06A9\u062F \u062E\u0631\u06CC\u062F \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0644\u0637\u0641\u0627\u064B \u0622\u0646 \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F \u0648 \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.","danger");if(x.sid!==c&&x.sid!=="global")return g("\u0627\u06CC\u0646 \u06A9\u062F \u0628\u0631\u0627\u06CC \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u062F\u06CC\u06AF\u0631\u06CC \u0627\u0633\u062A.","danger");if(x.state!=="issued")return g("\u0627\u06CC\u0646 \u06A9\u062F \u0642\u0628\u0644\u0627\u064B \u062A\u0623\u06CC\u06CC\u062F \u06CC\u0627 \u0644\u063A\u0648 \u0634\u062F\u0647 \u0627\u0633\u062A.","warn");if(x.expires<=k())return g("\u0645\u0647\u0644\u062A \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0627\u0632 \u0627\u06CC\u0646 \u06A9\u062F \u0628\u0647 \u067E\u0627\u06CC\u0627\u0646 \u0631\u0633\u06CC\u062F\u0647 \u0627\u0633\u062A\u061B \u0644\u0637\u0641\u0627\u064B \u0627\u0632 \u0645\u0634\u062A\u0631\u06CC \u0628\u062E\u0648\u0627\u0647\u06CC\u062F \u06A9\u062F \u062A\u0627\u0632\u0647\u200C\u0627\u06CC \u062F\u0631\u06CC\u0627\u0641\u062A \u06A9\u0646\u062F.","danger");let C=new Date().toLocaleDateString("en-CA");if(e.tokens.some(L=>L.id!==x.id&&L.state==="confirmed"&&L.customer===x.customer&&(L.day||new Date(L.confirmedAt||0).toLocaleDateString("en-CA"))===C))return g("\u062E\u0631\u06CC\u062F \u067E\u0627\u062F\u0627\u0634\u200C\u062F\u0627\u0631 \u0627\u06CC\u0646 \u0645\u0634\u062A\u0631\u06CC \u0627\u0645\u0631\u0648\u0632 \u0642\u0628\u0644\u0627\u064B \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F\u0647 \u0627\u0633\u062A\u061B \u0647\u0631 \u0645\u0634\u062A\u0631\u06CC \u0631\u0648\u0632\u06CC \u06CC\u06A9\u200C\u0628\u0627\u0631 \u067E\u0627\u062F\u0627\u0634 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F.","warn");x.state="confirmed",x.sid=c,x.confirmedAt=k(),x.day=C,e.visits.push({key:`${c}:${C}:${x.customer}`,sid:c,at:k(),customer:x.customer,code:x.code}),v(),g(`\u062E\u0631\u06CC\u062F \u0628\u0627 \u06A9\u062F ${x.code} \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F \u0648 \u067E\u0627\u062F\u0627\u0634 \u0645\u0634\u062A\u0631\u06CC \u062B\u0628\u062A \u0634\u062F.`),H(t)}),(N=document.getElementById("clubPerkForm"))==null||N.addEventListener("submit",f=>{f.preventDefault();let E=document.getElementById("clubPerkInput").value.trim();o.perk=E,v(),g("\u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0648\u06CC\u0698\u0647 \u0628\u0627\u0634\u06AF\u0627\u0647 \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F.")}),(X=document.getElementById("onboardingForm"))==null||X.addEventListener("submit",f=>{f.preventDefault();let E=document.getElementById("legalNameInput").value.trim(),x=G(document.getElementById("ibanInput").value).replace(/[\s-]/g,"").toUpperCase();if(E.length<3)return g("\u0644\u0637\u0641\u0627\u064B \u0646\u0627\u0645 \u06A9\u0627\u0645\u0644 \u0635\u0627\u062D\u0628 \u06A9\u0633\u0628\u200C\u0648\u06A9\u0627\u0631 \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F.","danger");if(x&&!Ee(x))return g("\u0634\u0645\u0627\u0631\u0647\u0654 \u0634\u0628\u0627 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A\u061B \u0622\u0646 \u0631\u0627 \u0628\u0627 IR \u0648 \u06F2\u06F4 \u0631\u0642\u0645 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F.","danger");d.legalName=E,d.iban=x,d.mockVerified=!0,p||e.acceptances.push({id:"acc-"+Math.random().toString(36).slice(2,8),sid:c,name:E,at:k(),version:e.version,rate:5,monthly:35e4}),v(),g("\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u067E\u0630\u06CC\u0631\u0646\u062F\u0647 \u0648 \u0634\u0645\u0627\u0631\u0647\u0654 \u0634\u0628\u0627 \u0628\u0631\u0631\u0633\u06CC \u0648 \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F."),H(t)}),t.querySelectorAll(".revoke-token-btn").forEach(f=>{f.addEventListener("click",()=>{let E=f.dataset.tid,x=e.tokens.find(C=>(C.id||C.code)===E);x&&B({title:"\u0644\u063A\u0648 \u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u06CC\u062F",body:`<p style="margin:0;line-height:1.7">\u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u06CC\u062F \u0628\u0627 \u06A9\u062F <b>${m(x.code)}</b> \u0644\u063A\u0648 \u0634\u0648\u062F\u061F \u0627\u06CC\u0646 \u062E\u0631\u06CC\u062F \u0627\u0632 \u0622\u0645\u0627\u0631 \u0628\u0627\u0632\u062F\u06CC\u062F\u0647\u0627 \u0647\u0645 \u06A9\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F.</p>`,actions:[{t:"\u0627\u0646\u0635\u0631\u0627\u0641",cls:"ghost",close:!0},{t:"\u0644\u063A\u0648 \u062A\u0623\u06CC\u06CC\u062F",cls:"danger",close:!0,fn:()=>{x.state="revoked",x.revokedAt=k(),e.visits=e.visits.filter(C=>!(C.code===x.code&&C.sid===c)),v(),g("\u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u06CC\u062F \u0644\u063A\u0648 \u0634\u062F."),H(t)}}]})})})}document.addEventListener("click",t=>{var d,p,u;let r=(p=(d=t.target).closest)==null?void 0:p.call(d,"[data-admin-act]");if(!r)return;let e=r.dataset.id,o={choosePlan:()=>xe(e),payInvoiceSim:()=>ve(e),cancelInvoice:()=>we(e),moveProduct:()=>ye(e,Number(r.dataset.dir)||0),openProductModal:()=>pe(e),deleteProduct:()=>$e(e)};(u=o[r.dataset.adminAct])==null||u.call(o)});document.addEventListener("submit",t=>{var r,e;(e=(r=t.target).matches)!=null&&e.call(r,"[data-prevent-submit]")&&t.preventDefault()});function W(){let t=document.getElementById("backToMenuBtn");t&&(t.href=`index.html#menu/${c}`)}V("admin-modal",()=>window.parent!==window||!!document.querySelector("#modalContainer .modal-overlay"));V("admin-editing",()=>{var t;return!!document.activeElement&&((t=document.activeElement.classList)==null?void 0:t.contains("price-input"))});oe.then(()=>{try{I(T)}catch{}});function ze(){var d,p,u,s,a,i;let t=new URLSearchParams(window.location.search),r=typeof window<"u"&&window.__INITIAL_SID__||t.get("sid")||location.hash.replace("#","");r&&z.some(n=>n.id===r)?c=r:c=z[0].id;try{let n=new URL(window.location.href);n.searchParams.set("sid",c),location.hash&&(n.hash=""),window.history.replaceState({},"",n.toString())}catch{}de();let e=l.theme==="dark"||(l.theme==="auto"||!l.theme)&&window.matchMedia("(prefers-color-scheme: dark)").matches;if(document.documentElement.dataset.theme=e?"dark":"light",he(),W(),I("plan"),window.parent&&window.parent!==window)try{window.parent.postMessage({type:"ISFAHAN_ADMIN_SID_CHANGE",sid:c},U)}catch{}let o=n=>{if(window.parent&&window.parent!==window){n.preventDefault();try{window.parent.postMessage({type:"ISFAHAN_ADMIN_CLOSE"},U)}catch{}}};(d=document.getElementById("backToMenuBtn"))==null||d.addEventListener("click",n=>{if(window.parent&&window.parent!==window){n.preventDefault();try{window.parent.postMessage({type:"ISFAHAN_ADMIN_CLOSE",openMenu:!0},U)}catch{}}}),(p=document.getElementById("backToCityBtn"))==null||p.addEventListener("click",o),(u=document.getElementById("storeSelect"))==null||u.addEventListener("change",n=>{let b=n.target.value;c=z.some(h=>h.id===b)?b:z[0].id;try{let h=new URL(window.location.href);h.searchParams.set("sid",c),window.history.replaceState({},"",h.toString())}catch{}if(W(),I(T),window.parent&&window.parent!==window)try{window.parent.postMessage({type:"ISFAHAN_ADMIN_SID_CHANGE",sid:c},U)}catch{}}),document.querySelectorAll(".tab-btn").forEach(n=>{n.addEventListener("click",()=>{I(n.dataset.tab)})}),(s=document.querySelector(".tabs-wrap"))==null||s.addEventListener("keydown",n=>{if(n.key!=="ArrowLeft"&&n.key!=="ArrowRight")return;let b=[...document.querySelectorAll(".tab-btn")],h=b.indexOf(document.activeElement);h<0||(n.preventDefault(),b[(h+(n.key==="ArrowLeft"?1:-1)+b.length)%b.length].focus())}),(a=document.getElementById("openLiveMenuBtn"))==null||a.addEventListener("click",()=>{window.open(le(c),"_blank","noopener")}),(i=document.getElementById("themeToggleBtn"))==null||i.addEventListener("click",()=>{let b=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=b,l.theme=b,v()}),window.addEventListener("storage",n=>{if(n.key===R){D(!0),de();let b=l.theme==="dark"||(l.theme==="auto"||!l.theme)&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=b?"dark":"light",I(T)}}),window.addEventListener("message",n=>{if(!(!n.data||typeof n.data!="object")&&!(window.parent===window||n.source!==window.parent)&&!(location.protocol!=="file:"&&n.origin!==location.origin)){if(n.data.type==="ISFAHAN_SYNC_SID"&&typeof n.data.sid=="string"&&z.some(b=>b.id===n.data.sid)&&n.data.sid!==c){c=n.data.sid;let b=document.getElementById("storeSelect");b&&(b.value=c);try{let h=new URL(window.location.href);h.searchParams.set("sid",c),window.history.replaceState({},"",h.toString())}catch{}W(),I(T)}n.data.type==="ISFAHAN_SET_THEME"&&["light","dark"].includes(n.data.theme)&&(document.documentElement.dataset.theme=n.data.theme)}})}document.addEventListener("DOMContentLoaded",ze);
