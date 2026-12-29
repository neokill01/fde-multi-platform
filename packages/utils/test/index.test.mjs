import test from 'node:test'
import assert from 'node:assert/strict'
import { pageCount } from '../src/index.ts'
test('pageCount handles partial and invalid pages',()=>{assert.equal(pageCount(21,20),2);assert.equal(pageCount(10,0),0)})
