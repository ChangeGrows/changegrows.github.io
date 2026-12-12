import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.57.4';
const sb=createClient('https://jfynoljufsdmkemvzovr.supabase.co','sb_publishable_NheuGOZXLf63inbI80kM0Q_F5Uu4GnR',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const mode=document.body.dataset.mode;
const root=document.getElementById('portal-root');
const authRoot=document.getElementById('auth-root');
const emailBox=document.getElementById('email');
const status=document.getElementById('status');
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=(text,err=false)=>{status.textContent=text;status.style.color=err?'#9a2f29':'#2e6149';};
const elt=(tag,attrs={},children=[])=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='text')e.textContent=v;else e.setAttribute(k,v);}children.forEach(c=>e.append(c));return e};
function setContent(html){root.innerHTML=html}
function hideForm(){document.getElementById('auth-panel').hidden=true;document.getElementById('signed-in').hidden=false}
function showForm(){document.getElementById('auth-panel').hidden=false;document.getElementById('signed-in').hidden=true;root.innerHTML=''}
async function current(){const {data,error}=await sb.auth.getUser();return error?null:data.user;}
document.getElementById('send-link').addEventListener('submit',async e=>{e.preventDefault();const email=emailBox.value.trim();if(!email)return;msg('Sending your secure sign-in link…');const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname+location.search}});msg(error?error.message:'Check your email for the sign-in link.',!!error);});
document.getElementById('sign-out').addEventListener('click',async()=>{await sb.auth.signOut();showForm();msg('Signed out.');});
async function load(){const user=await current();if(!user){showForm();return;}hideForm();document.getElementById('signed-email').textContent=user.email||'Signed in';if(mode==='careers')return careers(user);if(mode==='investors')return investors(user);if(mode==='admin')return admin(user);}
async function careers(user){
const careerParams=new URLSearchParams(location.search);
const desiredDepartment=careerParams.get('department')||'';
const desiredJob=careerParams.get('job')||'';
const track=careerParams.get('track')||'';
setContent('<h2>My applications</h2><div id="my-apps" class="panel">Loading…</div><h2 id="apply-heading">Share your interest</h2><p id="apply-explainer">Register your interest for future opportunities, or apply to a position that is currently open.</p><form id="apply" class="panel"><label>Opportunity<select name="job"><option value="">Talent network · future opportunities</option></select></label><label>Full name<input name="name" required minlength="2" maxlength="150"></label><label>Preferred department<select name="dept" required><option value="">Choose a department</option><option>Research & Engineering</option><option>Design & Creative</option><option>Business & Operations</option><option>Trust & Safety</option><option>Marketing & Growth</option><option>Student & Internship</option></select></label><label>Portfolio URL (optional)<input name="portfolio" type="url" maxlength="1000"></label><label>Tell us about your interests<textarea name="note" rows="4" maxlength="5000"></textarea></label><label>Résumé (PDF, max 5 MB)<input name="resume" type="file" accept="application/pdf,.pdf" required></label><label style="font-weight:400"><input type="checkbox" name="consent" required style="width:auto;display:inline;margin-right:8px">I agree that ChangeGrows may store and review my submission for recruitment purposes.</label><button type="submit">Submit interest</button><p class="feedback" id="apply-status" aria-live="polite"></p></form>');
const {data:openJobs,error:jobsError}=await sb.from('corporate_jobs').select('id,title,department').eq('published',true).order('title');
const jobOptions=document.querySelector('#apply [name=job]');
const matchingJob=(openJobs||[]).find(j=>j.id===desiredJob);
for(const job of openJobs||[]){
 const option=elt('option',{value:job.id,text:job.title+' · '+job.department});
 if(matchingJob?.id===job.id)option.selected=true;
 jobOptions.append(option);
}
const departments=document.querySelector('#apply [name=dept]');
if(matchingJob){departments.value=matchingJob.department;document.getElementById('apply-heading').textContent='Apply for '+matchingJob.title;document.getElementById('apply-explainer').textContent='This is a currently published position.';}
else if(desiredDepartment&&Array.from(departments.options).some(o=>o.value===desiredDepartment)){
 departments.value=desiredDepartment;
 document.getElementById('apply-heading').textContent=desiredDepartment+' · future opportunities';
 document.getElementById('apply-explainer').textContent='Share your résumé for future positions in this department. There are no advertised openings in this area at present; this submission does not guarantee an interview or offer.';
}
else if(track==='talent'){
 document.getElementById('apply-heading').textContent='Join the talent network';
 document.getElementById('apply-explainer').textContent='Share your background so ChangeGrows can consider you for future opportunities.';
}
if(jobsError)document.getElementById('apply-explainer').textContent+=' Current role availability could not be loaded.';
jobOptions.addEventListener('change',()=>{
 const selected=(openJobs||[]).find(j=>j.id===jobOptions.value);
 if(selected)departments.value=selected.department;
});const refresh=async()=>{const {data,error}=await sb.from('corporate_applications').select('id,department,status,submitted_at').eq('applicant_id',user.id).order('submitted_at',{ascending:false});document.getElementById('my-apps').innerHTML=error?safe(error.message):data.length?data.map(a=>'<div class="line"><strong>'+safe(a.department||'Application')+'</strong><span>'+safe(a.status.replaceAll('_',' '))+' · '+safe(new Date(a.submitted_at).toLocaleDateString())+'</span></div>').join(''):'No applications submitted yet.';};
await refresh();
const interviewsSection=elt('section');interviewsSection.innerHTML='<h2>My interviews</h2><div id="my-interviews" class="panel">Loading…</div>';document.getElementById('apply').before(interviewsSection);
const {data:interviews,error:interviewError}=await sb.from('corporate_interviews').select('scheduled_for,meeting_url,application_id').order('scheduled_for',{ascending:true});
const interviewPanel=document.getElementById('my-interviews');
interviewPanel.innerHTML=interviewError?safe(interviewError.message):(interviews?.length?'':'No interviews scheduled.');
for(const i of interviews||[]){const row=elt('div',{class:'line'},[elt('strong',{text:new Date(i.scheduled_for).toLocaleString()})]);if(i.meeting_url){try{const url=new URL(i.meeting_url);if(url.protocol==='https:'){const link=elt('a',{href:url.href,target:'_blank',rel:'noopener noreferrer',text:'Join meeting'});row.append(link);}}catch{}}interviewPanel.append(row);}
document.getElementById('apply').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,output=document.getElementById('apply-status'),file=f.elements.namedItem('resume').files[0];if(!file||file.size>5*1024*1024||file.type!=='application/pdf'){output.textContent='Please choose a PDF under 5 MB.';return;}output.textContent='Uploading your résumé…';const path=user.id+'/'+crypto.randomUUID()+'.pdf';const up=await sb.storage.from('corporate-resumes').upload(path,file,{contentType:'application/pdf',upsert:false});if(up.error){output.textContent=up.error.message;return;}const {error}=await sb.from('corporate_applications').insert({applicant_id:user.id,job_id:f.elements.namedItem('job').value||null,full_name:f.elements.namedItem('name').value.trim(),email:user.email,department:f.elements.namedItem('dept').value,portfolio_url:f.elements.namedItem('portfolio').value||null,cover_note:f.elements.namedItem('note').value||null,resume_path:path});output.textContent=error?'We received the résumé upload, but could not save your application: '+error.message:(f.elements.namedItem('job').value?'Your application has been submitted.':'Your interest has been submitted to the talent network.');if(!error){f.reset();if(desiredDepartment)departments.value=desiredDepartment;await refresh();}});
}
async function investors(user){
setContent('<h2>Investor documents</h2><p>Confidential materials are available only to approved accounts.</p><div id="investor-access" class="panel">Checking account status…</div><div id="investor-docs" class="panel">Checking documents…</div>');
// Claim any previously submitted inquiry only after verifying the signed-in email.
await sb.rpc('corporate_claim_investor_inquiries');
const access=document.getElementById('investor-access');
const {data:approvals,error:approvalError}=await sb.from('corporate_investor_access').select('revoked_at,approved_at').eq('investor_id',user.id).limit(1);
const approved=!approvalError&&approvals?.some(a=>a.revoked_at===null);
access.textContent=approvalError?'Unable to verify access.':approved?'Your investor access is approved.':'Your account has not been approved for confidential documents.';
const docs=document.getElementById('investor-docs');
if(!approved){docs.textContent='Document access is restricted. You may send an inquiry without signing in.';const link=elt('a',{href:'/investors/inquiries/',text:'Contact investor relations'});docs.append(document.createTextNode(' '),link);return;}
const {data,error}=await sb.from('corporate_investor_documents').select('id,title,storage_path').eq('published',true).eq('audience','approved_investors').order('created_at',{ascending:false});
docs.innerHTML='';
if(error){docs.textContent='Unable to load documents: '+error.message;return;}
if(!data?.length){docs.textContent='No documents are currently shared with your account.';return;}
for(const d of data){
 const row=elt('div',{class:'line'},[elt('strong',{text:d.title})]);
 const btn=elt('button',{type:'button',text:'Open PDF'});
 btn.addEventListener('click',async()=>{
  // Reserve the viewer in the direct click gesture, before awaiting network calls.
  const viewer=window.open('','_blank');
  if(viewer)viewer.opener=null;
  btn.disabled=true;
  try{
   const record=await sb.rpc('corporate_record_document_link',{p_document_id:d.id});
   if(record.error)throw record.error;
   const signed=await sb.storage.from('corporate-investor-docs').createSignedUrl(d.storage_path,60);
   if(signed.error)throw signed.error;
   if(viewer)viewer.location.replace(signed.data.signedUrl);
   else window.location.assign(signed.data.signedUrl);
  }catch(err){if(viewer)viewer.close();msg(err.message||'Unable to open this document.',true);}
  finally{btn.disabled=false;}
 });
 row.append(btn);docs.append(row);
}
}

async function admin(user){
const {data:role,error:roleError}=await sb.rpc('corporate_portal_role');
if(roleError || !['founder','recruiter','investor_relations'].includes(role)){setContent('<div class="panel"><h2>Staff access required</h2><p>This area is only available to authorized ChangeGrows staff.</p></div>');return;}
setContent('<h2>Recruitment</h2><div id="admin-careers" class="panel">Loading…</div><h2>Investor inquiries</h2><div id="admin-investors" class="panel">Loading…</div><h2>Investor document access</h2><div id="admin-docs" class="panel">Loading…</div>');
const careersPanel=document.getElementById('admin-careers'),investorsPanel=document.getElementById('admin-investors'),docsPanel=document.getElementById('admin-docs');
const [{data:apps,error:ae},{data:ins,error:ie},{data:docs,error:de}]=await Promise.all([sb.from('corporate_applications').select('id,full_name,email,department,status,submitted_at,resume_path').order('submitted_at',{ascending:false}).limit(100),sb.from('corporate_investor_inquiries').select('id,requester_id,full_name,email,organization,investor_type,status,message,meeting_at,meeting_url,created_at').order('created_at',{ascending:false}).limit(100),sb.from('corporate_investor_documents').select('id,title,published,audience').limit(100)]);
if(ae||ie||de){const text='Access is restricted to authorized ChangeGrows staff. Staff access is granted separately by the database administrator.';careersPanel.textContent=text;investorsPanel.textContent=text;docsPanel.textContent=text;return;}
careersPanel.innerHTML=apps.length?'':'No applicants yet.';
for(const a of apps){const row=elt('div',{class:'line'},[elt('strong',{text:a.full_name+' — '+(a.department||'General')}),elt('small',{text:a.email})]);const select=elt('select');for(const s of ['submitted','in_review','shortlisted','interview','declined','offer']){const o=elt('option',{value:s,text:s.replaceAll('_',' ')});if(a.status===s)o.selected=true;select.append(o)}select.addEventListener('change',async()=>{const {error}=await sb.from('corporate_applications').update({status:select.value,reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',a.id);msg(error?error.message:'Candidate status updated.',!!error);});const b=elt('button',{type:'button',text:'View résumé'});b.addEventListener('click',async()=>{const {data,error}=await sb.storage.from('corporate-resumes').createSignedUrl(a.resume_path,60);if(error)msg(error.message,true);else window.open(data.signedUrl,'_blank','noopener')});const when=elt('input',{type:'datetime-local','aria-label':'Interview date and time'}),meeting=elt('input',{type:'url',placeholder:'Meeting URL (optional)','aria-label':'Meeting URL'}),schedule=elt('button',{type:'button',text:'Schedule interview'});schedule.addEventListener('click',async()=>{if(!when.value){msg('Choose an interview date and time.',true);return;}const {error}=await sb.from('corporate_interviews').insert({application_id:a.id,scheduled_for:new Date(when.value).toISOString(),meeting_url:meeting.value||null,created_by:user.id});if(error)msg(error.message,true);else{await sb.from('corporate_applications').update({status:'interview',reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',a.id);msg('Interview scheduled.');}});row.append(select,b,when,meeting,schedule);careersPanel.append(row);}
investorsPanel.innerHTML='';
const summary=elt('div',{class:'investor-summary'},[
 elt('strong',{text:'Total inquiries: '+ins.length}),
 elt('span',{text:'New: '+ins.filter(i=>i.status==='received').length}),
 elt('span',{text:'In review: '+ins.filter(i=>i.status==='reviewing').length})
]);investorsPanel.append(summary);
if(!ins.length)investorsPanel.append(elt('p',{text:'No investor inquiries yet.'}));
const {data:noteData,error:noteError}=await sb.from('corporate_investor_internal_notes').select('inquiry_id,body,created_at').order('created_at',{ascending:false}).limit(200);
const notesByInquiry=new Map();
if(!noteError)for(const n of noteData||[]){const list=notesByInquiry.get(n.inquiry_id)||[];list.push(n);notesByInquiry.set(n.inquiry_id,list);}
for(const a of ins){
 const card=elt('article',{class:'investor-card'});
 card.append(
  elt('div',{class:'investor-card-title'},[
   elt('strong',{text:a.full_name}),
   elt('span',{text:a.organization||'Individual investor'})
  ]),
  elt('div',{class:'investor-meta'},[
   elt('span',{text:(a.investor_type||'Investor').replaceAll('_',' ')}),
   elt('span',{text:a.created_at?new Date(a.created_at).toLocaleDateString():'Unknown date'})
  ]),
  elt('p',{text:a.message})
 );
 const reply=elt('a',{class:'investor-reply',href:'mailto:'+encodeURIComponent(a.email)+'?subject='+encodeURIComponent('ChangeGrows investor inquiry'),text:'Reply by email'});
 card.append(reply);
 const selectLabel=elt('label',{text:'Inquiry status'});
 const sel=elt('select');
 for(const value of ['received','reviewing','responded','approved','declined','closed']){
  const opt=elt('option',{value,text:value.replaceAll('_',' ')});
  if(value===a.status)opt.selected=true;sel.append(opt);
 }
 sel.addEventListener('change',async()=>{
  const {error}=await sb.from('corporate_investor_inquiries').update({status:sel.value,reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',a.id);
  msg(error?error.message:'Inquiry status updated.',!!error);
 });
 selectLabel.append(sel);card.append(selectLabel);
 const meeting=elt('div',{class:'investor-meeting'});
 const when=elt('input',{type:'datetime-local','aria-label':'Meeting date and time'});
 if(a.meeting_at){const d=new Date(a.meeting_at);const local=new Date(d.getTime()-d.getTimezoneOffset()*60000);when.value=local.toISOString().slice(0,16);}
 const url=elt('input',{type:'url',placeholder:'https://… (meeting link)','aria-label':'Meeting URL'});
 url.value=a.meeting_url||'';
 const saveMeeting=elt('button',{type:'button',text:'Save meeting'});
 saveMeeting.addEventListener('click',async()=>{
  if(url.value&&(!url.checkValidity()||!url.value.startsWith('https://'))){msg('Use a valid HTTPS meeting link.',true);return;}
  const value=when.value?new Date(when.value).toISOString():null;
  const {error}=await sb.from('corporate_investor_inquiries').update({meeting_at:value,meeting_url:url.value||null,reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',a.id);
  msg(error?error.message:'Meeting details saved.',!!error);
 });
 meeting.append(elt('h4',{text:'Meeting'}),when,url,saveMeeting);
 card.append(meeting);
 const privateNotes=elt('div',{class:'investor-notes'},[elt('h4',{text:'Private notes'})]);
 for(const note of notesByInquiry.get(a.id)||[])privateNotes.append(elt('p',{text:note.body}));
 const noteEntry=elt('textarea',{rows:'2',maxlength:'3000',placeholder:'Internal note (not visible to the investor)','aria-label':'Internal note'});
 const addNote=elt('button',{type:'button',text:'Add note'});
 addNote.addEventListener('click',async()=>{
  const body=noteEntry.value.trim();if(!body)return;
  const {error}=await sb.from('corporate_investor_internal_notes').insert({inquiry_id:a.id,author_id:user.id,body});
  if(error){msg(error.message,true);return;}
  privateNotes.insertBefore(elt('p',{text:body}),noteEntry);
  noteEntry.value='';msg('Private note saved.');
 });
 privateNotes.append(noteEntry,addNote);card.append(privateNotes);
 const controls=elt('div',{class:'investor-access-controls'});
 const approve=elt('button',{type:'button',text:'Approve document access'});
 const revoke=elt('button',{type:'button',text:'Revoke access'});
 if(!a.requester_id){
  approve.disabled=true;revoke.disabled=true;
  controls.append(elt('p',{text:'Access becomes available after this investor verifies their email and signs in to the private investor portal.'}));
  const invite=elt('a',{class:'investor-reply',href:'mailto:'+encodeURIComponent(a.email)+'?subject='+encodeURIComponent('ChangeGrows investor account verification')+'&body='+encodeURIComponent('Please verify your email using https://changegrowsinc.com/investors/portal/ so we can review your access request.'),text:'Invite to verify account'});
  controls.append(invite);
 }else{
  approve.addEventListener('click',async()=>{
   const {error}=await sb.from('corporate_investor_access').upsert({investor_id:a.requester_id,approved_by:user.id,approved_at:new Date().toISOString(),revoked_at:null},{onConflict:'investor_id'});
   msg(error?error.message:'Document access approved. An audit entry was recorded.',!!error);
  });
  revoke.addEventListener('click',async()=>{
   const {error}=await sb.from('corporate_investor_access').update({revoked_at:new Date().toISOString()}).eq('investor_id',a.requester_id);
   msg(error?error.message:'Document access revoked.',!!error);
  });
 }
 controls.append(approve,revoke);card.append(controls);investorsPanel.append(card);
}
const logPanel=elt('section',{class:'panel'},[elt('h3',{text:'Investor access activity'})]);
const {data:auditRows,error:auditError}=await sb.from('corporate_investor_audit').select('event,created_at').order('created_at',{ascending:false}).limit(30);
if(auditError)logPanel.append(elt('p',{text:'Audit trail unavailable.'}));
else if(!auditRows?.length)logPanel.append(elt('p',{text:'No recorded access activity yet.'}));
else for(const e of auditRows)logPanel.append(elt('div',{class:'line'},[elt('strong',{text:e.event.replaceAll('_',' ')}),elt('small',{text:new Date(e.created_at).toLocaleString()})]));
investorsPanel.after(logPanel);
docsPanel.innerHTML=docs.length?'':'No investor documents uploaded.';
for(const d of docs){const row=elt('div',{class:'line'},[elt('strong',{text:d.title}),elt('small',{text:d.published?'Available to approved investors':'Private draft'})]);const b=elt('button',{type:'button',text:d.published?'Withdraw document':'Publish to approved investors'});b.addEventListener('click',async()=>{const published=!d.published;const {error}=await sb.from('corporate_investor_documents').update({published,audience:published?'approved_investors':'internal'}).eq('id',d.id);if(error)msg(error.message,true);else{d.published=published;b.textContent=published?'Withdraw document':'Publish to approved investors';row.querySelector('small').textContent=published?'Available to approved investors':'Private draft';msg('Document visibility updated.');}});row.append(b);docsPanel.append(row);}
const jobForm=elt('form',{id:'new-job',class:'panel'});
jobForm.innerHTML='<h3>Create a real job opening</h3><label>Job title<input name="title" required minlength="4" maxlength="140"></label><label>Department<input name="department" required></label><label>Location / remote policy<input name="location" required></label><label>Employment type<select name="type"><option value="full_time">Full time</option><option value="part_time">Part time</option><option value="internship">Internship</option><option value="contract">Contract</option></select></label><label>Compensation / salary range<input name="compensation" required></label><label>Responsibilities<textarea name="description" required></textarea></label><label>Qualifications<textarea name="qualifications" required></textarea></label><label><input name="publish" type="checkbox" style="width:auto;display:inline;margin-right:8px">Publish opening immediately</label><button type="submit">Save opening</button><p id="job-status" aria-live="polite"></p>';
careersPanel.append(jobForm);
jobForm.addEventListener('submit',async e=>{e.preventDefault();const v=n=>jobForm.elements.namedItem(n).value.trim();const {error}=await sb.from('corporate_jobs').insert({title:v('title'),department:v('department'),location:v('location'),employment_type:v('type'),compensation:v('compensation'),description:v('description'),qualifications:v('qualifications'),published:jobForm.elements.namedItem('publish').checked});document.getElementById('job-status').textContent=error?error.message:'Opening saved.';if(!error)jobForm.reset();});
const {data:existingJobs}=await sb.from('corporate_jobs').select('id,title,published').order('created_at',{ascending:false}).limit(50);
const jobsList=elt('div',{class:'panel'});jobsList.append(elt('h3',{text:'Manage published openings'}));
if(!existingJobs?.length)jobsList.append(elt('p',{text:'No job listings created yet.'}));
for(const job of existingJobs||[]){const line=elt('div',{class:'line'},[elt('strong',{text:job.title})]);const toggle=elt('button',{type:'button',text:job.published?'Unpublish':'Publish'});toggle.addEventListener('click',async()=>{const {error}=await sb.from('corporate_jobs').update({published:!job.published}).eq('id',job.id);if(error)msg(error.message,true);else{job.published=!job.published;toggle.textContent=job.published?'Unpublish':'Publish';msg('Opening visibility updated.');}});line.append(toggle);jobsList.append(line);}careersPanel.append(jobsList);
const docForm=elt('form',{id:'new-doc',class:'panel'});
docForm.innerHTML='<h3>Add a confidential document</h3><label>Document title<input name="title" required></label><label>PDF file (max 10 MB)<input name="file" type="file" accept=".pdf,application/pdf" required></label><button type="submit">Upload private draft</button><p id="doc-status" aria-live="polite"></p>';
docsPanel.append(docForm);
docForm.addEventListener('submit',async e=>{e.preventDefault();const file=docForm.elements.namedItem('file').files[0],out=document.getElementById('doc-status');if(!file||file.type!=='application/pdf'||file.size>10*1024*1024){out.textContent='Choose a PDF up to 10 MB.';return;}out.textContent='Uploading…';const path=crypto.randomUUID()+'.pdf';const upload=await sb.storage.from('corporate-investor-docs').upload(path,file,{contentType:'application/pdf',upsert:false});if(upload.error){out.textContent=upload.error.message;return;}const {error}=await sb.from('corporate_investor_documents').insert({title:docForm.elements.namedItem('title').value.trim(),storage_path:path,published:false,audience:'internal'});out.textContent=error?error.message:'Private draft uploaded. Refresh this page to manage it.';if(!error)docForm.reset();});
}
sb.auth.onAuthStateChange(()=>{setTimeout(load,0)});
load().catch(e=>msg('Unable to load the portal: '+e.message,true));