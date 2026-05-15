# AI 出门前穿搭助手

移动端优先的 MVP：上传少量衣物，输入天气、场景和感觉，生成 3 套具体到单品的穿搭，并自动沉淀轻量衣橱。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## MVP 边界

- 只解决“今天穿什么”
- 不做社区、导购、虚拟试衣、身材识别、穿搭评分
- 衣物解析和穿搭生成分为两层 API
- 轻量衣橱先使用浏览器 `localStorage`，Supabase 表结构已预留

## 环境变量

复制 `.env.example` 为 `.env.local` 后按需填写。没有 `OPENAI_API_KEY` 时，系统会使用本地启发式逻辑生成可执行结果。
