views.admin=async function(){
 const [s,products,orders,users]=await Promise.all(['/admin/stats','/products','/admin/orders','/admin/users'].map(p=>api(p)));
 const next={pending:['processing','cancelled'],processing:['shipped','cancelled'],shipped:['delivered']};
 app.innerHTML=`<h1>Admin dashboard</h1><div class="grid">${Object.entries({Products:s.products,Orders:s.orders,Customers:s.customers,Pending:s.pending,'Delivered sales':rs(s.deliveredSales)}).map(([k,v])=>`<div class="card">${k}<h2>${v}</h2></div>`).join('')}</div>
 <h2>Add or edit product</h2><form>${field('name','Name')}${field('category','Category')}${field('description','Description')}${field('price','Price','number','required min="0" step="0.01"')}${field('stock','Stock','number','required min="0"')}${field('image','Image URL (https)','url','')}<label><input type="checkbox" name="available" checked> Available</label><button>Save product</button></form>
 <h2>Products</h2>${products.map(p=>`<div class="row"><span>${esc(p.name)}: ${rs(p.price)}, stock ${p.stock}${p.available?'':', hidden from sale'}</span><span><button data-e="${p._id}">Edit</button> <button data-d="${p._id}">Delete</button></span></div>`).join('')}
 <h2>Orders</h2>${orders.map(o=>orderHtml(o)+`<p class="bar">${(next[o.status]||[]).map(n=>`<button data-o="${o._id}" data-s="${n}">Mark ${n}</button>`).join('')}</p>`).join('')||'<p>No orders yet.</p>'}
 <h2>Customers</h2>${users.map(u=>`<div class="row"><span>${esc(u.name)}</span><span>${esc(u.email)}</span></div>`).join('')||'<p>No customers yet.</p>'}`;
 const f=app.querySelector('form');let editing='';
 const act=async fn=>{try{await fn();toast('Saved');await views.admin()}catch(e){toast(e.message)}};
 onSubmit(async d=>{await api('/products'+(editing&&'/'+editing),editing?'PUT':'POST',{...d,available:!!d.available});toast('Saved');await views.admin()});
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const p=products.find(x=>x._id===b.dataset.e);editing=p._id;for(const k of ['name','category','description','price','stock','image'])f.elements[k].value=p[k];f.elements.available.checked=p.available;f.scrollIntoView()});
 app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>confirm('Delete this product?')&&act(()=>api('/products/'+b.dataset.d,'DELETE')));
 app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>act(()=>api('/admin/orders/'+b.dataset.o,'PATCH',{status:b.dataset.s})));
};
