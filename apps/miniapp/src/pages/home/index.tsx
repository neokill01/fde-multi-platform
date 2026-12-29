import React, { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import Button from '@taroify/core/button'
import Cell from '@taroify/core/cell'
import ConfigProvider from '@taroify/core/config-provider'
import Empty from '@taroify/core/empty'
import Search from '@taroify/core/search'
import Skeleton from '@taroify/core/skeleton'
import Tabbar from '@taroify/core/tabbar'
import Tag from '@taroify/core/tag'
import '@taroify/core/styles/index.css'
import '@taroify/core/button/index.css'
import '@taroify/core/cell/index.css'
import '@taroify/core/empty/index.css'
import '@taroify/core/fixed-view/index.css'
import '@taroify/core/safe-area/index.css'
import '@taroify/core/search/index.css'
import '@taroify/core/skeleton/index.css'
import '@taroify/core/tabbar/index.css'
import '@taroify/core/tag/index.css'
import './index.less'
import { clearMiniAccessToken, miniAccessToken } from '../../auth'
import { createClient } from '@fde/api-client'
import type { Department, DepartmentDetail, Employee, Page, Organization, User } from '@fde/types'
import homeBlue from '../../assets/home-blue.png'
import homeSlate from '../../assets/home-slate.png'
import orgBlue from '../../assets/org-blue.png'
import orgSlate from '../../assets/org-slate.png'
import peopleBlue from '../../assets/people-blue.png'
import peopleSlate from '../../assets/people-slate.png'
import userBlue from '../../assets/user-blue.png'
import userSlate from '../../assets/user-slate.png'
import arrowSlate from '../../assets/arrow-slate.png'
import backBlue from '../../assets/back-blue.png'
import searchSlate from '../../assets/search-slate.png'
import brandWhite from '../../assets/brand-white.png'

const api=createClient(__FDE_API_BASE__,async url=>{
  const token=await miniAccessToken()
  const result=await Taro.request({url,header:token?{Authorization:'Bearer '+token}:{}})
  if(result.statusCode>=400) throw new Error('请求失败，请检查服务连接')
  return result.data
})
type Screen='login'|'home'|'tree'|'employees'|'profile'|'department'|'employee'
type Tab='home'|'tree'|'employees'|'profile'
const tabs: {id:Tab;label:string;active:string;inactive:string}[]=[
  {id:'home',label:'工作台',active:homeBlue,inactive:homeSlate},
  {id:'tree',label:'组织',active:orgBlue,inactive:orgSlate},
  {id:'employees',label:'人员',active:peopleBlue,inactive:peopleSlate},
  {id:'profile',label:'我的',active:userBlue,inactive:userSlate}
]
const theme={primaryColor:'#205fcd',textColor:'#18263e',textColor2:'#52647c',textColor3:'#64748b',
  backgroundColor:'#f5f7fb',backgroundColor2:'#ffffff',borderColor:'#e0e6ef',successColor:'#18744c'}
function Icon({src,small=false}:{src:string;small?:boolean}) {
  return <Image className={small?'icon icon-small':'icon'} src={src} mode="aspectFit"/>
}
function Status({status}:{status:string}) {
  return <Tag color={status==='ACTIVE'?'success':'default'} variant="outlined" shape="rounded" size="small">{status==='ACTIVE'?'在职':'停用'}</Tag>
}
function countDepartments(nodes:Department[]):number { return nodes.reduce((n,d)=>n+1+countDepartments(d.children),0) }
export default function Home() {
  const [screen,setScreen]=useState<Screen>('login')
  const [content,setContent]=useState<{key:string;value:unknown}|null>(null)
  const [error,setError]=useState('')
  const [id,setId]=useState(1)
  const [search,setSearch]=useState('')
  const [status,setStatus]=useState('')
  const [page,setPage]=useState(1)
  const [retry,setRetry]=useState(0)
  const [loginError,setLoginError]=useState('')
  const [loggingIn,setLoggingIn]=useState(false)
  const [history,setHistory]=useState<{screen:Screen;id:number}[]>([])
  const requestKey=JSON.stringify([screen,id,page,search,status,retry])
  useEffect(()=>{
    let active=true
    setContent(null);setError('')
    const request=screen==='home'?Promise.all([api.organization(),api.me(),api.tree(),api.employees(1,1)]):screen==='tree'?api.tree():screen==='employees'?api.employees(page,20,search,status):screen==='profile'?api.me():screen==='department'?api.department(id):screen==='employee'?api.employee(id):null
    if(request) request.then(v=>{if(active)setContent({key:requestKey,value:v})}).catch((e:Error)=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[screen,id,page,search,status,retry,requestKey])
  const navigate=(next:Screen)=>{setScreen(next);Taro.pageScrollTo({scrollTop:0,duration:0}).catch(()=>{})}
  const login=async()=>{
    setLoggingIn(true);setLoginError('')
    try { await miniAccessToken(); navigate('home') }
    catch (e) { setLoginError(e instanceof Error?e.message:'登录失败') }
    finally { setLoggingIn(false) }
  }
  const selectTab=(next:Tab)=>{setHistory([]);navigate(next)}
  const detail=(kind:'department'|'employee',value:number)=>{setHistory(h=>[...h,{screen,id}]);setId(value);navigate(kind)}
  const goBack=()=>{const previous=history[history.length-1];setHistory(h=>h.slice(0,-1));if(previous){setId(previous.id);navigate(previous.screen)}else navigate('home')}
  const activeTab=screen==='department'?'tree':screen==='employee'?(history.some(h=>h.screen==='department')?'tree':'employees'):screen
  const employee=(e:Employee)=><View className="person-row" key={e.id} onClick={()=>detail('employee',e.id)}>
    <View className="person-avatar"><Text>{e.name.slice(0,1)}</Text></View>
    <View className="row-text"><Text className="row-title">{e.name}</Text><Text className="row-caption">{e.departmentName} · {e.position}</Text></View>
    <Status status={e.status}/><Icon src={arrowSlate} small/>
  </View>
  const tree=(nodes:Department[],depth=0):React.ReactNode=>nodes.map(d=><View key={d.id}>
    <Cell title={<Text className="cell-title">{d.name}</Text>} brief={depth===0?'组织节点':'部门'} icon={<Icon src={orgBlue}/>}
      rightIcon={<Icon src={arrowSlate} small/>} clickable style={{paddingLeft:32+depth*22}} onClick={()=>detail('department',d.id)}/>
    {tree(d.children,depth+1)}
  </View>)
  const renderData=()=>{
    if(error) return <View className="state-card"><Text className="state-title">连接失败</Text><Text className="row-caption">{error}</Text><Button color="primary" variant="outlined" size="small" onClick={()=>setRetry(n=>n+1)}>重试</Button></View>
    if(!content || content.key!==requestKey) return <View className="surface loading"><Skeleton title row={3}/></View>
    const data=content.value
    if(screen==='home') {
      const [org,user,departments,people]=data as [Organization,User,Department[],Page<Employee>]
      return <>
        <View className="hero-card">
          <View className="hero-decoration"/>
          <View className="hero-kicker"><View className="hero-dot"/><Text>FDE 工作空间</Text></View>
          <Text className="hero-title">欢迎回来，{user.name}</Text>
          <Text className="hero-caption">{org.name}</Text>
          <View className="hero-stats"><View><Text className="stat-value">{countDepartments(departments)}</Text><Text className="stat-label">部门</Text></View>
            <View className="stat-divider"/><View><Text className="stat-value">{people.total}</Text><Text className="stat-label">人员</Text></View></View>
        </View>
        <View className="section-heading"><Text className="section-title">快捷入口</Text><Text className="section-caption">常用功能</Text></View>
        <View className="quick-grid">{[{id:'tree' as Tab,title:'组织架构',caption:'浏览部门层级',icon:orgBlue},{id:'employees' as Tab,title:'人员管理',caption:'查询人员信息',icon:peopleBlue}].map(item=>
          <View className="quick-card" key={item.id} onClick={()=>selectTab(item.id)}><View className="quick-icon"><Icon src={item.icon}/></View><Text className="quick-title">{item.title}</Text><Text className="row-caption">{item.caption}</Text></View>)}</View>
        <View className="section-heading"><Text className="section-title">工作空间</Text></View>
        <View className="surface"><Cell title={<Text className="cell-title">{org.name}</Text>} brief="当前组织" icon={<Icon src={orgBlue}/>} /></View>
      </>
    }
    if(screen==='tree') return <View className="surface">{(data as Department[]).length?tree(data as Department[]):<Empty><Empty.Description>暂无部门</Empty.Description></Empty>}</View>
    if(screen==='employees') {
      const result=data as Page<Employee>
      return <><View className="surface people-list">{result.records.length?result.records.map(employee):<Empty><Empty.Description>暂无人员</Empty.Description></Empty>}</View>
        <View className="pagination"><Text className="row-caption">第 {page} 页 · 共 {result.total} 人</Text><View className="page-buttons">
          <Button size="small" variant="outlined" disabled={page===1} onClick={()=>setPage(page-1)}>上一页</Button>
          <Button size="small" variant="outlined" disabled={page*20>=result.total} onClick={()=>setPage(page+1)}>下一页</Button></View></View></>
    }
    if(screen==='department') {
      const d=data as DepartmentDetail
      return <><View className="surface"><Cell title={d.name} brief="部门信息" icon={<Icon src={orgBlue}/>} /></View>
        <View className="section-heading"><Text className="section-title">部门人员</Text></View>
        <View className="surface people-list">{d.members.length?d.members.map(employee):<Empty><Empty.Description>暂无人员</Empty.Description></Empty>}</View></>
    }
    if(screen==='employee') {
      const e=data as Employee
      return <><View className="profile-card"><View className="profile-avatar"><Text>{e.name.slice(0,1)}</Text></View><Text className="profile-name">{e.name}</Text><Status status={e.status}/></View>
        <View className="surface"><Cell title="所属部门" extra={e.departmentName}/><Cell title="岗位" extra={e.position}/><Cell title="人员编号" extra={String(e.id)}/></View></>
    }
    if(screen==='profile') {
      const user=data as User
      return <><View className="profile-card"><View className="profile-avatar"><Text>{user.name.slice(0,1)}</Text></View><Text className="profile-name">{user.name}</Text><Text className="row-caption">当前工作空间成员</Text></View>
        <Button block variant="outlined" onClick={()=>{clearMiniAccessToken();setSearch('');setStatus('');setPage(1);navigate('login')}}>退出工作台</Button></>
    }
  }
  const headings:Record<Screen,[string,string]>={login:['进入工作空间','组织与人员管理'],home:['工作台','组织概况与常用功能'],tree:['组织架构','浏览组织层级与部门'],employees:['人员管理','查询人员与所属部门'],profile:['个人中心','查看当前账户'],department:['部门详情','查看部门及成员'],employee:['人员详情','查看人员基本信息']}
  return <ConfigProvider theme={theme}><View className={'app-page'+(screen==='login'?' login-screen':'')}>
    {screen==='login'?<View className="login-card"><View className="login-mark"><Icon src={brandWhite}/></View>
      <Text className="login-brand">FDE</Text><Text className="login-title">进入工作空间</Text><Text className="login-caption">查看组织架构与人员信息</Text>
      {loginError&&<Text className="login-caption">{loginError}</Text>}
      <Button block color="primary" size="large" loading={loggingIn} onClick={()=>void login()}>{__FDE_AUTH_MODE__==='wechat'?'微信登录':'进入工作台'}</Button></View>:
    <><View className="page-content">
      {(screen==='department'||screen==='employee')&&<View className="back-link" onClick={goBack}><Icon src={backBlue} small/><Text>返回</Text></View>}
      <View className="page-heading"><Text className="page-eyebrow">FDE WORKSPACE</Text><Text className="page-title">{headings[screen][0]}</Text><Text className="page-caption">{headings[screen][1]}</Text></View>
      {screen==='employees'&&<View className="search-area"><Search value={search} placeholder="搜索姓名" icon={<Icon src={searchSlate} small/>} clearable={false}
        onChange={e=>{setSearch(e.detail.value);setPage(1)}}/><View className="filter-line"><Button size="small" color={status?'primary':'default'} variant={status?'contained':'outlined'} onClick={()=>{setStatus(status?'':'ACTIVE');setPage(1)}}>{status?'仅在职 · 已选':'仅在职'}</Button></View></View>}
      {renderData()}
    </View>
    <Tabbar fixed bordered value={activeTab} onChange={(v:Tab)=>selectTab(v)} safeArea="bottom">
      {tabs.map(t=><Tabbar.TabItem key={t.id} value={t.id} icon={<Icon src={activeTab===t.id?t.active:t.inactive}/>}>{t.label}</Tabbar.TabItem>)}
    </Tabbar></>}
  </View></ConfigProvider>
}
