// ============================================================
// 中英文文案。改产品名时全局搜索 "Orbit" 替换即可。
// 新增文案时记得 zh 和 en 两份都加上相同的 key。
// ============================================================
window.SITE_I18N = {
  zh: {
    'meta.title': 'Orbit — 即将发布，开放预订',
    'meta.description': 'Orbit 正在内测。留下邮箱，发布当天第一时间通知你，并锁定早鸟价。',
    'brand.name': 'Orbit',
    'nav.github': 'GitHub',

    'hero.badge': '即将发布 · 开放预订',
    'hero.title1': '把想法、任务和文档，',
    'hero.title2': '收进同一个工作台',
    'hero.sub': 'Orbit 正在内测。留下邮箱，发布当天第一时间通知你，并为你锁定早鸟价。',

    'form.modelLabel': '预定型号',
    'form.modelPlaceholder': '请选择预定型号',
    'form.modelRequired': '请先选择预定型号。',
    'form.label': '邮箱地址',
    'form.placeholder': 'you@example.com',
    'form.button': '立即预订',
    'form.buttonLoading': '提交中…',
    'form.note': '只用于发布通知，不发垃圾邮件，可随时退订。',
    'form.invalid': '请输入有效的邮箱地址。',
    'form.unconfigured': '预订通道尚未配置完成，请稍后再来。',
    'form.success': '预订成功！发布当天我们会第一时间通知你。',
    'form.duplicate': '这个邮箱已经预订过了，发布时一定会通知你。',
    'form.error': '提交失败，请稍后再试。',
    'form.network': '网络异常，请检查网络后重试。',

    'count.zero': '成为第一个预订的人',
    'count.some': '已有 {n} 人预订',

    'features.eyebrow': '为什么是 Orbit',
    'features.title': '少一点切换，多一点完成',
    'features.f1.title': '一个界面，收拢全部上下文',
    'features.f1.desc': '任务、文档与讨论不再散落在五个标签页里，打开一个地方就能接着上次的进度继续。',
    'features.f2.title': '为速度而设计',
    'features.f2.desc': '从启动到完成任务都在毫秒之间，键盘可达每一处，不让工具打断你的思路。',
    'features.f3.title': '与你已有的工具协作',
    'features.f3.desc': '通过开放接口连接常用服务，数据始终属于你，随时可以导出或迁移。',

    'roadmap.eyebrow': '发布计划',
    'roadmap.title': '从现在到正式发布',
    'roadmap.s1.title': '现在 · 开放预订',
    'roadmap.s1.desc': '留下邮箱，锁定早鸟价与首批内测名额。',
    'roadmap.s2.title': '内测 · 小范围邀请',
    'roadmap.s2.desc': '按预订顺序分批发出邀请，认真听取每一条反馈。',
    'roadmap.s3.title': '发布 · 正式上线',
    'roadmap.s3.desc': '发布当天邮件通知，早鸟价自动生效。',

    'faq.eyebrow': '常见问题',
    'faq.title': '你可能想知道',
    'faq.q1': '什么时候发布？',
    'faq.a1': '我们计划在不久后开启内测，具体日期会第一时间通过邮件告知已预订的用户。',
    'faq.q2': '我的邮箱会被别人看到吗？',
    'faq.a2': '不会。邮箱只用于发布通知，存放在受权限保护的数据库中，匿名访客无法读取。',
    'faq.q3': '预订需要付费吗？',
    'faq.a3': '不需要。预订免费，仅表示你希望收到发布通知与早鸟优惠。',
    'faq.q4': '可以随时退订吗？',
    'faq.a4': '可以。每封邮件都会附带退订方式，也可以直接回复邮件告诉我们。',

    'footer.tagline': '为专注而生的新一代工作台。',
    'footer.privacy': '隐私说明：邮箱仅用于发布通知，不会提供给第三方。',
    'footer.rights': '保留所有权利',
    'footer.github': '在 GitHub 上查看'
  },

  en: {
    'meta.title': 'Orbit — Launching soon. Waitlist open.',
    'meta.description': 'Orbit is in private beta. Leave your email to be the first to know on launch day and lock in early-bird pricing.',
    'brand.name': 'Orbit',
    'nav.github': 'GitHub',

    'hero.badge': 'Launching soon · Waitlist open',
    'hero.title1': 'Ideas, tasks, and docs.',
    'hero.title2': 'One calm workspace.',
    'hero.sub': 'Orbit is in private beta. Leave your email and be the first to know on launch day — early-bird pricing included.',

    'form.modelLabel': 'Model',
    'form.modelPlaceholder': 'Select a model',
    'form.modelRequired': 'Please select a model first.',
    'form.label': 'Email address',
    'form.placeholder': 'you@example.com',
    'form.button': 'Join the waitlist',
    'form.buttonLoading': 'Joining…',
    'form.note': 'Launch updates only. No spam. Unsubscribe anytime.',
    'form.invalid': 'Please enter a valid email address.',
    'form.unconfigured': "The waitlist isn't configured yet. Please check back soon.",
    'form.success': "You're on the list. We'll email you the moment we launch.",
    'form.duplicate': "This email is already on the list — you're all set.",
    'form.error': 'Something went wrong. Please try again.',
    'form.network': 'Network error. Please check your connection and try again.',

    'count.zero': 'Be the first to join',
    'count.some': '{n} people have already joined',

    'features.eyebrow': 'Why Orbit',
    'features.title': 'Less switching. More finishing.',
    'features.f1.title': 'One surface for every context',
    'features.f1.desc': 'Tasks, docs and discussions stop hiding in five tabs. Open one place and pick up right where you left off.',
    'features.f2.title': 'Built for speed',
    'features.f2.desc': 'From launch to done in milliseconds, with every action reachable from the keyboard — nothing gets in the way of your thinking.',
    'features.f3.title': 'Works with your stack',
    'features.f3.desc': 'Connect the tools you already use through an open API. Your data stays yours, ready to export or move anytime.',

    'roadmap.eyebrow': 'Roadmap',
    'roadmap.title': 'From now to launch day',
    'roadmap.s1.title': 'Now · Waitlist open',
    'roadmap.s1.desc': 'Leave your email to lock in early-bird pricing and a spot in the first beta.',
    'roadmap.s2.title': 'Beta · Invite only',
    'roadmap.s2.desc': 'Invites go out in waitlist order, and every piece of feedback gets read.',
    'roadmap.s3.title': 'Launch · Public release',
    'roadmap.s3.desc': 'We email you on launch day — early-bird pricing applies automatically.',

    'faq.eyebrow': 'FAQ',
    'faq.title': 'You might be wondering',
    'faq.q1': 'When will it launch?',
    'faq.a1': "We're aiming to open the beta soon. Everyone on the list will get the exact date first, by email.",
    'faq.q2': 'Can anyone else see my email?',
    'faq.a2': 'No. Your email is used only for launch updates and stored behind access rules — anonymous visitors cannot read it.',
    'faq.q3': 'Does joining cost anything?',
    'faq.a3': "No. Joining is free — it just means you'd like launch news and early-bird pricing.",
    'faq.q4': 'Can I unsubscribe?',
    'faq.a4': 'Yes. Every email includes an unsubscribe link, or simply reply and ask.',

    'footer.tagline': 'A new kind of workspace, built for focus.',
    'footer.privacy': 'Privacy: your email is used only for launch updates and never shared with third parties.',
    'footer.rights': 'All rights reserved.',
    'footer.github': 'View on GitHub'
  }
};
