const {db,send,requireAdmin,wrap}=require('../lib/core');
module.exports=wrap(async(req,res)=>{
 if(!await requireAdmin(req,res))return;
 const [users,audit]=await Promise.all([
  db().collection('users').limit(5000).get(),
  db().collection('audit_logs').orderBy('createdAt','desc').limit(10).get()]);
 const list=users.docs.map(d=>d.data());
 const dayAgo=Date.now()-864e5;
 const ts=v=>v&&v.toMillis?v.toMillis():0;
 send(res,200,{ok:true,stats:{
  total:list.length,
  active:list.filter(u=>u.status==='active').length,
  suspended:list.filter(u=>u.status==='suspended').length,
  banned:list.filter(u=>u.status==='banned').length,
  activeLast24h:list.filter(u=>ts(u.lastLoginAt)>dayAgo).length},
  recentActivity:audit.docs.map(d=>({id:d.id,...d.data(),createdAt:ts(d.data().createdAt)||null}))});
});
