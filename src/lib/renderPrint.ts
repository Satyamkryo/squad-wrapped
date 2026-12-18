import { palettes, posterHeight } from "./shareLayout";
import type { MemberResult, SquadPayload } from "./types";

const ink = "#121212",
  white = "#fff",
  lime = "#E2F21C",
  pink = "#FF9ED8",
  blue = "#3A36F2",
  red = "#FF3B2F";
const pad = (n: number) => String(n).padStart(2, "0");
type Ctx = CanvasRenderingContext2D;

function rect(c: Ctx, x: number, y: number, w: number, h: number, color: string, border = 0, shadow = 0) {
  if (shadow) {
    c.fillStyle = ink;
    c.fillRect(x + shadow, y + shadow, w, h);
  }
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
  if (border) {
    c.strokeStyle = ink;
    c.lineWidth = border;
    c.strokeRect(x, y, w, h);
  }
}
function disc(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function dots(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  for (let i = x + 15; i < x + w; i += 30) for (let j = y + 15; j < y + h; j += 30) disc(c, i, j, 6, color);
}
function burst(c: Ctx, x: number, y: number, r: number, color = white, points = 13) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points,
      d = i % 2 ? r * 0.43 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function turn(c: Ctx, x: number, y: number, degrees: number, draw: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate((degrees * Math.PI) / 180);
  draw();
  c.restore();
}
function gift(c: Ctx, tape: string) {
  disc(c, -16, -16, 16, ink);
  disc(c, 16, -16, 16, ink);
  rect(c, -52, 23, 104, 75, blue);
  rect(c, -59, -2, 118, 21, blue);
  rect(c, -9, -2, 18, 21, tape);
  rect(c, -9, 23, 18, 75, tape);
  rect(c, -52, 45, 104, 17, tape);
}
function family(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "sans-serif";
}

// Fit with the browser's actual glyph metrics, including long handles and unbroken award names.
function type(c: Ctx, body: string, heading: string) {
  return (
    text: string,
    x: number,
    y: number,
    width: number,
    height: number,
    preferred: number,
    weight = 800,
    color = ink,
    limit = 1,
    display = false,
    track = 0,
  ) => {
    const value = text.trim().replace(/\s+/g, " ");
    const tracking = track || (display ? -0.02 : 0);
    let size = preferred,
      lines: string[] = [];
    for (; size >= 8; size--) {
      c.letterSpacing = tracking ? (size * tracking).toFixed(2) + "px" : "0px";
      c.font = (display ? 800 : weight) + " " + size + "px " + (display ? heading : body);
      lines = [""];
      for (const word of value.split(" ")) {
        const i = lines.length - 1,
          candidate = lines[i] ? lines[i] + " " + word : word;
        if (lines[i] && c.measureText(candidate).width > width) lines.push(word);
        else lines[i] = candidate;
      }
      if (lines.length <= limit && lines.length * size <= height && lines.every((l) => c.measureText(l).width <= width)) break;
    }
    c.fillStyle = color;
    c.textBaseline = "middle";
    const step = size * (display || weight === 900 ? 0.94 : 1.1);
    lines.forEach((line, i) => c.fillText(line, x, y + (i - (lines.length - 1) / 2) * step, width));
  };
}

type TextWriter = ReturnType<typeof type>;
function individual(c: Ctx, write: TextWriter, squad: SquadPayload, m: MemberResult, index: number, photo: HTMLImageElement | null) {
  const [paper, accent, mat, dot] = palettes[index % palettes.length];
  const number = pad(m.rank ?? index + 1);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 1350);
  c.clip();
  rect(c, 0, 0, 1080, 1350, paper);
  dots(c, 600, 0, 480, 525, "#12121230");
  disc(c, 760, 760, 430, accent);
  burst(c, 355, 1038, 52);
  burst(c, 1021, 1022, 27, white, 4);
  burst(c, 490, 550, 21, ink, 4);
  burst(c, 975, 200, 45, ink, 10);
  write("Squad Wrapped", 72, 86, 520, 40, 26, 800, ink, 1, true);
  write(squad.squadName + " · " + squad.year, 72, 128, 705, 36, 24, 700);
  turn(c, 920, 92, 3, () => {
    rect(c, -84, -32, 168, 64, ink);
    write("No. " + number, -59, 0, 127, 44, 24, 800, paper, 1, true);
  });
  const title = m.award.toUpperCase();
  const two = title.includes(" ");
  const preferred = two ? 140 : title.length > 12 ? 106 : 230;
  write(title, 66, two ? 294 : 271, 838, two ? 266 : 222, preferred, 800, ink, two ? 2 : 1, true);
  c.lineWidth = 16;
  c.strokeStyle = ["#23B25A", red, "#FF8A00", "#A98BFF"].includes(paper) ? white : ink;
  c.beginPath();
  c.moveTo(86, 518);
  c.bezierCurveTo(162, 390, 232, 650, 320, 518);
  c.stroke();
  const stat = m.stat.display || m.stat.value.toLocaleString("en-US") + m.stat.suffix;
  write(stat, 62, 715, 465, 280, 262, 900, ink, 1, false, -0.05);
  write(m.stat.label, 72, 920, 470, 130, 30, 700, ink, 3);

  turn(c, 771, 721, -5, () => rect(c, -220, -255, 440, 510, white, 5));
  turn(c, 794, 716, 5, () => {
    rect(c, -210, -251, 420, 502, white, 5, 13);
    c.save();
    c.beginPath();
    c.rect(-182, -223, 364, 364);
    c.clip();
    if (photo) {
      const side = Math.min(photo.naturalHeight, photo.naturalWidth);
      c.drawImage(photo, (photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2, side, side, -182, -223, 364, 364);
    } else {
      rect(c, -182, -223, 364, 364, mat);
      disc(c, -112, 91, 140, dot);
      disc(c, 182, -223, 125, white);
      c.textAlign = "center";
      write(m.username[0].toUpperCase(), 0, -40, 306, 256, 180, 800, ink, 1, true);
      c.textAlign = "left";
    }
    c.restore();
    write("@" + m.username, -174, 178, 370, 76, 36, 600);
  });
  turn(c, 981, 412, 13, () => gift(c, paper));
  rect(c, 72, 1080, 200, 198, ink);
  write("Rank", 90, 1112, 160, 30, 16, 800, lime, 1, true);
  write(number, 87, 1203, 165, 122, 116, 900, white, 1, false, -0.05);
  rect(c, 300, 1080, 708, 198, white, 5, 11);
  write("“" + m.line + "”", 328, 1155, 651, 111, 30, 700, ink, 3);
  write("@" + m.username + " unwrapped", 328, 1240, 648, 30, 18, 800, ink, 1, true);
  rect(c, 0, 1306, 1080, 44, ink);
  c.strokeStyle = paper;
  c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i <= 54; i++) c.lineTo(i * 20, i % 2 ? 1317 : 1339);
  c.stroke();
  c.restore();
}

function star(c: Ctx, x: number, y: number, size: number, color: string) {
  const k = size / 2;
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, -k);
  c.bezierCurveTo(k * 0.05, -k * 0.35, k * 0.35, -k * 0.05, k, 0);
  c.bezierCurveTo(k * 0.35, k * 0.05, k * 0.05, k * 0.35, 0, k);
  c.bezierCurveTo(-k * 0.05, k * 0.35, -k * 0.35, k * 0.05, -k, 0);
  c.bezierCurveTo(-k * 0.35, -k * 0.05, -k * 0.05, -k * 0.35, 0, -k);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.restore();
}

// Squad poster from the OG board: blue page, rainbow header, blue crew body, blue footer.
function cover(c: Ctx, write: TextWriter, squad: SquadPayload) {
  const n = squad.members.length;
  rect(c, 0, 0, 1080, c.canvas.height, blue);
  // header
  c.save();
  c.beginPath();
  c.rect(560, 0, 520, 300);
  c.clip();
  dots(c, 560, 0, 520, 300, "#ffffff24");
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 400);
  c.clip();
  for (const [r, col] of [
    [160, red],
    [116, pink],
    [72, lime],
  ] as const) {
    disc(c, 860, 340, r, col);
    c.strokeStyle = ink;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(860, 340, r, 0, Math.PI * 2);
    c.stroke();
  }
  burst(c, 592, 268, 32, white);
  star(c, 657, 213, 34, lime);
  star(c, 1024, 226, 24, white);
  for (const [i, color] of [pink, lime, red, white, "#23b25a"].entries()) {
    const base = 318 + i * 14;
    c.beginPath();
    c.moveTo(0, base);
    for (let x = 0; x <= 1080; x += 6) c.lineTo(x, base + 8 * Math.sin(x / 60 + i * 0.7));
    c.lineTo(1080, 404);
    c.lineTo(0, 404);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = ink;
    c.stroke();
  }
  c.restore();
  rect(c, 0, 400, 1080, 5, ink);
  turn(c, 213, 56, -2, () => {
    rect(c, -164, -22, 328, 44, ink);
    write("Squad Wrapped · " + squad.year, -146, 0, 292, 36, 17, 800, lime, 1, true);
  });
  c.save();
  c.shadowColor = ink;
  c.shadowOffsetX = 6;
  c.shadowOffsetY = 6;
  write(squad.squadName.toUpperCase(), 48, 185, 565, 171, 96, 800, white, 2, true);
  c.restore();
  write(n + " friends. One year of commits.", 49, 290, 560, 40, 24, 800, white);
  turn(c, 882, 100, 3, () => {
    rect(c, -150, -64, 300, 128, lime, 4, 8);
    write(squad.totalContributions.toLocaleString("en-US"), -130, -16, 260, 74, 76, 900, ink, 1, false, -0.05);
    write("contributions in " + squad.year, -128, 40, 260, 30, 14, 800, ink, 1, true);
  });
  // crew
  write("The crew", 48, 473, 508, 58, 26, 800, white, 1, true);
  rect(c, 852, 448, 180, 49, ink);
  write(n + " members", 871, 472, 151, 36, 18, 800, lime, 1, true);
  // footer
  const bottom = c.canvas.height - 110;
  rect(c, 0, bottom, 1080, 110, blue);
  write("Squad Wrapped", 48, bottom + 55, 460, 52, 24, 800, white, 1, true);
  write("Wrap your own squad", 738, bottom + 55, 294, 42, 24, 800, white);
}

function avatar(url: string): Promise<HTMLImageElement | null> {
  if (!url.startsWith("https://avatars.githubusercontent.com/")) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    const timeout = setTimeout(() => resolve(null), 4500);
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    img.onload = () => {
      clearTimeout(timeout);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    img.src = url;
  });
}

export async function renderPrint(squad: SquadPayload, members: MemberResult[], selected: number | null) {
  const body = family("--font-outfit"),
    heading = family("--font-bricolage");
  const chosen = selected === null ? members : [members[selected]];
  const [photos] = await Promise.all([
    Promise.all(chosen.map((m) => avatar(m.avatarUrl))),
    ...[700, 800, 900].map((w) => document.fonts.load(w + " 48px " + body)),
    document.fonts.load("800 48px " + heading),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = selected === null ? posterHeight(members.length) : 1350;
  const c = canvas.getContext("2d")!;
  const write = type(c, body, heading);
  if (selected !== null) individual(c, write, squad, members[selected], selected, photos[0]);
  else {
    cover(c, write, squad);
    members.forEach((m, i) => {
      const solo = members.length % 2 === 1 && i === members.length - 1;
      turn(c, solo ? 540 : 286 + 508 * (i % 2), 820 + Math.floor(i / 2) * 625, [-1.5, 1.5, 1, -1][i % 4], () => {
        rect(c, -237, -296, 474, 592, ink, 3, 9);
        c.translate(-234, -292.5);
        c.scale(468 / 1080, 468 / 1080);
        individual(c, write, squad, m, i, photos[i]);
      });
    });
  }
  return canvas;
}
