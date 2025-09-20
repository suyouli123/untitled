# Context7 MCP 服务设置指南

## 什么是 Context7？

Context7 是一个为 Claude Code 设计的增强型上下文管理服务，提供：
- 智能上下文检索
- 代码理解增强
- 项目结构分析
- 多模态内容处理

## 安装方法

### 1. 通过 Claude Desktop 配置

1. **打开 Claude Desktop 配置文件**：
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`

2. **添加 Context7 配置**：
```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@context7/mcp-server"],
      "env": {
        "CONTEXT7_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### 2. 通过本地安装

```bash
# 安装 Context7 MCP 服务器
npm install -g @context7/mcp-server

# 或在项目中安装
npm install --save-dev @context7/mcp-server
```

### 3. 通过 Docker 运行

```bash
docker run -d --name context7-mcp \
  -v /path/to/your/project:/workspace \
  context7/mcp-server:latest
```

## 配置选项

### 环境变量

- `CONTEXT7_API_KEY`: Context7 API 密钥
- `CONTEXT7_MODEL`: 使用的模型（默认：gpt-4）
- `CONTEXT7_MAX_TOKENS`: 最大令牌数（默认：4000）
- `CONTEXT7_TEMPERATURE`: 温度参数（默认：0.7）

### 高级配置

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@context7/mcp-server"],
      "env": {
        "CONTEXT7_API_KEY": "your-api-key",
        "CONTEXT7_MODEL": "gpt-4-turbo",
        "CONTEXT7_MAX_TOKENS": "8000",
        "CONTEXT7_TEMPERATURE": "0.5",
        "CONTEXT7_WORKSPACE": "/path/to/workspace"
      }
    }
  }
}
```

## 验证安装

### 1. 重启 Claude Desktop

保存配置文件后，重启 Claude Desktop 应用。

### 2. 检查服务状态

在 Claude Code 中运行：
```bash
/mcp list
```

你应该能看到 context7 服务在列表中。

### 3. 测试功能

```bash
/context7 search "function definitions"
/context7 analyze "project structure"
/context7 summarize "main features"
```

## 使用示例

### 搜索代码
```bash
/context7 search "Three.js scene setup"
```

### 分析项目
```bash
/context7 analyze "car physics implementation"
```

### 生成文档
```bash
/context7 generate "API documentation"
```

### 代码重构建议
```bash
/context7 refactor "optimize performance"
```

## 故障排除

### 1. 服务未启动

检查 Claude Desktop 配置文件语法是否正确。

### 2. 权限问题

确保你有访问项目目录的权限。

### 3. 网络问题

检查防火墙和网络连接。

### 4. API 密钥问题

确认 Context7 API 密钥有效。

## 支持的工具

Context7 MCP 服务提供以下工具：

- `context7_search`: 搜索代码和文档
- `context7_analyze`: 分析代码结构
- `context7_summarize`: 生成摘要
- `context7_generate`: 生成代码和文档
- `context7_refactor`: 重构建议
- `context7_debug`: 调试辅助

## 获取帮助

如果遇到问题，请访问：
- Context7 官方文档
- Claude Code 社区
- MCP 服务器文档

## 更新维护

定期更新 Context7 MCP 服务器：
```bash
npm update -g @context7/mcp-server
```

---

*注意：Context7 MCP 服务器可能还在开发中，请以官方文档为准。*