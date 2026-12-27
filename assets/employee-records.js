const staffDirectory = (() => {
 const staff=[{name:'Lee Wan Chyn (HR)',email:'person01@example.com',id:'900101-14-0001',phone:'60 123456789',department:'Human Resource',position:'Business Analyst',gender:'Female',type:'Full Time',status:'Onboarded',joined:'01/09/2026',initials:'LC'},{name:'WCL (HR for FB)',email:'person02@example.com',id:'900101-14-0002',phone:'60 123456789',department:'Software Development',position:'Lead Software Engineer / Tech Lead',gender:'Female',type:'Full Time',status:'Onboarded',joined:'01/11/2019',initials:'WC'}];
 const key=person=>'omnee.position.v1.'+person.email;
 const storage='omnee.demo.staff.v1';
 function changes(){return JSON.parse(omneeWorkspace.session.getItem(storage)||'{}')}
 function save(person){
  const updates=changes();
  updates[person.id]=person;
  omneeWorkspace.session.setItem(storage,JSON.stringify(updates));
 }
 function read(){
  let updates={};
  try{updates=changes()}catch{}

  return [...staff,...Object.values(updates).filter(p=>!staff.some(s=>s.id===p.id))].map(original=>{
   const person=updates[original.id]||original;
   let position=person.position;
   try{if(staff.includes(original))position=omneeWorkspace.local.getItem(key(original))||position}catch{}
   return {...person,position};
  });
 }
 const catalogKey='omnee.positionTitles.v1';
 function titles(){
  const known=[...staff,...read()].map(p=>p.position);
  try{known.push(...JSON.parse(omneeWorkspace.local.getItem(catalogKey)||'[]'))}catch{}
  return [...new Set(known)];
 }
 function addTitle(title){
  const all=titles();
  if(all.some(t=>t.toLowerCase()===title.toLowerCase()))return false;
  omneeWorkspace.local.setItem(catalogKey,JSON.stringify([...all,title]));
  return true;
 }
 return {read,titles,addTitle,save,setPosition(person,title){
  const original=staff.find(p=>p.id===person.id);
  if(original)omneeWorkspace.local.setItem(key(original),title);
  else save({...person,position:title});
 }};
})();
