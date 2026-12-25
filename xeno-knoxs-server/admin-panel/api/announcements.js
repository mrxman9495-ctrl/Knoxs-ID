const {db,send,fail,requireAdmin,audit,bodyOf,cleanText,serverTimestamp,wrap}=require('../lib/core');
module.exports=wrap(async(req,res)=>{
 const actor=await requireAdmin(req,res);if(!actor)return;
 const col=db().collection('announcements');
 if(req.method==='GET'){const s=await col.orderBy('createdAt','desc').limit(50).get();
   return send(res,200,{ok:true,announcements:s.docs.map(d=>({id:d.id,...d.data(),
     createdAt:d.data().createdAt&&d.data().createdAt.toMillis?d.data().createdAt.toMillis():null}))});}
 if(req.method==='POST'){const b=bodyOf(req);
   const title=cleanText(b.title,120),message=cleanText(b.message,1000);
   if(!title||!message)return fail(res,400,'title and message required');
   const ref=await col.add({title,message,active:b.active!==false,
     createdAt:serverTimestamp(),createdBy:actor.uid});
   await audit(actor,'announcement.create',null,{id:ref.id,title});
   return send(res,201,{ok:true,id:ref.id});}
 if(req.method==='PATCH'){const b=bodyOf(req);
   if(!b.id||typeof b.active!=='boolean')return fail(res,400,'id and active required');
   await col.doc(String(b.id)).set({active:b.active,updatedAt:serverTimestamp()},{merge:true});
   await audit(actor,'announcement.toggle',null,{id:b.id,active:b.active});
   return send(res,200,{ok:true});}
 return fail(res,405,'GET, POST or PATCH only');
});
