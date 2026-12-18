import {createRequire} from 'node:module'
import base from '../src/lib/demo-catalog.js'
import {extend,roles} from '../src/lib/operations.js'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
import {createServer} from 'vite'
const server=await createServer({mode:'demo',server:{host:'127.0.0.1',port:5218,strictPort:true}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true})
const catalog=extend(base)
const url='http://127.0.0.1:5218/'
let errors=new Set()
try{
for(const width of [1440,390,820]){
 const p=await browser.newPage({viewport:{width,height:900}})
 let route='login'
 const fail=m=>errors.add(width+' '+route+' '+m)
 p.on('pageerror',e=>fail(e.message))
 p.on('console',m=>{if(m.type()==='error')fail(m.text().slice(0,120))})
 p.setDefaultTimeout(6000)
 await p.goto(url)
 await p.locator('input[type=email]').fill('demo@schoolhouse.local')
 await p.locator('input[type=password]').fill('demo123')
 await p.locator('input[type=password]').press('Enter')
 await p.locator('.ops-bar').first().waitFor()
 async function go(k){
 route=k
 await p.goto(url+'#/'+k)
 await p.waitForTimeout(140)
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))fail('overflow')
 if(!await p.locator('.content').count())throw Error('missing content '+k)
 }
 for(const k of [...Object.keys(catalog),'improvement','reports','settings','audit','assistant','operations','dashboard','student-dashboard','teacher-dashboard','parent-dashboard']){
 await go(k)
 if(catalog[k]&&!await p.locator('.page-heading').count())fail('missing heading')
 }
 console.log(width,errors.size,[...errors].slice(-8))
 await p.close()
}
}finally{await browser.close();await server.close()}
if(errors.size){console.log([...errors]);process.exitCode=1}
