// Cloudflare Worker NEXUS <-> Notion. Segredos: NOTION_TOKEN, NOTION_DB, SYNC_KEY
const O='https://rafasouzz00.github.io';
const H={'Access-Control-Allow-Origin':O,'Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'GET,POST'};
const out=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...H,'Content-Type':'application/json'}});
export default{async fetch(req,env){
if(req.method=='OPTIONS')return new Response(null,{headers:H});
if(!env.SYNC_KEY||env.SYNC_KEY.length<12||req.headers.get('Authorization')!='Bearer '+env.SYNC_KEY)return out({error:'Senha de sincronização inválida'},401);
const api=async(path,method='GET',body)=>{for(let i=0;;i++){const r=await fetch('https://api.notion.com/v1/'+path,{method,headers:{Authorization:'Bearer '+env.NOTION_TOKEN,'Notion-Version':'2025-09-03','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
if(r.status==429&&i<2){await new Promise(f=>setTimeout(f,1000*(+r.headers.get('Retry-After')||1)));continue}
const j=await r.json();if(!r.ok)throw Error(j.message);return j}};
const txt=v=>({rich_text:(v.match(/[\s\S]{1,1900}/g)||[]).map(content=>({text:{content}}))}),read=p=>(p?.rich_text||p?.title||[]).map(t=>t.plain_text).join('');
try{
const db=await api('databases/'+env.NOTION_DB),ds=db.data_sources[0].id;
const props=(await api('data_sources/'+ds)).properties,title=Object.keys(props).find(k=>props[k].type=='title');
if(!props.Dados||!props.ID||!props.Tipo||!props.Prioridade)await api('data_sources/'+ds,'PATCH',{properties:{ID:{rich_text:{}},Dados:{rich_text:{}},Tipo:{select:{}},Prioridade:{select:{}}}});
if(req.method=='GET'){const c=new URL(req.url).searchParams.get('cursor');
const q=await api(`data_sources/${ds}/query`,'POST',{page_size:100,...(c&&{start_cursor:c})});
return out({next:q.has_more?q.next_cursor:null,items:q.results.map(p=>{const P=p.properties,nome=read(P[title]),prio=P.Prioridade?.select?.name;let key=read(P.ID),data;
try{data=JSON.parse(read(P.Dados))}catch{}
if(!key){key='tasks:'+p.id;data={id:p.id,nome,freq:'única',date:new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),prio:prio||'Média'}}
if(data&&!Array.isArray(data)){if(data.nome!==undefined&&nome)data.nome=nome;if(data.prio!==undefined&&prio)data.prio=prio}
return{key,page:p.id,data}}).filter(x=>x.data)})}
const{items}=await req.json();if(!Array.isArray(items)||items.length>12)return out({error:'Lote inválido'},400);
for(const x of items){if(x.del){if(x.page)await api('pages/'+x.page,'PATCH',{in_trash:true});continue}
const d=x.data,type=x.key.split(':')[0],prio=d.prio;
const properties={[title]:{title:[{text:{content:String(d.nome||x.key).slice(0,200)}}]},ID:txt(x.key),Tipo:{select:{name:type}},Dados:txt(JSON.stringify(d)),...(prio&&{Prioridade:{select:{name:prio}}})};
x.page?await api('pages/'+x.page,'PATCH',{properties}):await api('pages','POST',{parent:{type:'data_source_id',data_source_id:ds},properties})}
return out({ok:true})
}catch(e){return out({error:String(e.message).slice(0,200)},502)}}};
