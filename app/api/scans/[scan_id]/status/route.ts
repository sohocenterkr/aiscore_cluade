import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
export async function GET(_req:NextRequest,{params}:{params:Promise<{scan_id:string}>}){
  const {scan_id}=await params;
  const {data,error}=await createServiceClient().from('scans').select('id,status').eq('id',scan_id).single();
  if(error||!data)return NextResponse.json({error:'NOT_FOUND'},{status:404});
  return NextResponse.json({scan_id:data.id,status:data.status});
}