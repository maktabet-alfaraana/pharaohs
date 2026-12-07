// الأقسام والمنتجات: عدّلها من هنا. img ممكن تبقى مسار صورة زي "images/pen.jpg"
const baseCats=["أقلام","لانش بوكس","زمزميات","شنط مدرسية","مقالم","كشاكيل سلك","كشاكيل دبوس","أقلام ألوان"];
const baseProducts=[
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/roto-liquid.jpeg", options:["اسود","احمر","ازرق"]},
  {name:"قلم جاف روتو رابيد",   cat:"أقلام",       price:10,   img:"images/roto-rapid.jpeg"},
  {name:"قلم جاف روتو جلاس",   cat:"أقلام",       price:5,   img:"images/roto-glase.jpeg"},
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/prghg1.png"},
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/prghg1.png"},
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/prghg1.png"},
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/prghg1.png"},
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/prghg1.png"},
  {name:"قلم جاف روتو",   cat:"أقلام",       price:5,   img:"images/prghg1.png"},
  {name:"لانش بوكس",   cat:"لانش بوكس",  price:120, img:""},
  {name:"زمزمية",      cat:"زمزميات",    price:90,  img:""},
  {name:"شنطة مدرسة",  cat:"شنط مدرسية", price:350, img:""},
  {name:"مقلمة",       cat:"مقالم",      price:60,  img:""},
  {name:"كشكول",       cat:"كشاكيل سلك",     price:35,  img:""},
].map(p=>({...p, id:"b-"+p.name}));
const $=id=>document.getElementById(id), cart={}, KEY="faraana-v1";
let mine={cats:[],products:[]}, cat=null;
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.cats&&d.products)mine=d}catch(e){}
const cats=()=>[...baseCats,...mine.cats], all=()=>[...baseProducts,...mine.products], find=id=>all().find(p=>p.id===id);
const norm=s=>s.replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase().trim();
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function btn(text,fn,cls){const b=el("button",text,cls);b.type="button";b.onclick=fn;return b}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(mine));return true}catch(e){return false}
}
const chosen={};
const keyOf=p=>p.options?(chosen[p.id]?p.id+"|"+chosen[p.id]:null):p.id;
function findItem(key){
  const [pid,opt]=key.split("|"),p=find(pid);
  return {...p,name:p.name+(opt?" - "+opt:"")};
}
function optionSelect(p){
  const sel=el("select",null,"opt"),ph=el("option","اختار اللون");
  sel.setAttribute("aria-label","اختار اللون");ph.value="";sel.append(ph);
  p.options.forEach(o=>{const op=el("option",o);op.value=o;sel.append(op)});
  sel.value=chosen[p.id]||"";
  sel.onchange=()=>{chosen[p.id]=sel.value;render()};
  return sel;
}
function qtyControl(p){
  const key=keyOf(p),q=key?(cart[key]||0):0;
  if(!q)return btn("أضف للطلب",()=>{if(!key){toast("اختار اللون الأول");return}change(key,1)});
  const box=el("span",null,"qty"),minus=btn("−",()=>change(key,-1),"ghost"),plus=btn("+",()=>change(key,1),"ghost");
  minus.setAttribute("aria-label","قلّل "+p.name);plus.setAttribute("aria-label","زوّد "+p.name);
  box.append(minus,el("span",q),plus);return box;
}

function productCard(p){
  const card=el("article",null,"item"),row=el("div",null,"row");
  let pic;
  if(p.img){pic=el("img",null,"pic");pic.src=p.img;pic.alt=p.name}else pic=el("div","من غير صورة","pic");
  row.append(el("strong",p.price+" ج.م"),qtyControl(p));
  card.append(pic,el("h3",p.name),el("small",p.cat),...(p.options?[optionSelect(p)]:[]),row);
  if(p.id.startsWith("u-"))card.append(btn("امسح المنتج",()=>{mine.products=mine.products.filter(x=>x.id!==p.id);delete cart[p.id];save();render();renderCart()},"ghost"));
  return card;
}
function render(){
  const q=norm($("search").value), inside=cat!==null||q!=="";
  $("title").textContent=q?"نتائج البحث":cat??"الأقسام";
  document.body.classList.toggle("in-cat",cat!==null);
  $("back").hidden=!inside;$("cats").hidden=inside;$("grid").hidden=!inside;
  $("cats").replaceChildren(...cats().map(c=>{
    const b=btn(c,()=>{cat=c;$("pcat").value=c;render()});
    b.append(el("small","عدد المنتجات: "+all().filter(p=>p.cat===c).length));return b}));
  const list=inside?all().filter(p=>q?norm(p.name).includes(q):p.cat===cat):[];
  $("grid").replaceChildren(...list.map(productCard));
  $("empty").hidden=!inside||list.length>0;
  $("empty").textContent=q?"مفيش منتج بالاسم ده.":"القسم ده لسه فاضي. أضف أول منتج من تحت.";
}
function fillSelect(){
  $("pcat").replaceChildren(...cats().map(c=>el("option",c)));
  if(cat)$("pcat").value=cat;
}
function shrink(file){
  return new Promise((ok,no)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const k=Math.min(1,600/Math.max(img.width,img.height)),c=document.createElement("canvas");
      c.width=Math.max(1,img.width*k);c.height=Math.max(1,img.height*k);
      const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);ok(c.toDataURL("image/jpeg",.8));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);no()};
    img.src=url;
  });
}
$("addProduct").onsubmit=async e=>{
  e.preventDefault();
  const name=$("pname").value.trim(),file=$("pimg").files[0],target=$("pcat").value;
  if(!name){$("saved").textContent="اكتب اسم المنتج.";return}
  let img="";
  if(file){try{img=await shrink(file)}catch(err){$("saved").textContent="الصورة دي مش بتفتح. جرّب JPG أو PNG.";return}}
  mine.products.push({id:"u-"+Date.now(),name,cat:target,price:Number($("pprice").value),img});
  const ok=save();
  e.target.reset();cat=target;$("pcat").value=target;$("search").value="";render();
  $("saved").textContent=ok?"المنتج اتضاف في قسم "+target+".":"المنتج اتضاف بس ماتحفظش، وهيروح لما تقفل الصفحة.";
};
$("addCat").onsubmit=e=>{
  e.preventDefault();
  const name=$("cname").value.trim();
  if(!name||cats().includes(name)){$("saved").textContent="اكتب اسم قسم جديد مش موجود.";return}
  mine.cats.push(name);const ok=save();
  e.target.reset();fillSelect();$("pcat").value=name;cat=null;render();
  $("saved").textContent=ok?"القسم اتضاف.":"القسم اتضاف بس ماتحفظش.";
};
let toastTimer;
function toast(text){
  let t=$("toast");
  if(!t){t=el("div",null,"toast");t.id="toast";t.setAttribute("role","status");document.body.append(t)}
  t.textContent=text;t.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),1800);
}
function change(id,d){
  cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];renderCart();render();
  if(d>0)toast("تمت إضافة "+findItem(id).name+" للطلب");
}
function renderCart(){
  let total=0,count=0;
  const rows=Object.entries(cart).map(([id,q])=>{
    const {name,price}=findItem(id);total+=price*q;count+=q;
    const li=el("li"),box=el("span",null,"qty"),plus=btn("+",()=>change(id,1),"ghost"),minus=btn("−",()=>change(id,-1),"ghost");
    plus.setAttribute("aria-label","زوّد "+name);minus.setAttribute("aria-label","قلّل "+name);
    box.append(minus,el("span",q),plus);li.append(el("span",name),box);return li});
  $("cart").replaceChildren(...(rows.length?rows:[el("li","لسه مفيش حاجة. أضف من المنتجات.")]));
  $("total").textContent=total;$("count").textContent=count;
  $("msg").hidden=$("copy").hidden=true;
}
$("search").oninput=render;
$("back").onclick=()=>{cat=null;$("search").value="";render()};
$("form").onsubmit=e=>{
  e.preventDefault();
  const ids=Object.keys(cart);
  if(!ids.length){$("status").textContent="الطلب فاضي. أضف منتج الأول.";return}
  $("msg").value="طلب من: "+$("name").value+"\n"+ids.map(i=>"- "+findItem(i).name+" × "+cart[i]).join("\n")+"\nالإجمالي: "+$("total").textContent+" ج.م";
  $("msg").hidden=$("copy").hidden=false;
  $("status").textContent="الرسالة جاهزة. انسخها وابعتها على واتساب المكتبة.";
};
$("copy").onclick=()=>{
  const fail=()=>{$("msg").select();$("status").textContent="حدّدنا النص، انسخه بإيدك."};
  try{navigator.clipboard.writeText($("msg").value).then(()=>$("status").textContent="اتنسخت.",fail)}catch(e){fail()}
};
fillSelect();render();renderCart();