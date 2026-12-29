import path from 'node:path'
import { defineConfig } from '@tarojs/cli'
export default defineConfig({
  projectName:'fde-miniapp', date:'2026-12-29', designWidth:750,
  sourceRoot:'src', outputRoot:'dist', framework:'react', compiler:'webpack5',
  plugins:['@tarojs/plugin-framework-react','@tarojs/plugin-platform-weapp'],
  copy:{patterns:[{from:'project.config.json',to:'dist/project.config.json'}]},
  defineConstants:{__FDE_API_BASE__:JSON.stringify(process.env.TARO_APP_API_BASE || 'http://localhost:8080')}, mini:{compile:{include:[path.resolve(__dirname,'../../../packages')]}}, h5:{}
})
