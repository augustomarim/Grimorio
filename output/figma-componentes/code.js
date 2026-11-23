// Plugin de desenvolvimento local. Execute no arquivo de design do Grimório.
const FONT = { family: 'Inter', style: 'Regular' };
const BOLD = { family: 'Inter', style: 'Semi Bold' };
const name = 'Seletores e estados · Site atual';
const palette = {
  surface: ['#ffffff', '#232026'],
  ink: ['#253145', '#f4e8d9'],
  muted: ['#586377', '#c3b5a7'],
  line: ['#dddcd6', '#51454b'],
  accent: ['#8d382d', '#f0ae91'],
  soft: ['#f6ece6', '#382a30'],
  selected: ['#eaf4ec', '#23362b'],
  green: ['#386249', '#82ad8c'],
  wizard: ['#142e80', '#6483f2'],
  fire: ['#91351d', '#ff9a72'],
  cold: ['#245780', '#90d5ff'],
};
const variables = {};

function rgb(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16) / 255,
    g: parseInt(hex.slice(3, 5), 16) / 255,
    b: parseInt(hex.slice(5, 7), 16) / 255,
  };
}

function paint(key) {
  return [figma.variables.setBoundVariableForPaint(
    { type: 'SOLID', color: rgb(palette[key][0]) }, 'color', variables[key]
  )];
}

function text(parent, value, size = 14, color = 'ink', bold = false) {
  const node = figma.createText();
  node.fontName = bold ? BOLD : FONT;
  node.fontSize = size;
  node.characters = value;
  node.fills = paint(color);
  parent.appendChild(node);
  return node;
}

function layout(parent, label, vertical = false, width = 340) {
  const node = figma.createFrame();
  node.name = label;
  node.layoutMode = vertical ? 'VERTICAL' : 'HORIZONTAL';
  node.primaryAxisSizingMode = 'AUTO';
  node.counterAxisSizingMode = 'FIXED';
  node.resize(width, 44);
  node.primaryAxisSizingMode = 'AUTO';
  node.itemSpacing = 10;
  node.paddingTop = node.paddingBottom = 12;
  node.paddingLeft = node.paddingRight = 14;
  node.cornerRadius = 6;
  node.fills = [];
  parent.appendChild(node);
  return node;
}

function component(label, state, body) {
  const node = figma.createComponent();
  node.name = 'Estado=' + state;
  node.layoutMode = 'HORIZONTAL';
  node.primaryAxisSizingMode = 'FIXED';
  node.counterAxisSizingMode = 'AUTO';
  node.resize(340, 44);
  node.counterAxisAlignItems = 'CENTER';
  node.itemSpacing = 10;
  node.paddingTop = node.paddingBottom = 12;
  node.paddingLeft = node.paddingRight = 14;
  node.cornerRadius = 6;
  node.fills = paint(state === 'Selecionado' ? 'selected' : state === 'Hover' ? 'soft' : 'surface');
  node.strokes = paint(state === 'Selecionado' ? 'green' : state === 'Foco' ? 'accent' : 'line');
  node.strokeWeight = state === 'Foco' ? 2 : 1;
  node.opacity = state === 'Desabilitado' ? 0.5 : 1;
  body(node, state);
  return node;
}

function icon(parent, kind, checked) {
  const node = figma.createFrame();
  node.name = kind;
  node.resize(18, 18);
  node.cornerRadius = kind === 'radio' ? 9 : 3;
  node.fills = paint(checked ? 'accent' : 'surface');
  node.strokes = paint('line');
  parent.appendChild(node);
  if (checked) {
    const mark = figma.createEllipse();
    mark.resize(kind === 'radio' ? 6 : 8, kind === 'radio' ? 6 : 8);
    mark.x = mark.y = kind === 'radio' ? 6 : 5;
    mark.fills = paint('surface');
    node.appendChild(mark);
  }
}

async function main() {
  await figma.loadFontAsync(FONT);
  await figma.loadFontAsync(BOLD);
  let collection = (await figma.variables.getLocalVariableCollectionsAsync())
    .find((entry) => entry.name === 'Grimório · CSS atual');
  if (!collection) {
    collection = figma.variables.createVariableCollection('Grimório · CSS atual');
    collection.renameMode(collection.defaultModeId, 'Claro');
    collection.addMode('Escuro');
  }
  const local = await figma.variables.getLocalVariablesAsync();
  for (const [key, values] of Object.entries(palette)) {
    const variable = local.find((item) => item.variableCollectionId === collection.id && item.name === key)
      || figma.variables.createVariable(key, collection.id, 'COLOR');
    for (const mode of collection.modes) {
      variable.setValueForMode(mode.modeId, rgb(values[mode.name === 'Escuro' ? 1 : 0]));
    }
    variables[key] = variable;
  }
  const pages = figma.root.children;
  const page = pages.find((entry) => entry.name.includes('Componentes')) || figma.currentPage;
  await figma.setCurrentPageAsync(page);
  const existing = page.children.find((node) => node.name === name);
  if (existing) existing.remove();
  const wrapper = layout(page, name, true, 1580);
  wrapper.x = 0;
  wrapper.y = Math.max(1000, ...page.children.filter((n) => n !== wrapper).map((n) => n.y + n.height + 80));
  wrapper.paddingTop = wrapper.paddingBottom = 32;
  wrapper.paddingLeft = wrapper.paddingRight = 32;
  wrapper.itemSpacing = 28;
  wrapper.fills = paint('surface');
  text(wrapper, 'Seletores e componentes do Grimório', 28, 'ink', true);
  text(wrapper, 'Componentes editáveis com variantes e cores vinculadas aos modos claro e escuro.', 14, 'muted');
  const definitions = [
    ['Checkbox', (n, s) => { icon(n, 'checkbox', s === 'Selecionado'); text(n, 'Dracônico'); }],
    ['Radio', (n, s) => { icon(n, 'radio', s === 'Selecionado'); text(n, 'Inteligência', 14, 'wizard'); }],
    ['Filtro por escola', (n) => { text(n, 'Evocação', 14, 'fire', true); }],
    ['Filtro por círculo', (n) => { text(n, '1º círculo', 14, 'wizard', true); }],
    ['Aumentos do antecedente', (n, s) => { icon(n, 'radio', s === 'Selecionado'); text(n, '+2 e +1'); }],
    ['Opção de espécie', (n, s) => {
      const copy = layout(n, 'Espécie', true, 250);
      copy.paddingTop = copy.paddingBottom = copy.paddingLeft = copy.paddingRight = 0;
      copy.itemSpacing = 5;
      text(copy, 'Humano', 15, 'ink', true);
      text(copy, 'Livro do Jogador (2024)', 12, 'muted');
      text(n, s === 'Selecionado' ? 'Em uso' : 'Ver', 12, 'accent');
    }],
    ['Opção de magia', (n, s) => {
      const copy = layout(n, 'Magia', true, 250);
      copy.paddingTop = copy.paddingBottom = copy.paddingLeft = copy.paddingRight = 0;
      copy.itemSpacing = 5;
      text(copy, 'Raio de Fogo', 15, 'fire', true);
      text(copy, 'Truque · Evocação · Dano de fogo', 11, 'muted');
      text(n, s === 'Selecionado' ? 'Em uso' : 'Ver', 12, 'accent');
    }],
    ['Dropdown fechado', (n) => {
      const label = text(n, 'Todos os suplementos');
      label.layoutGrow = 1;
      text(n, '⌄', 16, 'muted');
    }],
    ['Busca', (n, s) => {
      text(n, s === 'Selecionado' ? 'Armadura' : 'Buscar magia, classe ou espécie…', 13,
        s === 'Selecionado' ? 'ink' : 'muted');
    }],
    ['Aba de nível', (n) => { text(n, 'Nível 3 · Mago', 14, 'wizard', true); }],
    ['Espaço de magia', (n, s) => { icon(n, 'checkbox', s === 'Selecionado'); text(n, '1º círculo · 3 de 4 disponíveis', 13, 'wizard'); }],
    ['Aba da ficha', (n) => { text(n, 'Atributos e perícias', 14, 'ink', true); }],
  ];
  for (const [label, body] of definitions) {
    const section = layout(wrapper, label, true, 1516);
    section.paddingTop = section.paddingBottom = section.paddingLeft = section.paddingRight = 0;
    text(section, label, 18, 'ink', true);
    const states = ['Padrão', 'Hover', 'Foco', 'Selecionado', 'Desabilitado'];
    const components = states.map((state) => component(label, state, body));
    const set = figma.combineAsVariants(components, section);
    set.name = label;
    set.fills = [];
    set.strokes = paint('line');
    set.cornerRadius = 9;
    set.layoutMode = 'HORIZONTAL';
    set.layoutWrap = 'WRAP';
    set.primaryAxisSizingMode = 'FIXED';
    set.counterAxisSizingMode = 'AUTO';
    set.resize(1516, 100);
    set.counterAxisSizingMode = 'AUTO';
    set.paddingTop = set.paddingBottom = set.paddingLeft = set.paddingRight = 16;
    set.itemSpacing = 16;
    set.counterAxisSpacing = 16;
  }
  const dropdown = layout(wrapper, 'Menu aberto', true, 420);
  dropdown.fills = paint('surface');
  dropdown.strokes = paint('line');
  text(dropdown, 'Selecionar suplemento', 16, 'ink', true);
  for (const value of ['Todos os suplementos', 'Livro do Jogador (2024)', 'Arcana Unleashed', 'Eberron']) text(dropdown, value);
  const empty = layout(wrapper, 'Busca sem resultados', true, 700);
  text(empty, 'Nenhum resultado encontrado', 18, 'ink', true);
  text(empty, 'Tente outro termo ou ajuste os filtros.', 14, 'muted');
  const tooltip = layout(wrapper, 'Tooltip de condição', true, 440);
  tooltip.fills = paint('soft');
  text(tooltip, 'Amedrontado', 16, 'ink', true);
  const description = text(tooltip,
    'Você tem desvantagem em testes de atributo e jogadas de ataque enquanto vê a fonte do medo. Você não pode se aproximar dela voluntariamente.');
  description.resize(412, description.height);
  description.textAutoResize = 'HEIGHT';
  const selector = layout(wrapper, 'Seletor aberto · Organização', true, 1000);
  selector.strokes = paint('line');
  text(selector, 'Magias de Mago', 22, 'ink', true);
  text(selector, 'Buscar magia', 13, 'muted');
  const split = layout(selector, 'Lista e detalhes', false, 972);
  split.paddingLeft = split.paddingRight = 0;
  const list = layout(split, 'Lista de opções', true, 340);
  const magic = wrapper.findAll((node) => node.type === 'COMPONENT_SET' && node.name === 'Opção de magia')[0];
  for (const state of ['Padrão', 'Selecionado', 'Padrão']) {
    list.appendChild(magic.children.find((node) => node.name === 'Estado=' + state).createInstance());
  }
  const detail = layout(split, 'Descrição e seleção', true, 590);
  text(detail, 'Raio de Fogo', 24, 'fire', true);
  text(detail, 'Truque · Evocação', 13, 'fire');
  text(detail, 'Conjuração · Ação\nAlcance · 120 pés\nComponentes · V, S', 14);
  const prose = text(detail, 'Você lança uma fagulha de fogo contra uma criatura ou objeto dentro do alcance. Faça uma jogada de ataque mágico à distância contra o alvo.');
  prose.resize(562, prose.height);
  prose.textAutoResize = 'HEIGHT';
  text(detail, 'Selecionar magia', 14, 'accent', true);
  figma.currentPage.selection = [wrapper];
  figma.viewport.scrollAndZoomIntoView([wrapper]);
  figma.notify('Adicionados 12 componentes com 5 estados, menu aberto, tooltip e seletor.');
}

main().then(() => figma.closePlugin()).catch((error) => {
  console.error(error);
  figma.closePlugin('Não foi possível concluir. ' + error.message);
});

