import { readFileSync, writeFileSync } from 'node:fs'
const appId=process.env.WECHAT_APP_ID
if (!appId || !/^wx[0-9a-f]{16}$/i.test(appId)) throw new Error('WECHAT_APP_ID must be a valid WeChat AppID')
const path=new URL('../apps/miniapp/dist/project.config.json',import.meta.url)
const config=JSON.parse(readFileSync(path,'utf8'))
config.appid=appId
config.setting={...config.setting,urlCheck:true}
writeFileSync(path,JSON.stringify(config,null,2)+'\n')
