import test from 'node:test'
import assert from 'node:assert/strict'
import { createClient } from '../src/index.ts'
test('client builds versioned paths and returns data',async()=>{
  let url=''
  const client=createClient('http://localhost:8080/',async input=>{url=input;return {success:true,data:{status:'UP'}}})
  assert.deepEqual(await client.health(),{status:'UP'})
  assert.equal(url,'http://localhost:8080/api/v1/health')
})
test('client surfaces business errors',async()=>{
  const client=createClient('',async()=>({success:false,message:'资源不存在'}))
  await assert.rejects(client.health(),/资源不存在/)
})
