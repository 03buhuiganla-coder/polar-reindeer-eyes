/* ==========================================================================
   极地来信 · 北极驯鹿的冬日“眼”技 — 交互核心逻辑
   ========================================================================== */

(() => {
  "use strict";

  const TOTAL_PAGES = 6;

  const state = {
    currentView: "gate",
    currentPage: 1,
    visitedPages: new Set([1]),
    pageLocked: false,
    seasonVal: 100, // 0 = summer (golden-green), 100 = winter (deep blue)
    visionPct: 50,
    visionMode: "split",
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    ambientPlaying: false,
  };

  /* ------------------------------------------------------------------------
     1. DATA: ARCTIC NEIGHBORS & QUIZ QUESTIONS (Grounded in WeChat Article)
     ------------------------------------------------------------------------ */
  const SPECIES_DATA = {
    fox: {
      name: "北极狐",
      latin: "VULPES LAGOPUS",
      eyebrow: "ARCTIC NEIGHBOR · 换毛伪装大师",
      img: "assets/polar-fox.jpg",
      lead: "随季节更换冬白夏褐毛衣的苔原精灵，却不会像驯鹿一样改造眼底结构。",
      soundLabel: "聆听北极狐极夜轻吠与寒风",
      kpis: [
        { val: "夏褐 / 冬白", lab: "季节体表换毛" },
        { val: "−50℃", lab: "极寒耐受下限" },
        { val: "不改反光膜", lab: "视觉系统对比" },
        { val: "旅鼠 / 腐肉", lab: "主要食性" },
      ],
      chapters: [
        {
          title: "一身随雪变色的“隐身衣”",
          body: "与北极驯鹿相同，北极狐同样面对漫长的北极寒冬。它的策略集中在<strong>体表换毛</strong>：冬季换上蓬松纯白的厚毛以融入冰原，夏季则褪为灰褐色贴合裸露苔原岩石。",
        },
        {
          title: "为什么说驯鹿才是“动物界独一份”？",
          body: "在北极，像北极狐、雪兔这样更换毛色的动物并不少见；但截至目前，尚无像驯鹿这样针对<strong>视觉反光膜</strong>进行剧烈季节性结构重构的哺乳动物记录。",
        },
        {
          title: "极寒下的保暖设计",
          body: "北极狐拥有短圆的耳朵、厚实毛绒的脚掌与蓬松大尾巴，在暴风雪中蜷缩时可用尾巴盖住口鼻保温，把热量流失降至最低。",
        },
      ],
      note: "对比延伸：北极狐改变了“别人看见自己的方式”（毛色伪装），而北极驯鹿同时改变了“自己看见世界的方式”（眼底反光膜重构）。",
    },
    hare: {
      name: "雪兔 / 北极兔",
      latin: "LEPUS ARCTICUS",
      eyebrow: "ARCTIC NEIGHBOR · 雪原隐身行者",
      img: "assets/polar-hare.jpg",
      lead: "冬季披上纯白冬装、只留一抹黑耳尖的极地奔跑者。",
      soundLabel: "聆听雪原踏雪与极地微风",
      kpis: [
        { val: "季节换毛", lab: "核心伪装方式" },
        { val: "60 km/h", lab: "短距冲刺速度" },
        { val: "群居取暖", lab: "严冬生存策略" },
        { val: "苔原植物", lab: "主要食物来源" },
      ],
      chapters: [
        {
          title: "与雪地融为一体的保护色",
          body: "入冬后，雪兔和北极兔的毛发迅速转白，在强反射的雪原上几乎隐形。当春季积雪消融，较南分布的种群会再次换回灰褐色夏毛。",
        },
        {
          title: "大脚掌与低矮姿态",
          body: "它们宽大的后脚如同天然雪鞋，能把体重分散在松软积雪表面；遇到北极狼等捕食者时，能够以极快速度在雪坡上急转摆脱。",
        },
      ],
      note: "科普对照：原文指出，雪兔与北极狐代表典型的体表伪装适应，与驯鹿的“季节性眼部硬件升级”形成鲜明对比。",
    },
    ptarmigan: {
      name: "岩雷鸟",
      latin: "LAGOPUS MUTA",
      eyebrow: "ARCTIC NEIGHBOR · 换羽变色龙",
      img: "assets/polar-ptarmigan.jpg",
      lead: "能随雪线进退多次更换羽毛颜色，在碎石与雪地间无缝隐身的极地鸟类。",
      soundLabel: "聆听岩雷鸟低沉鸣叫与苔原风声",
      kpis: [
        { val: "季节换羽", lab: "伪装核心策略" },
        { val: "一年三次", lab: "典型换羽周期" },
        { val: "羽覆趾爪", lab: "天然雪鞋保温" },
        { val: "嫩芽 / 浆果", lab: "苔原植食" },
      ],
      chapters: [
        {
          title: "精准卡点融雪期的换羽术",
          body: "岩雷鸟会根据日照时长变化调整羽毛颜色：盛夏呈现斑驳棕灰色，与岩石地衣几乎无异；深冬换为纯白羽衣，连脚趾都被厚羽包裹御寒。",
        },
        {
          title: "“不动就是最好的伪装”",
          body: "凭借高度拟态的羽色，岩雷鸟在天敌靠近时常选择原地伏低不动，直到极近距离才突然振翅起飞。",
        },
      ],
      note: "原文呼应：雷鸟通过变换羽毛融入周围环境，而北极驯鹿则将季节适应深入到了眼球内部的胶原纤维间距。",
    },
    wolf: {
      name: "北极狼",
      latin: "CANIS LUPUS ARCTOS",
      eyebrow: "ARCTIC PREDATOR · 极夜雪原猎手",
      img: "assets/polar-wolf.jpg",
      lead: "北极驯鹿在数月无光的极夜里，必须时刻提防的白色顶级捕食者。",
      soundLabel: "聆听极夜雪原远方狼嚎声景",
      kpis: [
        { val: "群体协作", lab: "雪原围猎策略" },
        { val: "纯白冬毛", lab: "极地隐蔽优势" },
        { val: "驯鹿天敌", lab: "生态捕食关系" },
        { val: "长距追踪", lab: "耐力型猎手" },
      ],
      chapters: [
        {
          title: "白色幽灵带来的生存倒逼",
          body: "在被蓝光微弱照亮的北极极夜里，全身雪白的北极狼极具隐蔽性。对于必须外出扒雪觅食地衣和迁徙的驯鹿而言，哪怕晚一秒察觉狼群突袭，都意味着生死之别。",
        },
        {
          title: "为何驯鹿宁愿牺牲清晰度？",
          body: "正因为面对北极狼这样的雪地捕食者，驯鹿冬季蓝色反光膜带来的<strong>千倍感光提升</strong>才显得弥足珍贵——即便画面略带薄雾般的模糊，只要能在昏暗雪坡上抢先捕捉到异动轮廓，就赢得了逃生先机。",
        },
      ],
      note: "捕食与反捕食的进化军备竞赛：北极狼的雪地潜行，正是驱动驯鹿磨炼冬日“眼”技的重要自然选择压力之一。",
    },
  };

  const QUIZ_DATA = [
    {
      q: "1. 驯鹿冬季眼睛变蓝，真正发生变色的核心结构是哪里？",
      opts: [
        "A. 虹膜中的黑色素细胞",
        "B. 眼底的反光膜（Tapetum Lucidum）",
        "C. 角膜表面的防冻泪液层",
      ],
      answer: 1,
      explain: "答对了！很多人误以为是虹膜，其实变色核心是眼底反光膜，它像内置镜子让光线被二次接收。",
    },
    {
      q: "2. 极夜期间驯鹿瞳孔持续放大、眼压升高，会使反光膜中的 I 型胶原纤维发生什么变化？",
      opts: [
        "A. 纤维被压缩更紧密、间距变小，从而反射蓝光",
        "B. 纤维间距变宽拉长，从而吸收蓝光",
        "C. 纤维分泌蓝色天然色素颗粒",
      ],
      answer: 0,
      explain: "完全正确！这是纯物理结构变化——眼压升高压缩胶原纤维间距，就像给眼睛“换轮胎”适配蓝光路况。",
    },
    {
      q: "3. 驯鹿冬眼变蓝让感光能力提升上千倍，它付出的进化代价是什么？",
      opts: [
        "A. 春天到来后无法再恢复金绿色",
        "B. 完全失去白天活动能力",
        "C. 视力变得相对模糊，如隔薄雾看东西",
      ],
      answer: 2,
      explain: "精准掌握！在极夜里察觉雪地异动、躲避狼群远比看清细节重要，且春季光照恢复后可完全复原。",
    },
  ];

  /* ------------------------------------------------------------------------
     2. WEB AUDIO API: ZERO-DEPENDENCY ARCTIC SOUNDSCAPE & FX
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let windNodes = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playClickChime(freq = 640) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  function toggleAmbientWind() {
    const btn = document.getElementById("audioToggle");
    if (state.ambientPlaying && windNodes) {
      windNodes.master.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
      setTimeout(() => {
        try { windNodes.src.stop(); windNodes.lfo.stop(); } catch (_) {}
        windNodes = null;
      }, 420);
      state.ambientPlaying = false;
      btn.classList.remove("playing");
      return;
    }

    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 2.4;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.6;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 150;
    lfo.connect(lfoGain).connect(filter.frequency);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.8);

    src.connect(filter).connect(master).connect(ctx.destination);
    src.start();
    lfo.start();

    windNodes = { src, lfo, master };
    state.ambientPlaying = true;
    btn.classList.add("playing");
  }

  function playSpeciesSound(kind, buttonEl) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    buttonEl.classList.add("playing");
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";

    if (kind === "reindeer") {
      // Soft hoof-click + low polar grunt & crystalline shimmer
      osc.type = "triangle";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(105, now + 0.45);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(520, now + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(780, now + 1.1);
      filter.frequency.value = 900;
    } else if (kind === "wolf") {
      // Ethereal distant polar wolf howl
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(420, now + 0.45);
      osc.frequency.linearRampToValueAtTime(340, now + 1.55);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(520, now);
      osc2.frequency.linearRampToValueAtTime(840, now + 0.45);
      osc2.frequency.linearRampToValueAtTime(680, now + 1.55);
      filter.frequency.value = 1100;
    } else if (kind === "ptarmigan") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.setValueAtTime(250, now + 0.2);
      osc.frequency.setValueAtTime(290, now + 0.45);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(620, now);
      filter.frequency.value = 720;
    } else {
      // Arctic fox / hare crisp snowy acoustic cue
      osc.type = "sine";
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(390, now + 0.28);
      osc.frequency.setValueAtTime(540, now + 0.42);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.85);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(290, now);
      filter.frequency.value = 1400;
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.7);
    osc2.stop(now + 1.7);

    setTimeout(() => buttonEl.classList.remove("playing"), 1700);
  }

  /* ------------------------------------------------------------------------
     3. AMBIENT SNOW CANVAS & TOUCH RIPPLE / SPARK FX
     ------------------------------------------------------------------------ */
  function initSnow() {
    const canvas = document.getElementById("snowCanvas");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const flakes = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 42; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.8,
        vy: Math.random() * 0.65 + 0.28,
        vx: (Math.random() - 0.5) * 0.35,
        a: Math.random() * 0.5 + 0.2,
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.012) * 0.18;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        if (f.x < -4) f.x = w + 4;
        if (f.x > w + 4) f.x = -4;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(218, 244, 255, ${f.a})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function spawnTapFx(x, y) {
    const layer = document.getElementById("fxLayer");
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    layer.appendChild(ripple);
    setTimeout(() => ripple.remove(), 680);

    for (let i = 0; i < 5; i++) {
      const sp = document.createElement("span");
      sp.className = "spark";
      const ang = (Math.PI * 2 * i) / 5 + Math.random() * 0.5;
      const dist = 16 + Math.random() * 20;
      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
      sp.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
      layer.appendChild(sp);
      setTimeout(() => sp.remove(), 580);
    }
  }

  /* ------------------------------------------------------------------------
     4. ROUTING & PAGINATED NAVIGATION
     ------------------------------------------------------------------------ */
  const views = {
    gate: document.getElementById("view-gate"),
    home: document.getElementById("view-home"),
    reindeer: document.getElementById("view-reindeer"),
    "polar-night": document.getElementById("view-polar-night"),
    species: document.getElementById("view-species"),
  };

  function showView(viewKey) {
    Object.entries(views).forEach(([k, el]) => {
      if (k === viewKey) {
        el.classList.add("active");
        if (el.classList.contains("detail-view")) el.scrollTop = 0;
      } else {
        el.classList.remove("active");
      }
    });
    state.currentView = viewKey;

    // Anchor global floating return pill strictly for detail views
    const fab = document.getElementById("globalFab");
    if (fab) {
      if (viewKey === "reindeer" || viewKey === "species") {
        fab.classList.remove("hidden");
        fab.dataset.gotoHome = "5";
        fab.textContent = "← 返回极地邻居图鉴";
      } else if (viewKey === "polar-night") {
        fab.classList.remove("hidden");
        fab.dataset.gotoHome = "2";
        fab.textContent = "← 返回极夜蓝光滤镜";
      } else {
        fab.classList.add("hidden");
      }
    }
  }

  function renderDots() {
    const dotsWrap = document.getElementById("pageDots");
    dotsWrap.innerHTML = "";
    for (let i = 1; i <= TOTAL_PAGES; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "page-dot";
      btn.setAttribute("aria-label", `第 ${i} 页`);
      if (state.visitedPages.has(i)) btn.classList.add("visited");
      if (i === state.currentPage) btn.classList.add("current");
      btn.addEventListener("click", () => goToPage(i));
      dotsWrap.appendChild(btn);
    }
  }

  function goToPage(target, updateHash = true) {
    const next = Math.max(1, Math.min(TOTAL_PAGES, target));
    if (next === state.currentPage && state.currentView === "home") return;
    if (state.pageLocked) return;

    const prev = state.currentPage;
    const isForward = next >= prev;
    state.pageLocked = true;

    const pages = document.querySelectorAll("#pages .page");
    pages.forEach((p) => {
      const idx = Number(p.dataset.page);
      p.classList.remove("exit-left", "from-left");
      if (idx === prev && idx !== next) {
        p.classList.remove("active");
        if (isForward) p.classList.add("exit-left");
      }
      if (idx === next) {
        if (!isForward) {
          p.classList.add("from-left");
          void p.offsetWidth;
          p.classList.remove("from-left");
        }
        p.classList.add("active");
        const body = p.querySelector(".page-body");
        if (body) body.scrollTop = 0;
      }
    });

    state.currentPage = next;
    state.visitedPages.add(next);
    renderDots();

    document.getElementById("pageCounter").textContent = `${String(next).padStart(2, "0")} / 0${TOTAL_PAGES}`;
    document.getElementById("prevPage").disabled = next === 1;
    const nextBtn = document.getElementById("nextPage");
    nextBtn.textContent = next === TOTAL_PAGES ? "重新浏览 ↺" : "下一页 ↓";

    if (updateHash) {
      history.replaceState(null, "", `#/home/${next}`);
    }

    setTimeout(() => { state.pageLocked = false; }, 380);
  }

  function openSpecies(slug) {
    const data = SPECIES_DATA[slug];
    if (!data) return;

    document.getElementById("spHeroImg").src = data.img;
    document.getElementById("spHeroImg").alt = data.name;
    document.getElementById("spEyebrow").textContent = data.eyebrow;
    document.getElementById("spName").textContent = data.name;
    document.getElementById("spLatin").textContent = data.latin;
    document.getElementById("spLead").textContent = data.lead;

    const kpiWrap = document.getElementById("spKpis");
    kpiWrap.innerHTML = data.kpis
      .map(
        (k) => `
      <div class="paper-card kpi tilt">
        <span class="tape"></span>
        <div class="kpi-val">${k.val}</div>
        <div class="kpi-lab">${k.lab}</div>
      </div>`
      )
      .join("");

    const sBtn = document.getElementById("spSoundBtn");
    sBtn.dataset.sound = slug;
    document.getElementById("spSoundTxt").textContent = data.soundLabel;

    document.getElementById("spChapters").innerHTML = data.chapters
      .map(
        (c, i) => `
      <div class="chapter">
        <span class="ch-num">0${i + 1}</span>
        <h3>${c.title}</h3>
        <p>${c.body}</p>
      </div>`
      )
      .join("");

    document.getElementById("spNote").innerHTML = `<strong>极地观察笔记：</strong>${data.note}`;
    showView("species");
  }

  function applyHashRoute() {
    const h = window.location.hash || "#/";
    if (h === "#/" || h === "") {
      showView("gate");
      return;
    }
    if (h.startsWith("#/home")) {
      const m = h.match(/^#\/home\/(\d+)/);
      const p = m ? Number(m[1]) : state.currentPage;
      showView("home");
      goToPage(p, false);
      return;
    }
    if (h === "#/reindeer") {
      showView("reindeer");
      return;
    }
    if (h === "#/polar-night") {
      showView("polar-night");
      return;
    }
    if (h.startsWith("#/species/")) {
      const slug = h.replace("#/species/", "");
      openSpecies(slug);
      return;
    }
    showView("gate");
  }

  function navigateTo(hash) {
    if (window.location.hash === hash) {
      applyHashRoute();
    } else {
      window.location.hash = hash;
    }
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE LAB 1: OZONE BLUE LIGHT FILTER (Page 2)
     ------------------------------------------------------------------------ */
  function initOzoneLab() {
    const stage = document.getElementById("ozoneStage");
    const caption = document.getElementById("ozoneCaption");
    const btns = document.querySelectorAll("#ozoneLab .seg-btn");

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.sky;
        stage.dataset.sky = mode;
        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        playClickChime(mode === "winter" ? 480 : 720);

        if (mode === "winter") {
          caption.innerHTML =
            "<strong>冬季极夜蓝光：</strong>太阳躲在地平线下，臭氧层吸收绿、黄、橙光后，微弱<strong>蓝光</strong>成为唯一穿透的光线，占驯鹿冬季白昼的 <strong>1/3</strong>。";
        } else {
          caption.innerHTML =
            "<strong>夏季极昼全光谱：</strong>太阳高悬且日照充足，全光谱强光直达苔原，驯鹿瞳孔收缩，眼底反光膜保持<strong>金绿色</strong>以适配强光环境。";
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE LAB 2: SEASONAL EYE & COLLAGEN LATTICE CANVAS (Page 3)
     ------------------------------------------------------------------------ */
  let collagenTick = 0;

  function updateSeasonLab(val) {
    state.seasonVal = val;
    const t = val / 100; // 0 = Summer, 1 = Winter

    // Crossfade macro eye images
    const winterImg = document.getElementById("eyeWinterLayer");
    winterImg.style.opacity = t.toFixed(2);

    // Update season badge & slider readout
    const tag = document.getElementById("eyeSeasonTag");
    const readout = document.getElementById("seasonReadout");
    const telePupil = document.getElementById("telePupil");
    const telePressure = document.getElementById("telePressure");
    const teleSpacing = document.getElementById("teleSpacing");
    const teleColor = document.getElementById("teleColor");

    const nm = Math.round(555 - t * 105); // 555nm golden-green -> 450nm deep blue

    if (t < 0.35) {
      tag.textContent = "夏季极昼 · 金绿";
      tag.style.color = "#f2cf66";
      readout.textContent = "6月 · 极昼盛夏";
      readout.style.color = "#f2cf66";
      telePupil.textContent = "自然收缩";
      telePressure.textContent = "眼压较低";
      teleSpacing.textContent = "纤维舒展宽松";
      teleColor.textContent = `金绿光 (~${nm}nm)`;
      teleColor.style.color = "#ebc25d";
    } else if (t < 0.72) {
      tag.textContent = "春秋过渡 · 蓝绿";
      tag.style.color = "#6ee6c8";
      readout.textContent = "10月 · 季节切换中";
      readout.style.color = "#6ee6c8";
      telePupil.textContent = "逐步扩张";
      telePressure.textContent = "眼压温和上升";
      teleSpacing.textContent = "纤维逐步收紧";
      teleColor.textContent = `青绿光 (~${nm}nm)`;
      teleColor.style.color = "#6ee6c8";
    } else {
      tag.textContent = "冬季极夜 · 深蓝";
      tag.style.color = "#72e0ff";
      readout.textContent = "12月 · 极夜深冬";
      readout.style.color = "#72e0ff";
      telePupil.textContent = "持续放大";
      telePressure.textContent = "眼压显著升高";
      teleSpacing.textContent = "紧密压缩";
      teleColor.textContent = `深蓝光 (~${nm}nm)`;
      teleColor.style.color = "#72e0ff";
    }

    document.querySelectorAll("#eyeLab .preset-btn").forEach((b) => {
      const target = Number(b.dataset.seasonVal);
      b.classList.toggle("active", Math.abs(target - val) < 25);
    });
  }

  function initCollagenCanvas() {
    const canvas = document.getElementById("collagenCanvas");
    const ctx = canvas.getContext("2d");

    function render() {
      collagenTick += 0.04;
      const t = state.seasonVal / 100; // 0 = summer, 1 = winter
      const w = canvas.width;
      const h = canvas.height;

      // Dynamic background gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, t > 0.5 ? "#04162d" : "#15251a");
      bg.addColorStop(1, "#020b14");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Interpolate reflected color (Gold-green #e6c64d -> Sapphire #3898ff)
      const r = Math.round(230 + (56 - 230) * t);
      const g = Math.round(198 + (165 - 198) * t);
      const b = Math.round(77 + (255 - 77) * t);
      const reflectRGB = `rgb(${r},${g},${b})`;

      // Draw incoming light rays from top & reflected rays bouncing back
      for (let i = 0; i < 3; i++) {
        const rx = 38 + i * 52;
        const pulse = (Math.sin(collagenTick * 2 + i) + 1) * 0.5;
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.28 + pulse * 0.48})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rx - 14, 8);
        ctx.lineTo(rx, 39);
        ctx.lineTo(rx + 14, 8);
        ctx.stroke();

        // Moving photon dot
        const prog = (collagenTick * 0.6 + i * 0.33) % 1;
        let px, py;
        if (prog < 0.5) {
          const p = prog * 2;
          px = rx - 14 + 14 * p;
          py = 8 + 31 * p;
        } else {
          const p = (prog - 0.5) * 2;
          px = rx + 14 * p;
          py = 39 - 31 * p;
        }
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = reflectRGB;
        ctx.fill();
      }

      // Draw Type-I Collagen Fiber Lattice (compresses vertically & horizontally as t -> 1!)
      const spacingX = 28 - t * 9.5; // 28px in summer -> 18.5px compressed in winter
      const spacingY = 16.5 - t * 3.5; // 16.5px in summer -> 13px compressed in winter (clears bottom pill cleanly)
      const rows = 4;
      const cols = 6;
      const startY = 66 + t * 7;

      // Pressure label clearly separated between rays and fiber lattice
      if (t > 0.25) {
        ctx.fillStyle = `rgba(114, 224, 255, ${(t - 0.2) * 0.9})`;
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("↓ 眼压压缩纤维间距 ↓", w / 2, 55);
      } else {
        ctx.fillStyle = "rgba(235, 194, 93, 0.9)";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("↔ 眼压回落 纤维舒展 ↔", w / 2, 55);
      }

      for (let row = 0; row < rows; row++) {
        const offset = (row % 2) * (spacingX * 0.5);
        const totalRowW = (cols - 1) * spacingX;
        const startX = (w - totalRowW) / 2;
        for (let col = 0; col < cols; col++) {
          const cx = startX + col * spacingX + offset - (row % 2 ? spacingX * 0.25 : 0);
          const cy = startY + row * spacingY;
          const breath = Math.sin(collagenTick + row + col) * 0.4;

          ctx.beginPath();
          ctx.arc(cx, cy + breath, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},0.28)`;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = reflectRGB;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy + breath, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
        }
      }

      requestAnimationFrame(render);
    }

    const slider = document.getElementById("seasonSlider");
    slider.addEventListener("input", (e) => updateSeasonLab(Number(e.target.value)));
    document.querySelectorAll("#eyeLab .preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.dataset.seasonVal);
        slider.value = val;
        updateSeasonLab(val);
        playClickChime(val === 100 ? 460 : 680);
      });
    });

    // Myth Flip Card
    const mythCard = document.getElementById("mythCard");
    const toggleFlip = () => {
      const flipped = mythCard.classList.toggle("flipped");
      mythCard.setAttribute("aria-pressed", String(flipped));
      playClickChime(flipped ? 740 : 520);
    };
    mythCard.addEventListener("click", toggleFlip);
    mythCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });

    updateSeasonLab(100);
    requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE LAB 3: 1000x VISION SPLIT CURTAIN (Page 4)
     ------------------------------------------------------------------------ */
  function initVisionLab() {
    const stage = document.getElementById("visionStage");
    const humanLayer = document.getElementById("visionHumanLayer");
    const divider = document.getElementById("visionDivider");
    const toast = document.getElementById("spotToast");
    const modeBtns = document.querySelectorAll("#visionLab .seg-btn");

    function setSplit(pct) {
      const clamped = Math.max(0, Math.min(100, pct));
      state.visionPct = clamped;
      humanLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      divider.style.left = `${clamped}%`;
      divider.setAttribute("aria-valuenow", String(Math.round(clamped)));
      divider.style.opacity = state.visionMode === "split" ? "1" : "0";
      divider.style.pointerEvents = state.visionMode === "split" ? "auto" : "none";
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.vision;
        state.visionMode = mode;
        modeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        playClickChime(mode === "reindeer" ? 620 : 480);

        if (mode === "human") {
          setSplit(100);
          toast.innerHTML = "<strong>人类极夜视角：</strong>在几乎漆黑的极夜雪原里，肉眼难以分辨雪下地衣与远方雪坡上潜伏的白色北极狼。";
        } else if (mode === "reindeer") {
          setSplit(0);
          toast.innerHTML = "<strong>驯鹿冬眼视角（×1000 感光）：</strong>蓝色反光膜大幅提亮雪原！虽然画面如隔薄雾略显模糊，但<strong>雪下地衣</strong>与<strong>雪坡异动（狼）</strong>一目了然。";
        } else {
          setSplit(50);
          toast.innerHTML = "👆 左右拖动中线，左侧为<strong>人类极夜视角</strong>，右侧为<strong>驯鹿冬眼视角（×1000 感光）</strong>。";
        }
      });
    });

    let dragging = false;
    function updateFromClientX(clientX) {
      const rect = stage.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      state.visionMode = "split";
      modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.vision === "split"));
      setSplit(pct);
    }

    divider.addEventListener("pointerdown", (e) => {
      dragging = true;
      divider.setPointerCapture(e.pointerId);
      e.stopPropagation();
    });
    divider.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    divider.addEventListener("pointerup", () => { dragging = false; });
    divider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setSplit(state.visionPct - 8);
      if (e.key === "ArrowRight") setSplit(state.visionPct + 8);
    });

    stage.addEventListener("click", (e) => {
      if (e.target.closest(".hotspot") || e.target.closest(".vision-divider")) return;
      if (state.visionMode === "split") updateFromClientX(e.clientX);
    });

    stage.querySelectorAll(".hotspot").forEach((hs) => {
      hs.addEventListener("click", (e) => {
        e.stopPropagation();
        playClickChime(780);
        if (hs.dataset.spot === "lichen") {
          toast.innerHTML = "<strong>🌿 雪下地衣（冬季主粮）：</strong>驯鹿在极夜里依然要靠敏锐的蓝光视觉定位并扒开积雪觅食地衣，熬过漫长寒冬。";
        } else {
          toast.innerHTML = "<strong>⚠️ 雪坡异动（北极狼）：</strong>即使成像略带薄雾感，只要第一时间捕捉到雪地轮廓异动，就能抢先躲避狼群突袭！";
        }
      });
    });

    setSplit(50);
  }

  /* ------------------------------------------------------------------------
     8. INTERACTIVE MINI QUIZ & COMMEMORATIVE STAMP (Page 6)
     ------------------------------------------------------------------------ */
  function renderQuiz() {
    const box = document.getElementById("quizContent");
    const prog = document.getElementById("quizProgress");
    const stamp = document.getElementById("stampReward");

    if (state.quizIndex >= QUIZ_DATA.length) {
      prog.textContent = "3 / 3 · 已完成";
      box.innerHTML = "";
      stamp.classList.remove("hidden");
      return;
    }

    const item = QUIZ_DATA[state.quizIndex];
    prog.textContent = `${state.quizIndex + 1} / ${QUIZ_DATA.length}`;
    stamp.classList.add("hidden");

    box.innerHTML = `
      <p class="quiz-q">${item.q}</p>
      <div class="quiz-opts">
        ${item.opts.map((o, idx) => `<button type="button" class="quiz-opt" data-idx="${idx}">${o}</button>`).join("")}
      </div>
      <div class="quiz-feedback" id="quizFb"></div>
    `;

    state.quizAnswered = false;
    box.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.quizAnswered) return;
        const chosen = Number(btn.dataset.idx);
        const fb = document.getElementById("quizFb");
        if (chosen === item.answer) {
          state.quizAnswered = true;
          state.quizScore++;
          btn.classList.add("correct");
          fb.textContent = item.explain;
          playClickChime(820);
          setTimeout(() => {
            state.quizIndex++;
            renderQuiz();
          }, 1250);
        } else {
          btn.classList.add("wrong");
          fb.textContent = "再想一想哦，提示就在前面的互动实验里！";
          playClickChime(300);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. GLOBAL EVENTS, SWIPE GESTURES & BOOTSTRAP
     ------------------------------------------------------------------------ */
  function initEvents() {
    // Enter Gate
    document.getElementById("enterGate").addEventListener("click", () => {
      playClickChime(680);
      navigateTo("#/home/1");
    });

    // Brand button -> Gate
    document.getElementById("brandBtn").addEventListener("click", () => {
      playClickChime(520);
      navigateTo("#/");
    });

    // Ambient Audio Toggle
    document.getElementById("audioToggle").addEventListener("click", toggleAmbientWind);

    // Bottom Page Nav
    document.getElementById("prevPage").addEventListener("click", () => {
      playClickChime(460);
      goToPage(state.currentPage - 1);
    });
    document.getElementById("nextPage").addEventListener("click", () => {
      playClickChime(580);
      if (state.currentPage === TOTAL_PAGES) {
        goToPage(1);
      } else {
        goToPage(state.currentPage + 1);
      }
    });

    // Restart button on Page 6
    document.getElementById("restartBtn").addEventListener("click", () => {
      state.quizIndex = 0;
      state.quizScore = 0;
      renderQuiz();
      goToPage(1);
    });

    // Delegate quick page jumps, routes, and sound buttons
    document.addEventListener("click", (e) => {
      spawnTapFx(e.clientX, e.clientY);

      const gotoPageBtn = e.target.closest("[data-goto-page]");
      if (gotoPageBtn) {
        playClickChime(620);
        showView("home");
        goToPage(Number(gotoPageBtn.dataset.gotoPage));
        return;
      }

      const gotoHomeBtn = e.target.closest("[data-goto-home]");
      if (gotoHomeBtn) {
        playClickChime(500);
        const p = Number(gotoHomeBtn.dataset.gotoHome);
        navigateTo(`#/home/${p}`);
        return;
      }

      const routeBtn = e.target.closest("[data-route]");
      if (routeBtn) {
        playClickChime(660);
        navigateTo(routeBtn.dataset.route);
        return;
      }

      const soundBtn = e.target.closest(".sound-btn");
      if (soundBtn) {
        playSpeciesSound(soundBtn.dataset.sound || "reindeer", soundBtn);
      }
    });

    // Touch swipe left/right between pages (ignoring horizontal rail & sliders)
    let touchStartX = 0, touchStartY = 0;
    const pagesEl = document.getElementById("pages");
    pagesEl.addEventListener(
      "touchstart",
      (e) => {
        if (e.target.closest(".animal-rail, .season-slider, .vision-stage")) {
          touchStartX = 0;
          return;
        }
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    pagesEl.addEventListener(
      "touchend",
      (e) => {
        if (!touchStartX) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0 && state.currentPage < TOTAL_PAGES) goToPage(state.currentPage + 1);
          if (dx > 0 && state.currentPage > 1) goToPage(state.currentPage - 1);
        }
        touchStartX = 0;
      },
      { passive: true }
    );

    // Keyboard navigation on Home
    window.addEventListener("keydown", (e) => {
      if (state.currentView !== "home") return;
      if (e.target.matches("input, button, [role='slider']")) return;
      if (e.key === "ArrowRight") goToPage(state.currentPage + 1);
      if (e.key === "ArrowLeft") goToPage(state.currentPage - 1);
    });

    window.addEventListener("hashchange", applyHashRoute);
  }

  function init() {
    initSnow();
    renderDots();
    initOzoneLab();
    initCollagenCanvas();
    initVisionLab();
    renderQuiz();
    initEvents();
    applyHashRoute();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
