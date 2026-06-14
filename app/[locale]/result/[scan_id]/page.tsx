'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getGrade, getGradeLabel, getGradeColor, calcGap } from '@/lib/score';
import { Button } from '@/components/ui/button';
import { Copy, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
interface Scan{id:string;url:string;status:string;score_tech:number;score_ai_total:number;score_bot:number;score_access:number;score_structure:number;score_aiseo:number;score_transparency:number;ai_summaries:any[];item_results:{items:any[];guide:any[]}}
export default function ResultPage(){
  const params=useParams();const router=useRouter();
  const locale=params.locale as string;const scanId=params.scan_id as string;
  const [status,setStatus]=useState<'polling'|'done'|'failed'>('polling');
  const [result,setResult]=useState<Scan|null>(null);
  const [expanded,setExpanded]=useState<Set<string>>(new Set());
  const [copied,setCopied]=useState<string|null>(null);
  useEffect(()=>{
    let iv:NodeJS.Timeout;
    async function poll(){
      try{
        const r=await fetch('/api/scans/'+scanId+'/status');
        const d=await r.json();
        if(d.status==='done'){clearInterval(iv);const f=await fetch('/api/scans/'+scanId);setResult(await f.json());setStatus('done');}
        else if(d.status==='failed'){clearInterval(iv);setStatus('failed');}
      }catch{}
    }
    poll();iv=setInterval(poll,2000);return()=>clearInterval(iv);
  },[scanId]);
  function toggle(a:string){setExpanded(p=>{const n=new Set(p);n.has(a)?n.delete(a):n.add(a);return n;});}
  async function copyCode(code:string,id:string){await navigator.clipboard.writeText(code);setCopied(id);setTimeout(()=>setCopied(null),2000);}
  if(status==='polling')return(
    <main className='min-h-screen bg-white flex flex-col items-center justify-center px-4'>
      <div className='text-center max-w-sm'>
        <div className='w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6'/>
        <h2 className='text-xl font-bold text-gray-900 mb-2'>분석 중입니다</h2>
        <p className='text-gray-500 text-sm'>약 30초 소요됩니다</p>
        <div className='mt-6 text-left bg-gray-50 rounded-xl p-4 space-y-2 text-sm text-gray-600'>
          <p>✅ robots.txt 확인 중...</p><p>✅ HTTP 헤더 분석 중...</p><p>⏳ 페이지 파싱 중...</p><p>⏳ AI 분석 대기 중...</p>
        </div>
        <Button variant='ghost' className='mt-6' onClick={()=>router.push('/'+locale)}>취소</Button>
      </div>
    </main>
  );
  if(status==='failed')return(<main className='min-h-screen flex items-center justify-center'><div className='text-center'><p className='text-red-500 mb-4'>분석에 실패했습니다.</p><Button onClick={()=>router.push('/'+locale)}>다시 시도</Button></div></main>);
  if(!result)return null;
  const tA=result.score_tech??0,tB=result.score_ai_total??0,gap=calcGap(tA,tB);
  const gA=getGrade(tA),gB=getGrade(tB);
  const items=result.item_results?.items??[];
  const guide=result.item_results?.guide??[];
  const aiS=result.ai_summaries??[];
  const AREAS=['봇 접근 제어','기술적 접근성','콘텐츠 구조화','AI 검색 최적화','투명성'];
  const AMAX:Record<string,number>={'봇 접근 제어':25,'기술적 접근성':25,'콘텐츠 구조화':20,'AI 검색 최적화':20,'투명성':10};
  const ASCORE:Record<string,number>={'봇 접근 제어':result.score_bot??0,'기술적 접근성':result.score_access??0,'콘텐츠 구조화':result.score_structure??0,'AI 검색 최적화':result.score_aiseo??0,'투명성':result.score_transparency??0};
  return(
    <main className='min-h-screen bg-gray-50 pb-24'>
      <header className='bg-white border-b border-gray-100 px-4 py-4 sticky top-0 z-10'>
        <div className='max-w-3xl mx-auto flex items-center justify-between'>
          <button onClick={()=>router.push('/'+locale)} className='text-gray-500 text-sm'>← 홈</button>
          <span className='font-semibold text-gray-900'>분석 결과</span>
          <button onClick={()=>navigator.clipboard.writeText(window.location.href)} aria-label='공유'><Copy className='w-4 h-4 text-gray-500'/></button>
        </div>
      </header>
      <div className='max-w-3xl mx-auto px-4 py-6 space-y-4'>
        <p className='text-gray-500 text-sm truncate'>{result.url}</p>
        {gap>=30&&(<div className='bg-red-50 border border-red-200 rounded-2xl p-4'><p className='text-red-700 font-semibold text-sm'>⚠️ 기술 점수({tA})와 AI 이해도({tB})의 차이가 {gap}점입니다.</p><p className='text-red-600 text-sm mt-1'>콘텐츠 구조 문제가 의심됩니다. 아래 개선 가이드를 확인하세요.</p></div>)}
        {gap>=15&&gap<30&&(<div className='bg-yellow-50 border border-yellow-200 rounded-2xl p-4'><p className='text-yellow-700 text-sm'>⚠️ AI 이해도를 높이면 더 많이 인용될 수 있습니다.</p></div>)}
        <div className='grid grid-cols-2 gap-3'>
          {[{label:'기술 점수 (Track A)',score:tA,grade:gA},{label:'AI 이해도 (Track B)',score:tB,grade:gB}].map(({label,score,grade})=>(
            <div key={label} className='bg-white rounded-2xl p-5 shadow-sm text-center'>
              <p className='text-xs text-gray-500 mb-3'>{label}</p>
              <div className='w-20 h-20 rounded-full border-4 flex items-center justify-center mx-auto mb-3' style={{borderColor:getGradeColor(grade)}}>
                <span className='text-2xl font-bold' style={{color:getGradeColor(grade)}}>{score}</span>
              </div>
              <span className='text-xs font-medium' style={{color:getGradeColor(grade)}}>{getGradeLabel(grade)}</span>
            </div>
          ))}
        </div>
        {aiS.length>0&&(<div className='bg-white rounded-2xl p-5 shadow-sm'><h3 className='font-semibold text-gray-900 mb-4'>AI 요약 비교</h3>{aiS.map((s:any)=>(<div key={s.ai} className='border border-gray-100 rounded-xl p-4'><div className='flex items-center gap-2 mb-3'><span className='text-sm font-semibold'>Claude</span><span className='text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full'>{s.score}점</span></div><p className='text-sm text-gray-700 mb-3'>{s.summary}</p><div className='text-xs text-gray-500'>{Object.entries(s.found as Record<string,string|null>).filter(([,v])=>v).map(([k,v])=>(<p key={k}>✅ {k}: {v}</p>))}{s.missing?.length>0&&<><p className='font-medium mt-2 mb-1'>누락:</p>{s.missing.map((m:string)=><p key={m}>❌ {m}</p>)}</>}</div></div>))}</div>)}
        <div className='bg-white rounded-2xl p-5 shadow-sm'><h3 className='font-semibold text-gray-900 mb-4'>영역별 점수</h3><div className='space-y-3'>{AREAS.map(area=>{const sc=ASCORE[area]??0,mx=AMAX[area]??25,pct=Math.round((sc/mx)*100),ai=items.filter((i:any)=>i.area===area),isEx=expanded.has(area);return(<div key={area}><button onClick={()=>toggle(area)} className='w-full text-left'><div className='flex items-center justify-between mb-1'><span className='text-sm font-medium text-gray-700'>{area}</span><div className='flex items-center gap-2'><span className='text-sm font-bold text-gray-900'>{sc}/{mx}</span>{isEx?<ChevronUp className='w-4 h-4 text-gray-400'/>:<ChevronDown className='w-4 h-4 text-gray-400'/>}</div></div><div className='w-full bg-gray-100 rounded-full h-2'><div className='h-2 rounded-full' style={{width:pct+'%',backgroundColor:pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444'}}/></div></button>{isEx&&(<div className='mt-2 space-y-2 pl-2'>{ai.map((item:any)=>(<div key={item.id} className='flex items-start gap-2 text-sm'><span>{item.status==='pass'?'✅':item.status==='partial'?'⚠️':item.status==='unknown'?'❓':'❌'}</span><div><span className='text-gray-700'>{item.name}</span><span className='text-gray-400 ml-1'>({item.points}/{item.maxPoints}점)</span>{item.detail&&<p className='text-gray-500 text-xs mt-0.5'>{item.detail}</p>}</div></div>))}</div>)}</div>);})}</div></div>
        {guide.length>0&&(<div className='bg-white rounded-2xl p-5 shadow-sm'><h3 className='font-semibold text-gray-900 mb-4'>개선 가이드</h3><div className='space-y-4'>{guide.slice(0,3).map((g:any)=>(<div key={g.id} className='border border-gray-100 rounded-xl p-4'><div className='flex items-start justify-between mb-2'><h4 className='text-sm font-semibold text-gray-900'>{g.title}</h4><span className='text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full ml-2'>+{g.points}점</span></div><p className='text-sm text-gray-600 mb-3'>{g.description}</p>{g.code&&(<div className='relative'><pre className='bg-gray-50 rounded-lg p-3 text-xs overflow-x-auto text-gray-800'>{g.code}</pre><button onClick={()=>copyCode(g.code,g.id)} className='absolute top-2 right-2 bg-white border border-gray-200 rounded px-2 py-1 text-xs'>{copied===g.id?'복사됨!':'복사'}</button></div>)}</div>))}{guide.length>3&&(<div className='text-center py-4 bg-gray-50 rounded-xl'><p className='text-sm text-gray-500 mb-2'>+ {guide.length-3}개 추가 가이드</p><Button variant='outline' size='sm' onClick={()=>router.push('/'+locale+'/signup')}>Starter로 업그레이드하여 전체 보기</Button></div>)}</div></div>)}
        <div className='flex gap-3'>
          <Button variant='outline' className='flex-1' onClick={()=>router.push('/'+locale)}><RefreshCw className='w-4 h-4 mr-2'/>재측정</Button>
          <Button variant='outline' className='flex-1' onClick={()=>navigator.clipboard.writeText(window.location.href)}><Copy className='w-4 h-4 mr-2'/>링크 복사</Button>
        </div>
      </div>
    </main>
  );
}