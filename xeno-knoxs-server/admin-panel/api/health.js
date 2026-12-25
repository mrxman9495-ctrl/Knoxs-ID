const {db,send,wrap}=require('../lib/core');
module.exports=wrap(async(req,res)=>{await db().collection('app_config').doc('main').get();
 send(res,200,{ok:true,status:'ok',time:new Date().toISOString()});});
