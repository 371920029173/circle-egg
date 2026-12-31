(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))r(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&r(l)}).observe(document,{childList:!0,subtree:!0});function n(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(a){if(a.ep)return;a.ep=!0;const o=n(a);fetch(a.href,o)}})();const A=Math.PI*2,te=["#fff8e8","#eaf0ff","#ffe9c2"],ne=["#ffe7b4","#fff9ec","#f3d69a","#ffc7d3","#a9dcff","#ffdf9b"],m=(e,t)=>e+Math.random()*(t-e),W=e=>e[Math.random()*e.length|0];function ie(e,t){const n=e.getContext("2d"),r={start(){},stop(){},resize(){},burst(){},pointer(){}};if(!n)return r;let a=window.innerWidth,o=window.innerHeight,l=1,L=0,k=!1,d=0,g=[];const u=[],M=[];let x=0,y=0,v=0,w=0;function D(){const c=Math.max(36,Math.min(170,Math.round(a*o/13e3)));g=Array.from({length:c},()=>({x:Math.random()*a,y:Math.random()*o,r:m(.35,1.5),alpha:m(.14,.6),phase:Math.random()*A,twinkle:m(5e-4,.0022),drift:m(-.008,-.0015),depth:m(.15,1),color:W(te)}))}function Y(){l=Math.min(window.devicePixelRatio||1,2),a=window.innerWidth,o=window.innerHeight,e.width=Math.round(a*l),e.height=Math.round(o*l),e.style.width=`${a}px`,e.style.height=`${o}px`,n.setTransform(l,0,0,l,0,0),D(),R(0)}function R(c){n.clearRect(0,0,a,o),v+=(x-v)*.045,w+=(y-w)*.045;for(const s of g){s.phase+=c*s.twinkle,s.y+=s.drift*c,s.y<-6&&(s.y=o+6);const i=.62+.38*Math.sin(s.phase);n.globalAlpha=s.alpha*i,n.fillStyle=s.color,n.beginPath(),n.arc(s.x+v*16*s.depth,s.y+w*11*s.depth,s.r,0,A),n.fill()}for(let s=M.length-1;s>=0;s--){const i=M[s];i.age+=c;const h=i.age/i.life;if(h>=1){M.splice(s,1);continue}const E=1-Math.pow(1-h,3);n.globalAlpha=(1-h)*.55,n.strokeStyle=i.color,n.lineWidth=1.2,n.beginPath(),n.arc(i.x,i.y,i.from+(i.to-i.from)*E,0,A),n.stroke()}const p=c/1e3;for(let s=u.length-1;s>=0;s--){const i=u[s];if(i.age+=c,i.age>=i.life){u.splice(s,1);continue}i.vy+=190*p,i.vx*=1-1.15*p,i.vy*=1-.85*p,i.x+=i.vx*p,i.y+=i.vy*p;const h=1-i.age/i.life;n.globalAlpha=h*h,n.fillStyle=i.color,n.beginPath(),n.arc(i.x,i.y,i.size*(.35+h*.65),0,A),n.fill()}n.globalAlpha=1}function F(c){const p=Math.min(48,c-d);d=c,R(p),L=requestAnimationFrame(F)}function Q(){if(t){R(0);return}k||(k=!0,d=performance.now(),L=requestAnimationFrame(F))}function J(){k=!1,cancelAnimationFrame(L)}function Z(c,p,s=1){if(t)return;const i=Math.round(38*Math.min(1.8,Math.max(.4,s)));for(let h=0;h<i;h++){const E=h/i*A+m(-.14,.14),I=m(70,300)*s;u.push({x:c,y:p,vx:Math.cos(E)*I,vy:Math.sin(E)*I,age:0,life:m(700,1500),size:m(.9,2.6),color:W(ne)})}M.push({x:c,y:p,age:0,life:620,from:6,to:92*s,color:"rgba(255, 240, 205, 0.55)"}),u.length>900&&u.splice(0,u.length-900)}function ee(c,p){x=(c/a-.5)*2,y=(p/o-.5)*2}return Y(),window.addEventListener("resize",Y,{passive:!0}),{start:Q,stop:J,resize:Y,burst:Z,pointer:ee}}const V="ny2027:sound";function ae(){try{return window.localStorage.getItem(V)==="off"}catch{return!1}}function se(e){try{window.localStorage.setItem(V,e?"off":"on")}catch{}}function oe(){let e=null,t=null,n=null,r=ae();function a(){if(!e){const d=window.AudioContext??window.webkitAudioContext;if(!d)return null;e=new d,t=e.createGain(),t.gain.value=r?0:1,n=e.createBiquadFilter(),n.type="lowpass",n.frequency.value=3400,n.Q.value=.3,n.connect(t),t.connect(e.destination)}return e.state==="suspended"&&e.resume(),e}function o(d,g,u,M){const x=a();if(!x||!n)return;const y=x.createOscillator(),v=x.createGain();y.type="sine",y.frequency.value=d;const w=x.currentTime+g;v.gain.setValueAtTime(1e-4,w),v.gain.linearRampToValueAtTime(M,w+.014),v.gain.exponentialRampToValueAtTime(1e-4,w+u),y.connect(v),v.connect(n),y.start(w),y.stop(w+u+.06)}function l(){if(a(),r)return;[523.25,659.25,783.99,1046.5,1318.51].forEach((g,u)=>o(g,u*.085,1.8,.05)),o(261.63,0,2.6,.045)}function L(){if(r)return;const d=[783.99,880,1046.5,1174.66,1318.51,1567.98],g=d[Math.random()*d.length|0];o(g,0,.55,.032)}function k(){r=!r,se(r);const d=a();return d&&t&&t.gain.setTargetAtTime(r?0:1,d.currentTime,.04),r}return{chord:l,pop:L,toggle:k,muted:()=>r}}const G=document.querySelector("#app");if(!G)throw new Error("#app 找不到");G.innerHTML=`
  <div class="app" data-phase="sealed">
    <div class="stage" id="stage">
      <section class="hero" id="hero">
        <div class="hero__bg" aria-hidden="true"></div>
        <div class="aurora aurora--a" aria-hidden="true"></div>
        <div class="aurora aurora--b" aria-hidden="true"></div>
        <div class="hero__grain" aria-hidden="true"></div>

        <div class="hero__inner" id="hero-inner">
          <p class="hero__eyebrow"><span>2027</span><b></b><span>New Year</span></p>
          <h1 class="hero__title" aria-label="元旦快乐">
            <span class="ch" style="--i:0"><span aria-hidden="true">元</span></span>
            <span class="ch" style="--i:1"><span aria-hidden="true">旦</span></span>
            <span class="ch" style="--i:2"><span aria-hidden="true">快</span></span>
            <span class="ch" style="--i:3"><span aria-hidden="true">乐</span></span>
          </h1>
          <p class="hero__sub">愿新一年的你 —— 如愿，如常，如新。</p>
        </div>

        <div class="hero__cue" aria-hidden="true"><span>向下</span><i></i></div>
      </section>

      <section class="blessing" id="blessing">
        <div class="blessing__mark" aria-hidden="true">2027</div>

        <div class="blessing__inner">
          <p class="b-eyebrow" data-reveal>2027 · 元旦</p>

          <h2 class="b-title" aria-label="新的一年">
            <span data-reveal style="--d:0">新</span><span data-reveal style="--d:1">的</span><span data-reveal style="--d:2">一</span><span data-reveal style="--d:3">年</span>
          </h2>

          <div class="verse">
            <p data-reveal style="--d:0">愿你的每一天</p>
            <p data-reveal style="--d:1">都有值得期待的清晨</p>
            <p data-reveal style="--d:2">和可以安睡的夜晚</p>
          </div>

          <div class="ornament" data-reveal aria-hidden="true"></div>

          <div class="verse">
            <p data-reveal style="--d:0">愿你所念皆如愿</p>
            <p data-reveal style="--d:1">所行皆坦途</p>
            <p data-reveal style="--d:2">所遇皆善意</p>
          </div>

          <div class="ornament" data-reveal aria-hidden="true"></div>

          <div class="verse">
            <p data-reveal style="--d:0">愿你眼里有光，心中有火</p>
            <p data-reveal style="--d:1">脚下有路，身边有人</p>
          </div>

          <div class="sign" data-reveal>
            <span class="sign__main">元旦快乐</span>
            <span class="sign__sub">2027 · 01 · 01</span>
          </div>
        </div>

        <button class="bloom" id="bloom" type="button">点一下 —— 替你放一朵花</button>
      </section>
    </div>

    <canvas class="fx" id="fx" aria-hidden="true"></canvas>

    <div class="lid" id="lid" aria-hidden="true">
      <div class="lid__panel lid__panel--l"></div>
      <div class="lid__panel lid__panel--r"></div>
      <div class="lid__seam"></div>
    </div>

    <div
      class="cover"
      id="cover"
      role="button"
      tabindex="0"
      aria-label="轻触任意处，打开这份元旦祝福"
    >
      <div class="cover__glow" aria-hidden="true"></div>
      <div class="cover__content">
        <div class="cover__box" id="box" aria-hidden="true">
          <span class="cover__num">2027</span>
          <span class="cover__cap">A New Year</span>
        </div>
      </div>
      <p class="cover__hint"><i></i>轻触任意处 · 打开</p>
    </div>

    <div class="hud" id="hud">
      <button class="hud__btn" id="btn-sound" type="button" aria-label="音效开关" aria-pressed="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.6h3.4L12 5.8v12.4l-4.6-3.8H4z" />
          <path class="wave" d="M15.6 9.2a3.9 3.9 0 0 1 0 5.6" />
          <path class="wave" d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" />
          <path class="slash" d="M4.5 4.5l15 15" />
        </svg>
      </button>
      <button class="hud__btn" id="btn-share" type="button" aria-label="复制链接">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="18" cy="5.5" r="2.4" />
          <circle cx="6" cy="12" r="2.4" />
          <circle cx="18" cy="18.5" r="2.4" />
          <path d="M8.2 10.9l7.6-4.1M8.2 13.1l7.6 4.1" />
        </svg>
      </button>
    </div>

    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  </div>
`;function f(e){const t=document.querySelector(e);if(!t)throw new Error(`找不到元素：${e}`);return t}const S=f(".app"),O=f("#cover"),K=f("#box"),X=f("#hero-inner"),B=f(".hero__title"),re=f("#fx"),le=f("#bloom"),C=f("#btn-sound"),de=f("#btn-share"),$=f("#toast"),q=window.matchMedia("(prefers-reduced-motion: reduce)").matches,ce=window.matchMedia("(hover: hover) and (pointer: fine)").matches,b=ie(re,q),T=oe();let _="sealed";const U=new IntersectionObserver(e=>{for(const t of e)t.isIntersecting&&(t.target.classList.add("in"),U.unobserve(t.target))},{threshold:.2,rootMargin:"0px 0px -6% 0px"});document.querySelectorAll("[data-reveal]").forEach(e=>U.observe(e));ce&&!q&&window.addEventListener("pointermove",e=>{if(_==="sealed"){O.style.setProperty("--mx",`${e.clientX}px`),O.style.setProperty("--my",`${e.clientY}px`);const t=(.5-e.clientY/window.innerHeight)*5,n=(e.clientX/window.innerWidth-.5)*6;K.style.transform=`perspective(1000px) rotateX(${t.toFixed(2)}deg) rotateY(${n.toFixed(2)}deg)`}b.pointer(e.clientX,e.clientY)},{passive:!0});function ue(e,t){const n=document.createElement("div");n.className="ripple",n.style.left=`${e}px`,n.style.top=`${t}px`,document.body.appendChild(n),window.setTimeout(()=>n.remove(),900);const r=document.createElement("div");r.className="flash",r.style.left=`${e}px`,r.style.top=`${t}px`,document.body.appendChild(r),window.setTimeout(()=>r.remove(),1e3)}function P(e,t){_==="sealed"&&(_="opening",S.dataset.phase="opening",ue(e,t),T.chord(),K.style.transform="perspective(1000px) rotateX(0deg) rotateY(0deg)",window.setTimeout(()=>S.classList.add("is-lifting"),80),window.setTimeout(()=>{S.classList.add("is-open"),S.dataset.phase="open",_="open",document.body.classList.remove("is-locked"),window.scrollTo(0,0),b.start()},520),window.setTimeout(()=>{b.burst(window.innerWidth/2,window.innerHeight*.4,1.25)},980),window.setTimeout(()=>{B.setAttribute("tabindex","-1"),B.focus({preventScroll:!0})},700))}O.addEventListener("click",e=>P(e.clientX,e.clientY));O.addEventListener("keydown",e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),P(window.innerWidth/2,window.innerHeight*.45))});let H=!1;window.addEventListener("scroll",()=>{H||(H=!0,requestAnimationFrame(()=>{if(H=!1,_!=="open"||q)return;const e=window.scrollY,t=window.innerHeight||1;X.style.transform=`translate3d(0, ${(e*.18).toFixed(1)}px, 0)`,X.style.opacity=String(Math.max(0,1-e/t*1.25))}))},{passive:!0});document.addEventListener("click",e=>{if(_!=="open")return;const t=e.target;t?.closest(".hud")||t?.closest(".bloom")||(b.burst(e.clientX,e.clientY,1),T.pop())});le.addEventListener("click",e=>{const t=e.currentTarget.getBoundingClientRect(),n=t.left+t.width/2,r=t.top+t.height/2;b.burst(n,r,1.3),T.pop();const a=window.innerWidth,o=window.innerHeight;for(let l=0;l<3;l++)window.setTimeout(()=>{b.burst(a*(.2+Math.random()*.6),o*(.18+Math.random()*.4),1.1),T.pop()},180*(l+1))});function j(){const e=T.muted();C.classList.toggle("is-off",e),C.setAttribute("aria-pressed",String(!e)),C.setAttribute("aria-label",e?"音效已关闭，点击打开":"音效已打开，点击关闭")}j();C.addEventListener("click",()=>{T.toggle(),j()});let N=0;function pe(e){$.textContent=e,$.classList.add("show"),window.clearTimeout(N),N=window.setTimeout(()=>$.classList.remove("show"),2200)}async function he(e){try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(e),!0}catch{}try{const t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.style.position="fixed",t.style.top="-1000px",t.style.opacity="0",document.body.appendChild(t),t.select();const n=document.execCommand("copy");return t.remove(),n}catch{return!1}}de.addEventListener("click",async()=>{const e=await he(window.location.href);pe(e?"链接已复制，发给朋友吧":"复制失败，手动复制地址栏吧")});document.addEventListener("visibilitychange",()=>{document.hidden?b.stop():_==="open"&&b.start()});document.body.classList.add("is-locked");window.__newYear={open:()=>P(window.innerWidth/2,window.innerHeight*.45)};const z=new URLSearchParams(window.location.search);z.has("open")&&(window.setTimeout(()=>{P(window.innerWidth/2,window.innerHeight*.45)},60),z.has("scroll")&&window.setTimeout(()=>{document.getElementById("blessing")?.scrollIntoView({behavior:"auto"})},1900));
