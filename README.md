# 代谢图志 · Metabolic Plates

一张可漫游的生化代谢知识图谱：把**糖代谢**（糖酵解、糖异生、糖原、磷酸戊糖途径、三羧酸循环、氧化磷酸化）、**脂质代谢**（脂肪酸合成与 β-氧化、甘油三酯、酮体、胆固醇、磷脂、脂蛋白）与**尿素循环 / 氮代谢**画在同一张网络里，并把催化它们的酶、变构与激素调控、器官情境和临床关联一起呈现。

本项目为独立教学可视化，参考了原站的知识组织方式，但采用**明亮纸本图版（bright paper plate）**的视觉方向：米白/淡紫纸面、墨线、青蓝标题框、赭石/胭脂/群青/紫灰模块色、楷体标题与手写式结构速写。所有代码、文案、数据组织与视觉系统均为重新实现，品牌、首屏图版与图形语言均已重新设计。

---

## 快速开始

无需安装、无需构建。直接双击打开：

```
metabo-atlas/index.html
```

如需通过本地服务器访问（推荐，便于分享）：

```bash
cd metabo-atlas
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

兼容现代 Chromium / Edge / Firefox / Safari；已在 Edge 159 上做桌面与 390 × 844 移动端渲染验证。

---

## 视觉与版式

- **纸本图版**：淡紫纸面 + 细点阵 + 蓝/粉/赭石柔光，白卡片与墨线形成“教科书图版”层次。
- **手写标题**：楷体大标题、蓝色高亮标题框、荧光笔式段落标记；首屏是一张手绘式“代谢枢纽板”（葡萄糖 → 丙酮酸 → 乙酰 CoA → TCA，再分叉到脂肪酸/胆固醇与尿素），底部另有一排葡萄糖/丙酮酸/乙酰 CoA/尿素的结构简式速写。
- **图谱**：浅色画布上的彩色反应线、白底墨线节点；调控边用绿/红虚线区分激活与抑制。
- **图谱阅读**：保留拖拽、缩放、搜索、通路聚焦、知识卡和索引等全部交互。

> 结构速写为教学简式，不是完整的立体化学结构；用于呼应通路与分子式，不替代结构式教学。

---

## 内容规模

| 项目 | 数量 |
| --- | --- |
| 图谱节点 | 71（58 个代谢物/辅因子/调控物 + 10 个关键酶 + 3 个调控信号） |
| 主通路 | 20 |
| 酶索引 | 56（EC 编号、基因、定位、调控、疾病、药物） |
| 器官情境 | 8（肝、骨骼肌、脂肪、脑、红细胞、肾、心肌、小肠） |
| 跨通路枢纽 | 8（G-6-P、丙酮酸、乙酰 CoA、OAA、α-KG、延胡索酸、天冬氨酸、NADPH） |
| 反应边 | 61 条反应边 + 10 条酶-底物锚定 + 17 条调控边 |

**通路覆盖**

- 糖类：糖酵解、糖异生、糖原合成、糖原分解、磷酸戊糖途径、丙酮酸氧化脱羧、三羧酸循环、氧化磷酸化、乳酸生成、Cori 循环
- 脂质：脂肪酸从头合成、脂肪酸 β-氧化、甘油三酯周转、酮体生成与利用、胆固醇合成、磷脂合成、脂蛋白运输
- 氮：尿素循环、转氨与氧化脱氨、葡萄糖-丙氨酸循环

**串联方式**

1. 共享代谢物（如 G-6-P、丙酮酸、乙酰 CoA、OAA、延胡索酸、天冬氨酸）形成跨通路边；
2. 关键酶节点承载变构/激素调控边（F-2,6-BP、柠檬酸、ATP、NADPH、丙二酰 CoA、AMPK、胰岛素、胰高血糖素等）；
3. 「枢纽」视图解释 8 个分子的分流逻辑；
4. 「通路耦合榜」按共享节点数自动计算最紧密的通路对；
5. 「生理情境」把局部通路放回器官与器官间底物循环（Cori、葡萄糖-丙氨酸、Randle、酮体穿梭）。

---

## 交互

- **图谱**：拖拽平移、滚轮/双指缩放、拖动节点、点击打开知识卡；双击空白复位。
- **模块筛选**：全部 / 糖类 / 脂质 / 氮 / 调控，自动聚焦到对应模块。
- **搜索**：`Ctrl K`（macOS 为 `⌘K`）或 `/`，检索代谢物、通路、酶、EC 编号；方向键选择、回车打开。
- **通路聚焦**：在通路卡片中点击「在图谱中聚焦整条通路」，只保留该通路的节点与反应。
- **知识卡**：显示分子式/分子量或 EC/基因、功能机制、所属通路、上下游反应、调控与临床关联。
- **索引**：分子 / 酶 / 通路三个标签页，支持即时筛选与点击跳转。
- **移动端**：图谱可单指拖动、双指缩放；知识卡为底部抽屉；通路反应链改为卡片式布局。

---

## 文件结构

```
metabo-atlas/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   ├── main.css          # 基础布局、组件与响应式骨架
    │   └── paper.css         # 明亮纸本图版主题（覆盖层）
    └── js/
        ├── data-core.js      # 模块、58 个代谢物、调控信号、调控边、酶-底物锚定
        ├── data-enzymes.js   # 56 个酶的索引 + 10 个图谱酶节点
        ├── data-pathways.js  # 20 条通路、8 个器官情境、8 个枢纽
        ├── graph.js          # Canvas 图谱引擎（布局、缩放、拖拽、标签避让、双指缩放）
        └── app.js            # 视图渲染、搜索、知识卡、弹窗、索引、滚动导航
```

---

## 数据模型（便于扩展）

`data-core.js` 中的代谢物：

```js
{
  id, name, en, abbr, formula, mw,
  module: 'carb' | 'lipid' | 'nitrogen' | 'regulatory',
  kind: 'metabolite' | 'cofactor' | 'regulator',
  x, y,                 // 世界坐标，手工锚定以保持通路邻域语义
  role, detail, clinical
}
```

`data-pathways.js` 中的通路：

```js
{
  id, no, name, en, module, compartment,
  summary, nodes: [...], // 用于高亮与耦合计算
  steps: [{ from, to, enzyme, ec, cof, dG, note }],
  extraEdges: [...],     // 同一反应的第二产物边（不重复计入步骤数）
  net, energy,
  regulation: { act: [], inh: [], hormone: '' },
  disease
}
```

新增一个代谢物或通路时：

1. 在 `data-core.js` 添加节点并给出 `x/y`；
2. 在 `data-pathways.js` 添加通路与步骤（`from`/`to` 使用节点 id）；
3. 如需新酶节点，在 `data-enzymes.js` 增加酶并设置 `graph: { x, y }`；
4. 页面统计与索引会自动更新。

---

## 科学说明与边界

- 通路步骤、EC 编号、辅因子、净反应与能量结算参考 *Lehninger Principles of Biochemistry*、*Biochemistry (Berg/Stryer)*、*Harper's Illustrated Biochemistry*，并与 KEGG / BRENDA / NCBI Gene 的公开条目交叉核对。
- `ΔG°′` 为标准转变自由能（pH 7.0、25 °C、1 mol/L），用于判断反应方向；体内实际 ΔG 受底物浓度、区室 pH 与酶偶联影响，不能直接等同。
- 疾病、药物与基因信息为教学摘要，不构成诊断或治疗建议。
- 图中节点位置为人工设计的「代谢地图」布局，不代表真实的细胞空间距离；区室信息以文字标注为准。

## 参考

- Nelson, D. L. & Cox, M. M. *Lehninger Principles of Biochemistry*, 8th ed.
- Berg, J. M., Tymoczko, J. L. & Stryer, L. *Biochemistry*, 9th ed.
- Rodwell, V. W. et al. *Harper's Illustrated Biochemistry*, 31st ed.
- KEGG PATHWAY Database — map00010, map00020, map00030, map00220, map00620, map04910
- BRENDA Enzyme Database — EC numbers, cofactors, kinetics
- NCBI Gene / OMIM — genes and inherited metabolic disorders

---

© 2026 Metabolic Plates · 独立教学项目 · 不用于临床决策
