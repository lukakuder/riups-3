// Izbere, na kateri strani točke odgovora se odpre okvirček, da čim manj zakrije obliko in ugibanje.
// Vse koordinate so v pikslih glede na točko odgovora, ki je na sredini zemljevida.
export type ScreenPoint = [x: number, y: number];

type Anchor = 'left' | 'bottom-left' | 'top-left' | 'bottom' | 'bottom-right';
type Box = { left: number; top: number; right: number; bottom: number };

const GAP = 14;
const TIP = 10;
// Prostor, ki ga zasede privzeti pin okoli svoje točke, z nekaj roba
const PIN: Box = { left: -18, top: -40, right: 18, bottom: 10 };

const boxAt = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

// Levo in levo spodaj stoji plošča z vprašanjem, zato teh strani ni. Ob enakem rezultatu zmaga prva.
const placements = (width: number, height: number, lift: number) =>
  [
    { anchor: 'left', offset: [GAP, 0], box: boxAt(GAP + TIP, -height / 2, width, height) },
    { anchor: 'bottom-left', offset: [GAP, -GAP], box: boxAt(GAP, -GAP - TIP - height, width, height) },
    { anchor: 'top-left', offset: [GAP, GAP], box: boxAt(GAP, GAP + TIP, width, height) },
    { anchor: 'bottom', offset: [0, -lift], box: boxAt(-width / 2, -lift - TIP - height, width, height) },
    { anchor: 'bottom-right', offset: [-GAP, -GAP], box: boxAt(-GAP - width, -GAP - TIP - height, width, height) },
  ] satisfies { anchor: Anchor; offset: [number, number]; box: Box }[];

// Dolžina dela daljice, ki leži v pravokotniku (Liang-Barsky)
const lengthInside = ([x1, y1]: ScreenPoint, [x2, y2]: ScreenPoint, box: Box) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let start = 0;
  let end = 1;

  for (const [p, q] of [
    [-dx, x1 - box.left],
    [dx, box.right - x1],
    [-dy, y1 - box.top],
    [dy, box.bottom - y1],
  ]) {
    if (p === 0) {
      if (q < 0) return 0;
    } else if (p < 0) {
      start = Math.max(start, q / p);
    } else {
      end = Math.min(end, q / p);
    }
  }

  return end > start ? (end - start) * Math.hypot(dx, dy) : 0;
};

const coveredLength = (line: ScreenPoint[], box: Box) =>
  line.slice(1).reduce((sum, point, index) => sum + lengthInside(line[index], point, box), 0);

const overlapArea = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export const choosePopupPlacement = ({
  shape,
  guess,
  popup,
  viewport,
}: {
  shape: ScreenPoint[][];
  guess: ScreenPoint;
  popup: { width: number; height: number };
  viewport: { width: number; height: number };
}) => {
  const [guessX, guessY] = guess;
  const pin: Box = {
    left: guessX + PIN.left,
    top: guessY + PIN.top,
    right: guessX + PIN.right,
    bottom: guessY + PIN.bottom,
  };
  const screen = boxAt(-viewport.width / 2, -viewport.height / 2, viewport.width, viewport.height);
  const isGuessAtAnswer = Math.hypot(guessX, guessY) < 1;

  const cost = (box: Box) => {
    const offScreen = 1 - overlapArea(box, screen) / (popup.width * popup.height);
    const shapeLength = shape.reduce((sum, line) => sum + coveredLength(line, box), 0);
    // Najbolj moti okvirček izven zaslona ali čez pin, oblika pa je pomembnejša od pikčaste črte
    return (
      offScreen * 100_000 +
      (overlapArea(box, pin) > 0 ? 10_000 : 0) +
      shapeLength * 2 +
      coveredLength([[0, 0], guess], box)
    );
  };

  const lift = isGuessAtAnswer ? -PIN.top + GAP : GAP;

  return placements(popup.width, popup.height, lift).reduce((best, placement) =>
    cost(placement.box) < cost(best.box) ? placement : best,
  );
};
