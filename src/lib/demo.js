import base from './demo-catalog.js';
import {extend,roles,validate,add,next,ledger,available} from './operations.js';
const catalog=extend(base)
export const campus=globalThis.sessionStorage?.getItem('campus')==='central'?'central':'garden'
export const persona=globalThis.sessionStorage?.getItem('persona')||'admin'
const family=['student','parent'].includes(persona)
const permitted=k=>roles[persona]==='*'?k!=='medical'||persona==='admin':roles[persona].split(' ').includes(k)
const locked=['payments','refunds','movements','orders','expenses']
function permissions(){
 const result=copy(catalog)
 for(const [k,v] of Object.entries(result)){
  v.immutable=locked.includes(k)
  v.can_read=permitted(k)
  v.can_write=v.can_read&&!family&&persona!=='principal'&&(persona==='admin'||!['students','staff','classes','subjects'].includes(k))
 }
 return result
}

export const DEMO_MODE=import.meta.env?.VITE_DEMO_MODE==='true'||(typeof location!=='undefined'&&new URLSearchParams(location.search).get('demo')==='1');
export const DEMO_SESSION_KEY='schoolhouse-demo-token';
const storageKey='schoolhouse-demo-data-v2-'+campus;
const user={id:9001,name:'Alex Morgan',email:'demo@schoolhouse.local',role:persona};
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
const names=['Aarav Sharma','Diya Menon','Ishaan Patel','Ananya Rao','Arjun Nair','Meera Iyer','Kabir Das','Sana Khan','Rohan Verma','Tara Joseph','Vihaan Shah','Zoya Thomas'];
const copy=value=>JSON.parse(JSON.stringify(value));
function seed(){
  const data={};
  for(const [module,config] of Object.entries(catalog)){
    data[module]=Array.from({length:module==='school_settings'?1:module==='students'?24:module==='attendance'?24:module==='fees'?24:module==='payments'?16:4},(_,i)=>{
      const id=i+1;const record={id,version:1,created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
      for(const f of config.fields){
        record[f.key]=f.type.startsWith('ref:')?i%4+1:f.type==='select'?f.options[i%f.options.length]:f.type==='date'?today():f.type==='time'?'09:00':f.type==='money'?'2500.00':f.type==='number'?40:f.type==='email'?`sample${id}@example.com`:f.type==='textarea'?'Sample information for the client demonstration.':f.default??`${f.label} ${id}`;
      }
      return record;
    });
  }
  data.school_settings[0]={...data.school_settings[0],name:'Schoolhouse Demo School',email:'office@example.com',phone:'0000000000',currency:'INR',timezone:'Asia/Kolkata'};
  data.academic_years.forEach((r,i)=>Object.assign(r,{name:`${2026+i}–${2027+i}`,start_date:`${2026+i}-06-01`,end_date:`${2027+i}-03-31`}));
  data.classes.forEach((r,i)=>Object.assign(r,{name:`Class ${i+7} · A`,year:'2026–2027',capacity:40}));
  data.staff.forEach((r,i)=>Object.assign(r,{name:['Priya Menon','Rahul Shah','Neha Joseph','Vikram Rao'][i],designation:'Teacher',department:['Mathematics','Science','English','Social Studies'][i],salary:'35000.00'}));
  data.reviews.forEach((r,i)=>Object.assign(r,{staff_id:i+1,rating:[5,4,4,3][i],description:'Sample faculty performance review.'}));
  data.students.forEach((r,i)=>Object.assign(r,{name:names[i%names.length]+(i>=12?' Kumar':''),roll:`SH${String(i+1).padStart(3,'0')}`,status:'Active',phone:'0000000000',email:`student${i+1}@example.com`}));
  data.parents.forEach((r,i)=>Object.assign(r,{name:['Suresh Sharma','Lakshmi Menon','Ravi Patel','Anita Rao'][i],relationship:'Parent',phone:'0000000000'}));
  data.subjects.forEach((r,i)=>Object.assign(r,{name:['Mathematics','Science','English','Social Studies'][i],code:['MAT','SCI','ENG','SOC'][i]}));
  data.attendance.forEach((r,i)=>Object.assign(r,{student_id:i+1,date:today(),status:i===3?'Absent':i===9?'Late':'Present',note:''}));
  data.fees.forEach((r,i)=>Object.assign(r,{name:`Term 2 tuition · ${r.id}`,student_id:i+1,amount:'2500.00',due:'2026-11-30'}));
  data.payments.forEach((r,i)=>Object.assign(r,{invoice_id:i+1,amount:i<12?'2500.00':'1000.00',method:['Cash','Bank transfer'][i%2],reference:`DEMO-${1000+i}`}));
  data.notices.forEach((r,i)=>Object.assign(r,{name:['Welcome to the new term','Parent–teacher meeting','Annual sports day','Library reading week'][i],description:['A warm welcome to our school community. Explore your workspace for the latest updates.','Meet your child’s teachers on Saturday, 10:00 AM to 1:00 PM.','Join us for a day of teamwork and celebration on the school grounds.','Discover a new book and share your favourite story with your class.'][i],audience:'All',date:today()}));
  data.books.forEach((r,i)=>Object.assign(r,{name:['The Blue Umbrella','A Brief History of Time','Malgudi Days','Wings of Fire'][i],author:['Ruskin Bond','Stephen Hawking','R. K. Narayan','A. P. J. Abdul Kalam'][i],copies:8}));
  data.exams.forEach((r,i)=>Object.assign(r,{name:`Term 2 · ${data.subjects[i].name}`,max_marks:100,pass_marks:40,subject_id:i+1}));
  data.results.forEach((r,i)=>Object.assign(r,{student_id:i+1,exam_id:i+1,marks:[78,56,91,45][i]}));
  data.loans.forEach(r=>r.returned=null)
  data.timetable.forEach(r=>r.end='09:45')
  data.results.forEach(r=>r.stage='Published')
  data.refunds=[{id:1,version:1,payment_id:16,reason:'Duplicate deposit',date:today()}]
  data.movements.forEach(r=>r.direction='IN')
  data.payroll.forEach(r=>r.month=today().slice(0,7))
  data.terms=data.terms.slice(0,2).map((r,i)=>({...r,name:'Term '+(i+1),start_date:i?'2026-10-01':'2026-04-01',end_date:i?'2027-03-31':'2026-09-30'}))
  data.structures.forEach(r=>r.term=1)
  data.menu.forEach((r,i)=>Object.assign(r,{name:['Vegetable pulao','Idli sambar','Paneer wrap','Fruit bowl'][i],amount:45+i*5}))
  data.stock.forEach((r,i)=>Object.assign(r,{name:['Chalk','A4 paper','Markers','Notebooks'][i],minimum:10}))
  data.orders.forEach(r=>{r.quantity=1;add(data.fees,{student_id:r.student_id,name:'Meal #'+r.id,due:r.date,amount:data.menu[r.item-1].amount})})
  data.plans.forEach(r=>Object.assign(r,{baseline:45,target:75,reassessment:60,practice:'Complete chapter revision exercises'}))
  data.transport.forEach((r,i)=>Object.assign(r,{name:['Lake Road','Station Road','Market Circle','Hill View'][i],vehicle:'Bus '+r.id}))
  data.staff.forEach(r=>r.phone='0000000000')
  if(campus==='central'){
    data.school_settings[0].name='Schoolhouse Central'
    function expand(key,n,make){
      const rows=data[key],samples=rows.slice()
      while(rows.length<n){const i=rows.length;add(rows,{...samples[i%samples.length],...make(i)})}
    }
    const name=i=>names[i%12].split(' ')[0]+' '+['Rao','Das','Roy','Sen','Shah'][Math.floor(i/12)%5]+' '+names[Math.floor(i/60)%12].split(' ')[1]
    expand('staff',60,i=>({name:name(i),designation:i<40?'Teacher':'Coordinator',email:'staff'+i+'@example.org'}))
    expand('classes',20,i=>({name:'Class '+(i<10?i-3:i-9)+' · '+(i<10?'A':'B'),teacher_id:i+1}))
    expand('parents',540,i=>({name:name(i+80),email:'family'+i+'@example.org'}))
    expand('students',650,i=>({name:name(i),roll:'SH'+(i+1),class_id:5+(i-24)%16,parent_id:5+(i-24)%536,email:'learner'+i+'@example.org'}))
    expand('attendance',650,i=>({student_id:i+1}))
    expand('fees',654,i=>({student_id:i-3,name:'Term 2 tuition'}))
    expand('payments',410,i=>({invoice_id:i+5,reference:'CENTRAL-'+i}))
  }
  data.audit=[{id:1,name:user.name,action:'demo_started',module:'workspace',record_id:1,at:new Date().toISOString()}];
  return data;
}
let state;
function getState(){
  if(!state){try{state=JSON.parse(sessionStorage.getItem(storageKey)||'null');}catch{}state??=seed();}
  return state;
}
function persist(){if(globalThis.sessionStorage)try{sessionStorage.setItem(storageKey,JSON.stringify(state))}catch{state=undefined;throw Error('Browser storage full. Changes were not saved.')}}
export function resetDemo(){state=seed();persist();}
export function backup(){return JSON.stringify({version:2,campus,data:getState()})}
export function restore(text){
 const input=JSON.parse(text)
 if(input.version!==2||input.campus!==campus)throw failure('Wrong schema or school')
 for(const k of [...Object.keys(catalog),'audit']){
  const rows=input.data[k]
  if(!Array.isArray(rows)||new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!Number.isInteger(r.id)||r.id<1||Object.values(r).some(x=>x!==null&&typeof x==='object')))throw failure('Invalid '+k)
  for(const f of catalog[k]?.fields||[])if(f.type.startsWith('ref:')&&rows.some(r=>r[f.key]&&!input.data[f.type.slice(4)].some(x=>x.id===r[f.key])))throw failure('Broken link in '+k)
 }
 sessionStorage.setItem(storageKey,JSON.stringify(input.data))
 state=input.data
}
function records(module){
  const data=getState();
  return (data[module]||[]).filter(r=>!family||((module!=='results'||r.stage==='Published')&&(module==='students'?r.id===1:!r.student_id||r.student_id===1))).map(row=>{
    if(module==='stock')return {...row,quantity:available(data,row.id)}
    if(module==='outbox')return {...row,delivery:row.date>today()?'Scheduled':'Delivered (simulation)'}
    if(module==='fees'){const paid=data.payments.filter(p=>Number(p.invoice_id)===row.id&&!data.refunds.some(r=>r.payment_id===p.id)).reduce((s,p)=>s+Number(p.amount),0);return {...row,paid_amount:paid,balance:Number(row.amount)-paid,payment_status:paid>=Number(row.amount)?'Paid':paid?'Partial':'Unpaid'};}
    if(module==='results'){const exam=data.exams.find(e=>e.id===Number(row.exam_id));const percentage=Number(row.marks)/Number(exam?.max_marks||100)*100;return {...row,percentage,outcome:row.marks>=exam.pass_marks?'Pass':'Fail'};}
    if(module==='payroll')return {...row,net_pay:Number(row.basic)+Number(row.allowances)-Number(row.deductions)};
    if(module==='books')return {...row,available_copies:Number(row.copies)-data.loans.filter(l=>Number(l.book_id)===row.id&&!l.returned).length};
    if(module==='loans')return {...row,loan_status:row.returned?'Returned':'Issued'};
    return row;
  });
}
function projectPlans(d,classId){
 return records('plans').flatMap(p=>{
  const student=d.students.find(x=>x.id===p.student_id)
  if(classId&&student.class_id!==+classId)return []
  const subject=d.subjects.find(x=>x.id===p.subject_id)
  return [{...p,student:student.name,subject:subject.name,tasks:[{id:p.id,title:p.practice,due:p.review,evidence:p.evidence,completed:p.completed,version:p.version}],topic:p.practice,teacher:d.staff.find(x=>x.id===subject.teacher_id)?.name,due:p.review,closed:p.status==='Completed',improvement:p.reassessment==null?null:p.reassessment-p.baseline}]
 })
}
function summary(){
  const data=getState(),fees=permitted('fees')?records('fees'):[],attendance=permitted('attendance')?records('attendance'):[];const total=key=>fees.reduce((s,r)=>s+Number(r[key]||0),0);
  return {as_of:today(),counts:Object.fromEntries(Object.keys(catalog).filter(permitted).map(key=>[key,records(key).length])),attendance:{recorded:attendance.filter(r=>r.date===today()).length,present:attendance.filter(r=>r.date===today()&&r.status==='Present').length},finance:{invoiced:total('amount'),collected:total('paid_amount'),outstanding:total('balance')},payroll:{net_total:!permitted('payroll')?0:records('payroll').reduce((s,r)=>s+r.net_pay,0)},admissions:!permitted("admissions")?{}:Object.fromEntries(['Applied','Under review','Accepted','Rejected'].map(status=>[status,data.admissions.filter(r=>r.status===status).length]))};
}
const failure=message=>Object.assign(new Error(message),{status:400});
export function createDemoClient(token){
  const rights=permissions()
  async function request(path,method='GET',body,options={}){
    if(options.signal?.aborted)throw new DOMException('Aborted','AbortError');
    const url=new URL(path,'https://demo.invalid/'),route=url.pathname.replace(/^\//,'');const data=getState();
    if(route==='v1/accounts/login/'){
      if(body?.email!=='demo@schoolhouse.local'||body?.password!=='demo123')throw failure('Use the displayed demo email and password.');
      return {token:'demo-session',user:copy(user)};
    }
    if(token!=='demo-session')throw failure('Please sign in to the demo workspace.');
    if(route==='v1/accounts/me/')return copy(user);
    if(route==='v1/accounts/logout/')return null;
    if(route==='v1/accounts/password/'||route==='v1/accounts/users/'&&method!=='GET')throw failure('Account changes are unavailable in this browser demo.');
    if(route==='v1/accounts/users/')return [copy(user)];
    if(route==='v1/configuration/modules/')return copy(rights);
    if(route==='demo/overview/')return {counts:Object.fromEntries(Object.keys(catalog).filter(permitted).map(k=>[k,records(k).length])),journal:['admin','accountant','principal'].includes(persona)?ledger(data):[],alerts:permitted('stock')?records('stock').filter(r=>r.quantity<=r.minimum).map(r=>r.name):[]}
    if(route==='v1/reporting/summary/')return summary();
    if(route==='v1/reporting/audit/'&&persona==='admin')return copy(data.audit);
    if(route==='v1/assistant/capabilities/')return {resources:Object.keys(catalog),examples:['How many students are enrolled?','Show outstanding fees','Show attendance today']};
    if(route.startsWith('v1/assistant/conversations/'))return {conversation_id:'demo-conversation'};
    if(route==='v1/assistant/chat/'){
      const q=String(body.message).toLowerCase(),s=summary();
      const answer=/fee|payment|collect|outstanding/.test(q)&&!permitted('fees')||/attendance|absent|present/.test(q)&&!permitted('attendance')||/student|enrol/.test(q)&&!permitted('students')?'Unavailable to this role':/exam/.test(q)&&permitted('exams')?data.exams.filter(e=>e.date>=today()).map(e=>e.name+' '+e.date).join(', ')||'No upcoming exams':/overdue/.test(q)&&permitted('loans')?data.loans.filter(l=>!l.returned&&l.due<today()).length+' overdue loans':/fee|payment|collect|outstanding/.test(q)?`Sample fees: ₹${s.finance.invoiced.toLocaleString('en-IN')} invoiced, ₹${s.finance.collected.toLocaleString('en-IN')} collected, and ₹${s.finance.outstanding.toLocaleString('en-IN')} outstanding.`:/attendance|absent|present/.test(q)?`Sample attendance today: ${s.attendance.present} present out of ${s.attendance.recorded} records.`:/student|enrol/.test(q)?`There are ${s.counts.students} students in this sample workspace.`:'I can show sample student counts, today’s attendance, and fee totals. This is a scripted browser demo; the full school assistant needs the backend.';
      return {conversation_id:'demo-conversation',kind:'demo',answer,reportable:false,suggestions:['How many students are enrolled?','Show outstanding fees','Show attendance today']};
    }
    if(route.startsWith('v1/improvement/')&&!permitted('plans'))throw failure('Access unavailable')
    if(/^v1\/improvement\/tasks\/\d+\/$/.test(route)&&method==='POST'){
      const plan=data.plans.find(p=>p.id===Number(route.split('/')[3]))
      if(!plan||plan.status==='Completed'||persona==='parent'||persona==='principal'||family&&plan.student_id!==1)throw failure('Practice unavailable')
      Object.assign(plan,{completed:!!body.completed,evidence:String(body.evidence),version:plan.version+1})
      data.audit.unshift({id:next(data.audit),name:user.name,action:'Practice updated',module:'plans',record_id:plan.id,at:new Date().toISOString()})
      persist()
      return copy(plan)
    }
    if(route==='v1/improvement/'&&method==='GET')return {classes:copy(data.classes),class_id:url.searchParams.get('class_id')||null,can_manage:false,plans:projectPlans(data,url.searchParams.get("class_id")),gaps:records('results').filter(r=>r.percentage<60).filter(r=>!url.searchParams.get('class_id')||String(data.students.find(s=>s.id===r.student_id)?.class_id)===url.searchParams.get('class_id')).map(r=>({result_id:r.id,student_id:r.student_id,subject_id:data.exams.find(e=>e.id===r.exam_id)?.subject_id,student:data.students.find(s=>s.id===r.student_id)?.name,school_class:data.classes.find(c=>c.id===data.students.find(s=>s.id===r.student_id)?.class_id)?.name,subject:data.subjects.find(s=>s.id===data.exams.find(e=>e.id===r.exam_id)?.subject_id)?.name,score:r.percentage,previous:null,reason:'Sample result below 60%'}))};
    const entry=Object.entries(catalog).sort((a,b)=>b[1].endpoint.length-a[1].endpoint.length).find(([,config])=>route.startsWith(config.endpoint));
    if(!entry)throw failure('This feature requires the backend and is unavailable in the static demo.');
    const [module,config]=entry,tail=route.slice(config.endpoint.length),id=Number(tail.split('/')[0]);
    const access=rights[module]
    if(!access.can_read||method!=='GET'&&!access.can_write)throw failure('Access unavailable')
    let rows=records(module);
    const search=url.searchParams.get('search')?.toLowerCase();
    if(search)rows=rows.filter(row=>Object.values(row).some(value=>String(value).toLowerCase().includes(search)));
    for(const [key,value] of url.searchParams)if(!['search','page','page_size','ordering'].includes(key))rows=rows.filter(row=>String(key==='class_id'&&module==='fees'?data.students.find(s=>s.id===Number(row.student_id))?.class_id:row[key])===value);
    if(tail==='export/'){
      const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];
      const escape=value=>{let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
      return new Blob([[keys,...rows.map(row=>keys.map(key=>row[key]))].map(row=>row.map(escape).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    }
    if(method==='GET'){
      if(id){const record=rows.find(row=>row.id===id);if(!record)throw failure('Sample record not found.');return copy(record);}
      const size=Math.max(1,Math.min(100,Number(url.searchParams.get('page_size'))||25)),page=Math.max(1,Number(url.searchParams.get('page'))||1);
      return {count:rows.length,results:copy(rows.slice((page-1)*size,page*size)),next:page*size<rows.length?page+1:null,previous:page>1?page-1:null};
    }
    const old=data[module].find(x=>x.id===id)
    const finish=row=>{
      data.audit.unshift({id:next(data.audit),name:user.name,action:method+' '+tail,module,record_id:row.id,at:new Date().toISOString()})
      persist()
      return copy(row)
    }
    if(id&&!old)throw failure('Record missing')
    if(tail.endsWith('/enroll/')&&module==='admissions'&&method==='POST'){
      if(['Accepted','Rejected'].includes(old.status)||data.students.some(x=>x.name===old.name&&x.dob===old.dob))throw failure('Already processed or duplicate student')
      if(data.students.filter(x=>x.class_id===old.class_id).length>=data.classes.find(c=>c.id===old.class_id).capacity)throw failure('Class full')
      let n=next(data.students)
      while(data.students.some(x=>x.roll==='ADM'+n))n++
      const student=add(data.students,{name:old.name,class_id:old.class_id,dob:old.dob,email:old.email,phone:old.phone,roll:'ADM'+n,status:'Active'})
      add(data.enrollments,{student_id:student.id,class_id:old.class_id,from_date:today(),status:'Active'})
      old.status='Accepted';old.student_id=student.id
      return finish(old)
    }
    if(old&&(locked.includes(module)||module==='fees'&&data.payments.some(p=>p.invoice_id===id)))throw failure('Posted records are locked. Use payment reversals for receipts.')
    if(method==='DELETE'&&old){
      if(['fees','results','payroll'].includes(module)||Object.entries(catalog).some(([target,c])=>c.fields.some(f=>f.type==='ref:'+module&&data[target].some(row=>Number(row[f.key])===id))))throw failure('Protected or referenced record')
      data[module]=data[module].filter(row=>row.id!==id)
      return finish(old)
    }
    if(!(method==='POST'&&!tail||['PUT','PATCH'].includes(method)&&old))throw failure('Unsupported operation')
    const r={...old,...body}
    for(const f of config.fields)if(f.type.startsWith('ref:')&&r[f.key]&&!data[f.type.slice(4)].some(x=>x.id===r[f.key]))throw failure('Invalid '+f.label)
    validate(data,module,r,old)
    const row=old?Object.assign(old,r,{id,version:old.version+1}):add(data[module],r)
    if(!old&&(module==='orders'||+row.charge>0)){
      const meal=module==='orders'
      add(data.fees,{student_id:row.student_id,name:(meal?'Meal':config.label)+' #'+row.id,amount:meal?Number(data.menu.find(m=>m.id===row.item).amount*row.quantity).toFixed(2):row.charge,due:today()})
    }
    if(module==='attendance'&&row.status==='Absent')add(data.outbox,{name:'Absence alert',channel:'SMS',audience:'Guardian of student #'+row.student_id,date:today(),description:'Absent on '+row.date})
    return finish(row)
  }
  request.download=(path,options={})=>request(path,'GET',undefined,options);
  return request;
}
