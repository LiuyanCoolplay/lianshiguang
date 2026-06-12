# 恋食光 (lianshiguang)

情侣专属餐厅点餐 App - 两个人的浪漫小食堂。

## 技术栈

- **前端**: React 18 + Vite 5
- **数据**: Dexie (IndexedDB)
- **国际化**: 10 种语言
- **原生壳**: Capacitor (iOS + Android)
- **CI/CD**: GitHub Actions

## 开发

```bash
npm install
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
```

## 构建原生 App

### Android
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```

### iOS
```bash
npm run build
npx cap sync ios
# 在 Mac 上用 Xcode 打开 ios/App/App.xcodeproj
```

## GitHub Actions

推送到 `main` 分支后自动编译 Android APK。
手动触发工作流可选择编译 iOS (需 Apple Developer 账号)。

## 项目结构

```
src/          # React 源码
  pages/      # 页面组件
  components/ # 通用组件
  i18n/       # 国际化翻译
  db.js       # IndexedDB 数据层
ios/          # Xcode 项目
android/      # Android Studio 项目
.github/      # CI 配置
```
