export function averageBy(rows,key,value){
  const groups=new Map();
  for(const row of rows){const number=Number(row[value]);if(row[key]==null||row[value]==null||row[value]===''||!Number.isFinite(number))continue;const item=groups.get(row[key])||{id:row[key],sum:0,count:0};item.sum+=number;item.count++;groups.set(row[key],item);}
  return [...groups.values()].map(item=>({...item,average:item.sum/item.count})).sort((a,b)=>b.average-a.average||a.id-b.id);
}
export function monthlyCounts(rows,field,year){
  const values=Array(12).fill(0);
  for(const row of rows){const value=String(row[field]||'');if(!/^\d{4}-\d{2}-\d{2}/.test(value)||Number(value.slice(0,4))!==year)continue;const month=Number(value.slice(5,7))-1;if(month>=0&&month<12)values[month]++;}
  return values;
}
export function countBy(rows,key){return rows.reduce((counts,row)=>{const value=row[key];if(value!==null&&value!==undefined&&value!=='')counts[value]=(counts[value]||0)+1;return counts;},{});}
export function riskBand(score){return score<40?'High':score<60?'Medium':'Low';}
export async function loadRecords(api,endpoint,signal){
  const rows=[];let page=1;
  while(page){const result=await api(endpoint+'?page_size=100&page='+page,'GET',undefined,{signal});rows.push(...result.results);page=result.next;}
  return rows;
}
