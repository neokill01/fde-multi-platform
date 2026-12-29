import test from 'node:test'
import assert from 'node:assert/strict'
import { flattenDepartments } from '../src/index.ts'
test('flatten tree in depth-first order',()=>{assert.deepEqual(flattenDepartments([{id:1,children:[{id:2,children:[]}]}]).map(d=>d.id),[1,2])})
