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
  { name: string; fullName: string; color: string; bg: string; range: string; height: number }
> = {
  verde: {
    name: 'Verde',
    fullName: 'Espaço Verde',
    color: '#16653E',
    bg: '#E6F5EE',
    range: 'Ilhas 01–13',
    height: 244,
  },
  rosa: {
    name: 'Rosa',
    fullName: 'Espaço Rosa',
    color: '#B0005C',
    bg: '#FCE7F2',
    range: 'Ilhas 14–36',
    height: 274,
  },
  marrom: {
    name: 'Marrom',
    fullName: 'Espaço Marrom',
    color: '#4A2C23',
    bg: '#F2EAE7',
    range: 'Ilhas 37–60',
    height: 282,
  },
};

const RAW_ISLANDS: Array<{ space: FairSpace; island: number; publishers: string[] }> = [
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
  },
  { space: 'verde', island: 5, publishers: ['Ateliê', 'Ateliê Editorial'] },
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
  { space: 'rosa', island: 22, publishers: ['Caixote', 'Duna Dueto', 'ÔZé', 'Ôzé', 'Panda Books'] },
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
  },
  {
    space: 'rosa',
    island: 25,
    publishers: ['Amore', 'Latitude', 'Malê', 'Plataforma 21', 'VR Editora'],
  },
  { space: 'rosa', island: 26, publishers: ['L&PM'] },
  { space: 'rosa', island: 27, publishers: ['TASCHEN', 'Taschen'] },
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
  { space: 'rosa', island: 36, publishers: ['HarperCollins', 'HarperCollins Brasil'] },

  // Espaço Marrom (37-60)
  { space: 'marrom', island: 37, publishers: ['Caveirinha', 'DarkSide', 'DarkSide / Magnética'] },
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
  },
  { space: 'marrom', island: 42, publishers: ['Elefante', 'Expressão Popular', 'Funilaria'] },
  { space: 'marrom', island: 43, publishers: ['Global'] },
  { space: 'marrom', island: 44, publishers: ['Edipro', 'Iná', 'LVM', 'nVersos', 'Pinard'] },
  { space: 'marrom', island: 45, publishers: ['Autêntica (Grupo)'] },
  {
    space: 'marrom',
    island: 46,
    publishers: ['Nova Fronteira | Trama', 'Nova Fronteira / Trama / Ediouro', 'Pallas', 'Rocco'],
  },
  {
    space: 'marrom',
    island: 47,
    publishers: ['Âyiné', 'Azuco', 'AzuCo', 'Hedra', 'N-1 edições', 'Olhares', 'Tabla'],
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
  },
  { space: 'marrom', island: 58, publishers: ['NewPOP'] },
  { space: 'marrom', island: 59, publishers: ['Companhia das Letras', 'Zahar'] },
  { space: 'marrom', island: 60, publishers: ['Aleph', 'Aleph (Grupo)'] },
];

const STAND_BY_NORM = new Map<string, StandInfo>();
for (const entry of RAW_ISLANDS) {
  const num = String(entry.island).padStart(2, '0');
  const info: StandInfo = {
    space: entry.space,
    island: entry.island,
    label: `${SPACE_META[entry.space].name} · Ilha ${num}`,
  };
  for (const name of entry.publishers) {
    STAND_BY_NORM.set(norm(name), info);
  }
}

export function getStand(publisher: string): StandInfo | null {
  if (!publisher) return null;
  return STAND_BY_NORM.get(norm(publisher)) ?? null;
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

// Coordenadas esquemáticas (viewBox 0 0 216 height) alinhadas aos 3 mapas oficiais
export const ISLAND_GEOM: IslandRect[] = [
  // Espaço Verde (01-13)
  { id: 1, space: 'verde', x: 10, y: 10, w: 62, h: 66 },
  { id: 2, space: 'verde', x: 132, y: 10, w: 74, h: 52 },
  { id: 3, space: 'verde', x: 158, y: 68, w: 48, h: 42 },
  { id: 4, space: 'verde', x: 80, y: 78, w: 58, h: 32 },
  { id: 5, space: 'verde', x: 10, y: 92, w: 48, h: 34 },
  { id: 6, space: 'verde', x: 158, y: 116, w: 48, h: 42 },
  { id: 7, space: 'verde', x: 80, y: 116, w: 58, h: 36 },
  { id: 8, space: 'verde', x: 10, y: 132, w: 48, h: 30 },
  { id: 9, space: 'verde', x: 80, y: 158, w: 58, h: 34 },
  { id: 10, space: 'verde', x: 10, y: 168, w: 48, h: 28 },
  { id: 11, space: 'verde', x: 158, y: 164, w: 48, h: 70 },
  { id: 12, space: 'verde', x: 80, y: 198, w: 58, h: 36 },
  { id: 13, space: 'verde', x: 10, y: 202, w: 48, h: 32 },

  // Espaço Rosa (14-36)
  { id: 16, space: 'rosa', x: 10, y: 10, w: 48, h: 26 },
  { id: 15, space: 'rosa', x: 74, y: 10, w: 66, h: 26 },
  { id: 14, space: 'rosa', x: 158, y: 10, w: 48, h: 26 },

  { id: 19, space: 'rosa', x: 10, y: 42, w: 48, h: 26 },
  { id: 18, space: 'rosa', x: 74, y: 42, w: 66, h: 26 },
  { id: 17, space: 'rosa', x: 158, y: 42, w: 48, h: 26 },

  { id: 22, space: 'rosa', x: 10, y: 74, w: 48, h: 26 },
  { id: 21, space: 'rosa', x: 74, y: 74, w: 66, h: 26 },
  { id: 20, space: 'rosa', x: 158, y: 74, w: 48, h: 26 },

  { id: 25, space: 'rosa', x: 10, y: 106, w: 48, h: 26 },
  { id: 24, space: 'rosa', x: 74, y: 106, w: 66, h: 26 },
  { id: 23, space: 'rosa', x: 158, y: 106, w: 48, h: 26 },

  { id: 28, space: 'rosa', x: 10, y: 138, w: 48, h: 28 },
  { id: 27, space: 'rosa', x: 74, y: 138, w: 66, h: 28 },
  { id: 26, space: 'rosa', x: 158, y: 138, w: 48, h: 26 },

  { id: 31, space: 'rosa', x: 10, y: 172, w: 48, h: 52 },
  { id: 30, space: 'rosa', x: 74, y: 172, w: 66, h: 46 },
  { id: 29, space: 'rosa', x: 158, y: 170, w: 48, h: 28 },

  { id: 32, space: 'rosa', x: 158, y: 204, w: 48, h: 26 },
  { id: 33, space: 'rosa', x: 74, y: 224, w: 66, h: 20 },
  { id: 36, space: 'rosa', x: 10, y: 230, w: 48, h: 34 },
  { id: 35, space: 'rosa', x: 74, y: 248, w: 66, h: 16 },
  { id: 34, space: 'rosa', x: 158, y: 236, w: 48, h: 28 },

  // Espaço Marrom (37-60)
  { id: 39, space: 'marrom', x: 10, y: 10, w: 48, h: 30 },
  { id: 38, space: 'marrom', x: 74, y: 10, w: 66, h: 26 },
  { id: 37, space: 'marrom', x: 158, y: 10, w: 48, h: 24 },

  { id: 42, space: 'marrom', x: 10, y: 46, w: 48, h: 26 },
  { id: 41, space: 'marrom', x: 74, y: 42, w: 66, h: 30 },
  { id: 40, space: 'marrom', x: 158, y: 40, w: 48, h: 26 },

  { id: 45, space: 'marrom', x: 10, y: 78, w: 48, h: 26 },
  { id: 44, space: 'marrom', x: 74, y: 78, w: 66, h: 26 },
  { id: 43, space: 'marrom', x: 158, y: 72, w: 48, h: 24 },

  { id: 48, space: 'marrom', x: 10, y: 110, w: 48, h: 24 },
  { id: 47, space: 'marrom', x: 74, y: 110, w: 66, h: 30 },
  { id: 46, space: 'marrom', x: 158, y: 102, w: 48, h: 38 },

  { id: 50, space: 'marrom', x: 10, y: 140, w: 48, h: 56 },
  { id: 49, space: 'marrom', x: 74, y: 146, w: 66, h: 28 },
  { id: 51, space: 'marrom', x: 158, y: 146, w: 48, h: 28 },

  { id: 52, space: 'marrom', x: 74, y: 180, w: 66, h: 26 },
  { id: 53, space: 'marrom', x: 158, y: 180, w: 48, h: 22 },

  { id: 55, space: 'marrom', x: 10, y: 202, w: 48, h: 26 },
  { id: 54, space: 'marrom', x: 74, y: 212, w: 66, h: 26 },
  { id: 56, space: 'marrom', x: 158, y: 208, w: 48, h: 22 },

  { id: 58, space: 'marrom', x: 10, y: 234, w: 48, h: 18 },
  { id: 57, space: 'marrom', x: 74, y: 244, w: 66, h: 26 },
  { id: 60, space: 'marrom', x: 10, y: 256, w: 48, h: 18 },
  { id: 59, space: 'marrom', x: 146, y: 236, w: 60, h: 38 },
];
