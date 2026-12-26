const r=require('express').Router(),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),limit=require('express-rate-limit');
const {User}=require('../models'),{auth}=require('../middleware/auth');
const guard=limit({windowMs:15*60e3,limit:30,message:{error:'Too many attempts. Try later.'}});
const out=u=>({token:jwt.sign({id:u._id},process.env.JWT_SECRET,{expiresIn:'1d'}),user:{name:u.name,email:u.email,role:u.role}});
r.post('/register',guard,async(req,res)=>{
 const {name,email,password}=req.body;
 if(!/^\S+@\S+\.\S+$/.test(email)||!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/.test(password))
  return res.status(400).json({error:'Use a valid email and 8+ characters with upper case, lower case and a number'});
 res.status(201).json(out(await User.create({name,email:String(email),password:await bcrypt.hash(password,12)})));
});
r.post('/login',guard,async(req,res)=>{
 const u=await User.findOne({email:String(req.body.email).toLowerCase()}).select('+password');
 if(!u||!await bcrypt.compare(String(req.body.password),u.password))return res.status(401).json({error:'Wrong email or password'});
 res.json(out(u));
});
r.get('/me',auth,(req,res)=>res.json(req.user));
module.exports=r;
