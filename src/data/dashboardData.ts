import type { Lang } from './translations';

export type DashboardTab = 'home' | 'quantify' | 'invite' | 'me';

export type ModalKind =
  | null
  | 'deposit'
  | 'withdraw'
  | 'agents'
  | 'team'
  | 'vip'
  | 'activity'
  | 'notifications'
  | 'app';

export interface WithdrawalSampleItem {
  id: string;
  initial: string;
  account: string;
  vipCode: string;
  payoutType: 'daily' | 'total30';
  amount: string;
  currency: string;
}

export const SAMPLE_WITHDRAWALS: WithdrawalSampleItem[] = [
  {
    id: 'w-vip8-total',
    initial: 'M',
    account: 'm***alharbi@gmail.com',
    vipCode: 'VIP8',
    payoutType: 'total30',
    amount: '+9,000.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip6-total',
    initial: 'Y',
    account: 'y***bennani@gmail.com',
    vipCode: 'VIP6',
    payoutType: 'total30',
    amount: '+4,500.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip5-total',
    initial: '+',
    account: '+212****48',
    vipCode: 'VIP5',
    payoutType: 'total30',
    amount: '+3,000.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip4-total',
    initial: 'F',
    account: 'f***alaoui@gmail.com',
    vipCode: 'VIP4',
    payoutType: 'total30',
    amount: '+2,250.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip3-total',
    initial: 'S',
    account: 's***idrissi@icloud.com',
    vipCode: 'VIP3',
    payoutType: 'total30',
    amount: '+1,200.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip2-total',
    initial: 'A',
    account: 'a***tazii@yahoo.com',
    vipCode: 'VIP2',
    payoutType: 'total30',
    amount: '+750.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip1-total',
    initial: 'K',
    account: 'k***amrani@gmail.com',
    vipCode: 'VIP1',
    payoutType: 'total30',
    amount: '+300.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip7-daily',
    initial: 'N',
    account: '+212****91',
    vipCode: 'VIP7',
    payoutType: 'daily',
    amount: '+200.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip5-daily',
    initial: 'R',
    account: 'r***mansouri@gmail.com',
    vipCode: 'VIP5',
    payoutType: 'daily',
    amount: '+100.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip4-daily',
    initial: 'Z',
    account: '+212****63',
    vipCode: 'VIP4',
    payoutType: 'daily',
    amount: '+75.00',
    currency: 'MAD',
  },
  {
    id: 'w-vip3-daily',
    initial: 'H',
    account: '+212****17',
    vipCode: 'VIP3',
    payoutType: 'daily',
    amount: '+40.00',
    currency: 'MAD',
  },
];

export const BANNER_IMAGES = {
  shield: '/src/assets/images/bst_banner_shield_1797647281898.jpg',
  globe: '/src/assets/images/bst_banner_globe_1797647280500.jpg',
  waves: '/src/assets/images/bst_hero_backdrop_1797646931159.jpg',
};

export interface BannerSlide {
  image: string;
  kicker: string;
  title: string;
  subtitle: string;
  chips: string[];
}

export const DASHBOARD_COPY: Record<
  Lang,
  {
    appButton: string;
    noticeLabel: string;
    noticeText: string;
    banners: BannerSlide[];
    actions: {
      deposit: string;
      withdraw: string;
      agents: string;
      team: string;
    };
    accountLabel: string;
    vipTier: string;
    servicesHeading: string;
    activityTitle: string;
    activityDesc: string;
    inviteTitle: string;
    inviteDesc: string;
    withdrawalHeading: string;
    previewBadge: string;
    completedLabel: string;
    withdrawTypeLabel: string;
    tabs: {
      home: string;
      quantify: string;
      invite: string;
      me: string;
    };
    quantifyTitle: string;
    quantifySub: string;
    quantifyNote: string;
    vipLevels: {
      level: string;
      requirement: string;
      dailyOps: string;
      benefit: string;
    }[];
    inviteHeading: string;
    inviteSub: string;
    inviteCodeLabel: string;
    inviteLinkLabel: string;
    copyButton: string;
    copiedLabel: string;
    teamSummary: { label: string; value: string }[];
    profileTitle: string;
    profileSupport: string;
    profileSecurity: string;
    profileSecuritySub: string;
    profilePrivacy: string;
    profileTerms: string;
    profileLang: string;
    profileSignOut: string;
    previewModeNote: string;
    modals: Record<Exclude<ModalKind, null>, { title: string; body: string[]; actionLabel?: string }>;
  }
> = {
  ar: {
    appButton: 'App',
    noticeLabel: 'ملاحظة',
    noticeText:
      'مرحباً بك في منصة BST global — واجهة استثمار وإدارة حسابات عالمية بتصميم أسود وذهبي فاخر مع حماية متعددة الطبقات ودعم متواصل.',
    banners: [
      {
        image: BANNER_IMAGES.shield,
        kicker: 'BST global',
        title: 'حماية متقدمة وخدمة احترافية',
        subtitle: 'بنية حسابات آمنة وموثوقة بمعايير عالمية',
        chips: ['إدارة المخاطر', 'دعم 24/7', 'نمو الفريق'],
      },
      {
        image: BANNER_IMAGES.globe,
        kicker: 'BST global',
        title: 'وصول عالمي موحّد في مكان واحد',
        subtitle: 'تابع حسابك وفريقك ومستويات العضوية بوضوح تام',
        chips: ['تحديثات فورية', 'ثنائية اللغة', 'تجربة سلسة'],
      },
      {
        image: BANNER_IMAGES.waves,
        kicker: 'BST global',
        title: 'عضوية مصممة للفخامة والوضوح',
        subtitle: 'واجهة سوداء وذهبية عالية التباين للهاتف والكمبيوتر',
        chips: ['عضوية VIP', 'تقارير منظمة', 'أمان مزدوج'],
      },
    ],
    actions: {
      deposit: 'إيداع',
      withdraw: 'سحب',
      agents: 'برنامج الوكلاء',
      team: 'فريق',
    },
    accountLabel: 'حساب · VIP0',
    vipTier: 'VIP0',
    servicesHeading: 'خدمات التطبيقات',
    activityTitle: 'نشاط',
    activityDesc: 'اطلع على أحدث الفعاليات والمزايا',
    inviteTitle: 'ادعُ الأصدقاء',
    inviteDesc: 'شارك الدعوة وادعُ أصدقاءك للانضمام',
    withdrawalHeading: 'سجل الانسحاب',
    previewBadge: '',
    completedLabel: 'مكتمل',
    withdrawTypeLabel: 'سحب',
    tabs: {
      home: 'بيت',
      quantify: 'تحديد الكمية',
      invite: 'ادعُ الأصدقاء',
      me: 'أنا',
    },
    quantifyTitle: 'مستويات التحديد الكمي',
    quantifySub: 'استعرض باقات العضوية والمزايا المتاحة داخل BST global.',
    quantifyNote: 'تُحدَّث الأرقام والباقات وفق الخطة المعتمدة داخل المنصة.',
    vipLevels: [
      {
        level: 'VIP0',
        requirement: '0.00 د.م.',
        dailyOps: 'وصول أساسي',
        benefit: 'وصول كامل إلى الواجهة الأساسية والدعم',
      },
      {
        level: 'VIP1',
        requirement: '100 د.م.',
        dailyOps: 'مستوى أول',
        benefit: 'تخصيص خطة المتابعة ومزايا الفريق',
      },
      {
        level: 'VIP2',
        requirement: '250 د.م.',
        dailyOps: 'مستوى متقدم',
        benefit: 'تقارير موسعة وأولوية في الدعم الفني',
      },
      {
        level: 'VIP3',
        requirement: '400 د.م.',
        dailyOps: 'مستوى النخبة',
        benefit: 'مدير حساب مخصص ومزايا برنامج الوكلاء',
      },
    ],
    inviteHeading: 'ادعُ أصدقاءك إلى BST global',
    inviteSub: 'شارك رمز الدعوة أو الرابط الخاص بك لمتابعة أعضاء فريقك من مكان واحد.',
    inviteCodeLabel: 'رمز الدعوة الخاص بك',
    inviteLinkLabel: 'رابط الدعوة',
    copyButton: 'نسخ',
    copiedLabel: 'تم النسخ',
    teamSummary: [
      { label: 'أعضاء الفريق', value: '0' },
      { label: 'النشطون اليوم', value: '0' },
      { label: 'مكافآت الدعوة', value: '0.00 د.م.' },
    ],
    profileTitle: 'حسابي',
    profileSupport: 'التواصل مع خدمة العملاء',
    profileSecurity: 'الأمان وكلمة المرور',
    profileSecuritySub: 'كلمة مرور رئيسية وكلمة مرور أمان مستقلة',
    profilePrivacy: 'سياسة الخصوصية',
    profileTerms: 'شروط الاستخدام',
    profileLang: 'تغيير اللغة',
    profileSignOut: 'تسجيل الخروج',
    previewModeNote: '',
    modals: {
      deposit: {
        title: 'الإيداع وشحن الحساب',
        body: [
          'اشحن رصيد حسابك بالدرهم المغربي (د.م.) لتفعيل باقات VIP1 إلى VIP8 أو لتجديد الباقة بعد انتهاء مدة الـ 30 يوماً.',
        ],
      },
      withdraw: {
        title: 'السحب',
        body: [
          'تتطلب عمليات السحب الحقيقية التحقق من كلمة مرور الأمان وربط عنوان محفظة موثق.',
          'هذه النافذة جاهزة للربط مع خادم حقيقي لاحقاً.',
        ],
      },
      agents: {
        title: 'برنامج الوكلاء',
        body: [
          'يتيح برنامج الوكلاء للشركاء المعتمدين متابعة نمو الشبكة والمستويات ومكافآت الإحالة (15%: 12% + 2% + 1%).',
          'يمكن تخصيص نسب العمولة وشروط الترقية حسب خطة عمل منصتك.',
        ],
      },
      team: {
        title: 'فريقي',
        body: [
          'استخدم تبويب «ادعُ الأصدقاء» لنسخ رمز الدعوة الخاص بك وعرض أعضاء فريقك.',
        ],
      },
      vip: {
        title: 'مستويات العضوية VIP',
        body: [
          'تبدأ الباقات من VIP1 (100 د.م.) حتى VIP8 (3,000 د.م.) بالدرهم المغربي لمدة 30 يوماً وبمعدل عائد يومي 10%.',
          'بعد انتهاء الـ 30 يوماً تُغلق الباقة تلقائياً ويلزم إعادة شحن الحساب للتجديد.',
        ],
      },
      activity: {
        title: 'أحدث الأنشطة والمزايا',
        body: [
          'تم إطلاق النسخة الأولية من واجهة BST global باللونين الأسود والذهبي.',
          'يدعم التطبيق الوضعين العربي والإنجليزي مع تصفح متجاوب للجوال وسطح المكتب.',
        ],
      },
      notifications: {
        title: 'الإشعارات',
        body: [
          'أهلاً بك في BST global! تم تسجيل دخولك بنجاح.',
          'لا توجد إشعارات مالية جديدة حالياً.',
        ],
      },
      app: {
        title: 'تطبيق BST global',
        body: [
          'يمكنك إضافة هذه الصفحة إلى الشاشة الرئيسية في هاتفك للوصول السريع مثل التطبيق.',
          'من المتصفح اختر «مشاركة» ثم «إضافة إلى الشاشة الرئيسية».',
        ],
      },
    },
  },
  en: {
    appButton: 'App',
    noticeLabel: 'Notice',
    noticeText:
      'Welcome to BST global — a luxury obsidian-and-gold account gateway designed for clarity, multi-layer protection, and dedicated support.',
    banners: [
      {
        image: BANNER_IMAGES.shield,
        kicker: 'BST global',
        title: 'Security & Professional Service',
        subtitle: 'Structured account access built for global reliability',
        chips: ['Risk Control', '24/7 Support', 'Team Growth'],
      },
      {
        image: BANNER_IMAGES.globe,
        kicker: 'BST global',
        title: 'Unified Global Access',
        subtitle: 'Monitor your account, VIP tier, and team in one place',
        chips: ['Clear Overview', 'Bilingual UI', 'Mobile Ready'],
      },
      {
        image: BANNER_IMAGES.waves,
        kicker: 'BST global',
        title: 'Crafted in Obsidian & Gold',
        subtitle: 'High-contrast luxury experience across phone and desktop',
        chips: ['VIP Tiers', 'Clean Logs', 'Dual Security'],
      },
    ],
    actions: {
      deposit: 'Deposit',
      withdraw: 'Withdraw',
      agents: 'Agent Program',
      team: 'Team',
    },
    accountLabel: 'Account · VIP0',
    vipTier: 'VIP0',
    servicesHeading: 'App Services',
    activityTitle: 'Activity',
    activityDesc: 'Explore the latest updates and perks',
    inviteTitle: 'Invite Friends',
    inviteDesc: 'Share your invite code and grow your team',
    withdrawalHeading: 'Withdrawal Log',
    previewBadge: '',
    completedLabel: 'Completed',
    withdrawTypeLabel: 'Withdraw',
    tabs: {
      home: 'Home',
      quantify: 'Quantify',
      invite: 'Invite',
      me: 'Me',
    },
    quantifyTitle: 'Membership & Quantify Tiers',
    quantifySub: 'Explore the available membership levels inside BST global.',
    quantifyNote: 'Package tiers and figures reflect the active BST global plan.',
    vipLevels: [
      {
        level: 'VIP0',
        requirement: '0.00 MAD',
        dailyOps: 'Starter Access',
        benefit: 'Full access to core interface and concierge desk',
      },
      {
        level: 'VIP1',
        requirement: '100 MAD',
        dailyOps: 'Level 1',
        benefit: 'Enhanced tracking plan and team tools',
      },
      {
        level: 'VIP2',
        requirement: '250 MAD',
        dailyOps: 'Advanced',
        benefit: 'Expanded reports and priority assistance',
      },
      {
        level: 'VIP3',
        requirement: '400 MAD',
        dailyOps: 'Executive',
        benefit: 'Dedicated account lead and agent perks',
      },
    ],
    inviteHeading: 'Invite Friends to BST global',
    inviteSub: 'Share your referral code or link to keep track of invited members.',
    inviteCodeLabel: 'Your Invitation Code',
    inviteLinkLabel: 'Invitation Link',
    copyButton: 'Copy',
    copiedLabel: 'Copied',
    teamSummary: [
      { label: 'Team Members', value: '0' },
      { label: 'Active Today', value: '0' },
      { label: 'Referral Rewards', value: '0.00 MAD' },
    ],
    profileTitle: 'My Account',
    profileSupport: 'Contact Customer Support',
    profileSecurity: 'Security & Passwords',
    profileSecuritySub: 'Login password & independent security PIN',
    profilePrivacy: 'Privacy Policy',
    profileTerms: 'Terms of Use',
    profileLang: 'Switch Language',
    profileSignOut: 'Sign Out',
    previewModeNote: '',
    modals: {
      deposit: {
        title: 'Deposit & Recharge',
        body: [
          'Recharge your account balance in Moroccan Dirham (MAD) to activate VIP1–VIP8 packages or renew after the 30-day term expires.',
        ],
      },
      withdraw: {
        title: 'Withdraw',
        body: [
          'Live withdrawals require security password verification and a bound wallet address.',
          'This drawer is ready for server-side integration.',
        ],
      },
      agents: {
        title: 'Agent Program',
        body: [
          'The Agent Program tracks network growth and 3-tier referral rewards totaling 15% (12% + 2% + 1%).',
          'Commission rules can be tailored to your platform model.',
        ],
      },
      team: {
        title: 'My Team',
        body: [
          'Open the Invite tab to copy your referral code and inspect your team members.',
        ],
      },
      vip: {
        title: 'VIP Membership Tiers',
        body: [
          'Packages range from VIP1 (100 MAD) to VIP8 (3,000 MAD) in Moroccan Dirham for 30 days at a 10% daily rate.',
          'After 30 days, the package expires automatically and requires recharging to renew.',
        ],
      },
      activity: {
        title: 'Latest Activity & Perks',
        body: [
          'The initial BST global obsidian-and-gold interface is live.',
          'Full Arabic RTL and English LTR layouts are supported across devices.',
        ],
      },
      notifications: {
        title: 'Notifications',
        body: [
          'Welcome to BST global! Your session is active.',
          'There are no new account alerts right now.',
        ],
      },
      app: {
        title: 'BST global App',
        body: [
          'Pin this page to your mobile home screen for instant app-like access.',
          'In your browser menu, select Share → Add to Home Screen.',
        ],
      },
    },
  },
};
