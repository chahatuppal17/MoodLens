// Integration tests: boots the real server on a temp database and exercises the API.
import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'

const PORT=3900+Math.floor(Math.random()*90),B=`http://localhost:${PORT}`,KEY='test-admin-key'
let proc,tmp,token
const j=(p,{method='GET',body,headers={}}={})=>fetch(B+p,{method,headers:{'Content-Type':'application/json',...headers},body:body&&JSON.stringify(body)}).then(async r=>({s:r.status,b:await r.json().catch(()=>null)}))

before(async()=>{tmp=mkdtempSync(path.join(tmpdir(),'ml-'));proc=spawn('node',['server/index.js'],{env:{...process.env,PORT,DB_PATH:path.join(tmp,'t.db'),ADMIN_KEY:KEY,JWT_SECRET:'test-secret'},stdio:'ignore'})
 for(let i=0;i<50;i++){try{if((await j('/api/health')).s===200)return}catch{}await new Promise(r=>setTimeout(r,100))}throw new Error('server did not start')})
after(()=>{proc?.kill();rmSync(tmp,{recursive:true,force:true})})

test('rejects weak passwords',async()=>{const r=await j('/api/signup',{method:'POST',body:{name:'A',email:'a@x.com',password:'short'}});assert.equal(r.s,400)})
test('signs up and returns a token',async()=>{const r=await j('/api/signup',{method:'POST',body:{name:'Test User',email:'t@x.com',password:'hello1234'}});assert.equal(r.s,200);assert.ok(r.b.token);token=r.b.token})
test('blocks duplicate emails',async()=>{const r=await j('/api/signup',{method:'POST',body:{name:'T',email:'T@x.com',password:'hello1234'}});assert.equal(r.s,409)})
test('rejects a wrong password and accepts the right one',async()=>{assert.equal((await j('/api/login',{method:'POST',body:{email:'t@x.com',password:'nope12345'}})).s,401);assert.equal((await j('/api/login',{method:'POST',body:{email:'t@x.com',password:'hello1234'}})).s,200)})
test('requires auth for user data',async()=>{assert.equal((await j('/api/data')).s,401)})
test('saves and loads user data',async()=>{const auth={Authorization:'Bearer '+token};assert.equal((await j('/api/data',{headers:auth})).b.data,null)
 await j('/api/data',{method:'PUT',headers:auth,body:{data:{circles:{family:{members:[{name:'Ma',status:'connected'}]}},pulses:[1],plans:[1]}}});assert.equal((await j('/api/data',{headers:auth})).b.data.pulses.length,1)})
test('protects the admin API',async()=>{assert.equal((await j('/api/admin/users',{headers:{'x-admin-key':'bad'}})).s,401);const r=await j('/api/admin/users',{headers:{'x-admin-key':KEY}});assert.equal(r.s,200);assert.equal(r.b.users[0].people,1)})
test('deletes an account and its data',async()=>{assert.equal((await j('/api/account',{method:'DELETE',headers:{Authorization:'Bearer '+token}})).s,200);assert.equal((await j('/api/admin/users',{headers:{'x-admin-key':KEY}})).b.users.length,0)})
