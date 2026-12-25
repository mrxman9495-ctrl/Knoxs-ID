const {db,send,requireAdmin,wrap}=require('../lib/core');
module.exports=wrap(async(req,res)=>{
 if(!await requireAdmin(req,res))return;
 const s=await db().collection('audit_logs').orderBy('createdAt','desc').limit(100).get();
 send(res,200,{ok:true,logs:s.docs.map(d=>({id:d.id,...d.data(),
  createdAt:d.data().createdAt&&d.data().createdAt.toMillis?d.data().createdAt.toMillis():null}))});
});
