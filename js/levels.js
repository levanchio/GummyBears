/* УРОВНИ. Каждые 5 уровней на поле появляется новинка.
 moves  — сколько ходов даётся. 3 звезды: осталось от 30%, 2: от 12%
 colors — сколько цветов мишек (5 или 6)
 goals  — {цвет: сколько}. Цвета: 0 фиолет, 1 красный, 2 зелёный, 3 голубой, 4 жёлтый, 5 оранжевый
 Что ещё можно положить на поле (числа — сколько штук):
 ice    — лёд              (с 6 уровня)
 jelly  — глазурь, рисунок из PATTERNS     (с 11)   цель добавляется сама
 lock   — лакричные цепи   (с 16)
 box    — вафли, рисунок из PATTERNS       (с 21)   цель добавляется сама
 gift   — подарки          (с 26)
 honey  — мёд              (с 31)
 fuse   — мишки-будильники (с 36)
 cherry — вишенки          (с 41)          цель добавляется сама
 magic  — мишки-хамелеоны  (с 46)                                                        */

// Рисунки 8×8: точка — пусто, 1 или 2 — сколько слоёв (ударов)
const PATTERNS={
 center: ['........','........','..1111..','..1111..','..1111..','..1111..','........','........'],
 cross:  ['...11...','...11...','...11...','11111111','11111111','...11...','...11...','...11...'],
 corners:['111..111','11....11','1......1','........','........','1......1','11....11','111..111'],
 ring:   ['........','.111111.','.1....1.','.1....1.','.1....1.','.1....1.','.111111.','........'],
 heart:  ['.11..11.','11111111','11122111','11122111','.112211.','..1111..','...11...','........'],
 rows:   ['........','11111111','........','........','........','........','11111111','........'],
 diamond:['...11...','..1111..','.112211.','11222211','11222211','.112211.','..1111..','...11...'],
 checker:['1.1.1.1.','.1.1.1.1','1.1.1.1.','.1.1.1.1','1.1.1.1.','.1.1.1.1','1.1.1.1.','.1.1.1.1'],
 bottom: ['........','........','........','........','........','11111111','12222221','22222222'],
 smile:  ['..1111..','.1....1.','1.2..2.1','1......1','1.2..2.1','1..22..1','.1....1.','..1111..'],
 full:   ['11111111','11111111','11222211','11222211','11222211','11222211','11111111','11111111'],
 bTwins: ['........','........','........','.1....1.','.1....1.','........','........','........'],
 bRow:   ['........','........','........','........','..1111..','........','........','........'],
 bPosts: ['........','........','.2....2.','........','........','.2....2.','........','........'],
 bArch:  ['........','........','..2222..','.1....1.','.1....1.','........','........','........'],
 bBridge:['........','........','........','........','12211221','........','........','........'],
 bStairs:['........','........','.2......','..2.....','...2....','....2...','.....2..','......2.'],
 bCastle:['........','........','2......2','22....22','........','........','...22...','..2222..']
};

const LEVELS=[
// 1–5: знакомство — линии и квадраты 2×2
{moves:15,colors:5,goals:{1:16}},
{moves:16,colors:5,goals:{2:20,4:16}},
{moves:30,colors:5,goals:{1:40}},
{moves:24,colors:5,goals:{0:28,3:28}},
{moves:30,colors:6,goals:{2:24,4:24}},
// 6–10: лёд
{moves:29,colors:6,goals:{1:26,3:16},ice:4},
{moves:34,colors:6,goals:{0:22,2:22,4:22},ice:6},
{moves:35,colors:6,goals:{1:18,5:26},ice:8},
{moves:35,colors:6,goals:{0:20,2:24,3:24},ice:10},
{moves:31,colors:6,goals:{1:20,4:20,5:16},ice:13},
// 11–15: глазурь
{moves:32,colors:6,goals:{1:24,3:24},jelly:'center',ice:5},
{moves:48,colors:6,goals:{2:16,5:16},jelly:'cross',ice:6},
{moves:34,colors:6,goals:{0:24},jelly:'ring',ice:8},
{moves:55,colors:6,goals:{1:10,4:10},jelly:'corners',ice:8},
{moves:39,colors:6,goals:{2:16,3:16,5:16},jelly:'heart',ice:10},
// 16–20: лакричные цепи
{moves:34,colors:6,goals:{1:26},lock:6},
{moves:34,colors:6,goals:{0:22,3:20,4:22},lock:8,ice:6},
{moves:42,colors:6,goals:{2:14,5:14},lock:8,jelly:'rows'},
{moves:40,colors:6,goals:{1:22,2:22,3:22},lock:12,ice:8},
{moves:36,colors:6,goals:{0:18,1:18,4:18,5:18},lock:10,jelly:'center',ice:6},
// 21–25: вафли
{moves:31,colors:6,goals:{2:26,3:20},box:'bTwins'},
{moves:34,colors:6,goals:{0:22,5:24},box:'bRow',ice:8},
{moves:40,colors:6,goals:{1:16,4:24},box:'bPosts',lock:6},
{moves:34,colors:6,goals:{2:20,3:20},box:'bBridge',ice:12},
{moves:55,colors:6,goals:{0:10,1:10,5:10},box:'bArch',jelly:'bottom'},
// 26–30: подарки
{moves:34,colors:6,goals:{1:26,4:20},gift:2,box:'bPosts'},
{moves:52,colors:6,goals:{0:12,2:12},gift:2,jelly:'checker'},
{moves:36,colors:6,goals:{3:14,5:14},gift:2,box:'bStairs',ice:10},
{moves:37,colors:6,goals:{1:20,2:20,4:20},gift:2,lock:14},
{moves:55,colors:6,goals:{0:12,3:12,5:10},gift:3,box:'bCastle',jelly:'cross'},
// 31–35: мёд
{moves:34,colors:6,goals:{2:26,4:28},honey:2,gift:1},
{moves:35,colors:6,goals:{1:26,5:26},honey:3,ice:8},
{moves:39,colors:6,goals:{0:24,3:16},honey:3,jelly:'ring'},
{moves:36,colors:6,goals:{2:22,4:22},honey:3,box:'bBridge',gift:1},
{moves:55,colors:6,goals:{1:14,3:14,5:14},honey:4,jelly:'smile',lock:6},
// 36–40: мишки-будильники
{moves:35,colors:6,goals:{0:24,5:28},fuse:1,gift:1},
{moves:39,colors:6,goals:{1:20,3:22},fuse:2,ice:10},
{moves:42,colors:6,goals:{2:14,4:14},fuse:2,jelly:'diamond'},
{moves:35,colors:6,goals:{0:16,1:10,5:16},fuse:2,box:'bArch',lock:8},
{moves:35,colors:6,goals:{2:16,3:20,4:20},fuse:3,honey:3,gift:2},
// 41–45: вишенки
{moves:55,colors:6,goals:{1:12,2:10},cherry:2,gift:1},
{moves:55,colors:6,goals:{0:10,4:10},cherry:3,ice:10},
{moves:55,colors:6,goals:{3:10,5:10},cherry:3,box:'bBridge'},
{moves:55,colors:6,goals:{1:10,2:10},cherry:4,honey:3,fuse:1},
{moves:55,colors:6,goals:{0:10,3:10,4:10},cherry:3,jelly:'heart',box:'bPosts',gift:2},
// 46–50: мишки-хамелеоны и финал, где собрано всё
{moves:34,colors:6,goals:{3:30,5:30},magic:5,gift:1},
{moves:55,colors:6,goals:{0:14,1:14},magic:6,cherry:3,ice:8},
{moves:55,colors:6,goals:{2:14,4:14},magic:6,jelly:'smile',fuse:2,lock:8},
{moves:55,colors:6,goals:{0:16,3:16,5:14},magic:6,box:'bCastle',honey:3,gift:2},
{moves:55,colors:6,goals:{0:10,1:10,2:10,4:10},magic:6,jelly:'diamond',cherry:3,fuse:1,honey:2,ice:6,gift:3}];

/* МИРЫ, по 5 уровней. bg — фон из assets/img (нарисуете свой — впишите имя файла),
 tint — цвет подсветки фона, sky — цвет этого мира на карте,
 isles — какие кусочки фона показать островками на карте: [x%, y%] */
const WORLDS=[
{ru:'Ватная долина',en:'Cotton Valley',tr:'Pamuk Vadisi',bg:'bg.jpg',tint:'#ffffff00',sky:'#ffc9dd'},
{ru:'Ледяной пломбир',en:'Ice Cream Peaks',tr:'Dondurma Tepeleri',bg:'bg2.jpg',tint:'#ffffff00',isles:[[19,72],[92,16],[60,100]],sky:'#c9ecff'},
{ru:'Шоколадная река',en:'Choco River',tr:'Çikolata Nehri',bg:'bg3.jpg',tint:'#ffffff00',isles:[[19,0],[80,0],[36,62]],sky:'#f3d3b8'},
{ru:'Лакричный лес',en:'Licorice Forest',tr:'Meyan Ormanı',bg:'bg4.jpg',tint:'#ffffff00',isles:[[3,21],[100,40],[92,100]],sky:'#b9a0e0'},
{ru:'Вафельный замок',en:'Waffle Castle',tr:'Gofret Kalesi',bg:'bg5.jpg',tint:'#ffffff00',sky:'#ffe2b0'},
{ru:'Радужные холмы',en:'Rainbow Hills',tr:'Gökkuşağı Tepeleri',bg:'bg6.jpg',tint:'#ffffff00',sky:'#ffd0ec'},
{ru:'Медовые луга',en:'Honey Meadows',tr:'Bal Çayırları',bg:'bg7.jpg',tint:'#ffffff00',sky:'#fff0a8'},
{ru:'Город будильников',en:'Clock Town',tr:'Saat Kasabası',bg:'bg8.jpg',tint:'#ffffff00',sky:'#ffcbc4'},
{ru:'Вишнёвый сад',en:'Cherry Garden',tr:'Kiraz Bahçesi',bg:'bg9.jpg',tint:'#ffffff00',sky:'#cdf3cf'},
{ru:'Галактика хамелеонов',en:'Chameleon Galaxy',tr:'Bukalemun Galaksisi',bg:'bg10.jpg',tint:'#ffffff00',sky:'#c9c8ff'}];
