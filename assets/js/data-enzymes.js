/* 代谢图志 · Metabolic Plates — 酶索引
 * 50+ 关键酶的 EC 编号、定位、调控与临床关联。
 * 其中 10 个关键调控酶同时作为图谱节点（graph: {x, y}）。
 */

window.ENZYMES = [
  {
    id: 'hk', name: '己糖激酶', en: 'Hexokinase', ec: '2.7.1.1', gene: 'HK1 / HK2 / HK3',
    comp: '胞质（HK1 结合线粒体外膜）', pathways: ['glycolysis'],
    reaction: 'Glc + ATP → G-6-P + ADP',
    reg: '被 G-6-P 变构抑制；胰岛素诱导 HK2；HK2 结合线粒体电压依赖性阴离子通道。',
    disease: 'HK 缺乏可致溶血性贫血；肿瘤中 HK2 高表达支持 Warburg 效应。',
    drug: '2-脱氧葡萄糖（研究用）；HK2 抑制剂处于临床前研究。'
  },
  {
    id: 'gck', name: '葡糖激酶', en: 'Glucokinase', ec: '2.7.1.2', gene: 'GCK',
    comp: '肝细胞、胰岛 β 细胞胞质', pathways: ['glycolysis', 'glycogenesis'],
    reaction: 'Glc + ATP → G-6-P + ADP',
    reg: 'Km 约 10 mM，不结合 G-6-P，不受产物抑制；受 GKRP 在核内隔离，果糖-1-磷酸与葡萄糖可解除。',
    disease: 'GCK 失活突变致 MODY2 与新生儿糖尿病；激活突变致先天性高胰岛素性低血糖。',
    drug: '多格列艾汀等 GK 激活剂（GKA）。'
  },
  {
    id: 'pgi', name: '磷酸葡糖异构酶', en: 'Phosphoglucose isomerase', ec: '5.3.1.9', gene: 'GPI',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis', 'ppp'],
    reaction: 'G-6-P ⇌ F-6-P',
    reg: '近平衡反应，方向由底物/产物比决定；受 6-磷酸葡糖酸抑制。',
    disease: 'GPI 缺乏导致非球形红细胞溶血性贫血；GPI 也是自分泌运动因子（AMF）。',
    drug: '—'
  },
  {
    id: 'pfk1', name: '磷酸果糖激酶-1', en: 'Phosphofructokinase-1', ec: '2.7.1.11', gene: 'PFKM / PFKL / PFKP',
    comp: '胞质', pathways: ['glycolysis'], graph: { x: 990, y: 470 },
    reaction: 'F-6-P + ATP → F-1,6-BP + ADP',
    reg: '糖酵解首要限速步。AMP、ADP、F-2,6-BP 激活；ATP、柠檬酸、H⁺、草酰乙酸抑制。',
    disease: 'PFKM 突变致 Tarui 病（VII 型糖原累积症）：运动性肌痉挛、溶血、高尿酸。',
    drug: 'PFKFB3 抑制剂、PFK-1 激活剂用于肿瘤与代谢病研究。'
  },
  {
    id: 'ald', name: '醛缩酶 A', en: 'Aldolase A', ec: '4.1.2.13', gene: 'ALDOA',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis'],
    reaction: 'F-1,6-BP ⇌ DHAP + G-3-P',
    reg: '近平衡；ALDOA 在肌肉与红细胞高表达，ALDOB 在肝脏高表达。',
    disease: 'ALDOA 缺乏致溶血性贫血；ALDOB 缺乏致遗传性果糖不耐受。',
    drug: '—'
  },
  {
    id: 'tpi', name: '磷酸丙糖异构酶', en: 'Triosephosphate isomerase', ec: '5.3.1.1', gene: 'TPI1',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis'],
    reaction: 'DHAP ⇌ G-3-P',
    reg: '催化完美酶（kcat/Km 接近扩散极限），保证 DHAP 迅速转为 G-3-P。',
    disease: 'TPI 缺乏导致严重溶血性贫血、心肌病与神经症状。',
    drug: '—'
  },
  {
    id: 'gapdh', name: '甘油醛-3-磷酸脱氢酶', en: 'Glyceraldehyde-3-phosphate dehydrogenase', ec: '1.2.1.12', gene: 'GAPDH',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis'],
    reaction: 'G-3-P + NAD⁺ + Pi ⇌ 1,3-BPG + NADH + H⁺',
    reg: '被 NADH 抑制；氧化修饰（Cys152）可使其失活，是氧化应激的敏感靶点。',
    disease: 'GAPDH 参与多种神经退行性疾病的蛋白聚集；常作为内参基因。',
    drug: 'GAPDH 抑制剂（如 heptelidic acid）用于研究。'
  },
  {
    id: 'pgk', name: '磷酸甘油酸激酶', en: 'Phosphoglycerate kinase', ec: '2.7.2.3', gene: 'PGK1',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis'],
    reaction: '1,3-BPG + ADP ⇌ 3-PG + ATP',
    reg: '底物水平磷酸化；受 ADP/ATP 比值影响。',
    disease: 'PGK1 缺乏导致溶血性贫血、肌病与智力障碍。',
    drug: '—'
  },
  {
    id: 'pgam', name: '磷酸甘油酸变位酶', en: 'Phosphoglycerate mutase', ec: '5.4.2.1', gene: 'PGAM1',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis'],
    reaction: '3-PG ⇌ 2-PG',
    reg: '需要 2,3-BPG 作为辅因子；PGAM1 在肿瘤中常上调。',
    disease: 'PGAM 缺乏可致肌病与溶血。',
    drug: 'PGAM1 抑制剂用于肿瘤代谢研究。'
  },
  {
    id: 'eno', name: '烯醇化酶', en: 'Enolase', ec: '4.2.1.11', gene: 'ENO1 / ENO2 / ENO3',
    comp: '胞质', pathways: ['glycolysis', 'gluconeogenesis'],
    reaction: '2-PG ⇌ PEP + H₂O',
    reg: '需要 Mg²⁺；ENO2（NSE）在神经元与神经内分泌细胞高表达。',
    disease: 'ENO1 参与肿瘤侵袭；NSE 是神经内分泌肿瘤标志物。',
    drug: '—'
  },
  {
    id: 'pkm', name: '丙酮酸激酶', en: 'Pyruvate kinase', ec: '2.7.1.40', gene: 'PKM / PKLR',
    comp: '胞质', pathways: ['glycolysis'],
    reaction: 'PEP + ADP → Pyr + ATP',
    reg: 'F-1,6-BP 变构激活 PKM2；ATP、丙氨酸抑制；PKA 磷酸化抑制肝型 PKL。',
    disease: 'PKLR 突变致丙酮酸激酶缺乏症（非球形红细胞溶血性贫血）。',
    drug: 'PKM2 激活剂（如 TEPP-46）用于肿瘤代谢研究。'
  },
  {
    id: 'ldh', name: '乳酸脱氢酶', en: 'Lactate dehydrogenase', ec: '1.1.1.27', gene: 'LDHA / LDHB',
    comp: '胞质', pathways: ['lactate', 'cori', 'gluconeogenesis'],
    reaction: 'Pyr + NADH + H⁺ ⇌ Lac + NAD⁺',
    reg: '方向由 NADH/NAD⁺ 比值决定；LDHA 偏好丙酮酸还原，LDHB 偏好乳酸氧化。',
    disease: 'LDH 升高见于溶血、心肌梗死、肝病与肿瘤；LDHA 支持 Warburg 效应。',
    drug: 'LDHA 抑制剂用于肿瘤与缺血研究。'
  },
  {
    id: 'pdh', name: '丙酮酸脱氢酶复合体', en: 'Pyruvate dehydrogenase complex', ec: '1.2.4.1', gene: 'PDHA1 / PDHB / DLAT / DLD',
    comp: '线粒体基质', pathways: ['pdh'], graph: { x: 1005, y: 690 },
    reaction: 'Pyr + CoA + NAD⁺ → AcCoA + CO₂ + NADH',
    reg: 'PDK 磷酸化 E1α 使其失活；PDP 去磷酸激活。NADH、AcCoA、ATP 激活 PDK；Ca²⁺、胰岛素、NAD⁺ 促进去磷酸。',
    disease: 'PDHA1 突变致 PDH 缺乏症：乳酸酸中毒、神经发育障碍；砷中毒抑制硫辛酸。',
    drug: '二氯乙酸（DCA）抑制 PDK，用于 PDH 缺乏与肿瘤研究。'
  },
  {
    id: 'cs', name: '柠檬酸合酶', en: 'Citrate synthase', ec: '2.3.3.1', gene: 'CS',
    comp: '线粒体基质', pathways: ['tca'],
    reaction: 'AcCoA + OAA + H₂O → Cit + CoA',
    reg: '被 ATP、NADH、琥珀酰 CoA、柠檬酸抑制；OAA 与 AcCoA 为底物。',
    disease: 'CS 活性下降与衰老、线粒体功能障碍相关。',
    drug: '—'
  },
  {
    id: 'aco', name: '顺乌头酸酶', en: 'Aconitase', ec: '4.2.1.3', gene: 'ACO2',
    comp: '线粒体基质', pathways: ['tca'],
    reaction: 'Cit ⇌ 顺乌头酸 ⇌ IsoCit',
    reg: '含铁硫簇，对氧化应激敏感；氟乙酸可经转化为氟柠檬酸而抑制。',
    disease: 'ACO2 突变致婴儿型小脑共济失调与视神经萎缩。',
    drug: '—'
  },
  {
    id: 'idh', name: '异柠檬酸脱氢酶', en: 'Isocitrate dehydrogenase', ec: '1.1.1.41 / 1.1.1.42', gene: 'IDH3A / IDH2 / IDH1',
    comp: '线粒体（IDH3/IDH2）；胞质（IDH1）', pathways: ['tca'],
    reaction: 'IsoCit + NAD(P)⁺ → α-KG + CO₂ + NAD(P)H',
    reg: 'IDH3 被 ADP 激活、ATP/NADH 抑制；IDH1/2 受 NADP⁺/NADPH 比值影响。',
    disease: 'IDH1/2 突变致 2-羟基戊二酸堆积，见于胶质瘤、AML；是靶向治疗靶点。',
    drug: '艾伏尼布、恩西地平（突变 IDH 抑制剂）。'
  },
  {
    id: 'ogdh', name: 'α-酮戊二酸脱氢酶复合体', en: 'α-Ketoglutarate dehydrogenase complex', ec: '1.2.4.2', gene: 'OGDH / DLST / DLD',
    comp: '线粒体基质', pathways: ['tca'],
    reaction: 'α-KG + CoA + NAD⁺ → 琥珀酰 CoA + CO₂ + NADH',
    reg: '被 NADH 与琥珀酰 CoA 抑制；Ca²⁺ 激活；与 PDH 共享 E3（DLD）。',
    disease: 'OGDH 缺乏致 α-酮戊二酸尿症与神经退行；硫胺素缺乏时活性下降。',
    drug: '—'
  },
  {
    id: 'scs', name: '琥珀酰 CoA 合成酶', en: 'Succinyl-CoA synthetase', ec: '6.2.1.4 / 6.2.1.5', gene: 'SUCLG1 / SUCLG2 / SUCLA2',
    comp: '线粒体基质', pathways: ['tca'],
    reaction: '琥珀酰 CoA + GDP/ADP + Pi ⇌ 琥珀酸 + GTP/ATP + CoA',
    reg: '受底物水平调控；GTP 型与 ATP 型组织分布不同。',
    disease: 'SUCLA2 突变致脑肌病与甲基丙二酸尿。',
    drug: '—'
  },
  {
    id: 'sdh', name: '琥珀酸脱氢酶', en: 'Succinate dehydrogenase', ec: '1.3.5.1', gene: 'SDHA / SDHB / SDHC / SDHD',
    comp: '线粒体内膜（复合体 II）', pathways: ['tca', 'oxphos'],
    reaction: '琥珀酸 + FAD ⇌ 延胡索酸 + FADH₂',
    reg: '受草酰乙酸、NADH 抑制；与呼吸链共享泛醌池。',
    disease: 'SDH 亚基突变致遗传性副神经节瘤、嗜铬细胞瘤与胃肠间质瘤。',
    drug: 'SDH 抑制剂用于肿瘤研究。'
  },
  {
    id: 'fh', name: '延胡索酸酶', en: 'Fumarase', ec: '4.2.1.2', gene: 'FH',
    comp: '线粒体基质', pathways: ['tca', 'urea'],
    reaction: '延胡索酸 + H₂O ⇌ 苹果酸',
    reg: '近平衡反应；受底物浓度驱动。',
    disease: 'FH 突变致遗传性平滑肌瘤病与肾细胞癌；FH 缺乏致延胡索酸尿症。',
    drug: '—'
  },
  {
    id: 'mdh', name: '苹果酸脱氢酶', en: 'Malate dehydrogenase', ec: '1.1.1.37', gene: 'MDH2',
    comp: '线粒体基质（MDH2）；胞质（MDH1）', pathways: ['tca', 'gluconeogenesis', 'urea'],
    reaction: '苹果酸 + NAD⁺ ⇌ OAA + NADH + H⁺',
    reg: 'OAA 与 NADH 抑制；参与苹果酸-天冬氨酸穿梭。',
    disease: 'MDH2 突变与早发性神经退行性疾病相关。',
    drug: '—'
  },
  {
    id: 'pc', name: '丙酮酸羧化酶', en: 'Pyruvate carboxylase', ec: '6.4.1.1', gene: 'PC',
    comp: '线粒体基质', pathways: ['gluconeogenesis'],
    reaction: 'Pyr + HCO₃⁻ + ATP → OAA + ADP + Pi',
    reg: '乙酰 CoA 为必需变构激活剂；生物素为辅因子；受天冬氨酸抑制。',
    disease: 'PC 缺乏致乳酸酸中毒、低血糖与神经发育障碍。',
    drug: '—'
  },
  {
    id: 'pepck', name: '磷酸烯醇式丙酮酸羧激酶', en: 'PEP carboxykinase', ec: '4.1.1.32', gene: 'PCK1 / PCK2',
    comp: '胞质（PCK1）；线粒体（PCK2）', pathways: ['gluconeogenesis'],
    reaction: 'OAA + GTP → PEP + GDP + CO₂',
    reg: '胰高血糖素、糖皮质激素、cAMP 诱导 PCK1 转录；胰岛素抑制；受 Mn²⁺ 激活。',
    disease: 'PCK1 缺乏致空腹低血糖与乳酸酸中毒；PCK1 高表达与糖异生增强型糖尿病相关。',
    drug: 'PEPCK 抑制剂用于 2 型糖尿病研究。'
  },
  {
    id: 'fbp1', name: '果糖-1,6-二磷酸酶', en: 'Fructose-1,6-bisphosphatase', ec: '3.1.3.11', gene: 'FBP1',
    comp: '胞质', pathways: ['gluconeogenesis'], graph: { x: 990, y: 535 },
    reaction: 'F-1,6-BP + H₂O → F-6-P + Pi',
    reg: '被 AMP、F-2,6-BP 抑制；柠檬酸激活；胰高血糖素诱导转录。',
    disease: 'FBP1 缺乏致空腹低血糖、乳酸酸中毒与肝大。',
    drug: 'FBPase 抑制剂用于 2 型糖尿病研究（因低血糖风险受限）。'
  },
  {
    id: 'g6pc', name: '葡糖-6-磷酸酶', en: 'Glucose-6-phosphatase', ec: '3.1.3.9', gene: 'G6PC1',
    comp: '内质网腔（肝、肾、肠）', pathways: ['gluconeogenesis', 'glycogenolysis'],
    reaction: 'G-6-P + H₂O → Glc + Pi',
    reg: '胰高血糖素、糖皮质激素诱导；胰岛素抑制；底物转运体 G6PT 协同。',
    disease: 'G6PC1 突变致 von Gierke 病（I a 型糖原累积症）。',
    drug: '—'
  },
  {
    id: 'gs', name: '糖原合酶', en: 'Glycogen synthase', ec: '2.4.1.11', gene: 'GYS1 / GYS2',
    comp: '胞质（糖原颗粒表面）', pathways: ['glycogenesis'], graph: { x: 640, y: 720 },
    reaction: 'UDP-Glc + 糖原(n) → 糖原(n+1) + UDP',
    reg: 'GSK-3 磷酸化使其失活；胰岛素经 Akt 抑制 GSK-3，PP1 去磷酸激活 GS；G-6-P 变构激活。',
    disease: 'GYS2 突变致糖原累积症 0 型（空腹低血糖）。',
    drug: 'GS 激活剂用于糖原储存病研究。'
  },
  {
    id: 'gp', name: '糖原磷酸化酶', en: 'Glycogen phosphorylase', ec: '2.4.1.1', gene: 'PYGL / PYGM / PYGB',
    comp: '胞质', pathways: ['glycogenolysis'], graph: { x: 420, y: 660 },
    reaction: '糖原(n) + Pi → 糖原(n-1) + G-1-P',
    reg: 'PKA 磷酸化激活；AMP 变构激活肌肉型；ATP、G-6-P 抑制；PLP 为辅因子。',
    disease: 'PYGM 突变致 McArdle 病（V 型）；PYGL 突变致 Hers 病（VI 型）。',
    drug: 'GP 抑制剂用于糖原累积症与 2 型糖尿病研究。'
  },
  {
    id: 'gbe1', name: '糖原分支酶', en: 'Glycogen branching enzyme', ec: '2.4.1.18', gene: 'GBE1',
    comp: '胞质', pathways: ['glycogenesis'],
    reaction: '将 α-1,4 链段转移形成 α-1,6 分支',
    reg: '与糖原合酶协同；分支密度影响糖原溶解度与动员速度。',
    disease: 'GBE1 突变致 Andersen 病（IV 型糖原累积症），肝硬化与神经症状。',
    drug: '—'
  },
  {
    id: 'g6pd', name: '葡糖-6-磷酸脱氢酶', en: 'Glucose-6-phosphate dehydrogenase', ec: '1.1.1.49', gene: 'G6PD',
    comp: '胞质', pathways: ['ppp'], graph: { x: 800, y: 300 },
    reaction: 'G-6-P + NADP⁺ → 6-磷酸葡糖酸内酯 + NADPH + H⁺',
    reg: 'NADP⁺ 激活、NADPH 强烈抑制；胰岛素诱导；氧化应激上调。',
    disease: 'G6PD 缺乏（X 连锁）致蚕豆病与氧化性药物溶血；是全球最常见的酶缺陷。',
    drug: '伯氨喹、磺胺、呋喃妥因等氧化性药物需避免。'
  },
  {
    id: 'pgd', name: '6-磷酸葡糖酸脱氢酶', en: '6-Phosphogluconate dehydrogenase', ec: '1.1.1.44', gene: 'PGD',
    comp: '胞质', pathways: ['ppp'],
    reaction: '6-PG + NADP⁺ → Ru-5-P + CO₂ + NADPH',
    reg: 'NADPH 产物抑制；PPP 氧化阶段第二个脱氢。',
    disease: 'PGD 缺乏罕见，可致轻度溶血。',
    drug: '—'
  },
  {
    id: 'tkt', name: '转酮醇酶', en: 'Transketolase', ec: '2.2.1.1', gene: 'TKT',
    comp: '胞质', pathways: ['ppp'],
    reaction: 'Xu-5-P + R-5-P ⇌ G-3-P + S-7-P',
    reg: '需焦磷酸硫胺素（TPP）与 Mg²⁺；硫胺素缺乏时活性下降。',
    disease: 'Wernicke-Korsakoff 综合征与硫胺素缺乏相关；TKT 多态性影响 Wernicke 易感性。',
    drug: '—'
  },
  {
    id: 'taldo', name: '转醛醇酶', en: 'Transaldolase', ec: '2.2.1.2', gene: 'TALDO1',
    comp: '胞质', pathways: ['ppp'],
    reaction: 'S-7-P + E-4-P ⇌ F-6-P + 赤藓糖-4-磷酸',
    reg: '近平衡；PPP 碳重排的关键连接酶。',
    disease: 'TALDO1 缺乏致多系统症状与肝病；与肿瘤耐药相关。',
    drug: '—'
  },
  {
    id: 'acc', name: '乙酰 CoA 羧化酶', en: 'Acetyl-CoA carboxylase', ec: '6.4.1.2', gene: 'ACACA / ACACB',
    comp: '胞质（ACC1）；线粒体外膜（ACC2）', pathways: ['fa_syn'], graph: { x: 1600, y: 300 },
    reaction: 'AcCoA + HCO₃⁻ + ATP → Malonyl-CoA + ADP + Pi',
    reg: '柠檬酸变构激活；棕榈酰 CoA 抑制；AMPK 磷酸化 Ser79 失活；胰岛素经 PP2A 激活。',
    disease: 'ACC 高表达与脂肪肝、胰岛素抵抗和多种肿瘤相关。',
    drug: 'ACC 抑制剂（如 firsocostat）用于 NASH 研究。'
  },
  {
    id: 'fasn', name: '脂肪酸合酶', en: 'Fatty acid synthase', ec: '2.3.1.85', gene: 'FASN',
    comp: '胞质', pathways: ['fa_syn'],
    reaction: 'AcCoA + 7 Malonyl-CoA + 14 NADPH → 棕榈酸 + 7 CO₂ + 14 NADP⁺',
    reg: '胰岛素/SREBP-1c 诱导转录；被棕榈酰 CoA 反馈抑制；AMPK 间接抑制。',
    disease: 'FASN 高表达见于乳腺癌、前列腺癌与脂肪肝，是代谢重编程标志。',
    drug: 'TVB-2640（FASN 抑制剂）进入临床试验。'
  },
  {
    id: 'cpt1', name: '肉碱棕榈酰转移酶 1', en: 'Carnitine palmitoyltransferase 1', ec: '2.3.1.21', gene: 'CPT1A / CPT1B / CPT1C',
    comp: '线粒体外膜', pathways: ['beta_ox'], graph: { x: 1895, y: 560 },
    reaction: '脂酰 CoA + 肉碱 → 脂酰肉碱 + CoA',
    reg: '被丙二酰 CoA 抑制（ACC 产物）；AMPK 经 ACC 间接激活；PPARα 诱导 CPT1A。',
    disease: 'CPT1A 缺乏致低酮性低血糖、肝大与高氨血症。',
    drug: 'CPT1 抑制剂（如 etomoxir）用于研究，肝毒性限制临床。'
  },
  {
    id: 'acadm', name: '中链脂酰 CoA 脱氢酶', en: 'Medium-chain acyl-CoA dehydrogenase', ec: '1.3.8.1', gene: 'ACADM',
    comp: '线粒体基质', pathways: ['beta_ox'],
    reaction: '中链脂酰 CoA + FAD → 反式烯脂酰 CoA + FADH₂',
    reg: 'β-氧化第一轮脱氢；受底物链长与 FAD 可用性影响。',
    disease: 'MCAD 缺乏是最常见的脂肪酸氧化障碍：空腹低血糖、肝大、猝死风险。',
    drug: '避免空腹与长时间运动；补充中链甘油三酯需谨慎。'
  },
  {
    id: 'hadha', name: '长链羟脂酰 CoA 脱氢酶', en: 'Hydroxyacyl-CoA dehydrogenase', ec: '1.1.1.211', gene: 'HADHA / HADHB',
    comp: '线粒体基质（三功能蛋白）', pathways: ['beta_ox'],
    reaction: '羟脂酰 CoA + NAD⁺ → 酮脂酰 CoA + NADH',
    reg: '三功能蛋白 α/β 亚基催化水合、脱氢与硫解三步。',
    disease: 'LCHAD 缺乏致视网膜病变、心肌病与母亲妊娠期急性脂肪肝。',
    drug: '—'
  },
  {
    id: 'acat1', name: '乙酰 CoA 乙酰转移酶（硫解酶）', en: 'Acetyl-CoA acetyltransferase', ec: '2.3.1.9', gene: 'ACAT1',
    comp: '线粒体基质', pathways: ['beta_ox', 'ketogenesis'],
    reaction: '两分子 AcCoA ⇌ 乙酰乙酰 CoA + CoA',
    reg: 'β-氧化末端硫解与酮体生成第一步共用；受乙酰 CoA 浓度驱动。',
    disease: 'ACAT1 缺乏致 β-酮硫解酶缺乏症，表现为酮症酸中毒。',
    drug: '—'
  },
  {
    id: 'hmgcs2', name: 'HMG-CoA 合酶 2', en: 'HMG-CoA synthase 2', ec: '2.3.3.10', gene: 'HMGCS2',
    comp: '线粒体基质', pathways: ['ketogenesis'],
    reaction: '乙酰乙酰 CoA + AcCoA + H₂O → HMG-CoA + CoA',
    reg: '生酮限速酶；胰高血糖素/低胰岛素诱导，胰岛素抑制；受琥珀酰 CoA 抑制。',
    disease: 'HMGCS2 缺乏致酮症性低血糖与肝大。',
    drug: '—'
  },
  {
    id: 'hmgcl', name: 'HMG-CoA 裂解酶', en: 'HMG-CoA lyase', ec: '4.1.3.4', gene: 'HMGCL',
    comp: '线粒体基质', pathways: ['ketogenesis'],
    reaction: 'HMG-CoA → 乙酰乙酸 + AcCoA',
    reg: '释放酮体；需要 Mg²⁺/Mn²⁺；受底物浓度驱动。',
    disease: 'HMGCL 缺乏致低酮性低血糖、代谢性酸中毒与脑病。',
    drug: '—'
  },
  {
    id: 'bdh1', name: 'β-羟丁酸脱氢酶', en: 'β-Hydroxybutyrate dehydrogenase', ec: '1.1.1.30', gene: 'BDH1',
    comp: '线粒体内膜基质侧', pathways: ['ketogenesis'],
    reaction: '乙酰乙酸 + NADH + H⁺ ⇌ β-羟丁酸 + NAD⁺',
    reg: '方向由线粒体 NADH/NAD⁺ 比值决定；肝内偏向生成 BHB，肝外偏向氧化。',
    disease: 'BDH1 缺乏可致酮体利用障碍。',
    drug: '—'
  },
  {
    id: 'hmgcr', name: 'HMG-CoA 还原酶', en: 'HMG-CoA reductase', ec: '1.1.1.34', gene: 'HMGCR',
    comp: '内质网膜胞质面', pathways: ['cholesterol'], graph: { x: 2210, y: 600 },
    reaction: 'HMG-CoA + 2 NADPH → 甲羟戊酸 + 2 NADP⁺ + CoA',
    reg: '胆固醇合成限速酶。胆固醇/25-羟基胆固醇经 Insig-SCAP 促进降解；AMPK 磷酸化 Ser872 抑制；SREBP-2 诱导转录。',
    disease: 'HMGCR 活性与血浆 LDL 正相关；他汀类药物竞争性抑制该酶。',
    drug: '阿托伐他汀、瑞舒伐他汀等他汀类；他汀不耐受者可用 PCSK9 抑制剂。'
  },
  {
    id: 'atgl', name: '脂肪甘油三酯脂肪酶', en: 'Adipose triglyceride lipase', ec: '3.1.1.3', gene: 'PNPLA2',
    comp: '脂滴表面', pathways: ['tag'],
    reaction: 'TAG → DAG + 游离脂肪酸',
    reg: '脂解第一步限速；被 perilipin 与 CGI-58 调控；胰岛素抑制，儿茶酚胺激活。',
    disease: 'ATGL 缺乏致中性脂质沉积症伴肌病（NLSDM）。',
    drug: 'ATGL 激活/抑制剂用于代谢病研究。'
  },
  {
    id: 'hsl', name: '激素敏感性脂肪酶', en: 'Hormone-sensitive lipase', ec: '3.1.1.79', gene: 'LIPE',
    comp: '脂滴/胞质', pathways: ['tag'],
    reaction: 'DAG → MAG + 游离脂肪酸',
    reg: 'PKA 磷酸化 Ser563/660 激活；胰岛素经 Akt 抑制；与 ATGL 协同。',
    disease: 'HSL 缺乏致家族性高胆固醇血症样表型与脂肪肝。',
    drug: '—'
  },
  {
    id: 'dgat', name: '二酰甘油酰基转移酶', en: 'Diacylglycerol acyltransferase', ec: '2.3.1.20', gene: 'DGAT1 / DGAT2',
    comp: '内质网膜', pathways: ['tag'],
    reaction: 'DAG + 脂酰 CoA → TAG + CoA',
    reg: 'TAG 合成最终步骤；胰岛素与 SREBP-1c 诱导；DGAT2 偏好新生脂肪酸。',
    disease: 'DGAT1 抑制改善胰岛素敏感性但致腹泻；DGAT2 与脂肪肝相关。',
    drug: 'DGAT 抑制剂用于 NASH 与糖尿病研究。'
  },
  {
    id: 'cps1', name: '氨甲酰磷酸合成酶 1', en: 'Carbamoyl phosphate synthetase 1', ec: '6.3.4.16', gene: 'CPS1',
    comp: '线粒体基质（肝）', pathways: ['urea'], graph: { x: 860, y: 1195 },
    reaction: 'NH₄⁺ + HCO₃⁻ + 2 ATP → 氨甲酰磷酸 + 2 ADP + Pi',
    reg: 'N-乙酰谷氨酸（NAG）为必需变构激活剂；精氨酸促进 NAG 合成；受 UTP、IMP 抑制。',
    disease: 'CPS1 缺乏致严重高氨血症；NAGS 缺乏可用 N-氨甲酰谷氨酸治疗。',
    drug: 'N-氨甲酰谷氨酸（Carglumic acid）。'
  },
  {
    id: 'otc', name: '鸟氨酸氨甲酰转移酶', en: 'Ornithine transcarbamylase', ec: '2.1.3.3', gene: 'OTC',
    comp: '线粒体基质（肝）', pathways: ['urea'],
    reaction: '氨甲酰磷酸 + 鸟氨酸 → 瓜氨酸 + Pi',
    reg: '受 NAG 与底物调控；位于线粒体，是尿素循环跨膜区室化的关键节点。',
    disease: 'OTC 缺乏是最常见的尿素循环障碍（X 连锁）：高氨血症、乳清酸尿、厌恶高蛋白。',
    drug: '氮清除剂（苯丁酸钠、苯甲酸钠）、精氨酸补充。'
  },
  {
    id: 'ass1', name: '精氨酸琥珀酸合成酶', en: 'Argininosuccinate synthetase', ec: '6.3.4.5', gene: 'ASS1',
    comp: '胞质', pathways: ['urea'],
    reaction: '瓜氨酸 + 天冬氨酸 + ATP → 精氨酸琥珀酸 + AMP + PPi',
    reg: '受精氨酸诱导；ATP 消耗相当于两个高能键。',
    disease: 'ASS1 缺乏致瓜氨酸血症 I 型。',
    drug: '精氨酸、苯丁酸钠。'
  },
  {
    id: 'asl', name: '精氨酸琥珀酸裂解酶', en: 'Argininosuccinate lyase', ec: '4.3.2.1', gene: 'ASL',
    comp: '胞质', pathways: ['urea'],
    reaction: '精氨酸琥珀酸 → 精氨酸 + 延胡索酸',
    reg: '近平衡；释放延胡索酸连接 TCA。',
    disease: 'ASL 缺乏致精氨酸琥珀酸尿症：高氨血症、智力障碍、毛发脆。',
    drug: '精氨酸补充、氮清除剂。'
  },
  {
    id: 'arg1', name: '精氨酸酶 1', en: 'Arginase 1', ec: '3.5.3.1', gene: 'ARG1',
    comp: '胞质（肝）', pathways: ['urea'],
    reaction: '精氨酸 + H₂O → 鸟氨酸 + 尿素',
    reg: '受 Mn²⁺ 激活；被鸟氨酸、赖氨酸抑制；糖皮质激素诱导。',
    disease: 'ARG1 缺乏致精氨酸血症：痉挛性双瘫、高精氨酸。',
    drug: '—'
  },
  {
    id: 'ast', name: '天冬氨酸转氨酶', en: 'Aspartate aminotransferase', ec: '2.6.1.1', gene: 'GOT1 / GOT2',
    comp: '胞质（GOT1）；线粒体（GOT2）', pathways: ['transamination', 'urea', 'gluconeogenesis'],
    reaction: 'Asp + α-KG ⇌ OAA + Glu',
    reg: 'PLP 为辅因子；底物驱动；线粒体/胞质同工酶参与苹果酸-天冬氨酸穿梭。',
    disease: 'AST 升高见于肝细胞损伤、心肌梗死与溶血。',
    drug: '—'
  },
  {
    id: 'alt', name: '丙氨酸转氨酶', en: 'Alanine aminotransferase', ec: '2.6.1.2', gene: 'GPT',
    comp: '胞质（肝）', pathways: ['transamination', 'alanine_cycle', 'gluconeogenesis'],
    reaction: 'Ala + α-KG ⇌ Pyr + Glu',
    reg: 'PLP 为辅因子；糖皮质激素诱导；受底物浓度驱动。',
    disease: 'ALT 升高是肝细胞损伤最敏感的指标之一。',
    drug: '—'
  },
  {
    id: 'glud1', name: '谷氨酸脱氢酶', en: 'Glutamate dehydrogenase', ec: '1.4.1.2', gene: 'GLUD1',
    comp: '线粒体基质', pathways: ['transamination', 'urea'],
    reaction: 'Glu + NAD(P)⁺ ⇌ α-KG + NH₄⁺ + NAD(P)H',
    reg: '被 GTP、ATP 抑制；ADP、亮氨酸激活；是氨基酸氧化脱氨的关键酶。',
    disease: 'GLUD1 激活突变致高胰岛素-高氨血症综合征。',
    drug: '—'
  },
  {
    id: 'gls', name: '谷氨酰胺酶', en: 'Glutaminase', ec: '3.5.1.2', gene: 'GLS / GLS2',
    comp: '线粒体（肾型 GLS1）', pathways: ['transamination', 'urea'],
    reaction: 'Gln + H₂O → Glu + NH₄⁺',
    reg: '被谷氨酸、GTP 抑制；磷酸盐激活；肾型受酸碱状态调控。',
    disease: 'GLS 高表达支持肿瘤谷氨酰胺成瘾；肾小管产氨调节酸碱平衡。',
    drug: 'CB-839（telaglenastat）等 GLS 抑制剂进入临床试验。'
  },
  {
    id: 'lpl', name: '脂蛋白脂肪酶', en: 'Lipoprotein lipase', ec: '3.1.1.34', gene: 'LPL',
    comp: '毛细血管内皮表面', pathways: ['lipoprotein', 'tag'],
    reaction: '乳糜微粒/VLDL 中的 TAG → 游离脂肪酸 + 甘油',
    reg: 'ApoC-II 激活；ApoC-III、ANGPTL4 抑制；胰岛素上调脂肪组织 LPL。',
    disease: 'LPL 缺乏致 I 型高脂蛋白血症与急性胰腺炎。',
    drug: 'ApoC-III 反义寡核苷酸（olezarsen/volanesorsen）。'
  },
  {
    id: 'ldlr', name: 'LDL 受体', en: 'LDL receptor', ec: '—', gene: 'LDLR',
    comp: '细胞膜（肝细胞为主）', pathways: ['lipoprotein', 'cholesterol'],
    reaction: '结合 ApoB-100/E，介导 LDL 内吞与溶酶体降解',
    reg: 'SREBP-2 诱导；PCSK9 结合后促进降解；细胞内胆固醇负反馈抑制。',
    disease: 'LDLR 突变致家族性高胆固醇血症（FH）。',
    drug: 'PCSK9 单抗/ siRNA；他汀上调 LDLR。'
  }
];

/* 图谱中的关键酶节点（从 ENZYMES 按 id 合并） */
window.ENZYME_NODES = [
  'pfk1', 'fbp1', 'pdh', 'g6pd', 'gs', 'gp', 'cpt1', 'acc', 'hmgcr', 'cps1'
].map(function (id) {
  var e = window.ENZYMES.filter(function (x) { return x.id === id; })[0];
  return {
    id: e.id,
    name: e.name,
    en: e.en,
    abbr: e.ec,
    module: (id === 'pfk1' || id === 'fbp1' || id === 'pdh' || id === 'g6pd' || id === 'gs' || id === 'gp') ? 'carb'
      : (id === 'cps1' ? 'nitrogen' : 'lipid'),
    kind: 'enzyme',
    x: e.graph.x,
    y: e.graph.y,
    ec: e.ec,
    gene: e.gene,
    comp: e.comp,
    reaction: e.reaction,
    reg: e.reg,
    disease: e.disease,
    drug: e.drug,
    role: e.reaction + '（' + e.ec + '）',
    detail: e.reg,
    clinical: e.disease,
    pathways: e.pathways
  };
});
