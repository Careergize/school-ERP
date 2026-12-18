import React from 'react';
import {Download} from 'lucide-react';
import {Modal} from '../../components/Feedback';

export default function StudentIdCard({onClose}) {
  const sampleUrl=`${import.meta.env.BASE_URL}student-id-card-sample.jpg`;
  function downloadSample(){
    const link=document.createElement('a');
    link.href=sampleUrl;
    link.download='Student ID Card Sample.jpg';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
  return <Modal title="Sample student ID card" subtitle="Design reference" onClose={onClose}><div className="student-id-sample"><img src={sampleUrl} alt="Sample student ID card design with maroon and navy styling, a student portrait, grade, and contact details"/><p>Sample design only. Student ID card generation will be added after the school provides its final design.</p></div><div className="modal-footer"><button className="outline" onClick={onClose}>Close</button><button type="button" className="primary" onClick={downloadSample}><Download size={16}/>Download sample</button></div></Modal>;
}
