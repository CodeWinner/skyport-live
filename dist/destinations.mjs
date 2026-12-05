// The 30 destinations, in flight order. Shared by the engine, the renderer and tools/build-audio.py.
// theme: unique id (audio clip ids use it) · name: ≤9 chars for the split-flap board · say: spoken form for the PA
// code: 4-letter passport stamp (never change an existing one: stamps are stored by code)
// look: how the planet and its sky are drawn (see kit.mjs planet()).
//   type: rocky | desert | gas | clouds | ice | volcanic | lava | ocean | heart
//   a/b: light/dark surface · c: feature colour · sky: 3-stop window sky · glow: halo · accent: readable brand colour
//   sun: host star colour (exoplanets) · nebula: sky haze · ring / ringTilt / ringColor · squash: horizontal scale
const D=(theme,name,say,full,code,gate,flight,look)=>({theme,name,say,city:full,code,gate,flight,look:{id:theme,...look}});
export const destinations=[
 D('moon','MOON','the Moon','The Moon · Earth','LUNA','A17','SP 876',{type:'rocky',a:'#dfe6f3',b:'#5d6a8c',c:'#7d89a8',sky:['#050918','#121c46','#2c3a7a'],glow:'#a9c4ff',accent:'#4a78f0',nebula:'#6f7dff',craters:10}),
 D('mars','MARS','Mars','Mars · the Red Planet','MARS','A2','SP 190',{type:'desert',a:'#ffa577',b:'#9c3434',c:'#7a262f',sky:['#0b0716','#2f1438','#7a2f45'],glow:'#ff8a5c',accent:'#e0532c',nebula:'#ff6a5a',cap:true}),
 D('jupiter','JUPITER','Jupiter','Jupiter · King of Planets','JUPI','B3','SP 401',{type:'gas',a:'#f6e3c7',b:'#a8714a',bands:['#c98e5f','#f6e6cc','#b07850','#e9cfa7','#9c6440'],spot:'#c4583a',sky:['#0b0812','#2b1d2e','#6b4a3e'],glow:'#ffcf9a',accent:'#c0703a',nebula:'#ffb37a'}),
 D('proxima','PROXIMA B','Proxima b','Proxima Centauri b','PROX','E1','SP 424',{type:'desert',a:'#e8956b',b:'#5e2430',c:'#8a3b3b',sky:['#100508','#33101c','#6e1e2a'],glow:'#ff6a4a',accent:'#d2452f',sun:'#ff4a2a',nebula:'#ff3a4a'}),
 D('europa','EUROPA','Europa','Europa · Moon of Jupiter','EURO','B11','SP 512',{type:'ice',a:'#f7f1e6',b:'#b8a58c',c:'#a0623e',sky:['#050a14','#14243e','#33506e'],glow:'#e6f0ff',accent:'#3d78b8',nebula:'#9ac8ff'}),
 D('saturn','SATURN','Saturn','Saturn · Lord of the Rings','RING','B8','SP 328',{type:'gas',a:'#f6dba6',b:'#a47a58',bands:['#e9c890','#f8e6c2','#c99e6e','#efd4a2'],ring:true,ringColor:'#efcd9a',sky:['#080818','#261d46','#5e416a'],glow:'#ffd58a',accent:'#d0902a',nebula:'#c99aff'}),
 D('venus','VENUS','Venus','Venus · the Morning Star','VENU','A5','SP 205',{type:'clouds',a:'#fff2bd',b:'#d6963a',c:'#f6d58a',sky:['#120a04','#3a2410','#8a5a24'],glow:'#ffe08a',accent:'#c98216',nebula:'#ffc35a'}),
 D('trappist','TRAPPIST','Trappist one e','TRAPPIST-1e','TRAP','E7','SP 777',{type:'ocean',a:'#6fd0ff',b:'#1d4fa8',c:'#5fbf6a',sky:['#0c0410','#2a0f24','#5a1a2a'],glow:'#ff8a6a',accent:'#2f86d8',sun:'#ff6a3a',nebula:'#ff5a7a'}),
 D('titan','TITAN','Titan','Titan · Moon of Saturn','TITN','C4','SP 640',{type:'clouds',a:'#ffcd7d',b:'#a8601a',c:'#ffe1a6',sky:['#0e0904','#3a230c','#7a4a16'],glow:'#ffb04a',accent:'#c26a10',nebula:'#ff9a3a',atmo:'#ffb04a'}),
 D('mercury','MERCURY','Mercury','Mercury · closest to the Sun','MERC','A1','SP 101',{type:'rocky',a:'#d6c9ba',b:'#6e6257',c:'#8e8072',sky:['#0d0b0a','#2e2620','#6e5a46'],glow:'#ffe6b0',accent:'#8c6a4a',sun:'#fff2c0',craters:14}),
 D('janssen','JANSSEN','Janssen','55 Cancri e · the lava world','JANS','E5','SP 555',{type:'lava',a:'#4a3030',b:'#140a0a',c:'#ff6a1a',sky:['#120404','#3e0c08','#8a2a0a'],glow:'#ff5a1a',accent:'#e0461a',sun:'#ffd27a',nebula:'#ff7a2a'}),
 D('uranus','URANUS','Uranus','Uranus · the Ice Giant','URAN','C2','SP 702',{type:'gas',a:'#d4fcff',b:'#56c0d6',bands:['#b8f2f8','#9ee6f0','#c9f8fc'],ring:true,ringTilt:1.35,ringColor:'#c9e8f0',sky:['#030a12','#0c2a3a','#1e5a6a'],glow:'#9af4ff',accent:'#2aa6be',nebula:'#5ae0ff'}),
 D('io','IO','Io','Io · the Volcano Moon','IOIO','B6','SP 616',{type:'volcanic',a:'#fff27a',b:'#c99a2a',c:'#e0522a',sky:['#0e0a02','#2e2408','#6a5210'],glow:'#fff08a',accent:'#c08a10',nebula:'#ffe05a'}),
 D('kepler','KEPLER','Kepler twenty-two b','Kepler-22b · the water world','KEPL','E22','SP 822',{type:'ocean',a:'#4fe0ff',b:'#0b3d8a',c:null,sky:['#020a18','#082a52','#0e5a8a'],glow:'#5fe0ff',accent:'#1a86d0',sun:'#fff4d0',nebula:'#3ac8ff'}),
 D('neptune','NEPTUNE','Neptune','Neptune · the Blue Giant','NEPT','C6','SP 712',{type:'gas',a:'#79e0ff',b:'#2340b0',bands:['#5ac8f8','#3a8ae0','#8ae8ff'],spot:'#14257a',sky:['#030a20','#0c2758','#185088'],glow:'#5fc8ff',accent:'#2f78e8',nebula:'#4a8aff'}),
 D('ceres','CERES','Ceres','Ceres · the Dwarf Planet','CERE','D1','SP 133',{type:'rocky',a:'#c9c8c2',b:'#5f5f5c',c:'#7a7a76',sky:['#08080a','#1e1e26','#3e3e52'],glow:'#dcdcff',accent:'#6a6a9a',bright:'#ffffff',craters:12}),
 D('dimidium','DIMIDIUM','Dimidium','51 Pegasi b · the first exoplanet','DIMI','E51','SP 951',{type:'gas',a:'#ffb067',b:'#8a2b1a',bands:['#ff8a4a','#ffc27a','#d0502a','#ffa05a'],sky:['#120604','#3a1208','#7a2a0e'],glow:'#ff9a4a',accent:'#d8541a',sun:'#fff0a0',nebula:'#ff8a3a'}),
 D('ganymede','GANYMEDE','Ganymede','Ganymede · largest moon','GANY','B9','SP 309',{type:'rocky',a:'#d2c6b4',b:'#5b5145',c:'#8c7f6c',sky:['#07070c','#1e1c2a','#423a52'],glow:'#e6dcc8',accent:'#8a6e4a',patches:true,craters:7}),
 D('pluto','PLUTO','Pluto','Pluto · the Heart World','PLUT','D9','SP 930',{type:'heart',a:'#e8cfb2',b:'#8a5c40',c:'#fff4e6',sky:['#04040c','#141434','#2e2e5e'],glow:'#ffe6cc',accent:'#b0703a',nebula:'#8a8aff'}),
 D('tauceti','TAU CETI','Tau Ceti e','Tau Ceti e · the golden world','TAUC','E12','SP 612',{type:'ocean',a:'#9fe7c8',b:'#2f7d6a',c:'#d9c48a',sky:['#0a0c04','#26300e','#5a6a1e'],glow:'#ffe88a',accent:'#2f9a7a',sun:'#ffe27a',nebula:'#c8ff7a'}),
 D('callisto','CALLISTO','Callisto','Callisto · the ancient moon','CALL','B14','SP 414',{type:'rocky',a:'#948e84',b:'#2f2b28',c:'#d9d4c8',sky:['#060608','#18161e','#36303e'],glow:'#c8c0b4',accent:'#7a6a5a',craters:18,brightCraters:true}),
 D('enceladus','ENCELADUS','Enceladus','Enceladus · Moon of Saturn','ENCE','C9','SP 819',{type:'ice',a:'#ffffff',b:'#a9c8e0',c:'#5fa8d8',stripes:true,sky:['#030812','#0c2034','#22486a'],glow:'#e6f6ff',accent:'#3a8ac8',nebula:'#a8e0ff'}),
 D('osiris','OSIRIS','Osiris','HD 209458 b · the comet planet','OSIR','E9','SP 458',{type:'gas',a:'#c9b6ff',b:'#3d2a9a',bands:['#a68aff','#d6c8ff','#7a5ae0'],tail:'#c9a6ff',sky:['#08041a','#1e0e46','#3e1e7a'],glow:'#b49aff',accent:'#6a4ae0',sun:'#fff8d8',nebula:'#a07aff'}),
 D('triton','TRITON','Triton','Triton · Moon of Neptune','TRIT','C12','SP 723',{type:'ice',a:'#ffe6e6',b:'#b08a9a',c:'#9a6a7a',sky:['#06040e','#1c1230','#3e2a5a'],glow:'#ffd8e6',accent:'#a05a7a',nebula:'#d89aff'}),
 D('gliese','GLIESE','Gliese five eight one g','Gliese 581g · the red sunset','GLIE','E58','SP 581',{type:'ocean',a:'#7be0b0',b:'#1f6a5a',c:'#b07a4a',sky:['#100406','#381018','#6e2a24'],glow:'#ff8a6a',accent:'#2a8a6a',sun:'#ff5a2a',nebula:'#ff6a5a'}),
 D('eris','ERIS','Eris','Eris · the far ice world','ERIS','D13','SP 136',{type:'rocky',a:'#f6f8ff',b:'#9aa3bd',c:'#c8cfe2',sky:['#020308','#0c1022','#1e2848'],glow:'#e6eeff',accent:'#5a6ea8',craters:6}),
 D('haumea','HAUMEA','Haumea','Haumea · the spinning egg','HAUM','D4','SP 204',{type:'rocky',a:'#ffffff',b:'#a5b3cc',c:'#d0d8e8',squash:1.55,ring:true,ringTilt:-.15,ringColor:'#c8d4ec',sky:['#03040c','#0e1430','#222e5a'],glow:'#e0ecff',accent:'#4a6ab0',craters:4}),
 D('wolf','WOLF 1061','Wolf ten sixty-one c','Wolf 1061c · the violet world','WOLF','E10','SP 106',{type:'desert',a:'#d9a3ff',b:'#4a1e7a',c:'#7a3aa8',sky:['#0a0414','#24103e','#4e1e6e'],glow:'#c88aff',accent:'#8a3ad8',sun:'#ff8a5a',nebula:'#d07aff'}),
 D('makemake','MAKEMAKE','Makemake','Makemake · the red dwarf planet','MAKE','D7','SP 407',{type:'rocky',a:'#e9ad8e',b:'#7a3e2e',c:'#b8705a',sky:['#06030a','#1c0e1e','#3e1e30'],glow:'#ffc8a8',accent:'#b0503a',craters:8}),
 D('phobos','PHOBOS','Phobos','Phobos · Moon of Mars','PHOB','A9','SP 290',{type:'rocky',a:'#bca18a',b:'#5a4636',c:'#7e6652',squash:1.3,sky:['#0c0608','#2c141a','#6a2e30'],glow:'#ffb08a',accent:'#a0603a',craters:9}),
];
