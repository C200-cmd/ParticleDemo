# ParticleDemo — 手势控制 3D 粒子

**[▶ 在线演示](https://c200-cmd.github.io/ParticleDemo/)** · [镜像](https://moli2003.dpdns.org/) · [English](README.md)

用**手势**（摄像头）、**鼠标**或**触摸**控制成千上万颗发光的 3D 粒子，还能把**任意文字**、**任意图片**、甚至 **Grok 生成的画面**变成粒子，并用链接分享给朋友。

零构建、零 CDN：Three.js 与 MediaPipe 全部本地托管，国内网络也能流畅打开。

## 功能

- **8 种粒子模型**：星云、烟花、心跳爱心、花朵、飘雪圣诞树、螺旋星系、**自定义文字**、**自定义图片**
- **手势追踪**：张开手掌扩散、握拳收缩、移动旋转、比 ✌ 停留半秒切换模型
- **没有摄像头也能玩**：鼠标移动旋转、滚轮缩放、数字键 `1`–`8` 切换
- **文字变粒子**：输入任意中英文，粒子自动拼成文字
- **图片变粒子**：上传照片或 Logo，粒子保留原图颜色
- **Grok 变粒子**：填自己的 xAI API Key，用 Grok Imagine 生成画面并瞬间变成粒子（Key 只存在本机浏览器）
- **分享链接**：模型、文字、颜色、密度都在 URL 里，一键复制
- **保存截图**、辉光特效、颜色/密度/辉光/速度调节、全屏、手机适配

## 本地运行

```bash
git clone https://github.com/C200-cmd/ParticleDemo.git
cd ParticleDemo
python -m http.server 8000
# 打开 http://localhost:8000
```

## 隐私

手势识别与图片处理全部在浏览器本地完成，不上传任何视频或图片。Grok API Key 只保存在浏览器会话中，仅发送给 `api.x.ai`。

## 许可证

[MIT](LICENSE) © C200-cmd

觉得好玩的话，点个 ⭐ 让更多人看到它。
