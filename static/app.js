{
const $=s=>document.querySelector(s), app=$('#app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>'R$ '+Math.round(n||0).toLocaleString('pt-BR');
const fmtn=n=>(+n||0).toLocaleString('pt-BR',{maximumFractionDigits:1});
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const clean=v=>String(v||'').replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim();
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const store={get(k,d){try{const v=localStorage.getItem('cf3_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('cf3_'+k,JSON.stringify(v));return true}catch(e){return false}}};

const I={search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.6c2.6.3 4.4 2.1 5 5.4"/>',plus:'<path d="M12 5v14M5 12h14"/>',key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',bed:'<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/>',bath:'<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',car:'<path d="M5 15v-3l2-5h10l2 5v3"/><path d="M3 15h18v4H3z"/>',area:'<path d="M4 4h16v16H4z"/><path d="M4 9h3M4 14h3M9 4v3M14 4v3"/>',heart:'<path class="hf" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',back:'<path d="M15 5 8 12l7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',check:'<path d="m5 12 5 5L20 7"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',chat:'<path d="M4 20l1.4-4A8 8 0 1 1 8.6 19z"/><path d="M9 10.5c.5 2 2 3.5 4.5 4.5"/>',star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',sofa:'<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2z"/><path d="M5 17v2M19 17v2"/>',box:'<path d="M3 8 12 4l9 4-9 4z"/><path d="M3 8v9l9 4 9-4V8"/>',pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',camera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',video:'<path d="M3 6h12v12H3zM15 10l6-3v10l-6-3"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',building:'<path d="M5 21V4h10v17M15 9h4v12M3 21h18"/><path d="M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1"/>',land:'<path d="M3 19 9 9l4 6 3-4 5 8z"/><path d="M16 4v4M14 6h4"/>',store:'<path d="M4 10v10h16V10M3 4h18l-1 6H4z"/><path d="M10 20v-5h4v5"/>',galpao:'<path d="M3 21V10l9-6 9 6v11"/><path d="M7 21v-7h10v7M7 17h10"/>',kit:'<path d="M4 21V5h16v16"/><path d="M4 12h16M12 12v9"/>',flag:'<path d="M5 21V4h11l-1 4 4 1H5"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'};
I.edit='<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>';
const ic=(n,s=24)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

const BAIRROS=['Apeú','Cariri','Centro','Cristo Redentor','Eugênia Magalhães','Fonte Boa','Ianetama','Imperador','Jaderlândia','Japim','Jardim Acácias','Jardim Castanhal','Jardim das Flores','Milagre','Nova Olinda','Novo Estrela','Pirapora','Propira','Rouxinol','Salgadinho','Santa Helena','Santa Lídia','São José','Saudade 1','Saudade 2','Titanlândia','Tókio'];
const TIPOS={casa:{n:'Casa',tile:'Casa',ic:'home'},apto:{n:'Apartamento',tile:'Apartamento',ic:'building'},kitnet:{n:'Kitnet',tile:'Kitnet',ic:'kit'},lote:{n:'Lote',tile:'Lote ou terreno',ic:'land'},galpao:{n:'Galpão',tile:'Galpão',ic:'galpao'},comercial:{n:'Ponto comercial',tile:'Ponto comercial',ic:'store'}};
const UFS=['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
const MENU=[{g:'Comprar',items:[['usados','Usados',{fin:'venda',cond:'usado'},'home'],['novos','Novos',{fin:'venda',cond:'novo'},'spark'],['lotes','Lotes',{fin:'venda',tipo:'lote'},'land']]},{g:'Alugar',items:[['acasa','Casas',{fin:'aluguel',tipo:'casa'},'home'],['aapto','Apartamentos',{fin:'aluguel',tipo:'apto'},'building'],['akit','Kitnets',{fin:'aluguel',tipo:'kitnet'},'kit'],['agalp','Galpões',{fin:'aluguel',tipo:'galpao'},'galpao']]}];
const MOB={sim:'Mobiliado',semi:'Semimobiliado (com armários)',nao:'Sem mobília'};
const EXTRAS=['Aceita financiamento','Condomínio fechado','Piscina','Quintal','Área gourmet','Portaria 24h','Energia solar','Ar-condicionado','Aceita permuta'];
const DOCS=['Escritura','Contrato de compra e venda','Em regularização'];
/* ---------- conversa com o servidor Django ---------- */
const csrf=()=>(document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)||[])[1]||'';
async function api(method,path,body){
 const o={method,credentials:'same-origin',headers:{'X-CSRFToken':csrf(),'Accept':'application/json'}};
 if(body instanceof FormData)o.body=body;else if(body!==undefined){o.body=JSON.stringify(body);o.headers['Content-Type']='application/json'}
 const r=await fetch('/api/'+path,o);let data={};try{data=await r.json()}catch(e){}
 return {ok:r.ok,status:r.status,data,erro:r.ok?null:(data.erro||'erro'),msg:data.msg||''};
}
const toBlob=async u=>(await fetch(u)).blob();
let fotoIds={},fotosBak=[];
let CORR=[],IM=[],me=null,user=null,loaded=false,lastLoad=0,authMode='entrar',af={},docData=null,fotosBusy='',fotosBad=0;
const COLORS=['#e04a22','#0a6870','#8a5a1f','#2b5fb3','#2f7d4f','#9b3f6b'];
const colorOf=id=>{let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;return COLORS[h%COLORS.length]};
const MAXF=8;
const rowIm=r=>({id:r.id,c:r.corretor_id,tipo:r.tipo,bairro:r.bairro,preco:+r.preco,quartos:r.quartos||0,suites:r.suites||0,banheiros:r.banheiros||0,vagas:r.vagas||0,area:+r.area||0,at:r.area_terreno!=null?+r.area_terreno:null,fids:r.foto_ids||[],frente:r.frente!=null?+r.frente:null,fundo:r.fundo!=null?+r.fundo:null,esquina:!!r.esquina,doc:r.doc||'',mob:r.mob||'',extras:r.extras||[],titulo:r.titulo,desc:r.descricao||'',fotos:r.fotos||[],vsrc:r.video||null,fin:r.finalidade||'venda',cond:r.condicao||'',den:r.denuncias||0,exp:!!r.expirado,vence:r.vence_em?new Date(r.vence_em):null});
async function loadAll(tries=3){try{const [a,b]=await Promise.all([api('GET','imoveis/'),api('GET','corretores/')]);if(!a.ok||!b.ok)throw new Error(a.erro||b.erro);IM=a.data.imoveis.map(rowIm);CORR=b.data.corretores.map(c=>({...c,cor:colorOf(c.id)}));if(me)me=CORR.find(c=>c.id===me.id)||me;lastLoad=Date.now()}catch(e){console.error(e);if(tries>1){await new Promise(r=>setTimeout(r,1500));return loadAll(tries-1)}}loaded=true}
const fav=new Set(store.get('fav',[]));
const F={q:'',tipo:'',fin:'',cond:'',menu:'',max:0,quartos:0,banheiros:0,vagas:0,mob:'',extras:[],salvos:false,ord:'rel'};
let cq='',navs=0,fotosMem=[];
const loadDraft=()=>{const dr=store.get('draft',null);return dr&&dr.d?{i:dr.i||0,d:dr.d}:{i:0,d:{}}};
let wz=loadDraft();
const TERRENO=['casa','galpao','comercial'];
const inWz=()=>location.hash==='#anunciar'||/^#editar-\d+$/.test(location.hash);

/* ---------- fotos ilustrativas ---------- */
const PAL=[{s1:'#9fd3ec',s2:'#fbe8d3',g:'#8fbf6a',w:'#f4e4cf',r:'#c4502a',d:'#6b3d22',t:'#4f8f4a',iw:'#efe3d3',f:'#c79a6b',b:'#e04a22'},{s1:'#b7def0',s2:'#fff1df',g:'#9cc77a',w:'#ffffff',r:'#5a6670',d:'#2f3b45',t:'#5a9b52',iw:'#e8eef0',f:'#b98d63',b:'#0a6870'},{s1:'#f6c79c',s2:'#fde7cf',g:'#a7c46e',w:'#e9d2b4',r:'#8b3b22',d:'#5b2e1a',t:'#6a9a3e',iw:'#f3e1c8',f:'#a87547',b:'#c2410c'},{s1:'#8cc8e6',s2:'#e8f4fa',g:'#7fb862',w:'#f7f2ea',r:'#3d4a52',d:'#7a4a2a',t:'#3f8a48',iw:'#f1ece4',f:'#d2b48c',b:'#2b5fb3'},{s1:'#a9d8ea',s2:'#fff4e2',g:'#93c06c',w:'#f5d99c',r:'#b8442a',d:'#4a5f2a',t:'#4f8f4a',iw:'#fbefd9',f:'#bb8a58',b:'#e09f22'},{s1:'#c9e3ee',s2:'#fdf0e6',g:'#8cba6c',w:'#d9e4e8',r:'#9b3f2c',d:'#3b4b57',t:'#4b8c55',iw:'#e6ecee',f:'#9c7454',b:'#b93a17'}];
let uid=0;
const kinds=im=>({casa:['casa','sala','quarto'],apto:['apto','sala','quarto'],lote:['lote'],comercial:['comercial','sala']})[im.tipo]||['casa'];
function photo(im,kind){
 const p=PAL[(im.pal||0)%PAL.length],u='g'+(++uid);
 const defs=`<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.s1}"/><stop offset="1" stop-color="${p.s2}"/></linearGradient></defs>`;
 const sky=`<rect width="400" height="260" fill="url(#${u})"/>`;
 const win=(x,y,w=48,h=34)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#cfe7f2" stroke="#fff" stroke-width="4"/><path d="M${x+w/2} ${y}v${h}" stroke="#fff" stroke-width="3"/><path d="M${x+5} ${y+h-6}l${w*.35} -${h*.5}" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`;
 const tree=(x,s=1)=>`<rect x="${x-4}" y="${204-46*s}" width="8" height="${46*s}" fill="#6b4a2e"/><circle cx="${x}" cy="${204-58*s}" r="${26*s}" fill="${p.t}"/><circle cx="${x-14*s}" cy="${204-44*s}" r="${17*s}" fill="${p.t}"/><circle cx="${x+7*s}" cy="${204-68*s}" r="${11*s}" fill="#fff" opacity=".14"/>`;
 let b='';
 if(kind==='casa')b=`${sky}<circle cx="330" cy="56" r="24" fill="#ffe2a0"/><rect y="200" width="400" height="60" fill="${p.g}"/><ellipse cx="190" cy="205" rx="150" ry="9" fill="#000" opacity=".13"/><rect x="70" y="120" width="240" height="84" fill="${p.w}"/><rect x="70" y="120" width="240" height="12" fill="#000" opacity=".07"/><polygon points="50,124 190,62 330,124" fill="${p.r}"/><polygon points="190,62 330,124 306,124 190,76" fill="#000" opacity=".14"/>${win(92,142)}${win(240,142)}<rect x="168" y="146" width="44" height="58" rx="3" fill="${p.d}"/><circle cx="204" cy="176" r="2.5" fill="#f3c969"/><polygon points="176,204 204,204 236,260 140,260" fill="#eadcc8"/>${tree(358)}`;
 else if(kind==='apto'){let w='';for(let r=0;r<7;r++)for(let c=0;c<4;c++)w+=`<rect x="${136+c*36}" y="${46+r*22}" width="22" height="13" rx="2" fill="${(r*4+c)%5?'#cfe7f2':'#ffe2a0'}"/>`;b=`${sky}<rect x="36" y="96" width="84" height="114" fill="#000" opacity=".07"/><rect x="290" y="72" width="74" height="138" fill="#000" opacity=".06"/><rect x="120" y="30" width="160" height="180" fill="${p.w}"/><rect x="262" y="30" width="18" height="180" fill="#000" opacity=".08"/>${w}<rect x="116" y="24" width="168" height="9" fill="${p.r}"/><rect x="182" y="190" width="36" height="20" fill="${p.d}"/><rect y="206" width="400" height="54" fill="${p.g}"/>${tree(70,.8)}${tree(334,.9)}`}
 else if(kind==='lote'){let f='';for(let x=8;x<400;x+=26)f+=`<rect x="${x}" y="148" width="5" height="34" fill="#8a6a48"/>`;b=`${sky}<rect x="0" y="118" width="70" height="32" fill="#000" opacity=".07"/><rect x="300" y="108" width="100" height="42" fill="#000" opacity=".07"/><path d="M0 154h400M0 168h400" stroke="#8a6a48" stroke-width="3"/>${f}<polygon points="0,178 400,168 400,260 0,260" fill="${p.g}"/><polygon points="0,178 400,168 400,182 0,196" fill="#000" opacity=".06"/><rect x="232" y="150" width="8" height="80" fill="#6b4a2e"/><rect x="176" y="110" width="120" height="52" rx="5" fill="#e04a22"/><rect x="176" y="154" width="120" height="8" fill="#000" opacity=".15"/><text x="236" y="144" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="22" fill="#fff">VENDE-SE</text><circle cx="80" cy="216" r="11" fill="${p.t}"/><circle cx="330" cy="224" r="15" fill="${p.t}"/>`}
 else if(kind==='comercial'){let a='';for(let i=0;i<8;i++)a+=`<rect x="${60+i*35}" y="104" width="35" height="22" fill="${i%2?'#fff':p.b}"/>`;b=`${sky}<rect x="60" y="40" width="280" height="166" fill="${p.w}"/><rect x="100" y="54" width="200" height="34" rx="4" fill="${p.d}"/><text x="200" y="78" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="18" fill="#fff">LOJA</text>${a}<rect x="76" y="132" width="150" height="74" fill="#cfe7f2" stroke="#fff" stroke-width="4"/><rect x="244" y="132" width="76" height="74" fill="${p.d}"/><rect y="206" width="400" height="54" fill="#cfc6bb"/><path d="M0 232h400" stroke="#fff" stroke-dasharray="20 14" stroke-width="3"/>`}
 else if(kind==='sala')b=`<rect width="400" height="260" fill="${p.iw}"/><rect y="196" width="400" height="64" fill="${p.f}"/><rect y="192" width="400" height="6" fill="#000" opacity=".08"/><rect x="236" y="38" width="120" height="96" rx="4" fill="url(#${u})" stroke="#fff" stroke-width="6"/><path d="M296 38v96" stroke="#fff" stroke-width="4"/><ellipse cx="170" cy="228" rx="120" ry="16" fill="#fff" opacity=".35"/><rect x="60" y="128" width="200" height="42" rx="12" fill="${p.b}"/><rect x="48" y="150" width="224" height="40" rx="10" fill="${p.b}"/><rect x="48" y="150" width="224" height="40" rx="10" fill="#000" opacity=".12"/><rect x="72" y="138" width="80" height="26" rx="8" fill="#fff" opacity=".25"/><rect x="58" y="190" width="8" height="12" fill="#3b2a1e"/><rect x="254" y="190" width="8" height="12" fill="#3b2a1e"/><rect x="330" y="166" width="26" height="30" rx="3" fill="#a5643a"/><circle cx="343" cy="150" r="20" fill="${p.t}"/><circle cx="330" cy="138" r="12" fill="${p.t}"/><path d="M110 40v50" stroke="#555" stroke-width="2"/><path d="M92 90h36l-6 14h-24z" fill="#ffe2a0"/>`;
 else b=`<rect width="400" height="260" fill="${p.iw}"/><rect y="200" width="400" height="60" fill="${p.f}"/><rect x="150" y="50" width="100" height="66" rx="3" fill="#fff" opacity=".75"/><rect x="158" y="58" width="84" height="50" fill="url(#${u})"/><rect x="96" y="112" width="208" height="62" rx="8" fill="${p.d}"/><rect x="82" y="160" width="236" height="44" rx="8" fill="#fff"/><rect x="82" y="176" width="236" height="34" rx="6" fill="${p.b}"/><rect x="82" y="176" width="236" height="8" fill="#000" opacity=".1"/><rect x="104" y="146" width="80" height="26" rx="10" fill="#f7f3ee"/><rect x="216" y="146" width="80" height="26" rx="10" fill="#f7f3ee"/><rect x="330" y="160" width="46" height="44" rx="4" fill="#a5643a"/><rect x="342" y="132" width="20" height="28" rx="4" fill="#ffe2a0"/><rect x="24" y="160" width="46" height="44" rx="4" fill="#a5643a"/>`;
 return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Foto ilustrativa do imóvel">${defs}${b}</svg>`;
}
const cover=im=>im.fotos&&im.fotos.length?`<img src="${esc(im.fotos[0])}" alt="Foto do imóvel">`:photo(im,kinds(im)[0]);

/* ---------- textos ---------- */
function genDesc(d){
 const ex=d.extras||[],esq=d.esquina===true||d.esquina==='sim';let s=d.fin==='aluguel'?'Disponível para aluguel. ':d.cond==='novo'?'Imóvel novo, nunca habitado. ':'';
 if(d.tipo==='lote')s+=`Lote de ${fmtn(d.frente)} x ${fmtn(d.fundo)} metros (${fmtn(d.frente*d.fundo)} m²) no bairro ${d.bairro}, em Castanhal.${esq?' Terreno de esquina, com ótima visibilidade.':''} Documentação: ${(d.doc||'a confirmar').toLowerCase()}.`;
 else{const pl=(n,a,b)=>`${n} ${n>1?b:a}`;s+=`${TIPOS[d.tipo]?.n||'Imóvel'} com ${fmtn(d.area)} m²${d.at&&TERRENO.includes(d.tipo)?` de área construída, em terreno de ${fmtn(d.at)} m²`:''}${d.quartos?', '+pl(d.quartos,'quarto','quartos'):''}${d.suites?` (${pl(d.suites,'suíte','suítes')})`:''}${d.banheiros?', '+pl(d.banheiros,'banheiro','banheiros'):''}${d.vagas?' e '+pl(d.vagas,'vaga','vagas')+' de garagem':''}, no bairro ${d.bairro}, em Castanhal. ${d.mob==='sim'?'Vem mobiliado, pronto para morar.':d.mob==='semi'?'Já vem com armários planejados.':''}`}
 const it=ex.filter(e=>!e.startsWith('Aceita')).map(e=>e==='Portaria 24h'?e:e.toLowerCase());
 if(it.length)s+=` Conta com ${lst(it)}.`;
 if(ex.includes('Aceita financiamento'))s+=' Aceita financiamento bancário.';
 if(ex.includes('Aceita permuta'))s+=' Estuda permuta.';
 return (s+' Fale com seu corretor para agendar uma visita.').replace(/\s+/g,' ').trim();
}
function genTitle(d){const t=TIPOS[d.tipo].n,al=d.fin==='aluguel'?' para alugar':'';if(d.tipo==='lote')return `Lote de ${fmtn(d.area)} m²${al} em ${d.bairro}`;return d.quartos?`${t} com ${d.quartos} ${d.quartos>1?'quartos':'quarto'}${al} em ${d.bairro}`:`${t} de ${fmtn(d.area)} m²${al} em ${d.bairro}`}
const brlP=im=>brl(im.preco)+(im.fin==='aluguel'?'/mês':'');
const finTxt=im=>`${TIPOS[im.tipo].n} ${im.fin==='aluguel'?'para alugar':'à venda'}${im.cond==='novo'?' · Novo':im.cond==='usado'?' · Usado':''}`;
const creciTxt=c=>/^\d/.test(c.creci||'')?`CRECI-${c.creci_uf||''} ${c.creci}`:(c.creci||'CRECI');
const NUMW={zero:'0',um:'1',uma:'1',dois:'2',duas:'2',tres:'3',quatro:'4',cinco:'5',seis:'6',meia:'6',sete:'7',oito:'8',nove:'9'};
function normNum(t){let x=String(t||'').normalize('NFKC').replace(/[\ufe0f\u20e3]/g,'').replace(/\p{Nd}/gu,c=>/[0-9]/.test(c)?c:'0');x=x.normalize('NFKD').replace(/[\u0300-\u036f]/g,'');return x.split(/(\s+)/).map(w=>{const k=w.toLowerCase().replace(/[^a-z]/g,'');if(NUMW[k]&&!/\d/.test(w))return NUMW[k];const d=(w.match(/\d/g)||[]).length;return d&&d*2>=w.length?w.replace(/[oO]/g,'0').replace(/[Il|!]/g,'1'):w}).join('')}
function hasPhone(t){const x=normNum(t);return (x.match(/[\d(+][\d\s().\-_*•·+]{6,}\d/g)||[]).some(r=>{const n=r.replace(/\D/g,'').length;return n>=8&&n<=13})}
function specs(im){const a=[];if(im.tipo!=='lote'){if(im.quartos)a.push(['bed',im.quartos,im.quartos>1?'quartos':'quarto']);if(im.banheiros)a.push(['bath',im.banheiros,im.banheiros>1?'banheiros':'banheiro']);if(im.vagas)a.push(['car',im.vagas,im.vagas>1?'vagas':'vaga'])}a.push(['area',fmtn(im.area),'m²']);if(im.at&&TERRENO.includes(im.tipo))a.push(['land',fmtn(im.at),'m² de terreno']);return a}
function feats(im){const a=[];if(im.tipo==='lote'){a.push(`Frente ${fmtn(im.frente)} m × fundo ${fmtn(im.fundo)} m`);if(im.esquina)a.push('Terreno de esquina');if(im.doc)a.push('Documentação: '+im.doc)}else if(im.mob)a.push(MOB[im.mob].replace(' (com armários)',''));if(im.suites)a.push(`${im.suites} ${im.suites>1?'suítes':'suíte'}`);return a.concat(im.extras||[])}
const initials=c=>c.nome.split(' ').filter((w,i,a)=>i===0||i===a.length-1).map(w=>w[0]).join('');
const first=c=>c.nome.split(' ')[0];
const av=(c,s)=>`<span class="av" style="background:${c.cor};width:${s}px;height:${s}px;font-size:${Math.round(s*.36)}px">${esc(initials(c))}</span>`;
const corr=id=>CORR.find(x=>x.id===id);
const ver=c=>c.verificado?`<span class="ver">${ic('shield',18)}${esc(creciTxt(c))} conferido</span>`:`<span class="ver no">CRECI não conferido</span>`;
const PUB=()=>IM.filter(i=>!i.exp);
const corBairros=c=>[...new Set(PUB().filter(i=>i.c===c.id).map(i=>i.bairro))];
const pageUrl=()=>location.origin+location.pathname;
async function share(title,text,url){if(navigator.share){try{await navigator.share({title,text,url});return}catch(e){if(e&&e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);toast('Link copiado! Agora é só colar na conversa.')}catch(e){openSheet('Link para compartilhar',`<p>Copie o link abaixo e mande na conversa:</p><label class="field"><input id="lnk" readonly value="${esc(url)}" aria-label="Link"></label>`,`<button class="btn pri grow" data-act="close">Pronto</button>`);const i=$('#lnk');if(i){i.focus();i.select()}}}
const shareBtn=(kind,id,label,cls)=>`<button class="${cls}" data-act="share" data-kind="${kind}" data-id="${id}">${ic('share')} ${label}</button>`;
const favBtn=(id,cls)=>`<button class="${cls} ${fav.has(id)?'on':''}" data-fav="${id}" aria-label="Salvar imóvel" aria-pressed="${fav.has(id)}">${ic('heart',22)}</button>`;
const ext=n=>n>=1e6?`${(n/1e6).toLocaleString('pt-BR',{maximumFractionDigits:2})} ${n>=2e6?'milhões':'milhão'} de reais`:n>=1000?`${Math.round(n/1000)} mil reais`:`${n} reais`;

const dmy=d=>d?d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'';
const diasP=im=>im.vence?Math.ceil((im.vence-Date.now())/864e5):99;
function renBox(im){const d=diasP(im);return im.exp?`<div class="warn">${ic('shield',26)}<div><b>Anúncio desativado.</b> Ele passou de 30 dias sem renovar e ninguém está vendo. Renove para voltar ao ar.</div></div><button class="btn pri full" data-act="renew" data-id="${im.id}">${ic('check')} Renovar e voltar ao ar</button>`:`<p class="mute">No ar até ${dmy(im.vence)}${d<=7?` (faltam ${d} ${d===1?'dia':'dias'})`:''}. Renove a cada 30 dias para continuar aparecendo.</p><button class="btn sec full" data-act="renew" data-id="${im.id}">${ic('check')} Renovar por mais 30 dias</button>`}
function card(im,prev){const c=im._c||corr(im.c)||{nome:'Corretor',creci:'',cor:'#999',fone:''};return `<article class="card"><div class="ph">${cover(im)}${im.exp?'<span class="tag off">Desativado</span>':im.fin==='aluguel'?'<span class="tag">Aluguel</span>':im.cond==='novo'?'<span class="tag">Novo</span>':im.mob==='sim'?'<span class="tag">Mobiliado</span>':im.tipo==='lote'?`<span class="tag">${fmtn(im.area)} m²</span>`:''}${prev?'':favBtn(im.id,'fav')}</div><div class="cb">${prev?`<span class="price">${brlP(im)}</span>`:`<a class="stretch" href="#imovel-${im.id}"><span class="price">${brlP(im)}</span></a>`}<div class="ti">${esc(im.titulo)}</div><div class="loc">${ic('pin',16)} ${esc(im.bairro)}, Castanhal</div><div class="specs">${specs(im).filter(x=>x[0]!=='car'&&x[0]!=='land').map(([i,n,l])=>`<span>${ic(i,18)} ${n} ${l}</span>`).join('')}</div></div></article>`}

/* ---------- início / busca ---------- */
function match(im){
 if(F.salvos&&!fav.has(im.id))return false;if(F.tipo&&im.tipo!==F.tipo)return false;if(F.fin&&im.fin!==F.fin)return false;if(F.cond&&im.cond!==F.cond)return false;
 if(F.q){const q=norm(F.q.trim());if(q&&!norm(im.bairro+' '+im.titulo+' '+TIPOS[im.tipo].n).includes(q))return false}
 if(F.max&&im.preco>F.max)return false;if(F.quartos&&(im.quartos||0)<F.quartos)return false;if(F.banheiros&&(im.banheiros||0)<F.banheiros)return false;if(F.vagas&&(im.vagas||0)<F.vagas)return false;if(F.mob&&im.mob!==F.mob)return false;
 return F.extras.every(e=>(im.extras||[]).includes(e));
}
const fcount=()=>[F.fin,F.tipo,F.cond,F.max,F.quartos,F.banheiros,F.vagas,F.mob].filter(Boolean).length+F.extras.length;
function viewHome(){
 app.innerHTML=`<section class="hero"><div class="in"><h1>Encontre seu imóvel em Castanhal</h1><p>Casas, apartamentos, lotes e aluguéis anunciados só por corretores com CRECI conferido.</p><div class="sbar"><label class="field grow">${ic('search')}<input id="q" type="search" placeholder="Bairro ou tipo de imóvel" value="${esc(F.q)}" autocomplete="off" aria-label="Buscar imóvel"></label><button class="btn sec fbtn" data-act="filters" aria-label="Abrir filtros">${ic('sliders')}<span class="hide-s">Filtros</span><span id="fcount"></span></button></div></div></section>
 <div class="wrap"><div class="menu" id="menu"></div><div class="chips" id="tchips"></div><div class="rhead"><b id="rcount"></b><label class="sort">Ordenar<select id="ord"><option value="rel">Recentes</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option></select></label></div><div class="grid" id="res"></div>
 <div class="shortcuts"><a class="sc" href="#anunciar"><span class="oi">${ic('plus',28)}</span><span><b>Sou corretor</b><small>Anuncie um imóvel em poucos minutos</small></span>${ic('next')}</a></div></div>`;
 $('#ord').value=F.ord;renderResults();
}
function renderResults(){
 if(!$('#res'))return;
 $('#tchips').hidden=$('.rhead').hidden=!loaded||!PUB().length;
 $('#menu').innerHTML=MENU.map(g=>`<div class="mg"><h3>${g.g}</h3><div class="mrow">${g.items.map(([k,l,,i])=>`<button class="tile ${F.menu===k?'on':''}" data-menu="${k}" aria-pressed="${F.menu===k}">${ic(i,26)}<span>${l}</span></button>`).join('')}</div></div>`).join('');
 $('#tchips').innerHTML=`<button class="chip ${!F.salvos&&!fcount()?'on':''}" data-tipo="">Ver todos</button><button class="chip ${F.salvos?'on':''}" data-tipo="salvos">${ic('heart',18)} Salvos (${fav.size})</button>`;
 let r=PUB().filter(match);if(F.ord==='asc')r=[...r].sort((a,b)=>a.preco-b.preco);else if(F.ord==='desc')r=[...r].sort((a,b)=>b.preco-a.preco);
 $('#rcount').textContent=r.length+(r.length===1?' imóvel encontrado':' imóveis encontrados');
 const n=fcount();$('#fcount').innerHTML=n?`<span class="badge">${n}</span>`:'';
 $('#res').innerHTML=!loaded?`<div class="empty">${ic('home',44)}<h3>Carregando anúncios...</h3></div>`:!PUB().length?`<div class="empty">${ic('home',44)}<h3>Ainda não tem imóveis anunciados</h3><p>Os anúncios dos corretores vão aparecer aqui.</p><a class="btn pri" href="#anunciar">${ic('plus')} Sou corretor, quero anunciar</a></div>`:r.length?r.map(im=>card(im)).join(''):`<div class="empty">${ic(F.salvos?'heart':'search',44)}<h3>${F.salvos?'Você ainda não salvou nenhum imóvel':'Nenhum imóvel com esses filtros'}</h3><p>${F.salvos?'Toque no coração de um anúncio para guardar aqui.':'Tente tirar algum filtro ou buscar outro bairro.'}</p>${F.salvos?'':'<button class="btn sec" data-act="clear">Limpar filtros</button>'}</div>`;
}
function toggleFav(id){fav.has(id)?fav.delete(id):fav.add(id);store.set('fav',[...fav]);document.querySelectorAll(`[data-fav="${id}"]`).forEach(b=>{b.classList.toggle('on',fav.has(id));b.setAttribute('aria-pressed',fav.has(id))});renderResults();toast(fav.has(id)?'Imóvel salvo nos seus favoritos':'Removido dos favoritos')}

/* ---------- folha de filtros ---------- */
function openSheet(title,body,foot){closeSheet();const el=document.createElement('div');el.className='sheet';el.id='sheet';el.innerHTML=`<div class="panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="phd"><h3>${esc(title)}</h3><button class="xb" data-act="close" aria-label="Fechar">${ic('close')}</button></div><div class="pb" id="sb">${body}</div><div class="pf" id="sf">${foot}</div></div>`;el.addEventListener('click',e=>{if(e.target===el){closeSheet();renderResults()}});document.body.appendChild(el);document.body.style.overflow='hidden';el.querySelector('.xb').focus()}
function closeSheet(){const s=$('#sheet');if(s)s.remove();document.body.style.overflow=''}
const grp=(t,x)=>`<div class="fg"><h4>${t}</h4>${x}</div>`;
const chipsF=(k,o)=>`<div class="chips wrapc">${o.map(([v,l])=>`<button class="chip ${F[k]===v?'on':''}" data-f="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const segF=k=>`<div class="seg">${[[0,'Todos'],[1,'1+'],[2,'2+'],[3,'3+'],[4,'4+']].map(([v,l])=>`<button class="${F[k]===v?'on':''}" data-f="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
function fBody(){return grp('Comprar ou alugar',chipsF('fin',[['','Tanto faz'],['venda','Comprar'],['aluguel','Alugar']]))+grp('Tipo de imóvel',chipsF('tipo',[['','Todos'],...Object.entries(TIPOS).map(([k,t])=>[k,t.tile])]))+(F.fin==='aluguel'?'':grp('Novo ou usado',chipsF('cond',[['','Tanto faz'],['novo','Novo'],['usado','Usado']])))+grp(F.fin==='aluguel'?'Aluguel até':'Valor máximo',chipsF('max',F.fin==='aluguel'?[[0,'Qualquer valor'],[800,'Até R$ 800'],[1500,'Até R$ 1.500'],[3000,'Até R$ 3.000'],[5000,'Até R$ 5.000']]:[[0,'Qualquer valor'],[150000,'Até R$ 150 mil'],[250000,'Até R$ 250 mil'],[400000,'Até R$ 400 mil'],[700000,'Até R$ 700 mil']]))+grp('Quartos',segF('quartos'))+grp('Banheiros',segF('banheiros'))+grp('Vagas de garagem',segF('vagas'))+grp('Mobília',chipsF('mob',[['','Tanto faz'],['sim','Mobiliado'],['semi','Semimobiliado'],['nao','Sem mobília']]))+grp('Precisa ter',`<div class="chips wrapc">${['Aceita financiamento','Condomínio fechado','Piscina','Quintal','Área gourmet','Portaria 24h'].map(x=>`<button class="chip ${F.extras.includes(x)?'on':''}" data-x="${x}">${F.extras.includes(x)?ic('check',18):''}${x}</button>`).join('')}</div>`)}
function fFoot(){const n=PUB().filter(match).length;return `<button class="btn sec" data-act="clear">Limpar</button><button class="btn pri grow" data-act="close">Ver ${n} ${n===1?'imóvel':'imóveis'}</button>`}
function openFilters(){openSheet('Filtros',fBody(),fFoot())}
function renderSheetF(){const sb=$('#sb');if(!sb)return;const y=sb.scrollTop;sb.innerHTML=fBody();sb.scrollTop=y;$('#sf').innerHTML=fFoot()}
function clearF(){Object.assign(F,{fin:'',cond:'',menu:'',max:0,quartos:0,banheiros:0,vagas:0,mob:'',extras:[],q:'',tipo:'',salvos:false});const q=$('#q');if(q)q.value=''}

/* ---------- anúncio ---------- */
function viewImovel(id){
 const im=IM.find(x=>x.id===id);if(!im){if(!loaded){app.innerHTML=`<div class="empty"><h3>Carregando...</h3></div>`;return}location.hash='imoveis';toast('Esse anúncio não está mais disponível');return}
 document.body.classList.add('focus');const c=corr(im.c)||{id:-1,nome:'Corretor',creci:'',cor:'#999',fone:''},fin=(im.extras||[]).includes('Aceita financiamento');
 const sl=im.fotos&&im.fotos.length?im.fotos.map(f=>`<div><img src="${esc(f)}" alt="Foto do imóvel"></div>`):kinds(im).map(k=>`<div>${photo(im,k)}</div>`);
 app.innerHTML=`<div class="det"><div class="dmain"><div class="galw"><div class="gal" id="gal" tabindex="0" aria-label="Fotos do imóvel">${sl.join('')}</div><button class="cbtn backb" data-act="back" aria-label="Voltar">${ic('back')}</button>${favBtn(im.id,'cbtn favb fav')}${sl.length>1?`<span class="count" id="gc">1 / ${sl.length}</span><button class="cbtn gp" data-g="-1" aria-label="Foto anterior">${ic('back')}</button><button class="cbtn gn" data-g="1" aria-label="Próxima foto">${ic('next')}</button>`:''}</div>
 <div class="dinfo"><p class="kick">${finTxt(im)} · ${esc(im.bairro)}, Castanhal</p><h1>${esc(im.titulo)}</h1><div class="bigprice">${brlP(im)}</div>${fin?`<div class="fin">${ic('check',18)} Aceita financiamento</div>`:''}
 <div class="sgrid">${specs(im).map(([i,n,l])=>`<div class="st">${ic(i,26)}<span><b>${n}</b> ${l}</span></div>`).join('')}</div>
 <h2>Sobre o imóvel</h2><p>${esc(im.desc)}</p><h2>Características</h2><ul class="feat">${feats(im).map(f=>`<li>${ic('check',20)}${esc(f)}</li>`).join('')}</ul></div></div>
 <aside class="dside"><div class="side-card"><div class="sp">${brlP(im)}</div><div class="crow">${av(c,56)}<div><b>${esc(c.nome)}</b><div>${ver(c)}</div></div></div><a class="btn sec full" href="#corretor-${c.id}">Ver imóveis deste corretor</a><div class="dact">${shareBtn('im',im.id,'Compartilhar este imóvel','btn pri full')}</div></div>${me&&im.c===me.id?`<a class="btn pri full" href="#editar-${im.id}">${ic('edit')} Editar este anúncio</a>${renBox(im)}<button class="btn sec full delb" data-act="del" data-id="${im.id}">${ic('close')} Excluir este anúncio</button>${im.den?`<p class="err">Este anúncio tem ${im.den} ${im.den>1?'denúncias':'denúncia'}. Com 3 ele sai do ar.</p>`:''}`:me&&me.verificado?`<button class="lnk rep" data-act="rep" data-id="${im.id}">${ic('flag',18)} Denunciar este anúncio</button>`:''}</aside></div>
 <div class="abar" style="grid-template-columns:1fr">${shareBtn('im',im.id,'Compartilhar este imóvel','btn pri')}</div>`;
 const g=$('#gal'),gc=$('#gc');if(gc)g.addEventListener('scroll',()=>{gc.textContent=`${Math.round(g.scrollLeft/g.clientWidth)+1} / ${g.children.length}`},{passive:true});
}

/* ---------- corretores ---------- */
function viewCorretores(){app.innerHTML=`<section class="hero"><div class="in"><h1>Corretores de confiança</h1><p>Todos com CRECI conferido pela carteirinha. Toque no corretor para ver os imóveis dele.</p><label class="field">${ic('search')}<input id="cq" type="search" placeholder="Nome ou bairro" value="${esc(cq)}" aria-label="Buscar corretor"></label></div></section><div class="wrap"><div class="clist" id="cres"></div></div>`;renderC()}
function ccard(c){const n=PUB().filter(i=>i.c===c.id).length,bz=corBairros(c);return `<article class="ccard"><a class="stretch" href="#corretor-${c.id}" aria-label="Ver perfil de ${esc(c.nome)}"></a>${av(c,60)}<div class="cbody"><div class="cn">${esc(c.nome)}</div>${ver(c)}${bz.length?`<div class="bz">${bz.map(b=>`<span>${esc(b)}</span>`).join('')}</div>`:''}</div><div class="cnum"><b>${n}</b><span>${n===1?'imóvel':'imóveis'}</span></div></article>`}
function renderC(){const q=norm(cq.trim()),r=CORR.filter(c=>c.verificado).filter(c=>!q||norm(c.nome+' '+corBairros(c).join(' ')).includes(q)).sort((a,b)=>PUB().filter(i=>i.c===b.id).length-PUB().filter(i=>i.c===a.id).length);$('#cres').innerHTML=r.length?r.map(ccard).join(''):CORR.length?`<div class="empty">${ic('users',44)}<h3>Nenhum corretor encontrado</h3><p>Tente outro nome ou bairro.</p></div>`:`<div class="empty">${ic('users',44)}<h3>Ainda não tem corretores cadastrados</h3><p>Quando um corretor publicar o primeiro anúncio, ele aparece aqui.</p><a class="btn pri" href="#anunciar">${ic('plus')} Sou corretor, quero anunciar</a></div>`}
function viewCorretor(id){
 const c=corr(id);if(!c){if(!loaded){app.innerHTML=`<div class="empty"><h3>Carregando...</h3></div>`;return}location.hash='corretores';return}const mine=IM.filter(i=>i.c===c.id),bz=corBairros(c);
 app.innerHTML=`<div class="wrap prof"><button class="lnk" data-act="back">${ic('back')} Voltar</button><div class="phead">${av(c,84)}<div><h1>${esc(c.nome)}</h1>${ver(c)}</div></div>
 ${bz.length?`<h3>Bairros onde tem imóveis</h3><div class="bz">${bz.map(b=>`<span>${esc(b)}</span>`).join('')}</div>`:''}
 <div class="dact" style="display:grid;max-width:440px;margin-top:16px">${shareBtn('cor',c.id,'Compartilhar imóveis de '+esc(first(c)),'btn pri full')}</div>${me&&me.id===c.id?`<p><button class="lnk" data-act="logout">Sair da minha conta</button></p>`:''}
 ${me&&me.id===c.id&&mine.some(i=>i.exp||diasP(i)<=7)?`<div class="warn" style="margin-top:16px">${ic('shield',26)}<div><b>${mine.filter(i=>i.exp).length?`${mine.filter(i=>i.exp).length} ${mine.filter(i=>i.exp).length>1?'anúncios desativados':'anúncio desativado'}`:'Anúncios vencendo'}.</b> Os anúncios saem do ar 30 dias depois da última renovação.</div></div><button class="btn pri full" style="max-width:440px" data-act="renewall">${ic('check')} Renovar todos os meus anúncios</button>`:''}
 <h2>Imóveis de ${esc(first(c))} (${mine.length})</h2><div class="grid">${mine.length?mine.map(im=>card(im)).join(''):'<p class="mute">Nenhum imóvel anunciado no momento.</p>'}</div></div>`;
}

/* ---------- cadastro passo a passo ---------- */
const STEPS=[
 {k:'fin',l:'Finalidade',q:'É pra vender ou pra alugar?',t:'fin'},
 {k:'tipo',l:'Tipo',q:'O que você vai anunciar?',t:'tipo'},
 {k:'cond',l:'Novo ou usado',q:'O imóvel é novo ou usado?',h:'Novo é o que nunca foi morado.',t:'cond',fin:'venda',not:['lote']},
 {k:'bairro',l:'Bairro',q:'Onde fica o imóvel?',h:'Toque no bairro ou escreva, se não estiver na lista.',t:'bairro',ok:d=>(d.bairro||'').trim().length>1},
 {k:'quartos',l:'Quartos',q:'Quantos quartos?',t:'num',o:[1,2,3,4,5],not:['lote','comercial','galpao','kitnet']},
 {k:'suites',l:'Suítes',q:'Quantos são suítes?',h:'Suíte é o quarto com banheiro dentro.',t:'num',o:[0,1,2,3,4],not:['lote','comercial','galpao','kitnet']},
 {k:'banheiros',l:'Banheiros',q:'Quantos banheiros?',t:'num',o:[1,2,3,4,5],not:['lote']},
 {k:'vagas',l:'Vagas',q:'Quantas vagas de garagem?',t:'num',o:[0,1,2,3,4],not:['lote']},
 {k:'mob',l:'Mobília',q:'Está mobiliado?',t:'mob',not:['lote','galpao']},
 {k:'terreno',l:'Terreno',q:'Medidas do terreno',h:'Se não souber o exato, coloque o aproximado.',t:'terreno',only:['lote'],ok:d=>d.frente>0&&d.fundo>0},
 {k:'area',l:'Tamanho',q:'Qual o tamanho do imóvel?',h:'Área construída, em metros quadrados.',t:'area',not:['lote'],ok:d=>d.area>0},
 {k:'at',l:'Terreno',q:'Qual o tamanho do terreno?',h:'Em metros quadrados. Se não souber o exato, coloque o aproximado. Se não tiver, é só pular.',t:'at',only:TERRENO},
 {k:'extras',l:'Itens',q:'O imóvel tem algum destes?',h:'Toque em todos que tiver. Se não tiver nenhum, é só pular.',t:'extras'},
 {k:'preco',l:'Valor',q:d=>d.fin==='aluguel'?'Qual o valor do aluguel por mês?':'Qual o valor de venda?',t:'preco',ok:d=>d.preco>0},
 {k:'fotos',l:'Fotos',q:'Fotos do imóvel',h:'Escolha até 8 fotos da galeria do celular. A primeira foto vira a capa.',t:'fotos',ok:()=>!fotosBusy},
 {k:'desc',l:'Descrição',q:'Conte sobre o imóvel',h:'Escreva do seu jeito, ou deixe que a gente escreva pra você. Não coloque telefone.',t:'desc',ok:d=>!hasPhone(d.desc)},
 {k:'rev',l:'',q:()=>wz.edit?'Confira e salve':'Confira e publique',t:'rev',ok:d=>!!d.okr}];
const steps=()=>STEPS.filter(s=>(!s.only||s.only.includes(wz.d.tipo))&&!(s.not||[]).includes(wz.d.tipo)&&(!s.fin||s.fin===wz.d.fin));
const valid=s=>s.ok?!!s.ok(wz.d):['fin','tipo','cond','num','mob'].includes(s.t)?wz.d[s.k]!=null:true;
const nextLabel=s=>s.t==='rev'?(wz.edit?'Salvar alterações':'Publicar anúncio'):(s.t==='at'&&!wz.d.at)||(s.t==='extras'&&!(wz.d.extras||[]).length)||(s.t==='fotos'&&!fotosMem.length)||(s.t==='desc'&&!(wz.d.desc||'').trim())?'Pular':'Continuar';
const saveWz=()=>{if(!wz.edit)store.set('draft',{i:wz.i,d:wz.d})};
function buildIm(id){const d=wz.d,im={id,mine:1,fin:d.fin||'venda',cond:d.fin==='aluguel'||d.tipo==='lote'?'':(d.cond||''),tipo:d.tipo,bairro:(d.bairro||'').trim(),preco:d.preco||0,quartos:d.quartos||0,suites:d.suites||0,banheiros:d.banheiros||0,vagas:d.vagas||0,area:d.tipo==='lote'?(d.frente||0)*(d.fundo||0):d.area||0,at:TERRENO.includes(d.tipo)?(d.at||null):null,frente:d.frente,fundo:d.fundo,esquina:d.esquina==='sim',doc:d.doc||'',mob:d.tipo==='lote'?'':(d.mob||'nao'),extras:(d.extras||[]).slice(),c:me?me.id:null,pal:id%PAL.length,video:0,fotos:fotosMem.slice(),vsrc:null};im.desc=(d.desc||'').trim()||genDesc(im);im.titulo=genTitle(im);im._c=me;return im}
function rvVal(s){const d=wz.d;switch(s.k){case'fin':return d.fin==='aluguel'?'Alugar':'Vender';case'cond':return d.cond==='novo'?'Novo':'Usado';case'tipo':return TIPOS[d.tipo]?.tile;case'mob':return MOB[d.mob];case'terreno':return `${fmtn(d.frente)} x ${fmtn(d.fundo)} m${d.esquina==='sim'?', esquina':''}${d.doc?', '+d.doc:''}`;case'area':return fmtn(d.area)+' m²';case'at':return d.at?fmtn(d.at)+' m²':'Não informado';case'extras':return (d.extras||[]).join(', ')||'Nenhum';case'preco':return brl(d.preco)+(d.fin==='aluguel'?' por mês':'');case'fotos':return fotosMem.length?`${fotosMem.length} ${fotosMem.length>1?'fotos':'foto'}`:'Sem fotos ainda';case'desc':{const t=(d.desc||'').trim();return t?(t.length>80?t.slice(0,80)+'…':t):'Vamos escrever automaticamente'}default:return d[s.k]}}
function wBody(s){
 const d=wz.d,v=d[s.k];
 switch(s.t){
 case'fin':return `<div class="opts g2">${[['venda','Vender','key'],['aluguel','Alugar','home']].map(([k,l,i])=>`<button class="opt ${v===k?'on':''}" data-w="pick" data-k="fin" data-v="${k}" data-auto="1"><span class="oi">${ic(i,30)}</span>${l}</button>`).join('')}</div>`;
 case'cond':return `<div class="opts g2">${[['novo','Novo','spark'],['usado','Usado','home']].map(([k,l,i])=>`<button class="opt ${v===k?'on':''}" data-w="pick" data-k="cond" data-v="${k}" data-auto="1"><span class="oi">${ic(i,30)}</span>${l}</button>`).join('')}</div>`;
 case'tipo':return `<div class="opts g2">${Object.entries(TIPOS).map(([k,t])=>`<button class="opt ${v===k?'on':''}" data-w="pick" data-k="tipo" data-v="${k}" data-auto="1"><span class="oi">${ic(t.ic,30)}</span>${t.tile}</button>`).join('')}</div>`;
 case'num':return `<div class="nums">${s.o.map((n,i)=>`<button class="num ${v===n?'on':''}" data-w="pick" data-k="${s.k}" data-v="${n}" data-auto="1" aria-label="${n}${i===s.o.length-1?' ou mais':''}">${n}${i===s.o.length-1?'+':''}</button>`).join('')}</div>`;
 case'mob':return `<div class="opts">${[['sim','Sim, mobiliado','sofa'],['semi','Só com armários','box'],['nao','Não, está vazio','home']].map(([k,l,i])=>`<button class="opt ${v===k?'on':''}" data-w="pick" data-k="mob" data-v="${k}" data-auto="1"><span class="oi">${ic(i,28)}</span>${l}</button>`).join('')}</div>`;
 case'bairro':return `<label class="field">${ic('pin')}<input id="wbairro" data-wk="bairro" value="${esc(d.bairro||'')}" placeholder="Ex.: Centro" autocomplete="off" aria-label="Bairro"></label><p class="sub">Bairros de Castanhal</p><div class="chips wrapc">${BAIRROS.map(b=>`<button class="chip ${d.bairro===b?'on':''}" data-w="pick" data-k="bairro" data-v="${b}" data-auto="1">${b}</button>`).join('')}</div>`;
 case'terreno':return `<div class="two"><div><label class="lb" for="wf">Frente</label><label class="field"><input id="wf" data-wk="frente" inputmode="decimal" value="${d.frente||''}" placeholder="12"><span class="suf">m</span></label></div><div><label class="lb" for="wfu">Fundo</label><label class="field"><input id="wfu" data-wk="fundo" inputmode="decimal" value="${d.fundo||''}" placeholder="30"><span class="suf">m</span></label></div></div><p class="calc" id="calc">${d.frente&&d.fundo?`Área total: <b>${fmtn(d.frente*d.fundo)} m²</b>`:''}</p><label class="lb">É de esquina?</label><div class="seg">${[['sim','Sim'],['nao','Não']].map(([k,l])=>`<button class="${d.esquina===k?'on':''}" data-w="pick" data-k="esquina" data-v="${k}">${l}</button>`).join('')}</div><label class="lb">Documentação</label><div class="chips wrapc">${DOCS.map(x=>`<button class="chip ${d.doc===x?'on':''}" data-w="pick" data-k="doc" data-v="${x}">${x}</button>`).join('')}</div>`;
 case'area':return `<label class="field big"><input id="warea" data-wk="area" inputmode="numeric" value="${d.area||''}" placeholder="120" aria-label="Área em metros quadrados"><span class="suf">m²</span></label><p class="sub">Ou toque no mais próximo</p><div class="chips wrapc">${[50,70,90,120,180,250].map(n=>`<button class="chip ${d.area===n?'on':''}" data-w="pick" data-k="area" data-v="${n}">${n} m²</button>`).join('')}</div>`;
 case'at':return `<label class="field big"><input id="wat" data-wk="at" inputmode="decimal" value="${d.at||''}" placeholder="300" aria-label="Área do terreno em metros quadrados"><span class="suf">m²</span></label><p class="sub">Ou toque no mais próximo</p><div class="chips wrapc">${[150,200,250,300,360,450,600].map(n=>`<button class="chip ${d.at===n?'on':''}" data-w="pick" data-k="at" data-v="${n}">${n} m²</button>`).join('')}</div>`;
 case'extras':return `<div class="opts">${EXTRAS.map(e=>`<button class="opt sm ${(d.extras||[]).includes(e)?'on':''}" data-w="ex" data-v="${e}" aria-pressed="${(d.extras||[]).includes(e)}"><span class="ck">${ic('check',20)}</span>${e}</button>`).join('')}</div>`;
 case'preco':return `<label class="field big"><span class="pre">R$</span><input id="wp" data-wk="preco" inputmode="numeric" value="${d.preco?d.preco.toLocaleString('pt-BR'):''}" placeholder="0" aria-label="Valor de venda"></label><p class="calc" id="pext">${d.preco?ext(d.preco)+(d.fin==='aluguel'?' por mês':''):''}</p>`;
 case'fotos':{const left=MAXF-fotosMem.length;return `<div class="warn">${ic('camera',26)}<div><b>Coloque só as fotos necessárias.</b> Escolha as melhores: fachada, sala, cozinha, quartos e banheiro. Fotos repetidas ou parecidas não ajudam a vender.</div></div><div class="warn">${ic('shield',26)}<div><b>Proibido foto com número de telefone.</b> Nada de placa com telefone, WhatsApp ou marca d'água com contato. O site confere cada foto e recusa as que tiverem número.</div></div>${fotosBad?`<p class="err">${fotosBad} ${fotosBad>1?'fotos recusadas':'foto recusada'}: tem número de telefone.</p>`:''}${fotosBusy?`<div class="scan"><span class="spin"></span><span id="scanmsg">${fotosBusy}</span></div>`:left>0?`<label class="drop">${ic('camera',36)}<span>${fotosMem.length?'Adicionar mais fotos':'Escolher fotos'}</span><small>${fotosMem.length?`Ainda cabem ${left} ${left>1?'fotos':'foto'}`:'Pode escolher até 8 fotos de uma vez'}</small><input type="file" id="wfotos" accept="image/*" multiple></label>`:`<p class="calc"><b>8 fotos escolhidas, que é o máximo.</b> Pra trocar uma, toque no X dela.</p>`}${fotosMem.length?`<div class="thumbs">${fotosMem.map((f,i)=>`<div class="th"><img src="${esc(f)}" alt="Foto ${i+1}">${i===0?'<span class="capa">Capa</span>':''}<button data-w="rm" data-v="${i}" aria-label="Remover foto ${i+1}">${ic('close',18)}</button></div>`).join('')}</div>`:''}`}
 case'desc':return `<button class="btn sec full" data-w="gen">${ic('spark')} Escrever a descrição pra mim</button><textarea id="wd" data-wk="desc" aria-label="Descrição do imóvel" placeholder="Ex.: Casa arejada, rua tranquila, perto de escola e mercado...">${esc(d.desc||'')}</textarea><p class="err" id="derr">${hasPhone(d.desc)?'Tire o número de telefone do texto. Não é permitido.':''}</p>`;
 case'rev':{const S=steps().filter(x=>x.t!=='rev');return `<div class="grid">${card(buildIm(0),1)}</div><div style="margin-top:14px">${S.map((x,i)=>`<div class="rv"><div><span class="mute">${x.l}</span><div class="rvv">${esc(rvVal(x))}</div></div><button class="lnk" data-w="goto" data-v="${i}">Alterar</button></div>`).join('')}</div><button class="okr ${d.okr?'on':''}" data-w="okr" aria-pressed="${!!d.okr}"><span class="ck">${ic('check',20)}</span><span>Confirmo que as fotos e o texto não têm telefone, WhatsApp ou outro contato.</span></button>`}
 }
}
function renderWz(){
 if(wz.done){app.innerHTML=`<div class="done"><div class="bigck">${ic('check',52)}</div><h2>Seu anúncio está no ar!</h2><p class="help">Ele já aparece na busca. Agora é só compartilhar o link com seus clientes.</p>${shareBtn('im',wz.done,'Compartilhar este imóvel','btn pri full')}<a class="btn sec full" href="#imovel-${wz.done}">Ver meu anúncio</a><button class="btn sec full" data-w="new">Anunciar outro imóvel</button><a class="lnk" href="#imoveis" style="justify-content:center">Ir para o início</a></div>`;return}
 if(!user||!me||!me.verificado){renderAuth();return}
 const S=steps();if(wz.i>=S.length)wz.i=S.length-1;const s=S[wz.i],pct=Math.round((wz.i+1)/S.length*100);
 app.innerHTML=`<div class="wz"><div class="wtop"><button class="lnk" data-w="exit">${ic('close')} Sair</button><div class="prog" role="progressbar" aria-label="Progresso" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><span class="mute nowrap">${wz.i+1} de ${S.length}</span></div>${wz.edit?`<p class="who">Editando seu anúncio. Toque em <b>Alterar</b> no que quiser mudar.</p>`:''}${wz.i===0&&!wz.edit?`<p class="who">Anunciando como <b>${esc(me.nome)}</b> · <button class="lnk" data-act="logout" style="min-height:0;padding:0">Sair</button></p>`:''}<h2>${typeof s.q==='function'?s.q(wz.d):s.q}</h2>${s.h?`<p class="help">${s.h}</p>`:''}<div id="wb">${wBody(s)}</div>${wz.i>0&&s.t!=='rev'&&!wz.edit?`<p class="saved">${ic('check',16)} Rascunho salvo sozinho. Pode parar e voltar depois.</p>`:''}</div>
 <div class="wfoot"><div class="in"><button class="btn sec" data-w="back">${ic('back')} Voltar</button><button class="btn pri" data-w="next" id="wn" ${valid(s)?'':'disabled'}>${nextLabel(s)}</button></div></div>`;
}
function updNext(){const s=steps()[wz.i],b=$('#wn');if(b){b.disabled=!valid(s);b.textContent=nextLabel(s)}}
function wNext(){const S=steps(),s=S[wz.i];if(!s||!valid(s))return;
 if(s.t==='rev'){const miss=S.findIndex(x=>!valid(x));if(miss>=0){wz.i=miss;renderWz();toast('Falta preencher esta parte');return}publish();return}
 wz.i=wz.edit?S.length-1:Math.min(wz.i+1,S.length-1);saveWz();renderWz();scrollTo(0,0)}
function wAct(t){
 const w=t.dataset.w,v=t.dataset.v;
 if(w==='pick'){wz.d[t.dataset.k]=v!==''&&!isNaN(+v)?+v:v;saveWz();renderWz();if(t.dataset.auto){const i=wz.i;setTimeout(()=>{if(wz.i===i&&inWz())wNext()},230)}}
 else if(w==='ex'){const a=wz.d.extras||(wz.d.extras=[]),i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);saveWz();renderWz()}
 else if(w==='next')wNext();
 else if(w==='back'){if(wz.i>0){wz.i--;saveWz();renderWz();scrollTo(0,0)}else location.hash=wz.edit?'imovel-'+wz.edit:'imoveis'}
 else if(w==='exit'){if(wz.edit){location.hash='imovel-'+wz.edit;return}location.hash='imoveis';if(wz.d.tipo)toast('Rascunho guardado. Continue quando quiser.')}
 else if(w==='goto'){wz.i=+v;renderWz();scrollTo(0,0)}
 else if(w==='gen'){wz.d.desc=genDesc({...wz.d,area:wz.d.tipo==='lote'?(wz.d.frente||0)*(wz.d.fundo||0):wz.d.area});saveWz();renderWz();toast('Pronto! Pode mudar o que quiser no texto.')}
 else if(w==='rm'){fotosMem.splice(+v,1);fotosBad=0;renderWz()}
 else if(w==='okr'){wz.d.okr=!wz.d.okr;saveWz();renderWz()}
 else if(w==='new'){wz={i:0,d:{}};renderWz();scrollTo(0,0)}
}

function shrink(f,m=1100){return new Promise(res=>{const url=URL.createObjectURL(f),img=new Image();img.onload=()=>{const k=Math.min(1,m/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);res(cv.toDataURL('image/jpeg',.72))};img.onerror=()=>{URL.revokeObjectURL(url);res(null)};img.src=url})}

/* ---------- leitura das fotos ---------- */
let ocrW=null;
async function ocr(){if(ocrW)return ocrW;if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});ocrW=await Tesseract.createWorker('eng');return ocrW}
function grayCanvas(src,mode){return new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let j=0;j<a.length;j+=4){const v=mode==='max'?Math.max(a[j],a[j+1],a[j+2]):Math.round(.299*a[j]+.587*a[j+1]+.114*a[j+2]);a[j]=a[j+1]=a[j+2]=v}x.putImageData(d,0,0);r(c)};i.onerror=()=>r(null);i.src=src})}
async function readText(src,stop){const w=await ocr();let t='';for(const [ps,m] of [['3','gray'],['11','max']]){const c=await grayCanvas(src,m);if(!c)continue;await w.setParameters({tessedit_pageseg_mode:ps});t+='\n'+(await w.recognize(c)).data.text;if(stop&&stop(t))break}return t}
async function checkFotos(fs){fotosBad=0;fotosBusy='Conferindo as fotos...';renderWz();let bad=0;try{for(let i=0;i<fs.length;i++){fotosBusy=`Conferindo foto ${i+1} de ${fs.length}...`;const el=$('#scanmsg');if(el)el.textContent=fotosBusy;const d=await shrink(fs[i]);if(!d)continue;const t=await readText(d,hasPhone);if(hasPhone(t)){bad++;continue}if(fotosMem.length<MAXF)fotosMem.push(d)}}catch(e){console.error(e);toast('Não consegui conferir as fotos agora. Confira a internet e tente de novo.')}fotosBusy='';fotosBad=bad;if(inWz())renderWz()}
const docOk=(t,num)=>digits(t).includes(num)&&/CRECI|CORRETOR|COFECI|IM.VEIS/i.test(t);

/* ---------- utilidades ---------- */
const digits=s=>String(s).replace(/\D/g,'');

/* ---------- banco: publicar, excluir, login ---------- */
async function publish(){
 const b=$('#wn'),set=t=>{if(b){b.disabled=true;b.textContent=t}};
 try{
  const im=buildIm(0),row={finalidade:im.fin,condicao:im.cond||null,tipo:im.tipo,bairro:im.bairro,preco:im.preco,quartos:im.quartos,suites:im.suites,banheiros:im.banheiros,vagas:im.vagas,area:im.area,area_terreno:im.at||null,frente:im.frente||null,fundo:im.fundo||null,esquina:im.esquina,doc:im.doc||null,mob:im.mob||null,extras:im.extras,titulo:im.titulo,descricao:im.desc};
  const fd=new FormData(),ed=wz.edit,ordem=[];let n=0;
  for(const f of fotosMem){if(ed&&fotoIds[f]){ordem.push(fotoIds[f]);continue}fd.append('fotos',await toBlob(f),`foto${n+1}.jpg`);ordem.push('n'+n);n++}
  if(ed)row.fotos_ordem=ordem;fd.append('dados',JSON.stringify(row));
  set(n?(ed?'Enviando fotos e salvando...':'Enviando fotos e publicando...'):ed?'Salvando...':'Publicando...');
  const r=await api('POST',ed?`imoveis/${ed}/`:'imoveis/',fd);
  if(!r.ok){toast(r.msg||(ed?'Não deu pra salvar. Tente de novo.':'Não deu pra publicar. Tente de novo.'));if(r.status===401||r.status===403){await ensureProfile();renderWz()}else updNext();return}
  const data=r.data.imovel;
  if(ed){IM=IM.map(x=>x.id===ed?rowIm(data):x);location.hash='imovel-'+ed;toast('Anúncio atualizado');return}
  IM.unshift(rowIm(data));fotosMem=[];wz={i:0,d:{},done:data.id};store.set('draft',null);renderWz();scrollTo(0,0);
 }catch(e){console.error(e);toast(wz.edit?'Não deu pra salvar. Confira a internet e tente de novo.':'Não deu pra publicar. Confira a internet e tente de novo.');updNext()}
}
function startEdit(id){
 if(wz.edit!==id){
  const im=IM.find(x=>x.id===id);
  if(!im){if(!loaded){app.innerHTML=`<div class="empty"><h3>Carregando...</h3></div>`;return}location.hash='imoveis';toast('Esse anúncio não existe mais.');return}
  if(!me||im.c!==me.id){location.hash='imovel-'+id;toast('Só quem anunciou pode editar.');return}
  if(!wz.edit)fotosBak=fotosMem;
  const lote=im.tipo==='lote',u=v=>v==null||v===''?undefined:v;
  wz={i:0,edit:id,d:{fin:im.fin,tipo:im.tipo,cond:u(im.cond),bairro:im.bairro,quartos:im.quartos,suites:im.suites,banheiros:im.banheiros,vagas:im.vagas,mob:u(im.mob),frente:u(im.frente),fundo:u(im.fundo),esquina:im.esquina?'sim':'nao',doc:u(im.doc),area:lote?undefined:im.area,at:lote?undefined:u(im.at),extras:(im.extras||[]).slice(),preco:im.preco,desc:im.desc}};
  fotosMem=(im.fotos||[]).slice();fotoIds=Object.fromEntries(fotosMem.map((f,i)=>[f,im.fids[i]]));fotosBad=0;fotosBusy='';
  wz.i=steps().length-1;
 }
 renderWz();
}
async function delIm(id){
 const im=IM.find(x=>x.id===id);if(!im)return;
 let r;try{r=await api('DELETE',`imoveis/${id}/`)}catch(e){r={ok:false}}if(!r.ok){toast(r.msg||'Não deu pra excluir. Tente de novo.');return}
 IM=IM.filter(x=>x.id!==id);location.hash='imoveis';toast('Anúncio excluído');
}
const val=id=>(($('#'+id)||{}).value||'').trim();
const amsg=t=>{const m=$('#amsg');if(m)m.textContent=t};
const profFields=()=>{const p=Object.assign({},me||store.get('pend',null)||{},af);return `<label class="lb" for="pn">Seu nome</label><label class="field"><input id="pn" data-af="nome" autocomplete="name" placeholder="Nome e sobrenome" value="${esc(p.nome||'')}"></label><div class="two" style="grid-template-columns:110px minmax(0,1fr);margin-top:22px"><div><label class="lb" for="puf">Estado</label><label class="field"><select id="puf" data-af="uf" style="border:0;background:transparent;font-size:18px;min-height:54px;width:100%">${UFS.map(u=>`<option ${u===(p.uf||p.creci_uf||'PA')?'selected':''}>${u}</option>`).join('')}</select></label></div><div><label class="lb" for="pc">Número do CRECI</label><label class="field"><input id="pc" data-af="creci" inputmode="numeric" placeholder="Ex.: 12345" value="${esc(/^\d/.test(p.creci||'')?p.creci:'')}"></label></div></div><label class="lb">Foto da carteirinha do CRECI</label><p class="help" style="margin-bottom:10px">O site lê a foto pra conferir se o número é o mesmo. Tire com boa luz, sem reflexo.</p>${docData?`<div class="th wide"><img src="${docData}" alt="Carteirinha"><button data-act="rmdoc" aria-label="Trocar foto">${ic('close',18)}</button></div>`:`<label class="drop small">${ic('camera',28)}<span>Tirar foto da carteirinha</span><input type="file" id="pdoc" accept="image/*"></label>`}`};
function renderAuth(){
 document.body.classList.add('focus');
 const pend=user&&(!me||!me.verificado),ent=authMode==='entrar';
 app.innerHTML=`<div class="wz"><div class="wtop"><button class="lnk" data-w="exit">${ic('close')} Sair</button></div>${pend?`<h2>Confirme seu CRECI</h2><p class="help">Pra anunciar, precisamos conferir sua carteirinha. Seu nome e seu CRECI aparecem nos seus anúncios.</p>${profFields()}<button class="btn pri full mt" id="abtn" data-act="saveprof">Salvar e continuar</button><p class="help" id="amsg" role="status" style="margin-top:14px"></p><button class="lnk" data-act="logout">Sair da conta</button>`:`<h2>${ent?'Entre para anunciar':'Crie sua conta de corretor'}</h2><p class="help">${ent?'Use o e-mail e a senha que você cadastrou.':'É rápido e só precisa fazer uma vez.'}</p><div class="seg" style="margin-bottom:6px"><button class="${ent?'on':''}" data-act="amode" data-v="entrar">Já tenho conta</button><button class="${ent?'':'on'}" data-act="amode" data-v="criar">Primeiro acesso</button></div>${ent?'':profFields()}<label class="lb" for="ae">E-mail</label><label class="field"><input id="ae" data-af="email" type="email" autocomplete="email" inputmode="email" placeholder="seuemail@gmail.com" value="${esc(af.email||'')}"></label><label class="lb" for="as">Senha</label><label class="field"><input id="as" data-af="senha" value="${esc(af.senha||'')}" type="password" autocomplete="${ent?'current-password':'new-password'}" placeholder="${ent?'Sua senha':'Pelo menos 6 letras ou números'}"></label><button class="btn pri full mt" id="abtn" data-act="${authMode}">${ent?'Entrar':'Criar conta'}</button>${ent?'<button class="lnk" data-act="esqueci" style="margin-top:8px">Esqueci minha senha</button>':''}<p class="help" id="amsg" role="status" style="margin-top:14px"></p>`}</div>`;
}
function readProf(){const p={nome:clean(val('pn')),creci:digits(val('pc')).replace(/^0+/,''),uf:($('#puf')||{}).value||'PA'};if(p.nome.length<3){amsg('Escreva seu nome.');return null}if(p.creci.length<3){amsg('Escreva o número do seu CRECI, só os números.');return null}if(!docData){amsg('Tire a foto da carteirinha do CRECI.');return null}return p}
async function checkDoc(p){amsg('Conferindo sua carteirinha... pode levar alguns segundos.');const t=await readText(docData,x=>docOk(x,p.creci));if(docOk(t,p.creci))return true;amsg(`Não achamos o número ${p.creci} na foto da carteirinha. Confira o número e tire outra foto com boa luz, sem reflexo, com a carteirinha ocupando quase toda a tela.`);return false}
async function profForm(p){const fd=new FormData();fd.append('nome',p.nome);fd.append('creci',p.creci);fd.append('uf',p.uf);fd.append('doc',await toBlob(docData),'carteirinha.jpg');return fd}
function setSession(d){user=d.user||null;me=d.corretor?{...d.corretor,cor:colorOf(d.corretor.id)}:null;if(me)CORR=CORR.filter(c=>c.id!==me.id).concat(me)}
async function commitProf(p){const r=await api('POST','perfil/',await profForm(p));if(!r.ok){amsg(r.msg||'Não deu pra salvar. Tente de novo.');return false}setSession(r.data);store.set('pend',null);docData=null;return true}
async function busy(fn){const b=$('#abtn'),t=b&&b.textContent;if(b){b.disabled=true;b.textContent='Aguarde...'}try{await fn()}catch(e){console.error(e);amsg('Sem conexão. Confira a internet e tente de novo.')}finally{if(b&&b.isConnected){b.disabled=false;b.textContent=t}}}
async function ensureProfile(){const r=await api('GET','auth/me/');if(r.ok)setSession(r.data)}
async function afterLogin(d){setSession(d);if(location.hash==='#anunciar')renderWz();else if(wz.edit)startEdit(wz.edit);else route();if(me&&me.verificado)toast('Bem-vindo, '+first(me)+'!')}
async function doLogin(){const e=val('ae'),s=($('#as')||{}).value||'';if(!e||!s){amsg('Preencha e-mail e senha.');return}await busy(async()=>{const r=await api('POST','auth/entrar/',{email:e,senha:s});if(!r.ok){amsg(r.msg||'E-mail ou senha errados.');return}af={};await afterLogin(r.data)})}
async function doSignup(){const p=readProf();if(!p)return;const e=val('ae'),s=($('#as')||{}).value||'';if(!/.+@.+\..+/.test(e)){amsg('Escreva um e-mail válido.');return}if(s.length<6){amsg('A senha precisa ter pelo menos 6 letras ou números.');return}await busy(async()=>{if(!await checkDoc(p))return;const fd=await profForm(p);fd.append('email',e);fd.append('senha',s);const r=await api('POST','auth/criar/',fd);if(!r.ok){amsg(r.msg||'Não deu pra criar a conta. Tente de novo daqui a pouco.');return}af={};docData=null;store.set('pend',null);await afterLogin(r.data)})}
async function saveProf(){const p=readProf();if(!p)return;await busy(async()=>{if(!await checkDoc(p))return;if(await commitProf(p)){af={};renderWz();toast('CRECI conferido! Pode anunciar.')}})}
async function doReset(){const e=val('ae');if(!/.+@.+\..+/.test(e)){amsg('Escreva seu e-mail no campo acima e toque de novo em "Esqueci minha senha".');return}await busy(async()=>{const r=await api('POST','auth/esqueci/',{email:e});amsg(!r.ok?'Não deu pra enviar agora. Tente daqui a pouco.':'Se esse e-mail tiver conta, enviamos um link para '+e+'. Abra e crie uma senha nova.')})}

const MOTIVOS=['Tem telefone ou contato na foto','Foto ou informação falsa','Imóvel já vendido ou alugado','Outro motivo'];
function openRep(id){openSheet('Denunciar anúncio',`<p>Qual o problema com esse anúncio? Com 3 denúncias de corretores diferentes ele sai do ar sozinho.</p><div class="opts">${MOTIVOS.map(m=>`<button class="opt sm" data-act="repsend" data-id="${id}" data-m="${m}">${m}</button>`).join('')}</div>`,`<button class="btn sec grow" data-act="close">Cancelar</button>`)}
async function sendRep(id,m){let r;try{r=await api('POST',`imoveis/${id}/denunciar/`,{motivo:m})}catch(e){r={ok:false}}closeSheet();toast(r.ok?'Denúncia enviada. Obrigado!':(r.msg||'Não deu pra enviar. Tente de novo.'))}

async function renew(id){const r=await api('POST',id?`imoveis/${id}/renovar/`:'imoveis/renovar/');if(!r.ok){toast(r.msg||'Não deu pra renovar. Tente de novo.');return}for(const x of r.data.imoveis){const n=rowIm(x),k=IM.findIndex(i=>i.id===n.id);if(k>=0)IM[k]=n}toast(id?'Anúncio renovado por mais 30 dias':'Todos os anúncios renovados por mais 30 dias');route()}

/* ---------- navegação ---------- */
function toast(m){let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=m;el.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>{el.className=''},2600)}
$('#tabbar').innerHTML=`<a href="#imoveis" data-tab="imoveis">${ic('search',26)}<span>Imóveis</span></a><a href="#corretores" data-tab="corretores">${ic('users',26)}<span>Corretores</span></a><a href="#anunciar" data-tab="anunciar" class="plus"><span class="pi">${ic('plus',26)}</span><span>Anunciar</span></a>`;
function route(){
 closeSheet();const h=location.hash.slice(1)||'imoveis';let m;document.body.classList.remove('focus');
 if(h!=='anunciar'&&wz.done)wz={i:0,d:{}};
 if(wz.edit&&h!=='editar-'+wz.edit){wz=loadDraft();fotosMem=fotosBak;fotosBak=[];fotoIds={}}
 const tab=h.startsWith('imovel-')?'imoveis':h.startsWith('corretor-')?'corretores':h;
 document.querySelectorAll('#tabbar a').forEach(a=>{const on=a.dataset.tab===tab;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(m=h.match(/^imovel-(\d+)$/))viewImovel(+m[1]);else if(m=h.match(/^corretor-([0-9a-f-]+)$/))viewCorretor(m[1]);else if(h==='corretores')viewCorretores();else if(h==='anunciar'){document.body.classList.add('focus');renderWz()}else if(m=h.match(/^editar-(\d+)$/)){document.body.classList.add('focus');startEdit(+m[1])}else viewHome();
 window.scrollTo(0,0);
 if(loaded&&Date.now()-lastLoad>60000&&(tab==='imoveis'||tab==='corretores'))loadAll().then(()=>{if($('#res'))renderResults();if($('#cres'))renderC()});
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-act]');if(!t)return;const ds=t.dataset;
 if(ds.fav){e.preventDefault();toggleFav(+ds.fav);return}
 if(ds.tipo!==undefined){if(ds.tipo==='salvos')F.salvos=!F.salvos;else{clearF();const q=$('#q');if(q)q.value=''}renderResults();return}
 if(ds.menu){const it=MENU.flatMap(g=>g.items).find(x=>x[0]===ds.menu),on=F.menu===ds.menu;Object.assign(F,{fin:'',tipo:'',cond:'',max:0,menu:''});if(!on&&it)Object.assign(F,it[2],{menu:it[0]});F.salvos=false;renderResults();return}
 if(ds.f){const k=ds.f;F[k]=['mob','fin','tipo','cond'].includes(k)?ds.v:+ds.v;if(k==='fin'){F.max=0;if(ds.v==='aluguel')F.cond=''}F.menu='';renderSheetF();return}
 if(ds.x){const i=F.extras.indexOf(ds.x);i<0?F.extras.push(ds.x):F.extras.splice(i,1);renderSheetF();return}
 if(ds.g){const g=$('#gal');g.scrollBy({left:+ds.g*g.clientWidth,behavior:'smooth'});return}
 if(ds.w){wAct(t);return}
 switch(ds.act){
  case'filters':openFilters();break;
  case'clear':clearF();closeSheet();renderResults();break;
  case'close':closeSheet();renderResults();break;
  case'del':{if(!ds.armed){ds.armed='1';t.innerHTML=`${ic('close')} Toque de novo para excluir`;t.classList.add('danger');setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.innerHTML=`${ic('close')} Excluir este anúncio`;t.classList.remove('danger')}},4000);break}
   delIm(+ds.id);break}
  case'amode':authMode=ds.v;renderAuth();break;
  case'entrar':doLogin();break;
  case'criar':doSignup();break;
  case'saveprof':saveProf();break;
  case'esqueci':doReset();break;
  case'logout':api('POST','auth/sair/').then(()=>{user=null;me=null;location.hash='imoveis';toast('Você saiu da conta')}).catch(()=>toast('Sem conexão. Tente de novo.'));break;
  case'share':{if(ds.kind==='cor'){const c=corr(ds.id);if(c)share('Imóveis de '+c.nome,'Veja os imóveis de '+c.nome+' no Corretor Fácil',pageUrl()+'#corretor-'+c.id)}else{const im=IM.find(x=>x.id===+ds.id);if(im)share(im.titulo,im.titulo+' - '+brl(im.preco)+' - '+im.bairro+', Castanhal',pageUrl()+'#imovel-'+im.id)}break}
  case'rep':openRep(+ds.id);break;
  case'renew':case'renewall':renew(ds.act==='renew'?+ds.id:null);break;
  case'repsend':sendRep(+ds.id,ds.m);break;
  case'rmdoc':docData=null;renderAuth();break;
  case'back':if(navs>1)history.back();else location.hash='imoveis';break;
 }
});
document.addEventListener('input',e=>{
 const t=e.target,ds=t.dataset;
 if(t.id==='q'){F.q=t.value;renderResults();return}
 if(t.id==='cq'){cq=t.value;renderC();return}
 if(ds.af){af[ds.af]=t.value;return}
 if(ds.wk){const k=ds.wk;
  if(k==='preco'){const n=+digits(t.value).slice(0,10)||0;wz.d.preco=n;t.value=n?n.toLocaleString('pt-BR'):'';$('#pext').textContent=n?ext(n):''}
  else if(k==='area'||k==='at'||k==='frente'||k==='fundo'){wz.d[k]=parseFloat(t.value.replace(',','.'))||0;const c=$('#calc');if(c)c.innerHTML=wz.d.frente&&wz.d.fundo?`Área total: <b>${fmtn(wz.d.frente*wz.d.fundo)} m²</b>`:''}
  else wz.d[k]=t.value;
  if(k==='desc'){const er=$('#derr');if(er)er.textContent=hasPhone(t.value)?'Tire o número de telefone do texto. Não é permitido.':''}
  saveWz();updNext();return}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='ord'){F.ord=t.value;renderResults()}
 else if(t.id==='wfotos'){const room=MAXF-fotosMem.length,fs=[...t.files].slice(0,Math.max(0,room));if(t.files.length>room)toast('O limite é de 8 fotos por imóvel.');if(fs.length)checkFotos(fs)}
 else if(t.id==='pdoc'&&t.files[0]){shrink(t.files[0],1600).then(d=>{docData=d;renderAuth()})}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#sheet')){closeSheet();renderResults()}
 const g=$('#gal');if(g&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){g.scrollBy({left:(e.key==='ArrowRight'?1:-1)*g.clientWidth,behavior:'smooth'})}
});
window.addEventListener('hashchange',()=>{navs++;route()});
async function init(){
 route();try{await ensureProfile()}catch(e){}await loadAll();route();
}
init();
}
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
