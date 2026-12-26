const {Schema,model}=require('mongoose');
const opt={timestamps:true};
const str=(max,extra={})=>({type:String,required:true,trim:true,maxlength:max,...extra});
const User=model('User',new Schema({name:str(60),email:str(120,{unique:true,lowercase:true}),password:str(100,{select:false}),role:{type:String,enum:['customer','admin'],default:'customer'}},opt));
const Product=model('Product',new Schema({name:str(100),description:str(1000),category:str(40,{index:true}),image:{type:String,default:'',match:/^(https:\/\/\S+)?$/},
price:{type:Number,required:true,min:0},stock:{type:Number,required:true,min:0,validate:Number.isInteger},available:{type:Boolean,default:true}},opt));
const os=new Schema({number:{type:String,unique:true},user:{type:Schema.Types.ObjectId,ref:'User',index:true},key:str(60),
items:[{product:Schema.Types.ObjectId,name:String,price:Number,qty:Number}],
customer:{name:str(60),email:str(120),phone:str(20,{match:/^\+?[\d\s-]{7,20}$/}),address:str(300),city:str(60),notes:{type:String,maxlength:500}},
total:Number,payment:{type:String,default:'Cash on Delivery'},status:{type:String,enum:['pending','processing','shipped','delivered','cancelled'],default:'pending'}},opt);
os.index({user:1,key:1},{unique:true});
module.exports={User,Product,Order:model('Order',os)};
