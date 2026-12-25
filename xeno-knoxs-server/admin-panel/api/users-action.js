const {db,auth,send,fail,requireAdmin,audit,bodyOf,isRole,serverTimestamp,wrap}=require('../lib/core');
/* POST {uid, action, role?, confirm?}
   action: ban | unban | suspend | reactivate | delete | setRole
   delete + setRole need superadmin. Self-action is blocked. */
module.exports=wrap(async(req,res)=>{
 if(req.method!=='POST')return fail(res,405,'POST only');
 const b=bodyOf(req),uid=String(b.uid||''),action=String(b.action||'');
 const needsSuper=['delete','setRole'].includes(action);
 const actor=await requireAdmin(req,res,{superadminOnly:needsSuper});
 if(!actor)return;
 if(!uid)return fail(res,400,'uid required');
 if(uid===actor.uid)return fail(res,400,'You cannot change your own account here');
 const ref=db().collection('users').doc(uid);
 const snap=await ref.get();
 if(!snap.exists&&action!=='delete')return fail(res,404,'User profile not found');
 const patch={updatedAt:serverTimestamp(),updatedBy:actor.uid};
 if(action==='ban'){await auth().updateUser(uid,{disabled:true});await auth().revokeRefreshTokens(uid);
   await ref.set({...patch,status:'banned'},{merge:true});}
 else if(action==='unban'||action==='reactivate'){await auth().updateUser(uid,{disabled:false});
   await ref.set({...patch,status:'active'},{merge:true});}
 else if(action==='suspend'){await auth().revokeRefreshTokens(uid);
   await ref.set({...patch,status:'suspended'},{merge:true});}
 else if(action==='setRole'){
   if(!isRole(b.role))return fail(res,400,'role must be user, admin or superadmin');
   await ref.set({...patch,role:b.role},{merge:true});
   if(b.role==='user'){await db().collection('admins').doc(uid).delete();
     await auth().setCustomUserClaims(uid,{admin:false,role:'user'});}
   else{await db().collection('admins').doc(uid).set({role:b.role,active:true,
     email:snap.data().email||'',updatedAt:serverTimestamp(),updatedBy:actor.uid},{merge:true});
     await auth().setCustomUserClaims(uid,{admin:true,role:b.role});}
   await auth().revokeRefreshTokens(uid);}
 else if(action==='delete'){
   if(b.confirm!=='DELETE')return fail(res,400,'Send confirm:"DELETE" to delete');
   await db().collection('admins').doc(uid).delete().catch(()=>{});
   await ref.delete();await auth().deleteUser(uid);}
 else return fail(res,400,'Unknown action');
 await audit(actor,'user.'+action,uid,{role:b.role||null});
 send(res,200,{ok:true,uid,action});
});
