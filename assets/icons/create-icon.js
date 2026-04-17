// 创建一个简单的 PNG 图标脚本
// 由于没有 canvas 模块，我们使用 SVG 转换

const fs = require('fs');
const path = require('path');

// SVG 图标内容 - 一个可爱的猫咪
const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <!-- 背景 -->
  <circle cx="256" cy="256" r="240" fill="#FFA500"/>
  
  <!-- 左耳朵 -->
  <path d="M130 180 L160 80 L210 160 Z" fill="#FFA500" stroke="#333" stroke-width="8"/>
  
  <!-- 右耳朵 -->
  <path d="M382 180 L352 80 L302 160 Z" fill="#FFA500" stroke="#333" stroke-width="8"/>
  
  <!-- 脸 -->
  <circle cx="256" cy="280" r="180" fill="#FFA500" stroke="#333" stroke-width="8"/>
  
  <!-- 左眼睛 -->
  <circle cx="200" cy="250" r="30" fill="#333"/>
  <circle cx="208" cy="242" r="10" fill="#fff"/>
  
  <!-- 右眼睛 -->
  <circle cx="312" cy="250" r="30" fill="#333"/>
  <circle cx="320" cy="242" r="10" fill="#fff"/>
  
  <!-- 鼻子 -->
  <ellipse cx="256" cy="310" rx="15" ry="12" fill="#333"/>
  
  <!-- 嘴巴 -->
  <path d="M220 340 Q256 380 292 340" stroke="#333" stroke-width="6" fill="none"/>
  
  <!-- 胡须 -->
  <line x1="120" y1="300" x2="180" y2="310" stroke="#333" stroke-width="4"/>
  <line x1="120" y1="330" x2="180" y2="330" stroke="#333" stroke-width="4"/>
  <line x1="120" y1="360" x2="180" y2="350" stroke="#333" stroke-width="4"/>
  <line x1="392" y1="300" x2="332" y2="310" stroke="#333" stroke-width="4"/>
  <line x1="392" y1="330" x2="332" y2="330" stroke="#333" stroke-width="4"/>
  <line x1="392" y1="360" x2="332" y2="350" stroke="#333" stroke-width="4"/>
  
  <!-- 腮红 -->
  <circle cx="140" cy="330" r="25" fill="#FF6B6B" opacity="0.5"/>
  <circle cx="372" cy="330" r="25" fill="#FF6B6B" opacity="0.5"/>
</svg>`;

// 保存 SVG
fs.writeFileSync(path.join(__dirname, 'icon.svg'), svgContent);
console.log('Created icon.svg');
console.log('Note: For production, convert SVG to ICNS using iconutil on macOS');
