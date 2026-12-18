export const groups={
 'Learning':['terms','lessons','plans','certificates','teams'],
 'Business office':['structures','expenses','leave','devices','refunds'],
 'Campus services':['menu','orders','assets','stock','movements','visitors','medical','maintenance'],
 'Collaboration':['outbox','meetings','tasks','files','tickets'],
 'Administration tools':['branches','portals','pages','posts','faqs','accounts']
}
const specs={
 terms:'Academic terms|name start_date:date end_date:date',
 lessons:'Lesson plans|name class_id:@classes subject_id:@subjects date:date syllabus',
 plans:'Support plans|student_id:@students subject_id:@subjects baseline:number target:number practice review:date reassessment:number feedback status:Active,Completed',
 certificates:'Certificates|student_id:@students name type:Participation,Achievement,Bonafide,Transfer date:date',
 teams:'Teams & clubs|name coach:@staff student_id:@students activity:@activities',
 structures:'Fee structures|name class_id:@classes term:@terms amount:money due:date',
 expenses:'Expenses|name category amount:money date:date',
 leave:'Leave requests|staff_id:@staff type:Casual,Medical from_date:date to_date:date status:Pending,Approved,Rejected',
 devices:'Attendance devices (simulated)|name type:RFID,Biometric location',
 refunds:'Payment reversals|payment_id:@payments reason date:date',
 menu:'Cafeteria menu|name category amount:money',
 orders:'Meal orders|student_id:@students item:@menu quantity:number date:date',
 assets:'Asset register|name tag room_id:@rooms department condition:Good,Repair,Retired',
 stock:'Inventory|name unit minimum:number',
 movements:'Stock movements|item:@stock direction:IN,OUT quantity:number date:date',
 visitors:'Gate register|name purpose date:date status:Expected,Verified,Entered,Exited',
 medical:'Sick room|student_id:@students date:date incident guardian:Pending,Notified',
 maintenance:'Fleet maintenance|route_id:@transport date:date service amount:money',
 outbox:'Simulated outbox|name channel:SMS,Email,WhatsApp,Push audience date:date description:textarea',
 meetings:'Appointments|name date:date start:time staff_id:@staff',
 tasks:'Tasks & notes|name date:date description:textarea status:Open,Done',
 files:'File register (simulated)|name folder owner',
 tickets:'Support tickets|name description:textarea reply status:Open,Resolved',
 branches:'Campus plans|name administrator plan:Standard,Plus limit:number',
 portals:'Portal preferences|name feature status:Enabled,Disabled',
 pages:'Website pages|name description:textarea status:Draft,Published',
 posts:'Blog posts|name category description:textarea status:Draft,Published',
 faqs:'FAQ|name answer:textarea',
 accounts:'Demo directory|name email:email role status:Active,Inactive'
}
export const roles={
 admin:'*',principal:'*',teacher:'students classes subjects attendance exams results assignments submissions lessons plans timetable',
 student:'students classes subjects attendance exams results assignments fees plans certificates',
 parent:'students classes subjects attendance exams results assignments fees plans certificates',
 accountant:'students classes structures terms fees payments refunds expenses payroll staff',
 HR:'staff payroll leave reviews devices',librarian:'students books loans',transport:'students transport transport_allocations maintenance',
 warden:'students hostels hostel_allocations',security:'visitors',medical:'medical students',cafeteria:'menu orders students',inventory:'assets rooms stock movements'
}
export function field(spec){
 const [key,t='text']=spec.split(':')
 const options=t.includes(',')?t.split(','):null
 return {key,label:key.replace('_id','').replaceAll('_',' ').replace(/^./,x=>x.toUpperCase()),type:options?'select':t.replace('@','ref:'),options,required:true,default:options?.[0]??null,min:['money','number'].includes(t)?0:null}
}
export function extend(base){
 const catalog=structuredClone(base)
 for(const [key,spec] of Object.entries(specs)){
  const [label,fields]=spec.split('|'),endpoint='demo/'+key+'/'
  catalog[key]={label,singular:label,app:'Schoolhouse',endpoint,export_endpoint:endpoint+'export/',can_read:true,can_write:true,roles:['admin'],fields:fields.split(' ').map(field)}
 }
 for(const f of catalog.plans.fields)if(['reassessment','feedback'].includes(f.key))f.required=false
 catalog.results.fields.push(field('stage:Draft,Verified,Approved,Published'))
 catalog.books.fields.push(field('author'))
 catalog.payments.fields.find(f=>f.key==='method').options.push('UPI (simulated)','Online (simulated)')
 for(const key of ['transport_allocations','hostel_allocations'])catalog[key].fields.push({...field('charge:money'),required:false,default:'0'})
 return catalog
}
export const next=rows=>Math.max(0,...rows.map(r=>r.id))+1
export function add(rows,values){
 const row={...values,id:next(rows),version:1,created_at:new Date().toISOString()}
 rows.push(row)
 return row
}
export function available(d,id){
 return d.movements.reduce((n,m)=>m.item===id?n+(m.direction==='IN'?1:-1)*m.quantity:n,0)
}
export function ledger(d){
 const lines=[]
 function post(source,rows,debit,credit,value=r=>r.amount){
  for(const r of rows)lines.push({source:source+' #'+r.id,debit,credit,amount:+value(r)})
 }
 post('Invoice',d.fees,'Receivables','Fee income')
 post('Receipt',d.payments,'Cash / bank','Receivables')
 post('Reversal',d.refunds,'Receivables','Cash / bank',r=>d.payments.find(p=>p.id===r.payment_id).amount)
 post('Expense',d.expenses,'Expenses','Cash / bank')
 post('Payroll',d.payroll.filter(p=>p.status==='Paid'),'Salaries','Cash / bank',p=>+p.basic + +p.allowances-p.deductions)
 return lines
}
export function validate(d,k,r,old){
 const others=d[k].filter(x=>x!==old)
 function check(ok,message){if(!ok)throw Object.assign(new Error(message),{status:400})}
 const unique=(...keys)=>check(!others.some(x=>keys.every(key=>x[key]===r[key])),'Duplicate '+keys.join(' / '))
 if(r.phone)check(/^[+\d ()-]{7,18}$/.test(r.phone),'Check phone number')
 if(r.end_date)check(r.start_date<r.end_date,'End must follow start')
 if(r.to_date)check(r.from_date<=r.to_date,'Invalid date range')
 if(k==='plans'){
  check([r.baseline,r.target,r.reassessment].every(x=>x==null||x>=0&&x<=100),'Scores must be percentages')
  check(r.status!=='Completed'||r.reassessment!=null&&r.reassessment>=r.target,'Record a reassessment meeting the target first')
 }
 if(k==='books')check(r.copies>=d.loans.filter(x=>x.book_id===r.id&&!x.returned).length,'Copies are currently on loan')
 if(k==='students')unique('roll')
 if(k==='staff')unique('email')
 if(k==='attendance')unique('student_id','date')
 if(k==='fees'){unique('student_id','name');check(+r.amount>0,'Enter a positive amount')}
 if(k==='refunds')unique('payment_id')
 if(k==='payments'){
  const bill=d.fees.find(x=>x.id===r.invoice_id)
  const paid=others.filter(x=>x.invoice_id===r.invoice_id&&!d.refunds.some(y=>y.payment_id===x.id)).reduce((n,x)=>n+Math.round(x.amount*100),0)
  check(+r.amount>0&&paid+Math.round(r.amount*100)<=Math.round(bill.amount*100),'Payment exceeds balance or is invalid')
 }
 if(k==='exams')check(r.max_marks>0&&r.pass_marks<=r.max_marks&&!d.results.some(x=>x.exam_id===r.id&&x.marks>r.max_marks),'Invalid mark limits')
 if(k==='results'){
  unique('student_id','exam_id')
  check(r.marks>=0&&r.marks<=d.exams.find(e=>e.id===r.exam_id).max_marks,'Marks outside exam range')
 }
 if(['results','payroll'].includes(k)){
  const key=k==='results'?'stage':'status',states=k==='results'?['Draft','Verified','Approved','Published']:['Draft','Approved','Paid']
  const index=states.indexOf(old?.[key]||'Draft')
  check(states.slice(index,index+(old?2:1)).includes(r[key])&&index<states.length-1,'Follow approval steps in order')
  if(index)check(Object.keys(old).every(f=>f===key||String(old[f])===String(r[f])),'Approved details are locked')
  if(k==='payroll'){unique('month','staff_id');check(+r.basic + +r.allowances>=r.deductions,'Negative salary')}
 }
 if(k==='timetable')check(r.start<r.end&&!others.some(x=>x.day===r.day&&x.start<r.end&&r.start<x.end&&['teacher_id','room_id','class_id'].some(f=>r[f]&&x[f]===r[f])),'Invalid or conflicting time slot')
 if(k==='loans'&&!r.returned)check(others.filter(x=>x.book_id===r.book_id&&!x.returned).length<d.books.find(x=>x.id===r.book_id).copies,'No copies available')
 if(k==='transport_allocations'){unique('student_id');check(others.filter(x=>x.route_id===r.route_id).length<d.transport.find(x=>x.id===r.route_id).capacity,'Vehicle full')}
 if(k==='hostel_allocations'){
  const stays=others.filter(x=>x.hostel_id===r.hostel_id)
  for(const day of [r.from_date,...stays.map(x=>x.from_date)].filter(day=>day>=r.from_date&&(!r.to_date||day<=r.to_date)))
   check(stays.filter(x=>x.from_date<=day&&(!x.to_date||x.to_date>=day)).length<d.hostels.find(x=>x.id===r.hostel_id).capacity,'Room full')
 }
 if(['orders','movements'].includes(k))check(Number.isInteger(r.quantity)&&r.quantity>0,'Positive units required')
 if(k==='movements'&&r.direction==='OUT')check(available(d,r.item)>=r.quantity,'Insufficient stock')
}
