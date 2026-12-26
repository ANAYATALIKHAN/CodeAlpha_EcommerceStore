const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const rs=n=>'Rs '+Number(n).toLocaleString();
const pic=p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}">`:`<div class="noimg">${esc(p.name[0])}</div>`;
let timer;const toast=m=>{$('#toast').textContent=m;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3500)};
const cart=()=>load('cart',[]);
function setCart(c){save('cart',c);nav()}
function nav(){
 const u=load('user');
 $('#nav').innerHTML=`<a href="#products">Products</a><a href="#cart">Cart (${cart().reduce((s,i)=>s+i.qty,0)})</a>`+
 (u?`<a href="#orders">My orders</a><a href="#profile">Profile</a>${u.role==='admin'?'<a href="#admin">Admin</a>':''}<a href="#login" onclick="logout()">Log out</a>`:'<a href="#login">Log in</a><a href="#register">Register</a>');
}
function add(p){
 const c=cart(),i=c.find(x=>x.product===p._id),qty=(i?.qty||0)+1;
 if(qty>Math.min(p.stock,100))return toast('No more stock available');
 i?i.qty=qty:c.push({product:p._id,name:p.name,price:p.price,qty:1,stock:p.stock});setCart(c);toast('Added to cart');
}
const can=p=>p.stock&&p.available;
const card=p=>`<div class="card"><a href="#product/${p._id}">${pic(p)}<h3>${esc(p.name)}</h3></a><p>${rs(p.price)}</p><button data-add="${p._id}" ${can(p)?'':'disabled'}>${can(p)?'Add to cart':'Out of stock'}</button></div>`;
function grid(el,list){
 el.innerHTML=list.length?list.map(card).join(''):'<p>No products found.</p>';
 el.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>add(list.find(p=>p._id===b.dataset.add)));
}
function onSubmit(fn){const f=app.querySelector('form');f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;
 try{await fn(Object.fromEntries(new FormData(f)))}catch(x){toast(x.message)}b.disabled=false}}
const field=(n,label,type='text',extra='required')=>`<label>${label}<br><input name="${n}" type="${type}" ${extra}></label>`;
const orderHtml=o=>`<div class="card"><h3>${esc(o.number)}: ${esc(o.status)}</h3><p>${new Date(o.createdAt).toLocaleString()}</p>${o.items.map(i=>`<div class="row"><span>${esc(i.name)} × ${i.qty}</span><span>${rs(i.price*i.qty)}</span></div>`).join('')}<p><b>Total ${rs(o.total)}</b> (${esc(o.payment)})</p><p>${esc(o.customer.name)}, ${esc(o.customer.phone)}, ${esc(o.customer.email)}<br>${esc(o.customer.address)}, ${esc(o.customer.city)}<br>${esc(o.customer.notes)}</p></div>`;
const views={
 async home(){app.innerHTML='<section class="hero"><h1>Useful things for every day</h1><a class="btn" href="#products">Shop all products</a></section><h2>Shop by category</h2><p class="bar" id="cats"></p><h2>New arrivals</h2><div class="grid" id="g"></div>';
  const all=await api('/products');grid($('#g'),all.slice(0,4));
  [...new Set(all.map(p=>p.category))].forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>{sessionStorage.cat=c;location.hash='products'};$('#cats').append(b)})},
 async products(){const cats=[...new Set((await api('/products')).map(p=>p.category))];
  app.innerHTML=`<h1>Products</h1><div class="bar"><input id="q" placeholder="Search products" aria-label="Search"><select id="c" aria-label="Category"><option value="">All categories</option>${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select><select id="s" aria-label="Sort"><option value="">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option></select></div><div class="grid" id="g"></div>`;
  $('#c').value=sessionStorage.cat||'';sessionStorage.removeItem('cat');
  let n=0;const run=async()=>{const me=++n;try{const l=await api('/products?'+new URLSearchParams({q:$('#q').value,category:$('#c').value,sort:$('#s').value}));if(me===n&&$('#g'))grid($('#g'),l)}catch(e){toast(e.message)}};
  $('#q').oninput=$('#c').onchange=$('#s').onchange=run;await run()},
 async product(id){const p=await api('/products/'+id);app.innerHTML=`<div class="grid">${pic(p)}<div><h1>${esc(p.name)}</h1><p>${esc(p.category)}</p><p>${esc(p.description)}</p><h2>${rs(p.price)}</h2><p>${can(p)?p.stock+' in stock':'Unavailable'}</p><button id="a" ${can(p)?'':'disabled'}>Add to cart</button></div></div>`;$('#a').onclick=()=>add(p)},
 cart(){const c=cart();app.innerHTML='<h1>Your cart</h1>'+(c.length?c.map((i,n)=>`<div class="row"><b>${esc(i.name)}</b><span>${rs(i.price)}</span><input type="number" min="1" max="${Math.min(i.stock,100)}" value="${i.qty}" data-q="${n}" aria-label="Quantity"><span>${rs(i.price*i.qty)}</span><button data-x="${n}">Remove</button></div>`).join('')+`<h2>Total ${rs(c.reduce((s,i)=>s+i.price*i.qty,0))}</h2><a class="btn" href="#checkout">Checkout</a>`:'<p>Your cart is empty. <a href="#products">Browse products</a></p>');
  app.querySelectorAll('[data-q]').forEach(e=>e.onchange=()=>{const i=c[e.dataset.q];i.qty=Math.max(1,Math.min(Math.floor(e.value)||1,i.stock,100));setCart(c);views.cart()});
  app.querySelectorAll('[data-x]').forEach(e=>e.onclick=()=>{c.splice(e.dataset.x,1);setCart(c);views.cart()})},
 checkout(){const u=load('user');if(!cart().length)return location.hash='cart';const key=Date.now()+'-'+Math.random().toString(36).slice(2);
  app.innerHTML=`<h1>Checkout</h1><form>${field('name','Name')}${field('email','Email','email')}${field('phone','Phone','tel')}${field('address','Delivery address')}${field('city','City')}${field('notes','Order notes','text','')}<p>Payment: Cash on Delivery</p><button>Place order</button></form>`;
  app.querySelector('[name=name]').value=u.name;app.querySelector('[name=email]').value=u.email;
  onSubmit(async d=>{const o=await api('/orders','POST',{key,customer:d,items:cart().map(({product,qty})=>({product,qty}))});setCart([]);location.hash='confirmation/'+o._id})},
 async confirmation(id){const o=await api('/orders/'+id);app.innerHTML='<h1>Order placed</h1>'+orderHtml(o)},
 async orders(){const l=await api('/orders');app.innerHTML='<h1>My orders</h1>'+(l.map(orderHtml).join('')||'<p>No orders yet.</p>')},
 async profile(){const u=await api('/auth/me');app.innerHTML=`<h1>Profile</h1><div class="card"><p>${esc(u.name)}<br>${esc(u.email)}<br>Joined ${new Date(u.createdAt).toLocaleDateString()}</p></div>`},
 login(){authView('login','Log in','')},
 register(){authView('register','Create account',field('name','Name'))}
};
function authView(path,title,extra){app.innerHTML=`<h1>${title}</h1><form>${extra}${field('email','Email','email')}${field('password','Password','password')}<button>${title}</button></form>`;
 onSubmit(async d=>{const r=await api('/auth/'+path,'POST',d);save('token',r.token);save('user',r.user);nav();location.hash='home'})}
async function route(){
 const [v,id]=(location.hash.slice(1)||'home').split('/');
 nav();
 if(['checkout','confirmation','orders','profile','admin'].includes(v)&&!load('token'))return location.hash='login';
 app.innerHTML='<p>Loading…</p>';
 try{await (views[v]||views.home)(id)}catch(e){app.innerHTML=`<p>${esc(e.message)}</p>`}
}
addEventListener('hashchange',route);addEventListener('DOMContentLoaded',route);
