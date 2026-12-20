'use strict';
const { H, numq, pairs, fmt } = require('../lib');

const B = {
  mit: (n) => numq('Cell Division', 'Easy', `A single cell undergoes ${n} successive mitotic divisions. The number of cells formed is`, Math.pow(2, n), '', `Cells double every division: 2^${n} = ${Math.pow(2, n)}.`),
  mei: (c) => numq('Cell Division', 'Medium', `${c} primary spermatocytes complete meiosis. The total number of haploid sperm cells formed is`, c * 4, '', `Each primary spermatocyte gives 4 haploid sperm: ${c}×4 = ${c * 4}.`),
  gam: (genes, n) => numq('Genetics', 'Medium', `The number of different types of gametes produced by an individual with genotype ${genes} is`, Math.pow(2, n), '', `${n} heterozygous gene pair(s) give 2^${n} = ${Math.pow(2, n)} gamete types.`),
  chg: (a) => numq('Molecular Genetics', 'Medium', `In a double-stranded DNA molecule adenine is ${a}%. The percentage of guanine is`, 50 - a, '%', `A = T = ${a}%, so G + C = ${100 - 2 * a}%, G = ${50 - a}%.`),
  hw: (q2) => { const q = Math.sqrt(q2); const v = Math.round(2 * (1 - q) * q * 1e4) / 1e4; return numq('Evolution', 'Hard', `In a population in Hardy–Weinberg equilibrium the frequency of a recessive genotype (aa) is ${q2}. The frequency of heterozygous carriers (Aa) is`, v, '', `q = √${q2} = ${Math.round(q * 1e4) / 1e4}; 2pq = 2×${Math.round((1 - q) * 1e4) / 1e4}×${Math.round(q * 1e4) / 1e4} = ${v}.`, [q2, Math.round(q * 1e4) / 1e4, Math.round((1 - q) * 1e4) / 1e4, 1 - q2].filter(x => Math.abs(x - v) > 1e-9)); },
  en: (E, lvl) => numq('Ecology', 'Medium', `A producer level fixes ${E} kJ of energy. By the 10 % law, energy available at trophic level ${lvl} is`, E * Math.pow(0.1, lvl - 1), 'kJ', `Each transfer keeps 10 %: ${E}×0.1^${lvl - 1} = ${E * Math.pow(0.1, lvl - 1)} kJ.`),
  chrom: (diploid) => numq('Cell Division', 'Medium', `A cell with 2n = ${diploid} chromosomes undergoes meiosis. Each gamete contains`, diploid / 2, 'chromosomes', `Meiosis halves the chromosome number: ${diploid}/2 = ${diploid / 2}.`)
};

/* ---------- CLASS 11 ---------- */
const c11 = [
  B.mit(3), B.mit(5), B.mit(8), B.mei(5), B.mei(25), B.chrom(46), B.chrom(14),
  ...pairs('Cell Biology', 'Easy', k => `The main function of the ${k} is`, [
    ['mitochondria', 'ATP production by cellular respiration'], ['ribosome', 'protein synthesis'], ['lysosome', 'intracellular digestion'], ['Golgi apparatus', 'packaging and secretion of materials'],
    ['smooth endoplasmic reticulum', 'lipid synthesis and detoxification'], ['chloroplast', 'photosynthesis'], ['nucleus', 'storing hereditary material (DNA)'], ['central vacuole of a plant cell', 'storage and maintaining turgor'],
    ['centrosome', 'forming spindle fibres in animal cell division'], ['peroxisome', 'breaking down hydrogen peroxide and fatty acids']
  ], (k, a) => `The ${k} is responsible for ${a}.`),
  ...pairs('Biological Classification', 'Easy', k => `${k} is best known for`, [
    ['Carolus Linnaeus', 'binomial nomenclature'], ['Robert Hooke', 'first observing cells in a slice of cork'], ['Anton van Leeuwenhoek', 'first observing living microorganisms'], ['Schleiden and Schwann', 'proposing the cell theory'],
    ['Rudolf Virchow', 'stating that all cells arise from pre-existing cells'], ['Robert Brown', 'discovering the nucleus'], ['R. H. Whittaker', 'the five-kingdom classification'], ['Aristotle', 'being called the father of biology'], ['Louis Pasteur', 'disproving spontaneous generation']
  ], (k, a) => `${k} is known for ${a}.`),
  ...pairs('Diversity of Living Organisms', 'Medium', k => `Which group is described as ${k}?`, [
    ['the amphibians of the plant kingdom', 'Bryophytes'], ['seed plants with naked seeds', 'Gymnosperms'], ['flowering plants with seeds enclosed in fruits', 'Angiosperms'], ['vascular plants that reproduce by spores', 'Pteridophytes'],
    ['simple thalloid chlorophyll-containing plants such as Spirogyra', 'Algae'], ['animals having a notochord at some stage', 'Chordates'], ['animals with jointed legs and a chitinous exoskeleton', 'Arthropods'], ['spiny-skinned animals with a water vascular system', 'Echinoderms']
  ], (k, a) => `${a} are ${k}.`),
  ...pairs('Nutrition', 'Easy', k => `Deficiency of ${k} causes`, [
    ['vitamin A', 'night blindness'], ['vitamin B₁ (thiamine)', 'beriberi'], ['vitamin C', 'scurvy'], ['vitamin D', 'rickets'], ['vitamin K', 'delayed blood clotting'], ['vitamin B₁₂', 'pernicious anaemia'], ['niacin (vitamin B₃)', 'pellagra'], ['iodine', 'goitre']
  ], (k, a) => `Lack of ${k} causes ${a}.`),
  ...pairs('Plant Physiology', 'Medium', k => `The main role of ${k} in plants is`, [
    ['auxin', 'cell elongation and apical dominance'], ['gibberellin', 'stem elongation and seed germination'], ['cytokinin', 'promoting cell division'], ['abscisic acid', 'seed dormancy and closing of stomata'], ['ethylene', 'fruit ripening']
  ], (k, a) => `${k[0].toUpperCase() + k.slice(1)}: ${a}.`),
  ...pairs('Digestion', 'Medium', k => `The substrate acted upon by ${k} is`, [
    ['salivary amylase', 'starch'], ['pepsin', 'proteins in the stomach'], ['lipase', 'fats'], ['maltase', 'maltose'], ['lactase', 'lactose'], ['sucrase', 'sucrose'], ['rennin', 'casein of milk']
  ], (k, a) => `${k[0].toUpperCase() + k.slice(1)} acts on ${a}.`),
  H('Cell Biology', 'E', 'The basic structural and functional unit of life is the', ['cell', 'tissue', 'organ', 'organelle'], 'All living organisms are made of cells.'),
  H('Cell Biology', 'M', 'Which of the following is absent in a prokaryotic cell?', ['membrane-bound nucleus', 'ribosomes', 'cell membrane', 'genetic material'], 'Prokaryotes have a nucleoid and no nuclear envelope.'),
  H('Cell Biology', 'M', 'The cell wall of plant cells is mainly made of', ['cellulose', 'chitin', 'peptidoglycan', 'lignin only'], 'Fungal walls are chitin; bacterial walls are peptidoglycan.'),
  H('Cell Division', 'M', 'Crossing over occurs during', ['prophase I of meiosis', 'metaphase of mitosis', 'anaphase II', 'telophase I'], 'Homologous chromosomes pair and exchange segments in pachytene of prophase I.'),
  H('Cell Division', 'M', 'The correct sequence of phases of mitosis is', ['prophase → metaphase → anaphase → telophase', 'metaphase → prophase → anaphase → telophase', 'prophase → anaphase → metaphase → telophase', 'telophase → prophase → metaphase → anaphase'], 'PMAT.'),
  H('Transport', 'M', 'The movement of water across a semi-permeable membrane from lower to higher solute concentration is', ['osmosis', 'diffusion', 'active transport', 'transpiration'], 'Water moves towards the region of lower water potential.'),
  H('Photosynthesis', 'M', 'The overall equation of photosynthesis is', ['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O', '6CO₂ + 6O₂ → C₆H₁₂O₆', '6H₂O → 6O₂ + 12H'], 'Light energy and chlorophyll are required.'),
  H('Photosynthesis', 'M', 'The light reaction of photosynthesis occurs in the', ['thylakoid membranes', 'stroma', 'cytoplasm', 'mitochondria'], 'The Calvin cycle occurs in the stroma.'),
  H('Respiration', 'M', 'Glycolysis takes place in the', ['cytoplasm', 'mitochondrial matrix', 'nucleus', 'chloroplast'], 'It converts glucose into two molecules of pyruvate.'),
  H('Respiration', 'H', "The net gain of ATP from glycolysis of one glucose molecule is", ['2', '4', '36', '8'], '4 ATP produced − 2 ATP used = 2 net ATP.'),
  H('Respiration', 'M', "Krebs' cycle takes place in the", ['mitochondrial matrix', 'cytoplasm', 'inner membrane', 'ribosome'], 'The cycle oxidises acetyl-CoA to CO₂.'),
  H('Transport', 'M', 'Stomata are mainly responsible for', ['gas exchange and transpiration', 'water absorption', 'photosynthesis only', 'food storage'], 'Guard cells regulate the opening of stomata.'),
  H('Human Physiology', 'E', 'The number of chambers in the human heart is', ['4', '2', '3', '5'], 'Two atria and two ventricles.'),
  H('Human Physiology', 'M', 'Blood group of a universal donor is', ['O negative', 'AB positive', 'A positive', 'B negative'], 'O-negative red cells carry no A, B or Rh antigens.'),
  H('Human Physiology', 'M', 'The functional site for gas exchange in the lungs is the', ['alveoli', 'bronchi', 'trachea', 'pleura'], 'Alveoli are thin-walled and surrounded by capillaries.'),
  H('Diversity', 'M', 'Binomial nomenclature uses', ['genus name followed by species name', 'family followed by order', 'phylum followed by class', 'species followed by genus'], 'Example: Homo sapiens.'),
  H('Diversity', 'M', 'Bacteria are placed in the kingdom', ['Monera', 'Protista', 'Fungi', 'Plantae'], 'Whittaker placed prokaryotes in Monera.'),
  H('Diversity', 'M', 'Mushrooms are classified in the kingdom', ['Fungi', 'Plantae', 'Protista', 'Monera'], 'They are heterotrophic with chitinous cell walls.'),
  H('Biomolecules', 'M', 'The enzymes are chemically', ['mostly proteins', 'lipids', 'carbohydrates', 'nucleic acids only'], 'Most enzymes are globular proteins.')
];

/* ---------- CLASS 12 ---------- */
const c12 = [
  B.gam('AaBb', 2), B.gam('AaBbCc', 3), B.gam('AaBBCc', 2), B.chg(30), B.chg(22), B.chg(18), B.hw(0.04), B.hw(0.09), B.hw(0.16), B.en(10000, 3), B.en(5000, 4), B.en(2000, 2), B.mei(12), B.mit(4),
  ...pairs('Human Endocrine System', 'Medium', k => `The ${k} secretes`, [
    ['thyroid gland', 'thyroxine'], ['islets of Langerhans of the pancreas', 'insulin and glucagon'], ['adrenal medulla', 'adrenaline'], ['pineal gland', 'melatonin'], ['ovary', 'oestrogen'], ['testis', 'testosterone'], ['parathyroid gland', 'parathormone'], ['thymus', 'thymosin']
  ], (k, a) => `The ${k} secretes ${a}.`),
  ...pairs('Health and Disease', 'Medium', k => `The causative agent of ${k} is`, [
    ['malaria', 'Plasmodium'], ['tuberculosis', 'Mycobacterium tuberculosis'], ['cholera', 'Vibrio cholerae'], ['typhoid', 'Salmonella typhi'], ['dengue', 'dengue virus'], ['ringworm', 'a fungus (Trichophyton)'], ['amoebiasis', 'Entamoeba histolytica'],
    ['ascariasis', 'Ascaris lumbricoides'], ['common cold', 'rhinovirus'], ['tetanus', 'Clostridium tetani'], ['elephantiasis (filariasis)', 'Wuchereria bancrofti']
  ], (k, a) => `${k[0].toUpperCase() + k.slice(1)} is caused by ${a}.`),
  ...pairs('Genetics', 'Medium', k => `The diploid chromosome number of ${k} is`, [
    ['humans', '46'], ['the fruit fly (Drosophila)', '8'], ['the garden pea', '14'], ['maize', '20'], ['dog', '78'], ['cat', '38'], ['onion', '16'], ['rice', '24']
  ], (k, a) => `${k[0].toUpperCase() + k.slice(1)} has 2n = ${a}.`),
  ...pairs('Evolution', 'Medium', k => `${k} is associated with`, [
    ['Lamarck', 'inheritance of acquired characters'], ['Charles Darwin', 'natural selection'], ['Hugo de Vries', 'mutation theory'], ['Gregor Mendel', 'laws of inheritance'], ['Watson and Crick', 'the double-helix model of DNA'],
    ['Miller and Urey', 'the laboratory experiment on chemical origin of life'], ['Hardy and Weinberg', 'allele frequency equilibrium in populations']
  ], (k, a) => `${k} is associated with ${a}.`),
  ...pairs('Biotechnology', 'Medium', k => `Which tool is described as ${k}?`, [
    ['molecular scissors that cut DNA at specific sequences', 'restriction endonuclease'], ['an enzyme that joins DNA fragments', 'DNA ligase'], ['a heat-stable enzyme used in PCR', 'Taq polymerase'], ['an enzyme that makes cDNA from mRNA', 'reverse transcriptase'], ['a self-replicating circular DNA used as a cloning vector', 'plasmid']
  ], (k, a) => `The ${a} is ${k}.`),
  H('Genetics', 'E', 'Who is known as the father of genetics?', ['Gregor Mendel', 'Charles Darwin', 'T. H. Morgan', 'Watson'], 'Mendel formulated the basic laws using pea plants.'),
  H('Genetics', 'M', 'The phenotypic ratio of a monohybrid cross in F₂ (complete dominance) is', ['3 : 1', '1 : 1', '9 : 3 : 3 : 1', '1 : 2 : 1'], 'Aa × Aa gives 3 dominant : 1 recessive.'),
  H('Genetics', 'M', 'The phenotypic ratio of a dihybrid cross in F₂ is', ['9 : 3 : 3 : 1', '3 : 1', '1 : 1 : 1 : 1', '1 : 2 : 1'], "Mendel's law of independent assortment."),
  H('Genetics', 'M', 'A test cross is a cross between F₁ and the', ['homozygous recessive parent', 'homozygous dominant parent', 'another F₁ individual', 'heterozygous parent'], 'It reveals the genotype of an individual with the dominant phenotype.'),
  H('Genetics', 'M', 'The genotype of a person with blood group AB is', ['IᴬIᴮ', 'IᴬIᴬ', 'ii', 'Iᴮi'], 'Both alleles are codominant.'),
  H('Genetics', 'M', 'Haemophilia and colour blindness are', ['X-linked recessive disorders', 'autosomal dominant disorders', 'Y-linked disorders', 'caused by extra chromosomes'], 'They are more common in males who have a single X chromosome.'),
  H('Genetics', 'M', "Down's syndrome is caused by", ['trisomy of chromosome 21', 'monosomy of the X chromosome', 'trisomy of the sex chromosomes', 'deletion in chromosome 5'], '47 chromosomes with an extra chromosome 21.'),
  H('Molecular Genetics', 'M', 'In DNA, adenine pairs with', ['thymine', 'guanine', 'cytosine', 'uracil'], 'A–T has two hydrogen bonds; G–C has three.'),
  H('Molecular Genetics', 'M', 'The process of making mRNA from a DNA template is', ['transcription', 'translation', 'replication', 'reverse transcription'], 'RNA polymerase carries out transcription.'),
  H('Molecular Genetics', 'M', 'The codon AUG codes for', ['methionine (start codon)', 'a stop signal', 'tryptophan', 'proline'], 'It also serves as the usual start codon.'),
  H('Human Physiology', 'M', 'The hormone responsible for lowering blood glucose is', ['insulin', 'glucagon', 'adrenaline', 'thyroxine'], 'Insulin from β cells promotes glucose uptake.'),
  H('Human Physiology', 'M', 'The functional unit of the kidney is the', ['nephron', 'neuron', 'alveolus', 'villus'], 'Each kidney has about a million nephrons.'),
  H('Human Physiology', 'M', 'The sinoatrial node is known as the', ['pacemaker of the heart', 'valve of the heart', 'artery of the heart', 'septum'], 'It initiates the heartbeat.'),
  H('Reproduction', 'M', 'Fertilisation in humans normally occurs in the', ['fallopian tube (ampulla)', 'uterus', 'vagina', 'ovary'], 'The ampulla of the oviduct is the usual site.'),
  H('Ecology', 'M', 'The ultimate source of energy for almost all ecosystems is', ['the Sun', 'green plants', 'decomposers', 'soil'], 'Producers capture solar energy.'),
  H('Ecology', 'M', 'Ecological pyramids that can never be inverted are those of', ['energy', 'numbers', 'biomass in a pond', 'biomass in sea'], 'Energy decreases at every trophic level.'),
  H('Ecology', 'M', 'A relationship in which both organisms benefit is', ['mutualism', 'parasitism', 'commensalism', 'amensalism'], 'Example: lichens.'),
  H('Environment', 'M', 'Which gas is chiefly responsible for ozone layer depletion?', ['chlorofluorocarbons (CFCs)', 'carbon dioxide', 'methane', 'nitrogen'], 'Chlorine from CFCs catalytically destroys ozone.')
];

/* ---------- CEE ---------- */
const cee = [
  B.mit(6), B.mei(15), B.chrom(78), B.gam('Aa', 1), B.chg(35), B.hw(0.01), B.en(1000, 3), B.en(8000, 2),
  ...pairs('Medical Biology', 'Medium', k => `${k} is credited with`, [
    ['William Harvey', 'describing the circulation of blood'], ['Edward Jenner', 'the smallpox vaccine'], ['Alexander Fleming', 'discovering penicillin'], ['Robert Koch', 'discovering the tuberculosis bacillus'], ['Ronald Ross', 'showing that mosquitoes transmit malaria'],
    ['Karl Landsteiner', 'discovering the ABO blood groups'], ['Hershey and Chase', 'proving that DNA is the genetic material'], ['Banting and Best', 'isolating insulin'], ['Gregor Mendel', 'being called the father of genetics']
  ], (k, a) => `${k} is credited with ${a}.`),
  ...pairs('Animal Diversity', 'Easy', k => `The ${k} belongs to the class`, [
    ['shark', 'Chondrichthyes'], ['frog', 'Amphibia'], ['snake', 'Reptilia'], ['pigeon', 'Aves'], ['whale', 'Mammalia'], ['rohu', 'Osteichthyes'], ['lamprey', 'Cyclostomata']
  ], (k, a) => `The ${k} belongs to ${a}.`),
  ...pairs('Human Anatomy', 'Easy', k => `Which one is ${k}?`, [
    ['the largest gland of the human body', 'liver'], ['the largest organ of the human body', 'skin'], ['the smallest bone in the human body', 'stapes'], ['the longest bone in the human body', 'femur'], ['the largest artery', 'aorta'],
    ['the natural pacemaker of the heart', 'sinoatrial node'], ['the structural and functional unit of the nervous system', 'neuron'], ['the site of fertilisation in humans', 'fallopian tube']
  ], (k, a) => `The ${a} is ${k}.`),
  ...pairs('Plant Taxonomy', 'Medium', k => `${k} belongs to the family`, [['Pea', 'Fabaceae'], ['Mustard', 'Brassicaceae'], ['Potato', 'Solanaceae'], ['Wheat', 'Poaceae'], ['Sunflower', 'Asteraceae'], ['Rose', 'Rosaceae'], ['Mango', 'Anacardiaceae']], (k, a) => `${k} is a member of ${a}.`),
  H('Cell Biology', 'E', 'The powerhouse of the cell is the', ['mitochondrion', 'ribosome', 'Golgi body', 'lysosome'], 'ATP is generated by oxidative phosphorylation in mitochondria.'),
  H('Cell Biology', 'M', 'Which organelle is called the "suicide bag" of the cell?', ['lysosome', 'peroxisome', 'vacuole', 'Golgi complex'], 'Lysosomal enzymes digest the cell when it is damaged.'),
  H('Cell Biology', 'E', 'The green pigment found in plants is', ['chlorophyll', 'carotene', 'xanthophyll', 'anthocyanin'], 'Chlorophyll captures light for photosynthesis.'),
  H('Plant Physiology', 'M', 'The process of loss of water vapour from the aerial parts of plants is', ['transpiration', 'guttation', 'osmosis', 'imbibition'], 'It mostly occurs through stomata.'),
  H('Plant Physiology', 'M', 'The tissue that transports water in plants is', ['xylem', 'phloem', 'parenchyma', 'collenchyma'], 'Phloem carries food.'),
  H('Plant Physiology', 'M', 'Insectivorous plants such as Nepenthes grow in soils deficient in', ['nitrogen', 'calcium', 'potassium', 'iron'], 'They obtain nitrogen by digesting insects.'),
  H('Human Physiology', 'E', 'Which blood cells help in blood clotting?', ['platelets', 'red blood cells', 'monocytes', 'lymphocytes'], 'Platelets (thrombocytes) release clotting factors.'),
  H('Human Physiology', 'E', 'Haemoglobin is found in', ['red blood cells', 'white blood cells', 'plasma', 'platelets'], 'It carries oxygen as oxyhaemoglobin.'),
  H('Human Physiology', 'M', 'The part of the brain controlling balance and coordination is the', ['cerebellum', 'cerebrum', 'medulla oblongata', 'hypothalamus'], 'The cerebellum coordinates voluntary movement.'),
  H('Human Physiology', 'M', 'Bile is produced by the', ['liver', 'gall bladder', 'pancreas', 'stomach'], 'The gall bladder only stores it.'),
  H('Human Physiology', 'M', 'The normal human body temperature is about', ['37 °C', '35 °C', '40 °C', '42 °C'], '98.6 °F.'),
  H('Human Physiology', 'M', 'Which hormone controls the metabolic rate?', ['thyroxine', 'insulin', 'adrenaline', 'oestrogen'], 'The thyroid gland produces thyroxine.'),
  H('Genetics', 'E', 'The genetic material in most organisms is', ['DNA', 'RNA', 'protein', 'lipid'], 'Some viruses use RNA.'),
  H('Genetics', 'M', 'The sex of a human child is determined by the', ['sperm (X or Y)', 'egg', 'uterus', 'environment'], 'Sperm carry either X or Y; eggs always carry X.'),
  H('Health', 'E', 'Which vaccine protects against tuberculosis?', ['BCG', 'DPT', 'OPV', 'MMR'], 'Bacillus Calmette–Guérin.'),
  H('Health', 'M', 'AIDS is caused by', ['HIV', 'HBV', 'Bacillus anthracis', 'Plasmodium'], 'It attacks CD4 T-helper cells.'),
  H('Ecology', 'E', 'Plants are called producers because they', ['make their own food by photosynthesis', 'eat other organisms', 'decompose waste', 'absorb minerals only'], 'They are autotrophs.'),
  H('Ecology', 'M', 'In a food chain, the first trophic level is occupied by', ['producers', 'herbivores', 'carnivores', 'decomposers'], 'They fix solar energy.'),
  H('Ecology', 'M', 'The national flower of Nepal is', ['rhododendron (lali gurans)', 'lotus', 'rose', 'marigold'], 'Rhododendron arboreum, known locally as Lali Gurans.'),
  H('Ecology', 'M', 'Which of the following is an endangered species protected in Nepal?', ['one-horned rhinoceros', 'house sparrow', 'rhesus monkey', 'cow'], 'The greater one-horned rhino is protected in Chitwan and Bardiya national parks.'),
  H('Environment', 'M', 'Deforestation mainly leads to', ['soil erosion and loss of biodiversity', 'increased biodiversity', 'decrease in carbon dioxide', 'higher rainfall always'], 'Tree cover protects soil and habitats.'),
  H('Biotechnology', 'M', 'Bt cotton is resistant to', ['bollworm', 'drought', 'frost', 'salinity'], 'It contains the cry gene from Bacillus thuringiensis.')
];

module.exports = { c11, c12, cee };
