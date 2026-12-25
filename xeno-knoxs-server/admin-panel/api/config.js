const {send}=require('../lib/core');
// Public web config only. No secrets here.
module.exports=(req,res)=>send(res,200,{ok:true,firebase:{
 apiKey:process.env.FIREBASE_WEB_API_KEY||'',authDomain:process.env.FIREBASE_WEB_AUTH_DOMAIN||'',
 projectId:process.env.FIREBASE_WEB_PROJECT_ID||'',storageBucket:process.env.FIREBASE_WEB_STORAGE_BUCKET||'',
 messagingSenderId:process.env.FIREBASE_WEB_MESSAGING_SENDER_ID||'',appId:process.env.FIREBASE_WEB_APP_ID||''},
 appCheckSiteKey:process.env.FIREBASE_APPCHECK_SITE_KEY||''});
