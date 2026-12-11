# 圣诞夜的神谕

[在线体验](https://christmas-oracle-wintermagic.jingwenwen17.chatgpt.site) · [源码仓库](https://github.com/jingwenwen17-art/christmas-oracle)

![极光与星尘中的圣诞塔罗小屋](assets/room.jpg)

一个酒红、烫金风格的圣诞塔罗互动网页。包含极光小屋、分层飘雪、烛光、星尘，以及 22 张圣诞主题大阿尔卡那牌。

## 体验方式

鼠标或触屏即可完成许愿、选牌、翻牌、阅读解读和下载明信片。支持单牌与过去、现在、未来三牌牌阵，包含正位和逆位。

点击「开启手势」并允许摄像头访问后，可以隔空挥手、移动手掌选牌，以及捏合抽牌和翻牌。视频预览始终隐藏，识别在浏览器本机完成。点击手势按钮即可停止摄像头。

左上角可切换「标准」「高」「很高」三档灵敏度。默认使用「高」。选择「赏雪」可单独欣赏动态场景。

抽牌记录、图鉴和灵敏度保存在当前浏览器中。没有登录、服务器数据库或收费接口。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个公开仓库，例如 `christmas-oracle`。
2. 打开仓库中的 **Add file → Upload files**。
3. 将本文件夹内的 `index.html`、`assets` 文件夹、`README.md` 和其他附带文件上传到仓库根目录。保留 `assets` 的完整目录结构。
4. 点击 **Commit changes** 保存。
5. 打开 **Settings → Pages**。
6. 将 **Source** 设为 **Deploy from a branch**，将分支设为 `main`，目录设为 `/(root)`，点击 **Save**。
7. 部署完成后，将 Pages 页面给出的 HTTPS 网址发给朋友。地址通常类似 `https://你的用户名.github.io/christmas-oracle/`。

请上传解压后的文件，不要只把 ZIP 压缩包上传到仓库。仓库根目录应当能直接看到 `index.html`，`assets` 应与它并列。

普通免费账号可使用公开仓库部署 GitHub Pages。首次发布或后续更新可能需要几分钟。以仓库的 Pages 页面显示的状态和网址为准。

这些步骤也适用于在现有仓库的根目录部署。页面资源使用相对路径，支持 GitHub Pages 的仓库子路径。

## 发给朋友

网页部署好后直接发送 HTTPS 链接，朋友无需安装程序。建议在新版 Chrome 或 Safari 中打开。

不想使用摄像头时，直接点击或触屏抽牌即可。隔空手势需要允许摄像头访问。浏览器要求摄像头功能使用安全上下文，因此请分享 Pages 提供的 HTTPS 链接。

模型约 7.5 MB，运行库的 WebAssembly 文件约 9.1 MB，只在开启手势时加载。首次开启的等待时间会受网速影响。

也可使用单独提供的朋友试玩 HTML，在电脑 Chrome 中直接打开。该版本内置图片、模型与运行库。

## 修改与更新

这是无需构建的静态网站。修改文件后提交到发布分支，GitHub Pages 会重新发布。

- `index.html` 是网站入口。
- `assets/styles.css` 控制视觉样式。
- `assets/game.js` 包含抽牌、解读、图鉴和明信片逻辑。
- `assets/effects.js` 绘制动态飘雪、极光、烛光和星尘。
- `assets/gesture-engine.js` 处理挥手与捏合识别。
- `assets/gesture.js` 连接摄像头、手部模型和网页交互。
- `assets/room.jpg` 和 `assets/cards.jpg` 是场景及牌面插画。
- `assets/vendor` 保存本地手部识别运行库与模型。

## 说明

本项目用于娱乐与自我探索。动态场景使用插画与 Canvas 叠加效果。手势参数通过了不同帧率、短暂追踪丢失、连续捏合和误触的模拟测试。识别体验仍受摄像头、光线和设备性能影响。

图像在本项目制作过程中通过 OpenAI 图像生成工具生成。第三方资源说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 参考资料

- [GitHub Pages 发布来源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub 网页上传文件](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
- [摄像头访问与授权](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [MediaPipe 手部追踪](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js)
