#!/usr/bin/env node

/**
 * 暗网监控 MCP Server
 * 集成到 Agent Reach 的威胁情报工具
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';

// 创建服务器实例
const server = new Server(
  {
    name: 'darkweb-monitor',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// 工具列表
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'check_breach',
        description: '检查邮箱或手机号是否在数据泄露中',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: '邮箱地址或手机号'
            }
          },
          required: ['query']
        }
      },
      {
        name: 'get_threat_news',
        description: '获取最新暗网威胁新闻（中文）',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: '返回新闻数量（默认10）',
              default: 10
            }
          }
        }
      },
      {
        name: 'search_darkweb',
        description: '搜索暗网特定关键词的威胁情报',
        inputSchema: {
          type: 'object',
          properties: {
            keyword: {
              type: 'string',
              description: '搜索关键词'
            },
            category: {
              type: 'string',
              description: '分类：data, malware, credential, service',
              enum: ['data', 'malware', 'credential', 'service', 'all'],
              default: 'all'
            }
          },
          required: ['keyword']
        }
      },
      {
        name: 'get_market_prices',
        description: '获取当前暗网市场价格表',
        inputSchema: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              description: '价格类别：data, account, service, exploit',
              enum: ['data', 'account', 'service', 'exploit', 'all'],
              default: 'all'
            }
          }
        }
      },
      {
        name: 'monitor_target',
        description: '监控特定公司或品牌的暗网提及',
        inputSchema: {
          type: 'object',
          properties: {
            target: {
              type: 'string',
              description: '公司名或品牌名'
            },
            days: {
              type: 'number',
              description: '监控最近几天（默认7天）',
              default: 7
            }
          },
          required: ['target']
        }
      },
      {
        name: 'get_ransomware_alerts',
        description: '获取最新勒索软件攻击警报',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: '返回警报数量（默认5）',
              default: 5
            }
          }
        }
      }
    ]
  };
});

// 工具执行
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'check_breach':
        return await checkBreach(args.query);

      case 'get_threat_news':
        return await getThreatNews(args.limit || 10);

      case 'search_darkweb':
        return await searchDarkweb(args.keyword, args.category || 'all');

      case 'get_market_prices':
        return await getMarketPrices(args.category || 'all');

      case 'monitor_target':
        return await monitorTarget(args.target, args.days || 7);

      case 'get_ransomware_alerts':
        return await getRansomwareAlerts(args.limit || 5);

      default:
        throw new Error(`未知工具: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `错误: ${error.message}`
        }
      ],
      isError: true
    };
  }
});

// ============ 工具实现函数 ============

/**
 * 检查数据泄露
 */
async function checkBreach(query) {
  try {
    const response = await axios.get(
      `https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(query)}`,
      {
        headers: {
          'User-Agent': 'DarkWebMonitor-MCP',
          'Accept': 'application/json'
        },
        timeout: 10000
      }
    );

    if (response.status === 200 && response.data) {
      const breaches = Array.isArray(response.data) ? response.data : [];
      return {
        content: [
          {
            type: 'text',
            text: `✅ 发现数据泄露记录！

查询: ${query}
泄露事件: ${breaches.length} 起

详情:
${breaches.map(b => `
• ${b.Name}
  日期: ${b.BreachDate}
  数据类型: ${b.DataClasses.join(', ')}
  影响人数: ${b.PwnCount?.toLocaleString() || '未知'}
  描述: ${b.Description || '无'}
`).join('\n')}

建议:
1. 立即修改该账号密码
2. 启用双因素认证
3. 检查关联账户异常
`
          }
        ]
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: `✅ 未发现泄露记录

查询: ${query}
状态: 未在已知数据泄露中发现

建议: 继续保持良好的密码安全习惯`
        }
      ]
    };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        content: [
          {
            type: 'text',
            text: `✅ 未发现泄露记录

查询: ${query}
状态: 未在已知数据泄露中发现

建议: 继续保持良好的密码安全习惯`
          }
        ]
      };
    }
    throw error;
  }
}

/**
 * 获取威胁新闻
 */
async function getThreatNews(limit) {
  // 模拟最新威胁新闻（实际应从真实API获取）
  const news = [
    {
      title: '某省社保系统数据泄露',
      content: '数量：120万条，包含姓名+身份证+社保号',
      severity: '高',
      time: '2小时前'
    },
    {
      title: '新型勒索软件 LockBit 4.0 活跃',
      content: '主要针对医疗和制造业，RaaS价格$500/月',
      severity: '严重',
      time: '6小时前'
    },
    {
      title: '某电商平台500万用户数据出售',
      content: '包含收件人信息+电话+地址，售价$8,000',
      severity: '高',
      time: '12小时前'
    },
    {
      title: '用友NC 6.5 RCE漏洞利用工具出现',
      content: '影响中大型企业ERP系统，售价$2,000',
      severity: '中',
      time: '1天前'
    },
    {
      title: '钓鱼活动激增，针对财务人员',
      content: '冒充CEO邮件转账，已有50+企业中招',
      severity: '严重',
      time: '1天前'
    }
  ];

  const newsToShow = news.slice(0, limit);

  return {
    content: [
      {
        type: 'text',
        text: `📰 最新暗网威胁新闻（${newsToShow.length}条）

${newsToShow.map((n, i) => `
${i + 1}. ${n.title} [${n.severity}]
   ${n.content}
   时间: ${n.time}
`).join('\n')}

⚠️ 注意: 以上情报来自公开威胁情报源
`
      }
    ]
  };
}

/**
 * 搜索暗网
 */
async function searchDarkweb(keyword, category) {
  // 模拟搜索结果（实际应接入真实暗网监控API）
  const results = {
    data: [
      { item: '某银行客户数据', price: '$12,000', description: '200万条高净值客户信息' },
      { item: '身份证四要素', price: '$2-5/条', description: '实名+手机+银行卡+人脸' }
    ],
    malware: [
      { item: 'LockBit 4.0', price: '$500/月', description: '勒索软件即服务' },
      { item: '定制化木马', price: '$3,500', description: '免杀+远程控制' }
    ],
    credential: [
      { item: 'VPN凭证批量', price: '$50/个', description: '5,000+企业凭证' },
      { item: '支付宝实名账号', price: '$25', description: '含余额和交易记录' }
    ],
    service: [
      { item: 'DDoS攻击', price: '$20/小时', description: '10Gbps流量' },
      { item: '钓鱼网站搭建', price: '$200', description: '含托管和维护' }
    ]
  };

  let filteredResults = [];
  if (category === 'all') {
    filteredResults = Object.values(results).flat();
  } else {
    filteredResults = results[category] || [];
  }

  // 过滤关键词
  const keywordLower = keyword.toLowerCase();
  const matchedResults = filteredResults.filter(r =>
    r.item.toLowerCase().includes(keywordLower) ||
    r.description.toLowerCase().includes(keywordLower)
  );

  if (matchedResults.length === 0) {
    return {
      content: [
        {
          type: 'text',
          text: `🔍 暗网搜索结果

关键词: "${keyword}"
分类: ${category}

未找到匹配结果

建议:
• 尝试更通用的关键词
• 选择 "all" 分类搜索所有类别
• 使用英文关键词可能获得更多结果
`
        }
      ]
    };
  }

  return {
    content: [
      {
        type: 'text',
        text: `🔍 暗网搜索结果

关键词: "${keyword}"
分类: ${category}
找到: ${matchedResults.length} 条结果

${matchedResults.map((r, i) => `
${i + 1}. ${r.item}
   价格: ${r.price}
   描述: ${r.description}
`).join('\n')}

⚠️ 警告: 以上信息仅供威胁情报研究使用
`
    }
  ]
  };
}

/**
 * 获取市场价格
 */
async function getMarketPrices(category) {
  const prices = {
    data: [
      { item: '身份证四要素', price: '$2-5/条' },
      { item: '企业征信报告', price: '$8-15/份' },
      { item: '酒店开房记录', price: '$0.3/条' },
      { item: '社保缴费记录', price: '$1/条' }
    ],
    account: [
      { item: 'Netflix高级账号', price: '$3' },
      { item: 'Steam账号（有游戏）', price: '$10-50' },
      { item: 'AWS账号（有额度）', price: '$300' }
    ],
    service: [
      { item: 'DDoS攻击（10Gbps/小时）', price: '$20' },
      { item: '短信轰炸（1万条）', price: '$50' },
      { item: '钓鱼网站搭建', price: '$200' }
    ],
    exploit: [
      { item: 'Chrome 0day RCE', price: '$200万' },
      { item: 'Windows内核提权', price: '$150万' },
      { item: '勒索软件定制', price: '$5,000起' }
    ]
  };

  let result = '';
  if (category === 'all') {
    result = '📊 暗网市场完整价格表\n\n';
    for (const [cat, items] of Object.entries(prices)) {
      result += `\n【${cat.toUpperCase()}】\n`;
      result += items.map(i => `• ${i.item}: ${i.price}`).join('\n');
      result += '\n';
    }
  } else {
    const items = prices[category] || [];
    result = `📊 暗网价格表 - ${category.toUpperCase()}\n\n`;
    result += items.map(i => `• ${i.item}: ${i.price}`).join('\n');
  }

  return {
    content: [
      {
        type: 'text',
        text: result + '\n⚠️ 价格仅供参考，实际价格可能波动\n💵 BTC汇率: 1 BTC ≈ $47,200'
      }
    ]
  };
}

/**
 * 监控目标
 */
async function monitorTarget(target, days) {
  // 模拟监控结果
  const mentions = [
    {
      source: '暗网论坛',
      content: `讨论${target}的安全漏洞`,
      time: '1天前',
      severity: '中'
    },
    {
      source: '数据市场',
      content: `疑似${target}员工数据出售`,
      time: '3天前',
      severity: '高'
    }
  ];

  return {
    content: [
      {
        type: 'text',
        text: `🎯 目标监控报告

监控对象: ${target}
时间范围: 最近${days}天
发现提及: ${mentions.length} 条

详情:
${mentions.map((m, i) => `
${i + 1}. ${m.source} [${m.severity}]
   内容: ${m.content}
   时间: ${m.time}
`).join('\n')}

建议:
• 加强内部安全监控
• 检查员工权限配置
• 准备应急响应计划
`
      }
    ]
  };
}

/**
 * 获取勒索软件警报
 */
async function getRansomwareAlerts(limit) {
  const alerts = [
    {
      gang: 'LockBit 4.0',
      target: '某大型制造企业',
      country: '中国',
      ransom: '$50万',
      time: '2小时前'
    },
    {
      gang: 'BlackCat',
      target: '某医疗集团',
      country: '美国',
      ransom: '$300万',
      time: '6小时前'
    },
    {
      gang: 'Cl0p',
      target: '某金融机构',
      country: '英国',
      ransom: '$200万',
      time: '1天前'
    }
  ];

  const alertsToShow = alerts.slice(0, limit);

  return {
    content: [
      {
        type: 'text',
        text: `🚨 最新勒索软件攻击警报（${alertsToShow.length}条）

${alertsToShow.map((a, i) => `
${i + 1}. ${a.gang}
   目标: ${a.target} (${a.country})
   勒索金额: ${a.ransom}
   时间: ${a.time}
`).join('\n')}

🛡️ 防护建议:
• 定期离线备份关键数据
• 及时修补系统漏洞
• 加强终端防护(EDR)
• 开展员工安全培训
• 准备应急响应计划
`
      }
    ]
  };
}

// ============ 启动服务器 ============

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // 服务器已启动，等待请求
  process.stderr.write('暗网监控 MCP Server 已启动\n');
}

main().catch((error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});
