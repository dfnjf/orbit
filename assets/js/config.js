// ============================================================
// 站点配置：接上邮箱收集服务只需要改这个文件（步骤见 README.md）
// ============================================================
window.SITE_CONFIG = {
  // 1) Supabase 项目地址，形如 "https://abcdefghijkl.supabase.co"（不要带结尾斜杠）
  supabaseUrl: "https://hhirsmprvylkudetlqun.supabase.co",

  // 2) Supabase 的 anon public key（旧版）或 Publishable key（sb_publishable_ 开头，新版）。
  //    这个 key 会随网页公开，这是设计如此：它只能向 waitlist 表“写入”，读不到任何邮箱。
  //    绝对不要在这里填 service_role / secret key。
  supabaseAnonKey: "sb_publishable_OhhBsyl4gbGFe9Dfn9-JQA_K9QXSGOq",

  // 3) 你的 GitHub 仓库地址，用于页脚的「在 GitHub 上查看」链接
  githubUrl: "https://github.com/dfnjf/orbit"
};
