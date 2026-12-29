(() => {
"use strict";
const CFG=window.SHEFAA_CONFIG||{};
const db=window.supabase&&CFG.url&&CFG.publishableKey?window.supabase.createClient(CFG.url,CFG.publishableKey):null;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const lang=()=>localStorage.getItem("shefaa_lang")||"ar";
const isAr=()=>lang()==="ar";
const txt=(ar,en)=>isAr()?ar:en;
const money=n=>`${Number(n||0).toFixed(2)} ${txt("ج.م","EGP")}`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cartKey="shefaa_cart_v2";
const getCart=()=>JSON.parse(localStorage.getItem(cartKey)||"[]");
const saveCart=a=>{localStorage.setItem(cartKey,JSON.stringify(a));updateCartCount()};
let toastTimer=null;const toast=(m,anchor=null)=>{let e=document.getElementById("toast");if(!e){e=document.createElement("div");e.id="toast";document.body.appendChild(e)}e.className="toast";e.setAttribute("role","status");e.setAttribute("aria-live","polite");e.textContent=String(m??"");e.style.setProperty("position","fixed","important");e.style.setProperty("z-index","2147483647","important");e.style.setProperty("display","block","important");e.style.setProperty("visibility","visible","important");e.style.setProperty("pointer-events","none","important");e.style.setProperty("opacity","1","important");e.style.setProperty("bottom","auto","important");e.style.setProperty("transform","translate(-50%,0)","important");if(anchor?.getBoundingClientRect){const r=anchor.getBoundingClientRect(),gap=12,estimatedHeight=58;let y=r.bottom+gap;if(y+estimatedHeight>window.innerHeight-12)y=Math.max(12,r.top-estimatedHeight-gap);const x=Math.min(Math.max(r.left+r.width/2,160),window.innerWidth-160);e.style.setProperty("left",`${x}px`,"important");e.style.setProperty("top",`${y}px`,"important")}else{e.style.setProperty("left","50%","important");e.style.setProperty("top","auto","important");e.style.setProperty("bottom","24px","important")}e.classList.add("show");if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(()=>{e.classList.remove("show");e.style.setProperty("opacity","0","important");e.style.setProperty("transform","translate(-50%,12px)","important")},2600)};
const productTitle=p=>isAr()?p.name_ar:p.name_en;
const categoryTitle=c=>isAr()?c.name_ar:c.name_en;
let session=null,profile=null,isStaff=false,categories=[],products=[];
const favoriteIds=new Set(),favoritePending=new Set();
async function loadFavoriteState(){favoriteIds.clear();if(!db||!session)return;const {data,error}=await db.from("favorites").select("product_id").eq("user_id",session.user.id);if(error){console.error("Could not load favorites:",error);return}(data||[]).forEach(row=>favoriteIds.add(String(row.product_id)));}
function paintFavoriteButton(button,active){if(!button)return;const icon=button.querySelector("i");if(icon){icon.classList.toggle("fa-solid",active);icon.classList.toggle("fa-regular",!active)}button.classList.toggle("is-favorite",active);const label=txt(active?"إزالة من المفضلة":"إضافة إلى المفضلة",active?"Remove from favorites":"Add to favorites");button.setAttribute("aria-label",label);button.title=label;}
function paintFavoriteProduct(id,active){$$(`[data-fav="${CSS.escape(String(id))}"]`).forEach(button=>paintFavoriteButton(button,active));}
async function refreshSession(){if(!db)return;const {data:{session:s}}=await db.auth.getSession();session=s; if(session){const {data}=await db.from("profiles").select("*").eq("id",session.user.id).maybeSingle();profile=data;const {data:staff}=await db.rpc("is_staff");isStaff=staff===true;}else{profile=null;isStaff=false}return session}
function updateCartCount(){const count=getCart().reduce((s,i)=>s+i.qty,0);const e=$("#cartCount"),mobile=$("#mobileCartCount");if(e)e.textContent=count;if(mobile){mobile.textContent=count;mobile.hidden=count===0}}
function themeInit(){const saved=localStorage.getItem("shefaa_theme")||"light";document.documentElement.dataset.theme=saved;const b=$("#themeToggle");if(b){b.innerHTML=saved==="dark"?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';b.title=txt("الوضع الداكن","Dark mode");b.onclick=()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem("shefaa_theme",next);b.innerHTML=next==="dark"?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>'}}}
function languageInit(){const b=$("#languageToggle");const paint=()=>{if(!b)return;const target=isAr()?"EN":"AR";const label=isAr()?"Switch language to English":"تغيير اللغة إلى العربية";const code=b.querySelector(".lang-code");if(code)code.textContent=target;else b.textContent=target;b.setAttribute("aria-label",label);b.setAttribute("title",label);b.setAttribute("aria-pressed",String(!isAr()))};paint();if(b)b.addEventListener("click",()=>{const next=isAr()?"en":"ar";localStorage.setItem("shefaa_lang",next);location.reload()});document.documentElement.lang=lang();document.documentElement.dir=isAr()?"rtl":"ltr";document.body.dir=document.documentElement.dir}
const STATIC_EN={
"الرئيسية":"Home","المتجر":"Shop","الأقسام":"Categories","طلباتي":"My orders","عنايتك تبدأ من هنا":"Your care starts here",
"صحتك أولويتنا،":"Your health comes first,","وراحتك غايتنا.":"your comfort matters.","منصة شفاء تجمع احتياجاتك اليومية من منتجات العناية والصحة في تجربة تسوق راقية، بسيطة وآمنة.":"Shefaa brings your everyday health and personal care essentials together in a refined, simple and secure shopping experience.",
"اكتشف المتجر":"Explore the store","تابع طلبك":"Track your order","رعاية تثق بها كل يوم":"Care you can trust every day","توصيل للمنزل":"Home delivery","بكل سهولة":"With ease","تجربة آمنة":"Secure experience","حماية بياناتك":"Your data protected","اختيارات متنوعة":"Wide selection","احتياجات يومية":"Everyday essentials","دعم متواصل":"Ongoing support","نحن هنا لمساعدتك":"We are here to help",
"تسوق حسب احتياجك":"Shop by your needs","أقسام":"Categories","كل الأقسام":"All categories","اختيارات مختارة بعناية":"Thoughtfully selected","منتجات":"Products","مميزة":"Featured","تسوق الكل":"Shop all",
"متجر شفاء":"Shefaa Store","اكتشف المنتجات المتاحة وابحث حسب الاسم أو القسم.":"Explore available products and search by name or category.","ابحث عن منتج...":"Search products...",
"تفاصيل المنتج":"Product details","المنتج غير موجود أو غير متاح":"Product not found or unavailable","الأسعار والتوافر يخضعان للتأكيد عند إتمام الطلب.":"Prices and availability are confirmed at checkout.","أضف إلى السلة":"Add to cart","العودة للمتجر":"Back to shop",
"سلة المشتريات":"Shopping cart","راجع المنتجات والكميات قبل تأكيد طلبك.":"Review products and quantities before confirming your order.","ملخص الطلب":"Order summary","قيمة المنتجات":"Subtotal","التوصيل":"Delivery","يحدد عند التأكيد":"Confirmed at checkout","الإجمالي المبدئي":"Estimated total","متابعة إتمام الطلب":"Proceed to checkout","سلتك فاضية لسه":"Your cart is empty","ابدأ التسوق":"Start shopping",
"إتمام الطلب":"Checkout","أدخل بيانات التوصيل بدقة. الدفع المتاح حاليًا عند الاستلام.":"Enter your delivery details carefully. Cash on delivery is currently available.","اسم المستلم":"Recipient name","رقم الهاتف":"Phone number","المحافظة":"Governorate","المدينة / المركز":"City / District","العنوان بالتفصيل":"Full address","ملاحظات التوصيل":"Delivery notes","تأكيد الطلب والدفع عند الاستلام":"Confirm order · Cash on delivery","ملخص الدفع":"Payment summary","يتم احتساب الأسعار والتحقق من المخزون داخل قاعدة البيانات عند إنشاء الطلب. وسيلة الدفع الحالية: الدفع عند الاستلام.":"Prices and stock are verified by the database when the order is created. Current payment method: cash on delivery.",
"تسجيل الدخول":"Sign in","أهلًا بعودتك":"Welcome back","سجّل الدخول لمتابعة طلباتك وإدارة حسابك.":"Sign in to track your orders and manage your account.","البريد الإلكتروني":"Email address","كلمة المرور":"Password","ليس لديك حساب؟":"Don't have an account?","إنشاء حساب جديد":"Create an account","انضم إلى شفاء":"Join Shefaa","أنشئ حسابك لتجربة تسوق أسهل ومتابعة طلباتك.":"Create an account for easier shopping and order tracking.","الاسم بالكامل":"Full name","لديك حساب بالفعل؟":"Already have an account?","حسابي":"My account","إدارة حسابك ومتابعة تجربتك مع شفاء.":"Manage your account and Shefaa experience.",
"تابع حالة طلباتك السابقة والحالية.":"Track your current and previous orders.","قائمة المفضلة":"Favorites","لوحة إدارة شفاء":"Shefaa Admin Dashboard","إدارة الطلبات والمنتجات والأقسام والمخزون والكوبونات.":"Manage orders, products, categories, inventory and coupons.",
"صحتك أولويتنا":"Your health comes first","كل ما تحتاجه لصحتك":"Everything your health needs","سيتم عرض الأقسام هنا بعد إضافتها من لوحة الإدارة":"Categories will appear here after they are added in the admin dashboard",
"لا توجد منتجات منشورة حاليًا":"No products are currently published","جاري التحميل...":"Loading...","جاري تحميل الأقسام...":"Loading categories...","جاري تحميل المنتجات...":"Loading products...",
"الدفع عند الاستلام":"Cash on delivery","تسجيل الخروج":"Sign out","تم تسجيل الدخول":"Signed in","تم تحديث حالة الطلب":"Order status updated","تم حفظ المنتج":"Product saved","إضافة منتج":"Add product","إضافة قسم":"Add category","حفظ":"Save","حفظ المنتج":"Save product","تعديل":"Edit","المنتج":"Product","السعر":"Price","الحالة":"Status","الكمية":"Quantity","حد إعادة الطلب":"Reorder level","نشط":"Active","منشور":"Published","مخفي":"Hidden","إضافة كوبون":"Add coupon","قيمة الخصم":"Discount value","الحد الأدنى للطلب":"Minimum order","تفعيل الكوبون":"Activate coupon","الطلبات":"Orders","المخزون":"Inventory","الكوبونات":"Coupons","إدارة المتجر":"Store management","العميل":"Customer","المكان":"Location","تحديث":"Update","حفظ":"Save",
"إتمام الطلب":"Checkout","خطوة أخيرة وتكون احتياجاتك في طريقها إليك. راجع بياناتك واختر طريقة الدفع المناسبة.":"One last step. Review your details and choose your payment method.","بياناتك محمية":"Your data is protected","توصيل للمنزل":"Home delivery","السلة":"Cart","بيانات التوصيل":"Delivery details","تأكيد الطلب":"Order confirmation","بيانات العميل":"Customer details","اكتب بيانات الشخص الذي سيستلم الطلب":"Enter the details of the person receiving the order","الاسم بالكامل":"Full name","اكتب اسمك بالكامل":"Enter your full name","رقم الموبايل":"Mobile number","المحافظة":"Governorate","اختر المحافظة":"Select governorate","المدينة / المركز":"City / District","مثال: المنيا - سمالوط":"e.g. Minya - Samalut","عنوان التوصيل":"Delivery address","حدد مكان التوصيل بالتفصيل لتسهيل وصول طلبك":"Enter your delivery location so we can reach you easily","العنوان بالتفصيل":"Full address","اسم الشارع، رقم العقار، الدور، الشقة، وأقرب علامة مميزة":"Street, building number, floor, apartment, and a nearby landmark","ملاحظات التوصيل":"Delivery notes","اختياري":"Optional","أي تفاصيل إضافية تساعدنا في توصيل طلبك":"Any additional details that help us deliver your order","طريقة الدفع":"Payment method","اختر طريقة الدفع المتاحة حاليًا":"Choose the currently available payment method","الدفع عند الاستلام":"Cash on delivery","ادفع قيمة طلبك عند وصوله إليك":"Pay for your order when it arrives","متاح الآن":"Available now","الدفع الإلكتروني بالبطاقات والمحافظ غير متاح حاليًا. لن يتم طلب أي بيانات بنكية منك.":"Online card and wallet payments are not currently available. We will never ask you for bank details.","تأكيد الطلب":"Confirm order","لن يتم خصم أي مبلغ الآن":"No amount will be charged now","ملخص طلبك":"Your order summary","إجمالي المنتجات":"Products subtotal","التوصيل":"Delivery","يؤكد عند مراجعة الطلب":"Confirmed when your order is reviewed","الإجمالي المبدئي":"Estimated total","سيتم مراجعة الطلب والتواصل معك لتأكيد التفاصيل.":"Your order will be reviewed and we will contact you to confirm the details.","الرجوع إلى السلة":"Back to cart","محتاج مساعدة؟":"Need help?","فريق شفاء جاهز لمساعدتك في إتمام طلبك.":"Shefaa's team is ready to help you complete your order.","اكتب رقم موبايل مصري صحيح مكوّن من 11 رقمًا ويبدأ بـ 010 أو 011 أو 012 أو 015":"Enter a valid 11-digit Egyptian mobile number starting with 010, 011, 012 or 015"
};
function translateStatic(root=document.body){if(isAr())return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const n of nodes){const raw=n.nodeValue,trim=raw.trim();if(STATIC_EN[trim])n.nodeValue=raw.replace(trim,STATIC_EN[trim])}$$("input[placeholder],textarea[placeholder]",root).forEach(e=>{if(STATIC_EN[e.placeholder])e.placeholder=STATIC_EN[e.placeholder]})}
function initMobileBottomNav(){
 if(document.body.dataset.page==="admin"||document.getElementById("mobileBottomNav"))return;
 const page=document.body.dataset.page||"home";
 const activePage=({product:"shop",order:"orders",login:"account",signup:"account"})[page]||page;
 const items=[["index.html","home","الرئيسية","Home","fa-house"],["categories.html","categories","الأقسام","Categories","fa-layer-group"],["shop.html","shop","المتجر","Shop","fa-store"],["favorites.html","favorites","المفضلة","Favorites","fa-heart"],["cart.html","cart","السلة","Cart","fa-bag-shopping"]];
 const bar=document.createElement("nav");bar.id="mobileBottomNav";bar.className="mobile-bottom-nav";bar.setAttribute("aria-label",txt("التنقل السريع","Quick navigation"));
 bar.innerHTML=items.map(([href,key,ar,en,ico])=>`<a href="${href}" class="mobile-bottom-link${activePage===key?" active":""}"${activePage===key?' aria-current="page"':""}><span class="mobile-bottom-icon"><i class="fa-solid ${ico}" aria-hidden="true"></i>${key==="cart"?'<b class="mobile-cart-count" id="mobileCartCount">0</b>':""}</span><span>${txt(ar,en)}</span></a>`).join("");
 // Mount the dock at the document root so no page/footer/layout container can push it to the end of the document.
 document.documentElement.appendChild(bar);
}
function headerInit(){
 themeInit();languageInit();updateCartCount();initMobileBottomNav();
 const nav=$("#mainNav"),toggle=$("#menuToggle");
 if(!nav||!toggle)return;
 const admin=document.body.dataset.page==="admin";
 /* Admin has a dedicated sidebar; do not turn the header links into a second drawer. */
 if(admin){
  toggle.hidden=true;
  toggle.style.display="none";
  nav.classList.remove("site-drawer");
  nav.removeAttribute("aria-label");
  return;
 }
 const links=admin?[
  ["admin.html","لوحة الإدارة","Admin dashboard","fa-gauge-high"],
  ["index.html","الصفحة الرئيسية","Home page","fa-house"],
  ["shop.html","المتجر","Shop","fa-store"],
  ["categories.html","الأقسام","Categories","fa-layer-group"],
  ["orders.html","طلباتي","My orders","fa-receipt"],
  ["favorites.html","المفضلة","Favorites","fa-heart"],
  ["account.html","حسابي","My account","fa-user"]
 ]:[
  ["index.html","الرئيسية","Home","fa-house"],
  ["shop.html","المتجر","Shop","fa-store"],
  ["categories.html","الأقسام","Categories","fa-layer-group"],
  ["favorites.html","المفضلة","Favorites","fa-heart"],
  ["orders.html","طلباتي","My orders","fa-receipt"],
  ["account.html","حسابي","My account","fa-user"],
  ["cart.html","سلة المشتريات","Shopping cart","fa-bag-shopping"]
 ];
 const current=location.pathname.split("/").pop()||"index.html";
 nav.classList.add("site-drawer");
 nav.setAttribute("aria-label",txt("القائمة الرئيسية","Main navigation"));
 nav.innerHTML=`<div class="drawer-head"><span class="drawer-brand"><span class="drawer-brand-icon"><i class="fa-solid fa-staff-snake"></i></span><span><b>SHEFAA</b><small>${admin?txt("مساحة الإدارة","Admin workspace"):txt("الصحة والعناية","Health & care")}</small></span></span></div><div class="drawer-links">${links.map(([href,ar,en,ico])=>`<a href="${href}" class="${current===href?"active":""}"><i class="fa-solid ${ico}"></i><span>${txt(ar,en)}</span>${current===href?'<i class="fa-solid fa-chevron-left drawer-current"></i>':""}</a>`).join("")}</div><div class="drawer-foot"><i class="fa-solid fa-shield-heart"></i><span>${txt("شفاء.. عناية تثق بها","Shefaa · Care you can trust")}</span></div>`;
 // A fixed drawer cannot remain inside the sticky, backdrop-filtered header: browsers
 // treat filtered ancestors as containing blocks. Portal it directly under body.
 // Keep the navigation in the document flow on desktop; use the body portal only
 // for the compact mobile/tablet overlay so it is not clipped by the sticky header.
 const header=document.querySelector(".header");
 /* Keep the drawer directly under body on every viewport so fixed positioning
    is always relative to the viewport, never to the sticky header or page content. */
 if(nav.parentElement!==document.documentElement)document.documentElement.appendChild(nav);
 let backdrop=document.getElementById("siteDrawerBackdrop");
 if(!backdrop){backdrop=document.createElement("button");backdrop.type="button";backdrop.id="siteDrawerBackdrop";backdrop.className="drawer-backdrop";backdrop.setAttribute("aria-label",txt("إغلاق القائمة","Close menu"));document.body.appendChild(backdrop)}
 const desktop=()=>window.innerWidth>760;
 const paintToggle=()=>{const expanded=nav.classList.contains("open");toggle.hidden=!desktop()&&expanded;toggle.setAttribute("aria-expanded",String(expanded));toggle.setAttribute("aria-label",expanded?txt("طي القائمة الجانبية","Collapse sidebar"):txt("فتح القائمة الجانبية","Open sidebar"));toggle.title=expanded?txt("طي القائمة","Collapse menu"):txt("فتح القائمة","Open menu");const icon=toggle.querySelector("i");if(icon){icon.classList.toggle("fa-bars",!expanded);icon.classList.toggle("fa-angles-right",expanded)}};
 const close=()=>{nav.classList.remove("open");backdrop.classList.remove("show");document.body.classList.remove("drawer-open","customer-sidebar-open");paintToggle()};
 const open=()=>{nav.classList.add("open");if(desktop()){backdrop.classList.remove("show");document.body.classList.remove("drawer-open");document.body.classList.add("customer-sidebar-open")}else{backdrop.classList.add("show");document.body.classList.add("drawer-open")}paintToggle()};
 toggle.setAttribute("aria-controls","mainNav");toggle.setAttribute("aria-expanded","false");
 toggle.onclick=()=>nav.classList.contains("open")?close():open();
 backdrop.onclick=close;
 if(desktop())open();else close();
 window.addEventListener("resize",()=>{if(desktop()){backdrop.classList.remove("show");document.body.classList.remove("drawer-open");if(!nav.classList.contains("open"))open();else{document.body.classList.add("customer-sidebar-open");paintToggle()}}else{document.body.classList.remove("customer-sidebar-open");if(nav.classList.contains("open")){backdrop.classList.add("show");document.body.classList.add("drawer-open")}else{backdrop.classList.remove("show");document.body.classList.remove("drawer-open")}paintToggle()}});
 nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
 updateCartCount();
 document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});

}
function paintAdminToggle(){
 const button=$("#adminSidebarToggle");if(!button)return;
 const expanded=document.body.classList.contains("admin-sidebar-open");
 button.setAttribute("aria-expanded",String(expanded));
 button.setAttribute("aria-label",expanded?txt("طي قائمة الإدارة","Close admin menu"):txt("فتح قائمة الإدارة","Open admin menu"));
 button.title=expanded?txt("إغلاق القائمة","Close menu"):txt("فتح القائمة","Open menu");
 const icon=button.querySelector("i");if(icon){icon.classList.toggle("fa-bars",!expanded);icon.classList.toggle("fa-xmark",expanded)}
 button.classList.toggle("is-expanded",expanded);
}
function closeAdminSidebar(){
 document.body.classList.remove("admin-sidebar-open");
 const shade=$("#adminSidebarBackdrop");if(shade)shade.remove();
 syncAdminSidebarViewport();paintAdminToggle();
}
function openAdminSidebar(){
 document.body.classList.add("admin-sidebar-open");
 syncAdminSidebarViewport();paintAdminToggle();
}
function syncAdminSidebarViewport(){
 if(document.body.dataset.page!=="admin")return;
 const sidebar=$("#adminSidebar");if(!sidebar)return;
 // A direct body child plus explicit viewport styles prevents sticky/overflow ancestors
 // from capturing the fixed rail and avoids conflicting legacy stylesheet rules.
 if(sidebar.parentElement!==document.body)document.body.appendChild(sidebar);
 const mobile=window.innerWidth<=1050;
 const rtl=getComputedStyle(document.documentElement).direction!=="ltr";
 const opened=document.body.classList.contains("admin-sidebar-open");
 const set=(name,value)=>sidebar.style.setProperty(name,value,"important");
 set("position","fixed");set("top","0");set("bottom","0");set("height","100vh");set("height","100dvh");
 set("max-height","100dvh");set("width",mobile?"min(310px, 88vw)":"245px");set("margin","0");
 set("overflow-x","hidden");set("overflow-y","auto");set("overscroll-behavior","contain");set("z-index","2147483002");
 set("box-sizing","border-box");set("display","block");
 set("right",rtl?"0":"auto");set("left",rtl?"auto":"0");
 if(mobile){
  set("transform",opened?"translateX(0)":(rtl?"translateX(110%)":"translateX(-110%)"));
  set("visibility",opened?"visible":"hidden");set("pointer-events",opened?"auto":"none");
  set("transition","transform .28s cubic-bezier(.2,.75,.25,1), visibility .28s");
  document.body.style.setProperty("padding-inline-start","0","important");
  document.body.style.setProperty("padding-inline-end","0","important");
  if(opened){
   let shade=$("#adminSidebarBackdrop");
   if(!shade){shade=document.createElement("button");shade.id="adminSidebarBackdrop";shade.type="button";shade.className="admin-sidebar-backdrop";shade.setAttribute("aria-label",txt("إغلاق قائمة الإدارة","Close admin menu"));shade.addEventListener("click",closeAdminSidebar);document.body.appendChild(shade)}
   Object.assign(shade.style,{position:"fixed",inset:"0",zIndex:"2147483001",display:"block",border:"0",background:"rgba(8,24,39,.52)",backdropFilter:"blur(2px)"});
  }else $("#adminSidebarBackdrop")?.remove();
  document.body.style.overflow="hidden";
 }else{
  set("transform","none");set("visibility","visible");set("pointer-events","auto");set("transition","none");
  $("#adminSidebarBackdrop")?.remove();document.body.style.removeProperty("overflow");
  document.body.style.setProperty("padding-inline-start","265px","important");
  document.body.style.setProperty("padding-inline-end","0","important");
  document.body.classList.add("admin-sidebar-open");
 }
}
function initAdminSidebar(){
 const button=$("#adminSidebarToggle"),sidebar=$("#adminSidebar");if(!button||!sidebar)return;
 if(sidebar.parentElement!==document.body)document.body.appendChild(sidebar);
 button.type="button";
 button.onclick=(event)=>{event.preventDefault();event.stopPropagation();if(window.innerWidth<=1050){if(document.body.classList.contains("admin-sidebar-open"))closeAdminSidebar();else openAdminSidebar()}};
 if(!document.documentElement.dataset.adminSidebarKeys){
  document.documentElement.dataset.adminSidebarKeys="1";
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeAdminSidebar()});
 }
 if(window.innerWidth>1050)document.body.classList.add("admin-sidebar-open");else document.body.classList.remove("admin-sidebar-open");
 syncAdminSidebarViewport();paintAdminToggle();
}
window.shefaaCloseAdminSidebar=closeAdminSidebar;
window.addEventListener("resize",()=>{if(document.body.dataset.page!=="admin")return;syncAdminSidebarViewport();paintAdminToggle()});

async function loadCatalog(){if(!db)return;const [c,p]=await Promise.all([db.from("categories").select("*").eq("is_active",true).order("sort_order"),db.from("products").select("*,inventory(quantity)").eq("is_active",true).order("created_at",{ascending:false})]);if(c.error)console.warn(c.error);if(p.error){console.warn(p.error);const fallback=await db.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});products=fallback.data||[]}else products=p.data||[];categories=c.data||[];return{categories,products}}
function renderProductCard(p){const c=categories.find(x=>x.id===p.category_id);const image=p.image_url?`<img src="${esc(p.image_url)}" alt="${esc(productTitle(p))}">`:'<i class="fa-solid fa-capsules"></i>';const productUrl=`product.html?id=${encodeURIComponent(p.id)}`;const active=favoriteIds.has(String(p.id));const favLabel=txt(active?"إزالة من المفضلة":"إضافة إلى المفضلة",active?"Remove from favorites":"Add to favorites");return `<article class="product-card"><div class="product-media"><a class="product-image-link" href="${productUrl}" aria-label="${esc(productTitle(p))}"><div class="product-image">${image}</div></a><button class="fav${active?" is-favorite":""}" type="button" data-fav="${esc(p.id)}" aria-label="${favLabel}" title="${favLabel}"><i class="fa-${active?"solid":"regular"} fa-heart" aria-hidden="true"></i></button></div><div class="product-info"><span class="category-label">${esc(c?categoryTitle(c):"")}</span><h3><a href="${productUrl}">${esc(productTitle(p))}</a></h3><p>${esc(isAr()?p.description_ar:p.description_en||"")}</p><div class="product-foot"><b class="price">${money(p.display_price)}</b><button class="add-cart" data-add="${esc(p.id)}" title="${txt("أضف للسلة","Add to cart")}"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></div></div></article>`}
function bindAddButtons(root=document){$$("[data-add]",root).forEach(b=>b.onclick=()=>{const id=b.dataset.add;const arr=getCart();const item=arr.find(x=>x.id===id);if(item)item.qty=Math.min(20,item.qty+1);else arr.push({id,qty:1});saveCart(arr);toast(txt("اتضاف للسلة","Added to cart"))})}
async function loadHome(){await loadCatalog();const cg=$("#homeCategories");if(cg)cg.innerHTML=categories.slice(0,8).map(c=>`<a class="category-card" href="shop.html?category=${c.id}"><span class="category-icon"><i class="fa-solid fa-pills"></i></span><span><b>${esc(categoryTitle(c))}</b><small>${txt("تصفح القسم","Explore category")}</small></span></a>`).join("")||`<div class="empty">${txt("سيتم عرض الأقسام هنا بعد إضافتها من لوحة الإدارة","Categories will appear here once added in admin.")}</div>`;const pg=$("#homeProducts");if(pg){pg.innerHTML=products.slice(0,8).map(renderProductCard).join("")||`<div class="empty">${txt("لا توجد منتجات منشورة حاليًا","No published products yet.")}</div>`;bindAddButtons(pg)}}
async function loadCategories(){
 await loadCatalog();
 const root=$("#categoriesGrid");if(!root)return;
 root.innerHTML=categories.map(c=>`<a class="category-card" href="shop.html?category=${encodeURIComponent(c.id)}"><span class="category-icon"><i class="fa-solid fa-pills"></i></span><span><b>${esc(categoryTitle(c))}</b><small>${txt("عرض منتجات القسم","View category products")}</small></span></a>`).join("")||`<div class="empty">${txt("لا توجد أقسام متاحة حاليًا","No categories available")}</div>`;
}
function bindFavoriteClicks(){
 document.addEventListener("click",event=>{const button=event.target.closest?.("[data-fav]");if(!button)return;event.preventDefault();event.stopPropagation();toggleFavorite(button.dataset.fav,button)},true);
}
async function loadShop(){await loadCatalog();const grid=$("#shopProducts"),search=$("#shopSearch"),filter=$("#shopCategory");if(!grid)return;const params=new URLSearchParams(location.search);if(filter){filter.innerHTML=`<option value="">${txt("كل الأقسام","All categories")}</option>`+categories.map(c=>`<option value="${c.id}">${esc(categoryTitle(c))}</option>`).join("");filter.value=params.get("category")||""}function draw(){const q=(search?.value||"").toLowerCase(),cat=filter?.value||"";const list=products.filter(p=>(!cat||p.category_id===cat)&&`${p.name_ar} ${p.name_en} ${p.description_ar||""} ${p.description_en||""}`.toLowerCase().includes(q));grid.innerHTML=list.map(renderProductCard).join("")||`<div class="empty">${txt("لا توجد نتائج","No matching products")}</div>`;bindAddButtons(grid)}search?.addEventListener("input",draw);filter?.addEventListener("change",draw);draw()}
async function loadProduct(){await loadCatalog();const id=new URLSearchParams(location.search).get("id"),p=products.find(x=>x.id===id);const root=$("#productDetail");if(!root)return;if(!p){root.innerHTML=`<div class="empty">${txt("المنتج غير موجود أو غير متاح","Product not found or unavailable")}</div>`;return}const c=categories.find(x=>x.id===p.category_id);root.innerHTML=`<div class="grid grid-2"><div class="product-image card" style="height:430px;border-radius:24px">${p.image_url?`<img src="${esc(p.image_url)}" alt="${esc(productTitle(p))}">`:'<i class="fa-solid fa-capsules"></i>'}</div><div class="panel"><span class="eyebrow">${esc(c?categoryTitle(c):"")}</span><h1 class="page-title">${esc(productTitle(p))}</h1><p class="page-subtitle">${esc(isAr()?p.description_ar:p.description_en||"")}</p><b class="price" style="font-size:25px">${money(p.display_price)}</b><p class="page-subtitle">${txt("الأسعار والتوافر يخضعان للتأكيد عند إتمام الطلب.","Price and availability are confirmed at checkout.")}</p><button class="btn btn-primary" data-add="${p.id}"><i class="fa-solid fa-bag-shopping"></i>${txt("أضف إلى السلة","Add to cart")}</button><a class="btn btn-soft" href="shop.html">${txt("العودة للمتجر","Back to shop")}</a></div></div>`;bindAddButtons(root)}
async function authGuard(){await refreshSession();if(!session){location.href="login.html?next="+encodeURIComponent(location.pathname.split("/").pop()+location.search);return false}return true}
async function loadCartPage(){await loadCatalog();const root=$("#cartItems");if(!root)return;function draw(){const arr=getCart();const rows=arr.map(i=>{const p=products.find(x=>x.id===i.id);if(!p)return"";return `<div class="cart-row"><div class="cart-thumb">${p.image_url?`<img src="${esc(p.image_url)}">`:'<i class="fa-solid fa-capsules"></i>'}</div><div><h4>${esc(productTitle(p))}</h4><small>${money(p.display_price)}</small></div><div class="qty"><button data-q="${p.id}" data-d="-1">−</button><b>${i.qty}</b><button data-q="${p.id}" data-d="1">+</button></div><button class="btn btn-danger btn-small remove-cart" data-rm="${p.id}"><i class="fa-solid fa-trash"></i></button></div>`}).join("");root.innerHTML=rows||`<div class="empty"><i class="fa-solid fa-bag-shopping"></i><p>${txt("سلتك فاضية لسه","Your cart is empty")}</p><a class="btn btn-primary" href="shop.html">${txt("ابدأ التسوق","Start shopping")}</a></div>`;const subtotal=arr.reduce((s,i)=>s+(Number(products.find(p=>p.id===i.id)?.display_price)||0)*i.qty,0);$("#cartSubtotal").textContent=money(subtotal);$("#cartTotal").textContent=money(subtotal);$$("[data-q]",root).forEach(b=>b.onclick=()=>{const a=getCart(),x=a.find(z=>z.id===b.dataset.q);x.qty=Math.max(0,Math.min(20,x.qty+Number(b.dataset.d)));saveCart(a.filter(z=>z.qty));draw()});$$("[data-rm]",root).forEach(b=>b.onclick=()=>{saveCart(getCart().filter(z=>z.id!==b.dataset.rm));draw()});$("#goCheckout")?.toggleAttribute("disabled",!arr.length)}draw()}
async function submitAuth(mode){const form=$("#authForm");form?.addEventListener("submit",async e=>{e.preventDefault();const b=$("button[type=submit]",form);b.disabled=true;const fd=new FormData(form);let res;if(mode==="signup"){res=await db.auth.signUp({email:fd.get("email"),password:fd.get("password"),options:{data:{full_name:fd.get("full_name"),preferred_language:lang()}}})}else res=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(res.error){toast(res.error.message);b.disabled=false;return}await refreshSession();const requestedNext=new URLSearchParams(location.search).get("next");let destination="account.html";try{const candidate=new URL(requestedNext||"account.html",location.href);if(candidate.origin===location.origin)destination=candidate.pathname+candidate.search+candidate.hash}catch{}location.href=destination})}
async function loadCheckout(){
 if(!await authGuard())return;
 await loadCatalog();
 let arr=getCart();
 if(!arr.length){location.href="cart.html";return}
 const root=$("#checkoutForm");
 const totalEl=$("#checkoutTotal"),subEl=$("#checkoutSubtotal"),itemsEl=$("#checkoutItems");
 const governorates={
 "القاهرة":["القاهرة","مدينة نصر","مصر الجديدة","المعادي","حلوان","التجمع الأول","التجمع الخامس","الشروق","بدر","العبور","السلام","المرج","عين شمس","المطرية","الزيتون","حدائق القبة","شبرا","روض الفرج","السيدة زينب","وسط البلد","الوايلي","منشأة ناصر","15 مايو"],
 "الجيزة":["الجيزة","الدقي","العجوزة","المهندسين","الهرم","فيصل","العمرانية","بولاق الدكرور","إمبابة","الوراق","أوسيم","كرداسة","أبو النمرس","الحوامدية","البدرشين","العياط","الصف","أطفيح","منشأة القناطر","الشيخ زايد","6 أكتوبر","حدائق أكتوبر","الواحات البحرية"],
 "الإسكندرية":["الإسكندرية","المنتزه","شرق","وسط","غرب","الجمرك","العجمي","العامرية","برج العرب","برج العرب الجديدة"],
 "الدقهلية":["المنصورة","طلخا","ميت غمر","أجا","السنبلاوين","دكرنس","منية النصر","بلقاس","شربين","نبروه","تمي الأمديد","بني عبيد","المنزلة","المطرية","الجمالية","ميت سلسيل","الكردي","جمصة","محلة دمنة"],
 "البحر الأحمر":["الغردقة","رأس غارب","سفاجا","القصير","مرسى علم","الشلاتين","حلايب"],
 "البحيرة":["دمنهور","كفر الدوار","رشيد","إدكو","أبو حمص","أبو المطامير","الدلنجات","المحمودية","الرحمانية","إيتاي البارود","حوش عيسى","شبراخيت","كوم حمادة","بدر","وادي النطرون","النوبارية الجديدة"],
 "الفيوم":["الفيوم","سنورس","إطسا","طامية","أبشواي","يوسف الصديق","الفيوم الجديدة"],
 "الغربية":["طنطا","المحلة الكبرى","كفر الزيات","زفتى","سمنود","قطور","بسيون","السنطة"],
 "الإسماعيلية":["الإسماعيلية","فايد","القنطرة شرق","القنطرة غرب","التل الكبير","أبو صوير","القصاصين الجديدة"],
 "المنوفية":["شبين الكوم","منوف","أشمون","الباجور","قويسنا","تلا","بركة السبع","الشهداء","سرس الليان","السادات"],
 "المنيا":["المنيا","مغاغة","بني مزار","مطاي","سمالوط","المنيا الجديدة","أبو قرقاص","ملوي","دير مواس","العدوة"],
 "القليوبية":["بنها","شبرا الخيمة","قليوب","القناطر الخيرية","الخانكة","كفر شكر","طوخ","قها","الخصوص","العبور","شبين القناطر"],
 "الوادي الجديد":["الخارجة","الداخلة","الفرافرة","باريس","بلاط"],
 "السويس":["السويس","الأربعين","عتاقة","الجناين","فيصل"],
 "أسوان":["أسوان","دراو","كوم أمبو","نصر النوبة","إدفو","أبو سمبل","كلابشة"],
 "أسيوط":["أسيوط","ديروط","منفلوط","القوصية","أبنوب","أبو تيج","الغنايم","ساحل سليم","البداري","صدفا","الفتح","أسيوط الجديدة"],
 "بني سويف":["بني سويف","الواسطى","ناصر","إهناسيا","ببا","سمسطا","الفشن","بني سويف الجديدة"],
 "بورسعيد":["بورسعيد","بورفؤاد","العرب","الشرق","المناخ","الزهور","الضواحي","الجنوب"],
 "دمياط":["دمياط","دمياط الجديدة","فارسكور","الزرقا","كفر سعد","كفر البطيخ","رأس البر","عزبة البرج","ميت أبو غالب"],
 "جنوب سيناء":["الطور","شرم الشيخ","دهب","نويبع","طابا","سانت كاترين","أبو رديس","أبو زنيمة","رأس سدر"],
 "كفر الشيخ":["كفر الشيخ","دسوق","فوه","مطوبس","قلين","سيدي سالم","الرياض","بيلا","الحامول","بلطيم","برج البرلس"],
 "مطروح":["مرسى مطروح","الحمام","العلمين","الضبعة","النجيلة","سيدي براني","السلوم","سيوة"],
 "الأقصر":["الأقصر","الزينية","البياضية","القرنة","أرمنت","إسنا","الطود"],
 "قنا":["قنا","أبو تشت","فرشوط","نجع حمادي","دشنا","الوقف","قفط","قوص","نقادة"],
 "شمال سيناء":["العريش","بئر العبد","الشيخ زويد","رفح","الحسنة","نخل"],
 "سوهاج":["سوهاج","أخميم","ساقلته","المراغة","طهطا","طما","جهينة","المنشأة","جرجا","البلينا","دار السلام"],
 "الشرقية":["الزقازيق","بلبيس","منيا القمح","أبو حماد","فاقوس","الحسينية","ديرب نجم","ههيا","الإبراهيمية","أبو كبير","كفر صقر","أولاد صقر","مشتول السوق","الصالحية الجديدة","العاشر من رمضان","القرين"]
 };
 const governorateNames=Object.keys(governorates);
 function bindSearchSelect(type,options,disabled=false){
  const box=$(`[data-select="${type}"]`,root),input=$(".search-select-input",box),menu=$(".search-select-menu",box),hidden=root.elements[type];
  if(!box||!input||!menu||!hidden)return;
  const close=()=>{box.classList.remove("open");input.setAttribute("aria-expanded","false")};
  const render=(query="")=>{
   const q=query.trim().toLocaleLowerCase("ar");
   const matches=options.filter(x=>x.toLocaleLowerCase("ar").includes(q));
   menu.innerHTML=matches.map((x,i)=>`<button type="button" class="search-select-option" role="option" aria-selected="false" data-index="${i}" data-value="${esc(x)}"><span>${esc(x)}</span><i class="fa-solid fa-check" aria-hidden="true"></i></button>`).join("")||`<div class="search-select-empty"><i class="fa-solid fa-magnifying-glass"></i><span>لا توجد نتائج مطابقة</span></div>`;
   $$('.search-select-option',menu).forEach(btn=>btn.addEventListener("click",()=>{
    input.value=btn.dataset.value;hidden.value=btn.dataset.value;close();
    menu.querySelectorAll('.search-select-option').forEach(x=>x.setAttribute('aria-selected',String(x===btn)));
    hidden.dispatchEvent(new Event("change",{bubbles:true}));
   }));
  };
  input.disabled=disabled;box.classList.toggle("is-disabled",disabled);input.setAttribute("aria-haspopup","listbox");input.setAttribute("aria-expanded","false");
  input.placeholder=disabled?"اختر المحافظة أولاً":(type==="governorate"?"ابحث باسم المحافظة...":"ابحث عن المدينة أو المركز...");
  input.onfocus=()=>{if(input.disabled)return;box.classList.add("open");input.setAttribute("aria-expanded","true");render(input.value)};
  input.onclick=()=>{if(!input.disabled){box.classList.add("open");input.setAttribute("aria-expanded","true");render(input.value)}};
  input.oninput=()=>{hidden.value="";box.classList.add("open");input.setAttribute("aria-expanded","true");render(input.value)};
  input.onkeydown=e=>{
   if(e.key==="Escape"){close();return}
   if(e.key==="ArrowDown"){e.preventDefault();const first=$(".search-select-option",menu);first?.focus();}
   if(e.key==="Enter"&&box.classList.contains("open")){const first=$(".search-select-option",menu);if(first){e.preventDefault();first.click()}}
  };
  render();
  let scrollFadeTimer;
  menu.onscroll=()=>{menu.classList.add("is-scrolling");clearTimeout(scrollFadeTimer);scrollFadeTimer=setTimeout(()=>menu.classList.remove("is-scrolling"),650)};
 }
 bindSearchSelect("governorate",governorateNames);
 bindSearchSelect("city",[],true);
 root.elements.governorate.addEventListener("change",()=>{
  const selected=root.elements.governorate.value,cityBox=$('[data-select="city"]',root),cityInput=$(".search-select-input",cityBox);
  root.elements.city.value="";cityInput.value="";cityInput.disabled=!selected;
  const options=governorates[selected]||[];bindSearchSelect("city",options,!selected);
 });
 document.addEventListener("click",e=>{$$(".search-select.open",root).forEach(box=>{if(!box.contains(e.target)){box.classList.remove("open");$(".search-select-input",box)?.setAttribute("aria-expanded","false")}})});
 const expandBtn=$(".address-expand-btn",root),addressArea=$(".address-expandable",root);
 expandBtn?.addEventListener("click",()=>{const expanded=addressArea.classList.toggle("is-expanded");expandBtn.setAttribute("aria-expanded",String(expanded));expandBtn.innerHTML=expanded?'<i class="fa-solid fa-compress"></i> تصغير خانة العنوان':'<i class="fa-solid fa-expand"></i> توسيع خانة العنوان'});
 function renderSummary(){
  arr=getCart().filter(i=>products.some(p=>p.id===i.id));
  const subtotal=arr.reduce((sum,i)=>sum+Number(products.find(p=>p.id===i.id)?.display_price||0)*i.qty,0);
  if(subEl)subEl.textContent=money(subtotal);if(totalEl)totalEl.textContent=money(subtotal);
  if(itemsEl)itemsEl.innerHTML=arr.map(item=>{const product=products.find(p=>p.id===item.id);return `<div class="checkout-item checkout-item-editable"><span class="checkout-item-image">${product.image_url?`<img src="${esc(product.image_url)}" alt="${esc(productTitle(product))}">`:'<i class="fa-solid fa-capsules"></i>'}</span><span class="checkout-item-name"><b>${esc(productTitle(product))}</b><small>${money(product.display_price)} · ${txt("الكمية","Qty")}: ${item.qty}</small><span class="checkout-qty-controls"><button type="button" data-checkout-qty="${product.id}" data-delta="-1" aria-label="تقليل الكمية"><i class="fa-solid fa-minus"></i></button><b>${item.qty}</b><button type="button" data-checkout-qty="${product.id}" data-delta="1" aria-label="زيادة الكمية"><i class="fa-solid fa-plus"></i></button><button type="button" class="checkout-remove-item" data-checkout-remove="${product.id}"><i class="fa-solid fa-trash-can"></i> ${txt("حذف","Remove")}</button></span></span><strong>${money(Number(product.display_price||0)*item.qty)}</strong></div>`}).join("")||`<div class="empty">${txt("السلة فارغة","Your cart is empty")}</div>`;
  if(!arr.length){toast(txt("السلة أصبحت فارغة، سيتم الرجوع للمتجر","Your cart is empty"));location.href="cart.html"}
  $$('[data-checkout-qty]',itemsEl).forEach(btn=>btn.onclick=()=>{const cart=getCart(),item=cart.find(x=>x.id===btn.dataset.checkoutQty);if(!item)return;item.qty=Math.max(1,Math.min(20,item.qty+Number(btn.dataset.delta)));saveCart(cart);renderSummary()});
  $$('[data-checkout-remove]',itemsEl).forEach(btn=>btn.onclick=()=>{saveCart(getCart().filter(x=>x.id!==btn.dataset.checkoutRemove));renderSummary()});
 }
 renderSummary();
 const radios=$$('input[name="payment_method"]',root);radios.forEach(r=>r.addEventListener("change",()=>{
  $$(".payment-option",root).forEach(x=>x.classList.toggle("selected",$("input",x)?.checked));
  const note=$("#paymentNote");if(!note)return;
  const messages={cod:'<i class="fa-solid fa-circle-info"></i><span>ادفع عند استلام طلبك. لن يُطلب منك تحويل أي مبلغ مقدمًا.</span>',wallet:'<i class="fa-solid fa-wallet"></i><span>تم اختيار المحافظ الإلكترونية. بعد إرسال الطلب ستتواصل معك إدارة شفاء لتأكيد المحفظة ورقم الاستقبال الرسمي. لا تحوّل أموالًا قبل استلام بيانات مؤكدة من الإدارة.</span>',instapay:'<i class="fa-solid fa-mobile-screen-button"></i><span>تم اختيار InstaPay. ستتواصل معك إدارة شفاء لتأكيد عنوان الدفع الرسمي وتعليمات التحويل قبل السداد.</span>'};
  note.innerHTML=messages[r.value]||messages.cod;
 }));
 root?.addEventListener("submit",async e=>{
  e.preventDefault();if(!root.reportValidity())return;if(!root.elements.governorate.value||!root.elements.city.value){toast(txt("اختر المحافظة والمدينة من القوائم المنسدلة","Choose a governorate and city from the dropdowns"));return}
  const phone=root.elements.phone.value.replace(/[\s-]/g,"");if(!/^01[0125][0-9]{8}$/.test(phone)){root.elements.phone.setCustomValidity(txt("اكتب رقم موبايل مصري صحيح مكوّن من 11 رقمًا ويبدأ بـ 010 أو 011 أو 012 أو 015","Enter a valid 11-digit Egyptian mobile number"));root.elements.phone.reportValidity();root.elements.phone.setCustomValidity("");return}
  const buttons=$$(".checkout-submit");buttons.forEach(b=>{b.disabled=true;b.innerHTML=`<i class="fa-solid fa-spinner fa-spin"></i> ${txt("جارٍ تأكيد طلبك...","Confirming your order...")}`});
  const fd=new FormData(root);
  try{
   const currentCart=getCart();if(!currentCart.length)throw new Error(txt("السلة فارغة","Your cart is empty"));
   const address={recipient_name:fd.get("recipient_name").trim(),phone:phone,governorate:fd.get("governorate").trim(),city:fd.get("city").trim(),address_line:fd.get("address_line").trim(),notes:""};
   const {data:addr,error:ae}=await db.from("addresses").insert({...address,user_id:session.user.id,is_default:false}).select("id").single();if(ae)throw ae;
   const paymentMethod=fd.get("payment_method")||"cod";
   const {error:oe}=await db.rpc("create_order",{p_address_id:addr.id,p_items:currentCart.map(i=>({product_id:i.id,quantity:i.qty})),p_payment_method:paymentMethod,p_delivery_fee:0,p_delivery_notes:null});if(oe)throw oe;
   saveCart([]);location.href="orders.html?placed=1";
  }catch(err){toast(err.message||txt("تعذر إتمام الطلب","Could not place order"));buttons.forEach(b=>{b.disabled=false;b.innerHTML=`<i class="fa-solid fa-lock"></i> ${txt("تأكيد الطلب","Confirm order")}`})}
 });
}
async function loadAccount(){if(!await authGuard())return;const el=$("#accountInfo");if(el)el.innerHTML=`<h2>${esc(profile?.display_name||session.user.email)}</h2><p>${esc(session.user.email)}</p><a class="btn btn-primary" href="orders.html">${txt("طلباتي","My orders")}</a><a class="btn btn-soft" href="favorites.html">${txt("المفضلة","Favorites")}</a><button id="signOut" class="btn btn-danger">${txt("تسجيل الخروج","Sign out")}</button>`;$("#signOut")?.addEventListener("click",async()=>{await db.auth.signOut();location.href="index.html"})}
async function loadOrders(){if(!await authGuard())return;const {data,error}=await db.from("orders").select("id,order_number,status,total,created_at,recipient_name,phone").eq("user_id",session.user.id).order("created_at",{ascending:false});const root=$("#ordersList");if(error){root.innerHTML=`<div class="empty">${esc(error.message)}</div>`;return}root.innerHTML=(data||[]).map(o=>`<article class="card panel" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b>#${o.order_number}</b><span class="status ${o.status}">${statusLabel(o.status)}</span></div><div class="summary-line"><span>${txt("التاريخ","Date")}</span>${new Date(o.created_at).toLocaleDateString(isAr()?"ar-EG":"en-US")}</div><div class="summary-line"><span>${txt("الإجمالي","Total")}</span><b>${money(o.total)}</b></div><a class="text-link" href="order.html?id=${o.id}">${txt("تفاصيل الطلب","Order details")} ←</a></article>`).join("")||`<div class="empty">${txt("لسه معندكش طلبات","No orders yet")}</div>`}
function statusLabel(s){const m={pending:["قيد المراجعة","Pending"],confirmed:["تم التأكيد","Confirmed"],processing:["قيد التجهيز","Processing"],out_for_delivery:["خرج للتوصيل","Out for delivery"],delivered:["تم التسليم","Delivered"],cancelled:["ملغي","Cancelled"]};return(m[s]||[s,s])[isAr()?0:1]}
async function loadOrder(){if(!await authGuard())return;const id=new URLSearchParams(location.search).get("id");const {data:o,error}=await db.from("orders").select("*,order_items(*)").eq("id",id).single();const root=$("#orderDetail");if(error||(!isStaff&&o?.user_id!==session.user.id)){root.innerHTML=`<div class="empty">${txt("الطلب غير موجود","Order not found")}</div>`;return}root.innerHTML=`<div class="card panel"><h2>#${o.order_number}</h2><span class="status ${o.status}">${statusLabel(o.status)}</span><p>${esc(o.recipient_name)} · ${esc(o.phone)}</p><p>${esc(o.governorate)} - ${esc(o.city)} - ${esc(o.address_line)}</p>${(o.order_items||[]).map(i=>`<div class="summary-line"><span>${esc(isAr()?i.product_name_ar:i.product_name_en)} × ${i.quantity}</span><b>${money(i.line_total)}</b></div>`).join("")}<div class="summary-line total"><span>${txt("الإجمالي","Total")}</span>${money(o.total)}</div></div>`}
async function toggleFavorite(id,button){
 if(!db){toast(txt("تعذر الاتصال بالخدمة حاليًا","Service is currently unavailable"));return}
 if(!session){toast(txt("سجّل الدخول لاستخدام المفضلة","Sign in to use favorites"));location.href="login.html?next="+encodeURIComponent(location.pathname.split("/").pop()+location.search);return}
 id=String(id);if(favoritePending.has(id))return;
 const wasFavorite=favoriteIds.has(id),nowFavorite=!wasFavorite;
 favoritePending.add(id);
 if(nowFavorite)favoriteIds.add(id);else favoriteIds.delete(id);
 paintFavoriteProduct(id,nowFavorite);
 toast(txt(nowFavorite?"تمت الإضافة إلى المفضلة بنجاح":"تم الحذف من المفضلة بنجاح",nowFavorite?"Added to favorites successfully":"Removed from favorites successfully"),button);
 try{
  const res=nowFavorite?await db.from("favorites").insert({user_id:session.user.id,product_id:id}):await db.from("favorites").delete().eq("user_id",session.user.id).eq("product_id",id);
  if(res.error)throw res.error;
  if(!nowFavorite&&document.body.dataset.page==="favorites"){
   button?.closest(".product-card")?.remove();
   if(!$("#favoritesGrid")?.querySelector(".product-card"))$("#favoritesGrid").innerHTML=`<div class="empty">${txt("مفيش منتجات في المفضلة","No favorites yet")}</div>`;
  }
 }catch(error){
  if(wasFavorite)favoriteIds.add(id);else favoriteIds.delete(id);
  paintFavoriteProduct(id,wasFavorite);
  console.error("Favorite action failed:",error);
  toast(txt("لم يتم حفظ التغيير، حاول مرة أخرى","Could not save the change. Please try again."),button);
 }finally{favoritePending.delete(id)}
}
async function loadFavorites(){if(!await authGuard())return;await loadCatalog();const {data,error}=await db.from("favorites").select("product_id").eq("user_id",session.user.id);const ids=(data||[]).map(x=>x.product_id);const root=$("#favoritesGrid");root.innerHTML=products.filter(p=>ids.includes(p.id)).map(renderProductCard).join("")||`<div class="empty">${txt("مفيش منتجات في المفضلة","No favorites yet")}</div>`;bindAddButtons(root)}
async function adminGuard(){if(!await authGuard())return false;if(!isStaff){$("#adminRoot").innerHTML=`<div class="empty">${txt("الحساب ده مش عنده صلاحية الإدارة","This account is not authorized for administration.")}</div>`;return false}return true}
async function loadAdmin(){
 if(!await adminGuard())return;
 await loadCatalog();
 const root=$("#adminRoot");
 const [ordersRes,productsRes,catsRes,inventoryRes]=await Promise.all([
  db.from("orders").select("*",{count:"exact",head:true}),
  db.from("products").select("*",{count:"exact",head:true}),
  db.from("categories").select("*",{count:"exact",head:true}),
  db.from("inventory").select("*")
 ]);
 const stats={orders:ordersRes.count||0,products:productsRes.count||0,categories:catsRes.count||0,stock:inventoryRes.data||[]};
 productsRes.error&&console.warn(productsRes.error);
 const lowStock=stats.stock.filter(x=>Number(x.quantity)<=Number(x.reorder_level||0)).length;
 root.innerHTML=`
 <div class="admin-layout">
  <aside class="admin-side card" id="adminSidebar" aria-label="${txt("أقسام الإدارة","Administration sections")}">
   <div class="admin-side-heading"><span class="admin-side-icon"><i class="fa-solid fa-shield-halved"></i></span><div><b>${txt("مركز الإدارة","Management center")}</b><small>${txt("إدارة صيدلية شفاء","Shefaa Pharmacy")}</small></div></div>
   <button class="admin-tab active" data-view="dashboard"><i class="fa-solid fa-chart-pie"></i>${txt("نظرة عامة","Overview")}</button>
   <div class="admin-nav-label">${txt("إدارة المتجر","Store management")}</div>
   <button class="admin-tab" data-view="orders"><i class="fa-solid fa-receipt"></i>${txt("الطلبات","Orders")}</button>
   <button class="admin-tab" data-view="products"><i class="fa-solid fa-pills"></i>${txt("المنتجات","Products")}</button>
   <button class="admin-tab" data-view="categories"><i class="fa-solid fa-layer-group"></i>${txt("الأقسام والتصنيفات","Categories")}</button>
   <button class="admin-tab" data-view="inventory"><i class="fa-solid fa-boxes-stacked"></i>${txt("المخزون","Inventory")}${lowStock?`<span class="admin-nav-count">${lowStock}</span>`:""}</button>
   <button class="admin-tab" data-view="coupons"><i class="fa-solid fa-ticket"></i>${txt("الكوبونات والعروض","Coupons & offers")}</button>
   <div class="admin-side-footer"><i class="fa-solid fa-lock"></i>${txt("منطقة مخصصة للموظفين المعتمدين","Authorized staff only")}</div>
  </aside>
  <section class="admin-content">
   <div class="admin-page-heading"><div class="admin-heading-title"><button type="button" class="admin-sidebar-toggle" id="adminSidebarToggle" aria-controls="adminSidebar" aria-expanded="false"><i class="fa-solid fa-bars"></i><span>${txt("قائمة الإدارة","Admin menu")}</span></button><div><span class="eyebrow">SHEFAA CONTROL CENTER</span><h2>${txt("لوحة التحكم","Dashboard")}</h2><p>${txt("تابع أداء الصيدلية وأدر عمليات المتجر من مكان واحد.","Monitor pharmacy operations and manage your store in one place.")}</p></div></div><button class="btn btn-primary" id="adminQuickAdd"><i class="fa-solid fa-plus"></i>${txt("إضافة منتج","Add product")}</button></div>
   <div id="adminTable"></div>
  </section>
 </div><div id="adminModalRoot"></div>`;
 // Keep the admin rail as a direct body child so no transformed or scrolling
 // page container can turn its fixed positioning into page-relative positioning.
 const adminSidebar = $("#adminSidebar");
 if (adminSidebar && adminSidebar.parentElement !== document.body) {
  document.body.appendChild(adminSidebar);
 }
 initAdminSidebar();
 const views={
 dashboard:async()=>`<div class="admin-stat-grid">
  <article class="card admin-stat"><span class="admin-stat-icon blue"><i class="fa-solid fa-receipt"></i></span><small>${txt("إجمالي الطلبات","Total orders")}</small><strong>${stats.orders}</strong><span>${txt("كل الطلبات المسجلة","All recorded orders")}</span></article>
  <article class="card admin-stat"><span class="admin-stat-icon cyan"><i class="fa-solid fa-pills"></i></span><small>${txt("المنتجات","Products")}</small><strong>${stats.products}</strong><span>${txt("إجمالي المنتجات المسجلة","All listed products")}</span></article>
  <article class="card admin-stat"><span class="admin-stat-icon violet"><i class="fa-solid fa-layer-group"></i></span><small>${txt("الأقسام","Categories")}</small><strong>${stats.categories}</strong><span>${txt("أقسام المتجر","Store categories")}</span></article>
  <article class="card admin-stat"><span class="admin-stat-icon orange"><i class="fa-solid fa-triangle-exclamation"></i></span><small>${txt("تنبيهات المخزون","Stock alerts")}</small><strong>${lowStock}</strong><span>${txt("منتجات عند حد إعادة الطلب أو أقل","At or below reorder level")}</span></article>
 </div>
 <div class="admin-shortcuts"><div class="admin-section-heading"><div><h3>${txt("الوصول السريع","Quick access")}</h3><p>${txt("انتقل مباشرة إلى القسم المطلوب.","Go directly to a section.")}</p></div></div>
 <div class="admin-shortcut-grid">
 <button class="card admin-shortcut" data-go="products"><i class="fa-solid fa-capsules"></i><b>${txt("إدارة المنتجات","Manage products")}</b><small>${txt("إضافة المنتجات وتعديل بياناتها","Add and edit product details")}</small></button>
 <button class="card admin-shortcut" data-go="orders"><i class="fa-solid fa-truck-fast"></i><b>${txt("متابعة الطلبات","Track orders")}</b><small>${txt("مراجعة الطلبات وتحديث حالتها","Review orders and update status")}</small></button>
 <button class="card admin-shortcut" data-go="inventory"><i class="fa-solid fa-boxes-stacked"></i><b>${txt("إدارة المخزون","Manage inventory")}</b><small>${txt("الكميات وحدود إعادة الطلب","Quantities and reorder levels")}</small></button>
 <button class="card admin-shortcut" data-go="categories"><i class="fa-solid fa-shapes"></i><b>${txt("الأقسام والتصنيفات","Categories")}</b><small>${txt("تنظيم أقسام المتجر","Organize store categories")}</small></button>
 </div></div>
 <div class="card admin-recent"><div class="admin-section-heading"><div><h3>${txt("آخر الطلبات","Recent orders")}</h3><p>${txt("أحدث الطلبات الواردة إلى الصيدلية.","Latest orders received by the pharmacy.")}</p></div><button class="btn btn-soft btn-small" data-go="orders">${txt("عرض الكل","View all")}</button></div><div id="adminRecentOrders">${txt("جارٍ تحميل الطلبات...","Loading orders...")}</div></div>`,
 orders:async()=>{const {data,error}=await db.from("orders").select("*").order("created_at",{ascending:false}).limit(100);if(error)throw error;return `<div class="admin-section-heading"><div><h3>${txt("إدارة الطلبات","Order management")}</h3><p>${txt("راجع بيانات الطلبات وحدث حالة كل طلب.","Review order details and update each order status.")}</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>${txt("العميل","Customer")}</th><th>${txt("المكان","Location")}</th><th>${txt("الإجمالي","Total")}</th><th>${txt("الحالة","Status")}</th><th>${txt("تحديث","Update")}</th></tr></thead><tbody>${(data||[]).map(o=>`<tr><td>${o.order_number}</td><td>${esc(o.recipient_name)}<small>${esc(o.phone)}</small></td><td>${esc(o.governorate)} / ${esc(o.city)}</td><td>${money(o.total)}</td><td><span class="status ${o.status}">${statusLabel(o.status)}</span></td><td><select class="select order-status" data-id="${o.id}">${["pending","confirmed","processing","out_for_delivery","delivered","cancelled"].map(s=>`<option value="${s}" ${o.status===s?"selected":""}>${statusLabel(s)}</option>`).join("")}</select></td></tr>`).join("")||`<tr><td colspan="6">${txt("لا توجد طلبات حتى الآن","No orders yet")}</td></tr>`}</tbody></table></div>`},
 products:async()=>{const {data,error}=await db.from("products").select("*,inventory(quantity,reorder_level)").order("created_at",{ascending:false});if(error)throw error;products=data||[];return `<div class="admin-section-heading admin-products-heading"><div><h3>${txt("إدارة المنتجات","Product management")}</h3><p>${txt("أضف المنتجات أو راجع بيانات المنتجات الحالية.","Add products or review existing product details.")}</p></div><div class="admin-product-actions"><button id="toggleAllProducts" class="btn btn-soft btn-small"><i class="fa-solid fa-eye"></i>${(data||[]).length&&((data||[]).every(x=>x.is_active))?txt("إخفاء كل المنتجات","Hide all products"):txt("إظهار كل المنتجات","Show all products")}</button><button id="newProduct" class="btn btn-primary btn-small"><i class="fa-solid fa-plus"></i>${txt("إضافة منتج","Add product")}</button></div></div><div class="table-wrap"><table class="table"><thead><tr><th>${txt("المنتج","Product")}</th><th>${txt("القسم","Category")}</th><th>${txt("السعر","Price")}</th><th>${txt("المخزون","Stock")}</th><th>${txt("الحالة","Status")}</th><th></th></tr></thead><tbody>${(data||[]).map(p=>{const c=categories.find(x=>x.id===p.category_id);const qty=p.inventory?.[0]?.quantity??0;return `<tr><td><div class="admin-product-cell">${p.image_url?`<img src="${esc(p.image_url)}" alt="" loading="lazy" onerror="this.style.display='none'">`:`<span class="admin-product-placeholder"><i class="fa-solid fa-capsules"></i></span>`}<span><b>${esc(p.name_ar)}</b><small>${esc(p.name_en||"")}</small></span></div></td><td>${esc(c?categoryTitle(c):"—")}</td><td>${money(p.display_price)}</td><td>${qty}</td><td><span class="admin-publish ${p.is_active?"published":"hidden"}">${p.is_active?txt("منشور","Published"):txt("مخفي","Hidden")}</span></td><td><button class="btn btn-soft btn-small edit-product" data-id="${p.id}"><i class="fa-solid fa-pen"></i>${txt("تعديل","Edit")}</button></td></tr>`}).join("")||`<tr><td colspan="6">${txt("لا توجد منتجات مسجلة","No products found")}</td></tr>`}</tbody></table></div>`},
 categories:async()=>{const {data,error}=await db.from("categories").select("*").order("sort_order");if(error)throw error;return `<div class="admin-section-heading"><div><h3>${txt("الأقسام والتصنيفات","Categories")}</h3><p>${txt("نظم المنتجات داخل أقسام واضحة للعميل.","Organize products into clear customer-facing categories.")}</p></div><button id="newCategory" class="btn btn-primary btn-small">${txt("إضافة قسم","Add category")}</button></div><div class="table-wrap"><table class="table"><thead><tr><th>${txt("القسم","Category")}</th><th>Slug</th><th>${txt("الترتيب","Order")}</th><th>${txt("الحالة","Status")}</th></tr></thead><tbody>${(data||[]).map(c=>`<tr><td><b>${esc(c.name_ar)}</b><small>${esc(c.name_en)}</small></td><td>${esc(c.slug)}</td><td>${c.sort_order??0}</td><td>${c.is_active?txt("نشط","Active"):txt("غير نشط","Inactive")}</td></tr>`).join("")}</tbody></table></div>`},
 inventory:async()=>{const {data,error}=await db.from("inventory").select("*,products(name_ar,name_en)").order("updated_at",{ascending:false});if(error)throw error;return `<div class="admin-section-heading"><div><h3>${txt("إدارة المخزون","Inventory management")}</h3><p>${txt("تابع الكميات وحدد حد التنبيه لكل منتج.","Track quantities and reorder thresholds.")}</p></div></div><div class="table-wrap"><table class="table"><thead><tr><th>${txt("المنتج","Product")}</th><th>${txt("الكمية","Quantity")}</th><th>${txt("حد إعادة الطلب","Reorder level")}</th><th>${txt("الحالة","Status")}</th><th></th></tr></thead><tbody>${(data||[]).map(i=>`<tr><td><b>${esc(i.products?.name_ar||i.product_id)}</b><small>${esc(i.products?.name_en||"")}</small></td><td><input class="field stock-qty" type="number" min="0" step="1" value="${i.quantity}" data-id="${i.product_id}" style="width:90px"></td><td><input class="field stock-reorder" type="number" min="0" step="1" value="${i.reorder_level??0}" data-id="${i.product_id}" style="width:90px"></td><td>${Number(i.quantity)<=Number(i.reorder_level||0)?`<span class="admin-publish low">${txt("مخزون منخفض","Low stock")}</span>`:`<span class="admin-publish published">${txt("متوفر","In stock")}</span>`}</td><td><button class="btn btn-primary btn-small save-stock" data-id="${i.product_id}">${txt("حفظ","Save")}</button></td></tr>`).join("")}</tbody></table></div>`},
 coupons:async()=>{const {data,error}=await db.from("coupons").select("*").order("created_at",{ascending:false});if(error)throw error;return `<div class="admin-section-heading"><div><h3>${txt("الكوبونات والعروض","Coupons & offers")}</h3><p>${txt("أنشئ أكواد الخصم وتابع حالة تفعيلها.","Create discount codes and manage their status.")}</p></div><button id="newCoupon" class="btn btn-primary btn-small">${txt("إضافة كوبون","Add coupon")}</button></div><div class="table-wrap"><table class="table"><thead><tr><th>Code</th><th>${txt("الخصم","Discount")}</th><th>${txt("الحد الأدنى","Minimum order")}</th><th>${txt("الحالة","Status")}</th></tr></thead><tbody>${(data||[]).map(c=>`<tr><td><b>${esc(c.code)}</b></td><td>${c.discount_value} ${c.discount_type==="percent"?"%":txt("ج.م","EGP")}</td><td>${money(c.min_order||0)}</td><td>${c.is_active?txt("نشط","Active"):txt("متوقف","Inactive")}</td></tr>`).join("")}</tbody></table></div>`}
 };
 async function show(view){try{$$(".admin-tab").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("#adminTable").innerHTML=await views[view]();
  if(view==="dashboard"){$$("[data-go]").forEach(b=>b.onclick=()=>{show(b.dataset.go);if(window.innerWidth<=1050)closeAdminSidebar()});const {data}=await db.from("orders").select("order_number,recipient_name,total,status,created_at").order("created_at",{ascending:false}).limit(5);const recent=$("#adminRecentOrders");if(recent)recent.innerHTML=(data||[]).map(o=>`<div class="admin-recent-row"><b>#${o.order_number} · ${esc(o.recipient_name)}</b><span>${money(o.total)}</span><span class="status ${o.status}">${statusLabel(o.status)}</span></div>`).join("")||`<div class="empty">${txt("لا توجد طلبات حتى الآن","No orders yet")}</div>`}
  if(view==="orders")$$(".order-status").forEach(sel=>sel.onchange=async()=>{const {error}=await db.from("orders").update({status:sel.value,updated_at:new Date().toISOString()}).eq("id",sel.dataset.id);toast(error?.message||txt("تم تحديث حالة الطلب","Order status updated"))});
  if(view==="products"){ $("#newProduct").onclick=()=>productForm();$$(".edit-product").forEach(b=>b.onclick=()=>productForm(b.dataset.id));const bulk=$("#toggleAllProducts");if(bulk)bulk.onclick=async()=>{const rows=products||[];if(!rows.length)return toast(txt("لا توجد منتجات لتحديثها","No products to update"));const makeVisible=!rows.every(x=>x.is_active);if(!confirm(makeVisible?txt("تأكيد إظهار جميع المنتجات في المتجر؟","Show all products in the store?"):txt("تأكيد إخفاء جميع المنتجات من المتجر؟","Hide all products from the store?")))return;bulk.disabled=true;const ids=rows.map(x=>x.id);const {error}=await db.from("products").update({is_active:makeVisible}).in("id",ids);bulk.disabled=false;if(error)return toast(error.message);toast(makeVisible?txt("تم إظهار جميع المنتجات","All products are now visible"):txt("تم إخفاء جميع المنتجات","All products are now hidden"));await show("products")}}
  if(view==="inventory")$$(".save-stock").forEach(b=>b.onclick=async()=>{const id=b.dataset.id,n=Number($(`.stock-qty[data-id="${id}"]`).value),reorder=Number($(`.stock-reorder[data-id="${id}"]`).value);if(!Number.isInteger(n)||n<0||!Number.isInteger(reorder)||reorder<0)return toast(txt("راجع قيم الكمية وحد إعادة الطلب","Check quantity and reorder level"));const {data:old}=await db.from("inventory").select("quantity").eq("product_id",id).maybeSingle();const {error}=await db.from("inventory").upsert({product_id:id,quantity:n,reorder_level:reorder});if(!error&&old&&old.quantity!==n)await db.from("stock_movements").insert({product_id:id,changed_by:session.user.id,movement_type:"adjustment",quantity_change:n-old.quantity,note:"Inventory adjustment"});toast(error?.message||txt("تم تحديث المخزون","Inventory updated"));if(!error)show("inventory")});
  if(view==="categories")$("#newCategory").onclick=categoryForm;
  if(view==="coupons")$("#newCoupon").onclick=couponForm;
 }catch(e){$("#adminTable").innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
 window.shefaaAdminShow=show;
 window.addEventListener("resize",()=>{syncAdminSidebarViewport();paintAdminToggle()});
 $$(".admin-tab").forEach(b=>b.onclick=()=>{show(b.dataset.view);if(window.innerWidth<=1050)closeAdminSidebar()});
 $("#adminQuickAdd").onclick=()=>productForm();
 show("dashboard");
}
function productForm(id){
 const p=products.find(x=>x.id===id)||{};
 const existingInv=p.inventory?.[0]||{};
 const modalRoot=$("#adminModalRoot");
 const modal=document.createElement("div");modal.className="admin-modal-backdrop";modal.id="productModal";
 modal.innerHTML=`<section class="admin-modal" role="dialog" aria-modal="true" aria-labelledby="productModalTitle">
  <header class="admin-modal-header"><div><span class="eyebrow">SHEFAA · ${txt("إدارة الكتالوج","CATALOG MANAGEMENT")}</span><h2 id="productModalTitle">${id?txt("تعديل بيانات المنتج","Edit product details"):txt("إضافة منتج جديد","Add new product")}</h2><p>${txt("أدخل بيانات المنتج ومعلومات التسعير والمخزون والنشر.","Enter product, pricing, inventory and publishing details.")}</p></div><button type="button" class="admin-modal-close" id="closeProductModal" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></header>
  <form id="productForm" class="admin-product-form">
   <div class="admin-form-section"><h3><i class="fa-solid fa-tag"></i>${txt("البيانات الأساسية","Basic information")}</h3><div class="admin-form-grid">
    <label class="field-wrap"><span>${txt("اسم المنتج بالعربي","Product name (Arabic)")} *</span><input class="field" name="name_ar" required value="${esc(p.name_ar||"")}" placeholder="${txt("مثال: اسم المنتج","Product name")}"></label>
    <label class="field-wrap"><span>${txt("اسم المنتج بالإنجليزية","Product name (English)")} *</span><input class="field" name="name_en" required value="${esc(p.name_en||"")}" placeholder="Product name"></label>
    <label class="field-wrap"><span>${txt("القسم","Category")}</span><select class="select" name="category_id"><option value="">${txt("اختر القسم","Choose category")}</option>${categories.map(c=>`<option value="${c.id}" ${p.category_id===c.id?"selected":""}>${esc(categoryTitle(c))}</option>`).join("")}</select></label>
    <label class="field-wrap"><span>${txt("السعر (جنيه مصري)","Price (EGP)")} *</span><input class="field" name="display_price" type="number" min="0" step="0.01" required value="${p.display_price??""}" placeholder="0.00"></label>
   </div></div>
   <div class="admin-form-section"><h3><i class="fa-solid fa-align-right"></i>${txt("وصف المنتج","Product description")}</h3><div class="admin-form-grid"><label class="field-wrap"><span>${txt("الوصف بالعربي","Arabic description")}</span><textarea class="textarea" name="description_ar" rows="4">${esc(p.description_ar||"")}</textarea></label><label class="field-wrap"><span>${txt("الوصف بالإنجليزية","English description")}</span><textarea class="textarea" name="description_en" rows="4">${esc(p.description_en||"")}</textarea></label></div></div>
   <div class="admin-form-section"><h3><i class="fa-regular fa-image"></i>${txt("صور المنتج","Product image")}</h3><div class="admin-form-grid image-grid"><label class="field-wrap"><span>${txt("رابط صورة المنتج","Product image URL")}</span><input class="field" id="productImageUrl" name="image_url" type="url" value="${esc(p.image_url||"")}" placeholder="https://..."><small>${txt("استخدم رابط صورة مباشر يبدأ بـ https://","Use a direct image URL beginning with https://")}</small></label><div class="admin-image-preview-wrap"><img id="productImagePreview" src="${esc(p.image_url||"")}" alt="${txt("معاينة المنتج","Product preview")}" style="${p.image_url?"":"display:none"}"><span id="productImageEmpty" style="${p.image_url?"display:none":""}"><i class="fa-regular fa-image"></i>${txt("معاينة الصورة","Image preview")}</span></div></div></div>
   <div class="admin-form-section"><h3><i class="fa-solid fa-boxes-stacked"></i>${txt("إدارة المخزون","Inventory")}</h3><div class="admin-form-grid"><label class="field-wrap"><span>${txt("الكمية المتاحة","Available quantity")}</span><input class="field" name="stock" type="number" min="0" step="1" value="${existingInv.quantity??0}"></label><label class="field-wrap"><span>${txt("حد إعادة الطلب","Reorder level")}</span><input class="field" name="reorder_level" type="number" min="0" step="1" value="${existingInv.reorder_level??5}"></label></div></div>
   <div class="admin-form-section"><h3><i class="fa-solid fa-sliders"></i>${txt("حالة المنتج","Product status")}</h3><label class="admin-switch-row"><span><b>${txt("نشر المنتج في المتجر","Publish product in store")}</b><small>${txt("عند التفعيل سيظهر المنتج للعملاء إذا كانت بياناته متاحة.","When enabled, the product is visible to customers.")}</small></span><input type="checkbox" name="is_active" ${p.is_active?"checked":""}><i></i></label></div>
   ${id?`<div class="admin-product-meta"><span>${txt("معرّف المنتج","Product ID")}</span><code>${esc(p.id)}</code>${p.created_at?`<span>${txt("تاريخ الإضافة","Created")}: ${new Date(p.created_at).toLocaleDateString(isAr()?"ar-EG":"en-US")}</span>`:""}</div>`:""}
   <footer class="admin-modal-actions"><button type="button" class="btn btn-soft" id="cancelProductModal">${txt("إلغاء","Cancel")}</button><button type="submit" class="btn btn-primary" id="saveProductBtn"><i class="fa-solid fa-floppy-disk"></i>${txt("حفظ بيانات المنتج","Save product")}</button></footer>
  </form></section>`;
 modalRoot.appendChild(modal);
 const close=()=>modal.remove();$("#closeProductModal",modal).onclick=close;$("#cancelProductModal",modal).onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close()});document.addEventListener("keydown",function escModal(e){if(e.key==="Escape"&&$("#productModal")){close();document.removeEventListener("keydown",escModal)}});
 $("#productImageUrl",modal).addEventListener("input",e=>{const img=$("#productImagePreview",modal),empty=$("#productImageEmpty",modal);if(e.target.value){img.src=e.target.value;img.style.display="block";empty.style.display="none"}else{img.style.display="none";empty.style.display="flex"}});
 $("#productImagePreview",modal).onerror=()=>{$("#productImagePreview",modal).style.display="none";$ ("#productImageEmpty",modal).style.display="flex"};
 $("#productForm",modal).onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),btn=$("#saveProductBtn",modal);const stock=Number(f.get("stock")||0),reorder=Number(f.get("reorder_level")||0),price=Number(f.get("display_price"));if(!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0||!Number.isInteger(reorder)||reorder<0)return toast(txt("راجع السعر والكمية وحد إعادة الطلب.","Check price, quantity and reorder level."));btn.disabled=true;btn.innerHTML=`<i class="fa-solid fa-spinner fa-spin"></i>${txt("جارٍ الحفظ...","Saving...")}`;
  const data={category_id:f.get("category_id")||null,name_ar:f.get("name_ar").trim(),name_en:f.get("name_en").trim(),description_ar:f.get("description_ar").trim(),description_en:f.get("description_en").trim(),image_url:f.get("image_url")||null,display_price:price,is_active:f.get("is_active")==="on",is_demo_item:false};
  let res=id?await db.from("products").update(data).eq("id",id):await db.from("products").insert(data).select("id").single();if(res.error){btn.disabled=false;btn.innerHTML=`<i class="fa-solid fa-floppy-disk"></i>${txt("حفظ بيانات المنتج","Save product")}`;return toast(res.error.message)}
  const pid=id||res.data.id;const {data:old}=await db.from("inventory").select("quantity").eq("product_id",pid).maybeSingle();const inv=await db.from("inventory").upsert({product_id:pid,quantity:stock,reorder_level:reorder});if(inv.error){btn.disabled=false;return toast(inv.error.message)}
  const delta=id?(stock-(old?.quantity||0)):stock;if(delta!==0)await db.from("stock_movements").insert({product_id:pid,changed_by:session.user.id,movement_type:id?"adjustment":"purchase",quantity_change:delta,note:"Product inventory update"});close();toast(txt("تم حفظ بيانات المنتج بنجاح","Product saved successfully"));if(window.shefaaAdminShow)await window.shefaaAdminShow("products");
 };
 modal.querySelector('input[name="name_ar"]').focus();
}
function categoryForm(){const html=`<div class="card panel" style="margin-top:18px"><h3>${txt("إضافة قسم","Add category")}</h3><form id="categoryForm"><div class="grid grid-2"><input class="field" name="name_ar" required placeholder="${txt("اسم القسم بالعربي","Arabic category name")}"><input class="field" name="name_en" required placeholder="English category name"><input class="field" name="slug" required placeholder="slug"><input class="field" name="sort_order" type="number" value="0" placeholder="Sort order"></div><button class="btn btn-primary full" type="submit">${txt("حفظ","Save")}</button></form></div>`;$("#adminTable").insertAdjacentHTML("beforeend",html);$("#categoryForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {error}=await db.from("categories").insert({name_ar:f.get("name_ar"),name_en:f.get("name_en"),slug:f.get("slug"),sort_order:Number(f.get("sort_order")||0),is_active:true});toast(error?.message||txt("تمت إضافة القسم","Category added"));if(!error)loadAdmin()}}
function couponForm(){const html=`<div class="card panel" style="margin-top:18px"><h3>${txt("إضافة كوبون","Add coupon")}</h3><form id="couponForm"><div class="grid grid-2"><input class="field" name="code" required placeholder="CODE"><select class="select" name="discount_type"><option value="percent">Percent</option><option value="fixed">${txt("مبلغ ثابت","Fixed amount")}</option></select><input class="field" name="discount_value" type="number" min=".01" step=".01" required placeholder="${txt("قيمة الخصم","Discount value")}"><input class="field" name="min_order" type="number" min="0" value="0" placeholder="${txt("الحد الأدنى للطلب","Minimum order")}"></div><label><input type="checkbox" name="is_active" checked> ${txt("تفعيل الكوبون","Activate coupon")}</label><button class="btn btn-primary full" type="submit">${txt("حفظ","Save")}</button></form></div>`;$("#adminTable").insertAdjacentHTML("beforeend",html);$("#couponForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {error}=await db.from("coupons").insert({code:f.get("code").trim().toUpperCase(),discount_type:f.get("discount_type"),discount_value:Number(f.get("discount_value")),min_order:Number(f.get("min_order")),is_active:f.get("is_active")==="on"});toast(error?.message||txt("تم حفظ الكوبون","Coupon saved"));if(!error)loadAdmin()}}
window.Shefaa={toggleFavorite};
/* Global motion + page transition controller */
/* Full-screen brand loader: the medical emblem is animated inside a transparent overlay. */
function initShefaaBrandLoader(){
 // Show the brand intro only once per browsing session, not on every page navigation or refresh.
 try{
  if(sessionStorage.getItem("shefaaIntroShown")==="1")return;
  sessionStorage.setItem("shefaaIntroShown","1");
 }catch(error){
  // If session storage is unavailable, continue with the intro rather than blocking page startup.
 }
 if(document.getElementById("shefaaBrandLoader"))return;
 const loader=document.createElement("div");
 loader.id="shefaaBrandLoader";loader.className="shefaa-brand-loader";
 loader.setAttribute("role","status");loader.setAttribute("aria-label",txt("جارٍ تحميل شفاء","Loading Shefaa"));
 // Mount at the document root and apply critical viewport positioning inline so desktop layouts,
 // transformed page containers, and long documents cannot push the intro to the page bottom.
 Object.assign(loader.style,{position:"fixed",inset:"0",top:"0",right:"0",bottom:"0",left:"0",width:"100vw",height:"100vh",minHeight:"100dvh",zIndex:"2147483647",display:"flex",alignItems:"center",justifyContent:"center"});
 loader.innerHTML=`<div class="shefaa-loader-mark"><span class="shefaa-loader-orbit"></span><i class="fa-solid fa-staff-snake" aria-hidden="true"></i></div><span class="shefaa-loader-word">SHEFAA</span>`;
 document.documentElement.appendChild(loader);
 let dismissed=false, pageReady=false;
 const startedAt=performance.now();
 const MIN_INTRO_MS=2450; // deliberate brand moment without feeling like a long loading screen
 const MAX_INTRO_MS=4300; // never hold the visitor on a slow connection
 const dismiss=()=>{if(dismissed)return;dismissed=true;loader.classList.add("is-done");window.setTimeout(()=>loader.remove(),700)};
 const finishWhenReady=()=>{if(!pageReady||dismissed)return;const remaining=Math.max(0,MIN_INTRO_MS-(performance.now()-startedAt));window.setTimeout(dismiss,remaining)};
 if(document.readyState==="complete")pageReady=true;
 else window.addEventListener("load",()=>{pageReady=true;finishWhenReady()},{once:true});
 if(pageReady)finishWhenReady();
 // Safety cap for slow networks or pages whose load event is delayed.
 window.setTimeout(dismiss,MAX_INTRO_MS);
}

function initShefaaMotion(){
 const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const revealSelector="main .section,main .hero,main .benefit-strip,main .card,main .panel,main .product-card,main .category-card,main .page-title,main .page-subtitle,main .admin-stat,main .admin-page-heading,main .admin-shortcut,main .admin-recent,main .auth-card,main .checkout-card,main .order-card";
 if(reduce){document.querySelectorAll(revealSelector).forEach(el=>el.classList.add("is-visible"));return}
 const observer="IntersectionObserver" in window?new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}})},{threshold:.09,rootMargin:"0px 0px -35px 0px"}):null;
 const reveal=root=>{if(!root)return;const candidates=[];if(root.nodeType===1&&root.matches&&root.matches(revealSelector))candidates.push(root);if(root.querySelectorAll)candidates.push(...root.querySelectorAll(revealSelector));candidates.forEach((el,index)=>{if(el.classList.contains("motion-reveal"))return;el.classList.add("motion-reveal");const siblings=el.parentElement?Array.from(el.parentElement.children).filter(x=>x.matches&&x.matches(revealSelector)):[];const order=siblings.indexOf(el);el.style.setProperty("--motion-delay",`${Math.max(0,order)*65}ms`);if(observer)observer.observe(el);else el.classList.add("is-visible")})};
 reveal(document.body);
 if("MutationObserver" in window){const mutations=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)reveal(node)})));mutations.observe(document.body,{childList:true,subtree:true})}
 // Soft transitions for internal HTML navigation; leave external, downloads and in-page links untouched.
 document.addEventListener("click",event=>{const link=event.target.closest&&event.target.closest("a[href]");if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;if(link.target==="_blank"||link.hasAttribute("download"))return;let destination;try{destination=new URL(link.href,location.href)}catch{return}if(destination.origin!==location.origin||!destination.pathname.toLowerCase().endsWith(".html"))return;if(destination.pathname===location.pathname&&destination.search===location.search&&destination.hash)return;event.preventDefault();document.body.classList.add("page-leaving");window.setTimeout(()=>{location.href=destination.href},170)});
}

let _scrollHideTimer;function initAutoHideScrollbars(){const mark=()=>{document.documentElement.classList.add("is-scrolling");clearTimeout(_scrollHideTimer);_scrollHideTimer=setTimeout(()=>document.documentElement.classList.remove("is-scrolling"),850)};window.addEventListener("scroll",mark,{passive:true});window.addEventListener("wheel",mark,{passive:true});window.addEventListener("touchmove",mark,{passive:true});}initAutoHideScrollbars();
async function init(){initShefaaBrandLoader();initShefaaMotion();headerInit();bindFavoriteClicks();if(!db){toast(txt("تعذر الاتصال بقاعدة البيانات","Supabase connection unavailable"));return}await refreshSession();await loadFavoriteState();const page=document.body.dataset.page;const routes={home:loadHome,shop:loadShop,categories:loadCategories,product:loadProduct,cart:loadCartPage,checkout:loadCheckout,login:()=>submitAuth("login"),signup:()=>submitAuth("signup"),account:loadAccount,orders:loadOrders,order:loadOrder,favorites:loadFavorites,admin:loadAdmin};if(routes[page])await routes[page]();translateStatic();db.auth.onAuthStateChange(()=>{refreshSession()})}
document.addEventListener("DOMContentLoaded",init);
})();