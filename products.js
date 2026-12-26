const r=require('express').Router(),{Product}=require('../models'),{auth,admin}=require('../middleware/auth');
const fields=b=>Object.fromEntries(['name','description','category','image','price','stock','available'].filter(k=>b[k]!==undefined).map(k=>[k,b[k]]));
const found=(res,p)=>p?res.json(p):res.status(404).json({error:'Product not found'});
r.get('/',async(req,res)=>{
 const {q,category,sort}=req.query,f={};
 if(q)f.name={$regex:String(q).slice(0,50).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'};
 if(category)f.category=String(category);
 res.json(await Product.find(f).sort({low:{price:1},high:{price:-1},name:{name:1}}[sort]||{createdAt:-1}));
});
r.get('/:id',async(req,res)=>found(res,await Product.findById(req.params.id)));
r.post('/',auth,admin,async(req,res)=>res.status(201).json(await Product.create(fields(req.body))));
r.put('/:id',auth,admin,async(req,res)=>found(res,await Product.findByIdAndUpdate(req.params.id,fields(req.body),{new:true,runValidators:true})));
r.delete('/:id',auth,admin,async(req,res)=>found(res,await Product.findByIdAndDelete(req.params.id)));
module.exports=r;
