import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.57.4';
const sb=createClient('https://jfynoljufsdmkemvzovr.supabase.co','sb_publishable_NheuGOZXLf63inbI80kM0Q_F5Uu4GnR');
const form=document.getElementById('investor-inquiry');
const status=document.getElementById('form-status');
const button=document.getElementById('submit-inquiry');
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const value=name=>String(data.get(name)||'').trim();
 button.disabled=true;button.textContent='Sending…';status.classList.remove('error');status.textContent='';
 try{
  const {error}=await sb.rpc('corporate_submit_investor_inquiry',{
   p_full_name:value('full_name'),p_email:value('email'),
   p_organization:value('organization'),p_investor_type:value('investor_type'),
   p_message:value('message'),p_website:value('website')
  });
  if(error)throw error;
  form.reset();
  status.textContent='Your inquiry has been received. Thank you for getting in touch.';
 }catch(error){
  status.classList.add('error');
  status.textContent=error?.message||'We could not submit your inquiry. Please try again.';
 }finally{
  button.disabled=false;button.textContent='Send inquiry';
 }
});