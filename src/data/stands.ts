import { norm } from '../lib/format';

export type FairSpace = 'verde' | 'rosa' | 'marrom';
export type RouteOrder = 'route' | 'alpha';
export type RouteEntrance = 'relogio' | 'raia';

export interface StandInfo {
  space: FairSpace;
  island: number;
  label: string;
}

export interface IslandRect {
  id: number;
  space: FairSpace;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const SPACE_META: Record<
  FairSpace,
  {
    name: string;
    fullName: string;
    color: string;
    headerBg: string;
    inactiveFill: string;
    inactiveStroke: string;
    bg: string;
    range: string;
    height: number;
  }
> = {
  verde: {
    name: 'Verde',
    fullName: 'Espaço Verde',
    color: '#16653E',
    headerBg: '#56A87D',
    inactiveFill: '#CBE7D7',
    inactiveStroke: '#56A87D',
    bg: '#E6F5EE',
    range: 'Ilhas 01–13',
    height: 268,
  },
  rosa: {
    name: 'Rosa',
    fullName: 'Espaço Rosa',
    color: '#B0005C',
    headerBg: '#E35262',
    inactiveFill: '#F6CFD5',
    inactiveStroke: '#E35262',
    bg: '#FCE7F2',
    range: 'Ilhas 14–36',
    height: 324,
  },
  marrom: {
    name: 'Marrom',
    fullName: 'Espaço Marrom',
    color: '#3E2219',
    headerBg: '#3E2219',
    inactiveFill: '#DDD1CC',
    inactiveStroke: '#7A5B51',
    bg: '#F2EAE7',
    range: 'Ilhas 37–60',
    height: 326,
  },
};

const RAW_ISLANDS: Array<{
  space: FairSpace;
  island: number;
  publishers: string[];
  display?: string[];
}> = [
  // Espaço Verde (01-13)
  { space: 'verde', island: 1, publishers: ['Edusp'] },
  { space: 'verde', island: 2, publishers: ['Editora 34'] },
  { space: 'verde', island: 3, publishers: ['Ed. Unesp'] },
  {
    space: 'verde',
    island: 4,
    publishers: [
      'Aller',
      'Com-Arte',
      'Ed. UnB',
      'Ed. UFSC',
      'EdUFSC',
      'EESC-USP',
      'IEA-USP',
      'Revista IEA',
      'Iskra / Casa Marx',
      'Casa Marx | Iskra',
      'Maria Antonia GMARX',
      'Maria Antonia Edições - GMARX',
      'Publicações BBM',
      'Revista USP',
      'Selin Trovoar',
    ],
    display: [
      'Aller',
      'Com-Arte',
      'Ed. UnB',
      'EdUFSC',
      'EESC-USP',
      'IEA-USP',
      'Iskra / Casa Marx',
      'Maria Antonia GMARX',
      'Publicações BBM',
      'Revista USP',
      'Selin Trovoar',
    ],
  },
  { space: 'verde', island: 5, publishers: ['Ateliê', 'Ateliê Editorial'], display: ['Ateliê Editorial'] },
  { space: 'verde', island: 6, publishers: ['Ed. da Unicamp'] },
  {
    space: 'verde',
    island: 7,
    publishers: [
      'Ed. Mackenzie',
      'Ed. PUCPRESS',
      'Ed. UFABC',
      'Ed. UFPR',
      'Ed. UFV',
      'Editus',
      'EdUEFS',
      'Eduefs',
      'EDUEL',
      'Eduel',
      'Eduem',
      'EdUFBA',
      'EdUFSCar',
      'EdUNEB',
      'EdUNILA',
      'EDUNILA',
      'Pontes',
    ],
    display: [
      'Ed. Mackenzie',
      'Ed. PUCPRESS',
      'Ed. UFABC',
      'Ed. UFPR',
      'Ed. UFV',
      'Editus',
      'EdUEFS',
      'EDUEL',
      'Eduem',
      'EdUFBA',
      'EdUFSCar',
      'EdUNEB',
      'EdUNILA',
      'Pontes',
    ],
  },
  { space: 'verde', island: 8, publishers: ['Perspectiva'] },
  {
    space: 'verde',
    island: 9,
    publishers: [
      'Ed. Unifesp',
      'Ercolano',
      'Fiocruz',
      'GLAC',
      'Quina',
      'Sisko',
      'Sobinfluencia',
      'Temporal',
      'Zagodoni',
      'Zain',
    ],
  },
  { space: 'verde', island: 10, publishers: ['Ed. UFMG'] },
  {
    space: 'verde',
    island: 11,
    publishers: ['Civilização Brasileira', 'Paz & Terra', 'Record (Grupo)'],
  },
  {
    space: 'verde',
    island: 12,
    publishers: ['Contexto', 'Hucitec', 'LF Editorial', 'Moinhos', 'Seja Breve', 'Via Lettera'],
  },
  { space: 'verde', island: 13, publishers: ['Boitempo'] },

  // Espaço Rosa (14-36)
  {
    space: 'rosa',
    island: 14,
    publishers: ['Brinque-Book', 'Companhia das Letrinhas', 'Pequena Zahar'],
  },
  {
    space: 'rosa',
    island: 15,
    publishers: [
      'baião',
      'Biruta',
      'Biruta / Gaivota',
      'Casa de Letras',
      'HarperKids',
      'Pé da Letra',
      'Pulo do Gato',
      'Quatro Cantos',
      'Solisluna',
    ],
    display: [
      'baião',
      'Biruta / Gaivota',
      'Casa de Letras',
      'HarperKids',
      'Pé da Letra',
      'Pulo do Gato',
      'Quatro Cantos',
      'Solisluna',
    ],
  },
  { space: 'rosa', island: 16, publishers: ['Carochinha', 'Jujuba'] },
  { space: 'rosa', island: 17, publishers: ['Girassol (Grupo)', 'Paulinas'] },
  {
    space: 'rosa',
    island: 18,
    publishers: [
      'Ateliê da Escrita',
      'Boitatá',
      'Caxinguelê',
      'Livros da Matriz',
      'Mil Caramiolas',
      'Mostarda',
      'Viajante do Tempo',
    ],
  },
  { space: 'rosa', island: 19, publishers: ['Aletria', 'Bamboozinho', 'Miolo Mole'] },
  {
    space: 'rosa',
    island: 20,
    publishers: ['Galerinha Record & Reco-Reco', 'Melhoramentos', 'Telos'],
  },
  { space: 'rosa', island: 21, publishers: ['Catapulta', 'Ciranda Cultural (Grupo)', 'Joaquina'] },
  {
    space: 'rosa',
    island: 22,
    publishers: ['Caixote', 'Duna Dueto', 'ÔZé', 'Ôzé', 'Panda Books'],
    display: ['Caixote', 'Duna Dueto', 'ÔZé', 'Panda Books'],
  },
  { space: 'rosa', island: 23, publishers: ['Autores Associados', 'Cortez', 'Papirus'] },
  {
    space: 'rosa',
    island: 24,
    publishers: [
      'Arole',
      'Barraco',
      'Cintra',
      'Movimento Neomarginal',
      'Neomarginal',
      'Parábola',
      'Pedrazul (Grupo)',
      'Peirópolis',
    ],
    display: ['Arole', 'Barraco', 'Cintra', 'Neomarginal', 'Parábola', 'Pedrazul (Grupo)', 'Peirópolis'],
  },
  {
    space: 'rosa',
    island: 25,
    publishers: ['Amore', 'Latitude', 'Malê', 'Plataforma 21', 'VR Editora'],
  },
  { space: 'rosa', island: 26, publishers: ['L&PM'] },
  { space: 'rosa', island: 27, publishers: ['TASCHEN', 'Taschen'], display: ['TASCHEN'] },
  {
    space: 'rosa',
    island: 28,
    publishers: [
      'Anita Garibaldi',
      'Annablume',
      'Contraponto',
      'Escala',
      'Intermeios',
      'Lexikon',
      'Mnema',
      'Odysseus',
    ],
  },
  { space: 'rosa', island: 29, publishers: ['Seiva', 'Ubu'] },
  {
    space: 'rosa',
    island: 30,
    publishers: [
      'Arquipélago',
      'Bazar do Tempo',
      'Carambaia',
      'Cobogó',
      'Fino Traço',
      'Fósforo',
      'Fósforo / Círculo de Poemas',
      'Intrínseca',
    ],
    display: [
      'Arquipélago',
      'Bazar do Tempo',
      'Carambaia',
      'Cobogó',
      'Fino Traço',
      'Fósforo / Círculo de Poemas',
      'Intrínseca',
    ],
  },
  { space: 'rosa', island: 31, publishers: ['Estação Liberdade', 'Vozes'] },
  { space: 'rosa', island: 32, publishers: ['INM Editora', 'Martin Claret'] },
  {
    space: 'rosa',
    island: 33,
    publishers: [
      'Contracorrente',
      'Cosac',
      'Dublinense',
      'Kotter',
      'Letra Selvagem',
      'Patuá',
      "UK'A - Arte e Literatura",
      'Valentina',
    ],
  },
  { space: 'rosa', island: 34, publishers: ['Globo Livros'] },
  {
    space: 'rosa',
    island: 35,
    publishers: [
      '100/Cabeças',
      'Ameli',
      'Ars et Vita',
      'Arte & Letra',
      'Kitembo',
      'Lote 42',
      'Matrix',
      'Palas Athena',
      'Phorte',
      'Solaris',
    ],
  },
  { space: 'rosa', island: 36, publishers: ['HarperCollins', 'HarperCollins Brasil'], display: ['HarperCollins Brasil'] },

  // Espaço Marrom (37-60)
  { space: 'marrom', island: 37, publishers: ['Caveirinha', 'DarkSide', 'DarkSide / Magnética'], display: ['Caveirinha', 'DarkSide'] },
  {
    space: 'marrom',
    island: 38,
    publishers: [
      'Brasiliense',
      'Edições Sesc SP',
      'Sesc SP',
      'Martins Fontes - Selo Martins',
      'Monolito',
      'Paco',
    ],
    display: ['Brasiliense', 'Edições Sesc SP', 'Martins Fontes - Selo Martins', 'Monolito', 'Paco'],
  },
  { space: 'marrom', island: 39, publishers: ['Blucher'] },
  { space: 'marrom', island: 40, publishers: ['Planeta'] },
  {
    space: 'marrom',
    island: 41,
    publishers: [
      'Dandara',
      'Diadorim',
      'Pensamento (Grupo)',
      'Reformatório',
      'Senac SP',
      'Senac São Paulo',
    ],
    display: ['Dandara', 'Diadorim', 'Pensamento (Grupo)', 'Reformatório', 'Senac SP'],
  },
  { space: 'marrom', island: 42, publishers: ['Elefante', 'Expressão Popular', 'Funilaria'] },
  { space: 'marrom', island: 43, publishers: ['Global'] },
  { space: 'marrom', island: 44, publishers: ['Edipro', 'Iná', 'LVM', 'nVersos', 'Pinard'] },
  { space: 'marrom', island: 45, publishers: ['Autêntica (Grupo)'] },
  {
    space: 'marrom',
    island: 46,
    publishers: ['Nova Fronteira | Trama', 'Nova Fronteira / Trama / Ediouro', 'Pallas', 'Rocco'],
    display: ['Nova Fronteira / Trama / Ediouro', 'Pallas', 'Rocco'],
  },
  {
    space: 'marrom',
    island: 47,
    publishers: ['Âyiné', 'Azuco', 'AzuCo', 'Hedra', 'N-1 edições', 'Olhares', 'Tabla'],
    display: ['Âyiné', 'AzuCo', 'Hedra', 'N-1 edições', 'Olhares', 'Tabla'],
  },
  { space: 'marrom', island: 48, publishers: ['todavia'] },
  {
    space: 'marrom',
    island: 49,
    publishers: [
      'Alameda',
      'Atheneu',
      'DBA',
      'DBA Literatura',
      'Manole',
      'Nós',
      'Terra Virgem',
      'Zouk',
    ],
    display: ['Alameda', 'Atheneu', 'DBA', 'Manole', 'Nós', 'Terra Virgem', 'Zouk'],
  },
  {
    space: 'marrom',
    island: 50,
    publishers: [
      'Antofágica',
      'Balão',
      'Comix Zone',
      'Hyperion Comics',
      'Pipoca & Nanquim',
      'Poptopia',
      'QS Comics',
      'Risco',
      'Tabula',
      'Trem Fantasma',
      'Zarabatana',
    ],
  },
  {
    space: 'marrom',
    island: 51,
    publishers: [
      'Ideias & Letras',
      'Edições Loyola',
      'Loyola',
      'Nova Alexandria',
      'Nova Alexandria / Volta e Meia',
    ],
    display: ['Ideias & Letras', 'Loyola', 'Nova Alexandria / Volta e Meia'],
  },
  {
    space: 'marrom',
    island: 52,
    publishers: [
      'Autonomia Literária',
      'Escuta',
      'Grua',
      'Julius ArtStudio',
      'LavraPalavra',
      'Relicário',
      'Revista e Editora Cult',
      'Sundermann',
      'Usina',
      'Via Verita',
      'Zapata',
      'Zapata Edições',
    ],
    display: [
      'Autonomia Literária',
      'Escuta',
      'Grua',
      'Julius ArtStudio',
      'LavraPalavra',
      'Relicário',
      'Revista e Editora Cult',
      'Sundermann',
      'Usina',
      'Via Verita',
      'Zapata Edições',
    ],
  },
  { space: 'marrom', island: 53, publishers: ['Summus (Grupo)', 'Tinta-da-China'] },
  {
    space: 'marrom',
    island: 54,
    publishers: ['BEĨ', 'Buzz', 'Capivara', 'Da Vinci', 'Figura', 'Universo dos Livros'],
  },
  { space: 'marrom', island: 55, publishers: ['Conrad', 'Nacional', 'Veneta'] },
  {
    space: 'marrom',
    island: 56,
    publishers: ['IMS', 'Instituto Moreira Salles', 'Instituto Tomie Ohtake', 'JBC'],
    display: ['Instituto Moreira Salles', 'Instituto Tomie Ohtake', 'JBC'],
  },
  {
    space: 'marrom',
    island: 57,
    publishers: [
      'Astral Cultural',
      'Barbatana',
      'Book One',
      'Book One / Excelsior (Grupo)',
      'Cobalto',
      'Instante',
      'Magnética',
      'MASP',
      'MPEG',
      'Mundaréu | Manjuba',
      'Mundaréu / Manjuba',
      'TantaTinta',
      'TantaTinta | Carlini e Caniato',
    ],
    display: [
      'Astral Cultural',
      'Barbatana',
      'Book One / Excelsior (Grupo)',
      'Cobalto',
      'Instante',
      'Magnética',
      'MASP',
      'MPEG',
      'Mundaréu / Manjuba',
      'TantaTinta',
    ],
  },
  { space: 'marrom', island: 58, publishers: ['NewPOP'] },
  { space: 'marrom', island: 59, publishers: ['Companhia das Letras', 'Zahar'] },
  { space: 'marrom', island: 60, publishers: ['Aleph', 'Aleph (Grupo)'], display: ['Aleph (Grupo)'] },
];

const STAND_BY_NORM = new Map<string, StandInfo>();
const PUBLISHERS_BY_ISLAND = new Map<number, string[]>();
const SPACE_BY_ISLAND = new Map<number, FairSpace>();

for (const entry of RAW_ISLANDS) {
  const num = String(entry.island).padStart(2, '0');
  const info: StandInfo = {
    space: entry.space,
    island: entry.island,
    label: `${SPACE_META[entry.space].name} · Ilha ${num}`,
  };
  PUBLISHERS_BY_ISLAND.set(entry.island, entry.display ?? entry.publishers);
  SPACE_BY_ISLAND.set(entry.island, entry.space);
  for (const name of entry.publishers) {
    STAND_BY_NORM.set(norm(name), info);
  }
}

export function getStand(publisher: string): StandInfo | null {
  if (!publisher) return null;
  return STAND_BY_NORM.get(norm(publisher)) ?? null;
}

export function getIslandPublishers(island: number): string[] {
  return PUBLISHERS_BY_ISLAND.get(island) ?? [];
}

export function getIslandSpace(island: number): FairSpace {
  return SPACE_BY_ISLAND.get(island) ?? 'verde';
}

export function comparePublishersByRoute(
  a: string,
  b: string,
  entrance: RouteEntrance,
): number {
  const sa = getStand(a);
  const sb = getStand(b);
  if (sa && sb) {
    if (sa.island !== sb.island) {
      return entrance === 'relogio' ? sa.island - sb.island : sb.island - sa.island;
    }
    return a.localeCompare(b, 'pt');
  }
  if (sa) return -1;
  if (sb) return 1;
  return a.localeCompare(b, 'pt');
}

// Geometria fiel aos 3 mapas oficiais (viewBox 0 0 216 height)
export const ISLAND_GEOM: IslandRect[] = [
  // Espaço Verde (01-13) - altura 268
  { id: 1, space: 'verde', x: 10, y: 10, w: 64, h: 74 },
  { id: 2, space: 'verde', x: 132, y: 10, w: 74, h: 62 },
  { id: 3, space: 'verde', x: 154, y: 78, w: 52, h: 42 },
  { id: 4, space: 'verde', x: 72, y: 92, w: 64, h: 34 },
  { id: 5, space: 'verde', x: 10, y: 106, w: 46, h: 36 },
  { id: 6, space: 'verde', x: 154, y: 126, w: 52, h: 42 },
  { id: 7, space: 'verde', x: 72, y: 132, w: 64, h: 38 },
  { id: 8, space: 'verde', x: 10, y: 148, w: 46, h: 32 },
  { id: 9, space: 'verde', x: 72, y: 176, w: 64, h: 36 },
  { id: 10, space: 'verde', x: 10, y: 186, w: 46, h: 32 },
  { id: 11, space: 'verde', x: 154, y: 174, w: 52, h: 84 },
  { id: 12, space: 'verde', x: 72, y: 218, w: 64, h: 40 },
  { id: 13, space: 'verde', x: 10, y: 224, w: 46, h: 34 },

  // Espaço Rosa (14-36) - altura 324
  { id: 16, space: 'rosa', x: 10, y: 10, w: 46, h: 28 },
  { id: 15, space: 'rosa', x: 70, y: 10, w: 68, h: 28 },
  { id: 14, space: 'rosa', x: 154, y: 10, w: 52, h: 28 },

  { id: 19, space: 'rosa', x: 10, y: 44, w: 46, h: 28 },
  { id: 18, space: 'rosa', x: 70, y: 44, w: 68, h: 28 },
  { id: 17, space: 'rosa', x: 154, y: 44, w: 52, h: 28 },

  { id: 22, space: 'rosa', x: 10, y: 78, w: 46, h: 28 },
  { id: 21, space: 'rosa', x: 70, y: 78, w: 68, h: 28 },
  { id: 20, space: 'rosa', x: 154, y: 78, w: 52, h: 28 },

  { id: 25, space: 'rosa', x: 10, y: 112, w: 46, h: 28 },
  { id: 24, space: 'rosa', x: 70, y: 112, w: 68, h: 30 },
  { id: 23, space: 'rosa', x: 154, y: 112, w: 52, h: 28 },

  { id: 28, space: 'rosa', x: 10, y: 146, w: 46, h: 32 },
  { id: 27, space: 'rosa', x: 70, y: 148, w: 68, h: 34 },
  { id: 26, space: 'rosa', x: 154, y: 146, w: 52, h: 28 },

  { id: 31, space: 'rosa', x: 10, y: 184, w: 46, h: 80 },
  { id: 30, space: 'rosa', x: 70, y: 188, w: 68, h: 48 },
  { id: 29, space: 'rosa', x: 154, y: 180, w: 52, h: 34 },

  { id: 32, space: 'rosa', x: 154, y: 220, w: 52, h: 38 },
  { id: 33, space: 'rosa', x: 70, y: 242, w: 68, h: 32 },
  { id: 36, space: 'rosa', x: 10, y: 270, w: 46, h: 44 },
  { id: 35, space: 'rosa', x: 70, y: 280, w: 68, h: 34 },
  { id: 34, space: 'rosa', x: 154, y: 264, w: 52, h: 50 },

  // Espaço Marrom (37-60) - altura 326
  { id: 39, space: 'marrom', x: 10, y: 10, w: 46, h: 32 },
  { id: 38, space: 'marrom', x: 70, y: 10, w: 68, h: 28 },
  { id: 37, space: 'marrom', x: 154, y: 10, w: 52, h: 26 },

  { id: 42, space: 'marrom', x: 10, y: 48, w: 46, h: 28 },
  { id: 41, space: 'marrom', x: 70, y: 44, w: 68, h: 32 },
  { id: 40, space: 'marrom', x: 154, y: 42, w: 52, h: 28 },

  { id: 45, space: 'marrom', x: 10, y: 82, w: 46, h: 28 },
  { id: 44, space: 'marrom', x: 70, y: 82, w: 68, h: 30 },
  { id: 43, space: 'marrom', x: 154, y: 76, w: 52, h: 26 },

  { id: 48, space: 'marrom', x: 10, y: 116, w: 46, h: 26 },
  { id: 47, space: 'marrom', x: 70, y: 118, w: 68, h: 32 },
  { id: 46, space: 'marrom', x: 154, y: 108, w: 52, h: 42 },

  { id: 50, space: 'marrom', x: 10, y: 148, w: 46, h: 72 },
  { id: 49, space: 'marrom', x: 70, y: 156, w: 68, h: 32 },
  { id: 51, space: 'marrom', x: 154, y: 156, w: 52, h: 32 },

  { id: 52, space: 'marrom', x: 70, y: 194, w: 68, h: 30 },
  { id: 53, space: 'marrom', x: 154, y: 194, w: 52, h: 28 },

  { id: 55, space: 'marrom', x: 10, y: 226, w: 46, h: 28 },
  { id: 54, space: 'marrom', x: 70, y: 230, w: 68, h: 34 },
  { id: 56, space: 'marrom', x: 154, y: 228, w: 52, h: 28 },

  { id: 58, space: 'marrom', x: 10, y: 260, w: 46, h: 24 },
  { id: 57, space: 'marrom', x: 70, y: 270, w: 68, h: 36 },
  { id: 60, space: 'marrom', x: 10, y: 290, w: 46, h: 26 },
  { id: 59, space: 'marrom', x: 146, y: 262, w: 60, h: 54 },
];
