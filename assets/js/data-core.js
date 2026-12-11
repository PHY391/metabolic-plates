/* 代谢图志 · Metabolic Plates — 核心数据
 * 模块、代谢物、调控信号、跨通路调控边、酶-底物连线
 * 所有坐标均为世界坐标（图谱画布），由 layout 直接读取。
 */

window.MODULES = {
  carb: {
    id: 'carb',
    name: '糖类代谢',
    en: 'Carbohydrate',
    color: '#B8791F',
    soft: 'rgba(242,178,92,.14)',
    desc: '糖酵解、糖异生、糖原、磷酸戊糖途径与三羧酸循环'
  },
  lipid: {
    id: 'lipid',
    name: '脂质代谢',
    en: 'Lipid',
    color: '#B54B5E',
    soft: 'rgba(255,127,159,.14)',
    desc: '脂肪酸合成与氧化、甘油三酯、酮体、胆固醇与脂蛋白'
  },
  nitrogen: {
    id: 'nitrogen',
    name: '氮与尿素',
    en: 'Nitrogen',
    color: '#2F5FA8',
    soft: 'rgba(111,168,255,.14)',
    desc: '转氨、脱氨、氨的转运与尿素循环'
  },
  regulatory: {
    id: 'regulatory',
    name: '能量与调控',
    en: 'Regulation',
    color: '#6E5597',
    soft: 'rgba(177,140,255,.14)',
    desc: 'ATP/NADH/NADPH、F-2,6-BP、胰岛素、胰高血糖素与 AMPK'
  }
};

/* ------------------------------------------------------------------ *
 * 代谢物：58 个节点
 * kind: metabolite | cofactor | regulator
 * ------------------------------------------------------------------ */
window.METABOLITES = [
  /* ---------------- 糖酵解 ---------------- */
  {
    id: 'glc', name: '葡萄糖', en: 'Glucose', abbr: 'Glc', formula: 'C₆H₁₂O₆', mw: '180.16',
    module: 'carb', kind: 'metabolite', x: 880, y: 300,
    role: '全身能量的中心底物，也是糖异生与糖原分解的终产物。',
    detail: '经 GLUT 家族转运进入细胞后，被己糖激酶或葡糖激酶磷酸化为 G-6-P，从此带上电荷、难以自由穿膜。肝（GLUT2/GCK）把血糖缓冲为糖原，肌肉与脂肪（GLUT4）则在胰岛素信号下摄取葡萄糖。',
    clinical: '糖尿病时 GLUT4 转位受损；SGLT2 抑制剂通过促进尿糖排泄降低血糖。'
  },
  {
    id: 'g6p', name: '葡糖-6-磷酸', en: 'Glucose-6-phosphate', abbr: 'G-6-P', formula: 'C₆H₁₃O₉P', mw: '260.14',
    module: 'carb', kind: 'metabolite', x: 880, y: 400,
    role: '糖代谢的总分流点：进入糖酵解、糖原合成、磷酸戊糖途径或糖异生。',
    detail: 'G-6-P 既是己糖激酶的产物，也是糖原分解与糖异生的汇合点。它的流向由激素、能量电荷与各途径限速酶的变构调控共同决定，是“代谢交通警察”最集中的路口。',
    clinical: '葡糖-6-磷酸酶（G6Pase）缺乏导致 von Gierke 病（I 型糖原累积症），表现为严重空腹低血糖与肝大。'
  },
  {
    id: 'f6p', name: '果糖-6-磷酸', en: 'Fructose-6-phosphate', abbr: 'F-6-P', formula: 'C₆H₁₃O₉P', mw: '260.14',
    module: 'carb', kind: 'metabolite', x: 880, y: 480,
    role: '糖酵解与磷酸戊糖途径的交汇点，F-2,6-BP 在此决定碳流方向。',
    detail: 'F-6-P 由 G-6-P 异构而来，可被 PFK-1 磷酸化为 F-1,6-BP，也可经 PPP 的非氧化阶段回流补充。它同时是己糖胺途径与糖基化前体的入口。',
    clinical: 'PFK-1 缺陷（Tarui 病）导致运动性肌痛与溶血；F-6-P 过多可进入己糖胺途径，与胰岛素抵抗相关。'
  },
  {
    id: 'f16bp', name: '果糖-1,6-二磷酸', en: 'Fructose-1,6-bisphosphate', abbr: 'F-1,6-BP', formula: 'C₆H₁₄O₁₂P₂', mw: '340.12',
    module: 'carb', kind: 'metabolite', x: 880, y: 555,
    role: '糖酵解第一次“承诺”步骤的产物，也是糖异生的关键反向调控点。',
    detail: 'PFK-1 与 FBPase-1 围绕 F-1,6-BP 构成一对方向相反、互不兼容的开关：同一时刻只有一条通路被打开。F-2,6-BP 同时激活 PFK-1、抑制 FBPase-1，是肝脏糖流方向最灵敏的调节器。',
    clinical: 'FBPase-1 缺乏引起空腹低血糖、乳酸酸中毒与肝大。'
  },
  {
    id: 'dhap', name: '二羟丙酮磷酸', en: 'Dihydroxyacetone phosphate', abbr: 'DHAP', formula: 'C₃H₇O₆P', mw: '170.06',
    module: 'carb', kind: 'metabolite', x: 790, y: 630,
    role: '甘油-3-磷酸的前体，把糖代谢与甘油三酯、磷脂合成连接起来。',
    detail: 'DHAP 与 G-3-P 由磷酸丙糖异构酶快速互变。在脂肪与肝脏中，DHAP 经甘油-3-磷酸脱氢酶还原为甘油-3-磷酸，成为脂质合成的骨架。',
    clinical: '甘油激酶缺乏时甘油无法再利用，依赖 DHAP 途径合成甘油-3-磷酸。'
  },
  {
    id: 'g3p', name: '甘油醛-3-磷酸', en: 'Glyceraldehyde-3-phosphate', abbr: 'G-3-P', formula: 'C₃H₇O₆P', mw: '170.06',
    module: 'carb', kind: 'metabolite', x: 900, y: 630,
    role: '糖酵解产能阶段的起点，也是磷酸戊糖途径非氧化阶段的回流产物。',
    detail: 'GAPDH 在此把醛基氧化为高能酰基磷酸，并将 NAD⁺ 还原为 NADH。糖异生时，G-3-P 与 DHAP 缩合重新生成 F-1,6-BP。',
    clinical: 'GAPDH 是糖酵解通量的常用标志酶；其胞质定位也参与转录后调控。'
  },
  {
    id: 'bpg13', name: '1,3-二磷酸甘油酸', en: '1,3-Bisphosphoglycerate', abbr: '1,3-BPG', formula: 'C₃H₈O₁₀P₂', mw: '266.04',
    module: 'carb', kind: 'metabolite', x: 900, y: 705,
    role: '高能酰基磷酸中间体，直接驱动底物水平磷酸化。',
    detail: '其 C1 位的酰基磷酸水解自由能极高（约 −49 kJ/mol），足以把 ADP 磷酸化为 ATP。1,3-BPG 也是红细胞 2,3-BPG 旁路的中间体。',
    clinical: '2,3-BPG 升高可降低血红蛋白氧亲和力，见于高原、贫血与慢性缺氧。'
  },
  {
    id: 'pg3', name: '3-磷酸甘油酸', en: '3-Phosphoglycerate', abbr: '3-PG', formula: 'C₃H₇O₇P', mw: '186.06',
    module: 'carb', kind: 'metabolite', x: 900, y: 775,
    role: '糖酵解中第一个 ATP 已经生成的节点；也是 2,3-BPG 旁路的起点。',
    detail: '磷酸甘油酸激酶把 1,3-BPG 的高能磷酸转移给 ADP，生成 3-PG 与 ATP。变位酶再把它转为 2-PG。',
    clinical: '磷酸甘油酸激酶缺乏是罕见的溶血性贫血原因。'
  },
  {
    id: 'pg2', name: '2-磷酸甘油酸', en: '2-Phosphoglycerate', abbr: '2-PG', formula: 'C₃H₇O₇P', mw: '186.06',
    module: 'carb', kind: 'metabolite', x: 900, y: 840,
    role: '烯醇化酶的底物，经脱水形成高能的磷酸烯醇式丙酮酸。',
    detail: '2-PG 在烯醇化酶作用下脱水，使磷酸基团处于烯醇式高能状态，为下一步底物水平磷酸化准备 ~61 kJ/mol 的水解自由能。',
    clinical: '烯醇化酶（NSE）是神经内分泌肿瘤的血清标志物。'
  },
  {
    id: 'pep', name: '磷酸烯醇式丙酮酸', en: 'Phosphoenolpyruvate', abbr: 'PEP', formula: 'C₃H₅O₆P', mw: '168.04',
    module: 'carb', kind: 'metabolite', x: 900, y: 915,
    role: '糖酵解第二个底物水平磷酸化位点，也是糖异生绕过丙酮酸的入口。',
    detail: 'PEP 的高能烯醇磷酸由丙酮酸激酶转移给 ADP，生成第二个 ATP。糖异生时 PEPCK 消耗一分子 GTP，把 OAA 脱羧并磷酸化为 PEP，从而绕过不可逆的 PK 反应。',
    clinical: 'PEPCK 表达受胰高血糖素与糖皮质激素诱导，是空腹血糖的主要贡献者。'
  },
  {
    id: 'pyr', name: '丙酮酸', en: 'Pyruvate', abbr: 'Pyr', formula: 'C₃H₄O₃', mw: '88.06',
    module: 'carb', kind: 'metabolite', x: 900, y: 995,
    role: '糖、脂、氨基酸代谢的十字路口：可还原为乳酸、转氨为丙氨酸、羧化为 OAA 或氧化脱羧为乙酰 CoA。',
    detail: '丙酮酸的去向由细胞氧化还原状态、能量需求和酶表达决定：缺氧时 LDH 将其还原为乳酸并再生 NAD⁺；肝与肾中 PC 将其羧化为 OAA 进入糖异生；线粒体中 PDH 将其氧化脱羧为乙酰 CoA。',
    clinical: 'PDH 缺乏或砷中毒时丙酮酸堆积、乳酸酸中毒；运动后血乳酸升高部分来自丙酮酸还原。'
  },
  {
    id: 'lac', name: '乳酸', en: 'Lactate', abbr: 'Lac', formula: 'C₃H₆O₃', mw: '90.08',
    module: 'carb', kind: 'metabolite', x: 770, y: 1070,
    role: '缺氧与快缩肌糖酵解的终产物，经 Cori 循环回到肝脏再生成葡萄糖。',
    detail: 'LDH 把丙酮酸还原为乳酸，同时把 NADH 氧化为 NAD⁺，使糖酵解在无氧条件下继续。乳酸并非“废物”：它是重要的糖异生前体和信号分子，可被心肌、脑与肝脏摄取。',
    clinical: '乳酸酸中毒见于休克、缺氧、二甲双胍蓄积与肿瘤 Warburg 效应。'
  },

  /* ---------------- 三羧酸循环 ---------------- */
  {
    id: 'accoa', name: '乙酰辅酶 A', en: 'Acetyl-CoA', abbr: 'AcCoA', formula: 'C₂₃H₃₈N₇O₁₇P₃S', mw: '809.57',
    module: 'carb', kind: 'metabolite', x: 1050, y: 610,
    role: '二碳单位进入 TCA 的唯一入口，也是脂肪酸与胆固醇合成的原料。',
    detail: '乙酰 CoA 由丙酮酸脱氢酶复合体、β-氧化与生酮氨基酸分解产生，其乙酰基只能进入 TCA 被氧化，不能净转化为葡萄糖（PDH 反应不可逆）。它还是组蛋白乙酰化的乙酰基供体，把代谢状态与表观遗传连接起来。',
    clinical: 'PDH 缺乏或硫胺素缺乏时乙酰 CoA 生成受阻；乙酰 CoA 堆积促进组蛋白乙酰化。'
  },
  {
    id: 'cit', name: '柠檬酸', en: 'Citrate', abbr: 'Cit', formula: 'C₆H₈O₇', mw: '192.12',
    module: 'carb', kind: 'metabolite', x: 1240, y: 690,
    role: 'TCA 的第一个产物，也是胞质脂肪酸合成的乙酰基搬运者。',
    detail: '柠檬酸合酶把乙酰 CoA 与 OAA 缩合为柠檬酸。线粒体柠檬酸可经三羧酸转运体进入胞质，由 ATP-柠檬酸裂解酶（ACLY）重新裂解为乙酰 CoA 与 OAA，为脂肪酸合成供料。',
    clinical: '柠檬酸是 PFK-1 的变构抑制剂，也是 ACC 的激活剂：一次反应同时“刹车”糖酵解、“踩油门”脂质合成。'
  },
  {
    id: 'isocit', name: '异柠檬酸', en: 'Isocitrate', abbr: 'IsoCit', formula: 'C₆H₈O₇', mw: '192.12',
    module: 'carb', kind: 'metabolite', x: 1370, y: 665,
    role: 'TCA 第一次氧化脱羧的底物，产生 NADH 与 CO₂。',
    detail: '顺乌头酸酶把柠檬酸异构为异柠檬酸。异柠檬酸脱氢酶（IDH）催化第一次氧化脱羧，是 TCA 的主要限速步骤之一，其产物 α-酮戊二酸也可回补氨基酸代谢。',
    clinical: 'IDH1/2 功能获得性突变产生 2-羟基戊二酸，见于胶质瘤与急性髓系白血病，是精准治疗靶点。'
  },
  {
    id: 'akg', name: 'α-酮戊二酸', en: 'α-Ketoglutarate', abbr: 'α-KG', formula: 'C₅H₆O₅', mw: '146.10',
    module: 'carb', kind: 'metabolite', x: 1470, y: 735,
    role: '氨基酸转氨的枢纽：谷氨酸/谷氨酰胺的碳骨架，也是 TCA 的回补入口。',
    detail: 'α-KG 由谷氨酸经谷氨酸脱氢酶或转氨酶生成，可进入 TCA 氧化，也可作为氮的暂时载体。它还是多种双加氧酶（如 TET、组蛋白去甲基化酶）的辅底物，参与表观遗传调控。',
    clinical: 'α-KG 脱氢酶缺乏导致 α-酮戊二酸尿症；IDH 突变产生的 2-HG 会抑制 α-KG 依赖的双加氧酶。'
  },
  {
    id: 'succoa', name: '琥珀酰辅酶 A', en: 'Succinyl-CoA', abbr: 'SucCoA', formula: 'C₂₅H₄₀N₇O₁₉P₃S', mw: '867.63',
    module: 'carb', kind: 'metabolite', x: 1480, y: 840,
    role: 'TCA 唯一的高能硫酯中间体，驱动 GTP/ATP 的底物水平磷酸化。',
    detail: 'α-KG 脱氢酶产生琥珀酰 CoA，其硫酯键水解自由能足以驱动 GDP 或 ADP 磷酸化。琥珀酰 CoA 也是血红素合成与酮体利用的中间体。',
    clinical: '琥珀酰 CoA 合成酶缺乏引起 Leigh 样脑病；甲基丙二酸血症中琥珀酰 CoA 代谢受阻。'
  },
  {
    id: 'succ', name: '琥珀酸', en: 'Succinate', abbr: 'Succ', formula: 'C₄H₆O₄', mw: '118.09',
    module: 'carb', kind: 'metabolite', x: 1390, y: 915,
    role: '琥珀酸脱氢酶（复合体 II）的底物，把 TCA 与呼吸链直接相连。',
    detail: '琥珀酸脱氢酶是唯一嵌在线粒体内膜的 TCA 酶，也是呼吸链复合体 II。琥珀酸氧化产生 FADH₂，电子直接进入泛醌池。',
    clinical: 'SDH 亚基突变见于遗传性副神经节瘤与嗜铬细胞瘤；琥珀酸堆积可抑制 HIF 羟化酶，模拟缺氧。'
  },
  {
    id: 'fum', name: '延胡索酸', en: 'Fumarate', abbr: 'Fum', formula: 'C₄H₄O₄', mw: '116.07',
    module: 'carb', kind: 'metabolite', x: 1265, y: 905,
    role: 'TCA 与尿素循环的共享中间体，连接碳代谢与氮代谢。',
    detail: '尿素循环的精氨酸琥珀酸裂解酶释放延胡索酸；延胡索酸再经延胡索酸酶水合为苹果酸、氧化为 OAA，并转氨为天冬氨酸，构成天冬氨酸-精氨酸穿梭。',
    clinical: '延胡索酸酶缺乏引起多发性皮肤平滑肌瘤与肾细胞癌；FH 突变与遗传性平滑肌瘤病相关。'
  },
  {
    id: 'mal', name: '苹果酸', en: 'Malate', abbr: 'Mal', formula: 'C₄H₆O₅', mw: '134.09',
    module: 'carb', kind: 'metabolite', x: 1210, y: 820,
    role: '苹果酸-天冬氨酸穿梭的核心，把线粒体还原当量运往胞质。',
    detail: '胞质苹果酸脱氢酶把 OAA 还原为苹果酸，苹果酸进入线粒体后再氧化为 OAA，从而把 NADH 的还原力“搬运”进线粒体。糖异生时苹果酸还承担 OAA 出线粒体的转运任务。',
    clinical: '苹果酸-天冬氨酸穿梭是肝脏糖异生与尿素循环协同的关键环节。'
  },
  {
    id: 'oaa', name: '草酰乙酸', en: 'Oxaloacetate', abbr: 'OAA', formula: 'C₄H₄O₅', mw: '132.07',
    module: 'carb', kind: 'metabolite', x: 1215, y: 735,
    role: 'TCA 的起点与糖异生的直接前体，但线粒体膜不可自由通透。',
    detail: 'OAA 必须经苹果酸或天冬氨酸形式转运出线粒体，再在胞质中恢复为 OAA，由 PEPCK 脱羧生成 PEP。它也是尿素循环中天冬氨酸的碳骨架来源。',
    clinical: 'OAA 与乙酰 CoA 缩合启动 TCA；饥饿时 OAA 被抽往糖异生，乙酰 CoA 转向酮体生成。'
  },

  /* ---------------- 糖原 ---------------- */
  {
    id: 'g1p', name: '葡糖-1-磷酸', en: 'Glucose-1-phosphate', abbr: 'G-1-P', formula: 'C₆H₁₃O₉P', mw: '260.14',
    module: 'carb', kind: 'metabolite', x: 500, y: 700,
    role: '糖原合成与分解的共同中间体，由磷酸葡糖变位酶与 G-6-P 互变。',
    detail: '糖原磷酸化酶从糖原非还原端释放 G-1-P；糖原合酶则通过 UDP-葡萄糖把葡萄糖残基加到糖原链上。G-1-P 与 G-6-P 的平衡由磷酸葡糖变位酶维持。',
    clinical: '磷酸葡糖变位酶缺乏可导致糖原累积症 XIV 型。'
  },
  {
    id: 'udpg', name: 'UDP-葡萄糖', en: 'UDP-glucose', abbr: 'UDPG', formula: 'C₁₅H₂₄N₂O₁₇P₂', mw: '566.30',
    module: 'carb', kind: 'metabolite', x: 500, y: 800,
    role: '糖原合酶的活化葡萄糖供体，UTP 驱动糖原链延长。',
    detail: 'UDP-葡萄糖焦磷酸化酶把 G-1-P 与 UTP 缩合为 UDPG，释放焦磷酸，反应不可逆。糖原合酶将葡萄糖残基转移至糖原非还原端，分支酶再生成 α-1,6 分支。',
    clinical: '糖原合酶缺乏导致糖原累积症 0 型，表现为空腹低血糖与餐后高血糖。'
  },
  {
    id: 'glycogen', name: '糖原', en: 'Glycogen', abbr: 'Glycogen', formula: '(C₆H₁₀O₅)ₙ', mw: '聚合物',
    module: 'carb', kind: 'metabolite', x: 360, y: 760,
    role: '肝脏与肌肉的葡萄糖储备，分支结构决定其动员速度。',
    detail: '糖原是由 α-1,4 糖苷键主链与 α-1,6 分支构成的高度分支聚合物，每个非还原端都可被磷酸化酶同时切割。肝糖原维持血糖，肌糖原只供自身收缩。',
    clinical: '糖原累积症按缺陷酶分为 0–XV 型；Pompe 病（II 型）为溶酶体酸性 α-葡糖苷酶缺乏。'
  },

  /* ---------------- 磷酸戊糖途径 ---------------- */
  {
    id: 'pgl', name: '6-磷酸葡糖酸内酯', en: '6-Phosphoglucono-δ-lactone', abbr: '6-PGL', formula: 'C₆H₁₁O₉P', mw: '258.12',
    module: 'carb', kind: 'metabolite', x: 735, y: 320,
    role: 'PPP 氧化阶段的第一个产物，由 G6PD 催化生成。',
    detail: 'G6PD 把 G-6-P 的 C1 氧化为内酯，同时将 NADP⁺ 还原为 NADPH。内酯随后被内酯酶水解为 6-磷酸葡糖酸，避免内酯积累。',
    clinical: 'G6PD 缺乏时该步骤受阻，红细胞 NADPH 不足，遇氧化应激发生溶血。'
  },
  {
    id: 'pg6', name: '6-磷酸葡糖酸', en: '6-Phosphogluconate', abbr: '6-PG', formula: 'C₆H₁₃O₁₀P', mw: '276.14',
    module: 'carb', kind: 'metabolite', x: 650, y: 365,
    role: 'PPP 氧化脱羧的底物，产生第二个 NADPH 与 CO₂。',
    detail: '6-磷酸葡糖酸脱氢酶催化氧化脱羧，生成核酮糖-5-磷酸。此步是 PPP 氧化阶段第二个 NADPH 的来源。',
    clinical: '6-磷酸葡糖酸脱氢酶缺乏也可引起轻度溶血。'
  },
  {
    id: 'ru5p', name: '核酮糖-5-磷酸', en: 'Ribulose-5-phosphate', abbr: 'Ru-5-P', formula: 'C₅H₁₁O₈P', mw: '230.11',
    module: 'carb', kind: 'metabolite', x: 560, y: 320,
    role: 'PPP 的枢纽磷酸戊糖，可异构化为 R5P 或差向异构化为 Xu5P。',
    detail: 'Ru-5-P 是氧化阶段与合成阶段的交汇点：需要核苷酸时转为 R5P，需要 NADPH 时继续进入非氧化重排，最终回流为 F-6-P 与 G-3-P。',
    clinical: 'PPP 通量受 NADPH/NADP⁺ 比值调控，红细胞中尤为关键。'
  },
  {
    id: 'r5p', name: '核糖-5-磷酸', en: 'Ribose-5-phosphate', abbr: 'R-5-P', formula: 'C₅H₁₁O₈P', mw: '230.11',
    module: 'carb', kind: 'metabolite', x: 500, y: 235,
    role: '核苷酸合成的核糖来源，也是 PPP “合成模式”的产物。',
    detail: 'R5P 经磷酸核糖焦磷酸合成酶（PRPP）活化后进入嘌呤与嘧啶合成。快速增殖细胞常同时上调 PPP 与核苷酸合成。',
    clinical: '肿瘤细胞依赖 PPP 提供核糖与 NADPH；G6PD 是高表达靶点之一。'
  },
  {
    id: 'xu5p', name: '木酮糖-5-磷酸', en: 'Xylulose-5-phosphate', abbr: 'Xu-5-P', formula: 'C₅H₁₁O₈P', mw: '230.11',
    module: 'carb', kind: 'metabolite', x: 620, y: 200,
    role: '非氧化 PPP 的转酮醇酶底物，参与碳骨架重排。',
    detail: 'Xu-5-P 由 Ru-5-P 差向异构化生成，是转酮醇酶（TKT）的供体。它还能激活 ChREBP，把糖 availability 转化为脂肪合成基因表达。',
    clinical: 'Xu-5-P 通过 ChREBP 促进脂肪生成，是高碳水饮食导致脂肪肝的机制之一。'
  },
  {
    id: 's7p', name: '景天庚酮糖-7-磷酸', en: 'Sedoheptulose-7-phosphate', abbr: 'S-7-P', formula: 'C₇H₁₅O₁₀P', mw: '290.16',
    module: 'carb', kind: 'metabolite', x: 475, y: 390,
    role: '非氧化 PPP 的七碳中间体，由转酮醇酶反应生成。',
    detail: 'S-7-P 在转醛醇酶作用下把二碳单位转移给 E-4-P，生成 F-6-P。该可逆重排使 PPP 能灵活适配 NADPH 与核糖的需求比例。',
    clinical: '转醛醇酶缺乏与多发性骨髓瘤治疗耐药相关研究受到关注。'
  },
  {
    id: 'e4p', name: '赤藓糖-4-磷酸', en: 'Erythrose-4-phosphate', abbr: 'E-4-P', formula: 'C₄H₉O₇P', mw: '200.08',
    module: 'carb', kind: 'metabolite', x: 585, y: 440,
    role: '非氧化 PPP 的四碳中间体，连接糖代谢与芳香族化合物合成。',
    detail: '在植物与微生物中，E-4-P 与 PEP 缩合进入莽草酸途径合成芳香族氨基酸；人体中它主要作为 PPP 重排的中间体回流至 F-6-P 与 G-3-P。',
    clinical: '人体不进行莽草酸途径，但 E-4-P 水平与氧化应激、代谢重编程相关。'
  },

  /* ---------------- 脂质 ---------------- */
  {
    id: 'palm', name: '棕榈酸', en: 'Palmitate (C16:0)', abbr: 'C16:0', formula: 'C₁₆H₃₂O₂', mw: '256.42',
    module: 'lipid', kind: 'metabolite', x: 1860, y: 350,
    role: '16 碳饱和脂肪酸，脂肪酸合成与 β-氧化的标准模型底物。',
    detail: '棕榈酸由脂肪酸合酶以乙酰 CoA 与丙二酰 CoA 为原料合成，是饱和脂肪酸的母体；经去饱和与延长可生成其他脂肪酸。它也是脂毒性与炎症信号的重要介质。',
    clinical: '棕榈酸升高与胰岛素抵抗、心肌脂毒性相关；饱和脂肪摄入与 LDL 升高相关。'
  },
  {
    id: 'acylcoa', name: '脂酰辅酶 A', en: 'Acyl-CoA', abbr: 'Acyl-CoA', formula: 'R-CO-SCoA', mw: '随链长变化',
    module: 'lipid', kind: 'metabolite', x: 1930, y: 450,
    role: '脂肪酸的活化形式，肉碱穿梭将其送入线粒体进行 β-氧化。',
    detail: '脂酰 CoA 合成酶消耗 ATP（生成 AMP + PPi，相当于两个高能键）把脂肪酸活化。长链脂酰 CoA 不能直接穿过线粒体内膜，须由 CPT1 转为脂酰肉碱。',
    clinical: 'CPT1/CPT2 缺乏导致运动性肌痛、肌红蛋白尿与低酮性低血糖。'
  },
  {
    id: 'malcoa', name: '丙二酰辅酶 A', en: 'Malonyl-CoA', abbr: 'Malonyl-CoA', formula: 'C₂₄H₃₈N₇O₁₉P₃S', mw: '853.58',
    module: 'lipid', kind: 'metabolite', x: 1700, y: 400,
    role: '脂肪酸合成的二碳供体，也是 CPT1 的生理性抑制剂。',
    detail: '乙酰 CoA 羧化酶（ACC）消耗 ATP 与 CO₂ 生成丙二酰 CoA。它既是 FAS 的延伸单位，又抑制 CPT1，阻止新合成的脂肪酸同时被氧化——合成与氧化不会空转对冲。',
    clinical: 'AMPK 磷酸化并抑制 ACC，降低丙二酰 CoA，从而解除 CPT1 抑制、促进脂肪酸氧化。'
  },
  {
    id: 'acacoa', name: '乙酰乙酰辅酶 A', en: 'Acetoacetyl-CoA', abbr: 'AcAcCoA', formula: 'C₂₅H₄₀N₇O₁₈P₃S', mw: '851.63',
    module: 'lipid', kind: 'metabolite', x: 1990, y: 600,
    role: 'β-氧化硫解产物与生酮前体，位于乙酰 CoA 与酮体之间。',
    detail: 'β-氧化最后一轮由硫解酶释放乙酰 CoA；两分子乙酰 CoA 也可经硫解酶逆向缩合为乙酰乙酰 CoA，进入酮体生成。',
    clinical: '乙酰乙酰 CoA 硫解酶缺乏导致酮体生成障碍与高脂血症。'
  },
  {
    id: 'hmgcoa', name: 'HMG-辅酶 A', en: 'HMG-CoA', abbr: 'HMG-CoA', formula: 'C₂₇H₄₄N₇O₂₀P₃S', mw: '911.68',
    module: 'lipid', kind: 'metabolite', x: 2090, y: 700,
    role: '胆固醇合成与酮体生成的共同中间体，两条通路在此分叉。',
    detail: 'HMG-CoA 由 HMG-CoA 合酶（HMGCS）生成。线粒体 HMGCS2 把 HMG-CoA 引向酮体；胞质/内质网 HMG-CoA 还原酶（HMGCR）则把它还原为甲羟戊酸，进入胆固醇合成。',
    clinical: '他汀类药物抑制 HMGCR；HMGCS2 缺乏导致酮症性低血糖。'
  },
  {
    id: 'acac', name: '乙酰乙酸', en: 'Acetoacetate', abbr: 'AcAc', formula: 'C₄H₆O₃', mw: '102.09',
    module: 'lipid', kind: 'metabolite', x: 2180, y: 780,
    role: '酮体之一，可在肝外被重新活化为乙酰乙酰 CoA 利用。',
    detail: '乙酰乙酸由 HMG-CoA 裂解产生，可自发脱羧为丙酮，或在 BDH1 作用下还原为 β-羟丁酸。肝外组织经 SCOT 将其活化后裂解为两分子乙酰 CoA。',
    clinical: '糖尿病酮症酸中毒时乙酰乙酸与 β-羟丁酸显著升高，呼气带烂苹果味（丙酮）。'
  },
  {
    id: 'bhb', name: 'β-羟丁酸', en: 'β-Hydroxybutyrate', abbr: 'BHB', formula: 'C₄H₈O₃', mw: '104.10',
    module: 'lipid', kind: 'metabolite', x: 2190, y: 880,
    role: '肝脏输出的主要酮体，脑与肌肉在饥饿时的替代燃料。',
    detail: 'BHB 由乙酰乙酸还原生成，是血液中最丰富的酮体。它不仅是燃料，还能抑制组蛋白去乙酰化酶，参与氧化应激抵抗与基因表达调控。',
    clinical: '长期饥饿或生酮饮食时 BHB 可达 5–7 mM；DKA 时可达 20 mM 以上。'
  },
  {
    id: 'g3pl', name: '甘油-3-磷酸', en: 'Glycerol-3-phosphate', abbr: 'G-3-P(lipid)', formula: 'C₃H₉O₆P', mw: '172.07',
    module: 'lipid', kind: 'metabolite', x: 1770, y: 700,
    role: '甘油磷脂与甘油三酯的骨架，来自 DHAP 还原或甘油磷酸化。',
    detail: '脂肪与肝脏中，DHAP 经甘油-3-磷酸脱氢酶还原为 G-3-P；肝脏也可由甘油激酶磷酸化甘油生成。G-3-P 与两分子脂酰 CoA 缩合，进入磷脂酸途径。',
    clinical: '甘油激酶缺乏导致甘油尿与假性高甘油三酯血症。'
  },
  {
    id: 'pa', name: '磷脂酸', en: 'Phosphatidic acid', abbr: 'PA', formula: 'C₃₅H₆₉O₈P（二 C16:0）', mw: '672.9',
    module: 'lipid', kind: 'metabolite', x: 1850, y: 800,
    role: '磷脂酸：甘油三酯与磷脂合成的共同分支点。',
    detail: '甘油-3-磷酸经两次酰化生成磷脂酸。磷脂酸可被磷脂酸磷酸酶去磷酸化为二酰甘油（DAG），再合成甘油三酯；也可与 CTP 活化为 CDP-DAG，进入磷脂合成。',
    clinical: '磷脂酸还是 mTOR、PKC 等信号分子的脂质第二信使。'
  },
  {
    id: 'tag', name: '甘油三酯', en: 'Triacylglycerol', abbr: 'TAG', formula: 'C₅₁H₉₈O₆（三 C16:0）', mw: '807.3',
    module: 'lipid', kind: 'metabolite', x: 1950, y: 900,
    role: '能量密度最高的储能形式，主要储存在脂肪组织脂滴中。',
    detail: '甘油三酯由甘油骨架与三条脂肪酸链酯化而成，无水、还原度高，每克提供约 38 kJ。脂肪组织中 ATGL、HSL 与 MGL 依次水解 TAG，释放游离脂肪酸与甘油。',
    clinical: '内脏脂肪堆积导致脂毒性、胰岛素抵抗与脂肪肝；高三酰甘油血症是急性胰腺炎的危险因素。'
  },
  {
    id: 'chol', name: '胆固醇', en: 'Cholesterol', abbr: 'Chol', formula: 'C₂₇H₄₆O', mw: '386.65',
    module: 'lipid', kind: 'metabolite', x: 2200, y: 240,
    role: '膜脂与类固醇激素前体，也是胆汁酸来源；合成受 HMGCR 严格调控。',
    detail: '胆固醇是动物细胞膜的刚性调节者，也是皮质醇、醛固酮、性激素、维生素 D 与胆汁酸的前体。人体每日约 700–900 mg 需求，饮食提供约 300 mg，其余由肝脏合成。',
    clinical: 'LDL 升高是动脉粥样硬化的核心危险因素；他汀抑制 HMGCR，PCSK9 抑制剂促进 LDLR 回收。'
  },
  {
    id: 'pl', name: '磷脂', en: 'Phospholipid (PC/PE/PS/PI)', abbr: 'PL', formula: '可变', mw: '可变',
    module: 'lipid', kind: 'metabolite', x: 2280, y: 430,
    role: '膜脂双分子层的主要成分，参与信号转导与脂蛋白结构。',
    detail: '磷脂酰胆碱（PC）由 Kennedy 途径合成，磷脂酰乙醇胺（PE）、丝氨酸（PS）与肌醇（PI）通过头基交换与 CDP-DAG 途径生成。PI 可被磷脂酶 C 水解为 IP₃ 与 DAG，是经典信号通路。',
    clinical: '肺表面活性物质缺乏导致新生儿呼吸窘迫；PS 外翻是细胞凋亡的“吃我”信号。'
  },

  /* ---------------- 氮与尿素 ---------------- */
  {
    id: 'nh4', name: '氨 / 铵离子', en: 'Ammonia / Ammonium', abbr: 'NH₄⁺', formula: 'NH₄⁺', mw: '18.04',
    module: 'nitrogen', kind: 'metabolite', x: 960, y: 1140,
    role: '氨基酸分解的含氮终产物，高浓度时具有神经毒性，必须被固定或排出。',
    detail: '氨主要来自谷氨酸脱氢酶、谷氨酰胺酶与肠道细菌。脑内氨累积会消耗 α-KG、抑制 TCA，并引起星形胶质细胞肿胀；肝脏经尿素循环把氨转化为无毒的尿素。',
    clinical: '肝硬化、尿素循环酶缺陷与 Reye 综合征可导致高氨血症、脑水肿与肝性脑病。'
  },
  {
    id: 'cp', name: '氨甲酰磷酸', en: 'Carbamoyl phosphate', abbr: 'CP', formula: 'CH₄NO₅P', mw: '141.02',
    module: 'nitrogen', kind: 'metabolite', x: 980, y: 1200,
    role: '尿素循环的第一个氮供体，由 CPS1 消耗 2 分子 ATP 合成。',
    detail: '线粒体 CPS1 以 NH₄⁺、HCO₃⁻ 与 2 ATP 生成氨甲酰磷酸，N-乙酰谷氨酸（NAG）为必需变构激活剂。胞质中另有 CPS2 参与嘧啶合成，两者定位与调控完全不同。',
    clinical: 'CPS1 缺乏导致高氨血症；NAG 合成障碍（NAGS 缺乏）可用 N-氨甲酰谷氨酸治疗。'
  },
  {
    id: 'orn', name: '鸟氨酸', en: 'Ornithine', abbr: 'Orn', formula: 'C₅H₁₂N₂O₂', mw: '132.16',
    module: 'nitrogen', kind: 'metabolite', x: 1100, y: 1140,
    role: '尿素循环的载体氨基酸，循环结束后再生，实现“催化剂”式循环。',
    detail: '鸟氨酸与氨甲酰磷酸缩合为瓜氨酸，最终在精氨酸酶作用下重新释放。鸟氨酸也是多胺（腐胺、精胺）合成的前体，参与细胞增殖。',
    clinical: '鸟氨酸氨甲酰转移酶（OTC）缺乏是最常见的尿素循环障碍，表现为高氨血症与乳清酸尿。'
  },
  {
    id: 'citrulline', name: '瓜氨酸', en: 'Citrulline', abbr: 'Cit', formula: 'C₆H₁₃N₃O₃', mw: '175.19',
    module: 'nitrogen', kind: 'metabolite', x: 1160, y: 1220,
    role: '尿素循环中间体，也是一氧化氮合成的副产物与氨基酸补充剂。',
    detail: '瓜氨酸由鸟氨酸与氨甲酰磷酸缩合生成，随后与天冬氨酸缩合为精氨酸琥珀酸。瓜氨酸-一氧化氮循环可在肾与内皮中再生精氨酸。',
    clinical: '瓜氨酸血症 I 型（ASS1 缺乏）表现为高氨血症与血瓜氨酸升高。'
  },
  {
    id: 'asa', name: '精氨酸琥珀酸', en: 'Argininosuccinate', abbr: 'ASA', formula: 'C₁₀H₁₈N₄O₆', mw: '290.28',
    module: 'nitrogen', kind: 'metabolite', x: 1250, y: 1280,
    role: '精氨酸琥珀酸：尿素循环中第二个氮（来自天冬氨酸）的载体。',
    detail: 'ASS 消耗 ATP（生成 AMP + PPi）把瓜氨酸与天冬氨酸缩合为精氨酸琥珀酸。ASL 随后将其裂解为精氨酸与延胡索酸，延胡索酸回到 TCA。',
    clinical: 'ASL 缺乏导致精氨酸琥珀酸尿症，表现为高氨血症、智力障碍与毛发脆性增加。'
  },
  {
    id: 'arg', name: '精氨酸', en: 'Arginine', abbr: 'Arg', formula: 'C₆H₁₄N₄O₂', mw: '174.20',
    module: 'nitrogen', kind: 'metabolite', x: 1320, y: 1370,
    role: '尿素循环的产物与前体，也是 NO、多胺与肌酸合成的底物。',
    detail: '精氨酸酶水解精氨酸生成尿素与鸟氨酸，完成循环。精氨酸也可被一氧化氮合酶（NOS）氧化为瓜氨酸与 NO，参与血管舒张与免疫 defense。',
    clinical: '精氨酸酶缺乏导致精氨酸血症；补充精氨酸可改善部分尿素循环障碍与内皮功能。'
  },
  {
    id: 'urea', name: '尿素', en: 'Urea', abbr: 'Urea', formula: 'CH₄N₂O', mw: '60.06',
    module: 'nitrogen', kind: 'metabolite', x: 1460, y: 1370,
    role: '哺乳动物排氮终产物，水溶性高，经肾脏排出。',
    detail: '一分子尿素含两个氮原子：一个来自氨，一个来自天冬氨酸。尿素循环每生成一分子尿素消耗 3 ATP（4 个高能磷酸键），是肝脏独有的“排氮税”。',
    clinical: '血尿素氮（BUN）升高见于肾功能不全、脱水与高蛋白饮食；尿素循环障碍时 BUN 可不高而血氨显著升高。'
  },
  {
    id: 'asp', name: '天冬氨酸', en: 'Aspartate', abbr: 'Asp', formula: 'C₄H₇NO₄', mw: '133.10',
    module: 'nitrogen', kind: 'metabolite', x: 1180, y: 1380,
    role: '尿素循环第二个氮的载体，来自 OAA 的转氨。',
    detail: '天冬氨酸由 OAA 经 AST 转氨生成，把 TCA 的碳骨架与尿素循环的氮处理连接起来。尿素循环每转一圈，天冬氨酸的氮进入尿素，碳骨架以延胡索酸回到 TCA。',
    clinical: '天冬氨酸转氨酶（AST）升高提示肝细胞或心肌损伤；天冬氨酸是尿素循环障碍的补充治疗之一。'
  },
  {
    id: 'ala', name: '丙氨酸', en: 'Alanine', abbr: 'Ala', formula: 'C₃H₇NO₂', mw: '89.09',
    module: 'nitrogen', kind: 'metabolite', x: 830, y: 1030,
    role: '肌肉向肝脏输送氮的主要形式，参与葡萄糖-丙氨酸循环。',
    detail: '肌肉中丙酮酸经 ALT 接受谷氨酸的氨基生成丙氨酸，释放入血后被肝脏摄取。肝脏把丙氨酸再转氨为丙酮酸，进入糖异生，氮则进入尿素循环。',
    clinical: '丙氨酸氨基转移酶（ALT）是肝细胞损伤最特异的血清标志之一。'
  },
  {
    id: 'glu', name: '谷氨酸', en: 'Glutamate', abbr: 'Glu', formula: 'C₅H₉NO₄', mw: '147.13',
    module: 'nitrogen', kind: 'metabolite', x: 1060, y: 1060,
    role: '氨基酸代谢的中心，转氨反应的氨基受体/供体与神经递质。',
    detail: '谷氨酸由 α-KG 经转氨或谷氨酸脱氢酶固氨生成，是大多数氨基酸转氨的氨基收集器。它可被 GDH 氧化脱氨释放 NH₄⁺，也可经谷氨酰胺合成酶转为无毒的谷氨酰胺。',
    clinical: '血氨升高时脑内谷氨酸耗竭影响神经传递；谷氨酸也是兴奋性神经递质，过量导致兴奋性毒性。'
  },
  {
    id: 'gln', name: '谷氨酰胺', en: 'Glutamine', abbr: 'Gln', formula: 'C₅H₁₀N₂O₃', mw: '146.15',
    module: 'nitrogen', kind: 'metabolite', x: 940, y: 1030,
    role: '血液中最丰富的氨基酸，氨的无毒运输形式，肾小管产氨的重要来源。',
    detail: '谷氨酰胺合成酶消耗 ATP 把 NH₄⁺ 固定到谷氨酸上，形成可安全运输的谷氨酰胺。到达肝脏或肾脏后，谷氨酰胺酶释放氨，分别进入尿素循环或直接排入尿液以调节酸碱。',
    clinical: '高分解代谢时谷氨酰胺耗竭；补充谷氨酰胺可保护肠黏膜，但在严重肝病中需谨慎。'
  },

  /* ---------------- 能量与调控 ---------------- */
  {
    id: 'atp', name: 'ATP', en: 'Adenosine triphosphate', abbr: 'ATP', formula: 'C₁₀H₁₆N₅O₁₃P₃', mw: '507.18',
    module: 'regulatory', kind: 'cofactor', x: 1560, y: 430,
    role: '细胞能量货币，也是多种激酶的底物与变构抑制剂。',
    detail: 'ATP 水解为 ADP + Pi 释放约 30.5 kJ/mol，为肌肉收缩、运输与合成代谢供能。ATP/ADP/AMP 比值被 AMPK 与 PFK-1 等感受，直接反映细胞能量电荷。',
    clinical: '缺血、线粒体病与败血症时 ATP 下降，细胞转向无氧糖酵解，乳酸升高。'
  },
  {
    id: 'nadh', name: 'NADH', en: 'Reduced nicotinamide adenine dinucleotide', abbr: 'NADH', formula: 'C₂₁H₂₉N₇O₁₄P₂', mw: '665.44',
    module: 'regulatory', kind: 'cofactor', x: 1500, y: 1040,
    role: 'NAD⁺ 的还原形式，把糖、脂、氨基酸氧化产生的电子送入呼吸链。',
    detail: '糖酵解、PDH、TCA 与 β-氧化都产生 NADH。NADH 经复合体 I 进入电子传递链，每分子约驱动 2.5 分子 ATP 合成；胞质 NADH 需经苹果酸-天冬氨酸或甘油磷酸穿梭进入线粒体。',
    clinical: 'NADH/NAD⁺ 比值升高（如缺氧、酒精代谢）会抑制 TCA 与糖异生，导致乳酸堆积。'
  },
  {
    id: 'nadph', name: 'NADPH', en: 'Reduced nicotinamide adenine dinucleotide phosphate', abbr: 'NADPH', formula: 'C₂₁H₃₀N₇O₁₇P₃', mw: '745.42',
    module: 'regulatory', kind: 'cofactor', x: 690, y: 175,
    role: '还原力货币，为脂肪酸、胆固醇合成与谷胱甘肽还原提供电子。',
    detail: 'NADPH 主要由磷酸戊糖途径提供，苹果酸酶与异柠檬酸脱氢酶也贡献。它维持谷胱甘肽还原酶与硫氧还蛋白系统，是红细胞抗氧化防御的核心。',
    clinical: 'G6PD 缺乏时 NADPH 不足，红细胞在氧化应激下溶血；肿瘤细胞上调 NADPH 生成以对抗氧化。'
  },
  {
    id: 'f26bp', name: '果糖-2,6-二磷酸', en: 'Fructose-2,6-bisphosphate', abbr: 'F-2,6-BP', formula: 'C₆H₁₄O₁₂P₂', mw: '340.12',
    module: 'regulatory', kind: 'regulator', x: 1030, y: 435,
    role: '果糖-2,6-二磷酸：肝脏糖酵解的“油门”与糖异生的“刹车”。',
    detail: '由双功能酶 PFK-2/FBPase-2 合成与水解。胰岛素去磷酸化激活 PFK-2，升高 F-2,6-BP，促进糖酵解；胰高血糖素经 PKA 磷酸化激活 FBPase-2，降低 F-2,6-BP，转向糖异生。',
    clinical: 'F-2,6-BP 水平失调与 2 型糖尿病、肿瘤 Warburg 效应相关。'
  }
];

/* ------------------------------------------------------------------ *
 * 调控信号：激素与能量感受器
 * ------------------------------------------------------------------ */
window.SIGNALS = [
  {
    id: 'insulin', name: '胰岛素', en: 'Insulin', abbr: 'INS', formula: '多肽激素', mw: '5808 Da',
    module: 'regulatory', kind: 'signal', x: 1120, y: 130,
    role: '餐后“储能”信号：促进葡萄糖摄取、糖原与脂肪合成，抑制糖异生与脂解。',
    detail: '胰岛素经受体 → IRS → PI3K/Akt 通路，促使 GLUT4 转位、激活糖原合酶与 ACC、诱导 SREBP-1c；同时抑制 FOXO1，降低 PEPCK 与 G6Pase 表达。',
    clinical: '胰岛素抵抗是 2 型糖尿病的核心；胰岛素瘤导致反复低血糖。'
  },
  {
    id: 'glucagon', name: '胰高血糖素', en: 'Glucagon', abbr: 'GCG', formula: '多肽激素', mw: '3485 Da',
    module: 'regulatory', kind: 'signal', x: 1240, y: 190,
    role: '空腹“动员”信号：促进糖原分解、糖异生、脂解与酮体生成。',
    detail: '胰高血糖素经 cAMP-PKA 磷酸化并激活糖原磷酸化酶、HSL，抑制 PFK-2、激活 FBPase-2，使 F-2,6-BP 下降；同时诱导 PEPCK、G6Pase 与 HMGCS2 转录。',
    clinical: '胰高血糖素瘤导致坏死松解性游走性红斑与糖尿病；胰高血糖素是严重低血糖的急救用药。'
  },
  {
    id: 'ampk', name: 'AMPK', en: 'AMP-activated protein kinase', abbr: 'AMPK', formula: '蛋白激酶', mw: '异源三聚体',
    module: 'regulatory', kind: 'signal', x: 1370, y: 250,
    role: '能量感受器：AMP 升高时“关闭合成、打开分解”，恢复 ATP 平衡。',
    detail: 'AMPK 被 LKB1 与 CaMKK2 磷酸化激活，磷酸化 ACC（抑制脂肪酸合成）、HMGCR（抑制胆固醇合成），促进脂肪酸氧化、糖酵解与自噬。',
    clinical: '二甲双胍通过抑制线粒体复合体 I 间接激活 AMPK；运动与热量限制也激活 AMPK。'
  }
];

/* ------------------------------------------------------------------ *
 * 跨通路调控边（虚线：激活 / 抑制）
 * ------------------------------------------------------------------ */
window.REG_EDGES = [
  { from: 'f26bp', to: 'pfk1', type: 'activate', label: '变构激活' },
  { from: 'f26bp', to: 'fbp1', type: 'inhibit', label: '变构抑制' },
  { from: 'atp', to: 'pfk1', type: 'inhibit', label: '能量电荷高' },
  { from: 'cit', to: 'pfk1', type: 'inhibit', label: '柠檬酸堆积' },
  { from: 'nadph', to: 'g6pd', type: 'inhibit', label: '产物反馈' },
  { from: 'malcoa', to: 'cpt1', type: 'inhibit', label: '丙二酰 CoA' },
  { from: 'accoa', to: 'pdh', type: 'inhibit', label: '产物反馈' },
  { from: 'nadh', to: 'pdh', type: 'inhibit', label: '还原当量' },
  { from: 'ampk', to: 'acc', type: 'inhibit', label: '磷酸化 Ser79' },
  { from: 'ampk', to: 'hmgcr', type: 'inhibit', label: '磷酸化 Ser872' },
  { from: 'insulin', to: 'acc', type: 'activate', label: 'PP2A 去磷酸' },
  { from: 'insulin', to: 'gs', type: 'activate', label: 'PP1 去磷酸' },
  { from: 'insulin', to: 'hmgcr', type: 'activate', label: 'SREBP-2' },
  { from: 'glucagon', to: 'gp', type: 'activate', label: 'PKA 磷酸化' },
  { from: 'glucagon', to: 'fbp1', type: 'activate', label: 'F-2,6-BP 下降' },
  { from: 'glucagon', to: 'cpt1', type: 'activate', label: '脂解↑、丙二酰 CoA↓' },
  { from: 'arg', to: 'cps1', type: 'activate', label: '变构激活' }
];

/* ------------------------------------------------------------------ *
 * 酶-底物锚定线（点线，仅用于把关键酶放回反应位置）
 * ------------------------------------------------------------------ */
window.ENZYME_LINKS = [
  { from: 'pfk1', to: 'f6p' },
  { from: 'fbp1', to: 'f16bp' },
  { from: 'pdh', to: 'pyr' },
  { from: 'g6pd', to: 'g6p' },
  { from: 'gs', to: 'udpg' },
  { from: 'gp', to: 'glycogen' },
  { from: 'cpt1', to: 'acylcoa' },
  { from: 'acc', to: 'accoa' },
  { from: 'hmgcr', to: 'hmgcoa' },
  { from: 'cps1', to: 'nh4' }
];

window.REFERENCES = [
  { label: 'Nelson & Cox, Lehninger Principles of Biochemistry, 8th ed.', note: '糖、脂、氮代谢总论与能量结算' },
  { label: 'Berg, Tymoczko & Stryer, Biochemistry, 9th ed.', note: '通路调控与酶学' },
  { label: 'Rodwell et al., Harper’s Illustrated Biochemistry, 31st ed.', note: '临床关联与代谢病' },
  { label: 'KEGG PATHWAY Database', note: 'map00010 / map00020 / map00030 / map00220 / map00620 / map04910', url: 'https://www.genome.jp/kegg/pathway.html' },
  { label: 'BRENDA Enzyme Database', note: 'EC 编号、辅因子与动力学', url: 'https://www.brenda-enzymes.org/' },
  { label: 'NCBI Gene / OMIM', note: '基因、遗传病与变异', url: 'https://www.ncbi.nlm.nih.gov/gene/' }
];
