# DXPlay 家庭配置

打开设置，在订阅输入框粘贴一条链接，选 Auto 后点 Import。保留旧配置，验证后再切换。首选「独播库 · 家庭」，浏览连续剧或综艺，点搜索可同时查找独播库、无尽、魔都、红牛、如意。其余入口供单独切换。不同客户端对 XPTV 的支持有差异。

- https://cdn.jsdelivr.net/gh/QSothoth/flask-learn@dxplay/tv.json
- https://ghproxy.net/https://raw.githubusercontent.com/QSothoth/flask-learn/dxplay/family.json
- https://fastly.jsdelivr.net/gh/QSothoth/flask-learn@dxplay/fast.json
- https://raw.githubusercontent.com/QSothoth/flask-learn/dxplay/origin.json

simple.json 仅含 CMS 备用线路，不运行外部脚本。每个版本只引用同目录的一份脚本。第三方 CDN 和转发服务会收到访问请求，可信度及可达性请自行判断。没有账号、网盘、登录配置或 JAR。直接搜索会把搜索词发给所选站点，请勿输入私人信息。

## 维护

独播库使用 XPTV 脚本接口，图片域名改用 images.tmdb.org。社区接口参考 [WDXwang 的检测数据](https://github.com/WDXwang/maccms-source-checker) 的 2026-12-26 快照，保留 HTTPS 且播放列表抽查通过的精选来源。抽查不代表当前可用或全部影片有效。站点及其内容由各自提供方维护，本配置不提供或存储视频。仅限访问获授权的内容。请勿向未知页面提交账号、付款或安装描述文件。
