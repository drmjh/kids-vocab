import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // APK 등 로컬 파일 시스템에서 실행될 때 리소스를 찾을 수 있도록 상대 경로 설정
  base: './', 
})