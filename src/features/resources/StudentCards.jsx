import React,{useState} from 'react';
import {Eye,Pencil,Trash2,Mail,Phone,GraduationCap,Users,IdCard} from 'lucide-react';
import {ReferenceLabel} from '../../components/References';
import {StatusBadge} from '../../components/Feedback';
import StudentIdCard from './StudentIdCard';

export default function StudentCards({rows,editable,navigate,onConfirm}) {
  const [showIdCard,setShowIdCard]=useState(false);
  return <><div className="admission-cards student-cards">{rows.map(record=><article className="admission-card" key={record.id}>
    <div className="admission-card-head"><span className="admission-avatar">{(record.name||'?').split(' ').filter(Boolean).slice(0,2).map(part=>part[0]).join('').toUpperCase()}</span><div><button className="record-link" onClick={()=>navigate('students/'+record.id)}>{record.name}</button><small>Admission no. {record.roll||'—'}</small></div><StatusBadge value={record.status}/></div>
    <div className="admission-card-class"><GraduationCap size={17}/><ReferenceLabel module="classes" id={record.class_id}/></div>
    <dl className="admission-contact"><div><dt><Users size={15}/><span>Parent / guardian</span></dt><dd>{record.parent_id?<ReferenceLabel module="parents" id={record.parent_id}/>:'Not linked'}</dd></div><div><dt><Mail size={15}/><span>Email</span></dt><dd>{record.email||'Not provided'}</dd></div><div><dt><Phone size={15}/><span>Phone</span></dt><dd>{record.phone||'Not provided'}</dd></div></dl>
    <div className="admission-card-actions"><button className="outline" onClick={()=>navigate('students/'+record.id)}><Eye size={15}/>Details</button><button className="outline" onClick={()=>setShowIdCard(true)}><IdCard size={15}/>Sample ID Card</button>{editable(record)&&<><button className="admission-icon-button" aria-label={`Edit ${record.name}`} title="Edit student" onClick={()=>navigate('students/'+record.id+'/edit')}><Pencil size={15}/></button><button className="admission-icon-button admission-delete" aria-label={`Delete ${record.name}`} title="Delete student" onClick={()=>onConfirm({action:'delete',record})}><Trash2 size={15}/></button></>}</div>
  </article>)}</div>{showIdCard&&<StudentIdCard onClose={()=>setShowIdCard(false)}/>}</>;
}
