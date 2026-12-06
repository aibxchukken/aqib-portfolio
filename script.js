(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const yearEl = document.querySelector("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 1. Mobile Navigation Drawer & Active Nav Tracking
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#nav");
  const topNav = document.querySelector("#top-nav");
  const navLinks = Array.from(document.querySelectorAll("#nav a"));

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      const icon = toggle.querySelector(".menu-icon-open");
      if (icon) icon.textContent = open ? "×" : "☰";
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        const icon = toggle.querySelector(".menu-icon-open");
        if (icon) icon.textContent = "☰";
      });
    });
  }

  const sectionTargets = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sectionTargets.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-38% 0px -50% 0px", threshold: 0.01 }
    );
    sectionTargets.forEach((sec) => navObserver.observe(sec));
  }

  // 2. Scroll Progress & Sticky Navbar State
  const scrollProgressEl = document.querySelector("#scroll-progress");
  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (topNav) topNav.classList.toggle("scrolled", scrollY > 24);
    if (scrollProgressEl) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      scrollProgressEl.style.transform = `scaleX(${ratio})`;
    }
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 3. Mouse-Following Spotlight & Hero Portrait Parallax
  const spotlight = document.querySelector("#cursor-spotlight");
  const heroSection = document.querySelector("#home");
  const heroPortrait = document.querySelector("#hero-portrait");
  const pointerState = { x: 0, y: 0, clientX: window.innerWidth * 0.5, clientY: window.innerHeight * 0.35 };

  if (!prefersReducedMotion) {
    let targetX = pointerState.clientX;
    let targetY = pointerState.clientY;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        pointerState.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointerState.y = -(e.clientY / window.innerHeight) * 2 + 1;

        if (heroSection && heroPortrait && e.pointerType !== "touch") {
          const rect = heroSection.getBoundingClientRect();
          if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            heroPortrait.style.transform = `translate3d(${(nx * 14).toFixed(1)}px, ${(ny * 10).toFixed(1)}px, 0)`;
          }
        }
      },
      { passive: true }
    );

    if (heroSection && heroPortrait) {
      heroSection.addEventListener("pointerleave", () => {
        heroPortrait.style.transform = "translate3d(0, 0, 0)";
      });
    }

    const animateSpotlight = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      if (spotlight) {
        spotlight.style.background = `radial-gradient(620px circle at ${currentX}px ${currentY}px, rgba(140, 76, 255, 0.16), rgba(217, 70, 239, 0.06) 35%, transparent 70%)`;
      }
      window.requestAnimationFrame(animateSpotlight);
    };
    window.requestAnimationFrame(animateSpotlight);
  }

  // 4. Role Rotator
  const rotatingRoleEl = document.querySelector("#rotating-role");
  const roles = [
    "Full-Stack & Cross-Platform Developer",
    "Creative Technologist & 3D Web Builder",
    "Visual Designer, Photographer & Editor",
    "Co-Founder at Argon Studio",
  ];
  if (rotatingRoleEl) {
    let roleIdx = 0;
    window.setInterval(() => {
      rotatingRoleEl.classList.add("is-switching");
      window.setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        rotatingRoleEl.textContent = roles[roleIdx];
        rotatingRoleEl.classList.remove("is-switching");
      }, 240);
    }, 3000);
  }

  // 5. Three.js 3D Hero Scene (Orbital Rings, Crystal Core, Floating Spatial Text & Particles)
  const initThreeHero = () => {
    const canvas = document.querySelector("#hero-3d-canvas");
    if (!canvas || !window.THREE || prefersReducedMotion) return;

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const resize = () => {
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: 640 };
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      return width < 760;
    };

    let isMobile = resize();

    // Lights
    scene.add(new THREE.AmbientLight(0x4c1d95, 0.9));
    const dirLight1 = new THREE.DirectionalLight(0xc084fc, 1.9);
    dirLight1.position.set(4, 5, 4);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 1.3);
    dirLight2.position.set(-4, -3, 2);
    scene.add(dirLight2);

    const accentLight = new THREE.PointLight(0xd946ef, 10, 14);
    accentLight.position.set(0, 1.5, 1.5);
    scene.add(accentLight);

    const mouseLight = new THREE.PointLight(0xb995ff, 16, 14);
    mouseLight.position.set(0, 0, 3.2);
    scene.add(mouseLight);

    // Orbital Rig
    const rig = new THREE.Group();
    scene.add(rig);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.032, 24, 110),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x6c12ed,
        emissiveIntensity: 1.45,
        metalness: 0.85,
        roughness: 0.18,
      })
    );
    rig.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.018, 20, 100),
      new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        emissive: 0xc026d3,
        emissiveIntensity: 1.15,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    ring2.rotation.set(Math.PI / 2.4, 0.4, 0);
    rig.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(2.92, 0.012, 16, 96),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x6366f1,
        emissiveIntensity: 0.95,
        metalness: 0.8,
        roughness: 0.22,
      })
    );
    ring3.rotation.set(-Math.PI / 3.2, -0.35, 0.5);
    rig.add(ring3);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 1),
      new THREE.MeshStandardMaterial({
        color: 0x4c1d95,
        emissive: 0x6c12ed,
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.45,
        wireframe: true,
      })
    );
    core.position.set(0, 0, -0.3);
    rig.add(core);

    const gem1 = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf0abfc,
        emissive: 0xd946ef,
        emissiveIntensity: 1.6,
        metalness: 0.8,
        roughness: 0.15,
      })
    );
    gem1.position.set(2.15, 0.25, 0.35);
    rig.add(gem1);

    const gem2 = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.4,
        metalness: 0.8,
        roughness: 0.15,
      })
    );
    gem2.position.set(-2.05, -0.55, 0.55);
    rig.add(gem2);

    // 3D Floating Typography Planes
    const createTextPlane = (label, color, opacity) => {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 160;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.font = "700 84px Oswald, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.fillText(label, c.width / 2, c.height / 2);

      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity,
        depthWrite: false,
      });
      return new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.65), mat);
    };

    const textAibx = createTextPlane("AIBX", "#c084fc", 0.32);
    const textYear = createTextPlane("2026", "#e879f9", 0.28);
    scene.add(textAibx);
    scene.add(textYear);

    const applyResponsiveRig = () => {
      if (isMobile) {
        rig.scale.setScalar(0.72);
        rig.position.set(0, -0.25, -0.9);
        textAibx.position.set(-1.25, 0.25, -2.1);
        textYear.position.set(1.2, 0.85, -2.1);
      } else {
        rig.scale.setScalar(1);
        rig.position.set(0.3, 0.05, -0.8);
        textAibx.position.set(-3.1, 1.55, -2.2);
        textYear.position.set(3.25, 1.4, -2.3);
      }
    };
    applyResponsiveRig();

    // Floating Particles
    const particleCount = isMobile ? 75 : 150;
    const posArr = new Float32Array(particleCount * 3);
    const colArr = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x8c4cff),
      new THREE.Color(0xc084fc),
      new THREE.Color(0xe879f9),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xf5d0fe),
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      posArr[i3] = (Math.random() - 0.5) * 14;
      posArr[i3 + 1] = (Math.random() - 0.5) * 9;
      posArr[i3 + 2] = (Math.random() - 0.5) * 7 - 1;
      const col = palette[i % palette.length];
      colArr[i3] = col.r;
      colArr[i3 + 1] = col.g;
      colArr[i3 + 2] = col.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 0.055,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(particles);

    let lastTime = performance.now();
    const animate = (now) => {
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now * 0.001;

      rig.rotation.y += (pointerState.x * 0.36 - rig.rotation.y) * 0.05;
      rig.rotation.x += (-pointerState.y * 0.26 - rig.rotation.x) * 0.05;
      rig.position.y = (isMobile ? -0.25 : 0.05) + Math.sin(t * 1.1) * 0.12;

      ring1.rotation.z += delta * 0.22;
      ring1.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.12;
      ring2.rotation.z -= delta * 0.18;
      ring2.rotation.y = Math.cos(t * 0.35) * 0.25;
      ring3.rotation.x += delta * 0.14;
      ring3.rotation.y += delta * 0.2;
      core.rotation.y += delta * 0.32;
      core.rotation.x += delta * 0.15;

      textAibx.rotation.y = 0.24 + Math.sin(t * 0.6) * 0.08;
      textYear.rotation.y = -0.26 + Math.cos(t * 0.55) * 0.08;

      particles.rotation.y += delta * 0.035;
      particles.rotation.x = Math.sin(t * 0.18) * 0.08;

      mouseLight.position.x += (pointerState.x * 4.5 - mouseLight.position.x) * 0.08;
      mouseLight.position.y += (pointerState.y * 3.0 - mouseLight.position.y) * 0.08;

      renderer.render(scene, camera);
      window.requestAnimationFrame(animate);
    };

    window.addEventListener("resize", () => {
      isMobile = resize();
      applyResponsiveRig();
    });

    window.requestAnimationFrame(animate);
  };

  initThreeHero();

  // 6. Lenis Smooth Scroll + GSAP ScrollTrigger Animations
  const initMotion = () => {
    const hasGsap = typeof window.gsap !== "undefined";
    const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
    const hasLenis = typeof window.Lenis !== "undefined";

    if (hasGsap && hasScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    if (!prefersReducedMotion && hasLenis) {
      const lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      lenis.on("scroll", () => {
        if (hasScrollTrigger) window.ScrollTrigger.update();
      });

      if (hasGsap) {
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          window.requestAnimationFrame(raf);
        };
        window.requestAnimationFrame(raf);
      }

      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
          const href = anchor.getAttribute("href");
          if (!href || href === "#") return;
          const target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();
          lenis.scrollTo(target, { offset: -80, duration: 1.1 });
        });
      });
    }

    if (prefersReducedMotion || !hasGsap) return;

    const gsap = window.gsap;

    // Hero entrance choreography
    const runHeroEntrance = () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-copy .eyebrow", { y: 16, opacity: 0, duration: 0.55 })
        .from(".title-line-1", { y: 28, rotateX: 45, opacity: 0, duration: 0.7 }, "-=0.35")
        .from(".title-line-2", { y: 34, rotateX: 45, opacity: 0, duration: 0.75 }, "-=0.52")
        .from(".hero-role-rotator, .hero-intro, .socials a", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
        }, "-=0.45")
        .from(".hero-photo-wrap", { scale: 0.94, y: 24, opacity: 0, duration: 0.85 }, "-=0.65")
        .from(".hero-connect", { x: 18, y: 18, opacity: 0, duration: 0.65 }, "-=0.6");
    };

    // Preloader progress -> Hero Entrance
    const preloader = document.querySelector("#preloader");
    const percentEl = document.querySelector("#preloader-percent");
    const fillEl = document.querySelector("#preloader-fill");

    if (preloader) {
      const start = performance.now();
      const duration = 700;
      const tickLoader = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const pct = Math.round(eased * 100);
        if (percentEl) percentEl.textContent = `${pct}%`;
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (t < 1) {
          window.requestAnimationFrame(tickLoader);
        } else {
          window.setTimeout(() => {
            preloader.classList.add("is-done");
            runHeroEntrance();
          }, 120);
        }
      };
      window.requestAnimationFrame(tickLoader);
    } else {
      runHeroEntrance();
    }

    // ScrollTrigger section reveals & aurora parallax
    if (hasScrollTrigger) {
      gsap.to(".orb-1, .orb-3", {
        yPercent: -15,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
      gsap.to(".orb-2", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });

      const staggerGroups = [
        { trigger: "#about", targets: "#about .section-label, #about .about-heading, #about .about-image, #about .about-text > p, #about .fact-item" },
        { trigger: "#skills", targets: "#skills .section-label, #skills .skills-title, #skills .skill-card" },
        { trigger: "#work", targets: "#work .section-label, #work .work-heading, #work .project, #work .project-flagship" },
        { trigger: "#social-work", targets: "#social-work .section-label, #social-work .social-work-heading, #social-work .work-profile-card" },
        { trigger: "#contact", targets: "#contact .section-label, #contact .contact-inner > *, #contact .contact-card" },
      ];

      staggerGroups.forEach(({ trigger, targets }) => {
        gsap.from(targets, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger, start: "top 82%", once: true },
        });
      });
    }
  };

  initMotion();

  // 7. 3D CSS Tilt Cards
  if (!prefersReducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      const maxTilt = Number(card.getAttribute("data-tilt") || 8);
      card.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = ((0.5 - py) * maxTilt * 2).toFixed(2);
        const ry = ((px - 0.5) * maxTilt * 2).toFixed(2);
        card.style.transition = "transform 110ms ease-out";
        card.style.transform = `perspective(1050px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.015, 1.015, 1.015)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transition = "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)";
        card.style.transform = "perspective(1050px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      });
    });
  }

  // 8. ILA Foundation Management System Interactive Platform Switcher
  const ilaPlatforms = {
    web: {
      title: "Web Application",
      sub: "Browser Admin & Department Portal",
      targets: ["Web Console", "Role-Based Access", "Live Workflow Sync"],
      metrics: [
        { label: "Departments", value: "12 Active", status: "✓ Operational" },
        { label: "Admin Workflows", value: "98.4% SLA", status: "✓ Automated" },
        { label: "API Gateway", value: "REST / JSON", status: "✓ Connected" },
      ],
    },
    mobile: {
      title: "Mobile Application",
      sub: "Flutter Native Field & Executive App",
      targets: ["Android", "iOS", "Offline-Ready Sync"],
      metrics: [
        { label: "Android & iOS", value: "Unified Dart", status: "✓ Compiled" },
        { label: "Field Approvals", value: "Real-Time", status: "✓ Push Sync" },
        { label: "Department Tasks", value: "Role Scoped", status: "✓ Active" },
      ],
    },
    desktop: {
      title: "Desktop Interface",
      sub: "Native Foundation Operations Suite",
      targets: ["Windows", "macOS", "High-Density Reports"],
      metrics: [
        { label: "Windows / macOS", value: "Native Shell", status: "✓ 60 FPS" },
        { label: "PostgreSQL Core", value: "ACID Sync", status: "✓ Encrypted" },
        { label: "Audit & Records", value: "Multi-Dept", status: "✓ Indexed" },
      ],
    },
  };

  const ilaTabs = document.querySelectorAll(".ila-tab");
  const ilaScreen = document.querySelector("#ila-screen");
  const ilaTitle = document.querySelector("#ila-screen-title");
  const ilaSub = document.querySelector("#ila-screen-sub");
  const ilaTargets = document.querySelector("#ila-screen-targets");
  const ilaMetrics = document.querySelector("#ila-metrics");

  ilaTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-platform");
      const data = ilaPlatforms[key];
      if (!data || !ilaScreen) return;

      ilaTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });

      ilaScreen.classList.add("is-switching");
      window.setTimeout(() => {
        if (ilaTitle) ilaTitle.textContent = data.title;
        if (ilaSub) ilaSub.textContent = data.sub;
        if (ilaTargets) {
          ilaTargets.innerHTML = data.targets.map((item) => `<span>${item}</span>`).join("");
        }
        if (ilaMetrics) {
          ilaMetrics.innerHTML = data.metrics
            .map(
              (m) => `
              <div class="ila-metric-card">
                <small>${m.label}</small>
                <strong>${m.value}</strong>
                <span class="metric-ok">${m.status}</span>
              </div>`
            )
            .join("");
        }
        ilaScreen.classList.remove("is-switching");
      }, 150);
    });
  });

  // 9. Project Details Modal (Projects 04 & 05 without invented URLs)
  const modalDetails = {
    "smile-vacation-camp": {
      eyebrow: "PROJECT 04 · MOBILE APP · FLUTTER",
      title: "Smile Vacation Camp",
      category: "Mobile Application · Flutter",
      desc: "Mobile application project built using Flutter.",
      platforms: ["Android", "iOS"],
      tech: ["Flutter", "Dart", "Mobile UI", "Cross-Platform"],
    },
    "ila-foundation": {
      eyebrow: "PROJECT 05 · CROSS-PLATFORM SYSTEM",
      title: "ILA Foundation Management System",
      category: "Web Application · Mobile Application · Cross-Platform",
      desc: "A comprehensive digital management ecosystem designed for foundation operations, administration, departments and organizational workflows.",
      platforms: [
        "Web Application",
        "Mobile Application",
        "Desktop Interface",
        "Android",
        "iOS",
        "Windows",
        "macOS",
      ],
      tech: ["Flutter", "Dart", "Backend API", "PostgreSQL"],
    },
  };

  const modal = document.querySelector("#project-modal");
  const modalClose = document.querySelector("#modal-close");
  const modalBackdrop = document.querySelector("#modal-backdrop");
  const modalEyebrow = document.querySelector("#modal-eyebrow");
  const modalTitle = document.querySelector("#modal-title");
  const modalCategory = document.querySelector("#modal-category");
  const modalDesc = document.querySelector("#modal-desc");
  const modalPlatforms = document.querySelector("#modal-platforms");
  const modalTech = document.querySelector("#modal-tech");

  const closeModal = () => {
    if (modal) modal.hidden = true;
  };

  document.querySelectorAll("[data-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-project");
      const info = modalDetails[id];
      if (!info || !modal) return;
      if (modalEyebrow) modalEyebrow.textContent = info.eyebrow;
      if (modalTitle) modalTitle.textContent = info.title;
      if (modalCategory) modalCategory.textContent = info.category;
      if (modalDesc) modalDesc.textContent = info.desc;
      if (modalPlatforms) {
        modalPlatforms.innerHTML = info.platforms.map((p) => `<span>${p}</span>`).join("");
      }
      if (modalTech) {
        modalTech.innerHTML = info.tech.map((t) => `<span>${t}</span>`).join("");
      }
      modal.hidden = false;
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });
})();
