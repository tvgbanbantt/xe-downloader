# Windows 更新签名与验证

普通用户通过应用内「立即更新」完成以下检查。本页供需要独立核对发行文件的维护人员使用。

### 公开文件

正式通道读取 [latest.json](https://raw.githubusercontent.com/tvgbanbantt/xe-downloader/main/latest.json)，隔离通道读取 [latest-test.json](https://raw.githubusercontent.com/tvgbanbantt/xe-downloader/main/latest-test.json)。每个 Release 包含完整清单、Windows ZIP、同名的 .sig 独立签名和 SHA256SUMS.txt。签名和哈希验证均针对未经解压的 ZIP 原始字节。

### 独立核验

将可信来源的 [verify-release.mjs](../verify-release.mjs) 和同一 Release 中的文件放在一起。使用带有 zlib.crc32 的 Node.js 运行验证工具。

```sh
node verify-release.mjs latest.json XE-Downloader-1.4.3-win-x64.zip XE-Downloader-1.4.3-win-x64.zip.sig
```

通过时会打印 OK、版本号和 SHA-256。核对公钥所用的信任基准来自客户端或独立可信渠道。验证工具不会加载或运行压缩包内的二进制程序。

### 签名约定

清单使用协议版本 1。先按表中顺序组成对象，按 JavaScript JSON.stringify 的紧凑形式序列化为 UTF-8，无 BOM、缩进或末尾换行，再计算 Ed25519 签名。signature 是标准 Base64，签名输入中不含该字段。所有其他字段均参与签名。

| 顺序 | 字段 | 类型 |
| --- | --- | --- |
| 1 | schemaVersion | 整数 1 |
| 2 | channel | stable 或 test |
| 3 | latestVersion | 正式三段版本或附带 -test.N 的测试版本 |
| 4 | minimumVersion | 最低支持版本 |
| 5 | mandatory | 布尔值 |
| 6 | releaseNotes | 更新说明 |
| 7 | assetUrl | 仓库指定版本 GitHub Release 的完整 HTTPS 地址 |
| 8 | sha256 | 64 位小写十六进制 |
| 9 | publishedAt | UTC 时间，含毫秒 |

独立 .sig 文件是对 ZIP 全文件的 Ed25519 签名，按标准 Base64 编码。签名公钥的 SPKI DER 编码如下。

```text
MCowBQYDK2VwAyEA+NUJHNiO+MyA2E0K2XBOBD1hWynnWBXhUD9G2rpdI+o=
```

### 发布前与安装前检查

发布前先签署版本、通道、摘要和更新说明，预签证明保存在 signatures 目录。signed 目录只接收已有摘要签名的包。发布流程再次核对摘要和压缩包结构，签署完整 ZIP 与正式清单。从公开地址重新下载并验证通过后，才更新对应通道的清单。

安装时只接受 release.json 和 engine.bin 两个普通文件。客户端会拒绝路径穿越、链接、重名、额外条目、版本不匹配、越界、跨通道和降级。程序运行时和本地界面由初始客户端提供，当前发行包适配 Windows x64 Node.js v26.13.1。更新不会替换用户的浏览器配置、课程记录、下载目录或视频。
