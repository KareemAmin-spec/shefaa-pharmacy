-- Shefaa demo catalog seed
-- All products are explicitly demo-only and inactive. Replace prices, stock and photos
-- with verified real catalog data before enabling any product for public checkout.

insert into public.categories (name_ar,name_en,slug,sort_order,is_active)
values
('مسكنات ونزلات البرد','Pain Relief & Cold','pain-relief-cold',1,true),
('فيتامينات ومكملات','Vitamins & Supplements','vitamins-supplements',2,true),
('العناية الشخصية','Personal Care','personal-care',3,true),
('العناية بالبشرة','Skin Care','skin-care',4,true),
('الأم والطفل','Mother & Baby','mother-baby',5,true),
('مستلزمات طبية','Medical Supplies','medical-supplies',6,true)
on conflict (slug) do nothing;

with seed(name_ar,name_en,description_ar,description_en,category_slug,price,image_url,stock) as (
 values
 ('باراسيتامول 500 مجم – عبوة تجريبية','Paracetamol 500 mg – Demo Pack','منتج تجريبي لعرض شكل كتالوج الصيدلية. السعر والبيانات غير نهائية.','Demo catalog item. Price and details are placeholders.','pain-relief-cold',35.00,'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=85',24),
 ('أقراص استحلاب للحلق – عبوة تجريبية','Throat Lozenges – Demo Pack','عنصر تجريبي فقط، راجع بيانات العبوة الفعلية قبل البيع.','Demo-only item. Verify the actual pack details before sale.','pain-relief-cold',48.00,'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85',18),
 ('فيتامين سي 1000 مجم – تجريبي','Vitamin C 1000 mg – Demo','بيانات وسعر افتراضيان لا يستخدمان للبيع الفعلي.','Placeholder product and price; not for real sales.','vitamins-supplements',120.00,'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=85',15),
 ('مالتي فيتامين – عبوة تجريبية','Multivitamin – Demo Pack','منتج تجريبي لواجهة المتجر فقط.','Demo catalog item only.','vitamins-supplements',185.00,'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=85',12),
 ('معقم يدين – تجريبي','Hand Sanitizer – Demo','صورة وبيانات توضيحية؛ يتم استبدالها ببيانات المنتج الفعلي.','Illustrative image and details; replace with the real product data.','personal-care',65.00,'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=900&q=85',30),
 ('فرشاة أسنان ناعمة – تجريبية','Soft Toothbrush – Demo','منتج تجريبي لعرض قسم العناية الشخصية.','Demo product for the personal care category.','personal-care',55.00,'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=900&q=85',20),
 ('مرطب للبشرة – عبوة تجريبية','Skin Moisturizer – Demo','بيانات افتراضية وليست توصية علاجية.','Placeholder listing, not a medical recommendation.','skin-care',145.00,'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85',10),
 ('واقي شمس SPF – تجريبي','SPF Sunscreen – Demo','السعر والمواصفات تجريبية وتحتاج مراجعة قبل النشر.','Demo price and specs; review before launch.','skin-care',220.00,'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85',8),
 ('مناديل أطفال – عبوة تجريبية','Baby Wipes – Demo Pack','عنصر تجريبي لعرض قسم الأم والطفل.','Demo listing for the mother and baby category.','mother-baby',75.00,'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=85',22),
 ('شامبو أطفال – تجريبي','Baby Shampoo – Demo','بيانات وصورة توضيحية فقط.','Illustrative details and image only.','mother-baby',95.00,'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=85',14),
 ('ترمومتر رقمي – تجريبي','Digital Thermometer – Demo','منتج تجريبي؛ يجب التحقق من الشركة والموديل قبل البيع.','Demo product; verify manufacturer and model before sale.','medical-supplies',160.00,'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=900&q=85',9),
 ('شاش طبي معقم – عبوة تجريبية','Sterile Gauze – Demo Pack','بيانات توضيحية وليست مواصفات منتج فعلي.','Illustrative details, not actual product specifications.','medical-supplies',42.00,'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=900&q=85',25)
), inserted as (
 insert into public.products(category_id,name_ar,name_en,description_ar,description_en,image_url,display_price,is_demo_item,is_active)
 select c.id,s.name_ar,s.name_en,s.description_ar,s.description_en,s.image_url,s.price,true,false
 from seed s join public.categories c on c.slug=s.category_slug
 where not exists (select 1 from public.products p where p.name_ar=s.name_ar)
 returning id,name_ar
)
insert into public.inventory(product_id,quantity,reorder_level)
select p.id,s.stock,5 from inserted p join seed s on s.name_ar=p.name_ar
on conflict (product_id) do nothing;
