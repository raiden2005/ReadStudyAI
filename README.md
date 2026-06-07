# 初一语文阅读专项训练系统

一款每日12分钟、四阶强制递进、零跳步的初一语文阅读思维矫正AI训练系统。

## 核心功能

### 多种输入方式

系统提供三种输入方式，满足不同场景需求：

1. **文字输入** - 直接打字输入回答
2. **语音识别** - 使用 Web Speech API 进行实时语音转文字（Chrome/Edge 最佳支持）
3. **录音** - 录制音频，可选使用 OpenAI Whisper API 进行语音转文字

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

如需使用 OpenAI Whisper 进行语音转文字：

1. 复制 `.env.example` 为 `.env`
2. 获取 OpenAI API key：https://platform.openai.com/account/api-keys
3. 在 `.env` 中填入你的 API key：
   ```env
   OPENAI_API_KEY="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   ```
4. 在 `src/app/api/speech-to-text/route.ts` 中取消注释 OpenAI API 调用代码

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
