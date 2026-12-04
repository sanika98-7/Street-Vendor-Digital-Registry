const STORAGE_KEY = 'streetVendorRegistry.v1';
const sampleVendors = [
  {id:'SV001',name:'Ravi Kumar',business:'Vegetable seller',area:'Jayanagar',phone:'9876543210',status:'Active',notes:'Sample record'},
  {id:'SV002',name:'Asha Devi',business:'Flower seller',area:'Malleshwaram',phone:'9876501234',status:'Pending',notes:'Sample record'},
  {id:'SV003',name:'Imran Khan',business:'Tea stall',area:'Majestic',phone:'9876512340',status:'Active',notes:'Sample record'}
];
let vendors = loadVendors();
const $ = id => document.getElementById(id);
function loadVendors(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved===null?sampleVendors:JSON.parse(saved)}catch{return sampleVendors}}
function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(vendors))}
function render(){
  const query=$('searchInput').value.trim().toLowerCase(), filter=$('statusFilter').value;
  const filtered=vendors.filter(v=>(filter==='all'||v.status===filter)&&[v.id,v.name,v.business,v.area,v.phone].some(x=>x.toLowerCase().includes(query)));
  $('vendorRows').innerHTML=filtered.map(v=>`<tr><td>${escapeHTML(v.id)}</td><td>${escapeHTML(v.name)}</td><td>${escapeHTML(v.business)}</td><td>${escapeHTML(v.area)}</td><td>${escapeHTML(v.phone)}</td><td><span class="status ${v.status}">${v.status}</span></td><td><button class="action" data-edit="${v.id}">Edit</button><button class="action delete" data-delete="${v.id}">Delete</button></td></tr>`).join('');
  $('emptyState').hidden=filtered.length!==0;
  $('totalCount').textContent=vendors.length;$('activeCount').textContent=vendors.filter(v=>v.status==='Active').length;$('pendingCount').textContent=vendors.filter(v=>v.status==='Pending').length;
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openForm(v=null){$('vendorForm').reset();$('editId').value=v?.id||'';$('dialogTitle').textContent=v?'Edit vendor':'Add vendor';if(v){for(const key of ['name','business','area','phone','status','notes'])$(key).value=v[key]||''}$('vendorDialog').showModal()}
function closeForm(){$('vendorDialog').close()}
$('addBtn').addEventListener('click',()=>openForm());$('closeBtn').addEventListener('click',closeForm);$('cancelBtn').addEventListener('click',closeForm);
$('vendorForm').addEventListener('submit',e=>{e.preventDefault();const editId=$('editId').value;const data={id:editId||`SV${String(Date.now()).slice(-6)}`,...Object.fromEntries(['name','business','area','phone','status','notes'].map(k=>[k,$(k).value.trim()]))};if(editId)vendors=vendors.map(v=>v.id===editId?data:v);else vendors.unshift(data);persist();render();closeForm()});
$('vendorRows').addEventListener('click',e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit){const v=vendors.find(x=>x.id===edit);if(v)openForm(v)}if(del&&confirm('Delete this vendor record?')){vendors=vendors.filter(v=>v.id!==del);persist();render()}});
$('searchInput').addEventListener('input',render);$('statusFilter').addEventListener('change',render);
$('exportBtn').addEventListener('click',()=>{const cols=['id','name','business','area','phone','status','notes'];const csv=[cols.join(','),...vendors.map(v=>cols.map(k=>`"${String(v[k]||'').replace(/"/g,'""')}"`).join(','))].join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='street-vendor-registry.csv';a.click();URL.revokeObjectURL(url)});
render();
