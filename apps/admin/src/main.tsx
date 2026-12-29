import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowLeft, ArrowRight, Building2, ChevronRight, CircleUserRound, ClipboardList, LayoutDashboard, Layers3, LogOut, Network, Search, ShieldCheck, Users } from 'lucide-react'
import { createClient } from '@fde/api-client'
import type { Department, Employee, Organization, Page, User } from '@fde/types'
import { Button } from './components/ui/button'
import { Card } from './components/ui/card'
import { Badge } from './components/ui/badge'
import { Input } from './components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table'
import { Skeleton } from './components/ui/skeleton'
import { Alert } from './components/ui/alert'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel } from './components/ui/dropdown-menu'
import './style.css'
import { accessToken, authError, initializeAuth, productionAuth, signIn, signOut } from './auth'

const api = createClient(import.meta.env.VITE_API_BASE || '', async url => {
  const token=await accessToken()
  const response = await fetch(url,{headers:token?{Authorization:'Bearer '+token}:{}})
  const body = await response.json().catch(()=>({message:response.status===401?'请重新登录':'请求失败'}))
  if (!response.ok) throw new Error(body.message || '请求失败，请检查服务连接')
  return body
})
const navigation = [
  { route: 'home', label: '工作台', icon: LayoutDashboard },
  { route: 'directory', label: '组织架构', icon: Network },
  { route: 'employees', label: '人员管理', icon: Users },
  { route: 'api', label: '服务状态', icon: Activity }
]
const titles: Record<string,string> = { home:'工作台', directory:'组织架构', employees:'人员管理', api:'服务状态' }
const descriptions: Record<string,string> = {
  home:'查看组织概况，快速进入常用管理功能。',
  directory:'浏览组织层级与部门信息。',
  employees:'查询人员信息与所属部门。',
  api:'查看当前接口服务的连接状态。'
}
function Brand() {
  return <div className="brand"><div className="brand-mark"><Layers3 size={25} strokeWidth={2.2}/></div><div className="brand-text"><div className="brand-name">FDE</div><div className="brand-caption">管理控制台</div></div></div>
}
function Status({status}:{status:string}) {
  return <Badge className={status==='ACTIVE'?'status-active':'status-inactive'}>{status==='ACTIVE'?'在职':'停用'}</Badge>
}
function PeopleTable({people}:{people:Employee[]}) {
  return <div className="table-wrap"><Table className="data-table"><TableHeader><TableRow><TableHead>姓名</TableHead><TableHead>部门</TableHead><TableHead>岗位</TableHead><TableHead>状态</TableHead><TableHead><span className="sr-only">查看</span></TableHead></TableRow></TableHeader><TableBody>
    {people.map(e=><TableRow key={e.id}><TableCell><a className="person-link" href={'#employee/'+e.id}><span className="person-initial">{e.name.slice(0,1)}</span>{e.name}</a></TableCell><TableCell>{e.departmentName}</TableCell><TableCell>{e.position}</TableCell><TableCell><Status status={e.status}/></TableCell><TableCell><Button asChild variant="ghost" size="icon-sm"><a href={'#employee/'+e.id} aria-label={'查看'+e.name}><ChevronRight/></a></Button></TableCell></TableRow>)}
  </TableBody></Table>{!people.length&&<div className="state-box">暂无人员记录</div>}</div>
}
function countDepartments(nodes:Department[]):number { return nodes.reduce((n,d)=>n+1+countDepartments(d.children),0) }
function App() {
  const [route,setRoute]=useState(location.hash.slice(1)||'login')
  const [result,setData]=useState<{key:string;value:unknown}|null>(null)
  const [error,setError]=useState('')
  const [search,setSearch]=useState('')
  const [page,setPage]=useState(1)
  const [user,setUser]=useState<User|null>(null)
  const [retry,setRetry]=useState(0)
  const [loginError,setLoginError]=useState(authError)
  const handleSignIn=()=>{void signIn().catch(()=>setLoginError('无法连接登录服务，请检查配置'))}
  const requestKey=JSON.stringify([route,page,search,retry])
  useEffect(()=>{const listener=()=>setRoute(location.hash.slice(1)||'login');window.addEventListener('hashchange',listener);return ()=>window.removeEventListener('hashchange',listener)},[])
  useEffect(()=>{let active=true;api.me().then(v=>{if(active)setUser(v)}).catch(()=>{});return ()=>{active=false}},[])
  useEffect(()=>{
    let active=true
    setData(null);setError('')
    const request=route==='home'?Promise.all([api.organization(),api.tree(),api.employees(1,5)]):route==='directory'?api.tree():route==='employees'?api.employees(page,20,search):route==='api'?api.health():route.startsWith('employee/')?api.employee(Number(route.split('/')[1])):null
    if(request) request.then(value=>{if(active)setData({key:requestKey,value})}).catch((e:Error)=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[route,page,search,requestKey])
  const tree=(nodes:Department[],depth=0):React.ReactNode=>nodes.map(d=><React.Fragment key={d.id}><div className="tree-row" style={{paddingLeft:22+depth*25}}><Building2 size={18}/><strong>{d.name}</strong><Badge variant="secondary">{depth===0?'组织':'部门'}</Badge></div>{tree(d.children,depth+1)}</React.Fragment>)
  const panelHead=(title:string,caption:string,action?:React.ReactNode)=><div className="panel-head"><div><div className="panel-title">{title}</div><div className="panel-caption">{caption}</div></div>{action}</div>
  const renderData=()=>{
    if(error) return <Alert className="state-box" role="alert">{error} <Button variant="outline" size="sm" onClick={()=>setRetry(n=>n+1)}>重试</Button></Alert>
    if(!result||result.key!==requestKey) return <Card className="panel state-box"><Skeleton className="h-5 w-40"/><Skeleton className="h-20 w-full"/></Card>
    const data=result.value
    if(route==='home') {
      const [org,departments,people]=data as [Organization,Department[],Page<Employee>]
      const metrics=[{label:'组织名称',value:org.name,note:'当前组织',icon:Building2},{label:'部门数量',value:countDepartments(departments),note:'组织架构内部门',icon:Network},{label:'人员总数',value:people.total,note:'人员目录记录',icon:Users}]
      return <><div className="hero"><div><div className="hero-kicker"><ShieldCheck size={16}/> FDE 工作空间</div><h2>欢迎回来，{user?.name||'管理员'}</h2><p>在这里掌握组织信息，连接日常管理工作。</p></div></div>
        <div className="metrics">{metrics.map(({label,value,note,icon:Icon})=><Card key={label} className="metric"><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={19}/></span></div><div className="metric-value" style={typeof value==='string'?{fontSize:20}:undefined}>{value}</div><div className="metric-note">{note}</div></Card>)}</div>
        <Card className="panel">{panelHead('人员概览','人员目录中的前 5 条记录',<Button asChild variant="outline" size="sm"><a href="#employees">查看人员 <ArrowRight/></a></Button>)}<PeopleTable people={people.records}/></Card></>
    }
    if(route==='directory') return <Card className="panel">{panelHead('组织层级','当前组织的部门结构')}{(data as Department[]).length?tree(data as Department[]):<div className="state-box">暂无部门</div>}</Card>
    if(route==='employees') {
      const p=data as Page<Employee>
      return <Card className="panel">{panelHead('人员目录','按姓名搜索人员')}<PeopleTable people={p.records}/><div className="panel-footer"><span>共 {p.total} 人 · 第 {page} 页</span><div className="toolbar"><Button variant="outline" size="sm" disabled={page===1} onClick={()=>setPage(page-1)}>上一页</Button><Button variant="outline" size="sm" disabled={page*20>=p.total} onClick={()=>setPage(page+1)}>下一页</Button></div></div></Card>
    }
    if(route.startsWith('employee/')) {
      const e=data as Employee
      return <Card className="panel">{panelHead(e.name,'人员基本信息',<Status status={e.status}/>)}<div className="detail-grid">{[['姓名',e.name],['所属部门',e.departmentName],['岗位',e.position],['人员编号',e.id]].map(([k,v])=><div key={k}><div className="detail-label">{k}</div><div className="detail-value">{v}</div></div>)}</div></Card>
    }
    if(route==='api') return <Card className="panel">{panelHead('接口连接','当前服务健康检查结果')}<div className="detail-grid"><div><div className="detail-label">服务状态</div><Badge className="status-active">{String((data as {status:string}).status)}</Badge></div><div><div className="detail-label">接口版本</div><div className="detail-value">v1</div></div></div></Card>
    return <div className="state-box">页面不存在。<a href="#home">返回工作台</a></div>
  }
  if(route==='login') return <div className="login-page"><Card className="login-card"><div className="login-art"><Layers3 size={44}/></div><Brand/><div><h1>进入管理控制台</h1><p className="subtitle">{productionAuth?'使用组织账户安全登录。':'使用演示工作空间，查看组织与人员信息。'}</p></div>{loginError&&<Alert role="alert">{loginError}</Alert>}{productionAuth?<Button size="lg" onClick={handleSignIn}>安全登录 <ArrowRight/></Button>:<Button asChild size="lg"><a href="#home">进入工作台 <ArrowRight/></a></Button>}</Card></div>
  if (productionAuth && route!=='login' && error==='登录已过期，请重新登录') return <div className="login-page"><Card className="login-card"><Brand/><p>{error}</p><Button onClick={handleSignIn}>重新登录</Button></Card></div>
  const current=route.startsWith('employee/')?'employees':route
  const title=titles[route]||'人员详情'
  return <div className="shell"><aside className="sidebar"><Brand/><div className="nav-label">工作空间</div><nav className="nav-list" aria-label="主导航">{navigation.map(({route:r,label,icon:Icon})=><a key={r} href={'#'+r} aria-label={label} className={'nav-link'+(current===r?' active':'')} aria-current={current===r?'page':undefined}><Icon size={19}/><span>{label}</span></a>)}</nav>
    <div className="sidebar-foot"><div className="workspace-label">当前环境</div><div className="workspace-name"><span className="workspace-dot"/>{productionAuth?'组织工作空间':'演示工作空间'}</div><Button variant="ghost" size="sm" className="mt-3" onClick={()=>void signOut()}><LogOut/>退出工作台</Button></div></aside>
    <div className="main-area"><header className="topbar"><div className="crumb"><span>管理控制台</span><ChevronRight size={15}/><strong>{title}</strong></div><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="account" aria-label="账户菜单"><span>{user?.name||'管理员'}</span><div className="initial size-9 rounded-full"><CircleUserRound size={21}/></div></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>{productionAuth?'组织工作空间':'演示工作空间'}</DropdownMenuLabel><DropdownMenuItem onSelect={()=>void signOut()}><LogOut size={16}/>退出工作台</DropdownMenuItem></DropdownMenuContent></DropdownMenu></header>
      <main className="content"><div className="page-heading"><div className="eyebrow">FDE WORKSPACE</div><h1>{title}</h1><p className="subtitle">{descriptions[route]||'查看人员的基本信息。'}</p></div>
        {route==='employees'&&<div className="search-field mb-4"><Search size={16}/><Input aria-label="搜索姓名" placeholder="搜索姓名" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div>}{route.startsWith('employee/')&&<Button asChild variant="outline" size="sm" className="mb-4"><a href="#employees"><ArrowLeft/>返回人员管理</a></Button>}{renderData()}
        <div className="mt-7 flex items-center gap-2 text-xs text-muted-foreground"><ClipboardList size={14}/> FDE 管理控制台</div>
      </main></div></div>
}
void initializeAuth().finally(()=>createRoot(document.getElementById('root')!).render(<App/>))
