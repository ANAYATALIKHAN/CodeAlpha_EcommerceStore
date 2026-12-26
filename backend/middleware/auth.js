const jwt=require('jsonwebtoken'),{User}=require('../models');
exports.auth=async(req,res,next)=>{
 try{const {id}=jwt.verify((req.headers.authorization||'').slice(7),process.env.JWT_SECRET);req.user=await User.findById(id);}catch{}
 req.user?next():res.status(401).json({error:'Please log in again'});
};
exports.admin=(req,res,next)=>req.user.role==='admin'?next():res.status(403).json({error:'Admins only'});
