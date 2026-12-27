window.staffExcel=(()=>{
 const encode=s=>new TextEncoder().encode(s);
 const xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 // Store the workbook parts without compression so exports also work offline.
 function zip(files){
  const parts=[],directory=[];
  let offset=0;
  const u16=x=>[x&255,x>>>8&255],u32=x=>[...u16(x),...u16(x>>>16)];
  for(const [path,content] of Object.entries(files)){
   const name=encode(path),data=encode(content);
   let crc=-1;
   for(const b of data){
    crc^=b;
    for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
   }
   const fields=[20,0,0,0,0,0,0,0,33,0,...u32(~crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0];
   const header=new Uint8Array([80,75,3,4,...fields,...name]);
   parts.push(header,data);
   directory.push(new Uint8Array([80,75,1,2,20,0,...fields,...Array(10).fill(0),...u32(offset),...name]));
   offset+=header.length+data.length;
  }
  const count=u16(directory.length);
  return new Blob([...parts,...directory,new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,...u32(directory.reduce((n,item)=>n+item.length,0)),...u32(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 function workbook(rows){
  const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const links=entries=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+entries.map(([type,path],i)=>`<Relationship Id="rId${i+1}" Type="${rel}/${type}" Target="${path}"/>`).join('')+'</Relationships>';
  const cols=rows[0].map((_,i)=>{
   const width=rows.reduce((w,row)=>Math.max(w,String(row[i]??'').length+5),16);
   return `<col min="${i+1}" max="${i+1}" width="${Math.min(width,65)}" customWidth="1"/>`;
  }).join('');
  const data=rows.map((row,i)=>`<row r="${i+1}" ht="${i?22:28}" customHeight="1">`+row.map((cell,j)=>`<c r="${String.fromCharCode(65+j)}${i+1}" t="inlineStr" s="${i?0:1}"><is><t xml:space="preserve">${xml(cell)}</t></is></c>`).join('')+'</row>').join('');
  return zip({
   '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+[['workbook.xml','sheet.main'],['worksheets/sheet1.xml','worksheet'],['styles.xml','styles']].map(([path,type])=>`<Override PartName="/xl/${path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${type}+xml"/>`).join('')+'</Types>',
   '_rels/.rels':links([['officeDocument','xl/workbook.xml']]),
   'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="Records" sheetId="1" r:id="rId1"/></sheets></workbook>`,
   'xl/_rels/workbook.xml.rels':links([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]),
   'xl/styles.xml':`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF00777C"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
   'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${data}</sheetData><autoFilter ref="A1:${String.fromCharCode(64+rows[0].length)}${rows.length}"/></worksheet>`
  });
 }
 function button(parent,source){
  const b=document.createElement('button');
  b.type='button';b.className='staffExport';b.textContent='Export Excel';
  b.onclick=()=>{
   const [name,rows]=source();
   const link=document.createElement('a');
   link.href=URL.createObjectURL(workbook(rows));
   link.download=name.replace(/[\\/:*?"<>|]/g,'-')+'.xlsx';
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  const heading=parent.closest('.lb-panel-heading,.mg-panel-heading,.ap-inbox-heading')||parent;
  const count=heading.querySelector('.lb-tag,#positionCount,.personal-timesheet-count,#result-count,#inbox-count');
  const group=document.createElement('span');
  group.className='exportGroup';
  if(count){count.before(group);group.append(count)}
  else heading.append(group);
  group.append(b);return b;
 }
 const fields={name:'Employee',email:'Work email',phone:'Contact number',department:'Department',position:'Job title',joined:'Start date',type:'Employment type',status:'Employment status'};
 function employees(list){
  return [Object.values(fields),...list.map(p=>Object.keys(fields).map(k=>p[k]))];
 }
 function profile(p,info){
  const labels={...fields,gender:'Gender',birth:'Date of birth',nationality:'Nationality',personalEmail:'Personal email',address:'Home address',emergencyName:'Emergency contact',relationship:'Relationship',emergencyPhone:'Emergency phone',alternatePhone:'Alternate phone'};
  return [['Field','Details'],...Object.entries(labels).map(([key,label])=>[label,p[key]??info[key]])];
 }
 function update(parent,name,columns,rows){
  if(!parent)return;
  if(!parent.excelLink)parent.excelLink=button(parent,()=>parent.excelData);
  parent.excelData=[name,[columns,...rows]];
  parent.excelLink.disabled=!rows.length;
 }
 return {button,employees,profile,update};
})();
