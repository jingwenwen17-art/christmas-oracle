# 第三方资源

手部追踪运行库使用 Google MediaPipe Tasks Vision，版本为 `0.10.22-rc.20250304`。

以下运行库文件来自该版本的 npm 分发包。

- `assets/vendor/vision_bundle.mjs`
- `assets/vendor/vision_wasm_internal.js`
- `assets/vendor/vision_wasm_internal.wasm`

上游项目为 [google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe)，上游采用 Apache License 2.0。许可文本随包保存在 `assets/vendor/LICENSE`。

手部模型来自 Google 的官方模型分发地址。

[hand_landmarker.task](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)

手部识别运行库与模型均由此网站自行托管。页面没有调用外部 AI 服务处理摄像头帧。
