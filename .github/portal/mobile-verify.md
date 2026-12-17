# WEB-004 · 手机端与 Desktop Host 联通记录

2026-12-17 UTC，Linux x64。两版 Mobile 的客户端代码都能在同一台测试机上独立请求模型，并通过正式版 Desktop 的配对接口续聊。桌面重启后，两端都能读回原会话。Mira ID、Relay 和云 Pi 分别按下列范围验证。未连接生产账号。

## 版本和自动化验证

| 对象 | 实际运行 | 结果 |
| --- | --- | --- |
| [Mobile v0.5.2 · af0420e](https://github.com/uichat-mira/mira-mobile/tree/af0420e12b9681e87d845f34a2f0eda03ef67889) | Node 26.13.1，TypeScript、全量 Jest、Host 样例和云服务地址校验脚本 | 类型检查通过。Jest 217 组共 1,849 例通过，另 7 例通过 |
| [Mobile v0.5.8-dev · 04f3067](https://github.com/uichat-mira/mira-mobile/tree/04f3067784d9aa1d00c6471de13f62c4f113be62) | 同上，包括云 Pi 对话与授权界面 | 类型检查通过。Jest 232 组共 2,110 例通过，另 7 例通过 |
| [Mira ID · 1302cbd](https://github.com/uichat-mira/cloud-auth/tree/1302cbdb595269722bf218cb77722c58fe325d36) | Node 26.13.1、pnpm 10.34.7。API 类型检查、Host 和 Relay 的单元、HTTP 契约、SQLite 持久化测试 | 类型检查通过。9 个文件共 36 例通过 |
| [Relay · 4b51b1d](https://github.com/uichat-mira/uichat-mira-relay/tree/4b51b1dee0f6d2bc2139403a5f952250da45e326) | Node 22.24.0，本机 Miniflare、workerd 和临时测试密钥，运行仓库的 `npm run check` | 类型检查、默认配置 64 例和 Cloud 配置 8 例通过。发布探针只做语法检查 |

Mobile 的 Jest 日志有 Android 状态栏和 `CustomDrawer` 测试未用 `act()` 包裹更新的提示，两版均无失败或跳过。打包地址测试使用脚本内的二进制样例，未解包真实 APK。Relay 按仓库 CI 的 `npm install --legacy-peer-deps` 安装。其锁文件缺少其他平台的可选包条目，`npm ci` 在校验阶段退出。隔离副本补全了 152 个可选条目，原有依赖版本未变。

## 实测手机独立请求与续聊

每个 Mobile 版本各运行一次。使用 [Desktop v0.107.1 · 91cb97b](https://github.com/uichat-mira/mira-desktop/tree/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4) 的 Fastify 服务、全新数据库、临时本地用户，以及 [Qwen2.5-0.5B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/blob/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf)。CPU 本机推理，回复逐字比对。每轮记录 61 次客户端请求，59 次 HTTP 200，另有两次符合预期的拒绝。

1. Desktop 尚未启动时，Mobile 的 [OpenAiStandardClient](https://github.com/uichat-mira/mira-mobile/blob/af0420e12b9681e87d845f34a2f0eda03ef67889/src/provider/openAiStandardClient.ts) 独立调用模型。发送「请只回复 OK」，从流式事件中得到「OK」。
2. 启动 Desktop，登录临时本地账户。将原生层的云账号状态模拟为已登录，申请直连配对得到 HTTP 403。设为已退出后，配置 LM Studio 接口、选择同一模型，新建兼容 Chat 会话。桌面首轮得到「OK」。
3. Desktop 生成有效期五分钟的配对链接。Mobile 执行 [Direct 端点核对和配对](https://github.com/uichat-mira/mira-mobile/blob/af0420e12b9681e87d845f34a2f0eda03ef67889/src/api/remoteMiraHost.ts#L204-L298)，检查 Host 身份并提交申请。批准前轮询只得到等待状态，批准后只交付一次凭据，再次领取没有凭据。只授权「读取会话」和「读取消息」的设备能看历史，发送被客户端拒绝，桌面仍只有两条消息。
4. 换用允许「读取会话」「读取消息」「发送消息」的设备。在 [PairedRemoteMiraHostClient](https://github.com/uichat-mira/mira-mobile/blob/af0420e12b9681e87d845f34a2f0eda03ef67889/src/api/miraHostClient.ts#L275-L310) 读回同一会话，核对标题和前两条消息 ID。追问法国首都，客户端只追加本轮消息和预期末条 ID。模型收到含历史的三条消息，回复「Paris」。两端读回的四条消息 ID 及顺序一致。
5. 通过同一授权新建并删除另一条临时会话。桌面会话列表随之变化，原会话保留。重启 Desktop 服务并重新创建 Mobile 客户端，使用配对凭据重新连接，双方仍能读出原四条消息。桌面撤销设备后，再取 manifest 得到 HTTP 401，客户端清除了配对凭据。

**验证边界**　上述调用包含实际 Mobile TypeScript、Desktop 路由、一次性配对、权限校验、会话落库和推理。测试用回环地址承载传输，替代 Tailscale 可达性、原生登录状态、React Native 的 XHR 和系统安全存储。未验证公网、真机扫码、系统密钥链、桌面安装包及原生窗口，也未将这条 Direct 的结果外推到云端连接。

## 指南中的权限区别

- 正式版直连申请中，Mobile 按[客户端默认清单](https://github.com/uichat-mira/mira-mobile/blob/af0420e12b9681e87d845f34a2f0eda03ef67889/src/pairing/useRemotePairing.ts#L203-L207)申请 13 项，当前正式 Desktop 识别 11 项。[批准框](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/RemoteAccess/RemoteDevicePairingModal.tsx#L199-L215)初始选中已识别项。应按需收窄。界面中的「发送消息」还允许[新建和删除单个会话](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/services/remote-device-auth.service.ts#L167-L189)。
- Mira Cloud 的[首次 Host 权限](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/CloudAccount/index.tsx#L279-L300)默认关闭，已有策略保留。[Host 授权测试](https://github.com/uichat-mira/cloud-auth/blob/1302cbdb595269722bf218cb77722c58fe325d36/apps/api/tests/integration/host-grant-persistence.test.ts)验证了设备继承上限、收窄、撤销和会话失效。手机默认选择[最近上报的可用 Host](https://github.com/uichat-mira/mira-mobile/blob/af0420e12b9681e87d845f34a2f0eda03ef67889/src/cloud/cloudRelayEntry.ts#L145-L166)。[Relay 测试](https://github.com/uichat-mira/uichat-mira-relay/blob/4b51b1dee0f6d2bc2139403a5f952250da45e326/test/cloud-room-socket.test.ts)覆盖账号房间隔离、票据校验、取消和重连。票据允许建立传输，具体会话和工具权限由 Host 验证。
- 只有这里核对的开发版 Mobile 提供[云 Pi 绑定页](https://github.com/uichat-mira/mira-mobile/blob/04f3067784d9aa1d00c6471de13f62c4f113be62/src/screens/CloudPiScreen.tsx#L306-L355)。Mira ID 登录后仍需单独授权。开发版的 19 项云 Pi 运行时测试和 5 项界面测试已包含在上表总数中。测试替代远端服务，未进行线上云端收发、图片理解或真机网络切换验证。烤派与未来的 Oh My Mira! 各自独立。

## 分仓复验

在各提交的独立临时副本中设 `NODE_ENV=test`。安装依赖时禁用安装脚本和自动审计。

- 两版 Mobile 分别执行 `npm ci --include=dev --ignore-scripts --no-audit`、`npm run typecheck`、`npm test -- --runInBand`、`node --test --test-isolation=none .github/e2e/host-fixture.test.cjs scripts/verify-cloud-release-bundle.test.cjs`。
- Mira ID 按锁文件安装 API 所需工作区、构建 `@uichat-mira/cloud-auth-contracts`，再运行 API 类型检查和 `pnpm --filter @uichat-mira/cloud-auth-api exec vitest run --maxWorkers=2 tests/unit/host- tests/unit/relay- tests/contract/host tests/contract/relay- tests/integration/host- tests/integration/relay-`。
- Relay 运行 `npm install --legacy-peer-deps --ignore-scripts --no-audit --no-fund` 和 `npm run check`。仅在本机启动测试环境。
