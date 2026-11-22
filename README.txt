COOO 网站
=========

网站有公开相册和小窝两部分。公开照片跟网页一起由 GitHub Pages 发布；小窝照片和视频放在独立的 Cloudflare 私有 R2 bucket，GitHub 仓库里不放这些素材。

目前迁移状态
------------
Cloudflare Worker/R2 的替代代码在 cloudflare 文件夹。按 cloudflare/README.txt 设置 Cloudflare，再运行迁移程序，把 Supabase 相册复制过去。新旧方案并行验证前，不要删除 Supabase 数据。

文件夹和主要文件
----------------
index.html：首页结构。
style.css：整体样式。
app.js：首页交互和相册弹窗。
memories.js：公开相册卡片的数据。
media/：公开网站需要的图片和图标。不要把小窝素材放这里。
nest.html、nest.css、private.js：小窝展示页面。
gate.js、nest-entry.js：小鸟入口和暗号弹窗。
private-config.js：Cloudflare Worker 的公开网址，不放暗号或密钥。
cloudflare/worker/：Cloudflare Worker 源码与部署配置。
cloudflare/migrate-supabase.mjs：从当前 Supabase 小窝复制到 Cloudflare R2 的迁移工具。
cloudflare/private-data/：迁移工具下载的临时副本和私有清单；已加入 .gitignore，不要上传到 GitHub。
supabase/：现有 Supabase Edge Function 源码，迁移完成前保留作备份。

更新网站
--------
编辑后确认网页在本地看起来正常，再运行 git status 检查变更。不要提交 cloudflare/private-data、暗号、token secret、Cloudflare API token 或 service_role key。网页源码和 Cloudflare Worker 分别部署；Worker 按 cloudflare/README.txt 操作。

隐私说明
--------
R2 bucket 应保持私有，Worker 只在验证暗号后发放 15 分钟访问令牌。解锁后浏览器必须取得照片/视频才能展示，因此知道暗号的人仍然可以保存媒体；这降低的是被无意发现的机会，不是防止已获准访客复制。请保留本地原始文件备份。
