/*
  每日复盘 - 公共 JavaScript
  本地存储读写、深色模式切换、导航高亮等
*/

// ========== 命名空间 ==========
const DailyReflect = {};

// ========== 配置 ==========
DailyReflect.config = {
  STORAGE_KEY: 'daily-reflect-data',
  THEME_KEY: 'daily-reflect-theme',
  TEMPLATES_KEY: 'daily-reflect-templates'
};

// ========== 本地存储操作 ==========

// 读取所有数据
DailyReflect.getData = function() {
  const data = localStorage.getItem(DailyReflect.config.STORAGE_KEY);
  if (!data) {
    return {
      reflections: [],
      statistics: {
        totalCount: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastDate: null
      }
    };
  }
  return JSON.parse(data);
};

// 保存数据
DailyReflect.saveData = function(data) {
  localStorage.setItem(DailyReflect.config.STORAGE_KEY, JSON.stringify(data));
};

// 添加一条复盘记录
DailyReflect.addReflection = function(reflection) {
  const data = DailyReflect.getData();
  const today = DailyReflect.getDateString(new Date());

  // 检查今天是否已存在
  const existingIndex = data.reflections.findIndex(r => r.date === today);
  if (existingIndex !== -1) {
    // 更新今天的记录
    data.reflections[existingIndex] = {
      ...reflection,
      date: today,
      updatedAt: new Date().toISOString()
    };
  } else {
    // 添加新记录
    data.reflections.unshift({
      ...reflection,
      date: today,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  DailyReflect.updateStatistics(data);
  DailyReflect.saveData(data);
  return data;
};

// 更新统计数据
DailyReflect.updateStatistics = function(data) {
  const dates = data.reflections.map(r => r.date).sort();
  const uniqueDates = [...new Set(dates)];

  // 计算连续天数
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  if (uniqueDates.length > 0) {
    const today = DailyReflect.getDateString(new Date());
    const yesterday = DailyReflect.getDateString(new Date(Date.now() - 86400000));

    // 从最新日期往前计算
    let checkDate = today;
    for (let i = uniqueDates.length - 1; i >= 0; i--) {
      if (uniqueDates[i] === checkDate || (i === uniqueDates.length - 1 && uniqueDates[i] === today)) {
        tempStreak++;
        checkDate = DailyReflect.getDateString(new Date(new Date(checkDate).getTime() - 86400000));
      } else {
        break;
      }
    }
    currentStreak = tempStreak;

    // 计算最长连续
    tempStreak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const prev = new Date(uniqueDates[i - 1]);
      const curr = new Date(uniqueDates[i]);
      const diff = (curr - prev) / 86400000;

      if (diff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
  }

  data.statistics = {
    totalCount: data.reflections.length,
    currentStreak: currentStreak,
    longestStreak: longestStreak,
    lastDate: uniqueDates[0] || null
  };

  return data;
};

// 获取今天日期字符串
DailyReflect.getDateString = function(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 获取格式化日期
DailyReflect.formatDate = function(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const today = DailyReflect.getDateString(now);
  const yesterday = DailyReflect.getDateString(new Date(now - 86400000));

  if (dateStr === today) return '今天';
  if (dateStr === yesterday) return '昨天';

  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][date.getDay()];
  return `${month}月${day}日 周${weekday}`;
};

// ========== 模板操作 ==========

// 获取默认模板
DailyReflect.getDefaultTemplates = function() {
  return [
    {
      id: 'daily-wins',
      name: '每日成就',
      icon: '✦',
      sections: [
        { id: 'highlight', name: '今日高光', placeholder: '今天最让你骄傲的一件事是什么？' },
        { id: 'grateful', name: '感恩小事', placeholder: '今天想感谢的人或事？' },
        { id: 'improve', name: '可以更好', placeholder: '如果有下次机会，会如何改进？' }
      ]
    },
    {
      id: 'daily-work',
      name: '工作复盘',
      icon: '◎',
      sections: [
        { id: 'done', name: '完成事项', placeholder: '今天完成了哪些任务？' },
        { id: 'blocked', name: '遇到的卡点', placeholder: '遇到什么问题？' },
        { id: 'tomorrow', name: '明日计划', placeholder: '明天要重点做什么？' }
      ]
    },
    {
      id: 'daily-learn',
      name: '学习复盘',
      icon: '◆',
      sections: [
        { id: 'learned', name: '新学到', placeholder: '今天学到了什么新知识？' },
        { id: 'practice', name: '练习记录', placeholder: '做了哪些练习？' },
        { id: 'insight', name: '心得感悟', placeholder: '有什么领悟？' }
      ]
    },
    {
      id: 'daily-emotion',
      name: '情绪日记',
      icon: '◇',
      sections: [
        { id: 'mood', name: '今日心情', placeholder: '用几个词形容今天的心情？' },
        { id: 'event', name: '触发事件', placeholder: '什么事情触发了这种情绪？' },
        { id: 'feel', name: '感受记录', placeholder: '详细记录一下当时的感受...' }
      ]
    }
  ];
};

// 获取模板
DailyReflect.getTemplates = function() {
  const templates = localStorage.getItem(DailyReflect.config.TEMPLATES_KEY);
  if (!templates) {
    const defaults = DailyReflect.getDefaultTemplates();
    localStorage.setItem(DailyReflect.config.TEMPLATES_KEY, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(templates);
};

// ========== 深色模式 ==========

// 初始化主题
DailyReflect.initTheme = function() {
  const savedTheme = localStorage.getItem(DailyReflect.config.THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  return theme;
};

// 切换主题
DailyReflect.toggleTheme = function() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';

  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(DailyReflect.config.THEME_KEY, next);
  return next;
};

// ========== 导航 ==========

// 高亮当前页面导航
DailyReflect.setActiveNav = function(pageId) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === pageId) {
      link.classList.add('active');
    }
  });
};

// ========== 工具函数 ==========

// 防抖
DailyReflect.debounce = function(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

// 节流
DailyReflect.throttle = function(fn, delay) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= delay) {
      lastTime = now;
      fn.apply(this, args);
    }
  };
};

// 显示提示
DailyReflect.showToast = function(message, type = 'info') {
  // 移除已有提示
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  const styles = `
    position: fixed;
    top: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'success' ? '#4a9c7f' : type === 'error' ? '#e74c3c' : '#333'};
    color: white;
    padding: 14px 24px;
    border-radius: 30px;
    font-size: 15px;
    font-weight: 500;
    z-index: 1000;
    animation: fadeIn 0.3s ease;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  `;
  toast.style.cssText = styles;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
};

// 生成唯一ID
DailyReflect.generateId = function() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// ========== 初始化 ==========

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  // 初始化主题
  DailyReflect.initTheme();

  // 绑定主题切换按钮
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function() {
      const nextTheme = DailyReflect.toggleTheme();
      const icon = this.querySelector('span');
      icon.textContent = nextTheme === 'dark' ? '☀️' : '🌙';
    });
  }
});

// 暴露给全局
window.dailyReflect = DailyReflect;
