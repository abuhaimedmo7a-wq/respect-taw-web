export const defaultSuperAdminUsername = "taw1234567";

export const siteSettingDefaults = {
  id: "site",
  serverName: "Respect Taw",
  brandArabic: "ريسبكت تاو",
  heroBadge: "سيرفر رول بلاي عربي بطابع فاخر",
  heroTitle: "بوابة رسمية لمجتمع رول بلاي عربي بحضور بصري هادئ، قوي، ومقصود التفاصيل.",
  heroDescription:
    "واجهة مخصصة لسيرفر Respect Taw تجمع بين الهيبة والتنظيم، مع دخول محمي، لوحة تحكم مرنة، وصفحات مرتبة للقوانين والاستريمرز ومعلومات السيرفر.",
  welcomeTitle: "تجربة دخول منظمة تعكس شخصية السيرفر بدل شكل القوالب العامة.",
  welcomeDescription:
    "تم تجهيز الموقع ليكون نقطة الدخول الرسمية للمجتمع، مع صلاحيات دقيقة، إدارة محتوى ديناميكية، وإمكانية توسعة مستقبلية على نفس البنية دون إعادة بناء المشروع من الصفر.",
  footerDescription:
    "الواجهة الرسمية لسيرفر Respect Taw للرول بلاي. تصميم عربي فاخر، إدارة ديناميكية، ودخول منظم لمجتمع السيرفر.",
  discordUrl: "https://discord.gg/t-w1",
  rulesNotice:
    "⚠️ تنويه مهم: جميع القوانين قابلة للتعديل أو التحديث في أي وقت حسب ما تراه إدارة السيرفر مناسبًا لتنظيم اللعب.",
  isServerOnline: true,
  playersOnline: 16,
  maxPlayers: 100,
  serverStatusTitle: "Respect Taw Cfw",
  serverStatusBody:
    "حالة السيرفر الحالية مع معلومات الدخول والبيانات التشغيلية الأساسية المعروضة للأعضاء داخل الموقع.",
  serverIp: "connect 123.123.123.123",
  connectUrl: "fivem://connect/123.123.123.123",
  serverInfoTitle: "مركز معلومات السيرفر",
  serverInfoDescription:
    "صفحة مرتبة تعرض حالة السيرفر، عدد اللاعبين، أمر الدخول F8، الريستارت القادم، ومدة التشغيل داخل بطاقات واضحة وفخمة.",
  serverExtraActionLabel: "ZAP استضافة",
  serverExtraActionUrl: "https://zap-hosting.com/",
} as const;

export const defaultRules = [
  {
    id: "rule-respect",
    sortOrder: 1,
    title: "الاحترام المتبادل",
    content:
      "يجب احترام جميع اللاعبين داخل السيرفر، ويمنع السب، القذف، العنصرية أو أي إساءة لفظية.",
  },
  {
    id: "rule-rdm",
    sortOrder: 2,
    title: "منع العشوائية (RDM)",
    content: "يمنع قتل اللاعبين أو الاعتداء عليهم بدون سبب أو سيناريو واضح داخل الرول بلاي.",
  },
  {
    id: "rule-vdm",
    sortOrder: 3,
    title: "منع الدهس العشوائي (VDM)",
    content: "يمنع استخدام المركبات لدهس اللاعبين بدون سبب داخل سيناريو RP.",
  },
  {
    id: "rule-fail-rp",
    sortOrder: 4,
    title: "منع الخروج من الرول بلاي (Fail RP)",
    content:
      "يجب الالتزام بالتمثيل الواقعي وعدم القيام بتصرفات غير منطقية داخل السيناريو.",
  },
  {
    id: "rule-meta-gaming",
    sortOrder: 5,
    title: "منع الميتا قيم (Meta Gaming)",
    content: "يمنع استخدام أي معلومات خارج اللعبة داخل الرول بلاي.",
  },
  {
    id: "rule-power-gaming",
    sortOrder: 6,
    title: "منع الباور قيم (Power Gaming)",
    content:
      "يمنع إجبار لاعب آخر على فعل شيء بدون إعطائه فرصة للرد داخل السيناريو.",
  },
  {
    id: "rule-scenarios",
    sortOrder: 7,
    title: "احترام السيناريوهات",
    content: "يجب عدم تخريب السيناريوهات أو التدخل فيها بدون سبب داخل الرول بلاي.",
  },
  {
    id: "rule-safe-zones",
    sortOrder: 8,
    title: "المناطق الآمنة",
    content: "يمنع القيام بأي أعمال إجرامية داخل المناطق الآمنة المحددة من قبل الإدارة.",
  },
  {
    id: "rule-weapons",
    sortOrder: 9,
    title: "استخدام الأسلحة",
    content: "يجب أن يكون استخدام الأسلحة ضمن سيناريو منطقي وليس بشكل عشوائي.",
  },
  {
    id: "rule-exploits",
    sortOrder: 10,
    title: "منع استغلال الثغرات",
    content: "يمنع استغلال أي خلل أو ثغرة داخل السيرفر، ويجب الإبلاغ عنها فورًا للإدارة.",
  },
  {
    id: "rule-admin",
    sortOrder: 11,
    title: "احترام الإدارة",
    content: "يجب احترام قرارات الإدارة، وفي حال وجود اعتراض يتم التواصل معهم بشكل محترم.",
  },
  {
    id: "rule-names",
    sortOrder: 12,
    title: "الأسماء غير اللائقة",
    content: "يمنع استخدام أسماء غير لائقة أو مخالفة لجو الرول بلاي.",
  },
  {
    id: "rule-vehicles",
    sortOrder: 13,
    title: "المركبات الواقعية",
    content: "يجب استخدام المركبات بشكل منطقي وعدم القيادة بطريقة غير واقعية.",
  },
  {
    id: "rule-advertising",
    sortOrder: 14,
    title: "منع الإعلانات",
    content: "يمنع الإعلان عن أي سيرفر أو منصة أخرى داخل السيرفر.",
  },
  {
    id: "rule-punishments",
    sortOrder: 15,
    title: "العقوبات",
    content:
      "مخالفة القوانين قد تؤدي إلى:\n• تحذير ⚠️\n• سجن إداري ⛓️\n• طرد 🚪\n• حظر مؤقت أو دائم ⛔",
  },
];

export const defaultStreamers = [
  {
    id: "streamer-alpha",
    sortOrder: 1,
    name: "Streamer Alpha",
    channelUrl: "https://www.youtube.com/@RespectTaw",
    imageUrl:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80",
    description:
      "مثال بسيط لاستريمر قابل للتعديل من لوحة التحكم، ويمكن استبداله مباشرة بالاسم والصورة والرابط الحقيقي.",
    isActive: true,
  },
  {
    id: "streamer-bravo",
    sortOrder: 2,
    name: "Streamer Bravo",
    channelUrl: "https://www.twitch.tv/",
    imageUrl:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80",
    description:
      "بطاقة تجريبية مرتبة لإظهار شكل القسم ويمكن حذفها أو تعديلها بالكامل من لوحة التحكم.",
    isActive: true,
  },
];

export const defaultServerInfoItems = [
  {
    id: "server-info-status",
    sortOrder: 1,
    title: "حالة السيرفر",
    value: "متصل",
    note: "الحالة الحالية المطابقة للبيانات المعروضة في لوحة السيرفر.",
  },
  {
    id: "server-info-players",
    sortOrder: 2,
    title: "عدد اللاعبين",
    value: "16/100",
    note: "يمكنك تعديل الرقم من لوحة التحكم متى أردت.",
  },
  {
    id: "server-info-connect",
    sortOrder: 3,
    title: "أمر الدخول (F8)",
    value: "connect 123.123.123.123",
    note: "انسخ الأمر والصقه داخل F8 أو استخدم زر دخول السيرفر.",
  },
  {
    id: "server-info-restart",
    sortOrder: 4,
    title: "الريستارت القادم",
    value: "not scheduled",
    note: "لا يوجد ريستارت مجدول حاليًا حسب البيانات الحالية.",
  },
  {
    id: "server-info-uptime",
    sortOrder: 5,
    title: "مدة التشغيل",
    value: "5 hrs, 50 mins",
    note: "قيمة تشغيل تجريبية مستوحاة من المعلومات التي أرسلتها.",
  },
];
