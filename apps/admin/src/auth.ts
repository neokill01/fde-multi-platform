import { UserManager, WebStorageStateStore } from 'oidc-client-ts'

export const productionAuth = import.meta.env.VITE_AUTH_MODE === 'oidc'
let manager: UserManager | undefined
export let authError = ''
function oidc() {
  if (!manager) {
    const authority=import.meta.env.VITE_OIDC_AUTHORITY
    const clientId=import.meta.env.VITE_OIDC_CLIENT_ID
    if (!authority || !clientId) throw new Error('登录服务尚未配置')
    manager=new UserManager({
      authority, client_id:clientId, redirect_uri:window.location.origin+'/auth/callback',
      post_logout_redirect_uri:window.location.origin+'/#login',
      response_type:'code', scope:import.meta.env.VITE_OIDC_SCOPE || 'openid profile platform.read platform.write',
      userStore:new WebStorageStateStore({store:window.sessionStorage}), automaticSilentRenew:false
    })
  }
  return manager
}
export async function initializeAuth() {
  if (!productionAuth) return
  if (window.location.pathname==='/auth/callback') {
    try {
      await oidc().signinRedirectCallback()
      window.history.replaceState({},'', '/#home')
    } catch {
      authError='登录失败，请重新登录'
      window.history.replaceState({},'', '/#login')
    }
  } else if (!window.location.hash) {
    try {
      const user=await oidc().getUser()
      if (user && !user.expired) window.history.replaceState({},'', '/#home')
    } catch { authError='登录服务尚未配置' }
  }
}
export async function accessToken() {
  if (!productionAuth) return ''
  const user=await oidc().getUser()
  if (!user || user.expired) throw new Error('登录已过期，请重新登录')
  return user.access_token
}
export async function signIn() {
  await oidc().signinRedirect()
}
export async function signOut() {
  if (productionAuth) await oidc().removeUser()
  window.location.href='/#login'
  window.location.reload()
}
