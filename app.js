(() => {
 const cfg=window.KARATUPA_CONFIG||{};
 const configured=cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_URL.includes("ISI_") && !cfg.SUPABASE_ANON_KEY.includes("ISI_");
 const client=configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY) : null;
 const $=id=>document.getElementById(id);
 const form=$("censusForm"), message=$("formMessage");
 const adminSection=$("admin"), loginPanel=$("loginPanel"), dashboardPanel=$("dashboardPanel");
 $("adminOpen").addEventListener("click",()=>{adminSection.hidden=false;adminSection.scrollIntoView({behavior:"smooth"});});
 const setMessage=(el,text,isError=false)=>{el.textContent=text;el.style.color=isError?"#a22":"#26724c";};
 async function updatePublicCount(){
   if(!client){$("memberCount").textContent="—";return;}
   const {count,error}=await client.from("members").select("*",{count:"exact",head:true}).eq("status","approved");
   $("memberCount").textContent=error?"—":(count??0);
 }
 updatePublicCount();
 form.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!client){setMessage(message,"Website belum dihubungkan ke database. Lengkapi config.js dan jalankan SQL setup terlebih dahulu.",true);return;}
  const fd=new FormData(form), photo=fd.get("photo");
  let photoPath=null;
  const submit=form.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent="Mengirim…";
  try{
   if(photo && photo.size){
    if(photo.size>3*1024*1024) throw new Error("Ukuran foto maksimal 3 MB.");
    const ext=photo.name.split(".").pop().toLowerCase();
    if(!["jpg","jpeg","png","webp"].includes(ext)) throw new Error("Format foto harus JPG, PNG, atau WebP.");
    const path=`${crypto.randomUUID()}.${ext}`;
    const {error:upErr}=await client.storage.from("member-photos").upload(path,photo,{contentType:photo.type,upsert:false});
    if(upErr) throw upErr; photoPath=path;
   }
   const payload={full_name:fd.get("full_name").trim(),domicile:fd.get("domicile").trim(),occupation:fd.get("occupation"),marital_status:fd.get("marital_status"),whatsapp:fd.get("whatsapp").trim(),photo_path:photoPath,consent:true};
   const {error}=await client.from("members").insert(payload);
   if(error){if(photoPath) await client.storage.from("member-photos").remove([photoPath]);throw error;}
   form.reset();setMessage(message,"Terima kasih! Data sensus berhasil dikirim. Data akan diperiksa oleh pengurus.");
   await updatePublicCount();
  }catch(err){setMessage(message,err.message||"Data belum berhasil dikirim. Coba kembali atau hubungi pengurus.",true);}
  finally{submit.disabled=false;submit.textContent="Kirim data sensus";}
 });
 $("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();const msg=$("loginMessage");
  if(!client){setMessage(msg,"Database belum dikonfigurasi.",true);return;}
  const fd=new FormData(e.currentTarget);
  const {error}=await client.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});
  if(error){setMessage(msg,"Login gagal. Periksa email dan password pengurus.",true);return;}
  await showDashboard();
 });
 async function showDashboard(){
  const {data:{user}}=await client.auth.getUser();
  if(!user){loginPanel.hidden=false;dashboardPanel.hidden=true;return;}
  const {data:role,error:roleErr}=await client.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();
  if(roleErr||!role){await client.auth.signOut();setMessage($("loginMessage"),"Akun ini belum diberi hak pengurus.",true);return;}
  loginPanel.hidden=true;dashboardPanel.hidden=false;await loadMembers();
 }
 async function loadMembers(){
  const {data,error}=await client.from("members").select("*").order("created_at",{ascending:false});
  if(error){$("adminSummary").textContent="Gagal memuat data.";return;}
  $("adminSummary").textContent=`${data.length} data anggota • Menunggu verifikasi: ${data.filter(x=>x.status==="pending").length}`;
  const tbody=$("memberRows");tbody.replaceChildren();
  data.forEach(row=>{
   const tr=document.createElement("tr");
   [row.full_name,row.domicile,row.occupation,row.marital_status,row.whatsapp,new Date(row.created_at).toLocaleDateString("id-ID")].forEach(v=>{const td=document.createElement("td");td.textContent=v||"—";tr.append(td);});
   const action=document.createElement("td");
   if(row.status==="pending"){const approve=document.createElement("button");approve.className="button gold";approve.textContent="Setujui";approve.addEventListener("click",()=>setStatus(row.id,"approved"));action.append(approve);}
   else {const status=document.createElement("span");status.textContent="Disetujui";action.append(status);}
   const del=document.createElement("button");del.className="delete-btn";del.textContent="Hapus";del.style.marginLeft="6px";del.addEventListener("click",()=>deleteMember(row));action.append(del);tr.append(action);tbody.append(tr);
  });
 }
 async function setStatus(id,status){const {error}=await client.from("members").update({status}).eq("id",id);if(error)alert("Gagal memperbarui status.");else loadMembers();}
 async function deleteMember(row){if(!confirm(`Hapus data ${row.full_name}? Tindakan ini tidak dapat dibatalkan.`))return;if(row.photo_path)await client.storage.from("member-photos").remove([row.photo_path]);const {error}=await client.from("members").delete().eq("id",row.id);if(error)alert("Gagal menghapus data.");else loadMembers();}
 $("exportCsv").addEventListener("click",async()=>{
  const {data,error}=await client.from("members").select("*").order("created_at",{ascending:false});if(error){alert("Gagal ekspor data.");return;}
  const cols=["full_name","domicile","occupation","marital_status","whatsapp","status","created_at"];
  const csv=[cols.join(","),...data.map(r=>cols.map(k=>`"${String(r[k]??"").replaceAll('"','""')}"`).join(","))].join("\r\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="sensus-anggota-karatupa-2015.csv";a.click();URL.revokeObjectURL(url);
 });
 $("logout").addEventListener("click",async()=>{await client.auth.signOut();dashboardPanel.hidden=true;loginPanel.hidden=false;});
 if(client)client.auth.getSession().then(showDashboard);
})();