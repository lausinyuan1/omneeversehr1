const page = document.querySelector('#page');
const employees = [['Demo Employee A','Design'],['Demo Employee B','Operations'],['Demo Employee C','Finance']];
const claims = [['Demo Employee A','Office supplies','48.00'],['Demo Employee C','Local travel','32.50']];
const approved = new Set();
const balances = [['Annual leave',9,14],['Medical leave',12,14],['Personal leave',2,3]];
function table(headers,rows){return '<article><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></article>'}
function render(){
 const route=location.hash.slice(1);const view=['employees','leave','claims'].includes(route)?route:'dashboard';
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(view==='employees'){page.innerHTML='<h1>Employees</h1><p>Directory for the demo workspace.</p>'+table(['Employee','Team'],employees);return}
 if(view==='leave'){page.innerHTML='<h1>Leave management</h1><p>Demo Employee A · Remaining balances</p><div class="cards">'+balances.map(([name,left,total])=>'<div class="card">'+name+'<strong>'+left+' days</strong><progress aria-label="'+name+' remaining" value="'+left+'" max="'+total+'"></progress><small>'+left+' of '+total+' days available</small></div>').join('')+'</div>';return}
 if(view==='claims'){page.innerHTML='<h1>Claims</h1><p>Try approving a sample claim. Changes reset when you refresh.</p>'+table(['Employee','Expense','Amount','Review'],claims.map(([person,item,amount],i)=>[person,item,'RM '+amount,approved.has(i)?'Approved':'<button data-id="'+i+'">Approve</button>']));return}
 page.innerHTML='<h1>Dashboard</h1><p>People and approvals at a glance.</p><div class="cards">'+[['employees','Employees',employees.length],['claims','Pending claims',claims.length-approved.size],['leave','Annual leave balance','9 days']].map(([id,label,n])=>'<a class="card" href="#'+id+'">'+label+'<strong>'+n+'</strong></a>').join('')+'</div><h2>Expense requests</h2>'+table(['Employee','Expense','Status'],claims.map(([person,item],i)=>[person,item,approved.has(i)?'Approved':'Pending']));
}
page.addEventListener('click',event=>{const button=event.target.closest('button[data-id]');if(button){approved.add(Number(button.dataset.id));render()}});
window.addEventListener('hashchange',render);render();