// رسوم بيانية ثلاثية الأبعاد للتقارير المطبوعة (SVG، بلا مكتبات).
// العمق للمظهر فقط: كل عمود وشريط يحمل قيمته مكتوبة، ويبدأ من الصفر، فلا يتغير المعنى بسبب الإسقاط.
//   bars3d(rows)     أشرطة أفقية: [{label, sub, value (0–100 أو null), color}]
//   columns3d(rows)  أعمدة رأسية بترتيب زمني: [{label, value}]
//   donut3d(parts, center, caption)  حلقة مائلة: [{label, value, color}]
const C3=(()=>{
  const INK="#14203A", MUTED="#55617A", GRID="#DCE2EB", FLOOR="#EEF1F6";
  const escC=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  // تفتيح/تغميق لون سداسي: t>0 نحو الأبيض، t<0 نحو الأسود
  const mix=(hex,t)=>{const n=parseInt(hex.slice(1),16), c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(t>0?v+(255-v)*t:v*(1+t)));
    return "#"+c.map(v=>v.toString(16).padStart(2,"0")).join("");};
  const pts=a=>a.map(p=>p.map(v=>+v.toFixed(1)).join(",")).join(" ");
  const num=v=>`<tspan direction="ltr" unicode-bidi="embed">${v}%</tspan>`;
  // صندوق ثلاثي الأبعاد: الوجه الأمامي (x,y,w,h) والعمق (dx,dy)
  function box(x,y,w,h,dx,dy,color){
    const front=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    const top=[[x,y],[x+w,y],[x+w+dx,y+dy],[x+dx,y+dy]];
    const side=dx<0?[[x,y],[x+dx,y+dy],[x+dx,y+h+dy],[x,y+h]]:[[x+w,y],[x+w+dx,y+dy],[x+w+dx,y+h+dy],[x+w,y+h]];
    return `<polygon points="${pts(side)}" fill="${mix(color,-.28)}"/><polygon points="${pts(top)}" fill="${mix(color,.32)}"/><polygon points="${pts(front)}" fill="${color}"/>`;
  }

  function bars3d(rows,{title}={}){
    const W=680, labW=190, valW=58, row=34, bh=16, dx=-7, dy=-6, top=24;
    const x0=W-labW-10, span=x0-valW-14, H=top+rows.length*row+28;
    const X=v=>x0-span*v/100;
    const grid=[0,25,50,75,100].map(v=>`<line x1="${X(v)}" x2="${X(v)+dx}" y1="${H-24}" y2="${top-8}" stroke="${GRID}" stroke-width="1"/>
      <text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="11" fill="${MUTED}" direction="ltr">${v}%</text>`).join("");
    const body=rows.map((r,i)=>{
      const y=top+i*row+(row-bh)/2, w=r.value==null?0:span*r.value/100;
      const track=`<polygon points="${pts([[x0,y],[X(100),y],[X(100)+dx,y+dy],[x0+dx,y+dy]])}" fill="${FLOOR}"/><rect x="${X(100)}" y="${y}" width="${span}" height="${bh}" fill="${FLOOR}" opacity=".6"/>`;
      const bar=w>0?box(x0-w,y,w,bh,dx,dy,r.color):"";
      const val=r.value==null?`<text x="${x0-6}" y="${y+bh/2+4}" font-size="12" fill="${MUTED}" text-anchor="start" direction="rtl">لا إجابات</text>`
        :`<text x="${x0-w+dx-6}" y="${y+bh/2+3}" font-size="12.5" font-weight="700" fill="${INK}" text-anchor="end" direction="ltr">${r.value}%</text>`;
      return `<g>${track}${bar}${val}
        <text x="${W-4}" y="${y+bh/2+(r.sub?-1:4)}" font-size="12.5" fill="${INK}" text-anchor="start" direction="rtl">${escC(r.label)}</text>
        ${r.sub?`<text x="${W-4}" y="${y+bh/2+12}" font-size="10.5" fill="${MUTED}" text-anchor="start" direction="rtl">${escC(r.sub)}</text>`:""}
        <title>${escC(r.label)}: ${r.value==null?"لا إجابات":r.value+"%"}</title></g>`;
    }).join("");
    return `<svg class="c3" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escC(title||"")}">${grid}${body}
      <line x1="${x0}" x2="${x0}" y1="${top-8}" y2="${H-24}" stroke="${MUTED}" stroke-width="1.2"/></svg>`;
  }

  function columns3d(rows,{color="#1F3A68",title,rtl}={}){
    const W=420, H=220, L=34, R=16, T=22, B=34, dx=8, dy=-7, n=rows.length;
    const plotH=H-T-B, step=(W-L-R-dx)/n, cw=Math.min(34,step*.56);
    const Y=v=>H-B-plotH*v/100;
    const floor=`<polygon points="${pts([[L,H-B],[W-R-dx,H-B],[W-R,H-B+dy],[L+dx,H-B+dy]])}" fill="${FLOOR}"/>`;
    const grid=[0,50,100].map(v=>`<polyline points="${pts([[L,Y(v)],[L+dx,Y(v)+dy],[W-R,Y(v)+dy]])}" fill="none" stroke="${GRID}" stroke-width="1"/>
      <text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="${MUTED}" direction="ltr">${v}%</text>`).join("");
    const cols=rows.map((r,i)=>{
      const x=L+step*i+(step-cw)/2, h=plotH*r.value/100, y=H-B-h;
      return `<g>${h>0?box(x,y,cw,h,dx,dy,color):""}
        <text x="${x+cw/2+dx/2}" y="${y+dy-5}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}" direction="ltr">${r.value}%</text>
        <text x="${x+cw/2}" y="${H-B+16}" text-anchor="middle" font-size="10.5" fill="${MUTED}" direction="${rtl?"rtl":"ltr"}">${escC(r.label)}</text>
        <title>${escC(r.label)}: ${r.value}%</title></g>`;
    }).join("");
    return `<svg class="c3" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escC(title||"")}">${floor}${grid}${cols}</svg>`;
  }

  function donut3d(parts,{center="",caption=""}={}){
    const W=420, H=220, cx=128, cy=104, rx=104, ry=60, ir=.56, th=20, N=120;
    const total=parts.reduce((a,p)=>a+p.value,0)||1;
    const P=(t,k,dz=0)=>[cx+rx*k*Math.cos(t), cy+ry*k*Math.sin(t)+dz];
    const arc=(a0,a1,k,dz)=>{const m=Math.max(2,Math.ceil(Math.abs(a1-a0)/(2*Math.PI)*N)), o=[];
      for(let i=0;i<=m;i++)o.push(P(a0+(a1-a0)*i/m,k,dz));return o;};
    // الشرائح من أعلى الحلقة مع عقارب الساعة
    let a=-Math.PI/2; const sl=parts.filter(p=>p.value>0).map(p=>{const a0=a;a+=p.value/total*2*Math.PI;return {...p,a0,a1:a};});
    // جدار من قوس (يُرسم فقط الجزء الذي جيبه موجب = الجهة الأمامية للخارج، أو السالب = الخلفية للداخل)
    const wall=(s,k,front)=>{const lo=Math.max(s.a0,front?0:-Math.PI), hi=Math.min(s.a1,front?Math.PI:0);
      const segs=[[lo,hi]];
      if(front){const lo2=Math.max(s.a0,2*Math.PI),hi2=Math.min(s.a1,3*Math.PI);segs.push([lo2,hi2]);}
      else{const lo2=Math.max(s.a0,Math.PI),hi2=Math.min(s.a1,2*Math.PI);segs.push([lo2,hi2]);}
      return segs.filter(([l,h])=>h>l).map(([l,h])=>`<polygon points="${pts([...arc(l,h,k,0),...arc(h,l,k,th)])}" fill="${mix(s.color,-.3)}"/>`).join("");};
    const inner=sl.map(s=>wall(s,ir,false)).join(""), outer=sl.map(s=>wall(s,1,true)).join("");
    const tops=sl.map(s=>`<polygon points="${pts([...arc(s.a0,s.a1,1,0),...arc(s.a1,s.a0,ir,0)])}" fill="${s.color}" stroke="#fff" stroke-width="1.5"><title>${escC(s.label)}: ${s.value}</title></polygon>`).join("");
    const legend=parts.map((p,i)=>{const y=70+i*30, pc=Math.round(p.value/total*100);
      return `<rect x="${W-26}" y="${y-11}" width="14" height="14" rx="3" fill="${p.color}"/>
        <text x="${W-34}" y="${y}" font-size="13" fill="${INK}" text-anchor="start" direction="rtl">${escC(p.label)}: <tspan font-weight="700">${p.value}</tspan> <tspan fill="${MUTED}">(${num(pc)})</tspan></text>`;}).join("");
    return `<svg class="c3" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escC(caption)}">
      <ellipse cx="${cx}" cy="${cy+th+10}" rx="${rx*1.02}" ry="${ry*.9}" fill="#000" opacity=".06"/>
      ${inner}${outer}${tops}
      <text x="${cx}" y="${cy+6}" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}" direction="ltr">${escC(center)}</text>
      ${caption?`<text x="${cx}" y="${cy+24}" text-anchor="middle" font-size="11" fill="${MUTED}" direction="rtl">${escC(caption)}</text>`:""}
      ${legend}</svg>`;
  }
  return {bars3d,columns3d,donut3d};
})();
