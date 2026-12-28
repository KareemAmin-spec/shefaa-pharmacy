const translations = {
  ar: {
    brand:"شفاء",home:"الرئيسية",categories:"الأقسام",shop:"المتجر",about:"عن شفاء",
    eyebrow:"رعايتك الصحية تبدأ من هنا",heroTitle:"صحتك أولويتنا،<br><em>وراحتك غايتنا.</em>",
    heroText:"كل احتياجاتك الصحية في مكان واحد. اكتشف منتجات العناية والصحة، واطلب بسهولة من شفاء.",
    browse:"تسوق الآن",explore:"استكشف الأقسام",trust1:"منتجات موثوقة",trust2:"توصيل سهل",trust3:"دعم متواصل",
    healthEssentials:"كل ما تحتاجه لصحتك",careEveryday:"رعاية كل يوم",careCaption:"اختيارات لصحة أفضل",
    benefit1:"توصيل مرن",benefit1s:"لباب منزلك",benefit2:"تشكيلة متنوعة",benefit2s:"احتياجات يومية",benefit3:"تسوق آمن",benefit3s:"بياناتك في أمان",benefit4:"خدمة العملاء",benefit4s:"دائمًا هنا لمساعدتك",
    browseBy:"تسوق حسب احتياجك",shopCategories:"أقسام <em>شفاء</em>",viewAll:'عرض كل المنتجات <i class="fa-solid fa-arrow-left"></i>',
    carefullySelected:"اختيارات مختارة بعناية",featuredProducts:"منتجات <em>مميزة</em>",searchPlaceholder:"ابحث عن منتج...",allCategories:"كل الأقسام",
    wellness:"اهتم بنفسك",promoTitle:"خطوات صغيرة،<br>فرق كبير في صحتك.",promoText:"اكتشف مستلزمات العناية اليومية ومنتجات الصحة العامة.",discover:"اكتشف المنتجات",
    aboutUs:"من نحن",aboutTitle:"شفاء... أقرب لصحتك كل يوم",aboutText:"شفاء نموذج تجريبي لصيدلية إلكترونية، صُمم لتقديم تجربة تسوق صحية سهلة وواضحة. المنتجات والطلبات المعروضة في هذه النسخة بيانات تجريبية.",
    footerTag:"صحتك أولويتنا",footerNote:"© 2026 Shefaa Pharmacy. تجربة تجريبية غير مخصصة لصرف الأدوية.",
    added:"تمت إضافة المنتج إلى السلة",empty:"لا توجد منتجات مطابقة لبحثك",cart:"سلة المشتريات",cartEmpty:"سلتك فارغة حاليًا.",login:"تسجيل الدخول",loginText:"سجّل الدخول لمتابعة طلباتك وإدارة بياناتك.",email:"البريد الإلكتروني",password:"كلمة المرور",loginDemo:"دخول تجريبي",demoNotice:"وضع العرض التجريبي: الحسابات والطلبات غير متصلة بقاعدة بيانات بعد.",close:"إغلاق",currency:"ج.م",items:"منتج"
  },
  en: {
    brand:"Shefaa",home:"Home",categories:"Categories",shop:"Shop",about:"About",
    eyebrow:"Your health journey starts here",heroTitle:"Your health comes first,<br><em>your comfort matters.</em>",
    heroText:"Your everyday wellness essentials in one place. Explore health and personal care products, and shop with ease.",
    browse:"Shop now",explore:"Explore categories",trust1:"Trusted products",trust2:"Easy delivery",trust3:"Ongoing support",
    healthEssentials:"Everything your health needs",careEveryday:"Care, every day",careCaption:"Choices for better wellness",
    benefit1:"Flexible delivery",benefit1s:"To your doorstep",benefit2:"Wide selection",benefit2s:"Everyday essentials",benefit3:"Secure shopping",benefit3s:"Your data stays safe",benefit4:"Customer care",benefit4s:"Here to help",
    browseBy:"Shop by your needs",shopCategories:"Shefaa <em>categories</em>",viewAll:'View all products <i class="fa-solid fa-arrow-left"></i>',
    carefullySelected:"Thoughtfully selected",featuredProducts:"Featured <em>products</em>",searchPlaceholder:"Search products...",allCategories:"All categories",
    wellness:"Take care of yourself",promoTitle:"Small steps,<br>a healthier you.",promoText:"Discover everyday care essentials and wellness products.",discover:"Discover products",
    aboutUs:"About us",aboutTitle:"Shefaa... closer to your health, every day",aboutText:"Shefaa is a demo online pharmacy concept designed to offer a simple and clear wellness shopping experience. Products and orders in this version are sample data.",
    footerTag:"Your health comes first",footerNote:"© 2026 Shefaa Pharmacy. Demo experience only; not for dispensing medicines.",
    added:"Product added to cart",empty:"No products match your search",cart:"Shopping cart",cartEmpty:"Your cart is empty.",login:"Sign in",loginText:"Sign in to follow your orders and manage your details.",email:"Email address",password:"Password",loginDemo:"Demo sign in",demoNotice:"Demo mode: accounts and orders are not connected to a database yet.",close:"Close",currency:"EGP",items:"items"
  }
};
const categories = [
 {id:"care",icon:"fa-spa",ar:"العناية الشخصية",en:"Personal care",count:8},
 {id:"vitamins",icon:"fa-capsules",ar:"الفيتامينات",en:"Vitamins",count:6},
 {id:"medical",icon:"fa-kit-medical",ar:"مستلزمات طبية",en:"Medical supplies",count:5},
 {id:"baby",icon:"fa-baby",ar:"الأم والطفل",en:"Mother & baby",count:4}
];
const products = [
 {id:1,category:"care",icon:"fa-pump-soap",ar:"غسول لطيف للبشرة",en:"Gentle Face Cleanser",descAr:"تركيبة لطيفة للاستخدام اليومي.",descEn:"A gentle formula for everyday use.",price:145,tag:"الأكثر طلبًا",tagEn:"Popular"},
 {id:2,category:"vitamins",icon:"fa-bottle-droplet",ar:"فيتامينات متعددة",en:"Daily Multivitamins",descAr:"مكمل غذائي تجريبي للعرض فقط.",descEn:"Sample supplement listing for demo only.",price:220,tag:"اختيار مميز",tagEn:"Featured"},
 {id:3,category:"medical",icon:"fa-bandage",ar:"ضمادات طبية",en:"Medical Bandages",descAr:"مستلزمات إسعافات أولية تجريبية.",descEn:"Demo first-aid supply listing.",price:55,tag:"",tagEn:""},
 {id:4,category:"baby",icon:"fa-baby",ar:"مجموعة عناية بالأطفال",en:"Baby Care Set",descAr:"مجموعة عناية يومية للأم والطفل.",descEn:"Everyday mother and baby care set.",price:185,tag:"جديد",tagEn:"New"},
 {id:5,category:"care",icon:"fa-tooth",ar:"فرشاة أسنان ناعمة",en:"Soft Toothbrush",descAr:"تصميم مريح للعناية اليومية.",descEn:"Comfortable design for daily care.",price:40,tag:"",tagEn:""},
 {id:6,category:"vitamins",icon:"fa-sun",ar:"فيتامين د – نموذج",en:"Vitamin D – Sample",descAr:"منتج افتراضي وليس توصية طبية.",descEn:"Fictional listing, not medical advice.",price:110,tag:"",tagEn:""},
 {id:7,category:"medical",icon:"fa-temperature-half",ar:"ترمومتر رقمي",en:"Digital Thermometer",descAr:"جهاز قياس حرارة للاستخدام المنزلي.",descEn:"A home-use temperature monitor.",price:165,tag:"",tagEn:""},
 {id:8,category:"baby",icon:"fa-bottle-water",ar:"زجاجة رضاعة",en:"Baby Feeding Bottle",descAr:"منتج تجريبي ضمن قسم الأم والطفل.",descEn:"Sample product in mother & baby.",price:95,tag:"",tagEn:""}
];
let lang = localStorage.getItem("shefaa_lang") || "ar";
let cart = JSON.parse(localStorage.getItem("shefaa_cart") || "[]");
const $ = s => document.querySelector(s);
function t(key){return translations[lang][key] || key}
function applyLanguage(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.body.dir=document.documentElement.dir;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[lang][key])el.innerHTML=translations[lang][key]});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
 $("#languageToggle span").textContent=lang==="ar"?"EN":"عربي";
 renderCategories();renderProducts();updateCartCount();
}
function renderCategories(){
 $("#categoryGrid").innerHTML=categories.map(c=>`<button class="category-card" data-category="${c.id}"><span class="category-icon"><i class="fa-solid ${c.icon}"></i></span><span><b>${lang==="ar"?c.ar:c.en}</b><small>${c.count} ${lang==="ar"?"منتجات":"products"}</small></span></button>`).join("");
 $("#categoryFilter").innerHTML=`<option value="all">${t("allCategories")}</option>`+categories.map(c=>`<option value="${c.id}">${lang==="ar"?c.ar:c.en}</option>`).join("");
 document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{$("#categoryFilter").value=b.dataset.category;renderProducts();document.querySelector("#products").scrollIntoView({behavior:"smooth"})}));
}
function renderProducts(){
 const q=$("#searchInput").value.trim().toLowerCase(),cat=$("#categoryFilter").value;
 const filtered=products.filter(p=>(cat==="all"||p.category===cat)&&(`${p.ar} ${p.en} ${p.descAr} ${p.descEn}`).toLowerCase().includes(q));
 $("#productGrid").innerHTML=filtered.length?filtered.map(p=>`<article class="product-card"><div class="product-image">${(lang==="ar"?p.tag:p.tagEn)?`<span class="product-tag">${lang==="ar"?p.tag:p.tagEn}</span>`:""}<i class="fa-solid ${p.icon}"></i></div><div class="product-info"><span class="product-category">${lang==="ar"?categories.find(c=>c.id===p.category).ar:categories.find(c=>c.id===p.category).en}</span><h3>${lang==="ar"?p.ar:p.en}</h3><p class="product-desc">${lang==="ar"?p.descAr:p.descEn}</p><div class="product-bottom"><span class="price">${p.price} <small>${t("currency")}</small></span><button class="add-btn" data-add="${p.id}" aria-label="Add to cart"><i class="fa-solid fa-plus"></i></button></div></div></article>`).join(""):`<div class="empty-state"><i class="fa-solid fa-magnifying-glass"></i><p>${t("empty")}</p></div>`;
 document.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(Number(b.dataset.add))));
}
function addToCart(id){const found=cart.find(i=>i.id===id);found?found.qty++:cart.push({id,qty:1});localStorage.setItem("shefaa_cart",JSON.stringify(cart));updateCartCount();showToast(t("added"))}
function updateCartCount(){$("#cartCount").textContent=cart.reduce((n,i)=>n+i.qty,0)}
function showToast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.add("open")}
function closeModal(){$("#modalBackdrop").classList.remove("open")}
$("#languageToggle").addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";localStorage.setItem("shefaa_lang",lang);applyLanguage()});
$("#searchInput").addEventListener("input",renderProducts);$("#categoryFilter").addEventListener("change",renderProducts);
$("#cartButton").addEventListener("click",()=>{let body=cart.length?cart.map(i=>{const p=products.find(x=>x.id===i.id);return `<p>${lang==="ar"?p.ar:p.en} × ${i.qty} — ${p.price*i.qty} ${t("currency")}</p>`}).join(""):t("cartEmpty");openModal(`<h3>${t("cart")}</h3>${body}<p class="modal-note">${t("demoNotice")}</p><button class="btn btn-primary" id="modalDone">${t("close")}</button>`);$("#modalDone").onclick=closeModal});
$("#accountButton").addEventListener("click",()=>{openModal(`<h3>${t("login")}</h3><p>${t("loginText")}</p><form id="demoLogin"><div class="modal-field"><label>${t("email")}</label><input type="email" required placeholder="name@example.com"></div><div class="modal-field"><label>${t("password")}</label><input type="password" required minlength="6" placeholder="••••••••"></div><p class="modal-note">${t("demoNotice")}</p><button class="btn btn-primary" type="submit">${t("loginDemo")}</button></form>`);$("#demoLogin").addEventListener("submit",e=>{e.preventDefault();closeModal();showToast(t("demoNotice"))})});
$("#modalClose").addEventListener("click",closeModal);$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$("#menuToggle").addEventListener("click",()=>$(".main-nav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>$(".main-nav").classList.remove("open")));
applyLanguage();
