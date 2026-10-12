import {useState,useEffect} from 'react'
import Landing from './Landing.jsx';import Auth from './Auth.jsx';import Authed from './Authed.jsx';import {useLS,toast} from './store.js'
function Toast(){const [m,setM]=useState('');useEffect(()=>{let t;const h=e=>{setM(e.detail);clearTimeout(t);t=setTimeout(()=>setM(''),2400)};window.addEventListener('ml-toast',h);return()=>{window.removeEventListener('ml-toast',h);clearTimeout(t)}},[]);return <div className={'toast'+(m?' on':'')} role="status">{m}</div>}
export default function App(){
 const [user,setUser]=useLS('ml_session',null),[theme,setTheme]=useLS('ml_theme','light'),[auth,setAuth]=useState(null)
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
 const toggleTheme=()=>setTheme(theme==='light'?'dark':'light')
 return <>
  {user?<Authed key={user.email} user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme}/>:<Landing theme={theme} toggleTheme={toggleTheme} openAuth={setAuth}/>}
  {auth&&!user&&<Auth mode={auth} onClose={()=>setAuth(null)} onDone={(u,isNew)=>{setUser(u);setAuth(null);toast(isNew?'Welcome to MoodLens, '+u.name+' 💛':'Welcome back, '+u.name)}}/>}
  <Toast/></>
}
