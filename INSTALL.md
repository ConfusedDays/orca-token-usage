# 安装 · Installation

先禁用或卸载 local.session-usage。请在安装前查看 [迁移与权限](README.md#中文)。
Disable or uninstall local.session-usage first. Review [migration and permissions](README.md#english).

```sh
orca plugin install ConfusedDays/orca-token-usage@v1.3.0
orca plugin list
```

核对来源与指纹，按终端提示批准，再检查插件状态。固定版本升级时指定新标签。
Verify the source and fingerprint, approve as prompted and check the plugin status. Specify the new tag when changing pinned versions.

从 [GitHub Release](https://github.com/ConfusedDays/orca-token-usage/releases/tag/v1.3.0) 下载 ZIP 与 SHA256SUMS。解压前先比对哈希。文件夹安装可能使用本地插件键。
For offline use download the ZIP and SHA256SUMS together. Compare the digest before extracting. A folder installation may use a local plugin key.

```powershell
Get-FileHash session-usage-1.3.0.zip -Algorithm SHA256
Get-Content SHA256SUMS
```
