// 期货复盘分析助手 - 主应用逻辑

// ==================== 全局状态 ====================
const state = {
    currentStep: 0,
    totalSteps: 10,
    reviewData: {},
    history: [],
    apiConfig: {
        provider: '',
        apiKey: '',
        apiUrl: ''
    }
};

// ==================== 问题配置 ====================
const questions = [
    {
        id: 'basic_info',
        title: '基本信息',
        description: '请填写本次复盘的基本信息',
        fields: [
            {
                id: 'review_date',
                label: '复盘日期',
                type: 'date',
                required: true,
                default: new Date().toISOString().split('T')[0]
            },
            {
                id: 'reviewer',
                label: '复盘人',
                type: 'text',
                required: true,
                default: 'Michael'
            },
            {
                id: 'contract_code',
                label: '合约代码',
                type: 'text',
                placeholder: '例如: cu2607, rb2607',
                required: true
            },
            {
                id: 'contract_name',
                label: '合约名称',
                type: 'text',
                placeholder: '例如: 沪铜2607, 螺纹钢2607',
                required: false
            }
        ]
    },
    {
        id: 'market_data',
        title: '行情数据',
        description: '输入当日行情数据，可选择自动获取或手动输入',
        fields: [
            {
                id: 'data_source',
                label: '数据来源',
                type: 'select',
                options: ['手动输入', 'API获取'],
                default: '手动输入'
            }
        ],
        hasApiFetch: true,
        marketDataFields: [
            { id: 'open_price', label: '开盘价', placeholder: '例如: 104060' },
            { id: 'high_price', label: '最高价', placeholder: '例如: 105660' },
            { id: 'low_price', label: '最低价', placeholder: '例如: 104010' },
            { id: 'close_price', label: '收盘价', placeholder: '例如: 105330' },
            { id: 'settle_price', label: '结算价', placeholder: '例如: 105000' },
            { id: 'volume', label: '成交量', placeholder: '例如: 59790' },
            { id: 'open_interest', label: '持仓量', placeholder: '例如: 125000' },
            { id: 'change_pct', label: '涨跌幅(%)', placeholder: '例如: 1.67' }
        ]
    },
    {
        id: 'market_overview',
        title: '市场概况',
        description: '描述当日市场的整体表现和主要影响因素',
        fields: [
            {
                id: 'market_trend',
                label: '市场整体趋势',
                type: 'select',
                options: ['强势上涨', '震荡上涨', '横盘震荡', '震荡下跌', '强势下跌'],
                required: true
            },
            {
                id: 'volume_change',
                label: '成交量变化',
                type: 'select',
                options: ['显著放量', '温和放量', '基本持平', '温和缩量', '显著缩量'],
                required: true
            },
            {
                id: 'oi_change',
                label: '持仓量变化',
                type: 'select',
                options: ['大幅增仓', '小幅增仓', '基本持平', '小幅减仓', '大幅减仓'],
                required: true
            },
            {
                id: 'market_sentiment',
                label: '市场情绪',
                type: 'select',
                options: ['极度乐观', '偏乐观', '中性', '偏悲观', '极度悲观'],
                required: true
            }
        ]
    },
    {
        id: 'trend_analysis',
        title: '走势特征分析',
        description: '分析当日价格走势的主要特征',
        fields: [
            {
                id: 'intraday_pattern',
                label: '日内走势形态',
                type: 'select',
                options: ['单边上涨', '单边下跌', 'V型反转', '倒V型', '震荡上行', '震荡下行', '横盘整理'],
                required: true
            },
            {
                id: 'key_levels',
                label: '关键价位',
                type: 'textarea',
                placeholder: '列出当日的重要支撑位和压力位，例如:\n支撑位: 104000, 103500\n压力位: 106000, 107000',
                required: false
            },
            {
                id: 'breakthrough_points',
                label: '突破情况',
                type: 'textarea',
                placeholder: '描述当日是否有重要技术位突破，突破后的表现如何',
                required: false
            }
        ]
    },
    {
        id: 'technical_analysis',
        title: '技术分析',
        description: '基于三重滤网系统等技术指标进行分析',
        fields: [
            {
                id: 'weekly_trend',
                label: '周线趋势判断',
                type: 'select',
                options: ['上升趋势', '下降趋势', '无明确趋势'],
                required: true
            },
            {
                id: 'daily_trend',
                label: '日线趋势判断',
                type: 'select',
                options: ['上升趋势', '下降趋势', '无明确趋势'],
                required: true
            },
            {
                id: 'macd_status',
                label: 'MACD状态',
                type: 'select',
                options: ['金叉向上', '死叉向下', '零轴上方运行', '零轴下方运行', '柱状图收敛', '柱状图发散'],
                required: true
            },
            {
                id: 'stochastic_status',
                label: '随机指标状态',
                type: 'select',
                options: ['超买区(>80)', '超卖区(<20)', '金叉', '死叉', '中性区域'],
                required: true
            },
            {
                id: 'support_resistance',
                label: '支撑压力位分析',
                type: 'textarea',
                placeholder: '基于技术指标分析的关键支撑和压力位',
                required: false
            }
        ]
    },
    {
        id: 'fundamental_analysis',
        title: '基本面分析',
        description: '分析影响价格的基本面因素',
        fields: [
            {
                id: 'major_news',
                label: '重要新闻/事件',
                type: 'textarea',
                placeholder: '记录当日影响市场的重要新闻、政策或事件',
                required: false
            },
            {
                id: 'supply_demand',
                label: '供需情况',
                type: 'textarea',
                placeholder: '描述当前的供需状况，库存变化等',
                required: false
            },
            {
                id: 'related_markets',
                label: '相关市场表现',
                type: 'textarea',
                placeholder: '外盘、相关商品、股市等的表现',
                required: false
            }
        ]
    },
    {
        id: 'capital_flow',
        title: '资金流向分析',
        description: '分析主力资金动向和市场参与者行为',
        fields: [
            {
                id: 'main_force_action',
                label: '主力行为',
                type: 'select',
                options: ['主动增仓', '被动增仓', '主动减仓', '被动减仓', '多空平衡'],
                required: true
            },
            {
                id: 'capital_flow_desc',
                label: '资金流向描述',
                type: 'textarea',
                placeholder: '详细描述资金流入流出情况，多头和空头的力量对比',
                required: false
            }
        ]
    },
    {
        id: 'trade_review',
        title: '交易回顾',
        description: '回顾当日的交易决策和执行情况',
        fields: [
            {
                id: 'trade_count',
                label: '交易次数',
                type: 'number',
                placeholder: '0',
                required: true
            },
            {
                id: 'profit_trades',
                label: '盈利次数',
                type: 'number',
                placeholder: '0',
                required: false
            },
            {
                id: 'loss_trades',
                label: '亏损次数',
                type: 'number',
                placeholder: '0',
                required: false
            },
            {
                id: 'total_pnl',
                label: '总盈亏',
                type: 'text',
                placeholder: '例如: +15000 或 -8000',
                required: false
            },
            {
                id: 'trade_details',
                label: '交易详情',
                type: 'textarea',
                placeholder: '记录每笔交易的入场点、出场点、原因和结果',
                required: false
            },
            {
                id: 'trade_mistakes',
                label: '交易失误',
                type: 'textarea',
                placeholder: '记录今日交易中的错误和需要改进的地方',
                required: false
            }
        ]
    },
    {
        id: 'strategy_validation',
        title: '策略验证',
        description: '验证交易策略的有效性',
        fields: [
            {
                id: 'strategy_followed',
                label: '是否严格执行策略',
                type: 'select',
                options: ['完全执行', '基本执行', '部分执行', '未执行'],
                required: true
            },
            {
                id: 'strategy_effectiveness',
                label: '策略有效性评分',
                type: 'rating',
                max: 5,
                required: true
            },
            {
                id: 'strategy_improvements',
                label: '策略改进建议',
                type: 'textarea',
                placeholder: '基于今日表现，对策略的改进建议',
                required: false
            }
        ]
    },
    {
        id: 'tomorrow_plan',
        title: '明日计划',
        description: '制定下一个交易日的计划',
        fields: [
            {
                id: 'market_outlook',
                label: '市场展望',
                type: 'select',
                options: ['看多', '看空', '看震荡', '观望'],
                required: true
            },
            {
                id: 'key_focus',
                label: '重点关注',
                type: 'textarea',
                placeholder: '明日需要重点关注的技术位、时间点或事件',
                required: false
            },
            {
                id: 'trade_plan',
                label: '交易计划',
                type: 'textarea',
                placeholder: '明日的具体交易计划，包括入场条件、止损止盈设置等',
                required: false
            },
            {
                id: 'risk_control',
                label: '风险控制',
                type: 'textarea',
                placeholder: '明日的风险控制措施',
                required: false
            }
        ]
    }
];

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    loadHistory();
    loadApiConfig();
    updateProgress();
});

// ==================== 页面导航 ====================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function startReview() {
    state.currentStep = 0;
    state.reviewData = {};
    showScreen('review-screen');
    renderQuestion();
}

function goHome() {
    showScreen('welcome-screen');
}

function showHistory() {
    renderHistory();
    showScreen('history-screen');
}

// ==================== 问题渲染 ====================
function renderQuestion() {
    const question = questions[state.currentStep];
    const questionCard = document.getElementById('question-card');
    
    let html = `<h3>${question.title}</h3>`;
    html += `<p>${question.description}</p>`;
    
    // 渲染普通字段
    question.fields.forEach(field => {
        html += renderField(field);
    });
    
    // 如果有行情数据获取功能
    if (question.hasApiFetch) {
        html += renderApiFetchSection();
        html += renderMarketDataFields(question.marketDataFields);
    }
    
    questionCard.innerHTML = html;
    
    // 绑定事件
    bindFieldEvents();
    
    // 更新进度
    updateProgress();
}

function renderField(field) {
    let html = '<div class="form-group">';
    html += `<label>${field.label}${field.required ? ' *' : ''}</label>`;
    
    switch(field.type) {
        case 'text':
            html += `<input type="text" id="${field.id}" placeholder="${field.placeholder || ''}" value="${field.default || ''}">`;
            break;
        case 'number':
            html += `<input type="number" id="${field.id}" placeholder="${field.placeholder || ''}" value="${field.default || ''}">`;
            break;
        case 'date':
            html += `<input type="date" id="${field.id}" value="${field.default || ''}">`;
            break;
        case 'textarea':
            html += `<textarea id="${field.id}" placeholder="${field.placeholder || ''}">${field.default || ''}</textarea>`;
            break;
        case 'select':
            html += `<select id="${field.id}">`;
            html += '<option value="">请选择</option>';
            field.options.forEach(option => {
                const selected = field.default === option ? 'selected' : '';
                html += `<option value="${option}" ${selected}>${option}</option>`;
            });
            html += '</select>';
            break;
        case 'rating':
            html += '<div class="rating-selector">';
            for(let i = 1; i <= field.max; i++) {
                html += `<div class="rating-option" data-value="${i}" data-field="${field.id}">${i}</div>`;
            }
            html += '</div>';
            html += `<input type="hidden" id="${field.id}" value="">`;
            break;
    }
    
    if(field.placeholder && field.type !== 'textarea') {
        html += `<small>${field.placeholder}</small>`;
    }
    
    html += '</div>';
    return html;
}

function renderApiFetchSection() {
    return `
        <div class="api-fetch-section">
            <h4>API 数据获取</h4>
            <div class="api-fetch-controls">
                <input type="text" id="api_contract_input" placeholder="输入合约代码，如: cu2607">
                <button class="btn btn-secondary" onclick="fetchMarketData()">获取数据</button>
                <button class="btn btn-outline" onclick="showApiModal()">配置API</button>
            </div>
            <div id="api-status" style="margin-top: 10px; color: #666;"></div>
        </div>
    `;
}

function renderMarketDataFields(fields) {
    let html = '<div class="market-data-grid">';
    fields.forEach(field => {
        html += `
            <div class="market-data-item">
                <label>${field.label}</label>
                <input type="text" id="${field.id}" placeholder="${field.placeholder}">
            </div>
        `;
    });
    html += '</div>';
    return html;
}

// ==================== 事件绑定 ====================
function bindFieldEvents() {
    // 评分选择器
    document.querySelectorAll('.rating-option').forEach(option => {
        option.addEventListener('click', function() {
            const fieldId = this.dataset.field;
            const value = this.dataset.value;
            
            // 更新选中状态
            document.querySelectorAll(`.rating-option[data-field="${fieldId}"]`).forEach(opt => {
                opt.classList.remove('selected');
            });
            this.classList.add('selected');
            
            // 更新隐藏字段
            document.getElementById(fieldId).value = value;
        });
    });
    
    // 加载已保存的数据
    loadCurrentStepData();
}

// ==================== 数据收集 ====================
function collectStepData() {
    const question = questions[state.currentStep];
    
    question.fields.forEach(field => {
        const element = document.getElementById(field.id);
        if(element) {
            state.reviewData[field.id] = element.value;
        }
    });
    
    // 收集行情数据字段
    if(question.marketDataFields) {
        question.marketDataFields.forEach(field => {
            const element = document.getElementById(field.id);
            if(element) {
                state.reviewData[field.id] = element.value;
            }
        });
    }
}

function loadCurrentStepData() {
    const question = questions[state.currentStep];
    
    question.fields.forEach(field => {
        const element = document.getElementById(field.id);
        if(element && state.reviewData[field.id]) {
            element.value = state.reviewData[field.id];
            
            // 如果是评分字段，更新选中状态
            if(field.type === 'rating') {
                document.querySelectorAll(`.rating-option[data-field="${field.id}"]`).forEach(opt => {
                    opt.classList.remove('selected');
                    if(opt.dataset.value === state.reviewData[field.id]) {
                        opt.classList.add('selected');
                    }
                });
            }
        }
    });
    
    // 加载行情数据
    if(question.marketDataFields) {
        question.marketDataFields.forEach(field => {
            const element = document.getElementById(field.id);
            if(element && state.reviewData[field.id]) {
                element.value = state.reviewData[field.id];
            }
        });
    }
}

// ==================== 导航控制 ====================
function nextQuestion() {
    // 收集当前步骤数据
    collectStepData();
    
    // 验证必填字段
    if(!validateCurrentStep()) {
        return;
    }
    
    if(state.currentStep < questions.length - 1) {
        state.currentStep++;
        renderQuestion();
    } else {
        // 完成所有问题
        completeReview();
    }
    
    updateNavigationButtons();
}

function prevQuestion() {
    collectStepData();
    
    if(state.currentStep > 0) {
        state.currentStep--;
        renderQuestion();
    }
    
    updateNavigationButtons();
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    prevBtn.disabled = state.currentStep === 0;
    
    if(state.currentStep === questions.length - 1) {
        nextBtn.textContent = '完成复盘';
    } else {
        nextBtn.textContent = '下一步';
    }
}

function updateProgress() {
    const progressFill = document.getElementById('progress-fill');
    const progressStep = document.getElementById('progress-step');
    const progressTotal = document.getElementById('progress-total');
    
    const percentage = ((state.currentStep + 1) / questions.length) * 100;
    progressFill.style.width = percentage + '%';
    
    progressStep.textContent = `第 ${state.currentStep + 1} 步`;
    progressTotal.textContent = `共 ${questions.length} 步`;
}

function validateCurrentStep() {
    const question = questions[state.currentStep];
    let isValid = true;
    let missingFields = [];
    
    question.fields.forEach(field => {
        if(field.required) {
            const element = document.getElementById(field.id);
            if(!element || !element.value.trim()) {
                isValid = false;
                missingFields.push(field.label);
                if(element) {
                    element.style.borderColor = '#ff4444';
                }
            } else if(element) {
                element.style.borderColor = '#e0e0e0';
            }
        }
    });
    
    if(!isValid) {
        alert('请填写以下必填项：\n' + missingFields.join('\n'));
    }
    
    return isValid;
}

// ==================== 完成复盘 ====================
function completeReview() {
    // 生成Markdown
    const markdown = generateMarkdown();
    state.reviewData.markdown = markdown;
    
    // 保存到历史记录
    saveToHistory();
    
    // 显示完成页面
    showScreen('complete-screen');
}

function generateMarkdown() {
    const data = state.reviewData;
    
    let md = `# 期货复盘记录

## 基本信息

- **复盘日期**: ${data.review_date || ''}
- **复盘人**: ${data.reviewer || ''}
- **合约代码**: ${data.contract_code || ''}
- **合约名称**: ${data.contract_name || '未填写'}

## 行情数据

| 指标 | 数值 |
|------|------|
| 开盘价 | ${data.open_price || '-'} |
| 最高价 | ${data.high_price || '-'} |
| 最低价 | ${data.low_price || '-'} |
| 收盘价 | ${data.close_price || '-'} |
| 结算价 | ${data.settle_price || '-'} |
| 成交量 | ${data.volume || '-'} |
| 持仓量 | ${data.open_interest || '-'} |
| 涨跌幅 | ${data.change_pct || '-'}% |

## 市场概况

- **市场整体趋势**: ${data.market_trend || '-'}
- **成交量变化**: ${data.volume_change || '-'}
- **持仓量变化**: ${data.oi_change || '-'}
- **市场情绪**: ${data.market_sentiment || '-'}

## 走势特征分析

- **日内走势形态**: ${data.intraday_pattern || '-'}

### 关键价位

\`\`\`
${data.key_levels || '未填写'}
\`\`\`

### 突破情况

${data.breakthrough_points || '未填写'}

## 技术分析

### 三重滤网系统

- **周线趋势**: ${data.weekly_trend || '-'}
- **日线趋势**: ${data.daily_trend || '-'}

### 技术指标

- **MACD状态**: ${data.macd_status || '-'}
- **随机指标状态**: ${data.stochastic_status || '-'}

### 支撑压力位分析

${data.support_resistance || '未填写'}

## 基本面分析

### 重要新闻/事件

${data.major_news || '无'}

### 供需情况

${data.supply_demand || '未填写'}

### 相关市场表现

${data.related_markets || '未填写'}

## 资金流向分析

- **主力行为**: ${data.main_force_action || '-'}

### 资金流向描述

${data.capital_flow_desc || '未填写'}

## 交易回顾

- **交易次数**: ${data.trade_count || 0}
- **盈利次数**: ${data.profit_trades || 0}
- **亏损次数**: ${data.loss_trades || 0}
- **总盈亏**: ${data.total_pnl || '未统计'}

### 交易详情

${data.trade_details || '未记录'}

### 交易失误

${data.trade_mistakes || '无'}

## 策略验证

- **策略执行情况**: ${data.strategy_followed || '-'}
- **策略有效性评分**: ${data.strategy_effectiveness || '-'} / 5

### 策略改进建议

${data.strategy_improvements || '暂无'}

## 明日计划

- **市场展望**: ${data.market_outlook || '-'}

### 重点关注

${data.key_focus || '未填写'}

### 交易计划

${data.trade_plan || '未制定'}

### 风险控制

${data.risk_control || '未设置'}

---

*本报告由期货复盘分析助手自动生成*
`;

    return md;
}

// ==================== 文件下载 ====================
function downloadMarkdown() {
    const markdown = state.reviewData.markdown;
    const filename = `复盘记录-${state.reviewData.review_date || new Date().toISOString().split('T')[0]}.md`;
    
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function previewMarkdown() {
    const previewContainer = document.getElementById('preview-container');
    const previewElement = document.getElementById('markdown-preview');
    
    previewElement.textContent = state.reviewData.markdown;
    previewContainer.style.display = 'block';
    
    // 滚动到预览区域
    previewContainer.scrollIntoView({ behavior: 'smooth' });
}

function startNewReview() {
    if(confirm('确定要开始新的复盘吗？当前数据将被清空。')) {
        startReview();
    }
}

// ==================== 历史记录 ====================
function saveToHistory() {
    const record = {
        id: Date.now(),
        date: state.reviewData.review_date,
        contract: state.reviewData.contract_code,
        reviewer: state.reviewData.reviewer,
        data: { ...state.reviewData },
        createdAt: new Date().toISOString()
    };
    
    state.history.unshift(record);
    
    // 只保留最近50条记录
    if(state.history.length > 50) {
        state.history = state.history.slice(0, 50);
    }
    
    localStorage.setItem('futures_review_history', JSON.stringify(state.history));
}

function loadHistory() {
    const saved = localStorage.getItem('futures_review_history');
    if(saved) {
        state.history = JSON.parse(saved);
    }
}

function renderHistory() {
    const historyList = document.getElementById('history-list');
    
    if(state.history.length === 0) {
        historyList.innerHTML = '<div class="empty-history">暂无历史记录</div>';
        return;
    }
    
    let html = '';
    state.history.forEach(record => {
        html += `
            <div class="history-item">
                <div class="history-item-info">
                    <h4>${record.date} - ${record.contract}</h4>
                    <p>复盘人: ${record.reviewer}</p>
                </div>
                <div class="history-item-actions">
                    <button class="btn btn-outline" onclick="loadHistoryRecord(${record.id})">查看</button>
                    <button class="btn btn-secondary" onclick="deleteHistoryRecord(${record.id})">删除</button>
                </div>
            </div>
        `;
    });
    
    historyList.innerHTML = html;
}

function loadHistoryRecord(id) {
    const record = state.history.find(r => r.id === id);
    if(record) {
        state.reviewData = { ...record.data };
        state.reviewData.markdown = generateMarkdown();
        showScreen('complete-screen');
    }
}

function deleteHistoryRecord(id) {
    if(confirm('确定要删除这条记录吗？')) {
        state.history = state.history.filter(r => r.id !== id);
        localStorage.setItem('futures_review_history', JSON.stringify(state.history));
        renderHistory();
    }
}

// ==================== API 配置 ====================
function showApiModal() {
    const modal = document.getElementById('api-modal');
    modal.classList.add('active');
    
    // 加载已保存的配置
    document.getElementById('api-provider').value = state.apiConfig.provider;
    document.getElementById('api-key').value = state.apiConfig.apiKey;
    document.getElementById('api-url').value = state.apiConfig.apiUrl;
    
    updateApiFields();
}

function closeApiModal() {
    document.getElementById('api-modal').classList.remove('active');
}

function updateApiFields() {
    const provider = document.getElementById('api-provider').value;
    const apiKeyGroup = document.getElementById('api-key-group');
    const apiUrlGroup = document.getElementById('api-url-group');
    
    if(provider === 'custom') {
        apiKeyGroup.style.display = 'block';
        apiUrlGroup.style.display = 'block';
    } else if(provider && provider !== '') {
        apiKeyGroup.style.display = 'block';
        apiUrlGroup.style.display = 'none';
    } else {
        apiKeyGroup.style.display = 'none';
        apiUrlGroup.style.display = 'none';
    }
}

function saveApiConfig() {
    state.apiConfig.provider = document.getElementById('api-provider').value;
    state.apiConfig.apiKey = document.getElementById('api-key').value;
    state.apiConfig.apiUrl = document.getElementById('api-url').value;
    
    localStorage.setItem('futures_api_config', JSON.stringify(state.apiConfig));
    closeApiModal();
    
    alert('API配置已保存');
}

function loadApiConfig() {
    const saved = localStorage.getItem('futures_api_config');
    if(saved) {
        state.apiConfig = JSON.parse(saved);
    }
}

// 监听API提供商选择变化
document.getElementById('api-provider')?.addEventListener('change', updateApiFields);

// ==================== 行情数据获取 ====================
async function fetchMarketData() {
    const contractCode = document.getElementById('api_contract_input')?.value;
    
    if(!contractCode) {
        alert('请输入合约代码');
        return;
    }
    
    const statusElement = document.getElementById('api-status');
    statusElement.innerHTML = '<span class="loading"></span> 正在获取数据...';
    
    try {
        // 这里实现API调用逻辑
        // 由于浏览器的CORS限制，实际使用时需要：
        // 1. 使用代理服务器
        // 2. 或者使用支持CORS的API
        // 3. 或者开发浏览器扩展
        
        // 示例：模拟API调用
        if(state.apiConfig.provider === 'eastmoney') {
            await fetchFromEastMoney(contractCode);
        } else if(state.apiConfig.provider === 'sina') {
            await fetchFromSina(contractCode);
        } else if(state.apiConfig.provider === 'custom' && state.apiConfig.apiUrl) {
            await fetchFromCustomApi(contractCode);
        } else {
            // 如果没有配置API，提示用户手动输入
            statusElement.innerHTML = '未配置API或浏览器限制，请手动输入数据';
            statusElement.style.color = '#ff9800';
        }
    } catch (error) {
        console.error('获取数据失败:', error);
        statusElement.innerHTML = '获取数据失败: ' + error.message;
        statusElement.style.color = '#ff4444';
    }
}

async function fetchFromEastMoney(contractCode) {
    // 东方财富API示例（实际使用需要处理CORS）
    const statusElement = document.getElementById('api-status');
    
    // 由于浏览器CORS限制，这里提供数据格式说明
    statusElement.innerHTML = `
        <div style="text-align: left; padding: 10px; background: #fff3cd; border-radius: 4px;">
            <strong>提示：</strong>由于浏览器安全限制，无法直接访问外部API。<br><br>
            <strong>解决方案：</strong><br>
            1. 使用本地代理服务器<br>
            2. 开发浏览器扩展<br>
            3. 手动从网站复制数据<br><br>
            <strong>数据来源：</strong><br>
            - 东方财富期货: <a href="https://quote.eastmoney.com/center/gridlist.html#futures_qhhg" target="_blank">访问</a><br>
            - 新浪财经: <a href="https://finance.sina.com.cn/futuremarket/" target="_blank">访问</a>
        </div>
    `;
}

async function fetchFromSina(contractCode) {
    // 新浪财经API示例
    const statusElement = document.getElementById('api-status');
    statusElement.innerHTML = '新浪财经API暂未实现，请手动输入数据';
}

async function fetchFromCustomApi(contractCode) {
    // 自定义API
    const statusElement = document.getElementById('api-status');
    
    try {
        const response = await fetch(`${state.apiConfig.apiUrl}?contract=${contractCode}`, {
            headers: {
                'Authorization': `Bearer ${state.apiConfig.apiKey}`
            }
        });
        
        if(!response.ok) {
            throw new Error('API请求失败');
        }
        
        const data = await response.json();
        
        // 填充数据到表单
        if(data.open) document.getElementById('open_price').value = data.open;
        if(data.high) document.getElementById('high_price').value = data.high;
        if(data.low) document.getElementById('low_price').value = data.low;
        if(data.close) document.getElementById('close_price').value = data.close;
        if(data.volume) document.getElementById('volume').value = data.volume;
        
        statusElement.innerHTML = '数据获取成功！';
        statusElement.style.color = '#4caf50';
    } catch (error) {
        throw new Error('自定义API调用失败: ' + error.message);
    }
}

// ==================== 工具函数 ====================
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
