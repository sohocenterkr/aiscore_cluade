export function getTodayKST():string{const now=new Date();const kst=new Date(now.getTime()+9*60*60*1000);return kst.toISOString().split('T')[0];}
export function getNowKST():Date{const now=new Date();return new Date(now.getTime()+9*60*60*1000);}
export function getKSTMidnight():Date{return new Date(getTodayKST()+'T15:00:00.000Z');}
