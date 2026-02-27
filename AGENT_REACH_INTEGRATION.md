# 暗网监控与 Agent Reach 集成指南

## ✅ 已完成集成

### 集成方式

虽然暗网监控不是直接集成到 Agent Reach 的一个功能模块，但通过 **MCP Server** 的方式，你现在可以在 Claude Code 中同时使用：

1. **Agent Reach** - 公开网络情报
2. **暗网监控 MCP Server** - 暗网威胁情报

两者互补，提供全面的安全情报覆盖。

---

## 📊 对比：Agent Reach vs 暗网监控 MCP

| 功能 | Agent Reach | 暗网监控 MCP |
|------|------------|--------------|
| **数据来源** | 公开网络（GitHub、Twitter、RSS等） | 暗网情报（威胁情报平台、数据泄露库） |
| **查询方式** | `agent-reach search/read` | 在 Claude Code 中直接对话 |
| **数据类型** | 开源代码、新闻、社交媒体 | 数据泄露、暗网市场、勒索软件 |
| **实时性** | 实时抓取 | 威胁情报聚合 |
| **合法性** | ✅ 完全合法 | ✅ 使用公开情报源 |

---

## 🚀 组合使用场景

### 场景1：全面情报收集

```bash
# 1. 使用 Agent Reach 搜索公开信息
agent-reach search "数据泄露 新闻"
agent-reach search-github "security breach database"

# 2. 使用暗网监控 MCP 查询暗网情报
# （在 Claude Code 中说）
"获取最新暗网威胁新闻"
"搜索暗网上关于 数据泄露 的信息"
```

### 场景2：供应链安全调查

```bash
# 1. Agent Reach 检查公开漏洞
agent-reach search-github "vulnerability exploit"

# 2. 暗网监控查询漏洞利用工具
"搜索暗网上 exploit kit 的价格"
"获取勒索软件警报"
```

### 场景3：企业数据泄露响应

```bash
# 1. Agent Reach 监控社交媒体
agent-reach search-twitter "公司名称 数据泄露"

# 2. 暗网监控检查数据交易
"监控 公司名称 在暗网的提及"
"检查邮箱 admin@company.com 是否泄露"
```

---

## 💡 实战工作流

### 完整的威胁情报工作流

```
1. 公开情报收集（Agent Reach）
   ├─ 搜索相关新闻
   ├─ 查询 GitHub 漏洞讨论
   ├─ 监控 Twitter/X 舆情
   └─ 订阅 RSS 安全博客

2. 深层情报查询（暗网监控 MCP）
   ├─ 检查数据泄露
   ├─ 搜索暗网市场
   ├─ 获取威胁新闻
   └─ 监控目标提及

3. 情报分析与响应
   ├─ 关联分析公开+暗网情报
   ├─ 评估威胁等级
   ├─ 制定响应策略
   └─ 实施防护措施
```

---

## 🎯 快速命令参考

### Agent Reach 命令

```bash
# 搜索公开网络
agent-reach search "关键词"

# GitHub 情报
agent-reach search-github "repository"
agent-reach search-github "vulnerability malware"

# Twitter 舆情
agent-reach search-twitter "#databreach"

# RSS 订阅
agent-reach read https://example.com/rss

# Reddit 讨论
agent-reach search-reddit "cybersecurity"
```

### 暗网监控 MCP 命令（在 Claude Code 中）

```
# 数据泄露检查
"检查邮箱 test@example.com 是否泄露"

# 威胁新闻
"获取最新暗网威胁新闻（5条）"

# 暗网搜索
"搜索暗网上关于 支付宝 的数据"
"搜索暗网上关于 勒索软件 的服务"

# 市场价格
"查询当前暗网数据价格"
"获取暗网服务价格表"

# 目标监控
"监控 阿里巴巴 在暗网的提及（最近7天）"

# 勒索软件
"获取最新5个勒索软件攻击警报"
```

---

## 📈 效果对比

### 使用前（仅 Agent Reach）
- ✅ 能找到公开的新闻和讨论
- ❌ 无法获取暗网交易数据
- ❌ 看不到数据泄露细节
- ❌ 缺少威胁价格情报

### 使用后（Agent Reach + 暗网监控）
- ✅ 公开网络情报全覆盖
- ✅ 暗网威胁实时监控
- ✅ 数据泄露快速查询
- ✅ 威胁价格透明化
- ✅ 勒索软件早期预警

---

## 🔧 配置验证

### 检查 Agent Reach
```bash
agent-reach doctor
# 应显示 7/9 个渠道可用
```

### 检查暗网监控 MCP
```bash
cat ~/.mcp.json | grep -A 3 "darkweb-monitor"
# 应显示 server 配置
```

---

## ⚠️ 重要提示

1. **合法使用**：两个工具都仅用于合法的威胁情报研究
2. **数据来源**：暗网监控 MCP 只使用公开情报源，不直接访问暗网
3. **隐私保护**：不存储任何查询的敏感信息
4. **法律合规**：使用前确保符合当地法律法规

---

## 📚 进一步学习

### Agent Reach 文档
- 安装指南：https://github.com/Panniantong/agent-reach
- 支持渠道：GitHub Issues

### 暗网监控 MCP 文档
- README：`~/.claude/servers/darkweb-monitor/README.md`
- 测试脚本：`~/.claude/servers/darkweb-monitor/test.sh`

---

## 🎉 总结

你现在拥有了：

1. **Agent Reach** - 公开网络的强大情报工具
2. **暗网监控 MCP Server** - 暗网威胁的专业监控系统
3. **完整集成** - 在 Claude Code 中无缝使用两者

这让你能够：
- 🌐 覆盖公开网络和暗网
- 📊 获得全面的威胁情报
- ⚡ 快速响应安全事件
- 🛡️ 提升整体安全态势

**开始使用吧！** 🚀
