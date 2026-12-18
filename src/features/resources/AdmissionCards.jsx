import React,{useEffect,useState} from 'react';
import {Users,FileText,Clock3,CheckCircle,XCircle,Eye,Pencil,Trash2,Mail,Phone,GraduationCap,IdCard} from 'lucide-react';
import {ReferenceLabel} from '../../components/References';
import {ErrorNotice,StatusBadge} from '../../components/Feedback';
import {queryPath} from '../../lib/modules';
import StudentIdCard from './StudentIdCard';

const admissionStages=[['','Total applications',Users,'total'],['Applied','Applied',FileText,'applied'],['Under review','Under review',Clock3,'review'],['Accepted','Completed',CheckCircle,'completed'],['Rejected','Rejected',XCircle,'rejected']];
const studentStages=[['','Total students',Users,'total'],['Active','Active',CheckCircle,'completed'],['Graduated','Graduated',GraduationCap,'applied'],['Withdrawn','Withdrawn',XCircle,'rejected']];
export function AdmissionSummary({api,endpoint,classId,revision,status,onSelect,module='admissions'}) {
  const isStudents=module==='students';
  const stages=isStudents?studentStages:admissionStages;
  const [counts,setCounts]=useState(null),[error,setError]=useState(null);
  useEffect(()=>{
    const controller=new AbortController();setCounts(null);setError(null);
    Promise.all(stages.map(async([status])=>{
      const result=await api(queryPath(endpoint,{class_id:classId,status,page_size:1}),'GET',undefined,{signal:controller.signal});
      return [status,result.count];
    })).then(entries=>{if(!controller.signal.aborted)setCounts(Object.fromEntries(entries));})
      .catch(error=>{if(error.name!=='AbortError')setError(error);});
    return()=>controller.abort();
  },[api,endpoint,classId,revision,stages]);
  return <section className="admission-overview" aria-label={isStudents?'Student counts':'Admission counts'}><div className="admission-overview-heading"><div><h2>{isStudents?'Students at a glance':'Admissions at a glance'}</h2><p>{classId?<><ReferenceLabel module="classes" id={classId}/> · </>:'All classes · '}Counts include every {isStudents?'student':'application'} in this class selection.</p></div>{!isStudents&&<span>Completed = enrolled</span>}</div><ErrorNotice error={error}/><div className={'admission-counts'+(isStudents?' student-counts':'')}>{stages.map(([value,label,Icon,tone])=><button key={tone} className={'admission-count '+tone+(status===value?' selected':'')} aria-pressed={status===value} onClick={()=>onSelect(value)}><span className="admission-count-label"><Icon size={17}/>{label}</span><strong>{error?'—':counts?.[value]??'…'}</strong><small>{isStudents?(value?'View students':'View all students'):value==='Accepted'?'Successfully enrolled':value?'View applications':'View all applications'}</small></button>)}</div></section>;
}
export function AdmissionCards({rows,canWrite,editable,navigate,onConfirm}) {
  const [idApplication,setIdApplication]=useState(null);
  return <><div className="admission-cards">{rows.map(record=><article className="admission-card" key={record.id}><div className="admission-card-head"><span className="admission-avatar">{(record.name||'?').split(' ').filter(Boolean).slice(0,2).map(part=>part[0]).join('').toUpperCase()}</span><div><button className="record-link" onClick={()=>navigate('admissions/'+record.id)}>{record.name}</button><small>Application #{record.id}</small></div><StatusBadge value={record.status==='Accepted'?'Completed':record.status}/></div><div className="admission-card-class"><GraduationCap size={17}/><ReferenceLabel module="classes" id={record.class_id}/></div><dl className="admission-contact"><div><dt><Mail size={15}/><span>Guardian email</span></dt><dd>{record.email||'Not provided'}</dd></div><div><dt><Phone size={15}/><span>Phone</span></dt><dd>{record.phone||'Not provided'}</dd></div></dl><div className="admission-card-actions"><button className="outline" onClick={()=>navigate('admissions/'+record.id)}><Eye size={15}/>Details</button>{record.status==='Accepted'&&<button className="outline" onClick={()=>setIdApplication(record)}><IdCard size={15}/>Sample ID Card</button>}{editable(record)&&<><button className="admission-icon-button" aria-label={`Edit ${record.name}`} title="Edit application" onClick={()=>navigate('admissions/'+record.id+'/edit')}><Pencil size={15}/></button><button className="admission-icon-button admission-delete" aria-label={`Delete ${record.name}`} title="Delete application" onClick={()=>onConfirm({action:'delete',record})}><Trash2 size={15}/></button></>}{canWrite&&!['Accepted','Rejected'].includes(record.status)&&<button className="primary admission-enroll" onClick={()=>onConfirm({action:'enroll',record})}><CheckCircle size={15}/>Enroll</button>}</div></article>)}</div>{idApplication&&<StudentIdCard application={idApplication} onClose={()=>setIdApplication(null)}/>}</>;
}
