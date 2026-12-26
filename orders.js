const r=require('express').Router(),crypto=require('crypto'),{Product,Order}=require('../models'),{auth}=require('../middleware/auth');
const restore=items=>Promise.all(items.map(i=>Product.updateOne({_id:i.product},{$inc:{stock:i.qty}})));
r.use(auth);
r.post('/',async(req,res)=>{
 const {items,customer,key}=req.body;
 if(typeof key!=='string'||!key||!Array.isArray(items)||!items.length||items.length>50||
  items.some(i=>!i||!Number.isInteger(i.qty)||i.qty<1||i.qty>100)||new Set(items.map(i=>i.product)).size!==items.length)
  return res.status(400).json({error:'Invalid cart'});
 const where={user:req.user._id,key};
 const old=await Order.findOne(where);if(old)return res.json(old);
 const order=new Order({...where,customer,items:[],number:'CA-'+crypto.randomBytes(5).toString('hex').toUpperCase()});
 await order.validate();
 const taken=[];
 try{
  for(const i of items){
   const p=await Product.findOneAndUpdate({_id:String(i.product),available:true,stock:{$gte:i.qty}},{$inc:{stock:-i.qty}});
   if(!p)throw Object.assign(new Error('An item is unavailable or short on stock. Update your cart.'),{status:409});
   taken.push({product:p._id,name:p.name,price:p.price,qty:i.qty});
  }
  order.items=taken;
  order.total=Math.round(taken.reduce((s,i)=>s+i.price*i.qty,0)*100)/100;
  await order.save();
  res.status(201).json(order);
 }catch(e){
  await restore(taken);
  if(e.code===11000){const o=await Order.findOne(where);if(o)return res.json(o);}
  throw e;
 }
});
r.get('/',async(req,res)=>res.json(await Order.find({user:req.user._id}).sort({createdAt:-1})));
r.get('/:id',async(req,res)=>{const o=await Order.findOne({_id:req.params.id,user:req.user._id});o?res.json(o):res.status(404).json({error:'Order not found'});});
module.exports=Object.assign(r,{restore});
