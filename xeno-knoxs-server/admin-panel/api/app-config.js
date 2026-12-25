const {db,send,fail,requireAdmin,audit,bodyOf,sanitizeConfig,serverTimestamp,wrap}=require('../lib/core');
const DEFAULTS={maintenanceMode:false,maintenanceMessage:'',registrationEnabled:true,
 serviceAvailable:true,minSupportedVersionCode:1,latestVersionName:'1.0.0',updateUrl:'',
 announcementMessage:'',features:{}};
module.exports=wrap(async(req,res)=>{
 const actor=await requireAdmin(req,res);if(!actor)return;
 const ref=db().collection('app_config').doc('main');
 if(req.method==='GET'){const s=await ref.get();
   return send(res,200,{ok:true,config:{...DEFAULTS,...(s.exists?s.data():{})}});}
 if(req.method==='PUT'||req.method==='POST'){
   let patch;try{patch=sanitizeConfig(bodyOf(req));}catch(e){return fail(res,400,e.message);}
   await ref.set({...patch,updatedAt:serverTimestamp(),updatedBy:actor.uid},{merge:true});
   await audit(actor,'app_config.update',null,patch);
   const s=await ref.get();return send(res,200,{ok:true,config:{...DEFAULTS,...s.data()}});}
 return fail(res,405,'GET or PUT only');
});
