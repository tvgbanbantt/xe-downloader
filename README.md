# XE Downloader · Windows x64 更新

[正式版本 1.4.3](https://github.com/tvgbanbantt/xe-downloader/releases/tag/v1.4.3) 已于 2026 年 12 月 16 日发布。

打开下载器，在「在线更新」查看当前版本、最新版本和更新说明。有新版本且准备、下载、校验都结束后，点击「立即更新」。下载阶段可取消。安装期间页面会短暂断开，重启后自动显示结果。失败时可点「查看更新日志」查看具体原因。

### 适用范围

- 发行包用于已接入在线更新器的 Windows x64 客户端，最低版本为 1.4.2。每个版本的 ZIP 都是增量更新包，不能当作独立安装程序运行。
- 若 1.4.2 界面只有「检查更新」，需要由原发行方先安装一次更新组件。无需手动解压或覆盖任何文件。
- 已接入更新器的客户端会自动校验运行环境、清单和安装包。安装后检查失败时会自动回滚。若电脑意外断电，重新启动下载器会尝试恢复。
- GitHub 自动生成的 Source code 压缩包只包含这个发行仓库的内容。应用源码和个人数据不在此仓库中。

### 版本记录

| 通道 | 清单 | 版本 | 说明 |
| --- | --- | --- | --- |
| 正式 | [latest.json](./latest.json) | [1.4.3](https://github.com/tvgbanbantt/xe-downloader/releases/tag/v1.4.3) | 支持双签名、进度、空闲检查、独立进程切换、备份和回滚 |
| 测试 | [latest-test.json](./latest-test.json) | [1.4.3-test.3](https://github.com/tvgbanbantt/xe-downloader/releases/tag/v1.4.3-test.3) | 仅供隔离环境验证 |

早期 1.4.3-test.2 只用于沙盒验证，不能用于升级应用。请以所属通道的已签名清单为准。

[公开验签说明](./docs/update-protocol.md) · [独立验证工具](./verify-release.mjs)
