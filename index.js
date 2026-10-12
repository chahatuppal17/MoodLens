// MoodLens backend: Express + SQLite (node:sqlite). Serves the API, the admin dashboard and the built React app.
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {DatabaseSync} from 'node:sqlite'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'
import {fileURLToPath} from 'node:url'

const dir=path.dirname(fileURLToPath(import.meta.url)),PORT=process.env.PORT||3001
const secretOf=(env,file,label)=>{if(process.env[env])return process.env[env];const f=path.join(dir,file);try{return fs.readFileSync(f,'utf8').trim()}catch{const s=crypto.randomBytes(24).toString('hex');fs.writeFileSync(f,s);console.log(`Generated ${label}: ${s}  (saved in server/${file})`);return s}}
const JWT_SECRET=secretOf('JWT_SECRET','.jwt-secret','JWT secret'),ADMIN_KEY=secretOf('ADMIN_KEY','.admin-key','ADMIN KEY')

const db=new DatabaseSync(process.env.DB_PATH||path.join(dir,'moodlens.db'))
db.exec(`PRAGMA foreign_keys=ON;PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,pass_hash TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP,last_login TEXT);
CREATE TABLE IF NOT EXISTS user_data(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,json TEXT NOT NULL,updated_at TEXT DEFAULT CURRENT_TIMESTAMP);`)

const app=express();app.use(express.json({limit:'1mb'}))
const sign=u=>jwt.sign({uid:u.id},JWT_SECRET,{expiresIn:'30d'}),pub=u=>({email:u.email,name:u.name})
const EMAIL=/^\S+@\S+\.\S+$/,tries=new Map()
const limited=k=>{const n=Date.now(),a=(tries.get(k)||[]).filter(t=>n-t<6e5);a.push(n);tries.set(k,a);return a.length>10}

const auth=(req,res,next)=>{try{req.uid=jwt.verify((req.headers.authorization||'').replace('Bearer ',''),JWT_SECRET).uid;next()}catch{res.status(401).json({error:'Please log in again.'})}}
const admin=(req,res,next)=>{const a=Buffer.from(String(req.headers['x-admin-key']||'')),b=Buffer.from(ADMIN_KEY);a.length===b.length&&crypto.timingSafeEqual(a,b)?next():res.status(401).json({error:'Wrong admin key.'})}

app.get('/api/health',(_,res)=>res.json({ok:true,app:'moodlens'}))
app.post('/api/signup',async(req,res)=>{const{name='',email='',password=''}=req.body||{},em=String(email).trim().toLowerCase(),nm=String(name).trim().slice(0,60)
 if(!nm)return res.status(400).json({error:'Tell us your name.'});if(!EMAIL.test(em))return res.status(400).json({error:'Enter a valid email address.'})
 if(String(password).length<8||!/\d/.test(password))return res.status(400).json({error:'Password needs 8+ characters and a number.'})
 if(db.prepare('SELECT 1 FROM users WHERE email=?').get(em))return res.status(409).json({error:'That email already has an account. Try logging in.'})
 const r=db.prepare('INSERT INTO users(email,name,pass_hash,last_login) VALUES(?,?,?,CURRENT_TIMESTAMP)').run(em,nm,await bcrypt.hash(password,10))
 res.json({token:sign({id:Number(r.lastInsertRowid)}),user:{email:em,name:nm}})})
app.post('/api/login',async(req,res)=>{const em=String(req.body?.email||'').trim().toLowerCase(),pw=String(req.body?.password||'')
 if(limited(req.ip+em))return res.status(429).json({error:'Too many attempts. Try again in a few minutes.'})
 const u=db.prepare('SELECT * FROM users WHERE email=?').get(em)
 if(!u)return res.status(401).json({error:'No account with that email. Create one?'});if(!await bcrypt.compare(pw,u.pass_hash))return res.status(401).json({error:'Wrong password. Try again.'})
 db.prepare('UPDATE users SET last_login=CURRENT_TIMESTAMP WHERE id=?').run(u.id);res.json({token:sign(u),user:pub(u)})})
app.get('/api/data',auth,(req,res)=>{const r=db.prepare('SELECT json FROM user_data WHERE user_id=?').get(req.uid);res.json({data:r?JSON.parse(r.json):null})})
app.put('/api/data',auth,(req,res)=>{const d=req.body?.data;if(!d||typeof d!=='object')return res.status(400).json({error:'Invalid data.'})
 db.prepare('INSERT INTO user_data(user_id,json,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(user_id) DO UPDATE SET json=excluded.json,updated_at=CURRENT_TIMESTAMP').run(req.uid,JSON.stringify(d));res.json({ok:true})})
app.patch('/api/me',auth,(req,res)=>{const n=String(req.body?.name||'').trim().slice(0,60);if(!n)return res.status(400).json({error:'Name cannot be empty.'});db.prepare('UPDATE users SET name=? WHERE id=?').run(n,req.uid);res.json({ok:true})})
app.delete('/api/account',auth,(req,res)=>{db.prepare('DELETE FROM users WHERE id=?').run(req.uid);res.json({ok:true})})

const rows=()=>db.prepare('SELECT u.id,u.email,u.name,u.created_at,u.last_login,d.json,d.updated_at FROM users u LEFT JOIN user_data d ON d.user_id=u.id ORDER BY u.id DESC').all()
const sum=r=>{let d={};try{d=JSON.parse(r.json||'{}')}catch{};const cs=Object.values(d.circles||{}),ms=cs.flatMap(c=>c.members||[])
 return{id:r.id,name:r.name,email:r.email,created_at:r.created_at,last_login:r.last_login,updated_at:r.updated_at,circles:Object.keys(d.circles||{}),people:ms.length,connected:ms.filter(m=>m.status==='connected').length,pulses:(d.pulses||[]).length,plans:(d.plans||[]).length,journal:(d.journal||[]).length}}
app.get('/api/admin/users',admin,(_,res)=>res.json({users:rows().map(sum)}))
app.get('/api/admin/users/:id',admin,(req,res)=>{const r=rows().find(x=>x.id==req.params.id);r?res.json({user:sum(r),data:r.json?JSON.parse(r.json):null}):res.status(404).json({error:'Not found'})})
app.get('/api/admin/export',admin,(_,res)=>{res.setHeader('Content-Disposition','attachment; filename=moodlens-export.json');res.json(rows().map(r=>({...sum(r),data:r.json?JSON.parse(r.json):null})))})
app.get('/api/admin/export.csv',admin,(_,res)=>{const q=v=>`"${String(v??'').replace(/"/g,'""')}"`,h=['id','name','email','created_at','last_login','circles','people','connected','pulses','plans'];res.setHeader('Content-Type','text/csv');res.setHeader('Content-Disposition','attachment; filename=moodlens-users.csv')
 res.send([h.join(','),...rows().map(sum).map(u=>h.map(k=>q(Array.isArray(u[k])?u[k].join(' '):u[k])).join(','))].join('\n'))})
app.use('/api',(_,res)=>res.status(404).json({error:'Not found'}))

app.get('/admin',(_,res)=>res.sendFile(path.join(dir,'admin.html')))
const dist=path.join(dir,'..','dist');app.use(express.static(dist));app.get('*',(_,res)=>fs.existsSync(path.join(dist,'index.html'))?res.sendFile(path.join(dist,'index.html')):res.status(200).send('API running. Build the frontend with: npm run build'))
app.listen(PORT,()=>console.log(`MoodLens running on http://localhost:${PORT}  ·  Admin: http://localhost:${PORT}/admin`))
