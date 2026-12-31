(function(){const i=document.createElement("link").relList;if(i&&i.supports&&i.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const s of o)if(s.type==="childList")for(const u of s.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&r(u)}).observe(document,{childList:!0,subtree:!0});function n(o){const s={};return o.integrity&&(s.integrity=o.integrity),o.referrerPolicy&&(s.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?s.credentials="include":o.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function r(o){if(o.ep)return;o.ep=!0;const s=n(o);fetch(o.href,s)}})();const T=Math.PI*2,le=["#fff8e8","#eaf0ff","#ffe9c2"],ce=["#ffe7b4","#fff9ec","#f3d69a","#ffc7d3","#a9dcff","#ffdf9b"],d=(e,i)=>e+Math.random()*(i-e),K=e=>e[Math.random()*e.length|0];function de(e,i){const n=e.getContext("2d"),r={start(){},stop(){},resize(){},burst(){},pointer(){}};if(!n)return r;let o=window.innerWidth,s=window.innerHeight,u=1,L=0,E=!1,h=0,b=[];const m=[],S=[],y=[],w=[];let x=0,M=0,H=0,W=0;function ie(){const l=Math.max(36,Math.min(170,Math.round(o*s/13e3)));b=Array.from({length:l},()=>({x:Math.random()*o,y:Math.random()*s,r:d(.35,1.5),alpha:d(.14,.6),phase:Math.random()*T,twinkle:d(5e-4,.0022),drift:d(-.008,-.0015),depth:d(.15,1),color:K(le)}))}function q(){u=Math.min(window.devicePixelRatio||1,2),o=window.innerWidth,s=window.innerHeight,e.width=Math.round(o*u),e.height=Math.round(s*u),e.style.width=`${o}px`,e.style.height=`${s}px`,n.setTransform(u,0,0,u,0,0),ie(),I(0)}function I(l){n.clearRect(0,0,o,s),n.lineCap="round",H+=(x-H)*.045,W+=(M-W)*.045;for(const a of b){a.phase+=l*a.twinkle,a.y+=a.drift*l,a.y<-6&&(a.y=s+6);const t=.62+.38*Math.sin(a.phase);n.globalAlpha=a.alpha*t,n.fillStyle=a.color,n.beginPath(),n.arc(a.x+H*16*a.depth,a.y+W*11*a.depth,a.r,0,T),n.fill()}n.globalCompositeOperation="lighter";for(let a=w.length-1;a>=0;a--){const t=w[a];t.delay-=l,!(t.delay>0)&&(w.splice(a,1),V(t.x,t.y,t.power,t.withFlash))}for(let a=y.length-1;a>=0;a--){const t=y[a];t.age+=l;const c=t.age/t.life;if(c>=1){y.splice(a,1);continue}const f=t.radius*(.32+.68*(1-Math.pow(1-c,2))),v=n.createRadialGradient(t.x,t.y,0,t.x,t.y,f);v.addColorStop(0,"rgba(255, 250, 236, 0.95)"),v.addColorStop(.35,"rgba(255, 238, 196, 0.5)"),v.addColorStop(1,"rgba(255, 220, 150, 0)"),n.globalAlpha=Math.pow(1-c,2),n.fillStyle=v,n.beginPath(),n.arc(t.x,t.y,f,0,T),n.fill()}for(let a=S.length-1;a>=0;a--){const t=S[a];t.age+=l;const c=t.age/t.life;if(c>=1){S.splice(a,1);continue}const f=1-Math.pow(1-c,3);n.globalAlpha=(1-c)*.6,n.strokeStyle=t.color,n.lineWidth=1.4,n.beginPath(),n.arc(t.x,t.y,t.from+(t.to-t.from)*f,0,T),n.stroke()}const p=l/1e3;for(let a=m.length-1;a>=0;a--){const t=m[a];if(t.age+=l,t.age>=t.life){m.splice(a,1);continue}t.vy+=t.gravity*p,t.vx*=1-1.25*p,t.vy*=1-.95*p,t.x+=t.vx*p,t.y+=t.vy*p;const c=1-t.age/t.life,f=c*c,v=t.flicker?.55+.45*Math.sin(t.age*t.flicker):1,C=f*v,O=Math.hypot(t.vx,t.vy);if(O>1){const P=Math.min(70,O*.06);n.globalAlpha=C*.5,n.strokeStyle=t.color,n.lineWidth=Math.max(.6,t.size*(.3+c*.55)),n.beginPath(),n.moveTo(t.x-t.vx/O*P,t.y-t.vy/O*P),n.lineTo(t.x,t.y),n.stroke()}n.globalAlpha=C,n.fillStyle=t.color,n.beginPath(),n.arc(t.x,t.y,t.size*(.35+c*.65),0,T),n.fill()}n.globalCompositeOperation="source-over",n.globalAlpha=1}function G(l){const p=Math.min(48,l-h);h=l,I(p),L=requestAnimationFrame(G)}function ae(){if(i){I(0);return}E||(E=!0,h=performance.now(),L=requestAnimationFrame(G))}function oe(){E=!1,cancelAnimationFrame(L)}function V(l,p,a,t){const c=Math.round(74*Math.min(2,Math.max(.4,a))),f=Math.max(.42,Math.min(1,Math.min(o,s)/820));for(let v=0;v<c;v++){const C=v/c*T+d(-.16,.16),P=(.34+Math.pow(Math.random(),.55)*.66)*560*a*f,X=Math.random()<.18;m.push({x:l,y:p,vx:Math.cos(C)*P,vy:Math.sin(C)*P,age:0,life:X?d(1500,2600):d(850,1900),size:X?d(.9,1.8):d(1.3,3.3),color:K(ce),gravity:X?d(240,340):d(140,230),flicker:Math.random()<.45?d(.018,.05):0})}S.push({x:l,y:p,age:0,life:760,from:8,to:175*a*f,color:"rgba(255, 240, 205, 0.55)"}),t&&y.push({x:l,y:p,age:0,life:300,radius:105*a*f}),m.length>1400&&m.splice(0,m.length-1400)}function se(l,p,a=1){if(i)return;V(l,p,a,!0);const t=a>=1.1?3:2;for(let c=0;c<t;c++){const f=d(0,T),v=d(70,190)*a*Math.max(.42,Math.min(1,Math.min(o,s)/820));w.push({delay:d(180,460),x:l+Math.cos(f)*v,y:p+Math.sin(f)*v*.7,power:a*d(.42,.62),withFlash:!0})}}function re(l,p){x=(l/o-.5)*2,M=(p/s-.5)*2}return q(),window.addEventListener("resize",q,{passive:!0}),{start:ae,stop:oe,resize:q,burst:se,pointer:re}}const J="ny2027:sound";function pe(){try{return window.localStorage.getItem(J)==="off"}catch{return!1}}function ue(e){try{window.localStorage.setItem(J,e?"off":"on")}catch{}}function he(){let e=null,i=null,n=null,r=pe();function o(){if(!e){const h=window.AudioContext??window.webkitAudioContext;if(!h)return null;e=new h,i=e.createGain(),i.gain.value=r?0:1,n=e.createBiquadFilter(),n.type="lowpass",n.frequency.value=3400,n.Q.value=.3,n.connect(i),i.connect(e.destination)}return e.state==="suspended"&&e.resume(),e}function s(h,b,m,S){const y=o();if(!y||!n)return;const w=y.createOscillator(),x=y.createGain();w.type="sine",w.frequency.value=h;const M=y.currentTime+b;x.gain.setValueAtTime(1e-4,M),x.gain.linearRampToValueAtTime(S,M+.014),x.gain.exponentialRampToValueAtTime(1e-4,M+m),w.connect(x),x.connect(n),w.start(M),w.stop(M+m+.06)}function u(){if(o(),r)return;[523.25,659.25,783.99,1046.5,1318.51].forEach((b,m)=>s(b,m*.085,1.8,.05)),s(261.63,0,2.6,.045)}function L(){if(r)return;const h=[783.99,880,1046.5,1174.66,1318.51,1567.98],b=h[Math.random()*h.length|0];s(b,0,.55,.032)}function E(){r=!r,ue(r);const h=o();return h&&i&&i.gain.setTargetAtTime(r?0:1,h.currentTime,.04),r}return{chord:u,pop:L,toggle:E,muted:()=>r}}const Z=document.querySelector("#app");if(!Z)throw new Error("#app 找不到");Z.innerHTML=`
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
`;function g(e){const i=document.querySelector(e);if(!i)throw new Error(`找不到元素：${e}`);return i}const Y=g(".app"),F=g("#cover"),ee=g("#box"),U=g("#hero-inner"),j=g(".hero__title"),fe=g("#fx"),ve=g("#bloom"),R=g("#btn-sound"),me=g("#btn-share"),z=g("#toast"),N=window.matchMedia("(prefers-reduced-motion: reduce)").matches,we=window.matchMedia("(hover: hover) and (pointer: fine)").matches,_=de(fe,N),A=he();let k="sealed";const te=new IntersectionObserver(e=>{for(const i of e)i.isIntersecting&&(i.target.classList.add("in"),te.unobserve(i.target))},{threshold:.2,rootMargin:"0px 0px -6% 0px"});document.querySelectorAll("[data-reveal]").forEach(e=>te.observe(e));we&&!N&&window.addEventListener("pointermove",e=>{if(k==="sealed"){F.style.setProperty("--mx",`${e.clientX}px`),F.style.setProperty("--my",`${e.clientY}px`);const i=(.5-e.clientY/window.innerHeight)*5,n=(e.clientX/window.innerWidth-.5)*6;ee.style.transform=`perspective(1000px) rotateX(${i.toFixed(2)}deg) rotateY(${n.toFixed(2)}deg)`}_.pointer(e.clientX,e.clientY)},{passive:!0});function ge(e,i){const n=document.createElement("div");n.className="ripple",n.style.left=`${e}px`,n.style.top=`${i}px`,document.body.appendChild(n),window.setTimeout(()=>n.remove(),900);const r=document.createElement("div");r.className="flash",r.style.left=`${e}px`,r.style.top=`${i}px`,document.body.appendChild(r),window.setTimeout(()=>r.remove(),1e3)}function $(e,i){k==="sealed"&&(k="opening",Y.dataset.phase="opening",ge(e,i),A.chord(),ee.style.transform="perspective(1000px) rotateX(0deg) rotateY(0deg)",window.setTimeout(()=>Y.classList.add("is-lifting"),80),window.setTimeout(()=>{Y.classList.add("is-open"),Y.dataset.phase="open",k="open",document.body.classList.remove("is-locked"),window.scrollTo(0,0),_.start()},520),window.setTimeout(()=>{_.burst(window.innerWidth/2,window.innerHeight*.4,1.25)},980),window.setTimeout(()=>{j.setAttribute("tabindex","-1"),j.focus({preventScroll:!0})},700))}F.addEventListener("click",e=>$(e.clientX,e.clientY));F.addEventListener("keydown",e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),$(window.innerWidth/2,window.innerHeight*.45))});let B=!1;window.addEventListener("scroll",()=>{B||(B=!0,requestAnimationFrame(()=>{if(B=!1,k!=="open"||N)return;const e=window.scrollY,i=window.innerHeight||1;U.style.transform=`translate3d(0, ${(e*.18).toFixed(1)}px, 0)`,U.style.opacity=String(Math.max(0,1-e/i*1.25))}))},{passive:!0});document.addEventListener("click",e=>{if(k!=="open")return;const i=e.target;i instanceof Element&&(i.closest(".hud")||i.closest(".bloom"))||(_.burst(e.clientX,e.clientY,1),A.pop())});ve.addEventListener("click",e=>{const i=e.currentTarget.getBoundingClientRect(),n=i.left+i.width/2,r=i.top+i.height/2;_.burst(n,r,1.3),A.pop();const o=window.innerWidth,s=window.innerHeight;for(let u=0;u<3;u++)window.setTimeout(()=>{_.burst(o*(.2+Math.random()*.6),s*(.18+Math.random()*.4),1.1),A.pop()},180*(u+1))});function ne(){const e=A.muted();R.classList.toggle("is-off",e),R.setAttribute("aria-pressed",String(!e)),R.setAttribute("aria-label",e?"音效已关闭，点击打开":"音效已打开，点击关闭")}ne();R.addEventListener("click",()=>{A.toggle(),ne()});let D=0;function ye(e){z.textContent=e,z.classList.add("show"),window.clearTimeout(D),D=window.setTimeout(()=>z.classList.remove("show"),2200)}async function be(e){try{if(navigator.clipboard?.writeText)return await navigator.clipboard.writeText(e),!0}catch{}try{const i=document.createElement("textarea");i.value=e,i.setAttribute("readonly",""),i.style.position="fixed",i.style.top="-1000px",i.style.opacity="0",document.body.appendChild(i),i.select();const n=document.execCommand("copy");return i.remove(),n}catch{return!1}}me.addEventListener("click",async()=>{const e=await be(window.location.href);ye(e?"链接已复制，发给朋友吧":"复制失败，手动复制地址栏吧")});document.addEventListener("visibilitychange",()=>{document.hidden?_.stop():k==="open"&&_.start()});document.body.classList.add("is-locked");window.__newYear={open:()=>$(window.innerWidth/2,window.innerHeight*.45)};const Q=new URLSearchParams(window.location.search);Q.has("open")&&(window.setTimeout(()=>{$(window.innerWidth/2,window.innerHeight*.45)},60),Q.has("scroll")&&window.setTimeout(()=>{document.getElementById("blessing")?.scrollIntoView({behavior:"auto"})},1900));
