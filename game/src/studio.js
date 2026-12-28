// Pages: the drawing program of Pahad Desk. A design is a short list of pieces on a sheet of 200 by 280, drawn as SVG,
// so the screen, the paper in the tray and the poster on a shop wall are all the same picture.
import {YARN,GOODS,total} from './script.js'
export const SIZES={poster:[200,280,'Poster'],postcard:[280,190,'Postcard'],label:[200,110,'Clothing label'],menu:[200,280,'Menu'],pack:[240,240,'Packaging'],jacket:[240,240,'Jacket template']}
export const INKS=['#22333e','#8c2f39','#2f5f7a','#3f7f4c','#d9a92f','#d8743a','#6f4a8c','#f4efe5','#ffffff','#101418']
export const FONTS={plain:'Lato,Arial,sans-serif',serif:'Georgia,serif',hand:'"Comic Neue","Segoe Print",cursive',hindi:'"Noto Sans Devanagari",Lato,sans-serif'}
export const ICONS={hill:'M2 20 9 7l4 7 3-5 6 11z',lake:'M2 9q3-3 6 0t6 0 6 0M2 14q3-3 6 0t6 0 6 0M2 19q3-3 6 0t6 0 6 0',boat:'M3 14h18l-3 5H6zM12 13V4l6 8z',leaf:'M4 20C4 10 10 4 20 4c0 10-6 16-16 16zM4 20 14 10',cup:'M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h3v4h-3M8 5V3M12 5V3',jacket:'M8 3 3 7l2 5 2-1v10h10V11l2 1 2-5-5-4-4 3zM12 6v15',star:'M12 3l2.7 6 6.3.6-4.8 4.2 1.5 6.4L12 16.8 6.3 20.2l1.5-6.4L3 9.6 9.3 9z',candle:'M9 10h6v11H9zM12 9V7M12 7c-2-2 0-4 0-5 0 1 2 3 0 5z',bird:'M3 12c4-5 7-3 9 0 2-3 5-5 9 0M12 12v3'}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=v=>Math.round((+v||0)*10)/10,ink=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#22333e'
export const blank=(size='poster')=>({size,bg:'#f4efe5',els:[]})
export const TEMPLATES={
 poster:()=>({size:'poster',bg:'#f4efe5',els:[{t:'rect',x:0,y:0,w:200,h:74,c:'#8c2f39'},{t:'icon',i:'jacket',x:76,y:92,w:48,h:48,c:'#22333e'},{t:'text',x:10,y:24,w:180,h:30,s:26,c:'#f4efe5',f:'serif',text:'New jackets'},{t:'text',x:10,y:158,w:180,h:20,s:15,c:'#22333e',f:'plain',text:'Cut and lined in Mallital'},{t:'text',x:10,y:240,w:180,h:20,s:12,c:'#8c2f39',f:'plain',text:'Ask inside'}]}),
 postcard:()=>({size:'postcard',bg:'#2f5f7a',els:[{t:'icon',i:'hill',x:40,y:20,w:200,h:110,c:'#f4efe5'},{t:'text',x:20,y:150,w:240,h:24,s:18,c:'#ffffff',f:'serif',text:'Greetings from the lake'}]}),
 label:()=>({size:'label',bg:'#22333e',els:[{t:'icon',i:'leaf',x:12,y:30,w:44,h:44,c:'#d9a92f'},{t:'text',x:62,y:38,w:130,h:26,s:20,c:'#f4efe5',f:'serif',text:'Hill made'}]}),
 menu:()=>({size:'menu',bg:'#f4efe5',els:[{t:'text',x:10,y:14,w:180,h:28,s:24,c:'#8c2f39',f:'serif',text:'Today'},...['Ginger tea  30','Filter coffee  60','Apple cake  90'].map((text,i)=>({t:'text',x:20,y:70+i*34,w:160,h:20,s:15,c:'#22333e',f:'plain',text}))]}),
 pack:()=>({size:'pack',bg:'#d9a92f',els:[{t:'circle',x:50,y:40,w:140,h:140,c:'#f4efe5'},{t:'icon',i:'candle',x:84,y:66,w:72,h:80,c:'#8c2f39'},{t:'text',x:20,y:196,w:200,h:24,s:18,c:'#22333e',f:'serif',text:'Pine and wax'}]}),
 jacket:()=>({size:'jacket',bg:'#f4efe5',els:[{t:'icon',i:'jacket',x:20,y:14,w:200,h:206,c:'#33396e'}]})
}
export function piece(t,o={}){return {t,x:40,y:60,w:t==='text'?120:70,h:t==='text'?20:70,c:'#8c2f39',...(t==='text'?{s:16,f:'plain',text:'Your words'}:{}),...(t==='icon'?{i:'hill'}:{}),...o}}
export function align(d,e,how){const [W,H]=SIZES[d.size];if(how==='left')e.x=8;if(how==='centre')e.x=(W-e.w)/2;if(how==='right')e.x=W-e.w-8;if(how==='top')e.y=8;if(how==='middle')e.y=(H-e.h)/2;if(how==='bottom')e.y=H-e.h-8}
// What a program made, as a page of its own.
export const woven=o=>({size:'pack',bg:'#e9e2d2',els:[],cloth:o.cloth,n:o.size})
export const shown=o=>({size:'postcard',bg:'#dfe6e4',els:[],window:o.window})
export const billed=o=>({size:'menu',bg:'#ffffff',els:[],bill:o.bill,tax:o.tax})
export const letter=(title,text)=>({size:'menu',bg:'#ffffff',els:[],title,text})
const wrap=(t,n)=>{const out=[];for(const para of String(t).split('\n')){let l='';for(const w of para.split(' ')){if((l+' '+w).length>n&&l){out.push(l);l=w}else l=l?l+' '+w:w}out.push(l)}return out}
const say=(x,y,s,c,text,o='')=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+c+'" font-family="Lato,Arial,sans-serif" '+o+'>'+esc(text)+'</text>'
export function inside(d,pick=-1){
 let s='<rect width="100%" height="100%" fill="'+ink(d.bg)+'"/>';const [W,H]=SIZES[d.size]||SIZES.poster
 if(d.frames?.length>1)d.frames.forEach((f,i,L)=>{s+='<image href="'+esc(f)+'" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice" visibility="'+(i?'hidden':'visible')+'"><animate attributeName="visibility" calcMode="discrete" dur="'+(L.length*.5)+'s" repeatCount="indefinite" keyTimes="0;'+(i?(i/L.length).toFixed(3)+';':'')+((i+1)/L.length).toFixed(3)+'" values="'+(i?'hidden;visible;hidden':'visible;hidden')+'"/></image>'})
 else if(d.img)s+='<image href="'+esc(d.img)+'" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice" transform="rotate('+(d.turn||0)+' '+W/2+' '+H/2+')"/>'
 for(const [i,e] of (d.els||[]).entries()){const x=num(e.x),y=num(e.y),w=num(e.w),h=num(e.h),c=ink(e.c)
  if(e.t==='rect')s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
  if(e.t==='circle')s+=`<ellipse cx="${x+w/2}" cy="${y+h/2}" rx="${w/2}" ry="${h/2}" fill="${c}"/>`
  if(e.t==='icon')s+=`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 24 24"><path d="${ICONS[e.i]||ICONS.hill}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/></svg>`
  if(e.t==='photo'&&/^data:image\//.test(e.img||''))s+=`<image href="${esc(e.img)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`
  if(e.t==='text')wrap(e.text,Math.max(4,Math.floor(w/(e.s*.5)))).slice(0,8).forEach((l,k)=>s+=`<text x="${x+w/2}" y="${y+e.s*(.85+k*1.15)}" font-size="${num(e.s)}" fill="${c}" text-anchor="middle" font-family='${FONTS[e.f]||FONTS.plain}'>${esc(l)}</text>`)
  if(i===pick)s+=`<rect x="${x-1.5}" y="${y-1.5}" width="${w+3}" height="${h+3}" fill="none" stroke="#2f7fd0" stroke-width="1.2" stroke-dasharray="4 3"/>`}
 if(d.cloth){const n=d.n||16,k=W/n;for(const [q,c] of Object.entries(d.cloth)){const [r,l]=q.split(',').map(Number);s+=`<rect x="${l*k}" y="${r*k}" width="${k+.2}" height="${k+.2}" fill="${YARN[c]||'#888888'}"/>`}for(let i=0;i<n;i++)s+=`<rect y="${i*k+k*.82}" width="${W}" height="${k*.18}" fill="#000000" opacity=".13"/><rect x="${i*k+k*.86}" width="${k*.14}" height="${H}" fill="#000000" opacity=".08"/>`}
 if(d.window){for(let y=0;y<5;y++)s+=`<rect y="${34+y*36}" width="${W}" height="4" fill="#8a6a4a"/>`;for(const q of d.window){const c=YARN[q.c],x=4+q.x*27.6,y=34+q.y*36;s+=`<g><title>${esc(q.n)}</title><rect x="${x+3}" y="${y-22}" width="18" height="22" rx="${GOODS.indexOf(q.n)%5+1}" fill="${c}"/>`+say(x+12,y-8,5,'#ffffff',q.n,'text-anchor="middle"')+'</g>'}}
 if(d.bill){s+=say(14,26,15,'#22333e','Bill');d.bill.slice(0,13).forEach((b,i)=>s+=say(14,48+i*14,9,'#22333e',b.k+' × '+b.n)+say(W-14,48+i*14,9,'#22333e','₹'+(b.k*b.p).toFixed(2),'text-anchor="end"'));const t=total(d);[['Before tax',t.net],['Tax '+(d.tax||0)+'%',t.tax],['To pay',t.sum]].forEach(([a,b],i)=>s+=say(14,240+i*14,i===2?12:9,'#8c2f39',a)+say(W-14,240+i*14,i===2?12:9,'#8c2f39','₹'+b.toFixed(2),'text-anchor="end"'))}
 if(d.text!=null&&!d.els?.length){s+=say(14,26,13,'#22333e',(d.title||'').slice(0,28));wrap(d.text,34).slice(0,18).forEach((l,i)=>s+=say(14,48+i*12.5,9.5,'#22333e',l))}
 return s
}
export const svg=(d,pick)=>{const [W,H]=SIZES[d.size]||SIZES.poster;return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W*3+'" height="'+H*3+'">'+inside(d,pick)+'</svg>'}
export const shape=d=>{const [W,H]=SIZES[d.size]||SIZES.poster;return W/H}
// The page of any file that has something to show.
export function page(f){if(!f)return null;if(f.kind==='design'||f.kind==='picture'||f.kind==='pattern'||f.kind==='scan')return f.data;if(f.kind==='photo'||f.kind==='clip')return {size:'postcard',bg:'#101418',els:[],img:f.data.img||f.data.frames?.[0],...(f.data.frames?{frames:f.data.frames}:null)};if(f.kind==='text'||f.kind==='recipe'||f.kind==='plan')return letter(f.name,f.data?.text||'');if(f.kind==='sheet')return f.data;if(f.kind==='program')return letter(f.name,f.data?.src||'');return null}
