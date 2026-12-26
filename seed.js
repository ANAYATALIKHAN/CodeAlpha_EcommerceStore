require('dotenv').config();
const bcrypt=require('bcryptjs'),mongoose=require('mongoose'),db=require('../config/db'),{User,Product}=require('../models');
(async()=>{
 await db();
 const {ADMIN_EMAIL:email,ADMIN_PASSWORD:pw}=process.env;
 if(!email||!pw||pw.length<10)throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters)');
 await User.updateOne({email:email.toLowerCase()},{name:'Store Admin',role:'admin',password:await bcrypt.hash(pw,12)},{upsert:true});
 if(!await Product.countDocuments())await Product.insertMany([['Wireless Headphones','Electronics',6500],['Mechanical Keyboard','Electronics',8900],['Canvas Backpack','Accessories',3200],['Leather Wallet','Accessories',1800],['Desk Lamp','Home',2500],['Ceramic Mug','Home',900]]
  .map(([name,category,price])=>({name,category,price,stock:20,description:name+' for everyday use.'})));
 console.log('Admin and sample products ready');
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1);});
