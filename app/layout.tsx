import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'SiteAI Score — AEO 진단 플랫폼',description:'ChatGPT·Claude·Gemini가 내 사이트를 얼마나 잘 읽고 인용하는지 점수로 확인하세요'};
export default function RootLayout({children}:{children:React.ReactNode}){
  return(<html><body>{children}</body></html>);
}