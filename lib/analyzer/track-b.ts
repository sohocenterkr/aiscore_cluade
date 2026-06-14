import Anthropic from '@anthropic-ai/sdk';
import * as cheerio from 'cheerio';
import { calcTrackBScore } from '../score';
export interface AISummary { ai:'claude'; summary:string; found:{ business_name:string|null; price:string|null; location:string|null; contact:string|null; hours:string|null; }; missing:string[]; can_recommend:boolean; recommend_reason:string; score:number; }
export interface TrackBResult { score:number; summaries:AISummary[]; error?:string; }
function extractText(html:string):string{const $=cheerio.load(html);$('script,style,nav,footer,header,noscript').remove();return $('body').text().replace(/\s+/g,' ').trim().slice(0,3000);}
export async function analyzeTrackB(html:string):Promise<TrackBResult>{
  const text=extractText(html);
  if(!text||text.length<50)return{score:0,summaries:[],error:'본문 텍스트 추출 불가'};
  const client=new Anthropic({apiKey:process.env.ANTHROPIC_API_KEY});
  const sys='당신은 웹페이지 분석 전문가입니다. 반드시 JSON 형식으로만 응답하세요. 다른 텍스트나 마크다운은 절대 포함하지 마세요.';
  const usr='[웹페이지 내용]\n'+text+'\n\n위 내용을 아래 JSON으로만 답변하세요:\n{"summary":"한 문장","found":{"business_name":null,"price":null,"location":null,"contact":null,"hours":null},"missing":[],"can_recommend":true,"recommend_reason":"이유"}';
  try{
    const msg=await client.messages.create({model:'claude-haiku-4-5-20251001',max_tokens:1000,system:sys,messages:[{role:'user',content:usr}]});
    const raw=msg.content[0].type==='text'?msg.content[0].text:'';
    const clean=raw.replace(/```json|```/g,'').trim();
    const p=JSON.parse(clean);
    const score=calcTrackBScore(p.found,p.can_recommend);
    return{score,summaries:[{ai:'claude',summary:p.summary,found:p.found,missing:p.missing||[],can_recommend:p.can_recommend,recommend_reason:p.recommend_reason,score}]};
  }catch(e){return{score:0,summaries:[],error:'Claude 분석 실패'};}
}