# Database notes

قاعدة البيانات الحالية تم إنشاؤها مسبقًا على مشروع Supabase المرتبط بهذا الموقع.
لا تشغّل أي schema قديم فوق المشروع؛ أسماء بعض الحقول في المخطط الحالي تختلف عن نماذج البداية القديمة.

الحقول التي تعتمد عليها الواجهة:
- categories: id, name_ar, name_en, slug, sort_order, is_active
- products: id, category_id, name_ar, name_en, description_ar, description_en, image_url, display_price, is_demo_item, is_active
- profiles: id, display_name, preferred_language
- favorites: user_id, product_id
- addresses: user_id, recipient_name, phone, governorate, city, address_line, notes, is_default
- orders: order_number, recipient_name, phone, governorate, city, status, total, created_at

RPC:
- `is_staff()` لتحديد حساب الموظف.
- `create_order(p_address_id, p_items, p_payment_method, p_delivery_fee, p_delivery_notes)` لإنشاء الطلب والتحقق من السعر والمخزون داخل قاعدة البيانات.

لا يوجد أي مفتاح service_role في ملفات الواجهة.


## مراجعة قاعدة البيانات الحية قبل النشر (29-12-2026)

تمت مطابقة هذا المشروع مع قاعدة Supabase المسماة `Shefaa-Pharmacy` عبر اتصال قراءة فقط. لا تشغّل ملفات SQL القديمة الموجودة في `schema.sql` أو `migrations/20261228_initial_demo_catalog.sql` على قاعدة البيانات الحالية؛ فهي مخططات تأسيسية قديمة ولا تمثل كامل المخطط الحي. احتفظ بها كسجل تاريخي فقط إلى أن يتم استخراج migrations مطابقة من المشروع الحي.

### نتائج المطابقة

- جداول `public` المستخدمة من الواجهة موجودة: `categories`, `products`, `profiles`, `favorites`, `addresses`, `orders`, `order_items`, `inventory`, `coupons`, `stock_movements`, `banners`.
- RLS مفعّل على جداول `public` التي تمت مراجعتها.
- كل منتج لديه سجل مخزون؛ لا توجد منتجات نشطة بلا سعر أو بلا مخزون في فحص البيانات الحالي.
- لا توجد طلبات بلا عناصر، ولا اختلافات في معادلة إجمالي الطلب ضمن البيانات الحالية.
- صلاحيات الموظفين محفوظة في `app_private.user_roles`، وليس في بيانات المستخدم القابلة للتعديل من المتصفح.
- `app_private.is_staff()` غير متاح لدور `anon`، ودالة `create_order` غير متاحة لدور `anon`؛ إنشاء الطلب متاح للمستخدم المسجل فقط.

### ملاحظات أمنية وتشغيلية

- دالة `public.create_order(...)` تستخدم `SECURITY DEFINER` عمدًا لتنفيذ إنشاء الطلب وتحديث المخزون ذريًا. جسم الدالة يتحقق من `auth.uid()` ومن ملكية العنوان، ويعيد حساب الأسعار من قاعدة البيانات. لا تحوّلها إلى `SECURITY INVOKER` دون إعادة تصميم checkout؛ لكن راجع صلاحياتها وجسمها عند كل تعديل.
- أظهر Supabase Advisor تحذيرًا لأن المستخدمين المسجلين يستطيعون تنفيذ `create_order` بصفتها `SECURITY DEFINER`. هذا التحذير يستحق المراجعة الدورية، لكنه ليس بحد ذاته دليلًا على تجاوز الصلاحيات؛ الدالة تتحقق من هوية المستخدم وملكية العنوان.
- فعّل Leaked Password Protection من إعدادات Supabase Auth قبل الإطلاق.
- أضف نطاق Vercel النهائي إلى Authentication → URL Configuration → Site URL وRedirect URLs، ثم اختبر التسجيل وتأكيد البريد وتسجيل الدخول واستعادة كلمة المرور.
- تأكد يدويًا من أن تعيين الموظف الحالي في `app_private.user_roles` يعود لحساب الإدارة المقصود، ولا تمنح هذا الدور لأي حساب عميل.
- لا تضع مفاتيح `service_role` أو `sb_secret_...` في GitHub أو ملفات الواجهة. مفتاح `sb_publishable_...` الموجود في `assets/js/config.js` مخصص للمتصفح.
- الواجهة لا تطبق خصم الكوبون داخل `create_order` حاليًا، كما أن خيارات المحافظ وInstaPay ليست بوابة دفع مؤكدة؛ لا تعلنها كدفع إلكتروني آلي.

### قبل جعل الموقع Production

1. اضبط Auth URL Configuration للنطاق النهائي.
2. فعّل Leaked Password Protection.
3. اختبر حساب عميل عادي مقابل حساب موظف: قراءة/تعديل المنتجات والمخزون والطلبات والكوبونات.
4. نفّذ طلب اختبار بمنتج متاح، ثم تحقق من خصم المخزون وسجل `stock_movements` وظهور الطلب وعناصره.
5. لا تشغّل SQL الموجود في مجلد `supabase/` على قاعدة الإنتاج قبل استخراج migration متوافقة مع المخطط الحي ومراجعتها.
