export const categories=['Server','Network','Database','Application','Security','Other'];
export const severities=['Low','Medium','High','Critical'];
export const statuses=['Open','In progress','Resolved'];
export function validate(body){
 if(body===null||typeof body!=='object'||Array.isArray(body)) throw Error('Invalid request body');
 const {title,description,category,severity,status,assignee='',solution=''}=body;
 if(typeof title!=='string'||title.trim().length<3||title.length>120) throw Error('Title must contain 3–120 characters');
 if(typeof description!=='string'||!description.trim()||description.length>2000) throw Error('Description is required (max 2000 characters)');
 if(!categories.includes(category)||!severities.includes(severity)||!statuses.includes(status)) throw Error('Invalid category, severity or status');
 if(typeof assignee!=='string'||assignee.length>100||typeof solution!=='string'||solution.length>2000) throw Error('Invalid assignee or solution');
 if(status==='Resolved'&&!solution.trim()) throw Error('Enter a solution before resolving');
 return {title:title.trim(),description:description.trim(),category,severity,status,assignee:assignee.trim(),solution:solution.trim()};
}
export function deadline(created,severity){return new Date(new Date(created).getTime()+({Critical:2,High:8,Medium:24,Low:72}[severity])*3600000);}
