import type { CustomLanguage } from './types';

const K =
  'dashboard,monitor,predict,alerts,history,reports,admin,settings,about,logout,districts,monitored,runs,sofar,highareas,attention,status,online,offline,allok,map,live,high,medium,low,result,district,weather,trend,recent,quick,makepred,viewhist,dlreport,mu,warnH,warnM,warnL,email,password,name,login,register,temp,hum,rain,risk,time,by,search,run,dataset,system,users,role,add,del,save,reset,export,clear,refresh,language,theme,viewall,updated,rain3,flow,sky,cloudy,rainy,storm,aboutText,loading,fail,prob,user,authority,adminrole,weights'.split(
    ','
  );

const T: Record<string, string> = {
  en: 'Dashboard|Live Monitoring|Prediction|Warning Alerts|History|Reports|Admin Panel|Settings|About|Logout|Total Districts|Monitored Areas|AI Runs|Live predictions made|High Risk Areas|Need Attention|System Status|Online|Offline|Live data OK|Bangladesh Flood Risk Map|Live|High Risk|Medium Risk|Low Risk|Flood Prediction Result|District|Current Weather|Flood Risk Trend (7 days)|Recent History|Quick Actions|Make Prediction|View History|Download Report|Manage Users|Early Warning: There is a high risk of flooding in {d} district.|Alert: Flood risk is rising in {d} district. Stay watchful.|No flood warning for {d} district. Conditions are safe.|Email|Password|Name|Login|Create account|Temp|Humidity|Rain today|Risk|Date & Time|By|Search district|Run Prediction|Dataset|System|Users|Role|Add|Delete|Save|Reset|Export|Clear|Refresh now|Language|Theme|View All|Updated|Rain (3 days)|River flow vs avg|Clear sky|Cloudy|Rain|Thunderstorm|AI-based flood forecasting using live weather (Open-Meteo) and river discharge (GloFAS) data for all 64 districts of Bangladesh.|Loading live data…|Could not load live data. Check your internet connection.|Probability|User|Authority|Admin|Model weights',
  bn: 'ড্যাশবোর্ড|লাইভ মনিটরিং|পূর্বাভাস|সতর্কতা|ইতিহাস|রিপোর্ট|অ্যাডমিন প্যানেল|সেটিংস|সম্পর্কে|লগআউট|মোট জেলা|পর্যবেক্ষিত এলাকা|এআই রান|লাইভ পূর্বাভাস সংখ্যা|উচ্চ ঝুঁকির এলাকা|মনোযোগ প্রয়োজন|সিস্টেম অবস্থা|অনলাইন|অফলাইন|লাইভ ডেটা ঠিক আছে|বাংলাদেশ বন্যা ঝুঁকির মানচিত্র|লাইভ|উচ্চ ঝুঁকি|মাঝারি ঝুঁকি|কম ঝুঁকি|বন্যা পূর্বাভাসের ফলাফল|জেলা|বর্তমান আবহাওয়া|বন্যা ঝুঁকির প্রবণতা (৭ দিন)|সাম্প্রতিক ইতিহাস|দ্রুত কাজ|পূর্বাভাস করুন|ইতিহাস দেখুন|রিপোর্ট ডাউনলোড|ব্যবহারকারী পরিচালনা|আগাম সতর্কতা: {d} জেলায় বন্যার উচ্চ ঝুঁকি রয়েছে।|সতর্কতা: {d} জেলায় বন্যার ঝুঁকি বাড়ছে। সতর্ক থাকুন।|{d} জেলায় কোনো বন্যা সতর্কতা নেই। পরিস্থিতি নিরাপদ।|ইমেইল|পাসওয়ার্ড|নাম|লগইন|অ্যাকাউন্ট খুলুন|তাপমাত্রা|আর্দ্রতা|আজকের বৃষ্টি|ঝুঁকি|তারিখ ও সময়|কর্তৃক|জেলা খুঁজুন|পূর্বাভাস চালান|ডেটাসেট|সিস্টেম|ব্যবহারকারী|ভূমিকা|যোগ করুন|মুছুন|সংরক্ষণ|রিসেট|এক্সপোর্ট|পরিষ্কার করুন|এখনই রিফ্রেশ|ভাষা|থিম|সব দেখুন|হালনাগাদ|বৃষ্টি (৩ দিন)|নদীর প্রবাহ বনাম গড়|পরিষ্কার আকাশ|মেঘলা|বৃষ্টি|বজ্রসহ বৃষ্টি|বাংলাদেশের ৬৪টি জেলার লাইভ আবহাওয়া (Open-Meteo) ও নদীর প্রবাহ (GloFAS) ডেটা ব্যবহার করে এআই-ভিত্তিক বন্যা পূর্বাভাস।|লাইভ ডেটা লোড হচ্ছে…|লাইভ ডেটা লোড করা যায়নি। ইন্টারনেট সংযোগ দেখুন।|সম্ভাবনা|ব্যবহারকারী|কর্তৃপক্ষ|অ্যাডমিন|মডেল ওয়েট',
  hi: 'डैशबोर्ड|लाइव मॉनिटरिंग|पूर्वानुमान|चेतावनी|इतिहास|रिपोर्ट|एडमिन पैनल|सेटिंग्स|परिचय|लॉगआउट|कुल जिले|निगरानी क्षेत्र|एआई रन|लाइव पूर्वानुमान संख्या|उच्च जोखिम क्षेत्र|ध्यान आवश्यक|सिस्टम स्थिति|ऑनलाइन|ऑफलाइन|लाइव डेटा ठीक है|बांग्लादेश बाढ़ जोखिम मानचित्र|लाइव|उच्च जोखिम|मध्यम जोखिम|कम जोखिम|बाढ़ पूर्वानुमान परिणाम|जिला|वर्तमान मौसम|बाढ़ जोखिम रुझान (7 दिन)|हाल का इतिहास|त्वरित कार्य|पूर्वानुमान करें|इतिहास देखें|रिपोर्ट डाउनलोड|उपयोगकर्ता प्रबंधन|पूर्व चेतावनी: {d} जिले में बाढ़ का उच्च खतरा है।|चेतावनी: {d} जिले में बाढ़ का खतरा बढ़ रहा है। सतर्क रहें।|{d} जिले में कोई बाढ़ चेतावनी नहीं है। स्थिति सुरक्षित है।|ईमेल|पासवर्ड|नाम|लॉगिन|खाता बनाएं|तापमान|आर्द्रता|आज की बारिश|जोखिम|तारीख और समय|द्वारा|जिला खोजें|पूर्वानुमान चलाएं|डेटासेट|सिस्टम|उपयोगकर्ता|भूमिका|जोड़ें|हटाएं|सहेजें|रीसेट|एक्सपोर्ट|साफ करें|अभी रिफ्रेश करें|भाषा|थीम|सब देखें|अपडेट|बारिश (3 दिन)|नदी प्रवाह बनाम औसत|साफ आसमान|बादल|बारिश|आंधी-तूफान|बांग्लादेश के सभी 64 जिलों के लाइव मौसम (Open-Meteo) और नदी प्रवाह (GloFAS) डेटा से एआई-आधारित बाढ़ पूर्वानुमान।|लाइव डेटा लोड हो रहा है…|लाइव डेटा लोड नहीं हो सका। इंटरनेट जांचें।|संभावना|उपयोगकर्ता|प्राधिकरण|एडमिन|मॉडल वेट'
};

export const LG: Record<string, Record<string, string>> = {};
for (const l in T) {
  const a = T[l].split('|');
  LG[l] = {};
  K.forEach((k, i) => (LG[l][k] = a[i]));
}

const N: Record<string, Record<string, string>> = {
  en: {
    runs: 'Total Predictions',
    sofar: 'This Month',
    allok: 'All Systems Working',
    trend: 'Flood Risk Trend',
    risk: 'Risk Level',
    warnH: 'There is a high risk of flooding in {d} district.',
    warnM: 'Flood risk is rising in {d} district. Stay watchful.',
    warnL: 'No flood warning for {d} district. Conditions are safe.',
    ewT: 'Early Warning:',
    alT: 'Alert:',
    okT: 'Safe:',
    fw: 'Flood Warning!',
    fa: 'Flood Alert',
    sf: 'Safe',
    sub1: 'AI-Powered Flood Forecasting & Early Warning System',
    sub2: 'AI-Based Flood Forecasting & Early Warning System',
    prep: 'Be Prepared, Stay Safe',
    foot: 'Smarter Prediction, Safer Bangladesh',
    rights: 'All Rights Reserved.',
    d7: '7 Days',
    d30: '30 Days',
    d3m: '3 Months',
    heavy: 'Heavy Rain',
    pow: 'Powered by:',
    light: 'Light',
    dark: 'Dark'
  },
  bn: {
    runs: 'মোট পূর্বাভাস',
    sofar: 'এই মাসে',
    allok: 'সব সিস্টেম সচল',
    trend: 'বন্যা ঝুঁকির প্রবণতা',
    risk: 'ঝুঁকির স্তর',
    warnH: '{d} জেলায় বন্যার উচ্চ ঝুঁকি রয়েছে।',
    warnM: '{d} জেলায় বন্যার ঝুঁকি বাড়ছে। সতর্ক থাকুন।',
    warnL: '{d} জেলায় কোনো বন্যা সতর্কতা নেই। পরিস্থিতি নিরাপদ।',
    ewT: 'আগাম সতর্কতা:',
    alT: 'সতর্কতা:',
    okT: 'নিরাপদ:',
    fw: 'বন্যা সতর্কতা!',
    fa: 'বন্যা সতর্কবার্তা',
    sf: 'নিরাপদ',
    sub1: 'এআই-চালিত বন্যা পূর্বাভাস ও আগাম সতর্কতা ব্যবস্থা',
    sub2: 'এআই-ভিত্তিক বন্যা পূর্বাভাস ও আগাম সতর্কতা ব্যবস্থা',
    prep: 'প্রস্তুত থাকুন, নিরাপদ থাকুন',
    foot: 'স্মার্ট পূর্বাভাস, নিরাপদ বাংলাদেশ',
    rights: 'সর্বস্বত্ব সংরক্ষিত।',
    d7: '৭ দিন',
    d30: '৩০ দিন',
    d3m: '৩ মাস',
    heavy: 'ভারী বৃষ্টি',
    pow: 'চালিত:',
    light: 'লাইট',
    dark: 'ডার্ক'
  },
  hi: {
    runs: 'कुल पूर्वानुमान',
    sofar: 'इस महीने',
    allok: 'सभी सिस्टम चालू',
    trend: 'बाढ़ जोखिम रुझान',
    risk: 'जोखिम स्तर',
    warnH: '{d} जिले में बाढ़ का उच्च खतरा है।',
    warnM: '{d} जिले में बाढ़ का खतरा बढ़ रहा है। सतर्क रहें।',
    warnL: '{d} जिले में कोई बाढ़ चेतावनी नहीं है। स्थिति सुरक्षित है।',
    ewT: 'पूर्व चेतावनी:',
    alT: 'चेतावनी:',
    okT: 'सुरक्षित:',
    fw: 'बाढ़ चेतावनी!',
    fa: 'बाढ़ अलर्ट',
    sf: 'सुरक्षित',
    sub1: 'एआई-संचालित बाढ़ पूर्वानुमान और पूर्व चेतावनी प्रणाली',
    sub2: 'एआई-आधारित बाढ़ पूर्वानुमान और पूर्व चेतावनी प्रणाली',
    prep: 'तैयार रहें, सुरक्षित रहें',
    foot: 'स्मार्ट पूर्वानुमान, सुरक्षित बांग्लादेश',
    rights: 'सर्वाधिकार सुरक्षित।',
    d7: '7 दिन',
    d30: '30 दिन',
    d3m: '3 महीने',
    heavy: 'भारी बारिश',
    pow: 'संचालित:',
    light: 'लाइट',
    dark: 'डार्क'
  }
};
for (const l in N) Object.assign(LG[l], N[l]);

const K2 = K.concat('ewT,alT,okT,fw,fa,sf,sub1,sub2,prep,foot,rights,d7,d30,d3m,heavy,pow,light,dark'.split(','));

const X: Record<string, string> = {
  ar: 'لوحة التحكم|المراقبة المباشرة|التنبؤ|التنبيهات|السجل|التقارير|لوحة المشرف|الإعدادات|حول|تسجيل الخروج|إجمالي المقاطعات|مناطق مراقَبة|إجمالي التنبؤات|هذا الشهر|مناطق عالية الخطورة|تحتاج إلى اهتمام|حالة النظام|متصل|غير متصل|جميع الأنظمة تعمل|خريطة مخاطر الفيضانات في بنغلاديش|مباشر|خطورة عالية|خطورة متوسطة|خطورة منخفضة|نتيجة التنبؤ بالفيضان|المقاطعة|الطقس الحالي|اتجاه خطر الفيضان|السجل الأخير|إجراءات سريعة|إجراء تنبؤ|عرض السجل|تنزيل التقرير|إدارة المستخدمين|يوجد خطر مرتفع للفيضان في مقاطعة {d}.|خطر الفيضان يتزايد في مقاطعة {d}. ابقَ حذرًا.|لا يوجد تحذير من الفيضان في مقاطعة {d}. الأوضاع آمنة.|البريد الإلكتروني|كلمة المرور|الاسم|تسجيل الدخول|إنشاء حساب|الحرارة|الرطوبة|أمطار اليوم|مستوى الخطورة|التاريخ والوقت|بواسطة|ابحث عن مقاطعة|تشغيل التنبؤ|البيانات|النظام|المستخدمون|الدور|إضافة|حذف|حفظ|إعادة ضبط|تصدير|مسح|تحديث الآن|اللغة|المظهر|عرض الكل|آخر تحديث|أمطار (3 أيام)|تدفق النهر مقابل المتوسط|سماء صافية|غائم|مطر|عاصفة رعدية|تنبؤ بالفيضانات بالذكاء الاصطناعي باستخدام بيانات الطقس المباشرة (Open-Meteo) وتصريف الأنهار (GloFAS) لجميع مقاطعات بنغلاديش الـ64.|جارٍ تحميل البيانات المباشرة…|تعذر تحميل البيانات المباشرة. تحقق من اتصال الإنترنت.|الاحتمال|مستخدم|سلطة|مشرف|أوزان النموذج|إنذار مبكر:|تنبيه:|آمن:|تحذير من الفيضان!|تنبيه فيضان|آمن|نظام تنبؤ بالفيضانات وإنذار مبكر مدعوم بالذكاء الاصطناعي|نظام تنبؤ بالفيضانات وإنذار مبكر قائم على الذكاء الاصطناعي|كن مستعدًا، ابقَ آمنًا|تنبؤ أذكى، بنغلاديش أكثر أمانًا|جميع الحقوق محفوظة.|7 أيام|30 يومًا|3 أشهر|مطر غزير|بدعم من:|فاتح|داكن',
  ur: 'ڈیش بورڈ|لائیو مانیٹرنگ|پیشگوئی|انتباہات|تاریخ|رپورٹس|ایڈمن پینل|ترتیبات|متعلق|لاگ آؤٹ|کل اضلاع|زیر نگرانی علاقے|کل پیشگوئیاں|اس مہینے|زیادہ خطرے والے علاقے|توجہ درکار|سسٹم کی حالت|آن لائن|آف لائن|تمام سسٹم کام کر رہے ہیں|بنگلہ دیش سیلاب کے خطرے کا نقشہ|لائیو|زیادہ خطرہ|درمیانہ خطرہ|کم خطرہ|سیلاب کی پیشگوئی کا نتیجہ|ضلع|موجودہ موسم|سیلاب کے خطرے کا رجحان|حالیہ تاریخ|فوری اقدامات|پیشگوئی کریں|تاریخ دیکھیں|رپورٹ ڈاؤن لوڈ کریں|صارفین کا انتظام|{d} ضلع میں سیلاب کا زیادہ خطرہ ہے۔|{d} ضلع میں سیلاب کا خطرہ بڑھ رہا ہے۔ محتاط رہیں۔|{d} ضلع کے لیے سیلاب کی کوئی وارننگ نہیں۔ حالات محفوظ ہیں۔|ای میل|پاس ورڈ|نام|لاگ ان|اکاؤنٹ بنائیں|درجہ حرارت|نمی|آج کی بارش|خطرے کی سطح|تاریخ اور وقت|بذریعہ|ضلع تلاش کریں|پیشگوئی چلائیں|ڈیٹا سیٹ|سسٹم|صارفین|کردار|شامل کریں|حذف کریں|محفوظ کریں|ری سیٹ|ایکسپورٹ|صاف کریں|ابھی ریفریش کریں|زبان|تھیم|سب دیکھیں|اپ ڈیٹ|بارش (3 دن)|دریا کا بہاؤ بمقابلہ اوسط|صاف آسمان|ابر آلود|بارش|گرج چمک کے ساتھ بارش|بنگلہ دیش کے تمام 64 اضلاع کے لائیو موسم (Open-Meteo) اور دریائی بہاؤ (GloFAS) کے ڈیٹا سے اے آئی پر مبنی سیلاب کی پیشگوئی۔|لائیو ڈیٹا لوڈ ہو رہا ہے…|لائیو ڈیٹا لوڈ نہیں ہو سکا۔ انٹرنیٹ چیک کریں۔|امکان|صارف|اتھارٹی|ایڈمن|ماڈل ویٹس|پیشگی وارننگ:|انتباہ:|محفوظ:|سیلاب کی وارننگ!|سیلاب الرٹ|محفوظ|اے آئی سے چلنے والا سیلاب کی پیشگوئی اور پیشگی وارننگ سسٹم|اے آئی پر مبنی سیلاب کی پیشگوئی اور پیشگی وارننگ سسٹم|تیار رہیں، محفوظ رہیں|بہتر پیشگوئی، محفوظ بنگلہ دیش|جملہ حقوق محفوظ ہیں۔|7 دن|30 دن|3 ماہ|موسلا دھار بارش|معاون:|روشن|گہرا',
  es: 'Panel|Monitoreo en vivo|Predicción|Alertas|Historial|Informes|Panel de administración|Ajustes|Acerca de|Cerrar sesión|Total de distritos|Áreas monitoreadas|Total de predicciones|Este mes|Áreas de alto riesgo|Requieren atención|Estado del sistema|En línea|Sin conexión|Todos los sistemas funcionan|Mapa de riesgo de inundaciones de Bangladesh|En vivo|Riesgo alto|Riesgo medio|Riesgo bajo|Resultado de la predicción de inundación|Distrito|Clima actual|Tendencia del riesgo de inundación|Historial reciente|Acciones rápidas|Hacer predicción|Ver historial|Descargar informe|Gestionar usuarios|Hay un alto riesgo de inundación en el distrito de {d}.|El riesgo de inundación aumenta en el distrito de {d}. Manténgase alerta.|Sin alerta de inundación en el distrito de {d}. Las condiciones son seguras.|Correo electrónico|Contraseña|Nombre|Iniciar sesión|Crear cuenta|Temp.|Humedad|Lluvia hoy|Nivel de riesgo|Fecha y hora|Por|Buscar distrito|Ejecutar predicción|Datos|Sistema|Usuarios|Rol|Añadir|Eliminar|Guardar|Restablecer|Exportar|Borrar|Actualizar ahora|Idioma|Tema|Ver todo|Actualizado|Lluvia (3 días)|Caudal del río vs. promedio|Cielo despejado|Nublado|Lluvia|Tormenta eléctrica|Pronóstico de inundaciones con IA usando datos meteorológicos en vivo (Open-Meteo) y caudal de ríos (GloFAS) de los 64 distritos de Bangladesh.|Cargando datos en vivo…|No se pudieron cargar los datos en vivo. Revise su conexión a internet.|Probabilidad|Usuario|Autoridad|Administrador|Pesos del modelo|Alerta temprana:|Alerta:|Seguro:|¡Alerta de inundación!|Aviso de inundación|Seguro|Sistema de pronóstico de inundaciones y alerta temprana con IA|Sistema de pronóstico de inundaciones y alerta temprana basado en IA|Prepárate, mantente a salvo|Predicción más inteligente, Bangladesh más seguro|Todos los derechos reservados.|7 días|30 días|3 meses|Lluvia intensa|Desarrollado con:|Claro|Oscuro',
  fr: "Tableau de bord|Surveillance en direct|Prédiction|Alertes|Historique|Rapports|Panneau admin|Paramètres|À propos|Déconnexion|Total des districts|Zones surveillées|Total des prédictions|Ce mois-ci|Zones à haut risque|Nécessitent attention|État du système|En ligne|Hors ligne|Tous les systèmes fonctionnent|Carte du risque d'inondation du Bangladesh|En direct|Risque élevé|Risque moyen|Risque faible|Résultat de la prédiction d'inondation|District|Météo actuelle|Tendance du risque d'inondation|Historique récent|Actions rapides|Faire une prédiction|Voir l'historique|Télécharger le rapport|Gérer les utilisateurs|Il y a un risque élevé d'inondation dans le district de {d}.|Le risque d'inondation augmente dans le district de {d}. Restez vigilant.|Aucune alerte d'inondation pour le district de {d}. Les conditions sont sûres.|E-mail|Mot de passe|Nom|Connexion|Créer un compte|Temp.|Humidité|Pluie aujourd'hui|Niveau de risque|Date et heure|Par|Rechercher un district|Lancer la prédiction|Données|Système|Utilisateurs|Rôle|Ajouter|Supprimer|Enregistrer|Réinitialiser|Exporter|Effacer|Actualiser|Langue|Thème|Tout voir|Mis à jour|Pluie (3 jours)|Débit du fleuve vs moyenne|Ciel dégagé|Nuageux|Pluie|Orage|Prévision des inondations par IA à partir des données météo en direct (Open-Meteo) et du débit des rivières (GloFAS) pour les 64 districts du Bangladesh.|Chargement des données en direct…|Impossible de charger les données en direct. Vérifiez votre connexion internet.|Probabilité|Utilisateur|Autorité|Administrateur|Poids du modèle|Alerte précoce :|Alerte :|Sûr :|Alerte inondation !|Avis d'inondation|Sûr|Système d'alerte précoce et de prévision des inondations par IA|Système d'alerte précoce et de prévision des inondations basé sur l'IA|Soyez prêt, restez en sécurité|Prédiction plus intelligente, Bangladesh plus sûr|Tous droits réservés.|7 jours|30 jours|3 mois|Forte pluie|Propulsé par :|Clair|Sombre",
  de: 'Dashboard|Live-Überwachung|Vorhersage|Warnungen|Verlauf|Berichte|Admin-Bereich|Einstellungen|Über|Abmelden|Distrikte gesamt|Überwachte Gebiete|Vorhersagen gesamt|Diesen Monat|Hochrisikogebiete|Benötigen Aufmerksamkeit|Systemstatus|Online|Offline|Alle Systeme funktionieren|Hochwasser-Risikokarte Bangladesch|Live|Hohes Risiko|Mittleres Risiko|Geringes Risiko|Hochwasser-Vorhersageergebnis|Distrikt|Aktuelles Wetter|Hochwasserrisiko-Trend|Letzter Verlauf|Schnellaktionen|Vorhersage erstellen|Verlauf ansehen|Bericht herunterladen|Benutzer verwalten|Im Distrikt {d} besteht ein hohes Hochwasserrisiko.|Das Hochwasserrisiko im Distrikt {d} steigt. Bleiben Sie wachsam.|Keine Hochwasserwarnung für den Distrikt {d}. Die Lage ist sicher.|E-Mail|Passwort|Name|Anmelden|Konto erstellen|Temp.|Luftfeuchtigkeit|Regen heute|Risikostufe|Datum und Uhrzeit|Von|Distrikt suchen|Vorhersage starten|Datensatz|System|Benutzer|Rolle|Hinzufügen|Löschen|Speichern|Zurücksetzen|Exportieren|Leeren|Jetzt aktualisieren|Sprache|Design|Alle anzeigen|Aktualisiert|Regen (3 Tage)|Flussabfluss vs. Durchschnitt|Klarer Himmel|Bewölkt|Regen|Gewitter|KI-basierte Hochwasservorhersage mit Live-Wetterdaten (Open-Meteo) und Flussabflussdaten (GloFAS) für alle 64 Distrikte Bangladeschs.|Live-Daten werden geladen…|Live-Daten konnten nicht geladen werden. Prüfen Sie Ihre Internetverbindung.|Wahrscheinlichkeit|Benutzer|Behörde|Admin|Modellgewichte|Frühwarnung:|Warnung:|Sicher:|Hochwasserwarnung!|Hochwasseralarm|Sicher|KI-gestütztes Hochwasservorhersage- und Frühwarnsystem|KI-basiertes Hochwasservorhersage- und Frühwarnsystem|Seien Sie vorbereitet, bleiben Sie sicher|Klügere Vorhersage, sicheres Bangladesch|Alle Rechte vorbehalten.|7 Tage|30 Tage|3 Monate|Starkregen|Unterstützt von:|Hell|Dunkel',
  zh: '仪表盘|实时监测|预测|预警|历史|报告|管理面板|设置|关于|退出登录|地区总数|监测区域|预测总数|本月|高风险地区|需要关注|系统状态|在线|离线|所有系统运行正常|孟加拉国洪水风险地图|实时|高风险|中风险|低风险|洪水预测结果|地区|当前天气|洪水风险趋势|最近记录|快捷操作|进行预测|查看历史|下载报告|管理用户|{d}地区存在较高的洪水风险。|{d}地区洪水风险正在上升，请保持警惕。|{d}地区无洪水预警，状况安全。|邮箱|密码|姓名|登录|创建账户|温度|湿度|今日降雨|风险等级|日期和时间|操作人|搜索地区|运行预测|数据集|系统|用户|角色|添加|删除|保存|重置|导出|清除|立即刷新|语言|主题|查看全部|更新于|降雨（3天）|河流流量与平均值对比|晴|多云|雨|雷暴|基于人工智能的洪水预测，使用孟加拉国全部64个地区的实时天气数据（Open-Meteo）和河流流量数据（GloFAS）。|正在加载实时数据…|无法加载实时数据，请检查网络连接。|概率|用户|主管部门|管理员|模型权重|早期预警：|警报：|安全：|洪水预警！|洪水警报|安全|人工智能洪水预测与早期预警系统|基于人工智能的洪水预测与早期预警系统|做好准备，确保安全|更智能的预测，更安全的孟加拉国|版权所有。|7天|30天|3个月|大雨|技术支持：|浅色|深色',
  ja: 'ダッシュボード|ライブ監視|予測|警報|履歴|レポート|管理パネル|設定|概要|ログアウト|地区の総数|監視対象地域|予測の総数|今月|高リスク地域|要注意|システム状態|オンライン|オフライン|全システム正常稼働中|バングラデシュ洪水リスクマップ|ライブ|高リスク|中リスク|低リスク|洪水予測結果|地区|現在の天気|洪水リスクの推移|最近の履歴|クイック操作|予測する|履歴を見る|レポートをダウンロード|ユーザー管理|{d}地区では洪水の危険性が高くなっています。|{d}地区で洪水リスクが高まっています。ご注意ください。|{d}地区に洪水警報はありません。状況は安全です。|メール|パスワード|名前|ログイン|アカウント作成|気温|湿度|本日の雨量|リスクレベル|日時|実行者|地区を検索|予測を実行|データセット|システム|ユーザー|役割|追加|削除|保存|リセット|エクスポート|クリア|今すぐ更新|言語|テーマ|すべて表示|更新|雨量（3日間）|河川流量と平年比|快晴|曇り|雨|雷雨|バングラデシュ全64地区のライブ気象データ（Open-Meteo）と河川流量データ（GloFAS）を用いたAI洪水予測。|ライブデータを読み込み中…|ライブデータを読み込めませんでした。インターネット接続を確認してください。|確率|ユーザー|行政機関|管理者|モデルの重み|早期警報：|注意：|安全：|洪水警報！|洪水注意報|安全|AI搭載の洪水予測・早期警報システム|AIベースの洪水予測・早期警報システム|備えて、安全に|よりスマートな予測、より安全なバングラデシュ|無断複写・転載を禁じます。|7日間|30日間|3か月|大雨|提供：|ライト|ダーク',
  ru: 'Панель|Мониторинг в реальном времени|Прогноз|Оповещения|История|Отчёты|Панель администратора|Настройки|О системе|Выйти|Всего районов|Районов под наблюдением|Всего прогнозов|В этом месяце|Районы высокого риска|Требуют внимания|Состояние системы|В сети|Не в сети|Все системы работают|Карта риска наводнений Бангладеш|Онлайн|Высокий риск|Средний риск|Низкий риск|Результат прогноза наводнения|Район|Текущая погода|Динамика риска наводнения|Недавняя история|Быстрые действия|Сделать прогноз|Посмотреть историю|Скачать отчёт|Управление пользователями|В районе {d} высокий риск наводнения.|Риск наводнения в районе {d} растёт. Будьте внимательны.|Для района {d} нет предупреждения о наводнении. Обстановка безопасна.|Эл. почта|Пароль|Имя|Войти|Создать аккаунт|Темп.|Влажность|Дождь сегодня|Уровень риска|Дата и время|Кем|Поиск района|Запустить прогноз|Набор данных|Система|Пользователи|Роль|Добавить|Удалить|Сохранить|Сбросить|Экспорт|Очистить|Обновить сейчас|Язык|Тема|Показать все|Обновлено|Дождь (3 дня)|Расход реки к среднему|Ясно|Облачно|Дождь|Гроза|Прогноз наводнений на основе ИИ по данным о погоде в реальном времени (Open-Meteo) и стоку рек (GloFAS) для всех 64 районов Бангладеш.|Загрузка данных…|Не удалось загрузить данные. Проверьте подключение к интернету.|Вероятность|Пользователь|Орган власти|Администратор|Веса модели|Раннее предупреждение:|Внимание:|Безопасно:|Угроза наводнения!|Риск наводнения|Безопасно|Система прогнозирования наводнений и раннего оповещения на основе ИИ|Система прогнозирования наводнений и раннего оповещения на основе ИИ|Будьте готовы, оставайтесь в безопасности|Умный прогноз, безопасный Бангладеш|Все права защищены.|7 дней|30 дней|3 месяца|Сильный дождь|Работает на:|Светлая|Тёмная'
};

for (const l in X) {
  const a = X[l].split('|');
  LG[l] = {};
  K2.forEach((k, i) => (LG[l][k] = a[i]));
}
LG.en.langs = 'Languages';

export const BUILTIN_LANG_NAMES: Record<string, string> = {
  en: 'English',
  bn: 'বাংলা',
  hi: 'हिन्दी',
  ar: 'العربية',
  ur: 'اردو',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  zh: '中文',
  ja: '日本語',
  ru: 'Русский'
};

export const RTL_LANGS = ['ar', 'ur', 'he', 'fa'];

export function translate(
  lang: string,
  key: string,
  customLangs: Record<string, CustomLanguage> = {}
): string {
  return customLangs[lang]?.t?.[key] || LG[lang]?.[key] || LG.en[key] || key;
}

export function getLocaleCode(lang: string): string {
  const map: Record<string, string> = {
    en: 'en-GB',
    bn: 'bn-BD',
    hi: 'hi-IN',
    ar: 'ar',
    ur: 'ur-PK',
    zh: 'zh-CN'
  };
  return map[lang] || lang;
}
