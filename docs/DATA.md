# 语料说明

## 数据边界

| 来源 | 文件或位置 | 用途 |
|---|---|---|
| authentic | data/corpus.csv | 24 条有固定版本的真实英文原句或节选，供词义探索 |
| authored | data/cases.json | 项目教学设计与本版编排。每词 2 句初判、2 句居民台词参与统计，其他任务、预写反馈与迁移不参与 |
| generated | assets 目录中的 PNG | ImageGen 生成的岛屿、人物和发明插画，不参与语言统计。应用无实时生成文本 |
| learner | 当前浏览器及用户主动下载的文件 | 表单输入、选择、尝试和修订。预写候选与预写解释在报告中单独标明 |
| test | docs/screens | 浏览器脚本生成的测试记录截图，不代表真人学习情况 |

真实语料均来自英文维基百科各词条贡献者。下列链接锁定采集版本，可由页面历史查询作者。英文原文片段按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享。去掉脚注标号、规范空白，句末省略号标示截断处。语料集合及其衍生语言统计同样按此许可分享。日期、引用地址、词义编号及线索见 CSV。抽样用来观察语言用法，不用于验证条目中的专业论断。

## 固定版本索引

- [Bridge](https://en.wikipedia.org/w/index.php?oldid=1392408060) · B0, B1, B2
- [Interlingual machine translation](https://en.wikipedia.org/w/index.php?oldid=1389081714) · B10
- [Educational neuroscience](https://en.wikipedia.org/w/index.php?oldid=1392074043) · B11, B20
- [Digital divide](https://en.wikipedia.org/w/index.php?oldid=1391469694) · B21, B22
- [Footprint](https://en.wikipedia.org/w/index.php?oldid=1382360588) · F0, F1, F2
- [Carbon footprint](https://en.wikipedia.org/w/index.php?oldid=1392297419) · F10, F11
- [Digital footprint](https://en.wikipedia.org/w/index.php?oldid=1388340533) · F20, F21, F22
- [Cloud](https://en.wikipedia.org/w/index.php?oldid=1390411956) · C0, C1, C2, C3
- [Cloud storage](https://en.wikipedia.org/w/index.php?oldid=1391674507) · C10, C13
- [Cloud computing](https://en.wikipedia.org/w/index.php?oldid=1390920739) · C11, C12

## 分析口径

1. 使用 Pandas 读取数据，删除空句。按目标词、来源类、忽略大小写并统一空格的句子去重。
2. 正则保留英语字母和单词内撇号。数字和标点不单独计入词窗。使用 cases.json 中每词的完整词形表，避免把 abridged 误计为 bridge。footprints 归到 footprint。
3. 对每个目标词命中位置，分别取同句左右各最多三个词，保留功能词。重叠的窗口分别计数。C10 同句有两次 cloud，因此 36 条样本合计命中 37 次。
4. Python 导出每句的命中数与邻近词计数。页面对选定来源的同词全样本汇总，显示前十个邻近词，点击可查看贡献原句。每条真实语料采用一个教学主标签，编号对应 cases.json 的 senses（从零开始）。这些是为覆盖义项而挑选的样本，分布不代表英语总体频率。
5. 任务线索和义项是本项目的教学标注，使用前已核对文本与来源，尚未经过独立教师评审。读者可以自行核查原文。初始判断与迁移题并非严格等值测验，不能据此计算教学增益。

## 修改内容

改词库时同步检查英文词形、sense_id、来源类型、许可、原句、原文链接、线索和采集日期。运行 analysis/build.py、测试和 node build.mjs。若改变了题目顺序或字段含义，请在 src/model.ts 和 src/main.tsx 更新存档版本，避免旧答案被解释成新题的记录。

## 字体及插图

英文 [TeX Gyre Pagella](https://ctan.org/pkg/tex-gyre-pagella) 的两个 OTF 保持原样，随附 GUST 授权、项目说明和清单。中文取自 Adobe [思源宋体](https://github.com/adobe-fonts/source-han-serif) 与 [思源黑体](https://github.com/adobe-fonts/source-han-sans) 的 CN 子集。经 fontTools 提取本项目所用汉字与标点并转成 WOFF2，分别重命名为 Island Song、Island Hei，按 SIL OFL 1.1 发布。许可在 assets/fonts。页面字体内嵌在 island.css，不访问网络字体服务。学生输入的额外汉字由系统字体补齐。新增界面文字同样支持系统回退。

## 4.1 记录如何生成

- 原有三句近迁移题保留。新增的 window、trail 和 folder 是 AI 辅助编写的教学题，语境、例答和场景说明均不进入真实语料。页面运行时无生成式模型。
- 每个词的两道初判依次对应义项 0 和 1。提交后该题答对才显示「已理解」。通过节点主动标记或收集原句会显示「已阅读」。解决居民任务优先显示「已完成情境应用」。点击详情仍可查初判与阅读记录。
- 每项居民任务取尝试序列最后一项作为当前场景。场景标签第 0 项对应未行动，后续三个标签按选项顺序排列。首次正确后锁定这项行动。所有错误与修正仍写入报告。
- 收集的原句各产生一片叶，替换不重复计数，撤销会移除。两项情境任务各产生一片叶，近、远迁移联合提交后再各产生一片。新芽在保存初稿后显示名称，紫色虚线标示候选。和固定示例一致的稿件注明预写。
- 本地格式由 schema 4 升至 5。新增 read、far、farClues、legacyNear。有效旧记录自动迁移，已结束的旧会话保留近迁移首答，回到迁移页补交远迁移。旧记录没有采集的阅读动作不会被补造。
- 开放题由教师复核。迁移完成只记录提交行为。提交前，界面和导出的学习记录中不显示两道题的参考解释。离线网页内置题库，适合练习，无法防止查看源码。
