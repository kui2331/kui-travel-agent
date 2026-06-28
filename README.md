# 旅游规划 AI Agent

一个基于 **Spring AI + 阿里云百炼（DashScope）** 的旅游规划智能体后端。以 AI 大模型为核心，扮演资深旅游规划师，帮用户解决国内游、出境游、周边短途游的行程规划问题，支持多轮对话、本地知识库 RAG 问答、结构化报告输出、工具调用与自主规划智能体。

## 功能特性

- **多轮对话**：基于 Spring AI `ChatClient` + 对话记忆，按会话 ID 维持上下文（内存存储，重启清空）。
- **RAG 知识库问答**：内存向量库（`SimpleVectorStore`）加载本地旅游文档（国内 / 出境 / 周边篇），检索增强回答。
- **结构化报告**：一次对话生成结构化「旅行规划报告」（标题 + 行程建议列表）。
- **工具调用（Tool Calling）**：联网搜索、网页抓取、文件读写、资源下载、终端操作、PDF 生成等。
- **MCP 服务**：可选的图片搜索 MCP（默认关闭）。
- **ReAct 超级智能体**：基于 think-act 循环自主规划、调用工具完成复杂任务（`YuManus`）。

## 技术栈

- Java 21 + Spring Boot 3.4
- Spring AI 1.0.0-M6（+ Spring AI Alibaba / DashScope）
- 内存向量库 RAG（可选切换 PGVector / 云知识库）
- Tool Calling、MCP（Model Context Protocol）
- Jsoup（网页抓取）、iText（PDF 生成）、Knife4j（接口文档）

## 接口一览

服务端口 `8123`，上下文路径 `/api`。

| 接口 | 说明 |
|---|---|
| `GET /api/ai/love_app/chat/sync` | 同步对话 |
| `GET /api/ai/love_app/chat/sse` | SSE 流式对话 |
| `GET /api/ai/love_app/chat/rag` | 基于本地知识库的 RAG 问答 |
| `GET /api/ai/love_app/chat/report` | 结构化输出旅行规划报告 |
| `GET /api/ai/love_app/chat/tools` | 工具调用对话 |
| `GET /api/ai/manus/chat` | ReAct 超级智能体（SSE 流式） |
| `GET /api/health` | 健康检查 |

通用参数：`message`（用户输入）、`chatId`（会话 ID）。

接口文档：`http://localhost:8123/api/swagger-ui.html`

## 快速开始

### 1. 环境要求

- JDK 21、Maven 3.8+
- 一个有效的阿里云百炼（DashScope）API Key

### 2. 配置密钥

密钥通过环境变量或本地配置注入，**不要硬编码进代码**。两种方式任选其一：

**方式 A：环境变量**

```bash
export DASHSCOPE_API_KEY=你的key      # 必需（对话 + 嵌入模型）
export SEARCH_API_KEY=你的key         # 可选（联网搜索工具）
export PEXELS_API_KEY=你的key         # 可选（图片搜索 MCP）
```

**方式 B：本地配置文件**

在 `src/main/resources/` 下新建 `application-local.yml`（该文件已被 `.gitignore` 忽略，不会提交）：

```yaml
spring:
  ai:
    dashscope:
      api-key: 你的key
search-api:
  api-key: 你的key
```

> 项目已激活 `local` profile，会自动加载 `application-local.yml` 覆盖占位符。

### 3. 启动

```bash
mvn -DskipTests spring-boot:run
```

启动后测试：

```bash
curl "http://localhost:8123/api/ai/love_app/chat/sync?message=帮我规划一个3天的杭州行程&chatId=t1"
```

## 知识库说明

RAG 文档位于 `src/main/resources/document/`，按「XX篇.md」命名（如 `旅游常见问题和回答 - 国内篇.md`）。应用启动时自动加载并向量化入库。新增文档时保持「……XX篇.md」格式，文件名倒数第 3、2 个字会被提取为分类标签。

## 运行依赖

默认配置下**无需任何外部数据库**，对话记忆与向量库均在内存中运行，唯一硬依赖是 DashScope API（对话 + 嵌入）。MCP、PGVector、云知识库等为可选能力，默认关闭。

## 致谢

本项目基于 [程序员鱼皮 - AI 超级智能体项目](https://github.com/liyupi/yu-ai-agent) 改造而来，将业务主题从「恋爱顾问」调整为「旅游规划」，并对密钥管理做了外置处理。感谢原作者的开源教程。
