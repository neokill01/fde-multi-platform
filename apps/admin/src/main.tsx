import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@fde/api-client'
import type { Department, Employee, Organization, Page } from '@fde/types'
import './style.css'
const api = createClient(import.meta.env.VITE_API_BASE || '', async url => {
  const response = await fetch(url)
  const body = await response.json()
  if (!response.ok) throw new Error(body.message || '请求失败，请检查服务连接')
  return body
})
function App() {
  const [route,setRoute] = useState(location.hash.slice(1) || 'login')
  const [result,setData] = useState<{key:string;value:unknown}|null>(null)
  const [error,setError] = useState('')
  const [search,setSearch] = useState('')
  const [page,setPage] = useState(1)
  const requestKey=JSON.stringify([route,page,search])
  useEffect(()=>{const listener=()=>setRoute(location.hash.slice(1)||'login'); window.addEventListener('hashchange',listener); return ()=>window.removeEventListener('hashchange',listener)},[])
  useEffect(()=>{
    let active=true
    setData(null); setError('')
    const request=route==='directory'?api.tree():route==='employees'?api.employees(page,20,search):route==='api'?api.health():route==='home'?api.organization():route.startsWith('employee/')?api.employee(Number(route.split('/')[1])):null
    if(request) request.then(value=>{if(active)setData({key:requestKey,value})}).catch((e:Error)=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[route,page,search,requestKey])
  const tree=(nodes:Department[]):React.ReactNode=><ul>{nodes.map(d=><li key={d.id}>{d.name}{d.children.length>0&&tree(d.children)}</li>)}</ul>
  const renderData=()=>{
    if(error) return <p role="alert">{error}</p>
    if(!result || result.key!==requestKey) return <p>加载中…</p>
    const data=result.value
    if(route==='home') return <p>{(data as Organization).name}</p>
    if(route==='directory') return tree(data as Department[])
    if(route==='employees') {const p=data as Page<Employee>;return <><table><thead><tr><th>姓名</th><th>部门</th><th>岗位</th><th>状态</th></tr></thead><tbody>{p.records.map(e=><tr key={e.id}><td><a href={'#employee/'+e.id}>{e.name}</a></td><td>{e.departmentName}</td><td>{e.position}</td><td>{e.status==='ACTIVE'?'在职':'停用'}</td></tr>)}</tbody></table>{!p.records.length&&<p>暂无人员</p>}<p>共 {p.total} 人</p><button disabled={page===1} onClick={()=>setPage(page-1)}>上一页</button> <button disabled={page*20>=p.total} onClick={()=>setPage(page+1)}>下一页</button></>}
    if(route.startsWith('employee/')) {const e=data as Employee;return <p>{e.name} · {e.departmentName} · {e.position}</p>}
    return <pre>{JSON.stringify(data,null,2)}</pre>
  }
  return <main><header>FDE · 管理后台</header>{route==='login'?<section><h1>演示登录</h1><a href="#home">进入工作台</a></section>:<><nav>{[['home','工作台'],['directory','组织架构'],['employees','人员'],['api','API 联调'],['login','退出']].map(([key,label])=><a key={key} href={'#'+key}>{label}</a>)}</nav><section><h1>{{home:'工作台',directory:'组织架构',employees:'人员列表',api:'API 联调'}[route] || '人员详情'}</h1>{route==='employees'&&<p><input aria-label="搜索姓名" placeholder="搜索姓名" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></p>}{renderData()}</section></>}</main>
}
createRoot(document.getElementById('root')!).render(<App/>)
