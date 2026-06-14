import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { getTodayKST } from '@/lib/kst';
import { analyzeTrackA } from '@/lib/analyzer/track-a';
import { analyzeTrackB } from '@/lib/analyzer/track-b';
import { generateGuide } from '@/lib/analyzer/guide';
export async function POST(req:NextRequest){
  try{
    const {url}=await req.json();
    if(!url||(!url.startsWith('http://')&&!url.startsWith('https://')))return NextResponse.json({error:'INVALID_URL'},{status:400});
    const supabase=createServiceClient();
    const sessionId=req.cookies.get('aiscore_session')?.value;
    const today=getTodayKST();
    if(sessionId){
      const {data:u}=await supabase.from('daily_usage').select('count').eq('session_id',sessionId).eq('date',today).single();
      if(u&&u.count>=3)return NextResponse.json({error:'DAILY_LIMIT'},{status:429});
    }
    const {data:scan,error:e}=await supabase.from('scans').insert({url,status:'running'}).select().single();
    if(e||!scan)return NextResponse.json({error:'DB_ERROR'},{status:500});
    runAnalysis(scan.id,url,supabase).catch(console.error);
    if(sessionId)await supabase.rpc('increment_daily_usage',{p_session_id:sessionId,p_date:today});
    return NextResponse.json({scan_id:scan.id,status:'running'});
  }catch(e){console.error(e);return NextResponse.json({error:'SERVER_ERROR'},{status:500});}
}
async function runAnalysis(scanId:string,url:string,supabase:any){
  try{
    const trackA=await analyzeTrackA(url);
    let html='';try{const r=await fetch(url,{signal:AbortSignal.timeout(10000)});html=await r.text();}catch{}
    const trackB=await analyzeTrackB(html);
    const guide=generateGuide(trackA.items);
    await supabase.from('scans').update({
      status:'done',score_tech:trackA.score,score_bot:trackA.scoreBot,score_access:trackA.scoreAccess,
      score_structure:trackA.scoreStructure,score_aiseo:trackA.scoreAiseo,score_transparency:trackA.scoreTransparency,
      score_ai_total:trackB.score,score_ai_claude:trackB.summaries[0]?.score??null,
      ai_summaries:trackB.summaries,item_results:{items:trackA.items,guide},
    }).eq('id',scanId);
  }catch(e){console.error(e);await supabase.from('scans').update({status:'failed'}).eq('id',scanId);}
}