# 词语进化岛 · Word Evolution Island 4.1

[**在线试玩 →**](https://vvvvvjdy.github.io/Word-Evolution-Island/)　·　[下载源码](https://github.com/vvvvvjdy/Word-Evolution-Island/archive/refs/heads/main.zip)　·　[测试报告](docs/TESTS.md)

用词义证据帮助岛民解决问题，再创造自己的英文表达。适合大学英语 B1–B2 的课堂练习。建议先从 Bridge 开始。

![启动画面](docs/screens/map.jpg)

网页加载同尺寸的 WebP 插画，原始 PNG 留给离线单文件使用。更新插画时请同步替换 assets 下同名的两种格式，再运行构建命令。

## 4.1 互动升级

| 案例 | 两项任务成功时的变化 | 远迁移 |
|---|---|---|
| Bridge | 石桥撤下路障、挂起通行旗，两岛学生开始交流 | window of opportunity 中的时间窗口 |
| Footprint | 出现绿色公交方案和游客隐私提示牌 | trail 如何从地面踪迹变成信息线索 |
| Cloud | 船队留港并收到天气提醒，档案室确认备份 | folder 如何从纸质文件夹延伸到共享目录 |

可以在工程师的请求中先试「建社交论坛」，再试「加固石桥」。两次分别回到主地图，比较石桥一带和下方状态提示。再次进入该词后，点生命树的「行动」查看两次判断及后果。错误尝试不会被成功结果覆盖。

![场景示例，脚本测试数据](docs/screens/map-Cloud.jpg)

桌面右侧常驻生命树，窄屏顶端可展开。点击树根、枝条查看义项、搭配、原句和出处。初判提交前隐藏释义，收集证据并提交观察后才显示共同联系。点击金叶可查单条证据、行动或迁移作答。实线为既有义项，紫色虚线标明候选。初判答对仅说明理解了该题，开放表达待复核。

![生命树示例，脚本测试数据](docs/screens/tree.jpg)

## 现在就玩

可直接点击上方的在线试玩链接。若收到独立试玩文件，也可双击「词语进化岛-双击试玩.html」。这个单文件内嵌了插画、字体和代码，能脱离项目目录独立运行。不同入口需用 JSON 转移存档。以下步骤适用于源码包。

1. 如果拿到的是 ZIP，请先全部解压。进入 Word-Evolution-Island 文件夹，检查 index.html、island.js、island.css 和 assets 是否在一起。
2. 双击 **index.html**，也可把它拖到 Chrome 或 Edge。Windows 另有「双击打开.bat」。浏览器显示海岛、三枚英文地标和底部「开始探索」就成功了。
3. 点地标换词，再点底部按钮。右上角有探索手册、开关操作音效、登岛指南。键盘可用 Tab 移动、Enter 激活、Esc 关闭弹窗。
4. 全部教学内容、插画、图标和字体都在本机。无须注册、安装 Python 或配置密钥。只有主动点开原始语料或许可链接时才需要互联网。

### 同一台电脑用本机网址打开

推荐固定用同一种入口学习。直接打开文件与通过网址打开的浏览器存档彼此独立。若当前服务已开启，直接访问 [本机预览](http://127.0.0.1:8765/)。该网址只有运行服务的机器可用。

**Windows + Anaconda**。在开始菜单找到 Anaconda Prompt，假设文件夹解压到了 D 盘，逐行运行下列命令。实际路径不同时，把引号内的内容替换成资源管理器地址栏显示的完整路径。

```bat
cd /d "D:\Word-Evolution-Island"
python -B preview.py --open
```

看到 127.0.0.1:8765 后保留窗口。浏览器没有自动打开时手动输入上面的地址。按 Ctrl+C 可停止。启动网页只用 Python 标准库，建议 Python 3.11。

**macOS**。在终端输入 cd 和一个空格，将项目文件夹拖入终端，按回车。运行以下命令，也可以在系统允许时双击「本机预览.command」。

```sh
python3 -B preview.py --open
```

若显示 Address already in use，先试已有地址。若端口被别的程序占用，直接打开 index.html。单独复制源码中的 index.html 会缺少素材。

## 走完一关

| 站点 | 操作 | 完成条件 |
|---|---|---|
| 初识 | 阅读两句，分别选义 | 写下联系或点「暂不确定」 |
| 词语博物馆 | 切换义项查看真实语料。右侧点邻近词可回看原句，点「清除筛选」返回 | 在至少两个不同义项各收集一句，并写出联系 |
| 语言生活区 | 读居民原话，执行行动。选错后读后果再试。点生命树查看已探索节点 | 完成两项请求，写至少三个英文词的通知 |
| 进化实验室 | 自己命名或点「试读示例」。写预期和公告，点「保存初稿，检查线索」 | 修改名称或公告，补充改动理由。两版公告各至少三个英文词 |
| 知识迁移 | 在新语境中解读熟词，再把规律用于另一个词 | 每题至少点选一个线索并写下解释。两题提交后才展示参考 |
| 学习报告 | 对比首答、行动、初稿、修订和迁移结果 | 收集纪念章，导出或打印报告。返回地图可换词 |

Bridge 侧重物理与抽象连接，Footprint 关注行动留下的影响，Cloud 区分天气与远端服务。生命树的连线表示教学上的意义关系，不推断历史顺序。每关建议预留 10–15 分钟，未做真人计时。

**表达检查**按案例匹配四类线索。未识别可能只是换了同义词，命中也不证明句子正确。三位读者的解释只对应固定名称和固定公告，均标注预写。自由输入可请同伴留言。学习报告中开放题留给教师依据量规复核，完成进度与能力评分分开。

## 存档、重玩和隐私

- 每个词在当前浏览器保存最近一次进度，填写时自动更新。已提交的站点可回看，首答锁定。4.0 存档可导入，旧版已完成的词会重新打开迁移站，补交远迁移后即可恢复纪念章。首次进入实验室时先保存初稿才能修订。
- 在探索手册中点击相应下载图标可随时保存 JSON。打开「恢复 JSON 存档」选择文件，若已有记录会提示确认。CSV 用于查看，无法恢复。重玩前先下载 JSON。
- 不同网址、浏览器、无痕模式、文件移动或清理缓存都可能影响存档。建议只开一个标签页。共享电脑使用完务必导出后清理自己的记录。不要填写敏感信息。
- 页面不会向模型发送文字，不上传学习记录。预览服务只绑定回环地址，仅提供页面与插画。不要把自己的 JSON、CSV 或带个人信息的截图放进公开仓库。

## Python 分析如何复现

只试玩不必进行下面的操作。初次装开发依赖需要联网。用 Anaconda Prompt 进入项目根目录后运行：

```bat
conda create -n wordisland python=3.11 -y
conda activate wordisland
python -m pip install -r requirements.txt
python analysis/build.py
python -m unittest discover -s tests -v
```

预期输出为 24 authentic + 12 teaching examples, 37 hits。分析程序读取 data/corpus.csv 和 data/cases.json，生成 data/analysis.json。改动数据后必须重新打包前端才能在网页中看到新结果。详见 [数据说明及原文索引](docs/DATA.md)。

## 前端开发及浏览器测试

使用 Node.js 24 与 pnpm 11。也可以用 npm install 安装 package.json 所列版本，用 npm run check、npm run build 和 npm test 运行相同脚本。两种包管理器任选一种。在项目根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
node build.mjs
```

启动 preview.py 后，另开终端进入同一目录运行 `node tests/browser.mjs`。测试需要本机安装 Google Chrome，使用独立的临时浏览器环境。若依赖安装后提示忽略 esbuild 的构建脚本，请先用 node build.mjs 验证对应平台的预编译依赖是否就绪。

| 文件 | 作用 |
|---|---|
| src/main.tsx | 海岛、导航、音效、手册、浏览器读写 |
| src/study.tsx | 探索任务、表达检查、迁移和报告 |
| src/grove.tsx | 常驻生命树、叶片详情、语料出处和迁移回顾 |
| src/scenery.tsx | 居民行动对应的地图与任务场景 |
| src/model.ts | 状态校验、规则、CSV / JSON 导出 |
| src/passport.tsx | 自绘桥图标、纪念章 |
| src/theme.css、build.mjs | 屏幕及打印排版，将本地字体嵌入样式表 |
| data/cases.json | 三套教学脚本、任务后果、词形及本地规则 |
| data/corpus.csv、analysis/build.py | 英语样本及 Python 处理 |
| tests | 数据与浏览器回归测试 |

未接入 DeepSeek 或任何远程模型。其他 12 词、教师工作台和多人账号不在本次范围。实际测试环境、发现的问题与边界记录在 [测试报告](docs/TESTS.md)。插画用内置 ImageGen 制作，见 [提示词与文件](docs/ART.md)。第三方依赖见 [许可](docs/THIRD_PARTY.txt)。

可选操作：在项目根目录执行 `node portable.mjs`，把最新构建和图像、字体、许可合并为独立的 Island-Offline.html。
