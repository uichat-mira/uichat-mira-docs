# WEB-004 · Mira Desktop 首次配置与真实对话

2026-12-17 UTC 在 Linux x64 上，使用两份独立的 Desktop 源码和本地 Qwen 模型，完成了四组全新数据库复测。两版均在 Chromium 界面收到「OK」，刷新后能继续原会话，追问得到「巴黎」。独立 API 测试确认服务重启后主模型绑定和第一轮消息仍在。

| 核查版本 | 浏览器证据 | 独立 API 证据 |
| --- | --- | --- |
| [v0.107.1 标签源码 91cb97b](https://github.com/uichat-mira/mira-desktop/tree/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4) | [同步模型](first-chat/release-models.png) · [绑定](first-chat/release-binding.png) · [首答](first-chat/release-reply.png) · [刷新](first-chat/release-reloaded.png) · [追问](first-chat/release-followup.png) · [83 次应用 API 响应均为 200](first-chat/release-ui.json) | [11 次请求均为 200](first-chat/release-api.json) |
| [dev 4c54b55](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d) | [测试接入商](first-chat/dev-models.png) · [绑定](first-chat/dev-binding.png) · [首答](first-chat/dev-reply.png) · [刷新](first-chat/dev-reloaded.png) · [追问](first-chat/dev-followup.png) · [89 次应用 API 响应均为 200](first-chat/dev-ui.json) | [16 次请求均为 200](first-chat/dev-api.json) |

## 按新手路径复测

1. 本机加载 [Qwen2.5-0.5B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/blob/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf)。临时 HTTP 服务在 `127.0.0.1` 随机端口提供 `/v1/models` 和 `/v1/chat/completions`，使用进程随机生成的密钥。目录来自已加载模型，每轮回答都由 node-llama-cpp 在 CPU 上实时生成并流式返回。两版请求的实际模型 ID 均为 `qwen2.5-0.5b-instruct-q4_k_m`。
2. 通过各自真实登录页登录新建的本地临时用户。从左下角头像进入「设置」。
   - **v0.107.1** 进入「模型设置」→「主模型」更多操作 →「选择模型」→「LM Studio」。填临时密钥和本地服务的 `/v1` 地址，点击「保存配置并同步模型」，在「已同步模型」列表选择上述 ID，再点「设置为主模型」。确认「已更新默认主模型」及卡片上的 LM STUDIO 和模型 ID。
   - **dev** 进入「语言模型」→「添加接入商」，设名称「本地 Qwen」，使用 OpenAI (v1)，填本地服务地址和临时密钥。添加后自动进入详情，点「获取可用模型」并「保存」。重新打开接入商并「测试」，界面显示调用成功、78 tokens。进入「智能体」→「模型配置」→「主模型」，选中该接入商下的模型，界面自动提示「模型配置已保存」。辅助模型保持未配置。
3. 两版均回到主页，新建对话，点击输入区的「Agent」切换为「兼容 Chat」。输入「请只回复 OK」并发送。确认助手单独显示「OK」。刷新页面，仍看见首答。原会话输入「法国的首都是哪里？请只回答中文城市名。」并发送，助手单独显示「巴黎」。首轮与追问进入模型服务时分别为 1 和 3 条消息，均以 `stop` 结束。Playwright 检查渲染文本与推理输出一致，捕获到的页面异常为 0。
4. 追加核对输入区的「＋」。[正式版菜单](first-chat/release-composer.png)展示 Knowledge base，点击打开[知识库选择器](first-chat/release-knowledge.png)。[开发版同一菜单](first-chat/dev-composer.png)没有该项。仅核实入口。

## 独立 API 交叉验证

不用界面测试的数据库。另建临时用户和数据库，运行相同提交的 Fastify，完成登录与配置。正式版先同步目录再请求 `PUT /providers/lmstudio/select-model/llm`。开发版从空接入商和空绑定开始，添加、发现、保存、测试后请求 `PUT /language-models/bindings/main`。开发版测试操作单独生成「OK.」，共 78 tokens，首条对话另发一次推理请求。

两版都新建线程，经 `POST /proxy/chat/default` 发送普通文本，`agentEnabled` 为 `false`。解析 SSE，将 `text-delta` 合并后与本地模型原始输出逐字比对，结果为「OK」，有 `finishReason=stop` 和 `[DONE]`。从线程消息接口读回用户原文和助手回复。停止 Fastify 后用相同数据目录重新启动，重新登录并核对正式版 `assignments.llm.remoteModelId`、开发版 `main` 的接入商与模型 ID，以及两条完整消息。

## 复现环境与边界

- Node 26.13.1、pnpm 9.12.0、node-llama-cpp 3.22.4、Playwright 1.66.0、Chromium 156.0.8078.79，简体中文界面，1440 × 950。GGUF 文件 491400032 字节，SHA-256 为 `74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db`。加载时 llama.cpp 提示已覆盖一个 `</s>` 标记类型，两轮推理均正常结束。
- 实测对象为标签或开发分支的 Desktop Vite 渲染层与 Fastify 源码。正式版使用 Mira 内置 LM Studio 连接和本地兼容推理服务。范围不含 LM Studio 应用本体、分发安装包、Electron 原生层、Agent 工具执行、知识检索、外部接入商和生产账号。所有推理均在本机完成。
- 各自源码的 `.test-artifact/first-chat/` 下按次隔离账户目录、数据库、工作区和日志。初始化使用临时种子用户、JWT 密钥和语言模型设置密钥。凭据输入框已遮挡。证据只保留脱敏事件、脚本和截图。两份源码的 `git status --short` 均为空。

[公开证据的 SHA-256 校验清单](first-chat/SHA256SUMS)包括两版界面截图、API 与界面脱敏事件、原知识库和知屿的本地用例记录。
