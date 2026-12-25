const {db,send,requireAdmin,filterUsers,wrap}=require('../lib/core');
module.exports=wrap(async(req,res)=>{
 if(!await requireAdmin(req,res))return;
 const q=req.query||{};
 const snap=await db().collection('users').orderBy('createdAt','desc').limit(1000).get();
 let users=snap.docs.map(d=>{const u=d.data();return{uid:d.id,email:u.email||'',displayName:u.displayName||'',
  role:u.role||'user',status:u.status||'active',
  createdAt:u.createdAt&&u.createdAt.toMillis?u.createdAt.toMillis():null,
  lastLoginAt:u.lastLoginAt&&u.lastLoginAt.toMillis?u.lastLoginAt.toMillis():null};});
 users=filterUsers(users,{search:q.search,status:q.status,role:q.role});
 send(res,200,{ok:true,count:users.length,users:users.slice(0,200)});
});
