import React,{useState,useEffect} from 'react'
import {ReferenceSelect,useReferences} from '../../components/References'
import {localDate} from '../../lib/modules'

export default function Roster({module,after}){
 const {api,catalog}=useReferences()
 const [group,select]=useState(''),[date,pick]=useState(localDate()),[rows,set]=useState([]),[error,alert]=useState(''),[busy,lock]=useState(false)
 const attendance=module==='attendance'
 useEffect(()=>{
  let active=true
  set([]);alert('')
  if(!group)return
  async function load(){
   const exam=attendance?null:await api(catalog.exams.endpoint+group+'/')
   const students=await api(catalog.students.endpoint+'?page_size=100&class_id='+(exam?.class_id||group))
   if(students.next)throw Error('Use individual entry for classes over 100.')
   const records=await Promise.all(students.results.map(async student=>{
    const result=await api(catalog[module].endpoint+'?student_id='+student.id+'&'+(attendance?'date='+date:'exam_id='+group))
    const old=result.results[0]
    return {student,old,value:attendance?old?.status||'Present':old?.marks??'',max:exam?.max_marks}
   }))
   if(active)set(records)
  }
  load().catch(e=>{if(active)alert(e.message)})
  return ()=>{active=false}
 },[group,date,api,catalog,module,attendance])
 async function save(e){
  e.preventDefault()
  lock(true)
  try{
   for(const {student,old,value} of rows){
    if(value===''||String(old?.[attendance?'status':'marks'])===String(value))continue
    const fields=attendance?{date,status:value}:{exam_id:+group,marks:+value,stage:'Draft'}
    await api(catalog[module].endpoint+(old?old.id+'/':''),old?'PATCH':'POST',{...fields,student_id:student.id})
   }
   select('');after()
  }catch(e){alert('Some rows may have saved. Reload the roster. '+e.message)}
  finally{lock(false)}
 }
 return <details className="panel" style={{padding:16,marginBottom:14}}><summary>{attendance?'Mark a class register':'Enter class marks'}</summary>
 <form onSubmit={save}><fieldset disabled={busy} style={{border:0}}>
 <div className="ops-bar"><ReferenceSelect id="roster" module={attendance?'classes':'exams'} value={group} onChange={select}/>
 {attendance&&<input required aria-label="Register date" type="date" value={date} onChange={e=>pick(e.target.value)}/>}</div>
 {error&&<p role="alert">{error}</p>}
 <div className="form-grid">{rows.map((r,i)=>{
 const props={value:r.value,onChange:e=>set(rows.map((x,j)=>i===j?{...x,value:e.target.value}:x))}
 return <label key={r.student.id} className="form-field">{r.student.roll} · {r.student.name}
 {attendance?<select {...props}>{['Present','Absent','Late','Excused'].map(s=><option key={s}>{s}</option>)}</select>:<input type="number" min="0" max={r.max} disabled={!!r.old&&r.old.stage!=='Draft'} {...props}/>}</label>
 })}</div>
 {!!rows.length&&<button className="primary">Save register</button>}
 </fieldset></form></details>
}
