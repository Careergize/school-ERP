import React,{useState,useEffect} from 'react'
import {backup,restore,resetDemo,campus,persona} from '../lib/demo'
import {roles} from '../lib/operations'
import {money} from '../lib/modules'
import './operations.css'

function change(key,value){
 sessionStorage.setItem(key,value)
 location.hash='/operations'
 location.reload()
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([backup()],{type:'application/json'}))
 a.download=campus+'-schoolhouse.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export function DemoBar({navigate}){
 return <div className="ops-bar">
 <button className="primary" onClick={()=>navigate('operations')}>Demo overview</button>
 <select aria-label="School" value={campus} onChange={e=>change('campus',e.target.value)}><option value="garden">Garden campus</option><option value="central">Central campus</option></select>
 <select aria-label="Preview role" value={persona} onChange={e=>change('persona',e.target.value)}>{Object.keys(roles).map(r=><option key={r}>{r}</option>)}</select>
 <span>Simulation · saved in this tab</span>
 {persona==='admin'&&<>
 <button className="outline" onClick={download}>Backup</button>
 <label className="outline">Restore<input style={{width:110}} type="file" accept=".json" onChange={async e=>{
 const file=e.target.files[0]
 if(file&&confirm('Replace this campus with the selected backup?'))try{restore(await file.text());location.reload()}catch(err){alert(err.message)}
 }}/></label>
 <button className="outline" onClick={()=>{if(confirm('Reset this campus and discard local edits?')){resetDemo();location.reload()}}}>Reset</button></>}
 </div>
}
export default function Operations({api,catalog,navigate}){
 const [data,set]=useState(null),[query,search]=useState('')
 useEffect(()=>{api('demo/overview/').then(set).catch(e=>set({error:e.message}))},[api])
 if(!data||data.error)return <p role="status">{data?.error||'Loading school records…'}</p>
 const lines=data.journal.filter(l=>Object.values(l).join(' ').toLowerCase().includes(query.toLowerCase()))
 const total=lines.reduce((n,l)=>n+l.amount,0)
 return <section className="ops">
 <div className="eyebrow">SCHOOLHOUSE / {campus.toUpperCase()}</div>
 <h1>{persona.charAt(0).toUpperCase()+persona.slice(1)} overview</h1>
 {data.alerts.length>0&&<p role="status">Low stock · {data.alerts.join(', ')}</p>}
 <div className="ops-grid">{Object.entries(data.counts).map(([key,n])=><button key={key} onClick={()=>navigate(key)}>{catalog[key].label}<strong>{n}</strong></button>)}</div>
 {data.journal.length>0&&<><h2>General journal</h2>
 <div className="ops-bar"><input aria-label="Search journal" placeholder="Account or document" value={query} onChange={e=>search(e.target.value)}/>Debits {money(total)} · Credits {money(total)} <button className="outline" onClick={()=>window.print()}>Print / PDF</button></div>
 <div className="table-scroll"><table><thead><tr><th>Document</th><th>Debit</th><th>Credit</th><th>Amount</th></tr></thead><tbody>{lines.map(l=><tr key={l.source}><td>{l.source}</td><td>{l.debit}</td><td>{l.credit}</td><td>{money(l.amount)}</td></tr>)}</tbody></table></div></>}
 </section>
}
