const API='/api'; // set to https://your-backend/api if hosted separately
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
async function api(path,method='GET',body){
 const token=load('token');let res;
 try{res=await fetch(API+path,{method,headers:{'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token})},body:body&&JSON.stringify(body)})}
 catch{throw new Error('Cannot reach the server. Check your connection.')}
 const data=await res.json().catch(()=>({}));
 if(res.status===401&&token){logout();throw new Error('Session ended. Log in again.')}
 if(!res.ok)throw new Error(data.error||'Request failed');
 return data;
}
function logout(){localStorage.removeItem('token');localStorage.removeItem('user');location.hash='login'}
