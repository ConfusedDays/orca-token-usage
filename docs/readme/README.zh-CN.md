<h1 align="center">Orca 会话用量</h1>

<p align="center"><sub><a href="../../README.md">English</a> · <strong>中文</strong></sub></p>

![Orca 最近 7 天的 AI 会话用量总览](../../images/cover.png)

在 Orca 右侧栏查看本地 AI 会话的用量和上下文。支持 Codex、DSH、Antigravity、Claude、Pi 和 OpenCode。**截图为合成数据**。

## 安装与更新

需要 Orca 1.4.306 或更高版本。先阅读下方迁移与权限说明，再运行 `orca plugin install ConfusedDays/orca-token-usage@v1.3.0`。确认来源、权限与指纹后，按 CLI 显示的批准命令继续。目录收录后也可按 `confuseddays.session-usage` 安装。目录版运行 `orca plugin update confuseddays.session-usage` 更新，固定标签安装请指定新标签重新安装。

[安装指南](../../INSTALL.md) · [下载 ZIP 和 SHA256SUMS](https://github.com/ConfusedDays/orca-token-usage/releases/tag/v1.3.0) · [更新记录](../../CHANGES-1.3.md)

## 本机迁移

通过文件夹安装的 1.2.0 使用 `local.session-usage`，本地 1.3.0 也可能使用这个键。公开版的发布者为 `confuseddays`，插件键变为 `confuseddays.session-usage`。**不要同时安装运行两个版本**。先记下设置或用旧版提供的导出功能备份配置，手动禁用或卸载旧版，再安装公开版。设置和存储不会跨键自动迁移，请重新配置或导入兼容的配置文件。

## 使用

点击右侧栏仪表盘图标，或用 Mod+Alt+Shift+U 切换右侧栏。首次索引分批进行，等待读取完成后查看总量。

- **总览**默认最近 7 天，可选今天、30 天或含首尾的自定义日期，叠加来源、模型和会话筛选。点阵热力图可切换 Token 和请求数。空心表示零，虚线表示缺失，点击日期查看明细。图表最多绘制前 366 天。
- **请求**可排序、翻页，查看输入、输出、缓存读写、耗时、首字延迟（TTFT）、吞吐和估算费用。
- **实时**跟随工作区或固定一个会话，约每 10 秒刷新上下文占比与分类、压缩、缓存、吞吐和 Codex 额度快照。额度可能滞后。
- **会话**最多选择 12 个会话，明确授权并点击读取后才可搜索正文、导出 Markdown 或复制截至指定回复的分支片段。分享前检查敏感内容，自动遮盖有遗漏风险。
- **设置**可切换自动、中文或英文，启用紧凑布局，设置缓存命中率相对降幅阈值（默认 30%），填写美元兑人民币汇率和每百万 Token 的输入、输出、读、写单价。用 JSON 导入或导出配置，不包含会话 ID、授权或正文。

费用按离线参考价估算，实际费用以账单为准。缺少定价或关键用量时只统计可定价部分。日志未提供 TTFT 或上下文分类时显示 —。损坏、超大或没有时间戳的记录可能不计入日期汇总。

[点阵](../../images/overview.png) · [明细](../../images/requests.png) · [实时](../../images/live.png) · [配置](../../images/settings.png)

## 权限与隐私

`trusted-worker` 在独立 Node.js 进程中以你的系统账号权限运行，请先审阅代码。插件以只读方式扫描本地日志和数据库，不联网，不读取凭据库，不在后台采集正文。统计时跳过消息内容，授权检索只在本地处理选中的文本。撤销授权或切页会清空结果。保存的导出文件由你保管。

| 权限 | 用途 |
| --- | --- |
| `storage:own` | 保存插件偏好和价格配置 |
| `workspace:read` | 识别工作区与代理 |
| `agent:read` | 响应代理状态变化 |
| `settings:own` | 读写插件自己的设置 |

## 开发与测试

在仓库根目录依次运行 `orca plugin test .`、`orca plugin check .` 和 `orca plugin validate .`。仅在独立开发环境中使用 `orca plugin dev watch .` 加载并监听改动。[验证说明](../../VERIFICATION.md) · [MIT 许可](../../LICENSE) · [致谢](../../NOTICE)
