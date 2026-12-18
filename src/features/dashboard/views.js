export const dashboardViews=[['admin-dashboard','Admin Dashboard','admin'],['teacher-dashboard','Teacher Dashboard','teacher'],['student-dashboard','Student Dashboard','student'],['parent-dashboard','Parent Dashboard','parent']];
export function canOpenDashboard(user,role){return user.role==='admin'||user.role===role;}
export function dashboardRole(page,user){return page==='dashboard'?user.role:dashboardViews.find(([route])=>route===page)?.[2];}
