# 初一语文阅读专项训练系统

一款每日12分钟、四阶强制递进、零跳步的初一语文阅读思维矫正AI训练系统。

## 核心功能

### 两种输入方式

系统提供两种输入方式，满足不同场景需求：

1. **文字输入** - 直接打字输入回答，简单可靠
2. **语音输入** - 录音后转文字，方便快捷
   - 点击红色话筒开始录音
   - 完成后点击"转写文字"
   - 支持讯飞语音API（推荐中文）或OpenAI Whisper API
   - 转写后还可以手动编辑文字

### 四阶递进训练流程

1. **一阶 - 收集具象细节**
   - 让学生完整暴露"只会罗列表面细节"的思维习惯
   - 全程不打断、不纠错，完整接收所有表层细碎描述

2. **二阶 - 同类细节打包归类**
   - 强制学生从"零散罗列"转向"归纳整合"
   - 把文中做法、作用相近的细节分成一组

3. **三阶 - 具象升抽象**
   - 训练从行为/景物→品质/特征的抽象推导能力

4. **四阶 - 情感与主旨拔高**
   - 形成完整答题闭环，适配考试中心思想、情感体会题型

## 技术栈

- **前端**：Next.js 14 + React 18 + TypeScript
- **样式**：Tailwind CSS 3
- **状态管理**：Zustand
- **数据库**：SQLite + Prisma
- **UI组件**：Radix UI + Lucide Icons

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
npx prisma db push
npx prisma db seed
```

### 配置语音识别（可选）

如需使用语音转文字功能，有两种选择：

#### 选择1：讯飞语音API（推荐，中文识别好，国内访问快）

1. 注册讯飞账号并创建应用：https://www.xfyun.cn/
2. 获取语音听写服务的 APP_ID、API_KEY、API_SECRET
3. 复制 `.env.example` 为 `.env`
4. 在 `.env` 中填入配置：
   ```env
   XUNFEI_APP_ID="你的APP_ID"
   XUNFEI_API_KEY="你的API_KEY"
   XUNFEI_API_SECRET="你的API_SECRET"
   ```

#### 选择2：OpenAI Whisper API（英文好，需国际网络）

1. 获取 OpenAI API key：https://platform.openai.com/account/api-keys
2. 在 `.env` 中填入：
   ```env
   OPENAI_API_KEY="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   ```

### 注意事项

- 即使不配置语音识别API，系统也完全可用，只需使用文字输入功能
- 语音输入功能支持录音、播放、删除，即使不转写也可以记录思路
- 录音在浏览器本地处理，不会上传到任何服务器（除非点击转写）

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 开始使用。

## 项目结构

```
阅读训练项目/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/         # API路由
│   │   ├── page.tsx      # 主页
│   │   └── layout.tsx     # 布局
│   ├── components/        # React组件
│   ├── store/            # Zustand状态管理
│   ├── lib/              # 工具函数
│   └── types/            # TypeScript类型
├── prisma/               # Prisma数据库
│   ├── schema.prisma
│   └── seed.ts
└── package.json
└── README.md
```

## 数据库模型

- **ReadingMaterial** - 阅读材料库
- **TrainingSession** - 训练会话
- **StudentResponse** - 学生回答记录
- **Review** - 训练复盘
- **Student** - 学生信息

## 开发

本项目基于VideoTutor技术栈实现。
