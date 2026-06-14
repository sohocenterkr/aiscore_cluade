-- SiteAI Score Supabase 초기 스키마
-- Supabase SQL Editor에서 실행하세요
CREATE TABLE IF NOT EXISTS users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),email TEXT UNIQUE NOT NULL,name TEXT,plan TEXT DEFAULT 'free',user_type TEXT DEFAULT 'user',status TEXT DEFAULT 'active',login_count INTEGER DEFAULT 0,last_login_at TIMESTAMP WITH TIME ZONE,created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());
CREATE TABLE IF NOT EXISTS scans (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),user_id UUID REFERENCES users(id) ON DELETE CASCADE,url TEXT NOT NULL,status TEXT DEFAULT 'pending',score_tech INTEGER,score_bot INTEGER,score_access INTEGER,score_structure INTEGER,score_aiseo INTEGER,score_transparency INTEGER,score_ai_total INTEGER,score_ai_chatgpt INTEGER,score_ai_claude INTEGER,score_ai_gemini INTEGER,ai_summaries JSONB,item_results JSONB,created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());
CREATE TABLE IF NOT EXISTS daily_usage (session_id TEXT NOT NULL,date DATE NOT NULL,count INTEGER DEFAULT 0,PRIMARY KEY (session_id, date));
CREATE TABLE IF NOT EXISTS notices (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),title TEXT NOT NULL,content TEXT NOT NULL,image_url TEXT,start_date DATE,end_date DATE,created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());
CREATE TABLE IF NOT EXISTS partners (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),user_id UUID REFERENCES users(id) ON DELETE CASCADE,company_name TEXT NOT NULL,contact_email TEXT NOT NULL,tier TEXT DEFAULT 'silver',api_key TEXT UNIQUE NOT NULL,webhook_url TEXT,monthly_quota INTEGER DEFAULT 30,used_quota INTEGER DEFAULT 0,quota_reset DATE,status TEXT DEFAULT 'active',created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());
CREATE TABLE IF NOT EXISTS lead_requests (id UUID PRIMARY KEY DEFAULT gen_random_uuid(),user_id UUID REFERENCES users(id) ON DELETE SET NULL,partner_id UUID REFERENCES partners(id),scan_id UUID REFERENCES scans(id),name TEXT NOT NULL,email TEXT NOT NULL,message TEXT,status TEXT DEFAULT 'pending',created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());
CREATE OR REPLACE FUNCTION increment_daily_usage(p_session_id TEXT,p_date DATE) RETURNS void AS $$ BEGIN INSERT INTO daily_usage(session_id,date,count) VALUES(p_session_id,p_date,1) ON CONFLICT(session_id,date) DO UPDATE SET count=daily_usage.count+1; END; $$ LANGUAGE plpgsql;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY service_only_scans ON scans USING (false);
CREATE POLICY service_only_users ON users USING (false);
CREATE POLICY service_only_usage ON daily_usage USING (false);
CREATE POLICY public_read_notices ON notices FOR SELECT USING (true);