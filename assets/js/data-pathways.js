/* 代谢图志 · Metabolic Plates — 通路、器官情境与枢纽数据
 * 20 条主通路，全部标注区室、化学计量、调控与临床关联。
 */

window.PATHWAYS = [
  /* ============================ 糖类代谢 ============================ */
  {
    id: 'glycolysis', no: '01', name: '糖酵解', en: 'Glycolysis', short: 'GLYCOLYSIS',
    module: 'carb', compartment: '细胞质基质',
    summary: '一分子葡萄糖经 10 步反应裂解为两分子丙酮酸，净生成 2 ATP 与 2 NADH。前 5 步为投入阶段，后 5 步为产能阶段；三个不可逆位点（HK、PFK-1、PK）是调控核心。',
    nodes: ['glc', 'g6p', 'f6p', 'f16bp', 'dhap', 'g3p', 'bpg13', 'pg3', 'pg2', 'pep', 'pyr', 'pfk1'],
    steps: [
      { from: 'glc', to: 'g6p', enzyme: '己糖激酶 / 葡糖激酶', ec: '2.7.1.1 / 2.7.1.2', cof: 'ATP → ADP', dG: '−16.7', note: '不可逆；G-6-P 反馈抑制己糖激酶，葡糖激酶不受抑制。' },
      { from: 'g6p', to: 'f6p', enzyme: '磷酸葡糖异构酶', ec: '5.3.1.9', cof: '—', dG: '+1.7', note: '醛糖-酮糖异构，近平衡。' },
      { from: 'f6p', to: 'f16bp', enzyme: '磷酸果糖激酶-1（PFK-1）', ec: '2.7.1.11', cof: 'ATP → ADP', dG: '−14.2', note: '首要限速步；F-2,6-BP、AMP 激活，ATP、柠檬酸抑制。' },
      { from: 'f16bp', to: 'g3p', enzyme: '醛缩酶 A', ec: '4.1.2.13', cof: '—', dG: '+23.8', note: '裂解为 G-3-P 与 DHAP，DHAP 随即由 TPI 转为 G-3-P。' },
      { from: 'dhap', to: 'g3p', enzyme: '磷酸丙糖异构酶', ec: '5.3.1.1', cof: '—', dG: '+7.5', note: '使 DHAP 全部汇入 G-3-P。' },
      { from: 'g3p', to: 'bpg13', enzyme: '甘油醛-3-磷酸脱氢酶', ec: '1.2.1.12', cof: 'NAD⁺ → NADH', dG: '+6.3', note: '生成高能酰基磷酸；受氧化应激修饰。' },
      { from: 'bpg13', to: 'pg3', enzyme: '磷酸甘油酸激酶', ec: '2.7.2.3', cof: 'ADP → ATP', dG: '−18.8', note: '第一次底物水平磷酸化。' },
      { from: 'pg3', to: 'pg2', enzyme: '磷酸甘油酸变位酶', ec: '5.4.2.1', cof: '2,3-BPG', dG: '+4.4', note: '为烯醇化酶准备底物。' },
      { from: 'pg2', to: 'pep', enzyme: '烯醇化酶', ec: '4.2.1.11', cof: 'Mg²⁺', dG: '+1.7', note: '脱水形成高能烯醇磷酸。' },
      { from: 'pep', to: 'pyr', enzyme: '丙酮酸激酶', ec: '2.7.1.40', cof: 'ADP → ATP', dG: '−31.4', note: '第二次底物水平磷酸化；F-1,6-BP 激活，ATP/丙氨酸抑制。' }
    ],
    extraEdges: [
      { from: 'f16bp', to: 'dhap', enzyme: '醛缩酶 A', ec: '4.1.2.13', note: '裂解产物之一，与 G-3-P 同时生成。' }
    ],
    net: 'Glc + 2 NAD⁺ + 2 ADP + 2 Pi → 2 Pyr + 2 NADH + 2 H⁺ + 2 ATP + 2 H₂O',
    energy: '净生成 2 ATP、2 NADH；无氧时 NADH 经乳酸脱氢酶再生 NAD⁺。',
    regulation: {
      act: ['AMP、ADP（能量电荷低）', 'F-2,6-BP（最强变构激活剂）', 'F-1,6-BP 激活丙酮酸激酶'],
      inh: ['ATP、柠檬酸、H⁺（PFK-1）', '丙氨酸、ATP（丙酮酸激酶）', 'G-6-P（己糖激酶）'],
      hormone: '胰岛素诱导 PFK-2 与葡糖激酶；胰高血糖素降低 F-2,6-BP。'
    },
    disease: 'PFK-1 缺乏（Tarui 病）、丙酮酸激酶缺乏（溶血性贫血）、己糖激酶缺乏；肿瘤细胞普遍上调 HK2/PKM2。'
  },
  {
    id: 'gluconeogenesis', no: '02', name: '糖异生', en: 'Gluconeogenesis', short: 'GLUCONEOGENESIS',
    module: 'carb', compartment: '线粒体 + 细胞质 + 内质网',
    summary: '从丙酮酸、乳酸、甘油与生糖氨基酸合成葡萄糖。通过 4 个“绕行反应”跨越糖酵解的 3 个不可逆位点，主要在肝脏（约 90%）与肾脏皮质进行。',
    nodes: ['pyr', 'oaa', 'pep', 'f16bp', 'f6p', 'g6p', 'glc', 'dhap', 'g3p', 'bpg13', 'pg3', 'pg2', 'fbp1', 'lac', 'ala', 'g3pl'],
    steps: [
      { from: 'pyr', to: 'oaa', enzyme: '丙酮酸羧化酶', ec: '6.4.1.1', cof: 'ATP、生物素', dG: '−27.6', note: '线粒体；乙酰 CoA 为必需变构激活剂。' },
      { from: 'oaa', to: 'pep', enzyme: 'PEP 羧激酶', ec: '4.1.1.32', cof: 'GTP → GDP', dG: '−0.8', note: 'OAA 须经苹果酸或天冬氨酸形式出线粒体。' },
      { text: 'PEP → 2-PG → 3-PG → 1,3-BPG → G-3-P → DHAP → F-1,6-BP', enzyme: '糖酵解可逆步骤逆行', ec: '烯醇化酶、变位酶、激酶、醛缩酶', cof: 'NADH、ATP', note: '7 步可逆反应共用糖酵解酶，方向由底物/产物比驱动。' },
      { from: 'f16bp', to: 'f6p', enzyme: '果糖-1,6-二磷酸酶', ec: '3.1.3.11', cof: 'H₂O', dG: '−16.4', note: '绕过 PFK-1；被 F-2,6-BP 与 AMP 抑制。' },
      { from: 'f6p', to: 'g6p', enzyme: '磷酸葡糖异构酶', ec: '5.3.1.9', cof: '—', dG: '−1.7', note: '可逆。' },
      { from: 'g6p', to: 'glc', enzyme: '葡糖-6-磷酸酶', ec: '3.1.3.9', cof: 'H₂O', dG: '−13.8', note: '内质网腔；肝、肾、肠表达，肌肉缺乏。' }
    ],
    net: '2 Pyr + 4 ATP + 2 GTP + 2 NADH + 6 H₂O → Glc + 4 ADP + 2 GDP + 6 Pi + 2 NAD⁺',
    energy: '消耗 6 个高能磷酸键（4 ATP + 2 GTP）与 2 NADH，是耗能合成过程。',
    regulation: {
      act: ['乙酰 CoA 激活丙酮酸羧化酶', '胰高血糖素、糖皮质激素诱导 PEPCK/G6Pase/FBPase-1', '柠檬酸激活 FBPase-1'],
      inh: ['F-2,6-BP、AMP 抑制 FBPase-1', '胰岛素抑制转录', 'ADP 抑制 PC'],
      hormone: '胰高血糖素/肾上腺素经 PKA 降低 F-2,6-BP；皮质醇增强转录。'
    },
    disease: 'G6Pase 缺乏（von Gierke 病）、FBPase-1 缺乏、PEPCK 缺乏、丙酮酸羧化酶缺乏；糖尿病时糖异生不受抑制，空腹血糖升高。'
  },
  {
    id: 'glycogenesis', no: '03', name: '糖原合成', en: 'Glycogenesis', short: 'GLYCOGENESIS',
    module: 'carb', compartment: '细胞质（糖原颗粒）',
    summary: '餐后把葡萄糖以 UDP-葡萄糖形式加到糖原非还原端，并以 α-1,6 分支提高溶解度与动员效率。肝脏维持血糖，肌肉只供自身。',
    nodes: ['g6p', 'g1p', 'udpg', 'glycogen', 'gs'],
    steps: [
      { from: 'g6p', to: 'g1p', enzyme: '磷酸葡糖变位酶', ec: '5.4.2.1', cof: '—', dG: '+7.1', note: 'G-6-P 与 G-1-P 平衡。' },
      { from: 'g1p', to: 'udpg', enzyme: 'UDP-葡萄糖焦磷酸化酶', ec: '2.7.7.9', cof: 'UTP → PPi', dG: '0', note: 'PPi 水解拉动反应，相当于消耗 2 个高能键。' },
      { from: 'udpg', to: 'glycogen', enzyme: '糖原合酶', ec: '2.4.1.11', cof: 'UDP 释放', dG: '−13.4', note: '限速步；GSK-3 磷酸化抑制，胰岛素/PP1 激活。' },
      { text: '糖原合酶只能延伸 α-1,4 链', enzyme: '糖原分支酶', ec: '2.4.1.18', cof: '—', note: '转移 6–7 个残基形成 α-1,6 分支，增加非还原端数量。' }
    ],
    net: 'G-6-P + UTP + 糖原(n) → 糖原(n+1) + UDP + PPi',
    energy: '每掺入 1 个葡萄糖残基消耗 1 UTP（PPi 水解后折合 2 个高能键）。',
    regulation: {
      act: ['胰岛素（Akt 抑制 GSK-3、PP1 去磷酸）', 'G-6-P 变构激活糖原合酶'],
      inh: ['胰高血糖素/肾上腺素（PKA）', 'GSK-3 磷酸化'],
      hormone: '胰岛素是糖原合成最强的激活信号。'
    },
    disease: '糖原合酶缺乏（GSD 0 型）、分支酶缺乏（Andersen 病，GSD IV）。'
  },
  {
    id: 'glycogenolysis', no: '04', name: '糖原分解', en: 'Glycogenolysis', short: 'GLYCOGENOLYSIS',
    module: 'carb', compartment: '细胞质 + 内质网',
    summary: '糖原磷酸化酶从非还原端逐个释放 G-1-P，脱支酶处理 α-1,6 分支。肝脏经 G6Pase 释放游离葡萄糖，肌肉缺乏该酶，G-6-P 直接进入糖酵解。',
    nodes: ['glycogen', 'g1p', 'g6p', 'glc', 'gp'],
    steps: [
      { from: 'glycogen', to: 'g1p', enzyme: '糖原磷酸化酶', ec: '2.4.1.1', cof: 'Pi、PLP', dG: '+3.0', note: '限速步；PKA 磷酸化激活，AMP 变构激活肌肉型。' },
      { text: 'α-1,6 分支处由脱支酶转移并水解', enzyme: '糖原脱支酶', ec: '2.4.1.18 / 3.2.1.33', cof: '—', note: '转移三糖单位后水解 1 个葡萄糖。' },
      { from: 'g1p', to: 'g6p', enzyme: '磷酸葡糖变位酶', ec: '5.4.2.1', cof: '—', dG: '−7.1', note: '可逆。' },
      { from: 'g6p', to: 'glc', enzyme: '葡糖-6-磷酸酶', ec: '3.1.3.9', cof: 'H₂O', dG: '−13.8', note: '仅肝、肾、肠有；肌肉不能释放游离葡萄糖。' }
    ],
    net: '糖原(n) + Pi → 糖原(n-1) + G-1-P → G-6-P →（肝）Glc',
    energy: '不消耗 ATP；磷酸解直接产生 G-1-P，比糖酵解更经济。',
    regulation: {
      act: ['胰高血糖素、肾上腺素 → cAMP-PKA → 磷酸化酶激酶 → 糖原磷酸化酶', 'AMP 激活肌肉型磷酸化酶'],
      inh: ['ATP、G-6-P 变构抑制', '胰岛素激活 PP1 去磷酸'],
      hormone: '低血糖时胰高血糖素 10 分钟内即可动员肝糖原。'
    },
    disease: 'McArdle 病（PYGM，V 型）、Hers 病（PYGL，VI 型）、Cori 病（脱支酶，III 型）、Andersen 病（分支酶，IV 型）。'
  },
  {
    id: 'ppp', no: '05', name: '磷酸戊糖途径', en: 'Pentose Phosphate Pathway', short: 'PPP',
    module: 'carb', compartment: '细胞质基质',
    summary: '不产 ATP，而产 NADPH 与核糖-5-磷酸。氧化阶段不可逆，非氧化阶段可逆重排，使 PPP 能按需切换“抗氧化/合成”与“核苷酸合成”两种模式。',
    nodes: ['g6p', 'pgl', 'pg6', 'ru5p', 'r5p', 'xu5p', 's7p', 'e4p', 'f6p', 'g3p', 'g6pd', 'nadph'],
    steps: [
      { from: 'g6p', to: 'pgl', enzyme: '葡糖-6-磷酸脱氢酶（G6PD）', ec: '1.1.1.49', cof: 'NADP⁺ → NADPH', dG: '−17.6', note: 'PPP 限速步；NADPH 反馈抑制。' },
      { from: 'pgl', to: 'pg6', enzyme: '6-磷酸葡糖酸内酯酶', ec: '3.1.1.31', cof: 'H₂O', dG: '−18.0', note: '开环水解，防止内酯堆积。' },
      { from: 'pg6', to: 'ru5p', enzyme: '6-磷酸葡糖酸脱氢酶', ec: '1.1.1.44', cof: 'NADP⁺ → NADPH', dG: '−20.0', note: '氧化脱羧，释放 CO₂，是第二个 NADPH 来源。' },
      { from: 'ru5p', to: 'r5p', enzyme: '核糖-5-磷酸异构酶', ec: '5.3.1.6', cof: '—', dG: '+2.5', note: '核苷酸合成模式。' },
      { from: 'ru5p', to: 'xu5p', enzyme: '核酮糖-5-磷酸差向异构酶', ec: '5.1.3.1', cof: '—', dG: '+1.0', note: '进入非氧化重排。' },
      { from: 'xu5p', to: 's7p', enzyme: '转酮醇酶', ec: '2.2.1.1', cof: 'TPP、Mg²⁺', dG: '+1.0', note: 'Xu-5-P + R-5-P → G-3-P + S-7-P。' },
      { from: 'r5p', to: 'g3p', enzyme: '转酮醇酶', ec: '2.2.1.1', cof: 'TPP、Mg²⁺', dG: '+1.0', note: '同一反应的另一产物。' },
      { from: 's7p', to: 'f6p', enzyme: '转醛醇酶', ec: '2.2.1.2', cof: '—', dG: '+1.0', note: 'S-7-P + E-4-P → F-6-P + E-4-P。' },
      { from: 'xu5p', to: 'f6p', enzyme: '转酮醇酶', ec: '2.2.1.1', cof: 'TPP、Mg²⁺', dG: '+1.0', note: '第二分子 Xu-5-P + E-4-P → F-6-P + G-3-P。' },
      { from: 'e4p', to: 'g3p', enzyme: '转酮醇酶', ec: '2.2.1.1', cof: 'TPP、Mg²⁺', dG: '+1.0', note: 'E-4-P 作为共底物被再生。' }
    ],
    net: '6 G-6-P + 12 NADP⁺ + 7 H₂O → 5 G-6-P + 6 CO₂ + 12 NADPH + 12 H⁺ + Pi（完全氧化并回流）',
    energy: '每氧化 1 分子 G-6-P 产生 2 NADPH；核糖合成模式：G-6-P + 2 NADP⁺ + H₂O → R-5-P + 2 NADPH + CO₂。',
    regulation: {
      act: ['NADP⁺/NADPH 比值升高（氧化应激）', '胰岛素诱导 G6PD 表达', '葡萄糖充足时通量增加'],
      inh: ['NADPH 产物反馈抑制 G6PD', '硫胺素缺乏使 TKT/TAL 活性下降'],
      hormone: '胰岛素促进 G6PD 转录；糖皮质激素间接影响。'
    },
    disease: 'G6PD 缺乏（蚕豆病、氧化性药物溶血）；硫胺素缺乏导致 Wernicke-Korsakoff 综合征。'
  },
  {
    id: 'pdh', no: '06', name: '丙酮酸氧化脱羧', en: 'Pyruvate Dehydrogenase Reaction', short: 'PDH',
    module: 'carb', compartment: '线粒体基质',
    summary: '不可逆地把丙酮酸氧化脱羧为乙酰 CoA，是糖进入 TCA 的“闸门”。PDH 复合体由 E1、E2、E3 三个酶与五种辅因子组成，受磷酸化/去磷酸化精细调控。',
    nodes: ['pyr', 'accoa', 'nadh', 'pdh'],
    steps: [
      { from: 'pyr', to: 'accoa', enzyme: '丙酮酸脱氢酶复合体', ec: '1.2.4.1', cof: 'TPP、硫辛酸、CoA、FAD、NAD⁺', dG: '−33.4', note: 'E1 脱羧、E2 转移乙酰基、E3 再生氧化型硫辛酸。' }
    ],
    net: 'Pyr + CoA + NAD⁺ → AcCoA + CO₂ + NADH + H⁺',
    energy: '生成 1 NADH（约 2.5 ATP）；反应不可逆，因此乙酰 CoA 不能净生成葡萄糖。',
    regulation: {
      act: ['Ca²⁺、胰岛素（激活 PDP，去磷酸）', 'NAD⁺、CoA（底物可用性）'],
      inh: ['NADH、AcCoA、ATP 激活 PDK，磷酸化 E1α 失活', '硫胺素或硫辛酸缺乏'],
      hormone: '胰岛素促进 PDH 去磷酸活化；饥饿时 PDK 上调，保存丙酮酸供糖异生。'
    },
    disease: 'PDH 复合体缺乏（PDHA1 突变）：乳酸酸中毒、脑病；砷中毒抑制硫辛酸；硫胺素缺乏（脚气病）。'
  },
  {
    id: 'tca', no: '07', name: '三羧酸循环', en: 'TCA Cycle / Krebs Cycle', short: 'TCA',
    module: 'carb', compartment: '线粒体基质',
    summary: '乙酰 CoA 的乙酰基与草酰乙酸缩合，经两次脱羧、四次氧化还原，把碳完全氧化为 CO₂，并将能量储存在 NADH、FADH₂ 与 GTP 中。它也是氨基酸、脂质与糖代谢的共同枢纽。',
    nodes: ['accoa', 'cit', 'isocit', 'akg', 'succoa', 'succ', 'fum', 'mal', 'oaa', 'nadh'],
    steps: [
      { from: 'accoa', to: 'cit', enzyme: '柠檬酸合酶', ec: '2.3.3.1', cof: 'OAA + H₂O → CoA', dG: '−31.4', note: '不可逆；被 ATP、NADH、琥珀酰 CoA 抑制。' },
      { from: 'cit', to: 'isocit', enzyme: '顺乌头酸酶', ec: '4.2.1.3', cof: '—', dG: '+6.3', note: '经顺乌头酸中间体。' },
      { from: 'isocit', to: 'akg', enzyme: '异柠檬酸脱氢酶', ec: '1.1.1.41', cof: 'NAD⁺ → NADH', dG: '−20.9', note: '第一次氧化脱羧；ADP、Ca²⁺ 激活。' },
      { from: 'akg', to: 'succoa', enzyme: 'α-酮戊二酸脱氢酶复合体', ec: '1.2.4.2', cof: 'NAD⁺、CoA、TPP、硫辛酸', dG: '−33.5', note: '第二次氧化脱羧；与 PDH 共享 E3。' },
      { from: 'succoa', to: 'succ', enzyme: '琥珀酰 CoA 合成酶', ec: '6.2.1.4', cof: 'GDP + Pi → GTP', dG: '−2.9', note: '唯一底物水平磷酸化。' },
      { from: 'succ', to: 'fum', enzyme: '琥珀酸脱氢酶（复合体 II）', ec: '1.3.5.1', cof: 'FAD → FADH₂', dG: '0', note: '唯一膜结合 TCA 酶，电子直接进入呼吸链。' },
      { from: 'fum', to: 'mal', enzyme: '延胡索酸酶', ec: '4.2.1.2', cof: 'H₂O', dG: '−3.8', note: '反式双键水合。' },
      { from: 'mal', to: 'oaa', enzyme: '苹果酸脱氢酶', ec: '1.1.1.37', cof: 'NAD⁺ → NADH', dG: '+29.7', note: '热力学不利，由柠檬酸合酶拉动。' }
    ],
    net: 'AcCoA + 3 NAD⁺ + FAD + GDP + Pi + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA',
    energy: '每分子乙酰 CoA 约生成 10 ATP（3 NADH × 2.5 + FADH₂ × 1.5 + GTP）。',
    regulation: {
      act: ['ADP、Ca²⁺ 激活 IDH 与 KGDH', '底物可用性（AcCoA、OAA）'],
      inh: ['ATP、NADH、琥珀酰 CoA 抑制柠檬酸合酶', 'NADH、ATP 抑制 IDH；NADH、琥珀酰 CoA 抑制 KGDH'],
      hormone: '甲状腺激素与运动提高 TCA 通量；胰岛素间接促进。'
    },
    disease: 'SDH 突变（副神经节瘤）、FH 缺乏（平滑肌瘤病/肾癌）、KGDH 缺乏、IDH 突变（2-HG 累积）。'
  },
  {
    id: 'oxphos', no: '08', name: '氧化磷酸化', en: 'Oxidative Phosphorylation', short: 'OXPHOS',
    module: 'carb', compartment: '线粒体内膜',
    summary: 'NADH 与 FADH₂ 的电子经复合体 I–IV 传给 O₂，驱动质子泵出形成电化学梯度；ATP 合酶利用质子回流合成 ATP。它是糖、脂、氨基酸氧化最终的共同出口。',
    nodes: ['nadh', 'atp'],
    steps: [
      { text: 'NADH → 复合体 I → 泛醌（Q）', enzyme: 'NADH-泛醌氧化还原酶', ec: '7.1.1.2', cof: 'FMN、铁硫簇', note: '泵出 4 H⁺；每 NADH 约 2.5 ATP。' },
      { text: '琥珀酸 → 复合体 II → 泛醌', enzyme: '琥珀酸脱氢酶', ec: '1.3.5.1', cof: 'FAD', note: '不泵质子；每 FADH₂ 约 1.5 ATP。' },
      { text: '泛醌 → 复合体 III → 细胞色素 c', enzyme: '细胞色素 bc₁ 复合体', ec: '7.1.1.8', cof: '血红素、铁硫簇', note: 'Q 循环泵出 4 H⁺。' },
      { text: '细胞色素 c → 复合体 IV → O₂', enzyme: '细胞色素 c 氧化酶', ec: '7.1.1.9', cof: 'Cu、血红素', note: '将 4 e⁻ 交给 O₂ 生成 2 H₂O，泵出 2 H⁺。' },
      { text: 'ADP + Pi → ATP（质子回流）', enzyme: 'ATP 合酶（复合体 V）', ec: '7.1.2.2', cof: 'F₀F₁、Mg²⁺', note: '每 3 H⁺ 回流合成 1 ATP（含转运成本约 4 H⁺）。' }
    ],
    net: 'NADH + ½ O₂ + 2.5 ADP + 2.5 Pi → NAD⁺ + H₂O + 2.5 ATP；FADH₂ + ½ O₂ + 1.5 ADP + 1.5 Pi → FAD + H₂O + 1.5 ATP',
    energy: 'P/O 比：NADH 2.5，FADH₂ 1.5；一分子葡萄糖完全氧化约 30–32 ATP。',
    regulation: {
      act: ['ADP（呼吸控制，最主要的生理调节）', '甲状腺激素、运动、寒冷（UCP1）'],
      inh: ['ATP、NADH 高比值', '鱼藤酮（I）、抗霉素 A（III）、氰化物/CO（IV）、寡霉素（V）', '解偶联剂（2,4-DNP）使能量以热散失'],
      hormone: '甲状腺激素提高基础代谢率；胰岛素促进底物供应。'
    },
    disease: '线粒体病（MELAS、MERRF、Leigh 综合征、LHON）；衰老与神经退行性疾病中线粒体功能下降。'
  },
  {
    id: 'lactate', no: '09', name: '乳酸生成与利用', en: 'Lactate Fermentation', short: 'LACTATE',
    module: 'carb', compartment: '细胞质基质',
    summary: '缺氧或高糖酵解通量时，LDH 把丙酮酸还原为乳酸，再生 NAD⁺ 使糖酵解持续。乳酸可被心肌、脑、肝脏摄取再利用，是重要的代谢燃料与信号分子。',
    nodes: ['pyr', 'lac', 'nadh'],
    steps: [
      { from: 'pyr', to: 'lac', enzyme: '乳酸脱氢酶 A', ec: '1.1.1.27', cof: 'NADH → NAD⁺', dG: '−25.1', note: '方向由 NADH/NAD⁺ 比值决定；肿瘤中 LDHA 高表达。' }
    ],
    net: 'Pyr + NADH + H⁺ → Lac + NAD⁺',
    energy: '不产生 ATP，但再生 NAD⁺，使糖酵解净生成 2 ATP 得以继续。',
    regulation: {
      act: ['缺氧（HIF-1α 诱导 LDHA、PDK1）', 'NADH/NAD⁺ 比值升高', '高糖酵解通量'],
      inh: ['乳酸堆积与低 pH', 'NAD⁺ 充足时反应逆转'],
      hormone: '肾上腺素促进肌糖原分解与乳酸生成。'
    },
    disease: '乳酸酸中毒（休克、缺氧、二甲双胍、肝衰竭）；Warburg 效应；乳酸是脓毒症预后标志。'
  },
  {
    id: 'cori', no: '10', name: 'Cori 循环', en: 'Cori Cycle', short: 'CORI',
    module: 'carb', compartment: '肌肉 ↔ 血液 ↔ 肝脏',
    summary: '肌肉无氧糖酵解产生的乳酸经血液到肝脏，异生为葡萄糖后返回肌肉。它把外周组织的糖酵解负担转移给肝脏，代价是肝脏额外消耗 6 个高能磷酸键。',
    nodes: ['lac', 'pyr', 'g6p', 'glc'],
    steps: [
      { from: 'lac', to: 'pyr', enzyme: '乳酸脱氢酶 B', ec: '1.1.1.27', cof: 'NAD⁺ → NADH', dG: '+25.1', note: '肝脏氧化乳酸，生成 NADH 供糖异生。' },
      { text: '肝脏：Pyr → OAA → PEP → 葡萄糖', enzyme: '糖异生途径', ec: 'PC / PEPCK / FBPase-1 / G6Pase', cof: '4 ATP + 2 GTP', note: '乳酸碳骨架经糖异生重新生成葡萄糖。' },
      { text: '葡萄糖经血液返回肌肉', enzyme: 'GLUT 转运', ec: '—', cof: '—', note: '完成底物循环。' }
    ],
    net: '2 Lac + 4 ATP + 2 GTP + 6 H₂O → Glc + 4 ADP + 2 GDP + 6 Pi（肝脏）',
    energy: '肌肉获得 2 ATP，肝脏消耗 6 个高能键；净消耗 4 ATP/循环。',
    regulation: {
      act: ['胰高血糖素、肾上腺素、糖皮质激素', '肌肉运动与缺氧'],
      inh: ['胰岛素抑制糖异生', '肝功能衰竭时循环受阻'],
      hormone: '长时间运动时 Cori 循环可贡献肝脏糖异生底物的 20–30%。'
    },
    disease: '严重肝病、脓毒症与心肺复苏后乳酸清除下降；Cori 循环障碍加重乳酸酸中毒。'
  },

  /* ============================ 脂质代谢 ============================ */
  {
    id: 'fa_syn', no: '11', name: '脂肪酸从头合成', en: 'de novo Fatty Acid Synthesis', short: 'FAT SYNTHESIS',
    module: 'lipid', compartment: '细胞质基质',
    summary: '以乙酰 CoA 为起点，经 ACC 生成丙二酰 CoA，由脂肪酸合酶（FAS）以 NADPH 为还原力，经 7 轮缩合-还原-脱水-还原合成棕榈酸（C16:0）。',
    nodes: ['cit', 'accoa', 'malcoa', 'palm', 'acc', 'nadph'],
    steps: [
      { from: 'cit', to: 'accoa', enzyme: 'ATP-柠檬酸裂解酶', ec: '4.1.3.8', cof: 'ATP、CoA', dG: '−6.3', note: '把线粒体柠檬酸在胞质裂解，输送乙酰基。' },
      { from: 'accoa', to: 'malcoa', enzyme: '乙酰 CoA 羧化酶（ACC）', ec: '6.4.1.2', cof: 'ATP、生物素、CO₂', dG: '−18.0', note: '限速步；柠檬酸激活，棕榈酰 CoA/AMPK 抑制。' },
      { from: 'malcoa', to: 'palm', enzyme: '脂肪酸合酶（FAS）', ec: '2.3.1.85', cof: 'NADPH、ACP', dG: '−52.0', note: '7 轮循环，每轮消耗 2 NADPH；释放 CO₂。' }
    ],
    net: '8 AcCoA + 7 ATP + 14 NADPH + 14 H⁺ → 棕榈酸 + 7 CO₂ + 8 CoA + 7 ADP + 7 Pi + 14 NADP⁺ + 6 H₂O',
    energy: '消耗 7 ATP 与 14 NADPH（约相当于 49 个高能磷酸键），是高度耗能的还原合成。',
    regulation: {
      act: ['柠檬酸（激活 ACC）', '胰岛素/SREBP-1c（诱导 ACC、FAS）', '葡萄糖（提供乙酰 CoA 与 NADPH）'],
      inh: ['棕榈酰 CoA 反馈抑制 ACC', 'AMPK 磷酸化 ACC', '多不饱和脂肪酸抑制 SREBP-1c'],
      hormone: '胰高血糖素抑制脂肪合成；胰岛素是餐后脂肪生成的主要驱动。'
    },
    disease: '非酒精性脂肪肝、肥胖、高甘油三酯血症；肿瘤中 FASN 高表达。'
  },
  {
    id: 'beta_ox', no: '12', name: '脂肪酸 β-氧化', en: 'Fatty Acid β-Oxidation', short: 'β-OXIDATION',
    module: 'lipid', compartment: '线粒体基质',
    summary: '脂酰 CoA 经肉碱穿梭进入线粒体，每轮脱氢-水合-脱氢-硫解释放一分子乙酰 CoA 与 FADH₂、NADH。棕榈酸经 7 轮产生 8 乙酰 CoA，净生成约 106 ATP。',
    nodes: ['palm', 'acylcoa', 'acacoa', 'accoa', 'cpt1', 'nadh'],
    steps: [
      { from: 'palm', to: 'acylcoa', enzyme: '长链脂酰 CoA 合成酶', ec: '6.2.1.3', cof: 'ATP → AMP + PPi', dG: '−46.0', note: '活化消耗 2 个高能键。' },
      { text: '脂酰 CoA + 肉碱 → 脂酰肉碱 → 基质', enzyme: 'CPT1 / 肉碱-脂酰肉碱转位酶 / CPT2', ec: '2.3.1.21', cof: '肉碱', note: 'CPT1 是限速步，被丙二酰 CoA 抑制。' },
      { from: 'acylcoa', to: 'acacoa', enzyme: '脂酰 CoA 脱氢酶、烯脂酰 CoA 水合酶、羟脂酰 CoA 脱氢酶、硫解酶', ec: '1.3.8.1 / 4.2.1.17 / 1.1.1.211 / 2.3.1.16', cof: 'FAD、NAD⁺、H₂O、CoA', dG: '−14.0', note: '每轮缩短 2 个碳，产生 FADH₂ 与 NADH。' },
      { from: 'acacoa', to: 'accoa', enzyme: '硫解酶', ec: '2.3.1.16', cof: 'CoA', dG: '−25.0', note: '释放乙酰 CoA，剩余脂酰 CoA 进入下一轮。' }
    ],
    net: '棕榈酸 + 7 CoA + 7 FAD + 7 NAD⁺ + 7 H₂O → 8 AcCoA + 7 FADH₂ + 7 NADH + 7 H⁺',
    energy: '8 AcCoA × 10 + 7 FADH₂ × 1.5 + 7 NADH × 2.5 − 2（活化）= 106 ATP。',
    regulation: {
      act: ['胰高血糖素、肾上腺素（脂解，FFA 供应）', 'PPARα（诱导 CPT1A、ACAD）', '低丙二酰 CoA'],
      inh: ['丙二酰 CoA 抑制 CPT1', '胰岛素（抑制脂解）', '高糖饮食'],
      hormone: '空腹时胰高血糖素降低丙二酰 CoA，解除 CPT1 抑制。'
    },
    disease: 'MCAD 缺乏、CPT1/CPT2 缺乏、VLCAD/LCHAD 缺乏；表现为低酮性低血糖、肌痛、心肌病。'
  },
  {
    id: 'tag', no: '13', name: '甘油三酯合成与脂解', en: 'Triacylglycerol Turnover', short: 'TAG',
    module: 'lipid', compartment: '内质网 / 脂滴',
    summary: '甘油-3-磷酸经两次酰化为磷脂酸，去磷酸后生成 DAG，再酰化为 TAG。脂滴表面 ATGL、HSL、MGL 依次水解 TAG，释放脂肪酸供其他组织氧化。',
    nodes: ['g3pl', 'pa', 'tag', 'palm', 'acylcoa'],
    steps: [
      { from: 'g3pl', to: 'pa', enzyme: '甘油-3-磷酸酰基转移酶 / 溶血磷脂酸酰基转移酶', ec: '2.3.1.15 / 2.3.1.51', cof: '2 脂酰 CoA', dG: '—', note: '两步酰化生成磷脂酸。' },
      { from: 'pa', to: 'tag', enzyme: '磷脂酸磷酸酶 / 二酰甘油酰基转移酶', ec: '3.1.3.4 / 2.3.1.20', cof: 'H₂O、脂酰 CoA', dG: '—', note: '去磷酸生成 DAG，再酰化为 TAG。' },
      { text: 'TAG → DAG → MAG → 甘油 + 3 FFA', enzyme: 'ATGL / HSL / MGL', ec: '3.1.1.3 / 3.1.1.79 / 3.1.1.23', cof: 'H₂O', note: '脂解受 perilipin、CGI-58 与 PKA 调控。' }
    ],
    net: 'G-3-P + 3 脂酰 CoA → TAG + 3 CoA；TAG + 3 H₂O → 甘油 + 3 FFA',
    energy: '合成 3 条脂肪酸链需 6 个高能键活化；TAG 完全氧化约 106 ATP/棕榈酸链。',
    regulation: {
      act: ['胰岛素（促进 LPL、脂肪合成）', '糖皮质激素/甲状腺激素（促进脂解）'],
      inh: ['胰岛素强烈抑制 HSL 脂解', 'AMPK 抑制脂肪合成'],
      hormone: '儿茶酚胺经 β 受体-cAMP-PKA 激活 HSL；胰岛素经 Akt-PDE3B 降低 cAMP。'
    },
    disease: '肥胖、脂肪肝、脂肪营养不良、高甘油三酯血症；ATGL 缺乏致中性脂质沉积症。'
  },
  {
    id: 'ketogenesis', no: '14', name: '酮体生成与利用', en: 'Ketogenesis & Ketolysis', short: 'KETONES',
    module: 'lipid', compartment: '肝线粒体（生成）/ 肝外线粒体（利用）',
    summary: '饥饿或低碳水饮食时，肝脏把过量乙酰 CoA 转为乙酰乙酸、β-羟丁酸与丙酮。酮体经血液运往脑、心、肌肉，经 SCOT 重新裂解为乙酰 CoA 进入 TCA。',
    nodes: ['acacoa', 'hmgcoa', 'acac', 'bhb', 'accoa', 'nadh'],
    steps: [
      { from: 'acacoa', to: 'hmgcoa', enzyme: 'HMG-CoA 合酶 2（HMGCS2）', ec: '2.3.3.10', cof: 'AcCoA', dG: '−19.0', note: '生酮限速步；受胰高血糖素诱导、胰岛素抑制。' },
      { from: 'hmgcoa', to: 'acac', enzyme: 'HMG-CoA 裂解酶', ec: '4.1.3.4', cof: '—', dG: '−25.0', note: '释放乙酰乙酸与乙酰 CoA。' },
      { from: 'acac', to: 'bhb', enzyme: 'β-羟丁酸脱氢酶', ec: '1.1.1.30', cof: 'NADH → NAD⁺', dG: '−2.5', note: '肝脏线粒体 NADH/NAD⁺ 高，利于生成 BHB。' },
      { from: 'bhb', to: 'acac', enzyme: 'β-羟丁酸脱氢酶（肝外）', ec: '1.1.1.30', cof: 'NAD⁺ → NADH', dG: '+2.5', note: '肝外组织氧化 BHB，重新生成乙酰乙酸。' },
      { from: 'acac', to: 'acacoa', enzyme: '琥珀酰 CoA 转硫酶（SCOT）', ec: '2.8.3.5', cof: '琥珀酰 CoA', dG: '−4.0', note: '活化酮体；肝外缺乏 HMGCS2，不能生酮。' },
      { from: 'acacoa', to: 'accoa', enzyme: '硫解酶', ec: '2.3.1.16', cof: 'CoA', dG: '−25.0', note: '裂解为两分子乙酰 CoA，进入 TCA。' }
    ],
    net: '2 AcCoA + NADH + H⁺ → BHB + 2 CoA + NAD⁺（生成）；BHB → 2 AcCoA（利用）',
    energy: 'BHB 完全氧化约产生 22.5 ATP；酮体可替代葡萄糖为脑供能。',
    regulation: {
      act: ['胰高血糖素、低胰岛素（脂解↑、丙二酰 CoA↓）', '饥饿、生酮饮食、长时间运动', '皮质醇'],
      inh: ['胰岛素（抑制脂解与 HMGCS2）', '葡萄糖充足时丙二酰 CoA 抑制 CPT1'],
      hormone: '胰岛素/胰高血糖素比值是生酮的总开关。'
    },
    disease: '糖尿病酮症酸中毒（DKA）、酮症性低血糖、HMGCS2/HMGCL 缺乏；生酮饮食用于难治性癫痫。'
  },
  {
    id: 'cholesterol', no: '15', name: '胆固醇合成', en: 'Cholesterol Biosynthesis', short: 'CHOLESTEROL',
    module: 'lipid', compartment: '内质网 + 细胞质',
    summary: '以乙酰 CoA 为原料，经 HMG-CoA、甲羟戊酸、异戊烯基焦磷酸、角鲨烯，最终环化为胆固醇。HMG-CoA 还原酶（HMGCR）是限速酶，也是他汀的靶点。',
    nodes: ['accoa', 'hmgcoa', 'chol', 'hmgcr', 'nadph'],
    steps: [
      { from: 'hmgcoa', to: 'chol', enzyme: 'HMG-CoA 还原酶（限速）→ 20 余步', ec: '1.1.1.34', cof: '2 NADPH、18 ATP、11 O₂', dG: '−36.0', note: '甲羟戊酸 → IPP → 角鲨烯 → 羊毛固醇 → 胆固醇。' }
    ],
    net: '18 AcCoA + 18 ATP + 16 NADPH + 11 O₂ → 胆固醇 + 9 CO₂ + 18 CoA + 16 NADP⁺ + 18 ADP + 18 Pi',
    energy: '合成 1 分子胆固醇约消耗 18 ATP 与 16 NADPH，是高度耗能过程。',
    regulation: {
      act: ['SREBP-2（低胆固醇时诱导 HMGCR、LDLR）', '胰岛素（促进合成）'],
      inh: ['胆固醇、25-羟基胆固醇（Insig-SCAP，促进 HMGCR 降解）', 'AMPK 磷酸化 HMGCR', '他汀类竞争性抑制'],
      hormone: '甲状腺激素促进 LDLR 表达；胰高血糖素抑制合成。'
    },
    disease: '家族性高胆固醇血症（LDLR/APOB/PCSK9 突变）、动脉粥样硬化、胆结石；HMGCR 过度激活与代谢综合征相关。'
  },
  {
    id: 'phospholipid', no: '16', name: '磷脂合成', en: 'Phospholipid Synthesis', short: 'PHOSPHOLIPID',
    module: 'lipid', compartment: '内质网 / 高尔基体',
    summary: '磷脂酸经 CDP-DAG 或 Kennedy 途径与不同头基结合，生成 PC、PE、PS、PI 等膜脂。PC 主要由胆碱经 CDP-胆碱途径合成，是膜与脂蛋白结构的基础。',
    nodes: ['g3pl', 'pa', 'pl'],
    steps: [
      { from: 'g3pl', to: 'pa', enzyme: '甘油-3-磷酸酰基转移酶 / AGPAT', ec: '2.3.1.15 / 2.3.1.51', cof: '2 脂酰 CoA', dG: '—', note: '与 TAG 合成共用前两步。' },
      { from: 'pa', to: 'pl', enzyme: 'CDP-二酰甘油途径 / Kennedy 途径', ec: '2.7.7.41 / 2.7.7.15', cof: 'CTP、胆碱/乙醇胺、DAG', dG: '—', note: 'PC 经 CDP-胆碱；PE 经 CDP-乙醇胺；PI 经 CDP-DAG。' }
    ],
    net: '磷脂酸 + 胆碱 + ATP + CTP → 磷脂酰胆碱 + CMP + PPi + ADP + Pi（Kennedy 途径简式）',
    energy: '每分子磷脂消耗 1 CTP（相当于 2 个高能键）；头基交换与重塑额外耗能。',
    regulation: {
      act: ['CTP:磷酸胆碱胞苷转移酶（CCTα）为 PC 合成限速酶', '生长期、雌激素、糖皮质激素'],
      inh: ['PC 产物反馈抑制 CCTα', '胆固醇/鞘脂比例失衡'],
      hormone: '雌激素促进卵磷脂合成；糖皮质激素影响肺表面活性物质。'
    },
    disease: '新生儿呼吸窘迫综合征（肺表面活性物质缺乏）、NASH、Tangier 病（ABCA1 突变影响磷脂外流）。'
  },
  {
    id: 'lipoprotein', no: '17', name: '脂蛋白运输', en: 'Lipoprotein Transport', short: 'LIPOPROTEIN',
    module: 'lipid', compartment: '血液 / 内皮 / 肝脏',
    summary: '脂质以脂蛋白形式在血液中运输：乳糜微粒运外源 TAG，VLDL/LDL 运内源胆固醇，HDL 逆向转运胆固醇。ApoB-100、ApoC-II、ApoE 与 LPL、LDLR 决定清除效率。',
    nodes: ['tag', 'chol', 'pl', 'palm'],
    steps: [
      { text: '肠道：乳糜微粒（ApoB-48）经淋巴入血', enzyme: 'MTP、ApoB-48', ec: '—', cof: '—', note: '外源 TAG 经 LPL 水解，残粒被肝脏摄取。' },
      { text: '肝脏：VLDL（ApoB-100）→ IDL → LDL', enzyme: 'LPL、CETP、肝脂肪酶', ec: '3.1.1.34', cof: 'ApoC-II 激活 LPL', note: 'LDL 经 LDLR 清除；PCSK9 促进 LDLR 降解。' },
      { text: 'HDL：ApoA-I 接受外周胆固醇，LCAT 酯化', enzyme: 'LCAT、ABCA1、SR-BI', ec: '2.3.1.43', cof: 'ApoA-I', note: '逆向胆固醇转运，最终回肝脏。' }
    ],
    net: '外源与内源脂质经脂蛋白在肠、肝、外周组织间分配；胆固醇只能通过 HDL 逆转运或胆汁酸排出',
    energy: '脂蛋白本身不产能；LPL 水解释放的 FFA 进入组织氧化或储存。',
    regulation: {
      act: ['胰岛素激活脂肪组织 LPL', 'LXR 促进 ABCA1、ApoE', 'SREBP-2 上调 LDLR'],
      inh: ['PCSK9 降解 LDLR', 'ApoC-III 抑制 LPL', 'CETP 把胆固醇从 HDL 转给 LDL'],
      hormone: '雌激素升高 HDL、降低 LDL；胰岛素抵抗致 TG 升高、HDL 降低。'
    },
    disease: '动脉粥样硬化、家族性高胆固醇血症、Tangier 病、LCAT 缺乏、I 型高脂蛋白血症（LPL 缺乏）。'
  },

  /* ============================ 氮与尿素 ============================ */
  {
    id: 'urea', no: '18', name: '尿素循环', en: 'Urea Cycle', short: 'UREA CYCLE',
    module: 'nitrogen', compartment: '线粒体 + 细胞质',
    summary: '肝脏把有毒的氨转化为无毒的尿素。循环每转一圈消耗 3 ATP（4 个高能键），接收两个氮原子（一个来自氨，一个来自天冬氨酸），并把延胡索酸送回 TCA。',
    nodes: ['nh4', 'cp', 'orn', 'citrulline', 'asa', 'arg', 'urea', 'fum', 'asp', 'oaa', 'cps1'],
    steps: [
      { from: 'nh4', to: 'cp', enzyme: '氨甲酰磷酸合成酶 1（CPS1）', ec: '6.3.4.16', cof: '2 ATP、HCO₃⁻、NAG', dG: '−33.0', note: '线粒体；N-乙酰谷氨酸为必需变构激活剂。' },
      { from: 'cp', to: 'citrulline', enzyme: '鸟氨酸氨甲酰转移酶（OTC）', ec: '2.1.3.3', cof: '鸟氨酸', dG: '−17.0', note: '线粒体；瓜氨酸随后出线粒体。' },
      { from: 'citrulline', to: 'asa', enzyme: '精氨酸琥珀酸合成酶（ASS）', ec: '6.3.4.5', cof: '天冬氨酸、ATP → AMP + PPi', dG: '−41.0', note: '消耗 2 个高能键；第二个氮进入。' },
      { from: 'asa', to: 'arg', enzyme: '精氨酸琥珀酸裂解酶（ASL）', ec: '4.3.2.1', cof: '—', dG: '−12.0', note: '释放精氨酸与延胡索酸；延胡索酸回到 TCA。' },
      { from: 'arg', to: 'urea', enzyme: '精氨酸酶 1', ec: '3.5.3.1', cof: 'H₂O、Mn²⁺', dG: '−21.0', note: '释放尿素与鸟氨酸，鸟氨酸返回线粒体闭合循环。' },
      { from: 'oaa', to: 'asp', enzyme: '天冬氨酸转氨酶', ec: '2.6.1.1', cof: '谷氨酸 → α-KG', dG: '+5.0', note: '为尿素循环提供第二个氮（天冬氨酸-精氨酸穿梭）。' },
      { from: 'fum', to: 'mal', enzyme: '延胡索酸酶', ec: '4.2.1.2', cof: 'H₂O', dG: '−3.8', note: 'TCA 与尿素循环的连接段。' },
      { from: 'mal', to: 'oaa', enzyme: '苹果酸脱氢酶', ec: '1.1.1.37', cof: 'NAD⁺ → NADH', dG: '+29.7', note: '再生 OAA，完成天冬氨酸-精氨酸穿梭。' }
    ],
    extraEdges: [
      { from: 'asa', to: 'fum', enzyme: '精氨酸琥珀酸裂解酶（ASL）', ec: '4.3.2.1', note: '同一裂解反应的第二个产物，回到 TCA。' },
      { from: 'arg', to: 'orn', enzyme: '精氨酸酶 1', ec: '3.5.3.1', note: '同一水解反应的第二个产物，循环载体再生。' }
    ],
    net: 'CO₂ + NH₄⁺ + 天冬氨酸 + 3 ATP + H₂O → 尿素 + 延胡索酸 + 2 ADP + AMP + PPi + 2 Pi',
    energy: '消耗 3 ATP（4 个高能磷酸键）；尿素含 2 个氮，是肝脏的“排氮税”。',
    regulation: {
      act: ['N-乙酰谷氨酸（NAG）激活 CPS1', '精氨酸变构激活 CPS1', '胰高血糖素、糖皮质激素诱导酶表达', '高蛋白饮食'],
      inh: ['低蛋白饮食下调酶表达', 'UTP、IMP 抑制 CPS1', '酸中毒增加肾脏排氨'],
      hormone: '糖皮质激素与胰高血糖素协同促进尿素生成；胰岛素抑制。'
    },
    disease: 'OTC 缺乏（最常见，X 连锁）、CPS1 缺乏、ASS1 缺乏（瓜氨酸血症 I 型）、ASL 缺乏（精氨酸琥珀酸尿症）、ARG1 缺乏（精氨酸血症）。'
  },
  {
    id: 'transamination', no: '19', name: '转氨与氧化脱氨', en: 'Transamination & Deamination', short: 'TRANSAMINATION',
    module: 'nitrogen', compartment: '细胞质 + 线粒体',
    summary: '氨基酸把氨基转移给 α-酮戊二酸生成谷氨酸，谷氨酸再经谷氨酸脱氢酶释放氨。谷氨酰胺则作为无毒氨载体在血中运输，到肝、肾释放氨。',
    nodes: ['ala', 'pyr', 'asp', 'oaa', 'glu', 'akg', 'gln', 'nh4'],
    steps: [
      { from: 'ala', to: 'pyr', enzyme: '丙氨酸转氨酶（ALT）', ec: '2.6.1.2', cof: 'α-KG → Glu、PLP', dG: '+1.0', note: '可逆；肝细胞损伤时 ALT 升高。' },
      { from: 'asp', to: 'oaa', enzyme: '天冬氨酸转氨酶（AST）', ec: '2.6.1.1', cof: 'α-KG → Glu、PLP', dG: '+1.0', note: '可逆；参与苹果酸-天冬氨酸穿梭。' },
      { from: 'glu', to: 'akg', enzyme: '谷氨酸脱氢酶（GDH）', ec: '1.4.1.2', cof: 'NAD(P)⁺ → NAD(P)H', dG: '−3.0', note: '唯一可直接释放游离氨的脱氢酶；GTP/ATP 抑制。' },
      { from: 'gln', to: 'glu', enzyme: '谷氨酰胺酶', ec: '3.5.1.2', cof: 'H₂O', dG: '−14.0', note: '肾小管产氨调节酸碱；肿瘤谷氨酰胺成瘾。' }
    ],
    net: '氨基酸 + α-KG ⇌ α-酮酸 + Glu；Glu + NAD(P)⁺ ⇌ α-KG + NH₄⁺ + NAD(P)H',
    energy: '转氨本身不耗能；氨的固定与排出消耗 ATP（谷氨酰胺合成 1 ATP，尿素循环 3 ATP）。',
    regulation: {
      act: ['糖皮质激素诱导 ALT/AST', '高蛋白饮食', '酸中毒激活肾谷氨酰胺酶'],
      inh: ['胰岛素抑制糖异生相关转氨', '谷氨酸抑制谷氨酰胺酶'],
      hormone: '皮质醇促进肌肉蛋白分解与肝脏转氨，为糖异生提供碳骨架。'
    },
    disease: 'ALT/AST 升高（肝炎、心肌梗死、肌病）；GLUD1 激活突变（高胰岛素-高氨血症）；GLS 与肿瘤代谢。'
  },
  {
    id: 'alanine_cycle', no: '20', name: '葡萄糖-丙氨酸循环', en: 'Glucose-Alanine Cycle', short: 'ALA CYCLE',
    module: 'nitrogen', compartment: '肌肉 ↔ 血液 ↔ 肝脏',
    summary: '肌肉把丙酮酸转氨为丙氨酸，经血液送到肝脏；肝脏把丙氨酸转回丙酮酸用于糖异生，氮进入尿素循环。它同时解决肌肉的“碳外运”和“氮外运”。',
    nodes: ['ala', 'pyr', 'glc', 'g6p', 'nh4', 'urea'],
    steps: [
      { from: 'pyr', to: 'ala', enzyme: '丙氨酸转氨酶（肌肉）', ec: '2.6.1.2', cof: 'Glu → α-KG', dG: '+1.0', note: '剧烈运动时肌肉丙酮酸增加，氨基来自支链氨基酸分解。' },
      { from: 'ala', to: 'pyr', enzyme: '丙氨酸转氨酶（肝脏）', ec: '2.6.1.2', cof: 'α-KG → Glu', dG: '+1.0', note: '肝脏把丙氨酸的碳骨架送入糖异生。' },
      { text: '肝脏：Pyr → 葡萄糖 → 血液 → 肌肉', enzyme: '糖异生 / GLUT', ec: 'PC / PEPCK / FBPase-1 / G6Pase', cof: '4 ATP + 2 GTP', note: '氮经尿素循环排出。' }
    ],
    net: '肌肉：Glc → Pyr → Ala（氮外运）；肝脏：Ala → Pyr → Glc + 尿素',
    energy: '每循环肝脏消耗 6 个高能键，肌肉糖酵解净得 2 ATP；净消耗 4 ATP。',
    regulation: {
      act: ['糖皮质激素、胰高血糖素', '长期饥饿、运动、蛋白质分解'],
      inh: ['胰岛素抑制肌肉蛋白分解与肝糖异生'],
      hormone: '皮质醇促进肌肉释放丙氨酸；胰高血糖素驱动肝脏糖异生。'
    },
    disease: '严重创伤、脓毒症与糖尿病时丙氨酸循环增强；肝功能衰竭导致氨清除障碍。'
  }
];

/* ------------------------------------------------------------------ *
 * 生理情境：8 个器官 / 细胞类型
 * ------------------------------------------------------------------ */
window.CONTEXTS = [
  {
    id: 'liver', name: '肝脏', en: 'Liver', glyph: '肝',
    tagline: '代谢总枢纽：稳血糖、造脂蛋白、解氨毒。',
    pathways: ['gluconeogenesis', 'glycogenolysis', 'glycogenesis', 'glycolysis', 'ppp', 'tca', 'beta_ox', 'ketogenesis', 'cholesterol', 'urea', 'transamination'],
    metrics: { carb: 92, lipid: 88, nitrogen: 96 },
    hormones: '胰岛素 / 胰高血糖素',
    note: '餐后肝细胞优先把葡萄糖转为糖原与脂肪酸；空腹时糖异生贡献 90% 的血糖，并把氨转化为尿素、把脂肪酸转为酮体。肝脏缺乏酮体利用酶，生成的酮体全部输出。'
  },
  {
    id: 'muscle', name: '骨骼肌', en: 'Skeletal Muscle', glyph: '肌',
    tagline: '葡萄糖的快速消费者，乳酸与丙氨酸的输出者。',
    pathways: ['glycolysis', 'glycogenolysis', 'tca', 'oxphos', 'beta_ox', 'alanine_cycle'],
    metrics: { carb: 96, lipid: 62, nitrogen: 34 },
    hormones: '胰岛素 / 肾上腺素',
    note: '肌肉缺乏 G6Pase，肌糖原只能供自身使用。冲刺时依赖无氧糖酵解产生乳酸；耐力运动时脂肪酸氧化占比升高，休息时以脂肪酸为主。'
  },
  {
    id: 'adipose', name: '脂肪组织', en: 'Adipose Tissue', glyph: '脂',
    tagline: '能量仓库：餐后储脂，空腹释脂。',
    pathways: ['tag', 'fa_syn', 'lipoprotein', 'beta_ox'],
    metrics: { carb: 55, lipid: 98, nitrogen: 12 },
    hormones: '胰岛素 / 儿茶酚胺',
    note: '胰岛素激活 LPL 与 DGAT，促进 TAG 储存；儿茶酚胺经 PKA 磷酸化 perilipin 与 HSL，激活脂解。脂肪组织也是内分泌器官，分泌瘦素与脂联素。'
  },
  {
    id: 'brain', name: '脑', en: 'Brain', glyph: '脑',
    tagline: '葡萄糖的“特权用户”，饥饿时转向酮体。',
    pathways: ['glycolysis', 'tca', 'oxphos', 'ketogenesis'],
    metrics: { carb: 99, lipid: 18, nitrogen: 20 },
    hormones: '胰岛素（中枢信号）',
    note: '成人脑每日消耗约 120 g 葡萄糖，几乎完全依赖血糖。长期饥饿 3–4 天后酮体可提供 60–70% 的能量，减少对糖异生的需求。脑缺乏脂肪酸氧化能力。'
  },
  {
    id: 'rbc', name: '红细胞', en: 'Erythrocyte', glyph: '红',
    tagline: '没有线粒体，只靠糖酵解与 PPP 生存。',
    pathways: ['glycolysis', 'ppp', 'lactate'],
    metrics: { carb: 100, lipid: 0, nitrogen: 8 },
    hormones: '无胰岛素依赖（GLUT1）',
    note: '红细胞无核、无线粒体，ATP 全部来自无氧糖酵解，NADPH 全部来自 PPP。G6PD 缺乏时抗氧化能力不足，遇到氧化性药物或蚕豆即发生溶血。'
  },
  {
    id: 'kidney', name: '肾脏', en: 'Kidney', glyph: '肾',
    tagline: '糖异生的第二现场，酸碱与氮排泄的调节器。',
    pathways: ['gluconeogenesis', 'urea', 'tca', 'oxphos', 'ketogenesis'],
    metrics: { carb: 70, lipid: 58, nitrogen: 92 },
    hormones: '胰高血糖素 / 皮质醇 / 醛固酮',
    note: '肾皮质在空腹时可贡献 20–25% 的糖异生。近端小管通过谷氨酰胺酶产氨，与 H⁺ 结合后排出，是慢性酸中毒的重要代偿；尿素也在肾髓质参与浓缩尿。'
  },
  {
    id: 'heart', name: '心肌', en: 'Heart', glyph: '心',
    tagline: '永不休息的“混合燃料”引擎。',
    pathways: ['beta_ox', 'tca', 'oxphos', 'ketogenesis', 'lactate'],
    metrics: { carb: 45, lipid: 92, nitrogen: 10 },
    hormones: '胰岛素 / 儿茶酚胺',
    note: '心肌约 60–70% 的能量来自脂肪酸氧化，乳酸与酮体也是重要燃料。心肌偏好“即取即用”，几乎不储存糖原与脂肪；缺血时迅速转向糖酵解并产生乳酸。'
  },
  {
    id: 'intestine', name: '小肠', en: 'Small Intestine', glyph: '肠',
    tagline: '营养吸收的第一站，也是谷氨酰胺的消耗大户。',
    pathways: ['glycolysis', 'tca', 'transamination', 'lipoprotein', 'cholesterol'],
    metrics: { carb: 75, lipid: 80, nitrogen: 60 },
    hormones: '胰岛素 / 肠促胰素（GLP-1、GIP）',
    note: '肠上皮细胞以谷氨酰胺为主要燃料，通过转氨与三羧酸循环供能。餐后乳糜微粒经淋巴入血；肠促胰素放大胰岛素分泌，是 GLP-1 受体激动剂的生理基础。'
  }
];

/* ------------------------------------------------------------------ *
 * 跨通路枢纽
 * ------------------------------------------------------------------ */
window.HUBS = [
  {
    id: 'g6p', label: 'G-6-P', title: '糖代谢的十字路口',
    why: '同一个磷酸化葡萄糖分子，可以被送进糖酵解产能、被聚合为糖原储存、被氧化为 NADPH 与核糖，或在肝中被去磷酸化放回血液。它的去向由激素与能量状态共同决定。',
    flows: ['糖原 ↔ G-6-P', 'G-6-P → 糖酵解', 'G-6-P → 磷酸戊糖途径', 'G-6-P → 葡萄糖（G6Pase）'],
    paths: ['glycolysis', 'glycogenesis', 'glycogenolysis', 'ppp', 'gluconeogenesis']
  },
  {
    id: 'pyr', label: '丙酮酸', title: '碳与氮的三岔口',
    why: '丙酮酸可被还原为乳酸、转氨为丙氨酸、羧化为草酰乙酸、氧化脱羧为乙酰 CoA。四个方向分别对应缺氧、氮转运、糖异生与有氧氧化。',
    flows: ['Pyr → 乳酸（LDH）', 'Pyr ↔ 丙氨酸（ALT）', 'Pyr → OAA（PC，糖异生）', 'Pyr → 乙酰 CoA（PDH）'],
    paths: ['glycolysis', 'gluconeogenesis', 'lactate', 'pdh', 'alanine_cycle', 'cori']
  },
  {
    id: 'accoa', label: '乙酰 CoA', title: '二碳单位的中央车站',
    why: '糖、脂、氨基酸的分解都汇入乙酰 CoA，它只能进入 TCA 氧化，或作为脂肪酸、胆固醇、酮体与乙酰化修饰的原料。PDH 不可逆，使它无法净转化为葡萄糖。',
    flows: ['糖 → 乙酰 CoA（PDH）', '脂肪酸 → 乙酰 CoA（β-氧化）', '乙酰 CoA → TCA', '乙酰 CoA → 脂肪酸/胆固醇/酮体'],
    paths: ['pdh', 'tca', 'fa_syn', 'beta_ox', 'ketogenesis', 'cholesterol']
  },
  {
    id: 'oaa', label: '草酰乙酸', title: 'TCA 与糖异生的共享前体',
    why: 'OAA 是柠檬酸合酶的底物，也是 PEPCK 的底物。它不能自由穿过线粒体内膜，必须借道苹果酸或天冬氨酸，这决定了糖异生与尿素循环的空间协作。',
    flows: ['OAA + AcCoA → 柠檬酸', 'OAA → PEP（PEPCK，糖异生）', 'OAA ↔ 天冬氨酸（AST）', 'OAA ← 苹果酸（MDH）'],
    paths: ['tca', 'gluconeogenesis', 'urea', 'transamination']
  },
  {
    id: 'akg', label: 'α-酮戊二酸', title: '氮的集散中心',
    why: 'α-KG 是谷氨酸的碳骨架，几乎所有氨基酸的氨基最终都汇到谷氨酸/α-KG 这一对。它既能为 TCA 回补碳，也能作为双加氧酶的辅底物影响表观遗传。',
    flows: ['谷氨酸 ↔ α-KG（GDH/转氨）', 'α-KG → 琥珀酰 CoA（TCA）', '谷氨酰胺 → 谷氨酸 → α-KG', 'α-KG 参与双加氧酶反应'],
    paths: ['tca', 'transamination', 'urea']
  },
  {
    id: 'fum', label: '延胡索酸', title: '碳氮循环的握手',
    why: '尿素循环的精氨酸琥珀酸裂解酶释放延胡索酸；TCA 又把延胡索酸氧化为苹果酸、草酰乙酸并转氨为天冬氨酸。两条循环通过这一分子真正闭合。',
    flows: ['精氨酸琥珀酸 → 延胡索酸（ASL）', '延胡索酸 → 苹果酸（FH）', '苹果酸 → OAA（MDH）', 'OAA → 天冬氨酸（AST）'],
    paths: ['urea', 'tca', 'transamination', 'gluconeogenesis']
  },
  {
    id: 'asp', label: '天冬氨酸', title: '第二个氮的搬运工',
    why: '尿素的两个氮中有一个来自天冬氨酸。天冬氨酸由 OAA 转氨生成，把 TCA 的碳骨架与尿素循环的排氮需求连接起来。',
    flows: ['OAA ↔ 天冬氨酸（AST）', '天冬氨酸 → 精氨酸琥珀酸（ASS）', '天冬氨酸参与苹果酸-天冬氨酸穿梭', '天冬氨酸是嘧啶合成前体'],
    paths: ['urea', 'transamination', 'tca', 'gluconeogenesis']
  },
  {
    id: 'nadph', label: 'NADPH', title: '还原力与抗氧化的货币',
    why: 'PPP 产生的 NADPH 同时供养脂肪酸、胆固醇合成与谷胱甘肽还原。它把“糖多”与“合成脂质”“抵抗氧化”连接起来，是代谢重编程的核心节点。',
    flows: ['PPP：G-6-P → NADPH', 'NADPH → 脂肪酸合成', 'NADPH → 胆固醇合成', 'NADPH → 谷胱甘肽还原酶'],
    paths: ['ppp', 'fa_syn', 'cholesterol']
  }
];
