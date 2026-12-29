// Run with node scripts/postbox.mjs. One row of poses per theme.
import { crc32, deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const width = 152, height = 128, poses = 8;
const stride = 1 + 4 * width * poses;
const pixels = Buffer.alloc(stride * height * 2);
const ink = "332431", gold = "e9ae55", light = "ffe0a0";
const iron = ["251e2d", "38303b", "53404a", "785456", "b78968"];
const lac = ["4d1e30", "762134", "a62c3c", "c64243", "ec6b51"];

function scene(night, frame) {
  function dot(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= width || y < 0 || y >= height) throw Error("Pixel outside scene");
    const offset = (night * height + y) * stride + 1 + (frame * width + x) * 4;
    const rgb = parseInt(color, 16);
    const warmth = Math.max(0, 1 - Math.hypot(x - 40, y - 32) / 94);
    const shade = night ? .56 + warmth * .57 : 1;
    pixels[offset] = Math.min(255, (rgb >> 16) * shade);
    pixels[offset + 1] = Math.min(255, ((rgb >> 8) & 255) * shade);
    pixels[offset + 2] = Math.min(255, (rgb & 255) * (night ? .86 : 1));
    pixels[offset + 3] = 255;
  }
  function rect(x, y, w, h, color) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dot(x+i, y+j, color);
  }
  function oval(x, y, a, b, color) {
    for (let i = -a; i <= a; i++) {
      const r = Math.round(b * Math.sqrt(1 - (i/a)**2));
      rect(x+i, y-r, 1, 2*r+1, color);
    }
  }
  function column(x, bottom, radius, h, ramp) {
    const depth = Math.round(radius * .36);
    for (let i = -radius; i <= radius; i++) {
      const t = i / radius;
      const y = bottom + Math.round(depth * Math.sqrt(1-t*t));
      const band = t < -.92 ? 1 : t < -.68 ? 3 : t < -.52 ? 4 : t < -.16 ? 3 : t < .46 ? 2 : t < .9 ? 1 : 0;
      rect(x+i, y-h, 1, h+1, ramp[band]);
      dot(x+i, y, ramp[0]);
    }
    oval(x, bottom-h, radius, depth, ramp[3]);
  }

  // Brick plinth, staggered paving and cast shadows.
  const stones = ["bc8267","c99270","d29c78","e0ab80","d7a381"];
  for (let v = 0; v <= 68; v++) for (let u = 0; u <= 106; u++) {
    const x = 2 + u + v * .59, y = 81 - .18*u + .47*v;
    if (v === 68 || u === 106) {
      for (let j = 1; j <= 13; j++) {
        const seam = j%5 === 0 || (u+v+Math.floor(j/5)*7)%14 === 0;
        dot(x, y+j, seam ? "ae725d" : v === 68 ? "8f4944" : "5d3440");
      }
    }
    const row = Math.floor(v/13), tile = Math.floor((u + row%2*10)/21);
    const seam = v%13 === 0 || (u + row%2*10)%21 === 0;
    const fleck = (u*37+v*17+u*v)%61 === 0;
    const color = seam ? "a76b59" : fleck ? "efbb8c" : stones[(row*3+tile*7)%5];
    dot(x, y, color);
    dot(x, y+1, color);
  }
  oval(96, 86, 26, 8, "885047");
  oval(49, 89, 19, 4, "955947");

  // Cast-iron street lamp with brass collars.
  column(40, 88, 9, 3, iron);
  column(40, 85, 6, 12, iron);
  column(40, 73, 7, 3, iron);
  column(40, 71, 4, 4, iron);
  column(40, 68, 2, 30, iron);
  for (const y of [67, 46, 40]) {
    column(40, y, 3, 2, iron);
    rect(38, y-1, 3, 1, gold);
  }
  for (let j = 0; j < 18; j++) {
    const r = 7 + Math.floor(j/6);
    rect(40-r, 39-j, 2*r+1, 1, ink);
    rect(42-r, 39-j, r, 1, night ? "ffecab" : "ffdda0");
    rect(44, 39-j, r-5, 1, night ? "ffbb56" : "d89a54");
  }
  rect(37, 24, 3, 13, night ? "fffada" : "fff0cd");
  column(40, 22, 12, 2, iron);
  for (let j = 0; j < 8; j++) oval(40, 20-j, 11-j, 3, iron[j%3 === 0 ? 2 : 1]);
  column(40, 13, 2, 5, iron);
  dot(39, 8, gold);

  // Lac pillar box. The folded envelope is a fixed enamel badge.
  column(94, 85, 22, 4, iron);
  column(94, 81, 20, 7, iron);
  column(94, 74, 19, 43, lac);
  column(94, 73, 20, 2, lac);
  rect(78, 47, 1, 27, "8b2333");
  rect(102, 46, 1, 29, "691e31");
  for (const y of [51, 68]) rect(101, y, 3, 4, "542335");
  rect(79, 40, 23, 8, "732236");
  rect(80, 41, 21, 5, gold);
  rect(81, 42, 19, 3, ink);
  rect(80, 40, 21, 1, light);
  rect(82, 52, 16, 12, "702437");
  rect(83, 53, 14, 9, "fff1d0");
  for (let j = 0; j < 7; j++) {
    dot(83+j, 53+Math.floor(j*.75), "bb7956");
    dot(96-j, 53+Math.floor(j*.75), "bb7956");
  }
  rect(89, 57, 3, 3, lac[2]);
  rect(89, 67, 3, 3, gold);
  dot(90, 68, ink);
  column(94, 33, 22, 3, lac);
  column(94, 29, 23, 3, lac);
  for (let i = 0; i < 7; i++) {
    oval(94, 26-i, 21-i*2, 7-i, lac[2]);
    oval(89, 25-i, 11-i, 4-Math.floor(i/2), lac[3]);
  }
  rect(82, 23, 6, 1, lac[4]);

  // A sparrow looks down, hops along the rim and folds its wing.
  const x = 85 + [0,0,0,2,5,8,10,10][frame];
  const y = 20 - [0,0,-1,4,6,4,-1,0][frame];
  const wing = frame >= 3 && frame <= 5;
  rect(x-3, y-2, 1, 3, ink);
  rect(x+1, y-2, 1, 3, ink);
  for (let j = 0; j < 9; j++) rect(x-13+j, y-8+Math.floor(j/3), 2, 2, "49303a");
  oval(x, y-5, 6, 4, "f6c78f");
  oval(x-2, y-6, 5, 3, "774339");
  oval(x-3, y-6, 3, 1, "b8794d");
  if (wing) for (let j = 0; j < 6; j++) rect(x-3-j, y-7-j, 5, 2, j%2 ? "5c3337" : "9c6244");
  const head = y - (frame === 1 ? 7 : 10);
  oval(x+4, head, 4, 4, "613336");
  rect(x+3, head, 5, 3, "ffe1aa");
  rect(x+5, head-1, 2, 2, ink);
  rect(x+8, head+1, 3, 1, "b97736");
  dot(x+8, head+2, ink);
}

function number(n) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(n);
  return bytes;
}
function chunk(name, data) {
  const body = Buffer.concat([Buffer.from(name), data]);
  return Buffer.concat([number(data.length), body, number(crc32(body))]);
}
for (const night of [0, 1]) for (let pose = 0; pose < poses; pose++) scene(night, pose);
writeFileSync("public/postbox.png", Buffer.concat([
  Buffer.from("89504e470d0a1a0a", "hex"),
  chunk("IHDR", Buffer.concat([number(width*poses), number(height*2), Buffer.from([8,6,0,0,0])])),
  chunk("IDAT", deflateSync(pixels)),
  chunk("IEND", Buffer.alloc(0)),
]));
