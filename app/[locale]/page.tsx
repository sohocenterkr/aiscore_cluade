'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Zap, FileText, Users } from 'lucide-react';
export default function LandingPage(){
  const router=useRouter();
  const params=useParams();
  const locale=params.locale as string;
  const [url,setUrl]=useState('');
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(false);
  useEffect(()=>{
    if(!document.cookie.includes('aiscore_session')){
      const id=crypto.randomUUID();
      document.cookie='aiscore_session='+id+'; max-age=31536000; path=/';
    }
  },[]);
  async function handleAnalyze(){
    setError('');
    const t=url.trim();
    if(!t){setError('URL을 입력해주세요.');return;}
    if(!t.startsWith('http://')&&!t.startsWith('https://')){setError('올바른 URL 형식이 아닙니다 (예: https://example.com)');return;}
    setLoading(true);
    try{
      const res=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:t})});
      const data=await res.json();
      if(!res.ok){
        if(data.error==='DAILY_LIMIT')setError('오늘 무료 분석 횟수를 모두 사용했습니다.');
        else if(data.error==='INVALID_URL')setError('올바른 URL 형식이 아닙니다.');
        else setError('오류가 발생했습니다. 다시 시도해주세요.');
        return;
      }
      router.push('/'+locale+'/result/'+data.scan_id);
    }catch{setError('네트워크 오류가 발생했습니다.');}
    finally{setLoading(false);}
  }
  return(
    <main className='min-h-screen bg-white'>
      <header className='border-b border-gray-100 px-4 py-4'>
        <div className='max-w-3xl mx-auto flex items-center justify-between'>
          <h1 className='text-lg font-bold text-gray-900'>SiteAI Score</h1>
          <div className='flex gap-2'>
            <Button variant='ghost' size='sm' onClick={()=>router.push('/'+locale+'/login')}>로그인</Button>
            <Button size='sm' onClick={()=>router.push('/'+locale+'/signup')}>회원가입</Button>
          </div>
        </div>
      </header>
      <section className='px-4 pt-16 pb-12 text-center'>
        <div className='max-w-2xl mx-auto'>
          <h2 className='text-3xl font-bold text-gray-900 leading-tight mb-4'>AI가 내 사이트를 얼마나 잘<br />읽고 인용하는지 점수로 확인하세요</h2>
          <p className='text-gray-500 text-base mb-8'>ChatGPT·Claude·Gemini가 내 사이트를 얼마나 이해하는지 30초 만에 진단합니다</p>
          <div className='flex flex-col gap-3 max-w-xl mx-auto'>
            <input type='url' value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAnalyze()} placeholder='https://yoursite.com' className='w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500' />
            {error&&<p className='text-red-500 text-sm text-left' role='alert'>{error}</p>}
            <Button size='lg' className='w-full py-3 text-base' onClick={handleAnalyze} disabled={loading}>
              {loading?(<span className='flex items-center gap-2'><span className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'/>분석 준비 중...</span>):'분석 시작'}
            </Button>
            <p className='text-gray-400 text-sm'>비로그인 일 3회 무료 · 로그인 시 일 10회</p>
          </div>
        </div>
      </section>
      <section className='px-4 py-12 bg-gray-50'>
        <div className='max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6'>
          {[{icon:Zap,title:'정밀 진단',desc:'기술 점수 + AI 이해도를 동시에 측정'},{icon:FileText,title:'개선 가이드',desc:'복붙 가능한 코드로 즉시 수정'},{icon:Users,title:'전문가 연결',desc:'파트너 에이전시와 바로 연결'}].map(({icon:Icon,title,desc})=>(
            <div key={title} className='bg-white rounded-2xl p-6 shadow-sm text-center'>
              <div className='w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-4'><Icon className='w-6 h-6 text-blue-600'/></div>
              <h3 className='font-semibold text-gray-900 mb-2'>{title}</h3>
              <p className='text-gray-500 text-sm'>{desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className='px-4 py-12'><div className='max-w-2xl mx-auto text-center'>
        <h3 className='text-xl font-bold text-gray-900 mb-4'>AEO란 무엇인가요?</h3>
        <p className='text-gray-600 leading-relaxed'><strong>AEO(Answer Engine Optimization)</strong>는 ChatGPT, Claude, Gemini 같은 AI가 사용자 질문에 답할 때 내 사이트가 출처로 인용되도록 최적화하는 전략입니다.</p>
      </div></section>
      <nav className='fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex justify-around md:hidden z-10'>
        <button className='flex flex-col items-center gap-1 text-blue-600'><Zap className='w-5 h-5'/><span className='text-xs'>진단</span></button>
        <button className='flex flex-col items-center gap-1 text-gray-400' onClick={()=>router.push('/'+locale+'/history')}><FileText className='w-5 h-5'/><span className='text-xs'>히스토리</span></button>
        <button className='flex flex-col items-center gap-1 text-gray-400' onClick={()=>router.push('/'+locale+'/mypage')}><Users className='w-5 h-5'/><span className='text-xs'>마이페이지</span></button>
      </nav>
    </main>
  );
}