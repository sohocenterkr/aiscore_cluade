import { ItemResult } from './track-a';
export interface GuideItem { id:string; title:string; points:number; description:string; code?:string; codeLanguage?:string; }
const G:Record<string,Omit<GuideItem,'points'>>={
  robots_txt_exists:{id:'robots_txt_exists',title:'robots.txt 파일 생성',description:'robots.txt가 없습니다. AI 봇이 접근 정책을 파악할 수 없습니다.',code:'User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nCrawl-delay: 5',codeLanguage:'text'},
  robots_txt_oai_searchbot:{id:'robots_txt_oai_searchbot',title:'OAI-SearchBot 허용 추가',description:'ChatGPT 검색봇을 허용하면 ChatGPT 인용 확률이 높아집니다.',code:'User-agent: OAI-SearchBot\nAllow: /',codeLanguage:'text'},
  robots_txt_claude_searchbot:{id:'robots_txt_claude_searchbot',title:'Claude-SearchBot 허용 추가',description:'Claude 검색봇을 허용하면 Claude 인용 확률이 높아집니다.',code:'User-agent: Claude-SearchBot\nAllow: /',codeLanguage:'text'},
  json_ld:{id:'json_ld',title:'JSON-LD 구조화 데이터 추가',description:'JSON-LD는 AI가 사이트 정보를 정확히 파악하는 핵심 요소입니다.',code:'<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "LocalBusiness",\n  "name": "사업체명",\n  "url": "https://yoursite.com"\n}\n</script>',codeLanguage:'html'},
  og_tags:{id:'og_tags',title:'Open Graph 태그 추가',description:'og:title/description/image를 추가하면 AI가 사이트를 더 잘 파악합니다.',code:'<meta property="og:title" content="제목" />\n<meta property="og:description" content="설명" />\n<meta property="og:image" content="https://yoursite.com/og.jpg" />',codeLanguage:'html'},
  heading_structure:{id:'heading_structure',title:'헤딩 구조 개선',description:'H1은 1개만, H2/H3로 계층을 만들면 AI가 구조적으로 이해합니다.',code:'<h1>페이지 주제 (1개만)</h1>\n  <h2>섹션</h2>\n    <h3>서브섹션</h3>',codeLanguage:'html'},
  faq_structure:{id:'faq_structure',title:'FAQ JSON-LD 추가',description:'FAQPage 마크업을 추가하면 AI가 FAQ를 직접 인용할 확률이 높아집니다.',code:'<script type="application/ld+json">\n{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"질문?","acceptedAnswer":{"@type":"Answer","text":"답변"}}]}\n</script>',codeLanguage:'html'},
  sitemap:{id:'sitemap',title:'sitemap.xml 생성',description:'사이트맵이 있으면 AI가 전체 구조를 파악할 수 있습니다.',code:'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://yoursite.com/</loc></url>\n</urlset>',codeLanguage:'xml'},
  no_external_iframe:{id:'no_external_iframe',title:'외부 iframe 제거/대체',description:'외부 iframe은 AI가 읽지 못합니다. 텍스트로 정보를 직접 제공하세요.',code:'<address>서울시 강남구 테헤란로 123</address>',codeLanguage:'html'},
  no_noindex:{id:'no_noindex',title:'noindex 태그 제거',description:'noindex가 있으면 AI가 색인하지 않습니다.',code:'<meta name="robots" content="index, follow">',codeLanguage:'html'},
  privacy_policy:{id:'privacy_policy',title:'개인정보처리방침 링크 추가',description:'개인정보처리방침이 있으면 사이트 신뢰도가 높아집니다.',code:'<a href="/privacy">개인정보처리방침</a>',codeLanguage:'html'},
  https_enabled:{id:'https_enabled',title:'HTTPS 적용',description:'AI는 HTTPS 사이트를 더 신뢰합니다. 호스팅에서 SSL을 활성화하세요.'},
};
export function generateGuide(items:ItemResult[]):GuideItem[]{
  return items.filter(i=>i.status==='fail'||i.status==='partial').map(i=>{const g=G[i.id];if(!g)return null;return{...g,points:i.maxPoints-i.points};}).filter((g):g is GuideItem=>g!==null).sort((a,b)=>b.points-a.points);
}