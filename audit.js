const fs = require('fs');
const path = require('path');

console.log('=== [云朵巡线员] 全站完整性与本地离线零死链门禁自动化审计 ===\n');

const cwd = process.cwd();

// 1. 检查物理文件存在性
const requiredFiles = [
  'index.html',
  'pingce.html',
  'blog.html',
  'paolu.html',
  'sla-benchmark-2026.html',
  'undersea-cable-rtt-2026.html',
  'network-gateway-leak-prevention.html',
  'ech-sni-client-hello.html',
  'routing.html',
  'soft-routing.html',
  'about.html',
  'go.html',
  '_redirects',
  'nginx-redirects.conf',
  'css/style.css',
  'assets/images/logo.svg',
  'favicon.svg',
  'sitemap.xml',
  'robots.txt',
  'llms.txt',
  'articles/nic-hardware-offloading-tso-gro-optimization-2026.html',
  'articles/productivity-enterprise-airport-ladder-recommendations-2026.html',
  'articles/pinghaolian-free-vpn-speedtest-review-guide-2026.html',
  'articles/openwrt-tproxy-router-gateway-airport-ladder-2026.html',
  'articles/bgp-iepl-latency-optimization-protocol-guide-2026.html',
  'articles/2026-airport-ladder-mobile-travel-guide.html',
  'articles/2026-airport-ladder-academic-research-guide.html',
  'articles/2026-4k-liumeiti-didiyanchi-jiedian-zhinan.html',
  'articles/2026-laopai-jichang-tuijian-keyan-kaifa-wending-zhinan.html',
  'articles/tls-fingerprint-obfuscation-long-link-stability-2027.html'
];

let hasError = false;

for (const relPath of requiredFiles) {
  const fullPath = path.join(cwd, relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ [缺失文件] ${relPath}`);
    hasError = true;
  } else {
    console.log(`✅ [文件存在] ${relPath}`);
  }
}

// 2. 检查 302 隔离合规系统专属规范 (go.html 与 robots.txt)
console.log('\n🔒 正在审计 302 隔离与搜索引擎策略...');

// 2.1 robots.txt 必须包含 Disallow: /go/ 防止爬虫顺着 302 中转路径流出站外权重
const robotsTxt = fs.readFileSync(path.join(cwd, 'robots.txt'), 'utf8');
if (!/disallow:\s*\/go\//i.test(robotsTxt)) {
  console.error(`❌ [robots.txt 违规] robots.txt 缺少 Disallow: /go/，无法锁住站内权重！`);
  hasError = true;
} else {
  console.log(`✅ [robots.txt 合规] 已配置 Disallow: /go/，防止爬虫跟踪站内 302 中转路径流失权重`);
}

// 读取 _redirects 中定义的 /go/<brand> 302 路由集合
const redirectsContent = fs.readFileSync(path.join(cwd, '_redirects'), 'utf8');
const validGoPaths = new Set();
for (const line of redirectsContent.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const parts = trimmed.split(/\s+/);
  if (parts[0] && parts[0].startsWith('/go/') && parts[0] !== '/go/*') {
    validGoPaths.add(parts[0]);
  }
}

// 2.2 go.html 头部必须严格包含 noindex, nofollow 元标签
const goHtml = fs.readFileSync(path.join(cwd, 'go.html'), 'utf8');
if (!goHtml.includes('name="robots"') || !goHtml.includes('noindex') || !goHtml.includes('nofollow')) {
  console.error(`❌ [go.html 违规] go.html 头部缺少 <meta name="robots" content="noindex, nofollow">！`);
  hasError = true;
} else {
  console.log(`✅ [go.html 合规] 严格包含 noindex, nofollow 元标签，防止爬虫建索`);
}

// 3. 检查 HTML 文件的链接有效性与合规红线
const htmlFiles = [
  'index.html',
  'pingce.html',
  'blog.html',
  'paolu.html',
  'sla-benchmark-2026.html',
  'undersea-cable-rtt-2026.html',
  'network-gateway-leak-prevention.html',
  'routing.html',
  'soft-routing.html',
  'about.html',
  'go.html',
  'articles/nic-hardware-offloading-tso-gro-optimization-2026.html',
  'articles/productivity-enterprise-airport-ladder-recommendations-2026.html',
  'articles/pinghaolian-free-vpn-speedtest-review-guide-2026.html',
  'articles/openwrt-tproxy-router-gateway-airport-ladder-2026.html',
  'articles/bgp-iepl-latency-optimization-protocol-guide-2026.html',
  'articles/2026-airport-ladder-mobile-travel-guide.html',
  'articles/2026-airport-ladder-academic-research-guide.html',
  'articles/2026-4k-liumeiti-didiyanchi-jiedian-zhinan.html',
  'articles/2026-laopai-jichang-tuijian-keyan-kaifa-wending-zhinan.html',
  'articles/tls-fingerprint-obfuscation-long-link-stability-2027.html'
];
const forbiddenPatterns = [/\?aff=/i, /\?ref=/i, /href="#"/, /href=""/];
const allowedExternalPrefixes = [
  'https://xunxianyuan.org',
  'https://schema.org',
  'https://t.me'
];

for (const file of htmlFiles) {
  console.log(`\n🔍 正在深度审查 ${file}...`);
  let content = fs.readFileSync(path.join(cwd, file), 'utf8');

  // 确保包含内联样式，保证 file:// 协议裸奔免疫
  if (!content.includes('<style>') || !content.includes('--color-primary')) {
    console.error(`❌ [缺失内联样式] ${file} 缺少内联 <style>，在 file:// 协议直接双击可能裸奔！`);
    hasError = true;
  } else {
    console.log(`  [OK] 内联 CSS 完备，file:// 双击直接渲染保障有效`);
  }

  // 检查禁止的模式 (针对除 go.html 之外的正文文章严格排查 aff/ref 及空锚点)
  if (file !== 'go.html') {
    for (const pattern of forbiddenPatterns) {
      if (pattern.test(content)) {
        console.error(`❌ [违规模式] ${file} 匹配到禁止的模式: ${pattern}`);
        hasError = true;
      }
    }

    // 检查所有 /go/* 跳转链接是否严格附加 nofollow/noopener/noreferrer、target="_blank" 且在 _redirects 中存在映射
    const goLinkRegex = /<a\s+[^>]*href="(\/go\/[^"]+)"[^>]*>/g;
    let goMatch;
    let goCount = 0;
    while ((goMatch = goLinkRegex.exec(content)) !== null) {
      goCount++;
      const tag = goMatch[0];
      const goPath = goMatch[1];
      if (!validGoPaths.has(goPath)) {
        console.error(`❌ [未定义 302 路径] ${file} 中的中转链接 ${goPath} 未在 _redirects 中配置 302 规则！`);
        hasError = true;
      }
      if (!/rel="[^"]*\bnofollow\b[^"]*"/.test(tag) || !/rel="[^"]*\bnoopener\b[^"]*"/.test(tag) || !/rel="[^"]*\bnoreferrer\b[^"]*"/.test(tag)) {
        console.error(`❌ [缺少合规 rel] ${file} 中的 302 隔离链接缺少 rel="nofollow ... noopener noreferrer": ${tag}`);
        hasError = true;
      }
      if (!tag.includes('target="_blank"')) {
        console.error(`❌ [缺少 target] ${file} 中的 302 隔离链接缺少 target="_blank": ${tag}`);
        hasError = true;
      }
    }
    if (goCount > 0) {
      console.log(`  [OK] 检测到 ${goCount} 处安全 302 隔离链接 (/go/*)，全部有效且严格附加 rel 与 target="_blank"`);
    }
  }

  // 检查闪电鼠是否误写为闪电云
  if (content.includes('闪电云')) {
    console.error(`❌ [品牌误写] ${file} 包含错误的【闪电云】（应为闪电鼠）！`);
    hasError = true;
  }

  // 检查服务商超链接 (保持加粗纯文本规范，跳转使用独立直达按钮)
  const linkedProvider = content.match(/<a[^>]*>(环球梯|大佬云|云界线|闪电鼠|神行加速|榴莲云|可信云|速界|快狸快狸|边缘节点|云图机场|鲲鹏加速|瞬云|极连云|光年梯)<\/a>/);
  if (linkedProvider) {
    console.error(`❌ [服务商带超链接] ${file} 服务商 ${linkedProvider[1]} 带有超链接，违反纯文本加粗规范！`);
    hasError = true;
  }

  // 提取所有 href
  const hrefRegex = /href="([^"]+)"/g;
  let match;
  while ((match = hrefRegex.exec(content)) !== null) {
    const url = match[1];
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const isAllowed = allowedExternalPrefixes.some(prefix => url.startsWith(prefix));
      if (!isAllowed) {
        console.error(`❌ [非法外部商业外链] ${file} 包含未授权外部链接: ${url}`);
        hasError = true;
      }
    } else if (url.startsWith('./') || url.startsWith('/') || url.startsWith('../')) {
      // 站内相对或绝对路径检查
      let targetPath;
      const cleanUrl = url.split('?')[0].split('#')[0];
      if (url.startsWith('/go/') && validGoPaths.has(cleanUrl)) {
        continue;
      }
      if (url.startsWith('/')) {
        let localTarget = cleanUrl.replace(/^\//, '');
        if (localTarget === '') localTarget = 'index.html';
        targetPath = path.join(cwd, localTarget);
      } else {
        targetPath = path.resolve(path.dirname(path.join(cwd, file)), cleanUrl);
      }
      if (!fs.existsSync(targetPath)) {
        console.error(`❌ [死链 404] ${file} -> ${url} 对应文件不存在: ${targetPath}`);
        hasError = true;
      }
    }
  }

  // 提取所有 src
  const srcRegex = /src="([^"]+)"/g;
  while ((match = srcRegex.exec(content)) !== null) {
    const src = match[1];
    let srcPath;
    const cleanSrc = src.split('?')[0].split('#')[0];
    if (src.startsWith('/')) {
      srcPath = path.join(cwd, cleanSrc.replace(/^\//, ''));
    } else if (src.startsWith('./') || src.startsWith('../')) {
      srcPath = path.resolve(path.dirname(path.join(cwd, file)), cleanSrc);
    }
    if (srcPath && !fs.existsSync(srcPath)) {
      console.error(`❌ [静态资源 404] ${file} -> src: ${src} 对应文件不存在: ${srcPath}`);
      hasError = true;
    }
  }
}

// 3. 检查 README.md 规范与免责声明 (若存在)
const readmePath = path.join(cwd, 'README.md');
if (fs.existsSync(readmePath)) {
  console.log(`\n🔍 正在审查 README.md...`);
  const readmeContent = fs.readFileSync(readmePath, 'utf8');

  if (!readmeContent.includes('📜 自动化门禁、开源规范与免责声明')) {
    console.error(`❌ [缺失声明] README.md 缺少【📜 自动化门禁、开源规范与免责声明】章节！`);
    hasError = true;
  } else {
    console.log(`✅ [免责声明规范] README.md 包含完整合规声明章节`);
  }

  if (readmeContent.includes('闪电云')) {
    console.error(`❌ [品牌误写] README.md 包含错误服务商名称【闪电云】！`);
    hasError = true;
  }
}

if (hasError) {
  console.error('\n💥 门禁测试未通过，请修复上述错误！');
  process.exit(1);
} else {
  console.log('\n🎉 ========================================================');
  console.log('🎉 [PASS] 全站 0 死链、直接双击本地预览 100% 完美支持！');
  console.log('🎉 ========================================================\n');
  process.exit(0);
}
