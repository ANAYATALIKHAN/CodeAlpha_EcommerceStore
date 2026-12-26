const r=require('express').Router(),{User,Product,Order}=require('../models'),{auth,admin}=require('../middleware/auth'),{restore}=require('./orders');
r.use(auth,admin);
r.get('/stats',async(req,res)=>{
 const [products,orders,customers,pending,sales]=await Promise.all([Product.countDocuments(),Order.countDocuments(),User.countDocuments({role:'customer'}),
  Order.countDocuments({status:'pending'}),Order.aggregate([{$match:{status:'delivered'}},{$group:{_id:null,t:{$sum:'$total'}}}])]);
 res.json({products,orders,customers,pending,deliveredSales:sales[0]?.t||0});
});
r.get('/orders',async(req,res)=>res.json(await Order.find().sort({createdAt:-1}).limit(200)));
r.get('/users',async(req,res)=>res.json(await User.find({role:'customer'}).select('name email createdAt')));
r.patch('/orders/:id',async(req,res)=>{
 const from={processing:['pending'],shipped:['processing'],delivered:['shipped'],cancelled:['pending','processing']}[req.body.status];
 const o=from&&await Order.findOneAndUpdate({_id:req.params.id,status:{$in:from}},{status:req.body.status},{new:true});
 if(!o)return res.status(409).json({error:'That status change is not allowed'});
 if(o.status==='cancelled')await restore(o.items);
 res.json(o);
});
module.exports=r;
