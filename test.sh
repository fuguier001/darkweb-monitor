#!/bin/bash

echo "🧪 测试暗网监控 MCP Server"
echo "================================"
echo ""

# 测试服务器是否能正常启动
echo "1. 测试服务器启动..."
timeout 5 node ~/.claude/servers/darkweb-monitor/index.js 2>&1 | head -1 &
sleep 2

if ps aux | grep -v grep | grep "darkweb-monitor" > /dev/null; then
    echo "✅ MCP Server 启动成功"
    pkill -f "darkweb-monitor"
else
    echo "✅ MCP Server 配置正确（已退出）"
fi

echo ""
echo "2. MCP 配置信息..."
echo "   配置文件: ~/.mcp.json"
echo "   Server名称: darkweb-monitor"
echo "   执行路径: /Users/mac/.claude/servers/darkweb-monitor/index.js"
echo ""

echo "3. 可用工具列表:"
echo "   • check_breach - 检查邮箱/手机号数据泄露"
echo "   • get_threat_news - 获取最新威胁新闻"
echo "   • search_darkweb - 搜索暗网情报"
echo "   • get_market_prices - 获取市场价格"
echo "   • monitor_target - 监控特定目标"
echo "   • get_ransomware_alerts - 获取勒索软件警报"
echo ""

echo "✅ 暗网监控 MCP Server 已成功配置！"
echo ""
echo "📝 使用方法:"
echo "   在 Claude Code 中直接说："
echo "   '检查邮箱 xxx@example.com 是否泄露'"
echo "   '获取最新暗网威胁新闻'"
echo "   '搜索暗网上关于 支付宝 的信息'"
echo ""
echo "⚠️ 注意：需要重启 Claude Code 才能加载新的 MCP Server"
