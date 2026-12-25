(() => {
  const $ = s => document.querySelector(s);
  let token = localStorage.getItem("zero_staff_token") || "";
  let user = null, products = [], cart = [], currentView = "checkout";
  const money = n => `${window.ZERO_CONFIG.CURRENCY}${Number(n||0).toFixed(2)}`;
  const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function api(action,p={}){return ZERO_API.call(action,{token,...p});}
  function msg(text,type=""){const el=$("#message");el.className="notice "+type;el.textContent=text;el.classList.remove("hidden");}
  function clearMsg(){$("#message").classList.add("hidden");}
  function showLogin(){ $("#loginView").classList.remove("hidden"); $("#appView").classList.add("hidden"); }
  function showApp(){ $("#loginView").classList.add("hidden"); $("#appView").classList.remove("hidden"); $("#who").textContent=`${user.name} · ${user.role==="admin"?"管理員":"店員"}`; }
  async function login(e){e.preventDefault();try{const r=await ZERO_API.call("staffLogin",{email:$("#email").value.trim(),password:$("#password").value});token=r.token;user=r.user;localStorage.setItem("zero_staff_token",token);showApp();await loadProducts();renderNav();render();}catch(e){$("#loginError").textContent=e.message;}}
  async function logout(){try{await api("logout");}catch{}token="";user=null;localStorage.removeItem("zero_staff_token");showLogin();}
  async function loadProducts(){products=await api("products");}
  function renderNav(){
    const items=[["checkout","收銀結帳"],["history","交易紀錄"]];
    if(user.role==="admin")items.push(["admin","管理中心"]);
    $("#nav").innerHTML=items.map(([id,label])=>`<button class="navbtn ${currentView===id?"active":""}" data-view="${id}">${label}</button>`).join("");
    $("#nav").querySelectorAll("button").forEach(b=>b.onclick=()=>{currentView=b.dataset.view;renderNav();render();});
  }
  function render(){clearMsg();if(currentView==="checkout")renderCheckout();else if(currentView==="history")renderHistory();else renderAdmin();}
  function renderCheckout(){
    $("#pageTitle").textContent="收銀結帳";
    $("#main").innerHTML=`<div class="panel"><div class="row between wrap"><div><b>商品</b><div class="muted small">選擇商品加入購物車</div></div><input id="productSearch" class="search" style="max-width:260px" placeholder="搜尋商品…"></div><div id="productGrid" class="products" style="margin-top:14px"></div></div>
    <div class="panel"><b>購物車</b><div id="cartLines" class="muted small" style="margin-top:10px"></div><div class="field" style="margin-top:16px"><label>會員條碼 / 會員編號（可選）</label><input id="memberCode" placeholder="掃描或輸入會員條碼後按 Enter"></div><div id="memberInfo" class="muted small"></div><div class="field"><label>優惠券條碼（可選）</label><input id="couponCode" placeholder="掃描優惠券條碼"></div><div class="row between"><span class="muted">應付金額</span><span id="cartTotal" class="total">HK$0.00</span></div><button id="checkoutBtn" style="width:100%;margin-top:14px">現金結帳</button></div>`;
    drawProducts();drawCart();
    $("#productSearch").oninput=drawProducts;
    $("#memberCode").onkeydown=async e=>{if(e.key==="Enter"){e.preventDefault();try{const m=await api("memberLookup",{code:e.target.value.trim()});$("#memberInfo").textContent=`會員：${m.name} · 積分：${m.points}`;}catch(err){$("#memberInfo").textContent=err.message;}}};
    $("#checkoutBtn").onclick=checkout;
  }
  function drawProducts(){const q=($("#productSearch")?.value||"").toLowerCase();$("#productGrid").innerHTML=products.filter(p=>p.active&&p.name.toLowerCase().includes(q)).map(p=>`<button class="product" data-id="${esc(p.id)}"><strong>${esc(p.name)}</strong><span>${money(p.price)} · 點擊加入</span></button>`).join("")||`<div class="empty">沒有商品</div>`;$("#productGrid").querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{const p=products.find(x=>x.id===b.dataset.id);const line=cart.find(x=>x.productId===p.id);if(line)line.qty++;else cart.push({productId:p.id,name:p.name,price:Number(p.price),qty:1});drawCart();});}
  function drawCart(){const el=$("#cartLines");if(!el)return;el.innerHTML=cart.length?cart.map((x,i)=>`<div class="cartline"><div><b>${esc(x.name)}</b><div class="small muted">${money(x.price)} × ${x.qty}</div></div><div class="row"><button class="secondary" data-minus="${i}">−</button><b>${x.qty}</b><button class="secondary" data-plus="${i}">+</button><button class="ghost" data-del="${i}">移除</button></div></div>`).join(""):`<div class="empty">購物車尚未有商品</div>`;
    el.querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>{const x=cart[+b.dataset.minus];x.qty--;if(x.qty<=0)cart.splice(+b.dataset.minus,1);drawCart();});
    el.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>{cart[+b.dataset.plus].qty++;drawCart();});
    el.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.del,1);drawCart();});
    const promo=cart.reduce((s,x)=>s+Math.ceil(x.qty/2)*x.price,0);$("#cartTotal").textContent=money(promo);
  }
  async function checkout(){if(!cart.length)return msg("請先選擇商品","error");const btn=$("#checkoutBtn");btn.disabled=true;try{const r=await api("checkout",{items:cart.map(x=>({productId:x.productId,qty:x.qty})),memberCode:$("#memberCode").value.trim(),couponCode:$("#couponCode").value.trim()});msg(`交易完成！單號 ${r.transactionId}，實收 ${money(r.total)}，本次獲得 ${r.pointsEarned} 積分。`,"success");cart=[];$("#memberCode").value="";$("#couponCode").value="";$("#memberInfo").textContent="";drawCart();}catch(e){msg(e.message,"error");}finally{btn.disabled=false;}}
  async function renderHistory(){ $("#pageTitle").textContent="交易紀錄";$("#main").innerHTML=`<div class="panel"><div class="row between"><b>最近交易</b><button id="refreshHistory" class="secondary">重新整理</button></div><div id="historyTable" class="tablewrap" style="margin-top:12px"></div></div>`;await loadHistory();$("#refreshHistory").onclick=loadHistory;}
  async function loadHistory(){try{const rows=await api("transactions");$("#historyTable").innerHTML=`<table><thead><tr><th>單號</th><th>時間</th><th>會員</th><th>金額</th><th>店員</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.id)}</td><td>${esc(x.createdAt)}</td><td>${esc(x.memberName||"散客")}</td><td>${money(x.total)}</td><td>${esc(x.staffName)}</td></tr>`).join("")}</tbody></table>`;}catch(e){msg(e.message,"error");}}
  async function renderAdmin(){if(user.role!=="admin"){currentView="checkout";renderNav();return renderCheckout();}$("#pageTitle").textContent="管理中心";$("#main").innerHTML=`<div class="grid"><div class="card"><div class="muted small">商品數量</div><div id="prodCount" class="metric">—</div></div><div class="card"><div class="muted small">管理權限</div><div class="metric">ADMIN</div></div><div class="card"><div class="muted small">收款方式</div><div class="metric">現金</div></div></div><div class="panel" style="margin-top:16px"><b>新增商品</b><div class="formgrid" style="margin-top:12px"><div class="field"><label>商品名稱</label><input id="newName"></div><div class="field"><label>售價（HKD）</label><input id="newPrice" type="number" min="0.01" step="0.01"></div></div><button id="addProduct">新增商品</button></div><div class="panel"><b>建立店員帳戶</b><div class="formgrid" style="margin-top:12px"><div class="field"><label>姓名</label><input id="staffName"></div><div class="field"><label>Email</label><input id="staffEmail" type="email"></div><div class="field"><label>密碼（至少 12 字元）</label><input id="staffPassword" type="password"></div></div><button id="addStaff">建立店員</button></div><div class="panel"><b>商品清單</b><div id="adminProducts" class="tablewrap"></div></div>`;
    $("#prodCount").textContent=products.length;
    $("#addProduct").onclick=async()=>{try{await api("addProduct",{name:$("#newName").value.trim(),price:Number($("#newPrice").value)});await loadProducts();renderAdmin();msg("商品已新增","success");}catch(e){msg(e.message,"error");}};
    $("#addStaff").onclick=async()=>{try{await api("createStaff",{name:$("#staffName").value.trim(),email:$("#staffEmail").value.trim(),password:$("#staffPassword").value});msg("店員帳戶已建立","success");}catch(e){msg(e.message,"error");}};
    $("#adminProducts").innerHTML=`<table><thead><tr><th>商品</th><th>價格</th><th>狀態</th></tr></thead><tbody>${products.map(p=>`<tr><td>${esc(p.name)}</td><td>${money(p.price)}</td><td>${p.active?"啟用":"停用"}</td></tr>`).join("")}</tbody></table>`;
  }
  async function boot(){if(!token)return showLogin();try{const r=await ZERO_API.call("staffMe",{token});user=r.user;showApp();await loadProducts();renderNav();render();}catch{token="";localStorage.removeItem("zero_staff_token");showLogin();}}
  $("#loginForm").addEventListener("submit",login);$("#logout").onclick=logout;boot();
})();
