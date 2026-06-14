import * as cheerio from 'cheerio';
export interface TrackAResult { score:number; scoreBot:number; scoreAccess:number; scoreStructure:number; scoreAiseo:number; scoreTransparency:number; items:ItemResult[]; }
export interface ItemResult { id:string; name:string; area:string; points:number; maxPoints:number; status:'pass'|'partial'|'fail'|'unknown'; detail?:string; }
async function fetchT(url:string,opts:RequestInit={}):Promise<Response>{const c=new AbortController();const t=setTimeout(()=>c.abort(),10000);try{return await fetch(url,{...opts,signal:c.signal});}finally{clearTimeout(t);}}
export async function analyzeTrackA(url:string):Promise<TrackAResult>{
  const items:ItemResult[]=[];
  const urlObj=new URL(url);
  const domain=urlObj.origin;
  let robotsTxt='';let robotsOk=false;
  try{const r=await fetchT(domain+'/robots.txt');if(r.ok){robotsTxt=await r.text();robotsOk=true;}}catch{}
  items.push({id:'robots_txt_exists',name:'robots.txt 존재',area:'봇 접근 제어',points:robotsOk?3:0,maxPoints:3,status:robotsOk?'pass':'fail',detail:robotsOk?undefined:'robots.txt 파일이 없습니다.'});
  function checkBot(bot:string):boolean{if(!robotsTxt)return false;const lines=robotsTxt.split('\n').map((l:string)=>l.trim());let in_=false;for(const l of lines){if(l.toLowerCase().startsWith('user-agent:')){const a=l.split(':')[1].trim().toLowerCase();in_=a==='*'||a===bot.toLowerCase();}if(in_&&l.toLowerCase().startsWith('allow:')){const p=l.split(':')[1].trim();if(p==='/'||p==='')return true;}if(in_&&l.toLowerCase().startsWith('disallow:')){const p=l.split(':')[1].trim();if(p==='/') return false;}}return false;}
  const oai=checkBot('OAI-SearchBot');items.push({id:'robots_txt_oai_searchbot',name:'OAI-SearchBot 허용',area:'봇 접근 제어',points:oai?5:0,maxPoints:5,status:oai?'pass':'fail',detail:oai?undefined:'OAI-SearchBot Allow 미명시'});
  const cla=checkBot('Claude-SearchBot');items.push({id:'robots_txt_claude_searchbot',name:'Claude-SearchBot 허용',area:'봇 접근 제어',points:cla?5:0,maxPoints:5,status:cla?'pass':'fail',detail:cla?undefined:'Claude-SearchBot Allow 미명시'});
  const goo=checkBot('Googlebot');items.push({id:'robots_txt_googlebot',name:'Googlebot 허용',area:'봇 접근 제어',points:goo?4:0,maxPoints:4,status:goo?'pass':'fail'});
  const bp=robotsTxt.toLowerCase().includes('gptbot')||robotsTxt.toLowerCase().includes('claudebot');items.push({id:'learning_bot_policy',name:'학습봇 정책 명시',area:'봇 접근 제어',points:bp?4:0,maxPoints:4,status:bp?'pass':'fail',detail:bp?undefined:'GPTBot/ClaudeBot 정책 없음'});
  const cd=/crawl-delay\s*:\s*[1-9][0-9]?/i.test(robotsTxt);items.push({id:'crawl_delay',name:'Crawl-delay 설정',area:'봇 접근 제어',points:cd?4:0,maxPoints:4,status:cd?'pass':'fail'});
  let html='';let hdrs:Record<string,string>={};let psize=0;let code=0;let antibot=false;
  try{const r=await fetchT(url);code=r.status;if(code===403||code===429)antibot=true;hdrs=Object.fromEntries(r.headers.entries());const b=await r.arrayBuffer();psize=b.byteLength;html=new TextDecoder().decode(b);}catch{}
  const mb=psize/(1024*1024);items.push({id:'page_size',name:'페이지 크기 15MB 미만',area:'기술적 접근성',points:mb<15?4:0,maxPoints:4,status:mb<15?'pass':'fail'});
  const enc=hdrs['content-encoding']||'';const gz=enc.includes('gzip');const br=enc.includes('br');items.push({id:'compression',name:'압축 지원',area:'기술적 접근성',points:(gz?2:0)+(br?2:0),maxPoints:4,status:gz&&br?'pass':gz||br?'partial':'fail'});
  const etag=!!hdrs['etag'];const lm=!!hdrs['last-modified'];items.push({id:'etag_header',name:'캐싱 헤더',area:'기술적 접근성',points:(etag?2:0)+(lm?2:0),maxPoints:4,status:etag&&lm?'pass':etag||lm?'partial':'fail'});
  let $:ReturnType<typeof cheerio.load>|null=null;if(html)$=cheerio.load(html);
  let extIframe=false;if($){$('iframe').each((_:number,el:any)=>{const s=$(el).attr('src')||'';if(s&&!s.startsWith('/')&&!s.includes(urlObj.hostname))extIframe=true;});}
  items.push({id:'no_external_iframe',name:'iframe 외부 도메인 없음',area:'기술적 접근성',points:extIframe?0:5,maxPoints:5,status:extIframe?'fail':'pass',detail:extIframe?'외부 iframe이 있습니다. AI가 읽지 못할 수 있습니다.':undefined});
  items.push({id:'static_html',name:'핵심 콘텐츠 정적 HTML',area:'기술적 접근성',points:0,maxPoints:8,status:'unknown',detail:'Phase 2에서 측정 예정'});
  let jld=0;if($){const t=$('script[type="application/ld+json"]');if(t.length>0){jld=3;t.each((_:number,el:any)=>{try{const j=JSON.parse($(el).html()||'{}');if(j['@type'])jld=6;}catch{}});}}
  items.push({id:'json_ld',name:'JSON-LD 마크업',area:'콘텐츠 구조화',points:jld,maxPoints:6,status:jld===6?'pass':jld===3?'partial':'fail',detail:jld===0?'JSON-LD 태그가 없습니다.':undefined});
  let hp=0;if($){const h1=$('h1').length;if(h1===1&&$('h2').length>0)hp=5;else if(h1===1)hp=3;}
  items.push({id:'heading_structure',name:'헤딩 구조',area:'콘텐츠 구조화',points:hp,maxPoints:5,status:hp===5?'pass':hp>0?'partial':'fail'});
  let og=0;if($){const t=$('meta[property="og:title"]').attr('content');const d=$('meta[property="og:description"]').attr('content');const i=$('meta[property="og:image"]').attr('content');const n=[t,d,i].filter(Boolean).length;og=n===3?4:n>0?2:0;}
  items.push({id:'og_tags',name:'OG 태그',area:'콘텐츠 구조화',points:og,maxPoints:4,status:og===4?'pass':og>0?'partial':'fail'});
  let noidx=false;if($){noidx=($('meta[name="robots"]').attr('content')||'').toLowerCase().includes('noindex');}
  items.push({id:'no_noindex',name:'noindex 없음',area:'콘텐츠 구조화',points:noidx?0:5,maxPoints:5,status:noidx?'fail':'pass',detail:noidx?'noindex 설정 — AI가 색인 안 합니다.':undefined});
  const hd=$?($('time').length>0||/\d{4}[-./]\d{2}[-./]\d{2}/.test(html)):false;
  items.push({id:'date_info',name:'날짜 정보',area:'AI 검색 최적화',points:hd?5:0,maxPoints:5,status:hd?'pass':'fail'});
  const ab=$?($('p').first().text().trim().length>=50):false;
  items.push({id:'abstract_paragraph',name:'요약 단락',area:'AI 검색 최적화',points:ab?5:0,maxPoints:5,status:ab?'pass':'fail'});
  let faq=false;if($){$('script[type="application/ld+json"]').each((_:number,el:any)=>{try{const j=JSON.parse($(el).html()||'{}');if(j['@type']==='FAQPage')faq=true;}catch{}});}
  items.push({id:'faq_structure',name:'FAQ 구조',area:'AI 검색 최적화',points:faq?5:0,maxPoints:5,status:faq?'pass':'fail'});
  let sm=0;try{const r=await fetchT(domain+'/sitemap.xml');if(r.ok){sm=3;if($){const lk=$('a[href]').filter((_:number,el:any)=>{const h=$(el).attr('href')||'';return h.startsWith('/')||h.includes(urlObj.hostname);}).length;if(lk>=10)sm=5;}}}catch{}
  items.push({id:'sitemap',name:'사이트맵',area:'AI 검색 최적화',points:sm,maxPoints:5,status:sm===5?'pass':sm>0?'partial':'fail'});
  items.push({id:'no_antibot',name:'안티봇 없음',area:'투명성',points:antibot?0:5,maxPoints:5,status:antibot?'fail':'pass',detail:antibot?'서버가 '+code+' 으로 봇을 차단합니다.':undefined});
  let prv=false;if($){$('a').each((_:number,el:any)=>{const t=$(el).text().toLowerCase();const h=$(el).attr('href')||'';if(t.includes('privacy')||t.includes('개인정보')||h.includes('/privacy'))prv=true;});}
  items.push({id:'privacy_policy',name:'Privacy Policy',area:'투명성',points:prv?3:0,maxPoints:3,status:prv?'pass':'fail'});
  const https_=url.startsWith('https://');items.push({id:'https_enabled',name:'HTTPS',area:'투명성',points:https_?2:0,maxPoints:2,status:https_?'pass':'fail'});
  function as_(a:string){return items.filter(i=>i.area===a&&i.status!=='unknown').reduce((s,i)=>s+i.points,0);}
  function am_(a:string){return items.filter(i=>i.area===a&&i.status!=='unknown').reduce((s,i)=>s+i.maxPoints,0);}
  const scoreBot=as_('봇 접근 제어'),scoreAccess=as_('기술적 접근성'),scoreStructure=as_('콘텐츠 구조화'),scoreAiseo=as_('AI 검색 최적화'),scoreTransparency=as_('투명성');
  const AREAS=['봇 접근 제어','기술적 접근성','콘텐츠 구조화','AI 검색 최적화','투명성'];
  const totalMax=AREAS.reduce((s,a)=>s+am_(a),0);
  const totalScore=scoreBot+scoreAccess+scoreStructure+scoreAiseo+scoreTransparency;
  const score=totalMax>0?Math.round((totalScore/totalMax)*100):0;
  return{score,scoreBot,scoreAccess,scoreStructure,scoreAiseo,scoreTransparency,items};
}