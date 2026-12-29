import Taro from '@tarojs/taro'

let token=''
let expiresAt=0
let pending:Promise<string>|null=null
export async function miniAccessToken():Promise<string> {
  if (__FDE_AUTH_MODE__!=='wechat') return ''
  if (token && Date.now()<expiresAt) return token
  if (!pending) {
    pending=(async()=>{
      const login=await Taro.login()
      if (!login.code) throw new Error('微信登录失败')
      const response=await Taro.request<{success:boolean;message:string;data:{accessToken:string;expiresIn:number}}>({
        url:__FDE_API_BASE__+'/api/v1/auth/wechat',method:'POST',data:{code:login.code}
      })
      if (response.statusCode!==200 || !response.data.success) throw new Error('登录失败或账号尚未开通')
      token=response.data.data.accessToken
      expiresAt=Date.now()+(response.data.data.expiresIn-30)*1000
      return token
    })().finally(()=>{pending=null})
  }
  return pending
}
export function clearMiniAccessToken() { token=''; expiresAt=0 }
