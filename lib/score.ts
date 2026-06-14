export type Grade='ai-ready'|'optimizing'|'needs-work'|'at-risk'|'invisible';
export function getGrade(s:number):Grade{if(s>=85)return 'ai-ready';if(s>=65)return 'optimizing';if(s>=45)return 'needs-work';if(s>=25)return 'at-risk';return 'invisible';}
export function getGradeLabel(g:Grade):string{return{'ai-ready':'⭐ AI-Ready','optimizing':'🔵 Optimizing','needs-work':'🟡 Needs Work','at-risk':'🟠 At Risk','invisible':'🔴 Invisible'}[g];}
export function getGradeColor(g:Grade):string{return{'ai-ready':'#10B981','optimizing':'#3B82F6','needs-work':'#F59E0B','at-risk':'#F97316','invisible':'#EF4444'}[g];}
export function calcGap(a:number,b:number):number{return Math.max(0,a-b);}
export function calcTrackBScore(found:Record<string,string|null>,canRecommend:boolean):number{const n=Object.values(found).filter(v=>v!==null).length;return Math.round((n/5)*80)+(canRecommend?20:0);}
