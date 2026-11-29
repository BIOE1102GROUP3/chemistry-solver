/**
 * Original 16×16 pixel-art icons drawn for this app.
 * Each sprite is a list of 16 rows; each character maps to a palette colour.
 */
const PALETTE: Record<string, string> = {
  k: '#1b1b1f', w: '#ffffff', g: '#d8eef8', s: '#a8a8a8', S: '#5e5e66',
  b: '#2f7ce0', B: '#1a4f9c', c: '#6fd6f2',
  y: '#f4c430', Y: '#b8860b', o: '#f08a24', O: '#b35a12',
  r: '#d8392b', R: '#8e1f16', G: '#52b03c', d: '#2f7a22', l: '#9be07a',
  n: '#8b5a2b', N: '#5c3a1a', p: '#f6eed8', P: '#d8c9a0', m: '#b44fd0',
};

const SPRITES: Record<string, string[]> = {
  flask: [
    '......kkkk......', '......kwgk......', '......kggk......', '.....kkggkk.....',
    '......kggk......', '.....kggggk.....', '.....kggggk.....', '....kggggggk....',
    '...kcbbbbbbck...', '..kcbbwbbbbbck..', '.kcbbbbbbwbbbbk.', '.kbbbbbbbbbbbBk.',
    '.kBbbbbbbbbbBBk.', '..kBBBBBBBBBBk..', '...kkkkkkkkkk...', '................',
  ],
  scales: [
    '.......yy.......', '.......YY.......', '.yyyyyyyyyyyyyy.', '..k....YY....k..',
    '.k.k...YY...k.k.', 'k...k..YY..k...k', 'yyyyy..YY..yyyyy', 'YyyyY..YY..YyyyY',
    '.YYY...YY...YYY.', '.......YY.......', '.......YY.......', '......yYYy......',
    '.....yyyyyy.....', '....YYYYYYYY....', '...kkkkkkkkkk...', '................',
  ],
  atom: [
    '................', '.....bbbbbb.....', '...bb......bb...', '..b..cc..cc..b..',
    '.b..c..cc..c..b.', '.b.c...cc...c.b.', 'b..c..rrrr..c..b', 'b.c..rrwrrr..c.b',
    'b.c..rrrrRr..c.b', 'b..c..rRRr..c..b', '.b.c...cc...c.b.', '.b..c..cc..c..b.',
    '..b..cc..cc..b..', '...bb......bb...', '.....bbbbbb.....', '................',
  ],
  beaker: [
    '................', '..kkkkkkkkkkkk..', '...kwggggggggk..', '...kwggggggsgk..',
    '...kwggggggggk..', '...kgggggggsgk..', '...krrrrrrrrrk..', '...krwrrrrrrrk..',
    '...krrrrrrwrrk..', '...krrrrrrrrrk..', '...kRrrrrrrrRk..', '...kRRRRRRRRRk..',
    '...kkkkkkkkkkk..', '................', '................', '................',
  ],
  ingot: [
    '................', '................', '................', '................',
    '................', '.....kkkkkkkkk..', '....kwwyyyyyyYk.', '...kwyyyyyyyYYk.',
    '..kyyyyyyyyYYYk.', '.kyyyyyyyyyyYYk.', '.kYyyyyyyyyyYk..', '.kYYYYYYYYYYk...',
    '.kkkkkkkkkkkk...', '................', '................', '................',
  ],
  book: [
    '................', '................', '................', '.kkkkkk..kkkkkk.',
    'kppppppkkppppppk', 'kpPPPPpkkpPPPPpk', 'kppppppkkppppppk', 'kpPPPPpkkpPPPPpk',
    'kppppppkkppppppk', 'kpPPPPpkkpPPPPpk', 'kppppppkkppppppk', 'knnnnnnkknnnnnnk',
    '.kkkkkkkkkkkkkk.', '................', '................', '................',
  ],
  check: [
    '................', '.kkkkkkkkkkkkkk.', '.kllllllllllllk.', '.klGGGGGGGGGGdk.',
    '.klGGGGGGGGGwdk.', '.klGGGGGGGGwwdk.', '.klGGGGGGGwwGdk.', '.klGwGGGGwwGGdk.',
    '.klGwwGGwwGGGdk.', '.klGGwwwwGGGGdk.', '.klGGGwwGGGGGdk.', '.klGGGGGGGGGGdk.',
    '.kldddddddddddk.', '.kkkkkkkkkkkkkk.', '................', '................',
  ],
  clipboard: [
    '......kkkk......', '..kkkkSssSkkkk..', '..knnkkkkkknnk..', '..knppppppppnk..',
    '..knpSSSSpppnk..', '..knppppppppnk..', '..knpGpSSSSpnk..', '..knppppppppnk..',
    '..knpGpSSSSpnk..', '..knppppppppnk..', '..knpRpSSSppnk..', '..knppppppppnk..',
    '..knnnnnnnnnnk..', '..kkkkkkkkkkkk..', '................', '................',
  ],
  house: [
    '................', '.......kk.......', '......kRRk......', '.....kRRRRk.....',
    '....kRRRRRRk....', '...kRRrrrrRRk...', '..kRRrrrrrrRRk..', '.kkkkkkkkkkkkkk.',
    '..kppppppppppk..', '..kpbbppppNNpk..', '..kpbbppppNNpk..', '..kpppppppNNpk..',
    '..kpppppppNNpk..', '.GGGGGGGGGGGGGG.', '.dddddddddddddd.', '................',
  ],
  bolt: [
    '................', '.......kkkk.....', '......kyyyk.....', '.....kyyyk......',
    '....kyyyk.......', '...kyyyykkkk....', '..kyyyyyyyyk....', '..kkkkyyyyk.....',
    '.....kyyyk......', '....kyyyk.......', '...kyyk.........', '..kyk...........',
    '..kk............', '................', '................', '................',
  ],
  cube: [
    '......kkkk......', '....kkGGGGkk....', '..kkGGGGlGGGkk..', 'kkGGlGGGGGGGGGkk',
    'kdGGGGGGGGGGGGNk', 'kddGGGGGGGGGGNNk', 'kdddddGGGGNNNNNk', 'kdnddnkkkkNdNNdk',
    'knnnnnnkkNNNNNNk', 'knNnnnnkkNNNnNNk', 'knnnnNnkkNNNNNNk', 'kknnnnnkkNNNNNkk',
    '..kknnnkkNNNkk..', '....kknkkNkk....', '......kkkk......', '................',
  ],
  info: [
    '................', '..kkkkkkkkkkkk..', '.kbbbbbbbbbbbbk.', '.kbbbbbwwbbbbbk.',
    '.kbbbbbwwbbbbbk.', '.kbbbbbbbbbbbbk.', '.kbbbbwwwbbbbbk.', '.kbbbbbwwbbbbbk.',
    '.kbbbbbwwbbbbbk.', '.kbbbbbwwbbbbbk.', '.kbbbbwwwwbbbbk.', '.kBBBBBBBBBBBBk.',
    '..kkkkkkkkkkkk..', '................', '................', '................',
  ],
  chest: [
    '................', '................', '..kkkkkkkkkkkk..', '.knnnnnnnnnnnnk.',
    '.knNnnnnnnnnNnk.', '.kNNNNNNNNNNNNk.', '.kkkkkkyykkkkkk.', '.knnnnnyYnnnnnk.',
    '.knNnnnnnnnnNnk.', '.knnnnnnnnnnnnk.', '.knNnnnnnnnnNnk.', '.kNNNNNNNNNNNNk.',
    '.kkkkkkkkkkkkkk.', '................', '................', '................',
  ],
};

export type PixelIconName = keyof typeof SPRITES;

export function PixelIcon({
  name,
  size = 32,
  palette,
  className,
  title,
}: {
  name: PixelIconName;
  size?: number;
  palette?: Record<string, string>;
  className?: string;
  title?: string;
}) {
  const rows = SPRITES[name];
  const pal = { ...PALETTE, ...palette };
  const rects: JSX.Element[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={pal[ch] ?? '#f0f'} />);
      x += w;
    }
  });
  return (
    <svg
      className={`pixel-icon ${className ?? ''}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {rects}
    </svg>
  );
}
