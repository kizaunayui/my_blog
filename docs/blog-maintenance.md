# 博客内容维护说明

## 文章板块

文章板块保持原来的博客文章系统，不属于内容中心二级菜单。

新增普通文章时，继续在 `data/blog/` 目录创建 `.mdx` 文件：

```text
data/blog/my-new-article.mdx
```

基础 frontmatter：

```yaml
---
title: '文章标题'
date: '2026-05-18'
tags: ['标签']
draft: false
summary: '这里写文章摘要。'
recordedAt:
  location: '写作城市'
  weather: '当天天气 · 最低–最高温度'
---
```

### 写作地点与天气：默认必填

今后新增博客文章时，默认记录实际写作地点和写作当天的天气，不需要额外提醒。

- `recordedAt.location` 写实际写作城市；用户已经明确地点时直接使用，不擅自细化到街道或具体地址。
- `recordedAt.weather` 写当天主要天气；能够核实温度时，建议同时写最低/最高温度，例如 `阴转多云 · 21–29℃`。
- 补写旧文章时，以文章实际写作日期和地点为准，不使用修改当天的天气。
- 历史天气需要先核实再写入，不能凭印象补全。
- 发布前检查 `location` 和 `weather` 均已填写。
- 生产构建会列出缺少地点或天气的文章并停止发布。写作信息尚待确认时，可先保存为 `draft: true`。

普通文章会显示在 `/blog`，详情页路径为 `/blog/[slug]`；`recordedAt` 会显示在文章的“记于”信息中。

## 内容中心

内容中心包含三个二级栏目：

- `/content/prompts`：Prompt 模板库，使用 `data/promptsData.ts` 和 `PromptLibrary` 样式。
- `/content/works`：作品展示，读取 `data/blog/*.mdx` 中 `category: '作品展示'` 的文章，样式接近文章列表。
- `/content/research`：项目研究，读取 `data/blog/*.mdx` 中 `category: '项目研究'` 的文章，样式接近文章列表。

## 新增作品展示或项目研究

这两类内容使用 MDX，但只进入内容中心对应栏目。示例：

```yaml
---
title: '项目标题'
date: '2026-05-18'
category: '作品展示'
tags: ['项目展示']
draft: false
summary: '这里写摘要。'
recordedAt:
  location: '写作城市'
  weather: '当天天气 · 最低–最高温度'
---
```

项目研究则把 `category` 改为：

```yaml
category: '项目研究'
```

## 项目与作品页面

`/content/projects` 会先展示带 `demoUrl` 的项目，再列出其他作品和研究笔记。
在 MDX 的 frontmatter 里设置 `demoUrl` 为演示页面的完整网址，项目列表和详情页就会共用这个链接。
长标题可用 `titleBreakAfter: '机器人'` 指定优先换行的位置。空间足够时仍显示在同一行，搜索和分享使用完整标题。
