'use strict';

/* ============================================================================
   DINOSAUR ISLAND 3D — ULTRA SURVIVAL GAME
   Three.js + WebGL + Procedural Audio + LocalStorage Save System
   ============================================================================ */

(() => {
  const SAVE_KEY = 'dino_island_3d_save_v1';
  const SETTINGS_KEY = 'dino_island_3d_settings_v1';
  const ISLAND_RADIUS = 255;
  const WORLD_SIZE = 640;

  // --------------------------------------------------------------------------
  // 1. ITEM & RECIPE DEFINITIONS
  // --------------------------------------------------------------------------
  const ITEMS = {
    wood:        { id: 'wood',        name: 'Yog‘och',         icon: '🪵', cat: 'resource', desc: 'Daraxtdan olingan asosiy qurilish va yoqilg‘i materiali.' },
    stone:       { id: 'stone',       name: 'Tosh',            icon: '🪨', cat: 'resource', desc: 'Qoyalardan qazib olingan mustahkam tosh.' },
    leaves:      { id: 'leaves',      name: 'Barg',            icon: '🌿', cat: 'resource', desc: 'Tom yopish va kiyim tikish uchun palma va tropik barglar.' },
    fiber:       { id: 'fiber',       name: 'Tolalar',         icon: '🧵', cat: 'resource', desc: 'Butalardan yig‘ilgan mustahkam o‘simlik tolasi.' },
    metal:       { id: 'metal',       name: 'Metall',          icon: '⛓️', cat: 'resource', desc: 'G‘or va tog‘lardan olingan nodir temir rudasi.' },
    berries:     { id: 'berries',     name: 'Rezavorlar',      icon: '🫐', cat: 'food',     desc: 'Ochlik va biroz chanqoqni qondiradi. O‘txo‘rlarni o‘rgatishda ishlatiladi.', hunger: 12, thirst: 4, hp: 2 },
    raw_meat:    { id: 'raw_meat',    name: 'Xom go‘sht',      icon: '🥩', cat: 'food',     desc: 'Gulxanda pishirish tavsiya etiladi. Yirtqichlarni qo‘lga o‘rgatishda kerak.', hunger: 14, thirst: 0, hp: -6 },
    cooked_meat: { id: 'cooked_meat', name: 'Pishgan go‘sht',  icon: '🍖', cat: 'food',     desc: 'Mazali va to‘yimli taom. Ochlikni to‘ldiradi va jonni tiklaydi.', hunger: 42, thirst: 0, hp: 18 },
    water_flask: { id: 'water_flask', name: 'Suv idishi',      icon: '🫗', cat: 'food',     desc: 'Toza ichimlik suvi. Chanqoqlikni tez bosadi.', hunger: 0, thirst: 45, hp: 4 },

    axe:         { id: 'axe',         name: 'Bolta',           icon: '🪓', cat: 'weapon',   desc: 'Daraxt kesishda 2.5x samarali va o‘rtacha jang quroli.', dmg: 22, range: 4.2, harvestWood: 3, harvestStone: 1, cooldown: 0.45 },
    stone_tool:  { id: 'stone_tool',  name: 'Tosh qurol',      icon: '⛏️', cat: 'weapon',   desc: 'Tosh va metall qazib olishda eng samarali kirka-bolta.', dmg: 20, range: 4.2, harvestWood: 1, harvestStone: 3, cooldown: 0.45 },
    spear:       { id: 'spear',       name: 'Nayza',           icon: '🔱', cat: 'weapon',   desc: 'Uzoq masofali o‘tkir jang nayzasi. Yirtqichlarga kuchli zarba beradi.', dmg: 38, range: 5.5, harvestWood: 1, harvestStone: 1, cooldown: 0.5 },
    bow:         { id: 'bow',         name: 'Kamon',           icon: '🏹', cat: 'weapon',   desc: 'Masofadan o‘q otish quroli. Inventarda O‘q bo‘lishi kerak.', dmg: 48, range: 45, ranged: true, cooldown: 0.65 },
    arrow:       { id: 'arrow',       name: 'O‘q',             icon: '➵',  cat: 'weapon',   desc: 'Kamon uchun o‘q-dori.' },

    cloth_armor: { id: 'cloth_armor', name: 'Barg kiyim',      icon: '👕', cat: 'clothing', desc: 'Yengil himoya kiyimi (+15 Zirh).', armor: 15 },
    hide_armor:  { id: 'hide_armor',  name: 'Teri zirh',       icon: '🦺', cat: 'clothing', desc: 'Mustahkam himoya kiyimi (+35 Zirh).', armor: 35 },
    scale_armor: { id: 'scale_armor', name: 'Dinozavr zirhi',  icon: '🛡️', cat: 'clothing', desc: 'Metall va tangachalardan yasalgan kuchli zirh (+60 Zirh).', armor: 60 },

    campfire:    { id: 'campfire',    name: 'Gulxan',          icon: '🔥', cat: 'building', desc: 'Tunda yorug‘lik beradi va go‘sht pishiradi.', buildType: 'campfire' },
    wood_wall:   { id: 'wood_wall',   name: 'Yog‘och devor',   icon: '🧱', cat: 'building', desc: 'Baza atrofini himoyalovchi mustahkam devor.', buildType: 'wood_wall' },
    door:        { id: 'door',        name: 'Eshik',           icon: '🚪', cat: 'building', desc: 'E tugmasi bilan ochilib-yopiladigan yog‘och eshik.', buildType: 'door' },
    shelter:     { id: 'shelter',     name: 'Boshpana',        icon: '🛖', cat: 'building', desc: 'Yomg‘ir va tungi xavfdan himoyalovchi to‘liq yog‘och uy.', buildType: 'shelter' },
    gate:        { id: 'gate',        name: 'Darvoza',         icon: '⛩️', cat: 'building', desc: 'Dinozavrlar va o‘yinchi o‘tishi uchun katta darvoza.', buildType: 'gate' },
    tower:       { id: 'tower',       name: 'Minora',          icon: '🗼', cat: 'building', desc: 'Orolni kuzatish va kamondan otish uchun baland minora.', buildType: 'tower' },
    storage:     { id: 'storage',     name: 'Ombor',           icon: '📦', cat: 'building', desc: 'Ortiqcha resurslarni saqlash uchun 3D sandiq.', buildType: 'storage' },
  };

  const RECIPES = [
    { out: 'axe',         qty: 1, req: { wood: 3, stone: 2, fiber: 2 } },
    { out: 'stone_tool',  qty: 1, req: { wood: 2, stone: 4, fiber: 2 } },
    { out: 'spear',       qty: 1, req: { wood: 5, stone: 3, fiber: 3 } },
    { out: 'bow',         qty: 1, req: { wood: 6, fiber: 6 } },
    { out: 'arrow',       qty: 5, req: { wood: 2, stone: 1, leaves: 2 } },
    { out: 'water_flask', qty: 1, req: { leaves: 4, fiber: 3 } },
    { out: 'campfire',    qty: 1, req: { wood: 5, stone: 4 } },
    { out: 'wood_wall',   qty: 1, req: { wood: 6, fiber: 2 } },
    { out: 'door',        qty: 1, req: { wood: 5, fiber: 2 } },
    { out: 'shelter',     qty: 1, req: { wood: 12, leaves: 8, fiber: 6 } },
    { out: 'gate',        qty: 1, req: { wood: 14, stone: 6 } },
    { out: 'tower',       qty: 1, req: { wood: 16, stone: 8, fiber: 4 } },
    { out: 'storage',     qty: 1, req: { wood: 8, fiber: 3 } },
    { out: 'cloth_armor', qty: 1, req: { leaves: 8, fiber: 6 } },
    { out: 'hide_armor',  qty: 1, req: { fiber: 8, raw_meat: 3, wood: 2 } },
    { out: 'scale_armor', qty: 1, req: { metal: 6, stone: 6, fiber: 6 } },
  ];

  // --------------------------------------------------------------------------
  // 2. DINOSAUR SPECIES CATALOG (10 Required + 1 Boss)
  // --------------------------------------------------------------------------
  const DINO_SPECIES = {
    parasaurolophus: {
      name: 'Parasaurolophus', behavior: 'skittish', diet: 'herbivore', tameable: true, rideable: true, cargoSlots: 6,
      hp: 130, dmg: 8, speed: 14.5, scale: 1.1, color: 0x3b8c6e, accent: 0xe6b84c, xp: 45, meatDrop: 3,
      roarPitch: 420, aggroRange: 0, tameFood: 'berries', tamePerFeed: 34
    },
    triceratops: {
      name: 'Triceratops', behavior: 'neutral', diet: 'herbivore', tameable: true, rideable: true, cargoSlots: 10,
      hp: 250, dmg: 22, speed: 11.5, scale: 1.35, color: 0x6a7852, accent: 0xd9cbb8, xp: 80, meatDrop: 5,
      roarPitch: 190, aggroRange: 10, tameFood: 'berries', tamePerFeed: 25
    },
    stegosaurus: {
      name: 'Stegosaurus', behavior: 'neutral', diet: 'herbivore', tameable: true, rideable: true, cargoSlots: 14,
      hp: 240, dmg: 19, speed: 9.0, scale: 1.3, color: 0x4c7c48, accent: 0xc26d38, xp: 75, meatDrop: 5,
      roarPitch: 210, aggroRange: 8, tameFood: 'berries', tamePerFeed: 25
    },
    ankylosaurus: {
      name: 'Ankylosaurus', behavior: 'neutral', diet: 'herbivore', tameable: true, rideable: true, cargoSlots: 18,
      hp: 300, dmg: 24, speed: 8.2, scale: 1.15, color: 0x7a6554, accent: 0xb59c84, xp: 90, meatDrop: 4,
      roarPitch: 175, aggroRange: 8, tameFood: 'berries', tamePerFeed: 25
    },
    brachiosaurus: {
      name: 'Brachiosaurus', behavior: 'peaceful', diet: 'herbivore', tameable: false, rideable: false, cargoSlots: 0,
      hp: 650, dmg: 35, speed: 6.5, scale: 2.35, color: 0x5c7d6b, accent: 0x8fb09d, xp: 180, meatDrop: 10,
      roarPitch: 110, aggroRange: 0
    },
    dilophosaurus: {
      name: 'Dilophosaurus', behavior: 'aggressive', diet: 'carnivore', tameable: true, rideable: false, cargoSlots: 4,
      hp: 95, dmg: 13, speed: 14.0, scale: 0.85, color: 0x3f7a4d, accent: 0xf4c430, xp: 55, meatDrop: 2,
      roarPitch: 520, aggroRange: 26, tameFood: 'raw_meat', tamePerFeed: 35
    },
    velociraptor: {
      name: 'Velociraptor', behavior: 'aggressive', diet: 'carnivore', tameable: true, rideable: true, cargoSlots: 6,
      hp: 135, dmg: 17, speed: 17.5, scale: 0.95, color: 0x9b4b2a, accent: 0xe3a857, xp: 75, meatDrop: 3,
      roarPitch: 460, aggroRange: 32, tameFood: 'raw_meat', tamePerFeed: 34
    },
    spinosaurus: {
      name: 'Spinosaurus', behavior: 'aggressive', diet: 'carnivore', tameable: false, rideable: false, cargoSlots: 0,
      hp: 340, dmg: 28, speed: 12.8, scale: 1.75, color: 0x2f5e66, accent: 0xd96b43, xp: 160, meatDrop: 7,
      roarPitch: 145, aggroRange: 34, waterLoving: true
    },
    trex: {
      name: 'Tyrannosaurus Rex', behavior: 'aggressive', diet: 'carnivore', tameable: false, rideable: false, cargoSlots: 0,
      hp: 420, dmg: 34, speed: 13.5, scale: 2.0, color: 0x593a2b, accent: 0x9e3f2b, xp: 240, meatDrop: 9,
      roarPitch: 95, aggroRange: 38
    },
    pteranodon: {
      name: 'Pteranodon', behavior: 'flying', diet: 'carnivore', tameable: false, rideable: false, cargoSlots: 0,
      hp: 100, dmg: 10, speed: 18.0, scale: 1.1, color: 0x6b7c93, accent: 0xd97742, xp: 50, meatDrop: 2,
      roarPitch: 680, aggroRange: 0
    },
    boss_rex: {
      name: 'Alpha Obsidian Rex (BOSS)', behavior: 'boss', diet: 'carnivore', tameable: false, rideable: false, cargoSlots: 0,
      hp: 950, dmg: 44, speed: 13.8, scale: 2.65, color: 0x1c191f, accent: 0xff3b1f, xp: 600, meatDrop: 18,
      roarPitch: 72, aggroRange: 48
    }
  };

  // --------------------------------------------------------------------------
  // 3. MISSIONS DEFINITION
  // --------------------------------------------------------------------------
  const MISSIONS_DEF = [
    { id: 'collect_wood', title: '10 ta yog‘och yig‘ish',         target: 10, rewardText: '+50 XP, +5 Tolalar', reward: { xp: 50, items: { fiber: 5 } } },
    { id: 'find_water',   title: 'Suv topish va ichish',          target: 1,  rewardText: '+40 XP, +1 Suv idishi', reward: { xp: 40, items: { water_flask: 1 } } },
    { id: 'build_shelter',title: 'Birinchi boshpanani qurish',    target: 1,  rewardText: '+100 XP, +3 Pishgan go‘sht', reward: { xp: 100, items: { cooked_meat: 3 } } },
    { id: 'tame_dino',    title: 'Birinchi dinozavrni o‘rgatish', target: 1,  rewardText: '+120 XP, +8 Rezavor', reward: { xp: 120, items: { berries: 8 } } },
    { id: 'find_cave',    title: 'Kristall g‘orni kashf qilish',  target: 1,  rewardText: '+150 XP, +6 Metall', reward: { xp: 150, items: { metal: 6 } } },
    { id: 'enter_danger', title: 'Xavfli hududga (Vulkan) kirish',target: 1,  rewardText: '+160 XP, +10 O‘q', reward: { xp: 160, items: { arrow: 10 } } },
    { id: 'defeat_boss',  title: 'Boss Alpha Rexni yengish',      target: 1,  rewardText: '+500 XP, Dinozavr zirhi', reward: { xp: 500, items: { scale_armor: 1 } } },
  ];

  // --------------------------------------------------------------------------
  // 4. SETTINGS & GLOBAL STATE
  // --------------------------------------------------------------------------
  let settings = {
    graphics: 'medium',
    cameraMode: 'first',
    sensitivity: 1.0,
    fov: 75,
    volume: 0.7,
    mobileUI: ('ontouchstart' in window) || navigator.maxTouchPoints > 0
  };

  try {
    const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (savedSettings) settings = { ...settings, ...savedSettings };
  } catch (_) {}

  const state = {
    mode: 'menu', // 'menu' | 'playing' | 'paused' | 'inventory' | 'campfire' | 'dead'
    timeOfDay: 8.5, // 0..24 hours
    dayCount: 1,
    weather: 'clear', // 'clear' | 'rain' | 'storm'
    weatherTimer: 90,
    thunderFlash: 0,

    player: {
      pos: new THREE.Vector3(0, 5, 195), // South sandy beach spawn
      vel: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      health: 100, maxHealth: 100,
      hunger: 100, maxHunger: 100,
      thirst: 100, maxThirst: 100,
      stamina: 100, maxStamina: 100,
      level: 1, xp: 0, nextXp: 100,
      crouching: false,
      sprinting: false,
      flashlight: false,
      grounded: true,
      inWater: false,
      equippedWeapon: null,
      equippedArmor: null,
      armorRating: 0,
      attackCooldown: 0,
      swingAnim: 0,
      stepTimer: 0,
    },

    inventory: {}, // { itemId: qty }
    hotbar: [null, null, null, null, null, null, null, null],
    selectedHotbar: 0,
    selectedInvItem: null,
    activeInvTab: 'all',
    storageBox: {}, // Shared 3D storage chest inventory

    buildMode: null, // itemId being placed
    buildRotation: 0,
    buildings: [], // { id, type, x, y, z, rotY, doorOpen, mesh }
    tamedDinos: [], // references to dino entities
    mountedDino: null,
    activeStorageEntity: null,

    missions: {}, // { id: { progress, done } }
    discoveredZones: {},
    bossDefeated: false,
  };

  // --------------------------------------------------------------------------
  // 5. PROCEDURAL WEB AUDIO ENGINE
  // --------------------------------------------------------------------------
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.rainGain = null;
      this.initialized = false;
    }

    init() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = settings.volume;
      this.master.connect(this.ctx.destination);

      // Continuous filtered noise for rain/wind
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 0.7;

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0.015;
      noise.connect(filter);
      filter.connect(this.rainGain);
      this.rainGain.connect(this.master);
      noise.start();
      this.initialized = true;
    }

    setVolume(v) {
      if (this.master) this.master.gain.value = v;
    }

    setWeatherLevel(weather) {
      if (!this.rainGain || !this.ctx) return;
      const target = weather === 'storm' ? 0.24 : weather === 'rain' ? 0.14 : 0.012;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.8);
    }

    tone(freq, dur, type = 'sine', gainVal = 0.2, slideTo = null) {
      if (!this.ctx || settings.volume <= 0) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + dur);
    }

    noiseBurst(dur, filterFreq = 800, gainVal = 0.2) {
      if (!this.ctx || settings.volume <= 0) return;
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = filterFreq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(now);
    }

    play(name, extra = 1) {
      if (!this.initialized) return;
      switch (name) {
        case 'chop':
          this.tone(140, 0.1, 'triangle', 0.28, 65);
          this.noiseBurst(0.08, 1200, 0.22);
          break;
        case 'mine':
          this.tone(720, 0.08, 'square', 0.14, 340);
          this.noiseBurst(0.07, 2200, 0.2);
          break;
        case 'hit':
          this.tone(110, 0.14, 'sawtooth', 0.24, 48);
          this.noiseBurst(0.1, 700, 0.25);
          break;
        case 'bow':
          this.tone(360, 0.16, 'triangle', 0.18, 130);
          this.noiseBurst(0.1, 2600, 0.12);
          break;
        case 'step':
          this.noiseBurst(0.05, extra ? 650 : 900, 0.07);
          break;
        case 'splash':
          this.noiseBurst(0.18, 1400, 0.18);
          break;
        case 'drink':
          this.tone(340, 0.12, 'sine', 0.15, 520);
          setTimeout(() => this.tone(420, 0.12, 'sine', 0.12, 620), 110);
          break;
        case 'eat':
          this.noiseBurst(0.1, 950, 0.15);
          break;
        case 'craft':
          this.tone(440, 0.1, 'triangle', 0.16, 660);
          setTimeout(() => this.tone(660, 0.14, 'triangle', 0.16, 880), 90);
          break;
        case 'tame':
          this.tone(523, 0.15, 'sine', 0.2);
          setTimeout(() => this.tone(659, 0.15, 'sine', 0.2), 130);
          setTimeout(() => this.tone(784, 0.28, 'sine', 0.22), 260);
          break;
        case 'mission':
          this.tone(587, 0.14, 'triangle', 0.22);
          setTimeout(() => this.tone(784, 0.14, 'triangle', 0.22), 120);
          setTimeout(() => this.tone(1046, 0.32, 'triangle', 0.24), 240);
          break;
        case 'roar':
          this.tone(extra, 0.55, 'sawtooth', 0.26, extra * 0.52);
          this.noiseBurst(0.45, 550, 0.22);
          break;
        case 'thunder':
          this.tone(65, 1.1, 'sawtooth', 0.3, 32);
          this.noiseBurst(1.2, 340, 0.35);
          break;
        case 'ui':
          this.tone(620, 0.05, 'sine', 0.09);
          break;
      }
    }
  }
  const sfx = new SoundFX();

  // --------------------------------------------------------------------------
  // 6. DETERMINISTIC TERRAIN HEIGHTMAP & BIOMES
  // --------------------------------------------------------------------------
  function hash2D(ix, iz) {
    const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function valueNoise(x, z) {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uz = fz * fz * (3 - 2 * fz);
    const a = hash2D(ix, iz);
    const b = hash2D(ix + 1, iz);
    const c = hash2D(ix, iz + 1);
    const d = hash2D(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  function fbm(x, z) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    for (let i = 0; i < 4; i++) {
      val += amp * valueNoise(x * freq, z * freq);
      freq *= 2.02;
      amp *= 0.5;
    }
    return val;
  }

  function getTerrainHeight(x, z) {
    const dist = Math.hypot(x, z);
    const coastNoise = (fbm(x * 0.012 + 4.1, z * 0.012 - 2.3) - 0.5) * 42;
    const effRadius = ISLAND_RADIUS + coastNoise;
    const edgeFactor = Math.max(0, 1 - dist / effRadius);

    if (edgeFactor <= 0) {
      return -3.2 - Math.min(8, (dist - effRadius) * 0.08);
    }

    const base = fbm(x * 0.0085 + 10, z * 0.0085 + 10);
    let h = Math.pow(edgeFactor, 0.72) * (3.5 + base * 18);

    // Northern Volcano / High Mountains (Danger Zone)
    const volcanoDist = Math.hypot(x - 10, z + 145);
    if (volcanoDist < 95) {
      const m = Math.pow(1 - volcanoDist / 95, 1.55) * 32;
      h += m;
      if (volcanoDist < 16) {
        h -= (1 - volcanoDist / 16) * 8; // Crater dip
      }
    }

    // Western Ridge (Cave area)
    const caveMountainDist = Math.hypot(x + 125, z + 82);
    if (caveMountainDist < 72) {
      h += Math.pow(1 - caveMountainDist / 72, 1.5) * 20;
    }

    // Flatten Ancient Ruins Plaza (East)
    const ruinsDist = Math.hypot(x - 122, z - 24);
    if (ruinsDist < 32) {
      const t = Math.max(0, 1 - ruinsDist / 32);
      h = h * (1 - t * 0.85) + 7.2 * (t * 0.85);
    }

    // Central River winding SW to SE + Central Lake
    const riverCenterX = Math.sin(z * 0.025) * 32 - 12;
    const riverDist = Math.abs(x - riverCenterX);
    if (z > -65 && z < 215 && riverDist < 15) {
      const carve = Math.pow(1 - riverDist / 15, 1.5) * 8.5;
      h -= carve;
    }

    // Scenic Freshwater Lake (Center-East)
    const lakeDist = Math.hypot(x - 36, z - 28);
    if (lakeDist < 42) {
      h -= Math.pow(1 - lakeDist / 42, 1.4) * 10.5;
    }

    // Hidden Secret Grotto Cove (SW)
    const secretDist = Math.hypot(x + 122, z - 106);
    if (secretDist < 26) {
      const t = 1 - secretDist / 26;
      h = h * (1 - t * 0.7) + 4.5 * (t * 0.7);
    }

    return h;
  }

  function getZoneInfo(x, z, h) {
    if (Math.hypot(x + 112, z + 76) < 28) return { id: 'cave', name: 'Kristall G‘or' };
    if (Math.hypot(x - 122, z - 24) < 34) return { id: 'ruins', name: 'Qadimiy Xarobalar' };
    if (Math.hypot(x + 122, z - 106) < 28) return { id: 'secret', name: 'Yashirin Sharshara Makoni' };
    if (Math.hypot(x - 10, z + 145) < 78) return { id: 'danger', name: 'Vulkan • Xavfli Hudud' };
    if (h < 0.2) return { id: 'water', name: 'Daryo va Ko‘l Havzasi' };
    if (h < 2.6 || Math.hypot(x, z) > 195) return { id: 'beach', name: 'Qumli Plyaj' };
    if (h > 15) return { id: 'mountain', name: 'Baland Tog‘lar' };
    if (x > 25 && z > 15) return { id: 'herbivore_valley', name: 'Dinozavrlar Vodiysi' };
    return { id: 'jungle', name: 'Qalin Tropik O‘rmon' };
  }

  // --------------------------------------------------------------------------
  // 7. THREE.JS SCENE SETUP
  // --------------------------------------------------------------------------
  const container = document.getElementById('game-container');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7cc6e8);
  scene.fog = new THREE.FogExp2(0x88cbe3, 0.0036);

  const camera = new THREE.PerspectiveCamera(settings.fov, window.innerWidth / window.innerHeight, 0.15, 650);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x3b4d2b, 0.72);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
  sunLight.position.set(120, 180, 90);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 420;
  const d = 145;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0007;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Sun, Moon, Stars
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(14, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe082, fog: false })
  );
  skyGroup.add(sunOrb);

  const moonOrb = new THREE.Mesh(
    new THREE.SphereGeometry(10, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false })
  );
  skyGroup.add(moonOrb);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 450;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45;
    const r = 380;
    starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r + 20;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, transparent: true, opacity: 0, fog: false });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // --------------------------------------------------------------------------
  // 8. TERRAIN MESH & ANIMATED WATER + CLOUDS + RAIN
  // --------------------------------------------------------------------------
  const terrainSegs = 160;
  const terrainGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, terrainSegs, terrainSegs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cSand = new THREE.Color(0xe6cf93);
  const cGrass = new THREE.Color(0x3b7a37);
  const cJungle = new THREE.Color(0x27592a);
  const cRock = new THREE.Color(0x6c7378);
  const cVolcano = new THREE.Color(0x3a2d2d);
  const cMud = new THREE.Color(0x5c4f3c);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const h = getTerrainHeight(x, z);
    posAttr.setY(i, h);

    const vDist = Math.hypot(x - 10, z + 145);
    if (h < 0.2) {
      tmpCol.copy(cMud);
    } else if (vDist < 78) {
      tmpCol.copy(cVolcano).lerp(cRock, Math.min(1, vDist / 78) * 0.45);
    } else if (h < 2.6) {
      tmpCol.copy(cSand);
    } else if (h > 15.5) {
      tmpCol.copy(cRock);
    } else if (h > 9.5) {
      tmpCol.copy(cJungle);
    } else {
      const n = hash2D(Math.floor(x * 0.2), Math.floor(z * 0.2)) * 0.22;
      tmpCol.copy(cGrass).lerp(cJungle, n + (h - 2.6) * 0.05);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Animated Water Plane
  const waterGeo = new THREE.PlaneGeometry(WORLD_SIZE + 260, WORLD_SIZE + 260, 48, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const waterBasePos = Float32Array.from(waterGeo.attributes.position.array);
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x0e7490,
    emissive: 0x042f40,
    specular: 0x99e6ff,
    shininess: 90,
    transparent: true,
    opacity: 0.78
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.0;
  scene.add(waterMesh);

  // Moving Volumetric-Style Clouds
  const clouds = [];
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const puffGeo = new THREE.DodecahedronGeometry(8, 0);
  for (let i = 0; i < 24; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      m.position.set((p - 1) * 9, (p % 2) * 2.5, ((p * 7) % 5) - 2);
      m.scale.set(1.3, 0.55, 1.0);
      cg.add(m);
    }
    cg.position.set((Math.random() - 0.5) * 520, 72 + Math.random() * 24, (Math.random() - 0.5) * 520);
    cg.userData.speed = 1.6 + Math.random() * 1.8;
    cloudGroup.add(cg);
    clouds.push(cg);
  }
  scene.add(cloudGroup);

  // Rain Particle System
  const rainCount = 1200;
  const rainGeo = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 90;
    rainPositions[i * 3 + 1] = Math.random() * 45;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xa5d8ff, size: 0.35, transparent: true, opacity: 0.65 });
  const rainSystem = new THREE.Points(rainGeo, rainMat);
  rainSystem.visible = false;
  scene.add(rainSystem);

  // --------------------------------------------------------------------------
  // 9. LANDMARKS: CRYSTAL CAVE, ANCIENT RUINS, HIDDEN GROTTO, VOLCANO GLOW
  // --------------------------------------------------------------------------
  const interactables = []; // { type, name, mesh, pos, radius, prompt, action }

  function buildLandmarks() {
    // 1) Crystal Cave (NW)
    const cx = -112, cz = -76;
    const cy = getTerrainHeight(cx, cz);
    const caveGroup = new THREE.Group();
    caveGroup.position.set(cx, cy, cz);

    const rockMat = new THREE.MeshLambertMaterial({ color: 0x454a52 });
    const archParts = [
      { pos: [-7, 3.5, 0], scale: [4.5, 8, 12] },
      { pos: [7, 3.5, 0], scale: [4.5, 8, 12] },
      { pos: [0, 8.2, 0], scale: [18, 4.5, 13] },
      { pos: [0, 4.5, -7.5], scale: [18, 9, 4] }
    ];
    archParts.forEach(p => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockMat);
      m.position.set(...p.pos);
      m.scale.set(...p.scale);
      m.castShadow = true;
      m.receiveShadow = true;
      caveGroup.add(m);
    });

    const crystalMat = new THREE.MeshPhongMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8, shininess: 100 });
    for (let i = 0; i < 6; i++) {
      const crys = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.8, 5), crystalMat);
      crys.position.set((i - 2.5) * 2.1, 1.1, -3 + (i % 2) * 2);
      crys.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.25;
      caveGroup.add(crys);
    }
    const caveLight = new THREE.PointLight(0x38bdf8, 2.2, 26);
    caveLight.position.set(0, 4.5, -1);
    caveGroup.add(caveLight);
    scene.add(caveGroup);

    // 2) Ancient Ruins (East)
    const rx = 122, rz = 24;
    const ry = getTerrainHeight(rx, rz);
    const ruinsGroup = new THREE.Group();
    ruinsGroup.position.set(rx, ry, rz);
    const ruinMat = new THREE.MeshLambertMaterial({ color: 0x8f8b7e });
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, 0.8, 12), ruinMat);
    plaza.position.y = 0.2;
    plaza.receiveShadow = true;
    ruinsGroup.add(plaza);

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const hP = i % 2 === 0 ? 8.5 : 5.2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, hP, 8), ruinMat);
      pil.position.set(Math.cos(ang) * 12, hP / 2, Math.sin(ang) * 12);
      pil.castShadow = true;
      ruinsGroup.add(pil);
    }
    const obelisk = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 11, 4),
      new THREE.MeshPhongMaterial({ color: 0x1e293b, emissive: 0x10b981, emissiveIntensity: 0.45 })
    );
    obelisk.position.set(0, 5.8, 0);
    obelisk.castShadow = true;
    ruinsGroup.add(obelisk);
    const obLight = new THREE.PointLight(0x10b981, 1.8, 24);
    obLight.position.set(0, 6, 0);
    ruinsGroup.add(obLight);
    scene.add(ruinsGroup);

    // Ancient Supply Chest in Ruins
    const chestMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.1, 1.2),
      new THREE.MeshLambertMaterial({ color: 0xd97706 })
    );
    chestMesh.position.set(rx + 4, ry + 0.9, rz + 3);
    chestMesh.castShadow = true;
    scene.add(chestMesh);
    interactables.push({
      type: 'loot_chest',
      name: 'Qadimiy Xazina Sandig‘i',
      mesh: chestMesh,
      pos: chestMesh.position.clone(),
      radius: 3.5,
      used: false,
      prompt: '[E] Qadimiy xazinani ochish',
      onInteract: (obj) => {
        if (obj.used) return showToast('Bu sandiq bo‘sh.', 'bad');
        obj.used = true;
        addItem('metal', 5);
        addItem('arrow', 8);
        addItem('cooked_meat', 2);
        gainXP(60);
        sfx.play('tame');
        showToast('Xazina topildi: +5 Metall, +8 O‘q, +2 Pishgan go‘sht!', 'good');
      }
    });

    // 3) Hidden Secret Grotto / Shrine (SW)
    const sx = -122, sz = 106;
    const sy = getTerrainHeight(sx, sz);
    const shrine = new THREE.Group();
    shrine.position.set(sx, sy, sz);
    const altar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 3.2), ruinMat);
    altar.position.y = 0.7;
    shrine.add(altar);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.1, 0),
      new THREE.MeshPhongMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.75 })
    );
    gem.position.y = 2.8;
    shrine.add(gem);
    const gemLight = new THREE.PointLight(0xf59e0b, 2, 20);
    gemLight.position.y = 3;
    shrine.add(gemLight);
    scene.add(shrine);

    interactables.push({
      type: 'secret_shrine',
      name: 'Yashirin Orol Qurbongohi',
      mesh: gem,
      pos: new THREE.Vector3(sx, sy + 2.5, sz),
      radius: 4.0,
      used: false,
      prompt: '[E] Yashirin hadyani olish',
      onInteract: (obj) => {
        if (obj.used) return showToast('Qurbongoh allaqachon faollashtirilgan.', 'bad');
        obj.used = true;
        addItem('bow', 1);
        addItem('arrow', 10);
        gainXP(90);
        sfx.play('mission');
        showToast('Yashirin hadya olindi: Kamon va 10 ta O‘q!', 'good');
      }
    });

    // 4) Volcano Lava Glow (North Danger Zone)
    const vx = 10, vz = -145;
    const vy = getTerrainHeight(vx, vz);
    const lavaPool = new THREE.Mesh(
      new THREE.CircleGeometry(13, 18),
      new THREE.MeshBasicMaterial({ color: 0xff4500 })
    );
    lavaPool.rotation.x = -Math.PI / 2;
    lavaPool.position.set(vx, vy + 0.5, vz);
    scene.add(lavaPool);
    const lavaLight = new THREE.PointLight(0xff4500, 2.5, 45);
    lavaLight.position.set(vx, vy + 6, vz);
    scene.add(lavaLight);
  }
  buildLandmarks();

  // --------------------------------------------------------------------------
  // 10. HARVESTABLE RESOURCES (INSTANCED MESHES + SPATIAL GRID FOR HIGH FPS)
  // --------------------------------------------------------------------------
  const harvestables = []; // { id, kind, x, y, z, scale, rotY, hp, maxHp, alive, respawn, instIdx }
  const spatialGrid = new Map();
  const CELL_SIZE = 20;

  function gridKey(x, z) {
    return `${Math.floor(x / CELL_SIZE)},${Math.floor(z / CELL_SIZE)}`;
  }

  function addToSpatialGrid(item) {
    const k = gridKey(item.x, item.z);
    if (!spatialGrid.has(k)) spatialGrid.set(k, []);
    spatialGrid.get(k).push(item);
  }

  function queryNearbyHarvestables(x, z, radius = 14) {
    const res = [];
    const minCx = Math.floor((x - radius) / CELL_SIZE);
    const maxCx = Math.floor((x + radius) / CELL_SIZE);
    const minCz = Math.floor((z - radius) / CELL_SIZE);
    const maxCz = Math.floor((z + radius) / CELL_SIZE);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const bucket = spatialGrid.get(`${cx},${cz}`);
        if (bucket) {
          for (let i = 0; i < bucket.length; i++) res.push(bucket[i]);
        }
      }
    }
    return res;
  }

  // GPU Wind Sway Shader Patch (safe & zero CPU loop cost)
  const windUniform = { value: 0 };
  function applyWindSway(material, amplitude = 0.25) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = `uniform float uWindTime;\n` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float swayH = max(0.0, position.y);
         transformed.x += sin(uWindTime * 1.7 + position.z * 0.4) * ${amplitude.toFixed(2)} * swayH * 0.14;`
      );
    };
  }

  // Instanced Meshes
  const TREE_COUNT = 340;
  const ROCK_COUNT = 160;
  const METAL_COUNT = 55;
  const BUSH_COUNT = 180;
  const GRASS_COUNT = 900;

  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.55, 5.4, 7);
  trunkGeo.translate(0, 2.7, 0);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5c3d28 });
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, TREE_COUNT);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  const crownGeo = new THREE.ConeGeometry(2.8, 4.8, 7);
  crownGeo.translate(0, 6.2, 0);
  const crownMat = new THREE.MeshLambertMaterial({ color: 0x2a6f2e });
  applyWindSway(crownMat, 0.35);
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, TREE_COUNT);
  crownInst.castShadow = true;

  const rockGeo = new THREE.DodecahedronGeometry(1.35, 0);
  rockGeo.translate(0, 0.8, 0);
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x777e85 });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, ROCK_COUNT);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;

  const metalMat = new THREE.MeshPhongMaterial({ color: 0x5d6770, emissive: 0x78552b, emissiveIntensity: 0.25, shininess: 60 });
  const metalInst = new THREE.InstancedMesh(rockGeo, metalMat, METAL_COUNT);
  metalInst.castShadow = true;

  const bushGeo = new THREE.DodecahedronGeometry(1.05, 1);
  bushGeo.translate(0, 0.7, 0);
  const bushMat = new THREE.MeshLambertMaterial({ color: 0x3b8736 });
  applyWindSway(bushMat, 0.25);
  const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, BUSH_COUNT);
  bushInst.castShadow = true;

  const grassGeo = new THREE.ConeGeometry(0.24, 1.15, 4);
  grassGeo.translate(0, 0.55, 0);
  const grassMat = new THREE.MeshLambertMaterial({ color: 0x4ca642 });
  applyWindSway(grassMat, 0.65);
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, GRASS_COUNT);

  scene.add(trunkInst, crownInst, rockInst, metalInst, bushInst, grassInst);

  const dummyObj = new THREE.Object3D();

  function populateWorldResources() {
    let tIdx = 0, rIdx = 0, mIdx = 0, bIdx = 0, gIdx = 0;

    // Seeded pseudo-random for consistent island layout
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const pickIslandPos = (minH, maxH, nearCaveOrVolcano = false) => {
      for (let attempt = 0; attempt < 40; attempt++) {
        let x, z;
        if (nearCaveOrVolcano) {
          if (rand() < 0.5) {
            x = -112 + (rand() - 0.5) * 65;
            z = -76 + (rand() - 0.5) * 65;
          } else {
            x = 10 + (rand() - 0.5) * 110;
            z = -145 + (rand() - 0.5) * 110;
          }
        } else {
          const ang = rand() * Math.PI * 2;
          const rad = 18 + Math.sqrt(rand()) * (ISLAND_RADIUS - 30);
          x = Math.cos(ang) * rad;
          z = Math.sin(ang) * rad;
        }
        const h = getTerrainHeight(x, z);
        if (h >= minH && h <= maxH && Math.hypot(x - 122, z - 24) > 22) {
          return { x, y: h, z };
        }
      }
      return null;
    };

    // Trees
    while (tIdx < TREE_COUNT) {
      const p = pickIslandPos(1.8, 15.5);
      if (!p) break;
      const sc = 0.85 + rand() * 0.75;
      const rot = rand() * Math.PI * 2;
      dummyObj.position.set(p.x, p.y - 0.15, p.z);
      dummyObj.rotation.set(0, rot, 0);
      dummyObj.scale.set(sc, sc, sc);
      dummyObj.updateMatrix();
      trunkInst.setMatrixAt(tIdx, dummyObj.matrix);
      crownInst.setMatrixAt(tIdx, dummyObj.matrix);
      const item = { id: harvestables.length, kind: 'tree', name: 'Tropik Daraxt', x: p.x, y: p.y, z: p.z, scale: sc, rotY: rot, hp: 60, maxHp: 60, alive: true, respawn: 0, instIdx: tIdx };
      harvestables.push(item);
      addToSpatialGrid(item);
      tIdx++;
    }

    // Rocks
    while (rIdx < ROCK_COUNT) {
      const p = pickIslandPos(1.0, 26);
      if (!p) break;
      const sc = 0.85 + rand() * 0.9;
      const rot = rand() * Math.PI * 2;
      dummyObj.position.set(p.x, p.y - 0.15, p.z);
      dummyObj.rotation.set(0, rot, 0);
      dummyObj.scale.set(sc, sc * 0.8, sc);
      dummyObj.updateMatrix();
      rockInst.setMatrixAt(rIdx, dummyObj.matrix);
      const item = { id: harvestables.length, kind: 'rock', name: 'Tosh Qoya', x: p.x, y: p.y, z: p.z, scale: sc, rotY: rot, hp: 70, maxHp: 70, alive: true, respawn: 0, instIdx: rIdx };
      harvestables.push(item);
      addToSpatialGrid(item);
      rIdx++;
    }

    // Metal Nodes
    while (mIdx < METAL_COUNT) {
      const p = pickIslandPos(4.0, 28, true);
      if (!p) break;
      const sc = 0.95 + rand() * 0.65;
      const rot = rand() * Math.PI * 2;
      dummyObj.position.set(p.x, p.y - 0.1, p.z);
      dummyObj.rotation.set(0, rot, 0);
      dummyObj.scale.set(sc, sc * 0.85, sc);
      dummyObj.updateMatrix();
      metalInst.setMatrixAt(mIdx, dummyObj.matrix);
      const item = { id: harvestables.length, kind: 'metal', name: 'Metall Rudasi', x: p.x, y: p.y, z: p.z, scale: sc, rotY: rot, hp: 90, maxHp: 90, alive: true, respawn: 0, instIdx: mIdx };
      harvestables.push(item);
      addToSpatialGrid(item);
      mIdx++;
    }

    // Bushes (Berries & Fiber)
    while (bIdx < BUSH_COUNT) {
      const p = pickIslandPos(2.2, 13.0);
      if (!p) break;
      const sc = 0.8 + rand() * 0.55;
      const rot = rand() * Math.PI * 2;
      dummyObj.position.set(p.x, p.y - 0.1, p.z);
      dummyObj.rotation.set(0, rot, 0);
      dummyObj.scale.set(sc, sc * 0.85, sc);
      dummyObj.updateMatrix();
      bushInst.setMatrixAt(bIdx, dummyObj.matrix);
      const item = { id: harvestables.length, kind: 'bush', name: 'Rezavor Butasi', x: p.x, y: p.y, z: p.z, scale: sc, rotY: rot, hp: 25, maxHp: 25, alive: true, respawn: 0, instIdx: bIdx };
      harvestables.push(item);
      addToSpatialGrid(item);
      bIdx++;
    }

    // Decorative swaying grass
    while (gIdx < GRASS_COUNT) {
      const p = pickIslandPos(2.4, 13.5);
      if (!p) break;
      const sc = 0.7 + rand() * 0.8;
      dummyObj.position.set(p.x, p.y - 0.05, p.z);
      dummyObj.rotation.set(0, rand() * Math.PI * 2, 0);
      dummyObj.scale.set(sc, sc, sc);
      dummyObj.updateMatrix();
      grassInst.setMatrixAt(gIdx, dummyObj.matrix);
      gIdx++;
    }

    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    rockInst.instanceMatrix.needsUpdate = true;
    metalInst.instanceMatrix.needsUpdate = true;
    bushInst.instanceMatrix.needsUpdate = true;
    grassInst.instanceMatrix.needsUpdate = true;
  }
  populateWorldResources();

  function setHarvestableVisible(h, visible) {
    const sc = visible ? h.scale : 0;
    dummyObj.position.set(h.x, h.y - 0.15, h.z);
    dummyObj.rotation.set(0, h.rotY, 0);
    if (h.kind === 'tree') {
      dummyObj.scale.set(sc, sc, sc);
      dummyObj.updateMatrix();
      trunkInst.setMatrixAt(h.instIdx, dummyObj.matrix);
      crownInst.setMatrixAt(h.instIdx, dummyObj.matrix);
      trunkInst.instanceMatrix.needsUpdate = true;
      crownInst.instanceMatrix.needsUpdate = true;
    } else if (h.kind === 'rock') {
      dummyObj.scale.set(sc, sc * 0.8, sc);
      dummyObj.updateMatrix();
      rockInst.setMatrixAt(h.instIdx, dummyObj.matrix);
      rockInst.instanceMatrix.needsUpdate = true;
    } else if (h.kind === 'metal') {
      dummyObj.scale.set(sc, sc * 0.85, sc);
      dummyObj.updateMatrix();
      metalInst.setMatrixAt(h.instIdx, dummyObj.matrix);
      metalInst.instanceMatrix.needsUpdate = true;
    } else if (h.kind === 'bush') {
      dummyObj.scale.set(sc, sc * 0.85, sc);
      dummyObj.updateMatrix();
      bushInst.setMatrixAt(h.instIdx, dummyObj.matrix);
      bushInst.instanceMatrix.needsUpdate = true;
    }
  }

  // --------------------------------------------------------------------------
  // 11. PLAYER 3D MODEL, FIRST-PERSON HAND & FLASHLIGHT
  // --------------------------------------------------------------------------
  const playerGroup = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xd9a077 });
  const shirtMat = new THREE.MeshLambertMaterial({ color: 0x2e6f56 });
  const pantsMat = new THREE.MeshLambertMaterial({ color: 0x3b4252 });

  const pTorso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.85, 0.36), shirtMat);
  pTorso.position.y = 1.25;
  pTorso.castShadow = true;
  playerGroup.add(pTorso);

  const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
  pHead.position.y = 1.92;
  pHead.castShadow = true;
  playerGroup.add(pHead);

  const pLegL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.78, 0.28), pantsMat);
  pLegL.position.set(-0.17, 0.42, 0);
  const pLegR = pLegL.clone();
  pLegR.position.x = 0.17;
  playerGroup.add(pLegL, pLegR);

  const pArmL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), skinMat);
  pArmL.position.set(-0.48, 1.25, 0);
  const pArmR = pArmL.clone();
  pArmR.position.x = 0.48;
  playerGroup.add(pArmL, pArmR);
  scene.add(playerGroup);

  // First-person held tool viewmodel attached to camera
  const fpHandGroup = new THREE.Group();
  const fpArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.45), skinMat);
  fpArm.position.set(0.32, -0.26, -0.42);
  fpHandGroup.add(fpArm);

  const fpToolHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.14),
    new THREE.MeshLambertMaterial({ color: 0x94a3b8 })
  );
  fpToolHead.position.set(0.32, -0.17, -0.64);
  fpHandGroup.add(fpToolHead);
  camera.add(fpHandGroup);
  scene.add(camera);

  // Flashlight / Torch attached to camera
  const flashlight = new THREE.SpotLight(0xfff1c2, 0, 42, Math.PI / 4.8, 0.45, 1.2);
  flashlight.position.set(0.2, -0.1, 0);
  flashlight.target.position.set(0, -0.1, -10);
  camera.add(flashlight);
  camera.add(flashlight.target);

  // --------------------------------------------------------------------------
  // 12. PROCEDURAL ARTICULATED 3D DINOSAUR BUILDER & AI SYSTEM
  // --------------------------------------------------------------------------
  const dinosaurs = [];
  const projectiles = []; // Arrows fired by player

  function createDinosaurMesh(speciesKey) {
    const sp = DINO_SPECIES[speciesKey];
    const root = new THREE.Group();
    const matMain = new THREE.MeshLambertMaterial({ color: sp.color });
    const matAccent = new THREE.MeshLambertMaterial({ color: sp.accent });

    const isBiped = ['trex', 'boss_rex', 'raptor', 'velociraptor', 'dilophosaurus', 'spinosaurus', 'parasaurolophus'].includes(speciesKey);
    const isLongNeck = speciesKey === 'brachiosaurus';
    const isFlying = speciesKey === 'pteranodon';

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Torso
    const torsoGeo = isLongNeck
      ? new THREE.BoxGeometry(1.7, 1.5, 2.8)
      : isFlying
        ? new THREE.BoxGeometry(0.6, 0.55, 1.4)
        : new THREE.BoxGeometry(1.1, 1.0, 2.2);
    const torso = new THREE.Mesh(torsoGeo, matMain);
    torso.position.y = isBiped ? 1.55 : isLongNeck ? 2.6 : 1.15;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Neck & Head Group
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, torso.position.y + 0.35, -1.0);
    bodyPivot.add(neckPivot);

    const neckLen = isLongNeck ? 4.4 : isBiped ? 1.0 : 0.85;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.55, neckLen, 0.55), matMain);
    neck.position.set(0, neckLen * 0.42, -0.35);
    neck.rotation.x = isLongNeck ? 0.32 : 0.45;
    neck.castShadow = true;
    neckPivot.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, neckLen * 0.85, -0.65);
    neckPivot.add(headGroup);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(isBiped ? 0.72 : 0.65, 0.55, isFlying ? 1.35 : 1.15),
      matMain
    );
    head.position.z = -0.35;
    head.castShadow = true;
    headGroup.add(head);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.95), matAccent);
    jaw.position.set(0, -0.32, -0.3);
    headGroup.add(jaw);

    // Eyes (Boss gets glowing magma eyes)
    const eyeMat = speciesKey === 'boss_rex'
      ? new THREE.MeshBasicMaterial({ color: 0xff2200 })
      : new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), eyeMat);
    eyeL.position.set(-0.35, 0.12, -0.62);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.35;
    headGroup.add(eyeL, eyeR);

    // Tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, torso.position.y + 0.1, 1.05);
    bodyPivot.add(tailPivot);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.9, 6), matMain);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = 1.4;
    tail.castShadow = true;
    tailPivot.add(tail);

    // Species-specific anatomy!
    if (speciesKey === 'triceratops') {
      const frill = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 0.22), matAccent);
      frill.position.set(0, 0.45, 0.1);
      frill.rotation.x = -0.25;
      headGroup.add(frill);
      for (const sx of [-0.35, 0.35]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.95, 6), matAccent);
        horn.rotation.x = -Math.PI / 2.2;
        horn.position.set(sx, 0.22, -1.05);
        headGroup.add(horn);
      }
      const noseHorn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 6), matAccent);
      noseHorn.rotation.x = -Math.PI / 3;
      noseHorn.position.set(0, 0.15, -0.95);
      headGroup.add(noseHorn);
    } else if (speciesKey === 'stegosaurus') {
      for (let i = 0; i < 6; i++) {
        const plate = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 4), matAccent);
        plate.position.set(0, torso.position.y + 0.78, -0.8 + i * 0.38);
        bodyPivot.add(plate);
      }
    } else if (speciesKey === 'spinosaurus') {
      for (let i = 0; i < 6; i++) {
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35 - Math.abs(i - 2.5) * 0.22, 0.35), matAccent);
        spine.position.set(0, torso.position.y + 0.95, -0.8 + i * 0.36);
        bodyPivot.add(spine);
      }
    } else if (speciesKey === 'ankylosaurus') {
      const shell = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 2.3), matAccent);
      shell.position.set(0, torso.position.y + 0.5, 0);
      bodyPivot.add(shell);
      const club = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), matAccent);
      club.position.set(0, 0, 2.75);
      tailPivot.add(club);
    } else if (speciesKey === 'parasaurolophus') {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 1.1), matAccent);
      crest.position.set(0, 0.34, 0.25);
      crest.rotation.x = 0.35;
      headGroup.add(crest);
    } else if (speciesKey === 'dilophosaurus') {
      const frillL = new THREE.Mesh(new THREE.CircleGeometry(0.52, 6), matAccent);
      frillL.position.set(-0.42, 0, 0.1);
      frillL.rotation.y = Math.PI / 3;
      const frillR = frillL.clone();
      frillR.position.x = 0.42;
      frillR.rotation.y = -Math.PI / 3;
      headGroup.add(frillL, frillR);
    } else if (speciesKey === 'boss_rex') {
      for (let i = 0; i < 5; i++) {
        const spk = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 5), matAccent);
        spk.position.set(0, torso.position.y + 0.8, -0.7 + i * 0.42);
        bodyPivot.add(spk);
      }
    }

    // Legs or Wings
    const legs = [];
    let wingL = null, wingR = null;
    if (isFlying) {
      wingL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.9), matAccent);
      wingL.position.set(-1.5, torso.position.y + 0.15, -0.1);
      wingR = wingL.clone();
      wingR.position.x = 1.5;
      bodyPivot.add(wingL, wingR);
    } else if (isBiped) {
      const legGeo = new THREE.BoxGeometry(0.36, 1.35, 0.42);
      for (const sx of [-0.45, 0.45]) {
        const leg = new THREE.Mesh(legGeo, matMain);
        leg.position.set(sx, 0.68, 0.15);
        leg.castShadow = true;
        bodyPivot.add(leg);
        legs.push(leg);
      }
    } else {
      const legH = isLongNeck ? 2.2 : 1.05;
      const legGeo = new THREE.BoxGeometry(0.38, legH, 0.38);
      const offsets = [[-0.55, -0.75], [0.55, -0.75], [-0.55, 0.75], [0.55, 0.75]];
      for (const [lx, lz] of offsets) {
        const leg = new THREE.Mesh(legGeo, matMain);
        leg.position.set(lx, legH / 2, lz);
        leg.castShadow = true;
        bodyPivot.add(leg);
        legs.push(leg);
      }
    }

    root.scale.setScalar(sp.scale);
    return { root, bodyPivot, neckPivot, jaw, tailPivot, legs, wingL, wingR };
  }

  function spawnDinosaur(speciesKey, x, z, opts = {}) {
    const sp = DINO_SPECIES[speciesKey];
    const parts = createDinosaurMesh(speciesKey);
    const y = speciesKey === 'pteranodon' ? Math.max(18, getTerrainHeight(x, z) + 20) : Math.max(0.1, getTerrainHeight(x, z));
    parts.root.position.set(x, y, z);
    scene.add(parts.root);

    const dino = {
      id: opts.id || `dino_${Math.random().toString(36).slice(2, 9)}`,
      speciesKey,
      name: sp.name,
      parts,
      pos: parts.root.position,
      yaw: Math.random() * Math.PI * 2,
      hp: opts.hp ?? sp.hp,
      maxHp: sp.hp,
      alive: true,
      respawnTimer: 0,
      aiState: sp.behavior === 'flying' ? 'fly' : 'wander',
      stateTimer: 1 + Math.random() * 4,
      targetDir: Math.random() * Math.PI * 2,
      attackCooldown: 0,
      attackAnim: 0,
      animTime: Math.random() * 10,
      roarTimer: 6 + Math.random() * 14,
      tamed: !!opts.tamed,
      tameProgress: opts.tameProgress ?? 0,
      following: opts.following ?? true,
      cargo: opts.cargo || {},
      homeX: x,
      homeZ: z,
    };
    dinosaurs.push(dino);
    if (dino.tamed) state.tamedDinos.push(dino);
    return dino;
  }

  function populateDinosaurs() {
    const spawns = [
      // Herbivore Valley & Jungle
      ['parasaurolophus', -24, 130], ['parasaurolophus', 22, 115], ['parasaurolophus', 48, 82],
      ['triceratops', 55, 55], ['triceratops', -52, 65], ['triceratops', 85, 42],
      ['stegosaurus', 72, -10], ['stegosaurus', -74, 24],
      ['ankylosaurus', -86, -42], ['ankylosaurus', 98, -48],
      ['brachiosaurus', 42, -25], ['brachiosaurus', -36, 12],
      // River & Lake
      ['spinosaurus', 30, 32], ['spinosaurus', -15, 78],
      // Predators
      ['dilophosaurus', -38, 95], ['dilophosaurus', 64, 92], ['dilophosaurus', -82, 74],
      ['velociraptor', -42, -32], ['velociraptor', 52, -68], ['velociraptor', -18, -82], ['velociraptor', 76, -88],
      ['trex', -12, -108], ['trex', 58, -118],
      // Flying
      ['pteranodon', 0, 50], ['pteranodon', -60, -20], ['pteranodon', 75, 10], ['pteranodon', 10, -90],
      // Boss in Volcano Crater
      ['boss_rex', 10, -145]
    ];
    for (const [sp, x, z] of spawns) {
      spawnDinosaur(sp, x, z);
    }
  }
  populateDinosaurs();

  // --------------------------------------------------------------------------
  // 13. BUILDING PLACEMENT & GHOST PREVIEW
  // --------------------------------------------------------------------------
  function createBuildingMesh(type, isGhost = false) {
    const group = new THREE.Group();
    const woodMat = isGhost
      ? new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.7 })
      : new THREE.MeshLambertMaterial({ color: 0x7c5333 });
    const leafMat = isGhost
      ? woodMat
      : new THREE.MeshLambertMaterial({ color: 0x4b7734 });
    const stoneMat = isGhost
      ? woodMat
      : new THREE.MeshLambertMaterial({ color: 0x6b7280 });

    if (type === 'campfire') {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
        st.position.set(Math.cos(ang) * 0.75, 0.2, Math.sin(ang) * 0.75);
        group.add(st);
      }
      const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 6), woodMat);
      log1.rotation.z = Math.PI / 2.3;
      log1.position.y = 0.25;
      const log2 = log1.clone();
      log2.rotation.y = Math.PI / 2;
      group.add(log1, log2);
      if (!isGhost) {
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, 1.15, 6),
          new THREE.MeshBasicMaterial({ color: 0xff7b00 })
        );
        flame.position.y = 0.75;
        flame.name = 'flame';
        group.add(flame);
        const light = new THREE.PointLight(0xff8c24, 2.4, 22);
        light.position.y = 1.4;
        group.add(light);
      }
    } else if (type === 'wood_wall') {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.45), woodMat);
      wall.position.y = 1.6;
      wall.castShadow = !isGhost;
      wall.receiveShadow = !isGhost;
      group.add(wall);
    } else if (type === 'door') {
      const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.2, 0.45), woodMat);
      frameL.position.set(-1.75, 1.6, 0);
      const frameR = frameL.clone();
      frameR.position.x = 1.75;
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 0.45), woodMat);
      top.position.set(0, 2.9, 0);
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.6, 0.22), isGhost ? woodMat : new THREE.MeshLambertMaterial({ color: 0x54361d }));
      doorLeaf.position.set(1.35, 1.3, 0);
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-1.35, 0, 0);
      doorPivot.add(doorLeaf);
      doorPivot.name = 'doorPivot';
      group.add(frameL, frameR, top, doorPivot);
    } else if (type === 'gate') {
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 0.9), stoneMat);
      postL.position.set(-3.2, 2.6, 0);
      const postR = postL.clone();
      postR.position.x = 3.2;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.0, 0.9), woodMat);
      lintel.position.set(0, 5.0, 0);
      const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.4, 0.28), woodMat);
      gateLeaf.position.set(2.75, 2.2, 0);
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-2.75, 0, 0);
      doorPivot.add(gateLeaf);
      doorPivot.name = 'doorPivot';
      group.add(postL, postR, lintel, doorPivot);
    } else if (type === 'shelter') {
      const floor = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.3, 5.8), woodMat);
      floor.position.y = 0.15;
      const wallBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.3), woodMat);
      wallBack.position.set(0, 1.75, -2.7);
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.2, 5.6), woodMat);
      wallL.position.set(-2.7, 1.75, 0);
      const wallR = wallL.clone();
      wallR.position.x = 2.7;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4), leafMat);
      roof.position.y = 4.4;
      roof.rotation.y = Math.PI / 4;
      group.add(floor, wallBack, wallL, wallR, roof);
    } else if (type === 'tower') {
      for (const [px, pz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 7.5, 0.38), woodMat);
        post.position.set(px, 3.75, pz);
        group.add(post);
      }
      const plat = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.35, 4.0), woodMat);
      plat.position.y = 5.4;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), leafMat);
      roof.position.y = 8.2;
      roof.rotation.y = Math.PI / 4;
      group.add(plat, roof);
    } else if (type === 'storage') {
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 1.15), woodMat);
      chest.position.y = 0.52;
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 1.2), stoneMat);
      band.position.y = 0.72;
      group.add(chest, band);
    }
    return group;
  }

  let buildGhost = null;
  function startBuildMode(itemId) {
    if (!ITEMS[itemId] || !ITEMS[itemId].buildType) return;
    if ((state.inventory[itemId] || 0) <= 0) {
      return showToast('Bu qurilish buyumi inventarda yetarli emas!', 'bad');
    }
    cancelBuildMode();
    state.buildMode = itemId;
    state.buildRotation = 0;
    buildGhost = createBuildingMesh(ITEMS[itemId].buildType, true);
    scene.add(buildGhost);
    document.getElementById('build-banner-text').textContent = `Qurilish: ${ITEMS[itemId].name} (Chap tugma: Qurish • R: Aylantirish)`;
    document.getElementById('build-banner').classList.remove('hidden');
    if (state.mode === 'inventory') closeModals();
  }

  function cancelBuildMode() {
    state.buildMode = null;
    if (buildGhost) {
      scene.remove(buildGhost);
      buildGhost = null;
    }
    document.getElementById('build-banner').classList.add('hidden');
  }

  function placeBuildingRecord(bData) {
    const mesh = createBuildingMesh(bData.type, false);
    mesh.position.set(bData.x, bData.y, bData.z);
    mesh.rotation.y = bData.rotY || 0;
    scene.add(mesh);
    if ((bData.type === 'door' || bData.type === 'gate') && bData.doorOpen) {
      const piv = mesh.getObjectByName('doorPivot');
      if (piv) piv.rotation.y = Math.PI / 2;
    }
    const rec = { ...bData, mesh };
    state.buildings.push(rec);
    return rec;
  }

  function tryPlaceCurrentBuilding() {
    if (!state.buildMode || !buildGhost) return;
    const itemId = state.buildMode;
    if ((state.inventory[itemId] || 0) <= 0) {
      cancelBuildMode();
      return;
    }
    const pos = buildGhost.position;
    if (pos.y < 0.2) {
      showToast('Suv ustiga bino qurib bo‘lmaydi!', 'bad');
      return;
    }
    removeItem(itemId, 1);
    placeBuildingRecord({
      id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: ITEMS[itemId].buildType,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      rotY: state.buildRotation,
      doorOpen: false
    });
    sfx.play('craft');
    gainXP(25);
    showToast(`${ITEMS[itemId].name} qurildi!`, 'good');
    if (itemId === 'shelter') progressMission('build_shelter', 1);
    if ((state.inventory[itemId] || 0) <= 0) cancelBuildMode();
  }

  // --------------------------------------------------------------------------
  // 14. INVENTORY, CRAFTING, MISSIONS & REWARDS
  // --------------------------------------------------------------------------
  function addItem(itemId, qty = 1) {
    if (!ITEMS[itemId] || qty <= 0) return;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + qty;
    // Auto-place into an empty hotbar slot if useful
    if (!state.hotbar.includes(itemId) && ['weapon', 'food', 'building'].includes(ITEMS[itemId].cat)) {
      const emptyIdx = state.hotbar.indexOf(null);
      if (emptyIdx !== -1) state.hotbar[emptyIdx] = itemId;
    }
    if (itemId === 'wood') progressMission('collect_wood', qty);
    updateHotbarUI();
    if (state.mode === 'inventory') renderInventoryUI();
  }

  function removeItem(itemId, qty = 1) {
    const cur = state.inventory[itemId] || 0;
    if (cur < qty) return false;
    state.inventory[itemId] = cur - qty;
    if (state.inventory[itemId] <= 0) {
      delete state.inventory[itemId];
      state.hotbar = state.hotbar.map(h => (h === itemId ? null : h));
      if (state.player.equippedWeapon === itemId) state.player.equippedWeapon = null;
    }
    updateHotbarUI();
    if (state.mode === 'inventory') renderInventoryUI();
    return true;
  }

  function gainXP(amount) {
    state.player.xp += amount;
    while (state.player.xp >= state.player.nextXp) {
      state.player.xp -= state.player.nextXp;
      state.player.level += 1;
      state.player.nextXp = Math.round(state.player.nextXp * 1.35);
      state.player.maxHealth += 10;
      state.player.health = state.player.maxHealth;
      showToast(`🎉 Daraja oshdi! Yangi daraja: ${state.player.level} (+10 Max Jon)`, 'good');
    }
  }

  function initMissions() {
    for (const m of MISSIONS_DEF) {
      if (!state.missions[m.id]) state.missions[m.id] = { progress: 0, done: false };
    }
  }

  function progressMission(id, delta = 1, setAbsolute = false) {
    const def = MISSIONS_DEF.find(m => m.id === id);
    const st = state.missions[id];
    if (!def || !st || st.done) return;
    st.progress = setAbsolute ? Math.max(st.progress, delta) : st.progress + delta;
    if (st.progress >= def.target) {
      st.progress = def.target;
      st.done = true;
      gainXP(def.reward.xp);
      for (const [k, v] of Object.entries(def.reward.items || {})) addItem(k, v);
      sfx.play('mission');
      showToast(`🏆 Missiya bajarildi: ${def.title}! Mukofot: ${def.rewardText}`, 'good');
    }
    renderMissionsUI();
  }

  function craftRecipe(recipe) {
    for (const [reqId, reqQty] of Object.entries(recipe.req)) {
      if ((state.inventory[reqId] || 0) < reqQty) {
        return showToast('Kerakli resurslar yetarli emas!', 'bad');
      }
    }
    for (const [reqId, reqQty] of Object.entries(recipe.req)) {
      removeItem(reqId, reqQty);
    }
    addItem(recipe.out, recipe.qty);
    gainXP(15);
    sfx.play('craft');
    showToast(`Yasaldi: ${ITEMS[recipe.out].name} x${recipe.qty}`, 'good');
    renderInventoryUI();
  }

  function useItem(itemId) {
    const item = ITEMS[itemId];
    if (!item || (state.inventory[itemId] || 0) <= 0) return;

    if (item.cat === 'food') {
      if (itemId === 'water_flask') {
        if (state.player.thirst >= 99) return showToast('Chanqoqingiz to‘la.', 'bad');
        removeItem(itemId, 1);
        state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + item.thirst);
        state.player.health = Math.min(state.player.maxHealth, state.player.health + item.hp);
        sfx.play('drink');
        showToast('Suv ichildi (+45 Chanqoq)', 'good');
      } else {
        removeItem(itemId, 1);
        state.player.hunger = Math.min(state.player.maxHunger, state.player.hunger + item.hunger);
        state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + (item.thirst || 0));
        state.player.health = Math.max(1, Math.min(state.player.maxHealth, state.player.health + (item.hp || 0)));
        sfx.play('eat');
        showToast(`${item.name} yeyildi!`, 'good');
      }
    } else if (item.cat === 'weapon') {
      if (itemId === 'arrow') return showToast('O‘qlar Kamon bilan avtomatik otiladi.', 'good');
      state.player.equippedWeapon = itemId;
      sfx.play('ui');
      showToast(`Qo‘lga olindi: ${item.name}`, 'good');
    } else if (item.cat === 'clothing') {
      state.player.equippedArmor = itemId;
      state.player.armorRating = item.armor;
      shirtMat.color.setHex(itemId === 'scale_armor' ? 0x1e293b : itemId === 'hide_armor' ? 0x8b5a2b : 0x4d7c0f);
      sfx.play('craft');
      showToast(`Kiyildi: ${item.name} (+${item.armor} Himoya)`, 'good');
    } else if (item.cat === 'building') {
      startBuildMode(itemId);
    }
    if (state.mode === 'inventory') renderInventoryUI();
  }

  // --------------------------------------------------------------------------
  // 15. INPUT HANDLING (KEYBOARD, MOUSE, POINTER LOCK & MOBILE TOUCH)
  // --------------------------------------------------------------------------
  const keys = {};
  const touchInput = { moveX: 0, moveY: 0, sprinting: false };

  function requestLockIfDesktop() {
    if (!settings.mobileUI && state.mode === 'playing' && document.pointerLockElement !== renderer.domElement) {
      renderer.domElement.requestPointerLock?.();
    }
  }

  document.addEventListener('keydown', (e) => {
    const code = e.code;
    keys[code] = true;

    if (code === 'Escape') {
      e.preventDefault();
      if (state.mode === 'inventory' || state.mode === 'campfire') {
        closeModals();
      } else if (state.mode === 'playing') {
        if (state.buildMode) cancelBuildMode();
        else pauseGame();
      } else if (state.mode === 'paused') {
        resumeGame();
      }
      return;
    }

    if (code === 'Tab' && (state.mode === 'playing' || state.mode === 'inventory')) {
      e.preventDefault();
      if (state.mode === 'playing') openInventory();
      else closeModals();
      return;
    }

    if (state.mode !== 'playing') return;

    if (code === 'KeyE') {
      e.preventDefault();
      handleInteract();
    } else if (code === 'KeyF') {
      state.player.flashlight = !state.player.flashlight;
      sfx.play('ui');
      updateHUD();
    } else if (code === 'KeyC') {
      state.player.crouching = !state.player.crouching;
      updateHUD();
    } else if (code === 'KeyV') {
      settings.cameraMode = settings.cameraMode === 'first' ? 'third' : 'first';
      document.getElementById('setting-camera-mode').value = settings.cameraMode;
      saveSettings();
      updateHUD();
    } else if (code === 'KeyB') {
      if (state.buildMode) cancelBuildMode();
      else openInventory('building');
    } else if (code === 'KeyR' && state.buildMode) {
      state.buildRotation += Math.PI / 4;
    } else if (code.startsWith('Digit')) {
      const idx = parseInt(code.replace('Digit', ''), 10) - 1;
      if (idx >= 0 && idx < 8) selectHotbarSlot(idx);
    }
  });

  document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  let mouseDragging = false;
  renderer.domElement.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    sfx.init();
    if (e.button === 0) {
      if (document.pointerLockElement !== renderer.domElement && !settings.mobileUI) {
        requestLockIfDesktop();
        mouseDragging = true;
        return;
      }
      if (state.buildMode) tryPlaceCurrentBuilding();
      else performPrimaryAction();
    } else if (e.button === 2) {
      if (state.buildMode) cancelBuildMode();
    }
  });
  window.addEventListener('mouseup', () => { mouseDragging = false; });
  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('mousemove', (e) => {
    if (state.mode !== 'playing') return;
    if (document.pointerLockElement === renderer.domElement || mouseDragging) {
      const sens = 0.0022 * settings.sensitivity;
      state.player.yaw -= e.movementX * sens;
      state.player.pitch = Math.max(-1.35, Math.min(1.35, state.player.pitch - e.movementY * sens));
    }
  });

  function selectHotbarSlot(idx) {
    state.selectedHotbar = idx;
    const itemId = state.hotbar[idx];
    if (itemId && ITEMS[itemId]) {
      if (ITEMS[itemId].cat === 'weapon' && itemId !== 'arrow') {
        state.player.equippedWeapon = itemId;
        cancelBuildMode();
      } else if (ITEMS[itemId].cat === 'building') {
        startBuildMode(itemId);
      } else if (ITEMS[itemId].cat === 'food') {
        useItem(itemId);
      }
    } else {
      cancelBuildMode();
    }
    updateHotbarUI();
  }

  // Mobile Virtual Joystick & Touch Look
  function setupMobileControls() {
    const joyZone = document.getElementById('joystick-zone');
    const stick = document.getElementById('joystick-stick');
    let joyTouchId = null;
    const center = { x: 62, y: 62 };

    joyZone.addEventListener('touchstart', (e) => {
      sfx.init();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateJoy(t);
    }, { passive: true });

    joyZone.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) updateJoy(t);
      }
    }, { passive: true });

    const resetJoy = () => {
      joyTouchId = null;
      touchInput.moveX = 0;
      touchInput.moveY = 0;
      stick.style.left = '34px';
      stick.style.top = '34px';
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);

    function updateJoy(t) {
      const rect = joyZone.getBoundingClientRect();
      let dx = t.clientX - (rect.left + center.x);
      let dy = t.clientY - (rect.top + center.y);
      const dist = Math.hypot(dx, dy);
      const maxD = 42;
      if (dist > maxD) {
        dx = (dx / dist) * maxD;
        dy = (dy / dist) * maxD;
      }
      stick.style.left = `${34 + dx}px`;
      stick.style.top = `${34 + dy}px`;
      touchInput.moveX = dx / maxD;
      touchInput.moveY = dy / maxD;
    }

    const lookZone = document.getElementById('touch-look-zone');
    let lookTouchId = null;
    let lastLook = { x: 0, y: 0 };
    lookZone.addEventListener('touchstart', (e) => {
      sfx.init();
      const t = e.changedTouches[0];
      lookTouchId = t.identifier;
      lastLook = { x: t.clientX, y: t.clientY };
    }, { passive: true });

    lookZone.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === lookTouchId) {
          const dx = t.clientX - lastLook.x;
          const dy = t.clientY - lastLook.y;
          lastLook = { x: t.clientX, y: t.clientY };
          const sens = 0.005 * settings.sensitivity;
          state.player.yaw -= dx * sens;
          state.player.pitch = Math.max(-1.35, Math.min(1.35, state.player.pitch - dy * sens));
        }
      }
    }, { passive: true });

    document.getElementById('mob-attack').addEventListener('click', () => {
      if (state.buildMode) tryPlaceCurrentBuilding();
      else performPrimaryAction();
    });
    document.getElementById('mob-interact').addEventListener('click', handleInteract);
    document.getElementById('mob-jump').addEventListener('click', () => triggerJump());
    document.getElementById('mob-sprint').addEventListener('click', () => {
      touchInput.sprinting = !touchInput.sprinting;
    });
    document.getElementById('mob-crouch').addEventListener('click', () => {
      state.player.crouching = !state.player.crouching;
      updateHUD();
    });
    document.getElementById('mob-light').addEventListener('click', () => {
      state.player.flashlight = !state.player.flashlight;
      updateHUD();
    });
  }
  setupMobileControls();

  // --------------------------------------------------------------------------
  // 16. COMBAT, HARVESTING, INTERACTION & TAMING
  // --------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();

  function getAimDirection() {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyEuler(new THREE.Euler(state.player.pitch, state.player.yaw, 0, 'YXZ'));
    return dir.normalize();
  }

  function findLookTarget(maxDist = 6.5) {
    const eyePos = camera.position.clone();
    const dir = getAimDirection();

    // 1) Check dinosaurs
    let bestDino = null;
    let bestDinoDist = maxDist;
    for (const d of dinosaurs) {
      if (!d.alive) continue;
      const center = d.pos.clone().add(new THREE.Vector3(0, 1.4 * DINO_SPECIES[d.speciesKey].scale, 0));
      const toDino = center.clone().sub(eyePos);
      const dist = toDino.length();
      if (dist > maxDist) continue;
      const dot = toDino.normalize().dot(dir);
      if (dot > 0.86 && dist < bestDinoDist) {
        bestDinoDist = dist;
        bestDino = d;
      }
    }
    if (bestDino) return { kind: 'dino', entity: bestDino, dist: bestDinoDist };

    // 2) Check buildings & landmarks
    for (const inter of interactables) {
      const dist = inter.pos.distanceTo(state.player.pos);
      if (dist <= inter.radius + 1.5) return { kind: 'interactable', entity: inter, dist };
    }
    for (const b of state.buildings) {
      const bPos = new THREE.Vector3(b.x, b.y + 1.2, b.z);
      const dist = bPos.distanceTo(state.player.pos);
      if (dist <= 4.5) return { kind: 'building', entity: b, dist };
    }

    // 3) Check nearby harvestables
    let bestHarv = null;
    let bestHarvDist = 5.4;
    const nearby = queryNearbyHarvestables(state.player.pos.x, state.player.pos.z, 8);
    for (const h of nearby) {
      if (!h.alive) continue;
      const hPos = new THREE.Vector3(h.x, h.y + 1.4, h.z);
      const toH = hPos.clone().sub(eyePos);
      const dist = toH.length();
      if (dist > 5.4) continue;
      const dot = toH.normalize().dot(dir);
      if (dot > 0.82 && dist < bestHarvDist) {
        bestHarvDist = dist;
        bestHarv = h;
      }
    }
    if (bestHarv) return { kind: 'harvestable', entity: bestHarv, dist: bestHarvDist };

    return null;
  }

  function performPrimaryAction() {
    if (state.player.attackCooldown > 0) return;

    // Riding a tamed dino: Dino Attack!
    if (state.mountedDino) {
      const mount = state.mountedDino;
      const sp = DINO_SPECIES[mount.speciesKey];
      state.player.attackCooldown = 0.65;
      mount.attackAnim = 0.35;
      sfx.play('roar', sp.roarPitch);
      for (const other of dinosaurs) {
        if (!other.alive || other === mount || other.tamed) continue;
        if (other.pos.distanceTo(mount.pos) < 6.0 * sp.scale) {
          damageDinosaur(other, sp.dmg * 1.4);
        }
      }
      return;
    }

    const wId = state.player.equippedWeapon;
    const weapon = wId ? ITEMS[wId] : null;
    state.player.attackCooldown = weapon ? weapon.cooldown : 0.42;
    state.player.swingAnim = 0.28;

    // Ranged Bow Attack
    if (weapon && weapon.ranged) {
      if ((state.inventory.arrow || 0) <= 0) {
        return showToast('O‘q tugagan! Inventarda O‘q yasang.', 'bad');
      }
      removeItem('arrow', 1);
      sfx.play('bow');
      const arrowMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      arrowMesh.rotation.x = Math.PI / 2;
      const group = new THREE.Group();
      group.add(arrowMesh);
      const dir = getAimDirection();
      group.position.copy(camera.position).addScaledVector(dir, 1.0);
      group.lookAt(group.position.clone().add(dir));
      scene.add(group);
      projectiles.push({
        mesh: group,
        vel: dir.multiplyScalar(58),
        dmg: weapon.dmg,
        life: 3.0
      });
      return;
    }

    const hitRange = weapon ? weapon.range : 3.8;
    const hitDmg = weapon ? weapon.dmg : 12;
    const target = findLookTarget(hitRange);

    if (!target) {
      sfx.play('step', false);
      return;
    }

    if (target.kind === 'dino') {
      if (target.entity.tamed) {
        return showToast('O‘zingizning o‘rgatilgan dinozavringizga hujum qilolmaysiz!', 'bad');
      }
      damageDinosaur(target.entity, hitDmg);
    } else if (target.kind === 'harvestable') {
      harvestResource(target.entity, weapon);
    }
  }

  function harvestResource(h, weapon) {
    const woodMul = weapon?.harvestWood || 1;
    const stoneMul = weapon?.harvestStone || 1;
    const dmg = h.kind === 'tree' ? 20 * woodMul : h.kind === 'bush' ? 25 : 22 * stoneMul;
    h.hp -= dmg;

    if (h.kind === 'tree') {
      sfx.play('chop');
      addItem('wood', 1 * woodMul);
      if (Math.random() < 0.65) addItem('leaves', 1);
    } else if (h.kind === 'rock') {
      sfx.play('mine');
      addItem('stone', 1 * stoneMul);
    } else if (h.kind === 'metal') {
      sfx.play('mine');
      addItem('metal', 1 * Math.max(1, Math.floor(stoneMul * 0.7)));
      addItem('stone', 1);
    } else if (h.kind === 'bush') {
      sfx.play('eat');
      addItem('berries', 2);
      addItem('fiber', 2);
    }

    if (h.hp <= 0) {
      h.alive = false;
      h.respawn = 45; // Respawns after 45s
      setHarvestableVisible(h, false);
      gainXP(10);
      if (h.kind === 'tree') addItem('wood', 2);
      else if (h.kind === 'rock') addItem('stone', 2);
      else if (h.kind === 'metal') addItem('metal', 2);
    }
  }

  function damageDinosaur(dino, dmg) {
    const sp = DINO_SPECIES[dino.speciesKey];
    dino.hp -= dmg;
    sfx.play('hit');

    if (sp.behavior === 'neutral' || sp.behavior === 'aggressive' || sp.behavior === 'boss') {
      dino.aiState = 'chase';
      dino.stateTimer = 14;
    } else if (sp.behavior === 'skittish' || sp.behavior === 'peaceful') {
      dino.aiState = 'flee';
      dino.stateTimer = 8;
    }

    if (dino.hp <= 0) {
      dino.hp = 0;
      dino.alive = false;
      dino.parts.root.visible = false;
      dino.respawnTimer = dino.speciesKey === 'boss_rex' ? 999999 : 60;
      sfx.play('roar', sp.roarPitch * 0.75);
      addItem('raw_meat', sp.meatDrop);
      gainXP(sp.xp);
      showToast(`${dino.name} mag‘lub etildi! +${sp.meatDrop} Xom go‘sht, +${sp.xp} XP`, 'good');
      if (dino.speciesKey === 'boss_rex') {
        state.bossDefeated = true;
        progressMission('defeat_boss', 1);
      }
    }
  }

  function handleInteract() {
    // If currently riding a dino, dismount!
    if (state.mountedDino) {
      dismountDino();
      return;
    }

    const target = findLookTarget(6.0);
    if (target) {
      if (target.kind === 'interactable') {
        target.entity.onInteract(target.entity);
        return;
      }

      if (target.kind === 'building') {
        const b = target.entity;
        if (b.type === 'campfire') {
          openCampfireModal();
          return;
        }
        if (b.type === 'storage') {
          openInventory('all', true);
          return;
        }
        if (b.type === 'door' || b.type === 'gate') {
          b.doorOpen = !b.doorOpen;
          const piv = b.mesh.getObjectByName('doorPivot');
          if (piv) piv.rotation.y = b.doorOpen ? Math.PI / 2 : 0;
          sfx.play('ui');
          return;
        }
      }

      if (target.kind === 'dino') {
        const dino = target.entity;
        const sp = DINO_SPECIES[dino.speciesKey];
        if (dino.tamed) {
          if (sp.rideable) {
            mountDino(dino);
          } else {
            dino.following = !dino.following;
            showToast(`${dino.name}: ${dino.following ? 'Ergashmoqda' : 'Joyida turibdi'}`, 'good');
          }
          return;
        }

        // Taming wild dino!
        if (!sp.tameable) {
          return showToast(`${dino.name} ni qo‘lga o‘rgatib bo‘lmaydi!`, 'bad');
        }
        if (sp.diet === 'carnivore' && dino.hp > dino.maxHp * 0.55) {
          return showToast(`${dino.name} juda kuchli! Avval uni biroz holsizlantiring (<55% HP).`, 'bad');
        }
        const foodId = sp.tameFood;
        if ((state.inventory[foodId] || 0) <= 0) {
          return showToast(`Qo‘lga o‘rgatish uchun ${ITEMS[foodId].name} kerak!`, 'bad');
        }
        removeItem(foodId, 1);
        dino.tameProgress = Math.min(100, dino.tameProgress + sp.tamePerFeed);
        dino.aiState = 'wander'; // Calmed down
        sfx.play('eat');
        if (dino.tameProgress >= 100) {
          dino.tamed = true;
          dino.following = true;
          dino.hp = dino.maxHp;
          state.tamedDinos.push(dino);
          sfx.play('tame');
          gainXP(100);
          progressMission('tame_dino', 1);
          showToast(`🎉 ${dino.name} qo‘lga o‘rgatildi! Minish uchun [E], yuk tashish uchun [TAB] bosing.`, 'good');
          updateTamedUI();
        } else {
          showToast(`${dino.name} tinchlantirildi (${Math.round(dino.tameProgress)}%)`, 'good');
        }
        return;
      }

      if (target.kind === 'harvestable' && target.entity.kind === 'bush') {
        harvestResource(target.entity, null);
        return;
      }
    }

    // Drink from nearby river/lake/water!
    const px = state.player.pos.x;
    const pz = state.player.pos.z;
    const terrainY = getTerrainHeight(px, pz);
    if (terrainY < 0.7) {
      state.player.thirst = Math.min(state.player.maxThirst, state.player.thirst + 40);
      sfx.play('drink');
      progressMission('find_water', 1);
      showToast('Toza suv ichildi! (+40 Chanqoq)', 'good');
      return;
    }

    // Ground quick-forage if looking down at ground
    if (state.player.pitch < -0.45 && terrainY > 1.2) {
      addItem(Math.random() < 0.5 ? 'stone' : 'fiber', 1);
      sfx.play('step', false);
      showToast('Yerdan mayda resurs olindi (+1)', 'good');
    }
  }

  function mountDino(dino) {
    state.mountedDino = dino;
    state.player.crouching = false;
    document.getElementById('mount-banner-text').textContent = `🦕 Minilgan: ${dino.name}`;
    document.getElementById('mount-banner').classList.remove('hidden');
    sfx.play('roar', DINO_SPECIES[dino.speciesKey].roarPitch);
    showToast(`${dino.name} ustiga mindingiz! Tushish uchun [E] bosing.`, 'good');
  }

  function dismountDino() {
    if (!state.mountedDino) return;
    state.player.pos.copy(state.mountedDino.pos).add(new THREE.Vector3(2.2, 0.5, 0));
    state.mountedDino = null;
    document.getElementById('mount-banner').classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 17. SIMULATION UPDATES (PLAYER, DINOS, WEATHER, DAY/NIGHT)
  // --------------------------------------------------------------------------
  function triggerJump() {
    if (state.mountedDino) {
      // Small dino hop
      return;
    }
    if (state.player.grounded && state.player.stamina >= 8) {
      state.player.vel.y = 9.4;
      state.player.grounded = false;
      state.player.stamina = Math.max(0, state.player.stamina - 8);
    }
  }

  function updatePlayer(dt) {
    const p = state.player;
    p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    p.swingAnim = Math.max(0, p.swingAnim - dt);

    // Survival Decay
    p.hunger = Math.max(0, p.hunger - dt * (p.sprinting ? 0.55 : 0.28));
    p.thirst = Math.max(0, p.thirst - dt * (p.sprinting ? 0.72 : 0.36));
    if (p.hunger <= 0 || p.thirst <= 0) {
      p.health -= dt * 2.8;
    } else if (p.hunger > 60 && p.thirst > 60 && p.health < p.maxHealth) {
      p.health = Math.min(p.maxHealth, p.health + dt * 0.7);
    }

    if (p.health <= 0) {
      handlePlayerDeath('Sog‘lig‘ingiz tugadi.');
      return;
    }

    // Input Vector
    let moveF = 0, moveR = 0;
    if (keys['KeyW'] || keys['ArrowUp']) moveF += 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveF -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveR += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveR -= 1;
    moveF -= touchInput.moveY;
    moveR += touchInput.moveX;

    const moving = Math.hypot(moveF, moveR) > 0.08;
    const wantsSprint = (keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.sprinting) && moving && !p.crouching;

    if (wantsSprint && p.stamina > 2) {
      p.sprinting = true;
      p.stamina = Math.max(0, p.stamina - dt * 16);
    } else {
      p.sprinting = false;
      p.stamina = Math.min(p.maxStamina, p.stamina + dt * (moving ? 9 : 16));
    }

    if (keys['Space']) triggerJump();

    // Movement Direction in XZ
    const forward = new THREE.Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw));
    const right = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
    const moveVec = new THREE.Vector3()
      .addScaledVector(forward, moveF)
      .addScaledVector(right, moveR);
    if (moveVec.lengthSq() > 1) moveVec.normalize();

    if (state.mountedDino) {
      const mount = state.mountedDino;
      const sp = DINO_SPECIES[mount.speciesKey];
      const mSpeed = sp.speed * (p.sprinting ? 1.38 : 0.92);
      mount.pos.x += moveVec.x * mSpeed * dt;
      mount.pos.z += moveVec.z * mSpeed * dt;
      mount.pos.x = Math.max(-290, Math.min(290, mount.pos.x));
      mount.pos.z = Math.max(-290, Math.min(290, mount.pos.z));
      mount.pos.y = Math.max(-0.4, getTerrainHeight(mount.pos.x, mount.pos.z));
      if (moving) {
        mount.yaw = Math.atan2(-moveVec.x, -moveVec.z);
        mount.animTime += dt * (p.sprinting ? 12 : 7);
      }
      mount.parts.root.rotation.y = mount.yaw;
      p.pos.copy(mount.pos).add(new THREE.Vector3(0, 1.9 * sp.scale, 0));
      p.inWater = mount.pos.y < 0.05;
    } else {
      let speed = p.crouching ? 4.4 : p.sprinting ? 12.2 : 7.6;
      const groundH = getTerrainHeight(p.pos.x, p.pos.z);
      p.inWater = p.pos.y < 0.05;
      if (p.inWater) speed *= 0.68;

      p.pos.x += moveVec.x * speed * dt;
      p.pos.z += moveVec.z * speed * dt;
      p.pos.x = Math.max(-295, Math.min(295, p.pos.x));
      p.pos.z = Math.max(-295, Math.min(295, p.pos.z));

      // Gravity & Ground clamp
      const newGroundH = getTerrainHeight(p.pos.x, p.pos.z);
      const minSurface = Math.max(-1.6, newGroundH);
      p.vel.y -= 24 * dt;
      p.pos.y += p.vel.y * dt;

      if (p.pos.y <= minSurface) {
        p.pos.y = minSurface;
        p.vel.y = 0;
        p.grounded = true;
      }

      // Footsteps
      if (moving && p.grounded) {
        p.stepTimer -= dt * (p.sprinting ? 1.6 : 1.0);
        if (p.stepTimer <= 0) {
          p.stepTimer = 0.42;
          sfx.play(p.inWater ? 'splash' : 'step', p.pos.y < 3);
        }
      }
    }

    // Player Mesh Animation
    playerGroup.position.copy(p.pos);
    playerGroup.rotation.y = p.yaw;
    const isFirst = settings.cameraMode === 'first' && !state.mountedDino;
    playerGroup.visible = !isFirst;
    fpHandGroup.visible = isFirst;

    if (moving && !state.mountedDino) {
      const swing = Math.sin(performance.now() * 0.011 * (p.sprinting ? 1.4 : 1)) * 0.6;
      pLegL.rotation.x = swing;
      pLegR.rotation.x = -swing;
      pArmL.rotation.x = -swing * 0.8;
      pArmR.rotation.x = p.swingAnim > 0 ? -1.4 : swing * 0.8;
    } else {
      pLegL.rotation.x = pLegR.rotation.x = 0;
      pArmR.rotation.x = p.swingAnim > 0 ? -1.4 : 0;
    }

    // First-person weapon color & swing
    if (isFirst) {
      const wId = p.equippedWeapon;
      fpToolHead.visible = !!wId;
      if (wId) {
        fpToolHead.material.color.setHex(wId === 'spear' ? 0xd97706 : wId === 'bow' ? 0x92400e : 0x94a3b8);
      }
      fpHandGroup.rotation.x = p.swingAnim > 0 ? -Math.sin((p.swingAnim / 0.28) * Math.PI) * 0.9 : 0;
    }

    // Camera Placement (1st or 3rd person)
    const eyeH = p.crouching ? 1.15 : 1.78;
    if (isFirst) {
      camera.position.set(p.pos.x, p.pos.y + eyeH, p.pos.z);
    } else {
      const dist = state.mountedDino ? 8.5 : 5.4;
      const targetPos = new THREE.Vector3(p.pos.x, p.pos.y + 2.0, p.pos.z);
      const offset = new THREE.Vector3(
        Math.sin(p.yaw) * Math.cos(p.pitch) * dist,
        -Math.sin(p.pitch) * dist + 1.4,
        Math.cos(p.yaw) * Math.cos(p.pitch) * dist
      );
      const camPos = targetPos.clone().add(offset);
      const camGround = getTerrainHeight(camPos.x, camPos.z) + 0.6;
      if (camPos.y < camGround) camPos.y = camGround;
      camera.position.copy(camPos);
    }
    camera.rotation.order = 'YXZ';
    camera.rotation.y = p.yaw;
    camera.rotation.x = p.pitch;

    // Flashlight
    flashlight.intensity = p.flashlight ? 3.2 : 0;

    // Zone Discovery & Missions
    const zInfo = getZoneInfo(p.pos.x, p.pos.z, getTerrainHeight(p.pos.x, p.pos.z));
    if (!state.discoveredZones[zInfo.id]) {
      state.discoveredZones[zInfo.id] = true;
      showToast(`🗺 Yangi hudud kashf etildi: ${zInfo.name}!`, 'good');
      gainXP(30);
    }
    if (zInfo.id === 'cave') progressMission('find_cave', 1);
    if (zInfo.id === 'danger') progressMission('enter_danger', 1);

    // Update Ghost Preview
    if (state.buildMode && buildGhost) {
      const dir = getAimDirection();
      const targetX = p.pos.x + dir.x * 7.5;
      const targetZ = p.pos.z + dir.z * 7.5;
      const targetY = getTerrainHeight(targetX, targetZ);
      buildGhost.position.set(targetX, targetY, targetZ);
      buildGhost.rotation.y = state.buildRotation;
    }
  }

  function updateDinosaurs(dt) {
    const isNight = state.timeOfDay >= 19 || state.timeOfDay < 5.5;
    const playerDetectRange = state.player.crouching ? 0.55 : 1.0;

    for (const d of dinosaurs) {
      if (!d.alive) {
        d.respawnTimer -= dt;
        if (d.respawnTimer <= 0) {
          d.alive = true;
          d.hp = d.maxHp;
          d.pos.set(d.homeX, Math.max(0.2, getTerrainHeight(d.homeX, d.homeZ)), d.homeZ);
          d.parts.root.visible = true;
        }
        continue;
      }

      if (d === state.mountedDino) {
        animateDinoLimbs(d, dt, true);
        continue;
      }

      const sp = DINO_SPECIES[d.speciesKey];
      d.attackCooldown = Math.max(0, d.attackCooldown - dt);
      d.attackAnim = Math.max(0, d.attackAnim - dt);
      d.stateTimer -= dt;
      d.roarTimer -= dt;

      const distToPlayer = d.pos.distanceTo(state.player.pos);
      if (d.roarTimer <= 0) {
        d.roarTimer = 10 + Math.random() * 18;
        if (distToPlayer < 65) sfx.play('roar', sp.roarPitch);
      }

      // Flying Pteranodon AI
      if (sp.behavior === 'flying') {
        d.animTime += dt * 7.5;
        d.yaw += dt * 0.35;
        const speed = sp.speed;
        d.pos.x += -Math.sin(d.yaw) * speed * dt;
        d.pos.z += -Math.cos(d.yaw) * speed * dt;
        if (Math.hypot(d.pos.x, d.pos.z) > 220) d.yaw += Math.PI * 0.5;
        d.pos.y = Math.max(20, getTerrainHeight(d.pos.x, d.pos.z) + 18) + Math.sin(d.animTime * 0.3) * 3.0;
        d.parts.root.rotation.y = d.yaw;
        animateDinoLimbs(d, dt, true);
        continue;
      }

      // Tamed Dino AI
      if (d.tamed) {
        if (d.following && distToPlayer > 7.5) {
          const toP = state.player.pos.clone().sub(d.pos);
          d.yaw = Math.atan2(-toP.x, -toP.z);
          const spd = sp.speed * 1.1;
          d.pos.x += -Math.sin(d.yaw) * spd * dt;
          d.pos.z += -Math.cos(d.yaw) * spd * dt;
          d.pos.y = Math.max(-0.3, getTerrainHeight(d.pos.x, d.pos.z));
          animateDinoLimbs(d, dt, true);
        } else {
          animateDinoLimbs(d, dt, false);
        }
        d.parts.root.rotation.y = d.yaw;
        continue;
      }

      // Wild Dino AI
      const nightBoost = isNight && sp.diet === 'carnivore' ? 1.45 : 1.0;
      const aggroR = sp.aggroRange * nightBoost * playerDetectRange;

      if ((sp.behavior === 'aggressive' || sp.behavior === 'boss') && distToPlayer < aggroR) {
        d.aiState = 'chase';
      } else if (sp.behavior === 'skittish' && distToPlayer < 16 * playerDetectRange) {
        d.aiState = 'flee';
        d.stateTimer = 4;
      } else if (d.aiState === 'chase' && distToPlayer > aggroR * 1.45) {
        d.aiState = 'wander';
        d.stateTimer = 3;
      }

      let isMoving = false;
      let moveSpeed = sp.speed * 0.45;

      if (d.aiState === 'chase') {
        const toP = state.player.pos.clone().sub(d.pos);
        d.yaw = Math.atan2(-toP.x, -toP.z);
        moveSpeed = sp.speed * (isNight ? 1.12 : 1.0);
        const reach = 3.2 * sp.scale;
        if (distToPlayer > reach) {
          isMoving = true;
        } else if (d.attackCooldown <= 0) {
          d.attackCooldown = 1.45;
          d.attackAnim = 0.35;
          sfx.play('roar', sp.roarPitch);
          applyPlayerDamage(sp.dmg, `${d.name} hujum qildi!`);
        }
      } else if (d.aiState === 'flee') {
        const away = d.pos.clone().sub(state.player.pos);
        d.yaw = Math.atan2(-away.x, -away.z);
        moveSpeed = sp.speed * 1.15;
        isMoving = true;
        if (d.stateTimer <= 0) d.aiState = 'wander';
      } else {
        if (d.stateTimer <= 0) {
          d.aiState = Math.random() < 0.65 ? 'wander' : 'graze';
          d.stateTimer = 3 + Math.random() * 5;
          d.targetDir = d.yaw + (Math.random() - 0.5) * 2.2;
        }
        if (d.aiState === 'wander') {
          d.yaw += (d.targetDir - d.yaw) * Math.min(1, dt * 2.5);
          isMoving = true;
        }
      }

      if (isMoving) {
        const nx = d.pos.x - Math.sin(d.yaw) * moveSpeed * dt;
        const nz = d.pos.z - Math.cos(d.yaw) * moveSpeed * dt;
        const nh = getTerrainHeight(nx, nz);
        if (nh > (sp.waterLoving ? -1.5 : 0.25) && Math.hypot(nx, nz) < ISLAND_RADIUS) {
          d.pos.x = nx;
          d.pos.z = nz;
          d.pos.y = nh;
        } else {
          d.yaw += Math.PI * 0.75;
          d.targetDir = d.yaw;
        }
      }

      d.parts.root.rotation.y = d.yaw;
      animateDinoLimbs(d, dt, isMoving);
    }
  }

  function animateDinoLimbs(d, dt, isMoving) {
    const rate = d.aiState === 'chase' || d.aiState === 'flee' ? 12 : 6.5;
    d.animTime += dt * (isMoving ? rate : 2.2);
    const { legs, tailPivot, neckPivot, jaw, wingL, wingR } = d.parts;

    if (wingL && wingR) {
      const flap = Math.sin(d.animTime) * 0.55;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;
    }

    for (let i = 0; i < legs.length; i++) {
      const phase = i % 2 === 0 ? 0 : Math.PI;
      legs[i].rotation.x = isMoving ? Math.sin(d.animTime + phase) * 0.55 : 0;
    }
    tailPivot.rotation.y = Math.sin(d.animTime * 0.5) * (isMoving ? 0.28 : 0.1);
    neckPivot.rotation.x = d.attackAnim > 0
      ? 0.45
      : Math.sin(d.animTime * 0.4) * 0.08;
    jaw.rotation.x = d.attackAnim > 0 ? 0.5 : 0.04;
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life -= dt;
      pr.vel.y -= 14 * dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      pr.mesh.lookAt(pr.mesh.position.clone().add(pr.vel));

      let hit = false;
      for (const d of dinosaurs) {
        if (!d.alive || d.tamed) continue;
        const hitRadius = 1.8 * DINO_SPECIES[d.speciesKey].scale;
        if (pr.mesh.position.distanceTo(d.pos.clone().add(new THREE.Vector3(0, hitRadius, 0))) < hitRadius + 0.6) {
          damageDinosaur(d, pr.dmg);
          hit = true;
          break;
        }
      }

      if (hit || pr.life <= 0 || pr.mesh.position.y < getTerrainHeight(pr.mesh.position.x, pr.mesh.position.z)) {
        scene.remove(pr.mesh);
        projectiles.splice(i, 1);
      }
    }
  }

  function applyPlayerDamage(rawDmg, reason) {
    const reduction = Math.min(0.65, state.player.armorRating / 100);
    const dmg = Math.max(2, rawDmg * (1 - reduction));
    state.player.health -= dmg;
    const vig = document.getElementById('damage-vignette');
    vig.style.opacity = '1';
    setTimeout(() => { vig.style.opacity = '0'; }, 240);
    if (state.player.health <= 0) {
      handlePlayerDeath(reason);
    }
  }

  function handlePlayerDeath(reason) {
    state.player.health = 0;
    state.mode = 'dead';
    dismountDino();
    document.exitPointerLock?.();
    document.getElementById('death-reason').textContent = reason;
    document.getElementById('death-screen').classList.remove('hidden');
  }

  function updateEnvironment(dt, elapsed) {
    // 24-hour cycle (1 full day = ~4 minutes real time)
    state.timeOfDay += dt * 0.1;
    if (state.timeOfDay >= 24) {
      state.timeOfDay -= 24;
      state.dayCount += 1;
      showToast(`🌅 Yangi kun boshlandi: Kun ${state.dayCount}`, 'good');
    }

    const angle = ((state.timeOfDay - 6) / 24) * Math.PI * 2;
    const sx = Math.cos(angle) * 260;
    const sy = Math.sin(angle) * 260;
    sunOrb.position.set(sx, sy, -80);
    moonOrb.position.set(-sx, -sy, -80);

    const dayFactor = Math.max(0, Math.sin(angle));
    const isSunset = state.timeOfDay >= 17.5 && state.timeOfDay <= 19.5 || state.timeOfDay >= 5 && state.timeOfDay <= 6.8;

    sunLight.position.set(sx * 0.55 + state.player.pos.x, Math.max(25, sy * 0.7), state.player.pos.z - 60);
    sunLight.target.position.copy(state.player.pos);
    sunLight.intensity = 0.25 + dayFactor * 1.25;
    hemiLight.intensity = 0.22 + dayFactor * 0.58;
    starMat.opacity = Math.max(0, 1 - dayFactor * 3.2);

    // Sky & Fog colors
    const skyDay = new THREE.Color(state.weather === 'clear' ? 0x7cc6e8 : 0x526575);
    const skySunset = new THREE.Color(0xd97742);
    const skyNight = new THREE.Color(0x09111e);
    const skyCol = isSunset ? skySunset.clone().lerp(skyNight, 1 - dayFactor) : skyNight.clone().lerp(skyDay, dayFactor);

    if (state.thunderFlash > 0) {
      state.thunderFlash -= dt;
      skyCol.lerp(new THREE.Color(0xe2e8f0), Math.min(1, state.thunderFlash * 3));
      sunLight.intensity = 2.8;
    }

    scene.background.copy(skyCol);
    scene.fog.color.copy(skyCol);
    scene.fog.density = state.weather === 'storm' ? 0.0058 : state.weather === 'rain' ? 0.0046 : 0.0032;

    // Weather System
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      const r = Math.random();
      state.weather = r < 0.62 ? 'clear' : r < 0.85 ? 'rain' : 'storm';
      state.weatherTimer = 45 + Math.random() * 55;
      sfx.setWeatherLevel(state.weather);
      if (state.weather === 'rain') showToast('🌧 Tropik yomg‘ir boshlandi.', 'good');
      if (state.weather === 'storm') showToast('⛈ Momaqaldiroqli bo‘ron boshlandi!', 'bad');
    }

    if (state.weather === 'storm' && Math.random() < dt * 0.14) {
      state.thunderFlash = 0.35;
      sfx.play('thunder');
    }

    rainSystem.visible = state.weather !== 'clear';
    if (rainSystem.visible) {
      rainSystem.position.set(state.player.pos.x, state.player.pos.y, state.player.pos.z);
      const rp = rainGeo.attributes.position.array;
      for (let i = 1; i < rp.length; i += 3) {
        rp[i] -= dt * 38;
        if (rp[i] < -4) rp[i] = 40;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }

    // Water gentle wave animation
    const wp = waterGeo.attributes.position;
    for (let i = 0; i < wp.count; i++) {
      const bx = waterBasePos[i * 3];
      const bz = waterBasePos[i * 3 + 2];
      wp.setY(i, Math.sin(bx * 0.05 + elapsed * 1.9) * 0.18 + Math.cos(bz * 0.05 + elapsed * 1.4) * 0.18);
    }
    wp.needsUpdate = true;
    windUniform.value = elapsed;

    // Clouds & Campfire flame flicker
    for (const c of clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 290) c.position.x = -290;
    }
    for (const b of state.buildings) {
      if (b.type === 'campfire') {
        const fl = b.mesh.getObjectByName('flame');
        if (fl) fl.scale.set(1 + Math.sin(elapsed * 14) * 0.15, 0.9 + Math.cos(elapsed * 18) * 0.2, 1);
      }
    }

    // Respawn Harvestables
    for (const h of harvestables) {
      if (!h.alive) {
        h.respawn -= dt;
        if (h.respawn <= 0) {
          h.alive = true;
          h.hp = h.maxHp;
          setHarvestableVisible(h, true);
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 18. HUD, MINIMAP, INVENTORY & MODAL RENDERING
  // --------------------------------------------------------------------------
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mCtx = minimapCanvas.getContext('2d');
  const mapTerrainCache = document.createElement('canvas');
  mapTerrainCache.width = 144;
  mapTerrainCache.height = 144;

  function buildMinimapBackground() {
    const ctx = mapTerrainCache.getContext('2d');
    const img = ctx.createImageData(144, 144);
    for (let py = 0; py < 144; py++) {
      for (let px = 0; px < 144; px++) {
        const wx = ((px / 144) - 0.5) * 560;
        const wz = ((py / 144) - 0.5) * 560;
        const h = getTerrainHeight(wx, wz);
        let r = 14, g = 100, b = 135;
        if (h >= 0) {
          if (Math.hypot(wx - 10, wz + 145) < 78) { r = 95; g = 55; b = 50; }
          else if (h < 2.6) { r = 215; g = 192; b = 135; }
          else if (h > 15.5) { r = 115; g = 122; b = 128; }
          else { r = 46; g = 115; b = 54; }
        }
        const idx = (py * 144 + px) * 4;
        img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  buildMinimapBackground();

  function renderMinimap() {
    mCtx.drawImage(mapTerrainCache, 0, 0);
    const toMap = (wx, wz) => ({
      x: (wx / 560 + 0.5) * 144,
      y: (wz / 560 + 0.5) * 144
    });

    // Landmarks
    const marks = [
      { x: -112, z: -76, col: '#38bdf8' }, // Cave
      { x: 122, z: 24, col: '#10b981' },   // Ruins
      { x: -122, z: 106, col: '#fbbf24' }, // Secret
      { x: 10, z: -145, col: '#ef4444' }   // Volcano Boss
    ];
    for (const m of marks) {
      const p = toMap(m.x, m.z);
      mCtx.fillStyle = m.col;
      mCtx.beginPath();
      mCtx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Buildings
    mCtx.fillStyle = '#fde68a';
    for (const b of state.buildings) {
      const p = toMap(b.x, b.z);
      mCtx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }

    // Player Dot + Heading
    const pp = toMap(state.player.pos.x, state.player.pos.z);
    mCtx.fillStyle = '#ffffff';
    mCtx.beginPath();
    mCtx.arc(pp.x, pp.y, 4, 0, Math.PI * 2);
    mCtx.fill();
    mCtx.strokeStyle = '#fbbf24';
    mCtx.lineWidth = 2;
    mCtx.beginPath();
    mCtx.moveTo(pp.x, pp.y);
    mCtx.lineTo(pp.x - Math.sin(state.player.yaw) * 8, pp.y - Math.cos(state.player.yaw) * 8);
    mCtx.stroke();
  }

  function updateHUD() {
    const p = state.player;
    document.getElementById('bar-health').style.width = `${Math.max(0, (p.health / p.maxHealth) * 100)}%`;
    document.getElementById('val-health').textContent = Math.ceil(p.health);
    document.getElementById('bar-hunger').style.width = `${p.hunger}%`;
    document.getElementById('val-hunger').textContent = Math.ceil(p.hunger);
    document.getElementById('bar-thirst').style.width = `${p.thirst}%`;
    document.getElementById('val-thirst').textContent = Math.ceil(p.thirst);
    document.getElementById('bar-stamina').style.width = `${p.stamina}%`;
    document.getElementById('val-stamina').textContent = Math.ceil(p.stamina);

    document.getElementById('hud-level').textContent = p.level;
    document.getElementById('hud-xp-fill').style.width = `${(p.xp / p.nextXp) * 100}%`;

    const zInfo = getZoneInfo(p.pos.x, p.pos.z, getTerrainHeight(p.pos.x, p.pos.z));
    document.getElementById('hud-zone-name').textContent = zInfo.name;
    document.getElementById('hud-coords').textContent = `X: ${Math.round(p.pos.x)} • Z: ${Math.round(p.pos.z)}`;

    const hrs = Math.floor(state.timeOfDay);
    const mins = Math.floor((state.timeOfDay - hrs) * 60);
    const timeStr = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    const icon = hrs >= 19 || hrs < 6 ? '🌙' : state.weather === 'storm' ? '⛈' : state.weather === 'rain' ? '🌧' : '☀';
    const wText = state.weather === 'storm' ? 'Bo‘ron' : state.weather === 'rain' ? 'Yomg‘ir' : hrs >= 19 || hrs < 6 ? 'Tun' : 'Ochiq havo';
    document.getElementById('hud-time-weather').textContent = `${icon} Kun ${state.dayCount} • ${timeStr} • ${wText}`;

    const deg = (((-p.yaw * 180) / Math.PI) % 360 + 360) % 360;
    const dirs = ['N (Shimol)', 'NE', 'E (Sharq)', 'SE', 'S (Janub)', 'SW', 'W (G‘arb)', 'NW'];
    const dirIdx = Math.round(deg / 45) % 8;
    document.getElementById('compass-strip').textContent = `▲ ${dirs[dirIdx]} (${Math.round(deg)}°)`;

    document.getElementById('btn-hud-cam').textContent = settings.cameraMode === 'first' ? '👁 1st' : '👁 3rd';

    const fb = document.getElementById('badge-flashlight');
    fb.textContent = `🔦 Chiroq: ${p.flashlight ? 'Yoniq' : 'O‘chiq'} (F)`;
    fb.classList.toggle('active', p.flashlight);
    document.getElementById('badge-crouch').classList.toggle('hidden', !p.crouching);
    document.getElementById('badge-armor').textContent = `🛡 Himoya: ${p.armorRating}`;

    // Target Prompt
    const tBox = document.getElementById('target-info');
    const target = findLookTarget(7.5);
    if (target) {
      tBox.classList.remove('hidden');
      const bars = document.getElementById('target-bars');
      const tameWrap = document.getElementById('target-tame-wrap');
      if (target.kind === 'dino') {
        const d = target.entity;
        const sp = DINO_SPECIES[d.speciesKey];
        document.getElementById('target-name').textContent = d.tamed ? `💚 ${d.name} (O‘rgatilgan)` : d.name;
        bars.classList.remove('hidden');
        document.getElementById('target-hp-fill').style.width = `${(d.hp / d.maxHp) * 100}%`;
        tameWrap.classList.toggle('hidden', !sp.tameable || d.tamed);
        document.getElementById('target-tame-fill').style.width = `${d.tameProgress}%`;
        document.getElementById('target-prompt').textContent = d.tamed
          ? (sp.rideable ? '[E] Minish • [TAB] Yukxona' : '[E] Ergashish / To‘xtash')
          : sp.tameable
            ? `[E] ${ITEMS[sp.tameFood].name} berib qo‘lga o‘rgatish`
            : 'Yovvoyi dinozavr (Hujum: Chap tugma)';
      } else if (target.kind === 'harvestable') {
        const h = target.entity;
        document.getElementById('target-name').textContent = h.name;
        bars.classList.remove('hidden');
        document.getElementById('target-hp-fill').style.width = `${(h.hp / h.maxHp) * 100}%`;
        tameWrap.classList.add('hidden');
        document.getElementById('target-prompt').textContent = h.kind === 'bush' ? '[E] yoki Chap tugma: Yig‘ish' : 'Chap tugma: Kesish / Qazish';
      } else if (target.kind === 'building') {
        const b = target.entity;
        const labelMap = { campfire: 'Gulxan', storage: 'Ombor sandig‘i', door: 'Eshik', gate: 'Darvoza', shelter: 'Boshpana', wood_wall: 'Devor', tower: 'Minora' };
        document.getElementById('target-name').textContent = labelMap[b.type] || 'Bino';
        bars.classList.add('hidden');
        document.getElementById('target-prompt').textContent =
          b.type === 'campfire' ? '[E] Gulxanda go‘sht pishirish' :
          b.type === 'storage' ? '[E] Ombor sandig‘ini ochish' :
          (b.type === 'door' || b.type === 'gate') ? '[E] Ochish / Yopish' : 'Sizning binongiz';
      } else if (target.kind === 'interactable') {
        document.getElementById('target-name').textContent = target.entity.name;
        bars.classList.add('hidden');
        document.getElementById('target-prompt').textContent = target.entity.prompt;
      }
    } else if (getTerrainHeight(p.pos.x, p.pos.z) < 0.7) {
      tBox.classList.remove('hidden');
      document.getElementById('target-name').textContent = 'Toza Daryo / Ko‘l Suvi';
      document.getElementById('target-bars').classList.add('hidden');
      document.getElementById('target-prompt').textContent = '[E] Suv ichish';
    } else {
      tBox.classList.add('hidden');
    }

    renderMinimap();
  }

  function updateHotbarUI() {
    const bar = document.getElementById('hotbar');
    bar.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const id = state.hotbar[i];
      const item = id ? ITEMS[id] : null;
      const qty = id ? (state.inventory[id] || 0) : 0;
      const slot = document.createElement('div');
      slot.className = `hotbar-slot ${state.selectedHotbar === i ? 'selected' : ''}`;
      slot.innerHTML = `
        <span class="hotbar-key">${i + 1}</span>
        <span class="hotbar-icon">${item && qty > 0 ? item.icon : ''}</span>
        <span class="hotbar-qty">${item && qty > 0 ? qty : ''}</span>
      `;
      slot.onclick = () => selectHotbarSlot(i);
      bar.appendChild(slot);
    }
  }

  function renderMissionsUI() {
    const list = document.getElementById('missions-list');
    list.innerHTML = '';
    let doneCount = 0;
    for (const m of MISSIONS_DEF) {
      const st = state.missions[m.id] || { progress: 0, done: false };
      if (st.done) doneCount++;
      const el = document.createElement('div');
      el.className = `mission-item ${st.done ? 'done' : ''}`;
      el.innerHTML = `<span>${st.done ? '✔' : '○'} ${m.title}</span><span>${st.progress}/${m.target}</span>`;
      list.appendChild(el);
    }
    document.getElementById('missions-count').textContent = `${doneCount}/${MISSIONS_DEF.length}`;
  }

  function updateTamedUI() {
    const box = document.getElementById('tamed-status-box');
    const list = document.getElementById('tamed-list');
    if (state.tamedDinos.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    list.innerHTML = '';
    for (const d of state.tamedDinos) {
      const row = document.createElement('div');
      row.className = 'tamed-row';
      row.innerHTML = `<span>🦕 ${d.name}</span><span>${Math.ceil(d.hp)} HP</span>`;
      list.appendChild(row);
    }
  }

  function showToast(msg, type = '') {
    const feed = document.getElementById('toast-feed');
    const div = document.createElement('div');
    div.className = `toast-msg ${type}`;
    div.textContent = msg;
    feed.appendChild(div);
    setTimeout(() => div.remove(), 3600);
  }

  // --------------------------------------------------------------------------
  // 19. INVENTORY, CAMPFIRE & STORAGE UI
  // --------------------------------------------------------------------------
  function openInventory(tab = 'all', withStorage = false) {
    state.mode = 'inventory';
    state.activeInvTab = tab;
    state.activeStorageEntity = withStorage;
    document.exitPointerLock?.();
    document.querySelectorAll('.inv-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.getElementById('inventory-modal').classList.remove('hidden');
    renderInventoryUI();
  }

  function renderInventoryUI() {
    const p = state.player;
    document.getElementById('equip-weapon-view').textContent = p.equippedWeapon ? `${ITEMS[p.equippedWeapon].icon} ${ITEMS[p.equippedWeapon].name}` : 'Bo‘sh';
    document.getElementById('equip-armor-view').textContent = p.equippedArmor ? `${ITEMS[p.equippedArmor].icon} ${ITEMS[p.equippedArmor].name} (+${p.armorRating})` : 'Yo‘q (+0 himoya)';
    document.getElementById('inv-stat-hp').textContent = `${Math.ceil(p.health)}/${p.maxHealth}`;
    document.getElementById('inv-stat-hunger').textContent = `${Math.ceil(p.hunger)}%`;
    document.getElementById('inv-stat-thirst').textContent = `${Math.ceil(p.thirst)}%`;
    document.getElementById('inv-stat-armor').textContent = p.armorRating;
    document.getElementById('inv-stat-xp').textContent = `${p.xp}/${p.nextXp} XP`;

    // Items grid
    const grid = document.getElementById('inventory-grid');
    grid.innerHTML = '';
    for (const [id, qty] of Object.entries(state.inventory)) {
      const item = ITEMS[id];
      if (!item || qty <= 0) continue;
      if (state.activeInvTab !== 'all' && item.cat !== state.activeInvTab) continue;
      const card = document.createElement('div');
      card.className = `inv-item-card ${state.selectedInvItem === id ? 'selected' : ''}`;
      card.innerHTML = `
        <span class="inv-item-qty">${qty}</span>
        <div class="inv-item-icon">${item.icon}</div>
        <div class="inv-item-name">${item.name}</div>
      `;
      card.onclick = () => {
        state.selectedInvItem = id;
        renderInventoryUI();
      };
      card.ondblclick = () => useItem(id);
      grid.appendChild(card);
    }

    // Inspector
    const inspName = document.getElementById('inspector-name');
    const inspDesc = document.getElementById('inspector-desc');
    const inspAct = document.getElementById('inspector-actions');
    inspAct.innerHTML = '';
    const sel = state.selectedInvItem && state.inventory[state.selectedInvItem] ? ITEMS[state.selectedInvItem] : null;
    if (sel) {
      inspName.textContent = `${sel.icon} ${sel.name}`;
      inspDesc.textContent = sel.desc;
      const useBtn = document.createElement('button');
      useBtn.className = 'small-btn primary';
      useBtn.textContent = sel.cat === 'food' ? 'Yeyish / Ichish' : sel.cat === 'building' ? '3D Joylashtirish' : sel.cat === 'clothing' ? 'Kiyish' : sel.cat === 'weapon' ? 'Qo‘lga olish' : 'Ishlatish';
      useBtn.onclick = () => useItem(sel.id);
      inspAct.appendChild(useBtn);

      const hbBtn = document.createElement('button');
      hbBtn.className = 'small-btn';
      hbBtn.textContent = `Hotbar [${state.selectedHotbar + 1}] ga qo‘yish`;
      hbBtn.onclick = () => {
        state.hotbar[state.selectedHotbar] = sel.id;
        updateHotbarUI();
        showToast(`${sel.name} Hotbar ${state.selectedHotbar + 1}-sloti ga qo‘yildi.`, 'good');
      };
      inspAct.appendChild(hbBtn);

      if (state.activeStorageEntity) {
        const stBtn = document.createElement('button');
        stBtn.className = 'small-btn emerald';
        stBtn.textContent = 'Omborga qo‘yish (+1)';
        stBtn.onclick = () => {
          if (removeItem(sel.id, 1)) {
            state.storageBox[sel.id] = (state.storageBox[sel.id] || 0) + 1;
            renderInventoryUI();
          }
        };
        inspAct.appendChild(stBtn);
      }
    } else {
      inspName.textContent = 'Buyumni tanlang';
      inspDesc.textContent = 'Buyum ustiga bosing (yoki ikki marta bosib darhol ishlating).';
    }

    // Crafting recipes
    const craftList = document.getElementById('crafting-list');
    craftList.innerHTML = '';
    for (const r of RECIPES) {
      const out = ITEMS[r.out];
      let can = true;
      const reqStr = Object.entries(r.req).map(([k, v]) => {
        const have = state.inventory[k] || 0;
        if (have < v) can = false;
        return `${ITEMS[k].name}: ${have}/${v}`;
      }).join(' • ');

      const card = document.createElement('div');
      card.className = 'craft-card';
      card.innerHTML = `
        <div class="craft-info">
          <div class="craft-title">${out.icon} ${out.name} ${r.qty > 1 ? `x${r.qty}` : ''}</div>
          <div class="craft-reqs">${reqStr}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'craft-btn';
      btn.disabled = !can;
      btn.textContent = 'Yasash';
      btn.onclick = () => craftRecipe(r);
      card.appendChild(btn);
      craftList.appendChild(card);
    }

    // Tamed Dino Cargo Panel (nearest tamed dino)
    const cargoPanel = document.getElementById('dino-cargo-panel');
    const nearTamed = state.tamedDinos.find(d => d.alive && d.pos.distanceTo(state.player.pos) < 12);
    if (nearTamed) {
      cargoPanel.classList.remove('hidden');
      document.getElementById('dino-cargo-name').textContent = nearTamed.name;
      const cGrid = document.getElementById('dino-cargo-grid');
      cGrid.innerHTML = '';
      if (sel && sel.cat === 'resource') {
        const giveBtn = document.createElement('button');
        giveBtn.className = 'small-btn emerald';
        giveBtn.textContent = `${nearTamed.name} ga yuklash: 1x ${sel.name}`;
        giveBtn.onclick = () => {
          if (removeItem(sel.id, 1)) {
            nearTamed.cargo[sel.id] = (nearTamed.cargo[sel.id] || 0) + 1;
            renderInventoryUI();
          }
        };
        cGrid.appendChild(giveBtn);
      }
      for (const [cid, cqty] of Object.entries(nearTamed.cargo)) {
        if (cqty <= 0) continue;
        const row = document.createElement('div');
        row.className = 'cargo-row';
        row.innerHTML = `<span>${ITEMS[cid].icon} ${ITEMS[cid].name} x${cqty}</span>`;
        const takeBtn = document.createElement('button');
        takeBtn.className = 'small-btn';
        takeBtn.textContent = 'Olish';
        takeBtn.onclick = () => {
          nearTamed.cargo[cid] -= 1;
          addItem(cid, 1);
          renderInventoryUI();
        };
        row.appendChild(takeBtn);
        cGrid.appendChild(row);
      }
    } else {
      cargoPanel.classList.add('hidden');
    }

    // Storage Box Panel
    const stPanel = document.getElementById('storage-box-panel');
    if (state.activeStorageEntity) {
      stPanel.classList.remove('hidden');
      const sGrid = document.getElementById('storage-box-grid');
      sGrid.innerHTML = '';
      for (const [sid, sqty] of Object.entries(state.storageBox)) {
        if (sqty <= 0) continue;
        const row = document.createElement('div');
        row.className = 'cargo-row';
        row.innerHTML = `<span>${ITEMS[sid].icon} ${ITEMS[sid].name} x${sqty}</span>`;
        const takeBtn = document.createElement('button');
        takeBtn.className = 'small-btn';
        takeBtn.textContent = 'Olish';
        takeBtn.onclick = () => {
          state.storageBox[sid] -= 1;
          addItem(sid, 1);
          renderInventoryUI();
        };
        row.appendChild(takeBtn);
        sGrid.appendChild(row);
      }
    } else {
      stPanel.classList.add('hidden');
    }
  }

  function openCampfireModal() {
    state.mode = 'campfire';
    document.exitPointerLock?.();
    updateCampfireUI();
    document.getElementById('campfire-modal').classList.remove('hidden');
  }

  function updateCampfireUI() {
    document.getElementById('cf-raw-count').textContent = state.inventory.raw_meat || 0;
    document.getElementById('cf-cooked-count').textContent = state.inventory.cooked_meat || 0;
    document.getElementById('cf-wood-count').textContent = state.inventory.wood || 0;
  }

  function cookMeat(all = false) {
    let cooked = 0;
    do {
      if ((state.inventory.raw_meat || 0) <= 0 || (state.inventory.wood || 0) <= 0) break;
      removeItem('raw_meat', 1);
      removeItem('wood', 1);
      addItem('cooked_meat', 1);
      cooked++;
    } while (all);
    if (cooked > 0) {
      sfx.play('craft');
      showToast(`🔥 ${cooked} ta go‘sht pishirildi!`, 'good');
      updateCampfireUI();
    } else {
      showToast('Go‘sht pishirish uchun kamida 1 Xom go‘sht va 1 Yog‘och kerak.', 'bad');
    }
  }

  function closeModals() {
    document.getElementById('inventory-modal').classList.add('hidden');
    document.getElementById('campfire-modal').classList.add('hidden');
    document.getElementById('settings-modal').classList.add('hidden');
    document.getElementById('howto-modal').classList.add('hidden');
    if (state.mode === 'inventory' || state.mode === 'campfire') {
      state.mode = 'playing';
      state.activeStorageEntity = null;
      requestLockIfDesktop();
    }
  }

  // --------------------------------------------------------------------------
  // 20. SAVE & LOAD SYSTEM (LOCALSTORAGE)
  // --------------------------------------------------------------------------
  function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    applySettingsToEngine();
  }

  function applySettingsToEngine() {
    camera.fov = settings.fov;
    camera.updateProjectionMatrix();
    sfx.setVolume(settings.volume);
    if (settings.graphics === 'low') {
      renderer.shadowMap.enabled = false;
      renderer.setPixelRatio(1);
    } else if (settings.graphics === 'medium') {
      renderer.shadowMap.enabled = true;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    } else {
      renderer.shadowMap.enabled = true;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    const mob = document.getElementById('mobile-controls');
    if (state.mode === 'playing' && settings.mobileUI) mob.classList.remove('hidden');
    else mob.classList.add('hidden');
  }

  function saveGame(silent = false) {
    if (state.mode === 'menu') return;
    const payload = {
      timeOfDay: state.timeOfDay,
      dayCount: state.dayCount,
      bossDefeated: state.bossDefeated,
      player: {
        x: state.player.pos.x, y: state.player.pos.y, z: state.player.pos.z,
        yaw: state.player.yaw, pitch: state.player.pitch,
        health: state.player.health, maxHealth: state.player.maxHealth,
        hunger: state.player.hunger, thirst: state.player.thirst, stamina: state.player.stamina,
        level: state.player.level, xp: state.player.xp, nextXp: state.player.nextXp,
        equippedWeapon: state.player.equippedWeapon, equippedArmor: state.player.equippedArmor, armorRating: state.player.armorRating,
      },
      inventory: state.inventory,
      hotbar: state.hotbar,
      storageBox: state.storageBox,
      missions: state.missions,
      discoveredZones: state.discoveredZones,
      buildings: state.buildings.map(b => ({ id: b.id, type: b.type, x: b.x, y: b.y, z: b.z, rotY: b.rotY, doorOpen: !!b.doorOpen })),
      tamedDinos: state.tamedDinos.map(d => ({
        id: d.id, speciesKey: d.speciesKey, x: d.pos.x, z: d.pos.z, hp: d.hp, following: d.following, cargo: d.cargo
      }))
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    refreshMainMenuSaveBadge();
    if (!silent) showToast('💾 O‘yin saqlandi!', 'good');
  }

  function resetWorldForNewGame() {
    dismountDino();
    for (const b of state.buildings) scene.remove(b.mesh);
    state.buildings = [];
    for (const d of state.tamedDinos) {
      const idx = dinosaurs.indexOf(d);
      if (idx !== -1) { scene.remove(d.parts.root); dinosaurs.splice(idx, 1); }
    }
    state.tamedDinos = [];
    state.inventory = { wood: 4, stone: 2, berries: 5, water_flask: 1 };
    state.hotbar = ['berries', 'water_flask', null, null, null, null, null, null];
    state.storageBox = {};
    state.missions = {};
    state.discoveredZones = {};
    state.bossDefeated = false;
    state.timeOfDay = 8.5;
    state.dayCount = 1;

    const spawnY = getTerrainHeight(0, 195);
    state.player.pos.set(0, Math.max(2, spawnY), 195);
    state.player.vel.set(0, 0, 0);
    state.player.yaw = 0;
    state.player.pitch = 0;
    state.player.health = 100; state.player.maxHealth = 100;
    state.player.hunger = 100; state.player.thirst = 100; state.player.stamina = 100;
    state.player.level = 1; state.player.xp = 0; state.player.nextXp = 100;
    state.player.equippedWeapon = null; state.player.equippedArmor = null; state.player.armorRating = 0;
    initMissions();
  }

  function loadSavedGame() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      resetWorldForNewGame();
      state.timeOfDay = data.timeOfDay ?? 8.5;
      state.dayCount = data.dayCount ?? 1;
      state.bossDefeated = !!data.bossDefeated;
      Object.assign(state.player, data.player, { pos: new THREE.Vector3(data.player.x, data.player.y, data.player.z) });
      state.inventory = data.inventory || {};
      state.hotbar = data.hotbar || [null, null, null, null, null, null, null, null];
      state.storageBox = data.storageBox || {};
      state.missions = data.missions || {};
      state.discoveredZones = data.discoveredZones || {};
      initMissions();

      for (const b of (data.buildings || [])) placeBuildingRecord(b);
      for (const td of (data.tamedDinos || [])) {
        spawnDinosaur(td.speciesKey, td.x, td.z, { id: td.id, tamed: true, tameProgress: 100, hp: td.hp, following: td.following, cargo: td.cargo || {} });
      }
      if (state.bossDefeated) {
        const boss = dinosaurs.find(d => d.speciesKey === 'boss_rex');
        if (boss) { boss.alive = false; boss.parts.root.visible = false; }
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function refreshMainMenuSaveBadge() {
    const raw = localStorage.getItem(SAVE_KEY);
    const contBtn = document.getElementById('btn-continue');
    const box = document.getElementById('save-summary-box');
    const txt = document.getElementById('save-summary-text');
    if (raw) {
      try {
        const d = JSON.parse(raw);
        contBtn.disabled = false;
        box.classList.remove('hidden');
        txt.textContent = `Kun ${d.dayCount || 1} • Daraja ${d.player?.level || 1} • Jon ${Math.ceil(d.player?.health || 100)}/${d.player?.maxHealth || 100}`;
        return;
      } catch (_) {}
    }
    contBtn.disabled = true;
    box.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 21. MENU & BUTTON BINDINGS
  // --------------------------------------------------------------------------
  function enterPlayingState() {
    state.mode = 'playing';
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('pause-menu').classList.add('hidden');
    document.getElementById('death-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    applySettingsToEngine();
    updateHotbarUI();
    renderMissionsUI();
    updateTamedUI();
    updateHUD();
    requestLockIfDesktop();
  }

  function pauseGame() {
    state.mode = 'paused';
    document.exitPointerLock?.();
    document.getElementById('save-toast-inline').textContent = '';
    document.getElementById('pause-menu').classList.remove('hidden');
  }

  function resumeGame() {
    document.getElementById('pause-menu').classList.add('hidden');
    state.mode = 'playing';
    applySettingsToEngine();
    requestLockIfDesktop();
  }

  document.getElementById('btn-play').onclick = () => {
    sfx.init();
    if (localStorage.getItem(SAVE_KEY)) loadSavedGame();
    else resetWorldForNewGame();
    enterPlayingState();
  };

  document.getElementById('btn-continue').onclick = () => {
    sfx.init();
    if (loadSavedGame()) enterPlayingState();
  };

  document.getElementById('btn-new-game').onclick = () => {
    sfx.init();
    resetWorldForNewGame();
    saveGame(true);
    enterPlayingState();
    showToast('🦖 Yangi omon qolish sarguzashti boshlandi!', 'good');
  };

  const openSettings = () => {
    document.getElementById('setting-graphics').value = settings.graphics;
    document.getElementById('setting-camera-mode').value = settings.cameraMode;
    document.getElementById('setting-sensitivity').value = settings.sensitivity;
    document.getElementById('val-sensitivity').textContent = settings.sensitivity.toFixed(1);
    document.getElementById('setting-fov').value = settings.fov;
    document.getElementById('val-fov').textContent = `${settings.fov}°`;
    document.getElementById('setting-volume').value = Math.round(settings.volume * 100);
    document.getElementById('val-volume').textContent = `${Math.round(settings.volume * 100)}%`;
    document.getElementById('setting-mobile-ui').checked = settings.mobileUI;
    document.getElementById('settings-modal').classList.remove('hidden');
  };

  document.getElementById('btn-settings').onclick = openSettings;
  document.getElementById('btn-pause-settings').onclick = openSettings;
  document.getElementById('btn-close-settings').onclick = () => document.getElementById('settings-modal').classList.add('hidden');

  document.getElementById('setting-sensitivity').oninput = (e) => {
    document.getElementById('val-sensitivity').textContent = parseFloat(e.target.value).toFixed(1);
  };
  document.getElementById('setting-fov').oninput = (e) => {
    document.getElementById('val-fov').textContent = `${e.target.value}°`;
  };
  document.getElementById('setting-volume').oninput = (e) => {
    document.getElementById('val-volume').textContent = `${e.target.value}%`;
  };

  document.getElementById('btn-save-settings').onclick = () => {
    settings.graphics = document.getElementById('setting-graphics').value;
    settings.cameraMode = document.getElementById('setting-camera-mode').value;
    settings.sensitivity = parseFloat(document.getElementById('setting-sensitivity').value);
    settings.fov = parseInt(document.getElementById('setting-fov').value, 10);
    settings.volume = parseInt(document.getElementById('setting-volume').value, 10) / 100;
    settings.mobileUI = document.getElementById('setting-mobile-ui').checked;
    saveSettings();
    document.getElementById('settings-modal').classList.add('hidden');
  };

  document.getElementById('btn-how-to-play').onclick = () => document.getElementById('howto-modal').classList.remove('hidden');
  document.getElementById('btn-pause-howto').onclick = () => document.getElementById('howto-modal').classList.remove('hidden');
  document.getElementById('btn-close-howto').onclick = () => document.getElementById('howto-modal').classList.add('hidden');

  document.getElementById('btn-resume').onclick = resumeGame;
  document.getElementById('btn-save-now').onclick = () => {
    saveGame(false);
    document.getElementById('save-toast-inline').textContent = '✔ Progress LocalStorage xotirasiga saqlandi!';
  };
  document.getElementById('btn-return-menu').onclick = () => {
    saveGame(true);
    state.mode = 'menu';
    document.getElementById('pause-menu').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
  };

  document.getElementById('btn-respawn').onclick = () => {
    const sy = getTerrainHeight(0, 195);
    state.player.pos.set(0, Math.max(2, sy), 195);
    state.player.health = state.player.maxHealth;
    state.player.hunger = 80;
    state.player.thirst = 80;
    state.player.stamina = 100;
    enterPlayingState();
    showToast('Plyajda qayta tirildingiz!', 'good');
  };
  document.getElementById('btn-death-menu').onclick = () => {
    state.mode = 'menu';
    document.getElementById('death-screen').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
  };

  document.getElementById('btn-hud-cam').onclick = () => {
    settings.cameraMode = settings.cameraMode === 'first' ? 'third' : 'first';
    saveSettings();
    updateHUD();
  };
  document.getElementById('btn-hud-inv').onclick = () => openInventory();
  document.getElementById('btn-hud-build').onclick = () => openInventory('building');
  document.getElementById('btn-hud-pause').onclick = pauseGame;
  document.getElementById('btn-close-inv').onclick = closeModals;
  document.getElementById('btn-close-campfire').onclick = closeModals;
  document.getElementById('btn-cook-meat').onclick = () => cookMeat(false);
  document.getElementById('btn-cook-all').onclick = () => cookMeat(true);
  document.getElementById('btn-build-rotate').onclick = () => { state.buildRotation += Math.PI / 4; };
  document.getElementById('btn-build-cancel').onclick = cancelBuildMode;
  document.getElementById('btn-dismount').onclick = dismountDino;

  document.querySelectorAll('.inv-tab').forEach(btn => {
    btn.onclick = () => {
      state.activeInvTab = btn.dataset.tab;
      document.querySelectorAll('.inv-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderInventoryUI();
    };
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --------------------------------------------------------------------------
  // 22. MAIN ANIMATION LOOP & AUTO-SAVE
  // --------------------------------------------------------------------------
  let lastTime = performance.now();
  let hudTimer = 0;
  let autoSaveTimer = 0;

  resetWorldForNewGame();
  refreshMainMenuSaveBadge();
  applySettingsToEngine();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsed = now * 0.001;

    if (state.mode === 'menu') {
      // Scenic island flyover on Main Menu
      const ang = elapsed * 0.09;
      camera.position.set(Math.cos(ang) * 165, 48 + Math.sin(elapsed * 0.3) * 6, Math.sin(ang) * 165);
      camera.lookAt(0, 6, 0);
      updateDinosaurs(dt);
      updateEnvironment(dt, elapsed);
      renderer.render(scene, camera);
      return;
    }

    if (state.mode === 'playing') {
      updatePlayer(dt);
      updateDinosaurs(dt);
      updateProjectiles(dt);
      updateEnvironment(dt, elapsed);

      hudTimer += dt;
      if (hudTimer >= 0.1) {
        hudTimer = 0;
        updateHUD();
      }

      autoSaveTimer += dt;
      if (autoSaveTimer >= 15) {
        autoSaveTimer = 0;
        saveGame(true);
      }
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
