require('dotenv').config();
const express=require('express'),cors=require('cors'),path=require('path'),db=require('./config/db');
if(!process.env.MONGO_URI||(process.env.JWT_SECRET||'').length<32){console.error('Set MONGO_URI and a JWT_SECRET of 32+ characters in .env');process.exit(1);}
const app=express();
app.set('trust proxy',1);
app.use(cors({origin:process.env.CLIENT_URL||false}),express.json({limit:'20kb'}));
app.use((req,res,next)=>{req.body??={};res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});next();});
app.use('/api',require('express-rate-limit')({windowMs:60e3,limit:300}));
for(const n of ['auth','products','orders','admin'])app.use('/api/'+n,require('./routes/'+n));
app.use(express.static(path.join(__dirname,'../frontend')));
app.use((req,res)=>res.status(404).json({error:'Not found'}));
app.use((e,req,res,next)=>{
 const code=e.code===11000?409:['ValidationError','CastError'].includes(e.name)?400:e.status||500;
 if(code===500)console.error(e);
 res.status(code).json({error:e.code===11000?'Email already registered':code===500?'Server error':e.message});
});
db().then(()=>app.listen(process.env.PORT||5000,()=>console.log('Store running'))).catch(e=>{console.error(e.message);process.exit(1);});
