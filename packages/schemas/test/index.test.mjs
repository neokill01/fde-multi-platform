import test from 'node:test'
import assert from 'node:assert/strict'
import { parsePagination } from '../src/index.ts'
test('pagination bounds',()=>{assert.deepEqual(parsePagination(1,20),{page:1,pageSize:20});assert.throws(()=>parsePagination(0,20));assert.throws(()=>parsePagination(1,101))})
