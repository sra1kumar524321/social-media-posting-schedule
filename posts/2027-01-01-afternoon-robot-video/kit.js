// Small photo-motion kit: scenes zoom through each other, words land on the voice. Everything is a function of time.
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,io=x=>{x=cl(x);return x<.5?8*x**4:1-(-2*x+2)**4/2},out=x=>1-(1-cl(x))**5,sm=x=>{x=cl(x);return x*x*(3-2*x)};
const COVER=location.search.includes('cover'),T=.36;
const grain=document.querySelector('#gr'),G=grain.getContext('2d'),gi=G.createImageData(540,960);
document.querySelectorAll('[data-w]').forEach(e=>{const ts=e.dataset.w.split(',').map(Number),hl=e.innerHTML.trim().split(/\s*\|\s*/);e.innerHTML=hl.map((w,i)=>`<span class="w" data-t="${ts[i]??ts[ts.length-1]+.12*(i-ts.length+1)}"><i>${w}</i></span>`).join(' ');});
const S=[...document.querySelectorAll('.s')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,ph:[...e.querySelectorAll('[data-k]')].map(x=>({x,k:JSON.parse(x.dataset.k)})),w:[...e.querySelectorAll('.w')],u:[...e.querySelectorAll('[data-u]')],hi:[...e.querySelectorAll('mark')]}));
window.seek=t=>{
  S.forEach((s,n)=>{const first=n==0,last=n==S.length-1;
    const on=(t>=s.a-T||first)&&(t<s.b+T||last);s.e.style.visibility=on?'visible':'hidden';if(!on)return;
    const i=first?1:io((t-s.a+T)/(2*T)),o=last?0:io((t-s.b+T)/(2*T));
    s.e.style.zIndex=100-n;s.e.style.opacity=1-sm(o*1.15-.1);
    const bl=(1-i)*16+o*20;s.e.style.filter=bl>.15?`blur(${bl.toFixed(2)}px)`:'none';
    s.e.style.transform=`scale(${(mix(1,1.5,o)).toFixed(5)})`;
    const p=(t-s.a+T)/(s.b-s.a+2*T);
    for(const{x,k}of s.ph){const q=p*.72+.28*out(p*1.6),v=j=>mix(k[0][j],k[1][j],q);x.style.transform=`translate(${v(0).toFixed(2)}px,${v(1).toFixed(2)}px) scale(${v(2).toFixed(5)}) rotateY(${(v(3)||0).toFixed(3)}deg) rotateX(${(v(4)||0).toFixed(3)}deg)`;}
    for(const w of s.w){const q=out((t-w.dataset.t+.1)/.5);w.firstChild.style.transform=`translateY(${((1-q)*112).toFixed(2)}%)`;w.style.opacity=q>0?1:0;}
    for(const u of s.u){const q=out((t-u.dataset.u)/.7);u.style.opacity=q;u.style.transform=`translateY(${((1-q)*46).toFixed(2)}px) scale(${mix(.96,1,q).toFixed(4)})`;}
    for(const h of s.hi)h.style.backgroundSize=`${(100*io((t-h.dataset.t)/.6)).toFixed(2)}% 100%`;
  });
  window.extra&&window.extra(t);
  let r=(Math.floor(t*24)*7919+13)>>>0;for(let i=0;i<gi.data.length;i+=4){r=(r*1664525+1013904223)>>>0;const v=r>>>24;gi.data[i]=gi.data[i+1]=gi.data[i+2]=v;gi.data[i+3]=255;}G.putImageData(gi,0,0);
};
window.ready=Promise.all([...document.images].map(i=>i.decode()).concat([500,700,850].map(w=>document.fonts.load(w+' 90px M')))).then(()=>{if(COVER){document.body.classList.add('cover');window.seek(window.COVER_T);const s=window.seek;window.seek=()=>s(window.COVER_T);}});
