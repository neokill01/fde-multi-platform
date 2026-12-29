import React, { useEffect, useState } from 'react'
import { View, Text, Button, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { createClient } from '@fde/api-client'
import type { Department, DepartmentDetail, Employee, Page, Organization, User } from '@fde/types'
const api=createClient(__FDE_API_BASE__,async url=>{
  const result=await Taro.request({url})
  if(result.statusCode>=400) throw new Error('请求失败')
  return result.data
})
type Screen='login'|'home'|'tree'|'employees'|'profile'|'department'|'employee'
export default function Home() {
  const [screen,setScreen]=useState<Screen>('login')
  const [content,setContent]=useState<{key:string;value:unknown}|null>(null)
  const [error,setError]=useState('')
  const [id,setId]=useState(1)
  const [search,setSearch]=useState('')
  const [status,setStatus]=useState('')
  const [page,setPage]=useState(1)
  const requestKey=JSON.stringify([screen,id,page,search,status])
  useEffect(()=>{
    let active=true
    setContent(null);setError('')
    const request=screen==='home'?Promise.all([api.organization(),api.me()]):screen==='tree'?api.tree():screen==='employees'?api.employees(page,20,search,status):screen==='profile'?api.me():screen==='department'?api.department(id):screen==='employee'?api.employee(id):null
    if(request) request.then(v=>{if(active)setContent({key:requestKey,value:v})}).catch((e:Error)=>{if(active)setError(e.message)})
    return ()=>{active=false}
  },[screen,id,page,search,status,requestKey])
  const detail=(kind:'department'|'employee',value:number)=>{setId(value);setScreen(kind)}
  const tree=(nodes:Department[]):React.ReactNode=>nodes.map(d=><View key={d.id} style={{paddingLeft:'16px'}}><Button onClick={()=>detail('department',d.id)}>{d.name}</Button>{tree(d.children)}</View>)
  const employee=(e:Employee)=><Button key={e.id} onClick={()=>detail('employee',e.id)}>{e.name} · {e.departmentName}</Button>
  const renderData=()=>{
    if(error) return <Text>{error}</Text>
    if(!content || content.key!==requestKey) return <Text>加载中…</Text>
    const data=content.value
    if(screen==='home') {const [org,user]=data as [Organization,User]; return <View><Text>{org.name}</Text><Text> · {user.name}</Text></View>}
    if(screen==='tree') return tree(data as Department[])
    if(screen==='employees') {const result=data as Page<Employee>;return <View>{result.records.length?result.records.map(employee):<Text>暂无人员</Text>}<Text>第 {page} 页，共 {result.total} 人</Text><Button disabled={page===1} onClick={()=>setPage(page-1)}>上一页</Button><Button disabled={page*20>=result.total} onClick={()=>setPage(page+1)}>下一页</Button></View>}
    if(screen==='department') {const d=data as DepartmentDetail;return <View><Text>{d.name}</Text>{d.members.map(employee)}</View>}
    if(screen==='employee') {const e=data as Employee;return <View><Text>{e.name} · {e.position}</Text><Text>{e.departmentName} · {e.status==='ACTIVE'?'在职':'停用'}</Text></View>}
    if(screen==='profile') return <Text>{(data as User).name}</Text>
  }
  return <View style={{padding:'24px'}}><Text>{({login:'演示登录',home:'工作台',tree:'组织架构',employees:'人员列表',profile:'个人中心',department:'部门详情',employee:'人员详情'})[screen]}</Text>
    {screen==='login'?<Button onClick={()=>setScreen('home')}>进入工作台</Button>:<>
      {(['home','tree','employees','profile'] as Screen[]).map((s,i)=><Button key={s} onClick={()=>setScreen(s)}>{['工作台','组织架构','人员列表','个人中心'][i]}</Button>)}
      {screen==='employees'&&<><Input placeholder="搜索姓名" value={search} onInput={e=>{setSearch(e.detail.value);setPage(1)}}/><Button onClick={()=>{setStatus(status?'':'ACTIVE');setPage(1)}}>{status?'显示全部':'仅在职'}</Button></>}
      {renderData()}
      {screen==='profile'&&<Button onClick={()=>setScreen('login')}>退出</Button>}
    </>}
  </View>
}
