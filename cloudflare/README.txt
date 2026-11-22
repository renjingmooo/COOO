COOO 小窝：Cloudflare R2 + Worker 设置
=====================================

目的
----
网站仍由 GitHub Pages 发布。小窝照片/视频放进 Cloudflare 的私有 R2 bucket，访客在暗号验证成功后，由 Worker 读取并转发文件。bucket 不公开，网站代码里不放素材，也不放 Cloudflare 密钥。

注意：知道暗号的人可以查看、保存已经打开的媒体；浏览器开发者工具也能看到临时 Worker 地址。15 分钟的访问令牌会过期。这是“降低被无意发现”的方案，不是 DRM 或真正的账号权限系统。暗号也不要用公开信息。

第一阶段：Cloudflare 建立资源
---------------------------
1. 登录 https://dash.cloudflare.com/，左侧打开 R2 Object Storage，创建 bucket：cooo-private-album。
2. bucket 必须保持 Private；不要启用 public access，也不要绑定 r2.dev 公共域名。
3. 进入 Workers & Pages，之后用终端部署本文件夹里的 Worker。

第二阶段：Mac 终端部署 Worker
-----------------------------
在终端逐行运行（每行回车，等待完成）：

  cd "/Users/coco/圆精/cloudflare/worker"
  npx wrangler login
  npx wrangler deploy

如果提示没有找到 bucket，先确认 Cloudflare 里 bucket 已创建且名字正好为 cooo-private-album，然后再运行 deploy。

部署成功后，终端会显示类似：
  https://cooo-private-album.<你的Cloudflare子域名>.workers.dev

回到本文件夹的上一级，添加两个只存在 Cloudflare 的秘密值：

  cd "/Users/coco/圆精/cloudflare/worker"
  npx wrangler secret put ALBUM_PASSPHRASE
  npx wrangler secret put TOKEN_SECRET

第一条出现输入提示时，输入现在用于开小窝的拼音暗号并回车。第二条出现提示前，另开一个终端标签运行 `openssl rand -hex 32`，把输出复制到 TOKEN_SECRET 的输入提示里。不要把这段随机值发给别人或放进网站文件。两者都不会写进 GitHub。设置后再次运行：

  npx wrangler deploy

第三阶段：连接网页
-----------------
打开项目根目录的 private-config.js，把 workerUrl 改成上面终端给出的完整 https://...workers.dev 地址，不要末尾加斜线。这个文件里的地址不是密码，可以随网站公开。

第四阶段：从恢复的 Supabase 搬照片
-------------------------------
确认 Worker 能部署后，再运行迁移程序：

  cd "/Users/coco/圆精"
  node cloudflare/migrate-supabase.mjs

它会要求输入小窝暗号，从现有 Supabase 解锁函数拿到临时文件链接，把相册下载到被 Git 忽略的 cloudflare/private-data，再逐件上传进私有 R2，并生成私有清单。不要把 private-data 文件夹拖到 GitHub，也不要把任何 service_role key 发给别人。

搬完之后，回首页用暗号检查图片和视频都能打开，再检查 R2 bucket 仍是 Private。确认迁移完整前不要删除 Supabase 项目、bucket、数据库或函数。Supabase 方案暂时保留作备份。

第五阶段：提交网页改动
---------------------
只有等 Worker 地址已经写入 private-config.js、相册能正常解锁后，才把网页变更 push 到 GitHub。`cloudflare/private-data/` 已加入 .gitignore，不会提交私密照片。

免费额度
--------
R2 Standard 当前每月免费额度包括 10 GB-month 储存、100 万次 Class A、1000 万次 Class B 操作，互联网流量免费；超出储存/操作额度会收费。Workers Free 也有请求和 CPU 限额。R2 控制台可能要求先设置付款方式；超过额度并非保证免费。请在 Cloudflare Billing 设置预算/用量提醒，并定期查看用量。

安全与备份
----------
Worker 地址是公开的，安全依靠暗号和短时令牌。任何解锁成功的人都可以下载展示的文件。R2 是云端副本，不等于本地备份，请继续保留原始照片视频。
