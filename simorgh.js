/*!
 * Simorgh & Zal
 * Copyright (c) 2026 Farid Zellipour
 *
 * Licensed under the Source First License 1.1.
 * See https://github.com/SimorghAndZal/simorghandzal.github.io/blob/main/LICENSE for full terms.
 *
 * SVG icons from Feather licensed under the MIT License.
 * Playfair Display SC and Poppins WOFF2 fonts licensed under the SIL Open Font License 1.1.
 */

/*
 * Enables strict mode to prevent accidental global variables, enforce frozen
 * configuration objects, and surface silent runtime errors.
 */
'use strict';

/*
 * Initializes the Simorgh and Zal game on every matching widget container
 * in the document, keeping all custom fonts, strings, styles, and
 * reusable UI helpers centralized at the top of the module.
 */
(function initSimorghWidget() {
  /*
   * Feature flags.
   */
  const ALLOW_FULLSCREEN = true;

  /*
   * Resolves asset URLs relative to this script's own directory so custom font
   * files placed alongside the script load portably on any host or path.
   */
  const SCRIPT_BASE_URL = (document.currentScript && document.currentScript.src)
    ? new URL('./', document.currentScript.src).href
    : new URL('./', window.location.href).href;

  /*
   * Core simulation constants, timing durations, and buffer capacities.
   */
  const TAU = Math.PI * 2;
  const CULL_MARGIN = 10;
  const PLAY_HEIGHT = 540;
  const MIN_WORLD_WIDTH = 340;
  const GROUND_HEIGHT = 44;
  const GROUND_OVERDRAW = 20;
  const GRAVITY = 1460;
  const FLAP_VELOCITY = -430;
  const MAX_FALL_SPEED = 560;
  const READY_SPEED = 70;
  const BASE_SPEED = 210;
  const MAX_SPEED = 280;
  const START_RAMP_SEC = 1.35;
  const RESTART_RAMP_SEC = 0.85;
  const MAX_OBSTACLE_SPACING = 310;
  const BIRD_RADIUS = 13.5;
  const RESTART_COOLDOWN_SEC = 0.38;
  const UI_ENTER_SEC = 0.42;
  const MENU_EXIT_SEC = 0.36;
  const PLAY_HUD_ENTER_SEC = 0.34;
  const PROMPT_MIN_SCALE = 0.8;
  const IDLE_RETURN_DELAY_SEC = 10;
  const BLUR_HALF_SEC = 0.55;
  const MAX_TRANSITION_BLUR_PX = 14;
  const TOUCH_MOUSE_GUARD_MS = 400;
  const MOUSE_REVEAL_PX = 2;
  const ICON_SIZE_PX = 18;
  const TAIL_TRAIL_LENGTH = 15;
  const TAIL_SEG_LEN = 5.6;
  const HAIR_TRAIL_LENGTH = 11;
  const HAIR_SEG_LEN = 4.6;
  const CLOUD_SCALE = 1.5;
  const CLOUD_SPEED = 14;
  const CLOUD_MIN_GAP = 85;
  const CLOUD_MAX_GAP = 185;
  const CLOUD_MIN_Y = 0.10;
  const CLOUD_MAX_Y = 0.34;
  const CLOUD_MIN_Y_DIFF = 0.07;
  const SNOW_STEP_PX = 24;
  const PARTICLE_POOL_SIZE = 44;
  const SNOW_COUNT = 26;
  const INTERACTIVE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A']);

  /*
   * Custom WOFF2 font files located next to this script.
   */
  const CUSTOM_FONTS = Object.freeze([
    Object.freeze({
      family: 'Playfair Display SC',
      file: 'assets/playfair-display-sc-v18-latin-700.woff2',
      format: 'woff2',
      weight: '700',
      style: 'normal'
    }),
    Object.freeze({
      family: 'Poppins',
      file: 'assets/poppins-v24-latin-600.woff2',
      format: 'woff2',
      weight: '600',
      style: 'normal'
    }),
    Object.freeze({
      family: 'Poppins',
      file: 'assets/poppins-v24-latin-700.woff2',
      format: 'woff2',
      weight: '700',
      style: 'normal'
    })
  ]);

  /*
   * Font stacks shared across all canvas HUD and prompt overlay elements.
   */
  const FONTS = Object.freeze({
    serif: '"Playfair Display SC", Georgia, "Times New Roman", serif',
    sans: '"Poppins", system-ui, -apple-system, sans-serif'
  });

  const SCORE_FONT = `700 44px ${FONTS.sans}`;

  /*
   * All user-facing copy, URLs, DOM selectors, class names, and storage keys.
   */
  const STRINGS = Object.freeze({
    styleId: 'simorgh-widget-styles',
    storageKey: 'zal_simorgh_best_score',
    containerSelector: '[data-simorgh-game]',
    stageClass: 'simorgh-stage',
    canvasClass: 'simorgh-canvas',
    iconButtonClass: 'simorgh-icon-btn',
    fsButtonClass: 'simorgh-fs-btn',
    infoButtonClass: 'simorgh-info-btn',
    visibleClass: 'is-visible',
    openClass: 'is-open',
    passthroughClass: 'is-passthrough',
    hasCloseClass: 'has-close',
    promptBackdropClass: 'simorgh-prompt-backdrop',
    promptCardClass: 'simorgh-prompt-card',
    promptCloseClass: 'simorgh-prompt-close',
    promptTextClass: 'simorgh-prompt-text',
    promptLinkClass: 'simorgh-prompt-link',
    promptStatsClass: 'simorgh-prompt-stats',
    promptStatClass: 'simorgh-prompt-stat',
    promptValueClass: 'simorgh-prompt-value',
    pseudoFsClass: 'simorgh-pseudo-fullscreen',
    hideCursorClass: 'simorgh-hide-cursor',
    canvasAriaLabel: 'Simorgh and Zal game',
    enterFullscreenLabel: 'Enter fullscreen',
    exitFullscreenLabel: 'Exit fullscreen',
    infoButtonLabel: 'About this game',
    gameOverPromptLabel: 'Run summary',
    closeButtonLabel: 'Close',
    titleLineTop: 'Simorgh',
    titleLineMid: '&',
    titleLineBottom: 'Zal',
    infoCreditText: 'Created by Farid Zellipour',
    githubButtonText: 'Star on GitHub',
    githubRepoUrl: 'https://github.com/SimorghAndZal/simorghandzal.github.io',
    scoreStatLabel: 'PEAKS CLEARED',
    bestStatLabel: 'BEST',
    newBestStatLabel: 'NEW BEST'
  });

  /*
   * Declarative multi-line title specification pre-laid out on resize.
   */
  const TITLE_LINES = Object.freeze([
    Object.freeze({ text: STRINGS.titleLineTop, weight: 700, size: 48, family: FONTS.serif, lineHeight: 0.96 }),
    Object.freeze({ text: STRINGS.titleLineMid, weight: 700, size: 24, family: FONTS.serif, lineHeight: 1.08 }),
    Object.freeze({ text: STRINGS.titleLineBottom, weight: 700, size: 48, family: FONTS.serif, lineHeight: 0.96 })
  ]);

  /*
   * Shared UI typography and border tokens reused verbatim across every HUD
   * element, prompt, and control for complete visual consistency.
   */
  const UI_TEXT_COLOR = '#eef6ff';
  const UI_BORDER = Object.freeze({
    color: 'rgba(255, 255, 255, 0.22)',
    width: 1,
    style: 'solid'
  });

  /*
   * Visual theme tokens, gradients, entity palettes, and unified prompt styles.
   */
  const STYLES = Object.freeze({
    sky: Object.freeze({
      gradient: [
        [0, '#09132d'],
        [0.32, '#182f60'],
        [0.66, '#504274'],
        [0.88, '#c97856'],
        [1, '#f3c58b']
      ],
      mistGradient: [
        [0, 'rgba(243, 197, 139, 0)'],
        [0.65, 'rgba(229, 209, 214, 0.24)'],
        [1, 'rgba(220, 234, 248, 0.5)']
      ],
      sunGradient: [
        [0, 'rgba(255, 246, 214, 0.96)'],
        [0.22, 'rgba(254, 214, 138, 0.55)'],
        [0.58, 'rgba(232, 136, 98, 0.16)'],
        [1, 'rgba(232, 136, 98, 0)']
      ],
      sunCore: 'rgba(255, 248, 224, 0.92)',
      starColor: '#f8faff'
    }),
    mountains: Object.freeze({
      damavand: Object.freeze({
        dark: '#33416b',
        light: '#4e527d',
        snowDark: 'rgba(232, 236, 248, 0.78)',
        snowLight: 'rgba(255, 228, 202, 0.68)'
      }),
      alborz: Object.freeze({
        dark: '#243558',
        light: '#334971',
        snowDark: 'rgba(214, 228, 246, 0.72)',
        snowLight: 'rgba(252, 240, 232, 0.65)'
      }),
      peak: Object.freeze({
        dark: '#1b2d4d',
        light: '#334d76',
        spurDark: '#1b2c4c',
        spurLight: '#273c61',
        snowDark: '#cde2f5',
        snowLight: '#fff5e8'
      })
    }),
    ground: Object.freeze({
      gradient: [
        [0, '#ffffff'],
        [0.45, '#f2f7fe'],
        [1, '#e5f0fc']
      ],
      crestStroke: 'rgba(156, 186, 222, 0.62)'
    }),
    simorgh: Object.freeze({
      wingFrontOuter: '#0d9488',
      wingBackOuter: '#0f766e',
      wingFrontMid: '#e11d48',
      wingBackMid: '#be123c',
      wingInner: '#fbbf24',
      torso: '#0f766e',
      breast: '#f59e0b',
      neck: '#0284c7',
      crest: '#fde047',
      head: '#0369a1',
      beak: '#fbbf24',
      eyeIris: '#fef08a',
      eyePupil: '#0f172a'
    }),
    zal: Object.freeze({
      cape: '#991b1b',
      tunic: '#b91c1c',
      sash: '#fbbf24',
      arm: '#fef2f2',
      skin: '#f8fafc',
      eye: '#1e293b',
      hairBack: '#e2e8f0',
      hairFront: '#ffffff'
    }),
    particles: Object.freeze({
      sparks: ['#fde047', '#38bdf8', '#fb7185', '#f8fafc'],
      snow: 'rgba(248, 252, 255, 0.72)'
    }),
    prompt: Object.freeze({
      maxWidth: '340px',
      paddingX: '1.5rem',
      paddingY: '1.6rem',
      closablePaddingTop: '2.35rem',
      fill: 'rgba(10, 20, 44, 0.8)',
      radius: '16px',
      textColor: UI_TEXT_COLOR,
      textFont: FONTS.sans,
      textSize: '0.95rem',
      textWeight: 600,
      textLineHeight: 1.45,
      statValueSize: '2rem',
      statValueWeight: 700,
      statValueLineHeight: 1.15,
      buttonFill: 'rgba(255, 255, 255, 0.08)',
      buttonHoverFill: 'rgba(255, 255, 255, 0.16)'
    })
  });

  /*
   * Generates @font-face declarations resolved relative to the script URL.
   */
  function buildFontFaceCss() {
    return CUSTOM_FONTS.map((font) => {
      const fontUrl = new URL(font.file, SCRIPT_BASE_URL).href;
      return `
        @font-face {
          font-family: "${font.family}";
          src: url("${fontUrl}") format("${font.format}");
          font-weight: ${font.weight};
          font-style: ${font.style};
          font-display: swap;
        }
      `;
    }).join('\n');
  }

  /*
   * Scoped widget stylesheet injected once per document, serving as the single
   * source of truth for icon buttons, all prompts, and cursor suppression.
   */
  function buildWidgetCss() {
    return `
      ${buildFontFaceCss()}

      .${STRINGS.stageClass},
      .${STRINGS.stageClass} * {
        box-sizing: border-box;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
      }

      .${STRINGS.stageClass} {
        position: relative;
        width: 100%;
        height: 500px;
        height: clamp(460px, 72svh, 640px);
        margin: 1.75rem 0;
        border-radius: 14px;
        overflow: hidden;
        background: #0b1634;
        border: 1px solid var(--border, rgba(148, 163, 184, 0.25));
        box-shadow: 0 14px 36px rgba(4, 10, 26, 0.28);
        contain: layout style paint;
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        font-family: ${STYLES.prompt.textFont};
      }

      @media (min-width: 48rem) {
        .${STRINGS.stageClass} {
          height: auto;
          aspect-ratio: 16 / 9;
          min-height: 380px;
        }
      }

      .${STRINGS.stageClass}:fullscreen,
      .${STRINGS.stageClass}:-webkit-full-screen,
      .${STRINGS.stageClass}.${STRINGS.pseudoFsClass} {
        position: fixed;
        inset: 0;
        z-index: 9999;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        min-height: 0;
        aspect-ratio: auto;
        margin: 0;
        border: 0;
        border-radius: 0;
        box-shadow: none;
      }

      .${STRINGS.canvasClass} {
        display: block;
        width: 100%;
        height: 100%;
        cursor: pointer;
      }

      .${STRINGS.iconButtonClass} {
        position: absolute;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.35rem;
        height: 2.35rem;
        padding: 0;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: ${UI_TEXT_COLOR};
        cursor: pointer;
        transition: opacity 0.16s ease, transform 0.16s ease;
      }

      .${STRINGS.iconButtonClass}:hover {
        opacity: 0.78;
      }

      .${STRINGS.iconButtonClass}:active {
        transform: scale(0.92);
      }

      .${STRINGS.iconButtonClass}:focus-visible,
      .${STRINGS.promptLinkClass}:focus-visible {
        outline: 2px solid ${UI_TEXT_COLOR};
        outline-offset: 2px;
      }

      .${STRINGS.infoButtonClass},
      .${STRINGS.fsButtonClass} {
        top: 0.75rem;
        opacity: 0;
        pointer-events: none;
        transition: opacity ${MENU_EXIT_SEC}s ease, transform 0.16s ease;
      }

      .${STRINGS.infoButtonClass}.${STRINGS.visibleClass},
      .${STRINGS.fsButtonClass}.${STRINGS.visibleClass} {
        opacity: 1;
        pointer-events: auto;
      }

      .${STRINGS.infoButtonClass}.${STRINGS.visibleClass}:hover,
      .${STRINGS.fsButtonClass}.${STRINGS.visibleClass}:hover {
        opacity: 0.78;
      }

      .${STRINGS.infoButtonClass} {
        left: 0.75rem;
      }

      .${STRINGS.fsButtonClass} {
        right: 0.75rem;
      }

      .${STRINGS.promptBackdropClass} {
        position: absolute;
        inset: 0;
        z-index: 3;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity ${MENU_EXIT_SEC}s ease, visibility 0s linear ${MENU_EXIT_SEC}s;
      }

      .${STRINGS.promptBackdropClass}.${STRINGS.openClass} {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transition: opacity ${UI_ENTER_SEC}s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0s;
      }

      .${STRINGS.promptBackdropClass}.${STRINGS.passthroughClass},
      .${STRINGS.promptBackdropClass}.${STRINGS.passthroughClass}.${STRINGS.openClass} {
        pointer-events: none;
      }

      .${STRINGS.promptCardClass} {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.25rem;
        width: min(${STYLES.prompt.maxWidth}, 100%);
        padding: ${STYLES.prompt.paddingY} ${STYLES.prompt.paddingX};
        border-radius: ${STYLES.prompt.radius};
        background: ${STYLES.prompt.fill};
        border: ${UI_BORDER.width}px ${UI_BORDER.style} ${UI_BORDER.color};
        color: ${STYLES.prompt.textColor};
        font-family: ${STYLES.prompt.textFont};
        text-align: center;
        transform: scale(${PROMPT_MIN_SCALE});
        transition: transform ${MENU_EXIT_SEC}s ease;
      }

      .${STRINGS.promptCardClass}.${STRINGS.hasCloseClass} {
        padding-top: ${STYLES.prompt.closablePaddingTop};
      }

      .${STRINGS.promptBackdropClass}.${STRINGS.openClass} .${STRINGS.promptCardClass} {
        transform: scale(1);
        transition: transform ${UI_ENTER_SEC}s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .${STRINGS.promptCloseClass} {
        top: 0.45rem;
        right: 0.45rem;
      }

      .${STRINGS.promptTextClass} {
        margin: 0;
        color: ${STYLES.prompt.textColor};
        font-family: ${STYLES.prompt.textFont};
        font-size: ${STYLES.prompt.textSize};
        font-weight: ${STYLES.prompt.textWeight};
        line-height: ${STYLES.prompt.textLineHeight};
      }

      .${STRINGS.promptStatsClass} {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: 1.25rem;
        width: 100%;
      }

      .${STRINGS.promptStatClass} {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.35rem;
      }

      .${STRINGS.promptValueClass} {
        margin-top: auto;
        color: ${STYLES.prompt.textColor};
        font-family: ${STYLES.prompt.textFont};
        font-size: ${STYLES.prompt.statValueSize};
        font-weight: ${STYLES.prompt.statValueWeight};
        line-height: ${STYLES.prompt.statValueLineHeight};
      }

      .${STRINGS.promptLinkClass} {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.58rem 1.2rem;
        border-radius: 10px;
        border: ${UI_BORDER.width}px ${UI_BORDER.style} ${UI_BORDER.color};
        background: ${STYLES.prompt.buttonFill};
        color: ${STYLES.prompt.textColor};
        font-family: ${STYLES.prompt.textFont};
        font-size: ${STYLES.prompt.textSize};
        font-weight: ${STYLES.prompt.textWeight};
        line-height: 1.25;
        text-decoration: none;
        cursor: pointer;
        transition: background-color 0.16s ease, transform 0.16s ease;
      }

      .${STRINGS.promptLinkClass}:hover {
        background: ${STYLES.prompt.buttonHoverFill};
        color: ${STYLES.prompt.textColor};
        text-decoration: none;
      }

      .${STRINGS.promptLinkClass}:active {
        transform: scale(0.96);
      }

      .${STRINGS.stageClass}.${STRINGS.hideCursorClass},
      .${STRINGS.stageClass}.${STRINGS.hideCursorClass} * {
        cursor: none !important;
      }
    `;
  }

  /*
   * Wraps Feather SVG icon geometry in a consistent decorative icon shell.
   */
  function buildSvgIcon(className, content) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE_PX}" height="${ICON_SIZE_PX}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather ${className}" aria-hidden="true">${content}</svg>`;
  }

  const ICONS = Object.freeze({
    enterFullscreen: buildSvgIcon(
      'feather-maximize',
      '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>'
    ),
    exitFullscreen: buildSvgIcon(
      'feather-minimize',
      '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>'
    ),
    info: buildSvgIcon(
      'feather-info',
      '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'
    ),
    close: buildSvgIcon(
      'feather-x',
      '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
    )
  });

  /*
   * Precomputes normalized ribbon taper weights once at module initialization
   * to avoid repeated Math.pow evaluations during the animation loop.
   */
  function buildTaperCurve(length, power) {
    const curve = new Float32Array(length);
    const denom = Math.max(1, length - 1);

    for (let i = 0; i < length; i += 1) {
      curve[i] = 1 - Math.pow(i / denom, power);
    }

    return curve;
  }

  /*
   * Static scene geometry, pre-scaled cloud silhouettes, multi-harmonic
   * snowdrift layers, and plume descriptors reused across frames without
   * runtime allocations.
   */
  const STARS = Array.from({ length: 36 }, (_, i) => ({
    u: (i * 0.6180339887) % 1,
    v: 0.04 + ((i * 0.37123) % 0.32),
    size: 0.9 + (i % 3) * 0.55,
    phase: i * 1.7
  }));

  const CLOUD_FORMATIONS = [
    {
      halfSpan: 72,
      color: 'rgba(248, 224, 210, 0.17)',
      puffs: [
        { x: 0, y: 7, rx: 52, ry: 12 },
        { x: -30, y: 2, rx: 28, ry: 14 },
        { x: -4, y: -5, rx: 32, ry: 19 },
        { x: 24, y: -1, rx: 26, ry: 15 },
        { x: 46, y: 5, rx: 20, ry: 10 }
      ]
    },
    {
      halfSpan: 60,
      color: 'rgba(250, 226, 212, 0.14)',
      puffs: [
        { x: 2, y: 6, rx: 44, ry: 11 },
        { x: -24, y: 0, rx: 24, ry: 15 },
        { x: 8, y: -6, rx: 28, ry: 18 },
        { x: 34, y: 3, rx: 22, ry: 11 }
      ]
    },
    {
      halfSpan: 44,
      color: 'rgba(246, 224, 214, 0.16)',
      puffs: [
        { x: 0, y: 5, rx: 36, ry: 10 },
        { x: -18, y: 0, rx: 20, ry: 13 },
        { x: 2, y: -6, rx: 23, ry: 16 },
        { x: 22, y: 1, rx: 18, ry: 11 }
      ]
    },
    {
      halfSpan: 76,
      color: 'rgba(252, 224, 206, 0.18)',
      puffs: [
        { x: 0, y: 7, rx: 58, ry: 12 },
        { x: -46, y: 4, rx: 22, ry: 10 },
        { x: -16, y: -4, rx: 30, ry: 18 },
        { x: 18, y: -3, rx: 28, ry: 16 },
        { x: 44, y: 4, rx: 22, ry: 11 }
      ]
    },
    {
      halfSpan: 38,
      color: 'rgba(248, 224, 212, 0.13)',
      puffs: [
        { x: 0, y: 4, rx: 32, ry: 9 },
        { x: -9, y: -2, rx: 20, ry: 12 },
        { x: 15, y: 0, rx: 19, ry: 10 }
      ]
    },
    {
      halfSpan: 64,
      color: 'rgba(252, 222, 204, 0.16)',
      puffs: [
        { x: -2, y: 6, rx: 48, ry: 11 },
        { x: -38, y: 3, rx: 22, ry: 10 },
        { x: -8, y: -5, rx: 29, ry: 17 },
        { x: 20, y: -2, rx: 24, ry: 14 },
        { x: 40, y: 4, rx: 17, ry: 9 }
      ]
    }
  ].map((cloud) => ({
    halfSpan: cloud.halfSpan * CLOUD_SCALE,
    color: cloud.color,
    puffs: cloud.puffs.map((puff) => ({
      x: puff.x * CLOUD_SCALE,
      y: puff.y * CLOUD_SCALE,
      rx: puff.rx * CLOUD_SCALE,
      ry: puff.ry * CLOUD_SCALE
    }))
  }));

  const RIDGE_PATTERN = [
    { w: 150, h: 122 },
    { w: 190, h: 154 },
    { w: 140, h: 108 },
    { w: 210, h: 168 },
    { w: 165, h: 130 }
  ];

  const RIDGE_CYCLE_WIDTH = RIDGE_PATTERN.reduce((sum, ridge) => sum + ridge.w, 0);

  const GROUND_DRIFTS = [
    {
      offsetY: -3,
      minDepth: -1,
      speed: 1.0,
      useGradient: true,
      strokeColor: STYLES.ground.crestStroke,
      waves: [
        { freq: 0.013, amp: 5.8, phase: 0.4 },
        { freq: 0.029, amp: 4.5, phase: 1.9 },
        { freq: 0.053, amp: 2.4, phase: 4.1 }
      ]
    },
    {
      offsetY: 16,
      minDepth: -1,
      speed: 1.07,
      color: '#dce9f8',
      waves: [
        { freq: 0.011, amp: 6.2, phase: 2.3 },
        { freq: 0.025, amp: 4.1, phase: 0.7 },
        { freq: 0.047, amp: 2.1, phase: 3.5 }
      ]
    },
    {
      offsetY: 44,
      minDepth: 36,
      speed: 1.14,
      color: '#c6dcf3',
      waves: [
        { freq: 0.009, amp: 6.8, phase: 1.2 },
        { freq: 0.021, amp: 4.3, phase: 4.4 },
        { freq: 0.041, amp: 2.2, phase: 2.6 }
      ]
    }
  ];

  const TAIL_FRACS = Float32Array.from(
    { length: TAIL_TRAIL_LENGTH },
    (_, i) => i / (TAIL_TRAIL_LENGTH - 1)
  );
  const TAIL_SPREAD_CURVE = Float32Array.from(
    { length: TAIL_TRAIL_LENGTH },
    (_, i) => Math.sin(TAIL_FRACS[i] * Math.PI * 0.6)
  );
  const TAIL_MAIN_TAPER = buildTaperCurve(TAIL_TRAIL_LENGTH, 1.35);
  const TAIL_HIGHLIGHT_TAPER = buildTaperCurve(TAIL_TRAIL_LENGTH, 1.4);

  const FEATHER_SPECS = [
    { spreadY: 9, baseW: 3.1, waveAmp: 7.2, freq: 7.4, phase: 0.0, main: '#0ea5a4', highlight: '#38bdf8', eye: '#1e3a8a' },
    { spreadY: 2, baseW: 3.5, waveAmp: 8.6, freq: 6.9, phase: 1.4, main: '#f59e0b', highlight: '#fde047', eye: '#0f766e' },
    { spreadY: -6, baseW: 3.0, waveAmp: 7.8, freq: 7.8, phase: 2.7, main: '#dc2626', highlight: '#fb7185', eye: '#fbbf24' },
    { spreadY: 14, baseW: 2.6, waveAmp: 6.4, freq: 6.4, phase: 4.1, main: '#4f46e5', highlight: '#a78bfa', eye: '#fde047' }
  ];

  const HAIR_STRANDS = [
    { spread: -8.5, baseW: 3.1, amp: 5.2, freq: 8.4, phase: 0.2, color: '#cbd5e1', len: 11 },
    { spread: 8.2, baseW: 2.7, amp: 5.0, freq: 9.1, phase: 1.1, color: '#e2e8f0', len: 10 },
    { spread: -4.8, baseW: 3.3, amp: 6.0, freq: 8.8, phase: 2.0, color: '#f1f5f9', len: 11 },
    { spread: 4.4, baseW: 3.2, amp: 5.6, freq: 9.4, phase: 2.9, color: '#ffffff', len: 11 },
    { spread: -0.6, baseW: 3.4, amp: 4.8, freq: 9.0, phase: 3.8, color: '#ffffff', len: 11 },
    { spread: 2.0, baseW: 2.1, amp: 6.4, freq: 10.2, phase: 4.7, color: '#fffdf7', len: 9 }
  ].map((strand) => {
    const count = Math.min(strand.len, HAIR_TRAIL_LENGTH);
    const denom = Math.max(1, count - 1);
    const fracs = Float32Array.from({ length: count }, (_, i) => i / denom);
    const billow = Float32Array.from({ length: count }, (_, i) => Math.sin(fracs[i] * Math.PI * 0.72));
    return {
      spread: strand.spread,
      baseW: strand.baseW,
      amp: strand.amp,
      freq: strand.freq,
      phase: strand.phase,
      color: strand.color,
      count,
      fracs,
      billow,
      taper: buildTaperCurve(count, 1.45)
    };
  });

  /*
   * Precomputes vertically centered font strings and Y offsets for a
   * multi-line title stack at a given HUD scale.
   */
  function buildTitleLayout(lines, scale) {
    let totalHeight = 0;
    const boxes = new Array(lines.length);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const fontSize = Math.round(line.size * scale);
      const boxHeight = fontSize * (line.lineHeight || 1);
      totalHeight += boxHeight;
      boxes[i] = {
        text: line.text,
        font: `${line.weight || 700} ${fontSize}px ${line.family || FONTS.sans}`,
        boxHeight
      };
    }

    let cursorY = -totalHeight * 0.5;
    const layout = new Array(lines.length);

    for (let i = 0; i < boxes.length; i += 1) {
      const box = boxes[i];
      layout[i] = {
        text: box.text,
        font: box.font,
        offsetY: cursorY + box.boxHeight * 0.5
      };
      cursorY += box.boxHeight;
    }

    return layout;
  }

  /*
   * Triggers eager loading of declared custom fonts so canvas-only typefaces
   * begin downloading immediately without requiring a DOM node to reference
   * them, failing silently to fallback fonts if files are absent.
   */
  function preloadCustomFonts() {
    if (!document.fonts || typeof document.fonts.load !== 'function') {
      return;
    }

    for (let i = 0; i < CUSTOM_FONTS.length; i += 1) {
      const font = CUSTOM_FONTS[i];
      const probeWeight = String(font.weight).split(/\s+/)[0];
      document.fonts.load(`${font.style} ${probeWeight} 16px "${font.family}"`).catch(() => {});
    }
  }

  /*
   * Injects the scoped widget stylesheet and preloads custom fonts once per
   * document.
   */
  function ensureStyles() {
    if (document.getElementById(STRINGS.styleId)) {
      return;
    }

    const style = document.createElement('style');
    style.id = STRINGS.styleId;
    style.textContent = buildWidgetCss();
    document.head.appendChild(style);
    preloadCustomFonts();
  }

  /*
   * Creates a frameless icon button element using shared styling and ARIA
   * labeling.
   */
  function createIconButton(modifierClass, ariaLabel, iconMarkup) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${STRINGS.iconButtonClass} ${modifierClass}`;
    button.setAttribute('aria-label', ariaLabel);
    button.innerHTML = iconMarkup;
    return button;
  }

  /*
   * Encapsulates native and fallback fullscreen controls, button wiring, and
   * keyboard shortcuts behind a single interface governed by ALLOW_FULLSCREEN.
   */
  function createFullscreenController(host, options) {
    if (!ALLOW_FULLSCREEN) {
      return {
        button: null,
        isActive: () => false,
        handleKeydown: () => false
      };
    }

    const button = createIconButton(
      STRINGS.fsButtonClass,
      STRINGS.enterFullscreenLabel,
      ICONS.enterFullscreen
    );
    let isPseudoFullscreen = false;

    /*
     * Returns whether this widget currently occupies fullscreen mode natively
     * or via the fixed viewport overlay fallback.
     */
    function isActive() {
      return (
        document.fullscreenElement === host
        || document.webkitFullscreenElement === host
        || isPseudoFullscreen
      );
    }

    /*
     * Updates the fullscreen button icon and accessible label to reflect the
     * current native or fallback fullscreen state.
     */
    function syncButton() {
      const active = isActive();

      button.innerHTML = active ? ICONS.exitFullscreen : ICONS.enterFullscreen;
      button.setAttribute('aria-label', active ? STRINGS.exitFullscreenLabel : STRINGS.enterFullscreenLabel);
      options.onChange();
    }

    /*
     * Enables or disables the fixed-viewport fullscreen fallback and syncs the
     * toggle control and canvas dimensions.
     */
    function setPseudoFullscreen(active) {
      isPseudoFullscreen = active;
      host.classList.toggle(STRINGS.pseudoFsClass, active);
      syncButton();
    }

    /*
     * Toggles native fullscreen mode for the game widget and falls back to a
     * fixed full-viewport overlay on browsers without Fullscreen API support.
     */
    function toggle() {
      const nativeActive = document.fullscreenElement === host || document.webkitFullscreenElement === host;

      if (nativeActive) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }

      if (isPseudoFullscreen) {
        setPseudoFullscreen(false);
        return;
      }

      if (host.requestFullscreen) {
        host.requestFullscreen().catch(() => setPseudoFullscreen(true));
      } else if (host.webkitRequestFullscreen) {
        host.webkitRequestFullscreen();
      } else {
        setPseudoFullscreen(true);
      }
    }

    /*
     * Handles fullscreen keyboard shortcuts (Escape to exit fallback
     * fullscreen, F to toggle fullscreen), returning true when consumed.
     */
    function handleKeydown(event, canAct) {
      if (event.key === 'Escape' && isPseudoFullscreen) {
        setPseudoFullscreen(false);
        return true;
      }

      const isFullscreenKey = event.code === 'KeyF' || event.key === 'f' || event.key === 'F';

      if (!isFullscreenKey || !canAct) {
        return false;
      }

      event.preventDefault();
      options.onShortcut();

      if (!event.repeat) {
        toggle();
      }

      return true;
    }

    options.bindButton(button, toggle);
    document.addEventListener('fullscreenchange', syncButton);
    document.addEventListener('webkitfullscreenchange', syncButton);

    return { button, isActive, handleKeydown };
  }

  /*
   * Builds a unified prompt overlay and card shell shared by both the info
   * dialog and the game-over summary card.
   */
  function createPrompt(options) {
    const backdrop = document.createElement('div');
    backdrop.className = options.passthrough
      ? `${STRINGS.promptBackdropClass} ${STRINGS.passthroughClass}`
      : STRINGS.promptBackdropClass;
    backdrop.setAttribute('aria-hidden', 'true');

    const card = document.createElement('div');
    card.className = options.closable
      ? `${STRINGS.promptCardClass} ${STRINGS.hasCloseClass}`
      : STRINGS.promptCardClass;
    card.setAttribute('role', options.role || 'dialog');
    card.setAttribute('aria-label', options.ariaLabel);

    if (options.modal) {
      card.setAttribute('aria-modal', 'true');
    }

    let closeButton = null;

    if (options.closable) {
      closeButton = createIconButton(STRINGS.promptCloseClass, STRINGS.closeButtonLabel, ICONS.close);
      card.appendChild(closeButton);
    }

    backdrop.appendChild(card);
    return { backdrop, card, closeButton };
  }

  /*
   * Builds a single labeled numeric stat column using the unified prompt text
   * class for the label and the enlarged numeric value class for the score.
   */
  function createPromptStat(initialLabel) {
    const container = document.createElement('div');
    container.className = STRINGS.promptStatClass;

    const label = document.createElement('div');
    label.className = STRINGS.promptTextClass;
    label.textContent = initialLabel;

    const value = document.createElement('div');
    value.className = STRINGS.promptValueClass;
    value.textContent = '0';

    container.appendChild(label);
    container.appendChild(value);
    return { container, label, value };
  }

  /*
   * Shows or hides a unified prompt overlay, triggering its shared fade and
   * 0.8x-to-1.0x scale transition while cleaning up focus when dismissed.
   */
  function setPromptOpen(prompt, open) {
    prompt.backdrop.classList.toggle(STRINGS.openClass, open);
    prompt.backdrop.setAttribute('aria-hidden', String(!open));

    if (!open && prompt.backdrop.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  /*
   * Clamps a numeric value between inclusive minimum and maximum bounds.
   */
  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  /*
   * Applies cubic ease-out deceleration to a normalized 0..1 progress value.
   */
  function easeOutCubic(t) {
    const inv = 1 - clamp(t, 0, 1);
    return 1 - inv * inv * inv;
  }

  /*
   * Applies symmetric smoothstep easing to a normalized 0..1 progress value.
   */
  function easeInOutSine(t) {
    const clamped = clamp(t, 0, 1);
    return 0.5 - 0.5 * Math.cos(clamped * Math.PI);
  }

  /*
   * Applies an array of [offset, color] pairs to a CanvasGradient instance.
   */
  function applyColorStops(gradient, stops) {
    for (let i = 0; i < stops.length; i += 1) {
      gradient.addColorStop(stops[i][0], stops[i][1]);
    }

    return gradient;
  }

  /*
   * Reads the persisted high score from local storage, returning zero when
   * storage is unavailable or contains invalid data.
   */
  function loadBestScore() {
    try {
      const saved = Number(window.localStorage.getItem(STRINGS.storageKey));
      return Number.isFinite(saved) && saved > 0 ? Math.floor(saved) : 0;
    } catch {
      return 0;
    }
  }

  /*
   * Stores the player's highest score in local storage while failing silently
   * in restricted or private browsing contexts.
   */
  function saveBestScore(score) {
    try {
      window.localStorage.setItem(STRINGS.storageKey, String(score));
    } catch {
      /* Ignore storage quota or privacy restrictions cleanly. */
    }
  }

  /*
   * Computes the squared distance from a point to a finite line segment for
   * exact circle-versus-mountain slope collision checks without allocations.
   */
  function distToSegmentSq(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    let t = 0;

    if (lenSq > 0) {
      t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    }

    const dx = px - (ax + t * abx);
    const dy = py - (ay + t * aby);
    return dx * dx + dy * dy;
  }

  /*
   * Tests whether a circular hitbox intersects a tapered trapezoidal mountain
   * silhouette spanning vertically between tipY and baseY.
   */
  function circleHitsPeak(cx, cy, radius, centerX, tipY, baseY, tipHalfW, baseHalfW) {
    const minY = Math.min(tipY, baseY);
    const maxY = Math.max(tipY, baseY);

    if (cy + radius < minY || cy - radius > maxY) {
      return false;
    }

    if (Math.abs(cx - centerX) - radius > baseHalfW) {
      return false;
    }

    const span = Math.max(1, Math.abs(baseY - tipY));
    const clampedY = clamp(cy, minY, maxY);
    const progress = Math.abs(clampedY - tipY) / span;
    const halfWidthAtY = tipHalfW + (baseHalfW - tipHalfW) * progress;

    if (cy >= minY && cy <= maxY && Math.abs(cx - centerX) <= halfWidthAtY) {
      return true;
    }

    const rSq = radius * radius;
    const leftTipX = centerX - tipHalfW;
    const rightTipX = centerX + tipHalfW;
    const leftBaseX = centerX - baseHalfW;
    const rightBaseX = centerX + baseHalfW;

    return (
      distToSegmentSq(cx, cy, leftTipX, tipY, rightTipX, tipY) <= rSq
      || distToSegmentSq(cx, cy, leftBaseX, baseY, leftTipX, tipY) <= rSq
      || distToSegmentSq(cx, cy, rightBaseX, baseY, rightTipX, tipY) <= rSq
    );
  }

  /*
   * Draws a rounded rectangle path using native canvas arcs for universal
   * browser compatibility.
   */
  function traceRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width * 0.5, height * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  /*
   * Evaluates the vertical offset of a multi-harmonic snowdrift contour at a
   * world-space horizontal coordinate for seamless, non-repetitive terrain.
   */
  function sampleSnowOffset(sampleX, waves) {
    let offset = 0;

    for (let i = 0; i < waves.length; i += 1) {
      const wave = waves[i];
      offset += Math.sin(sampleX * wave.freq + wave.phase) * wave.amp;
    }

    return offset;
  }

  /*
   * Picks a random sky altitude fraction for a cloud while staggering it away
   * from the preceding cloud so neighboring formations do not form a flat row.
   */
  function pickCloudY(prevYFrac) {
    let bestY = CLOUD_MIN_Y + Math.random() * (CLOUD_MAX_Y - CLOUD_MIN_Y);

    if (prevYFrac === null) {
      return bestY;
    }

    let bestDist = Math.abs(bestY - prevYFrac);

    for (let attempt = 0; attempt < 6 && bestDist < CLOUD_MIN_Y_DIFF; attempt += 1) {
      const candidate = CLOUD_MIN_Y + Math.random() * (CLOUD_MAX_Y - CLOUD_MIN_Y);
      const dist = Math.abs(candidate - prevYFrac);

      if (dist > bestDist) {
        bestY = candidate;
        bestDist = dist;
      }
    }

    return bestY;
  }

  /*
   * Mounts a self-contained HD canvas game instance inside the given host
   * element, wiring pointer, global keyboard, unified prompts, cursor
   * visibility, fullscreen, and viewport lifecycles.
   */
  function mountGame(host) {
    if (host.dataset.simorghMounted === 'true') {
      return;
    }

    host.dataset.simorghMounted = 'true';
    host.classList.add(STRINGS.stageClass);

    const canvas = document.createElement('canvas');
    canvas.className = STRINGS.canvasClass;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', STRINGS.canvasAriaLabel);
    const isFirefox = navigator.userAgent.includes('Firefox');
    const ctx = canvas.getContext('2d', isFirefox ? { willReadFrequently: true } : { alpha: false });

    if (!ctx) {
      return;
    }

    const infoButton = createIconButton(STRINGS.infoButtonClass, STRINGS.infoButtonLabel, ICONS.info);
    const fullscreen = createFullscreenController(host, {
      onChange: resize,
      onShortcut: () => setCursorHidden(true),
      bindButton: bindIconButton
    });
    const menuButtons = fullscreen.button ? [infoButton, fullscreen.button] : [infoButton];

    const infoPrompt = createPrompt({
      ariaLabel: STRINGS.infoButtonLabel,
      role: 'dialog',
      modal: true,
      closable: true
    });

    const infoText = document.createElement('p');
    infoText.className = STRINGS.promptTextClass;
    infoText.textContent = STRINGS.infoCreditText;

    const infoLink = document.createElement('a');
    infoLink.className = STRINGS.promptLinkClass;
    infoLink.href = STRINGS.githubRepoUrl;
    infoLink.target = '_blank';
    infoLink.rel = 'noopener noreferrer';
    infoLink.textContent = STRINGS.githubButtonText;

    infoPrompt.card.appendChild(infoText);
    infoPrompt.card.appendChild(infoLink);

    const gameOverPrompt = createPrompt({
      ariaLabel: STRINGS.gameOverPromptLabel,
      role: 'status',
      passthrough: true
    });

    const statsGrid = document.createElement('div');
    statsGrid.className = STRINGS.promptStatsClass;

    const scoreStat = createPromptStat(STRINGS.scoreStatLabel);
    const bestStat = createPromptStat(STRINGS.bestStatLabel);

    statsGrid.appendChild(scoreStat.container);
    statsGrid.appendChild(bestStat.container);
    gameOverPrompt.card.appendChild(statsGrid);

    host.textContent = '';
    host.appendChild(canvas);
    host.appendChild(infoButton);

    if (fullscreen.button) {
      host.appendChild(fullscreen.button);
    }

    host.appendChild(infoPrompt.backdrop);
    host.appendChild(gameOverPrompt.backdrop);

    let worldW = 960;
    let worldH = PLAY_HEIGHT;
    let playTop = 0;
    let groundY = PLAY_HEIGHT - GROUND_HEIGHT;
    let viewScale = 1;
    let titleLayout = buildTitleLayout(TITLE_LINES, 1);

    const starX = new Float32Array(STARS.length);
    const starY = new Float32Array(STARS.length);

    let skyGradient = null;
    let mistGradient = null;
    let sunGradient = null;
    let groundGradient = null;

    let gameState = 'ready';
    let isInfoOpen = false;
    let isInfoModalShown = false;
    let menuButtonsVisible = false;
    let score = 0;
    let scoreText = '0';
    let bestScore = loadBestScore();
    let elapsed = 0;
    let scrollDistance = 0;
    let currentSpeed = READY_SPEED;
    let rampStartSpeed = READY_SPEED;
    let rampElapsed = START_RAMP_SEC;
    let rampDuration = START_RAMP_SEC;
    let gameOverLock = 0;
    let gameOverIdleTime = 0;
    let shakeTime = 0;
    let scoreFlash = 0;

    let readyUiProgress = 0;
    let menuExitAlpha = 0;
    let playHudProgress = 0;
    let transitionBlurRatio = 0;

    const menuTransition = {
      active: false,
      elapsed: 0,
      swapped: false
    };

    let rafId = 0;
    let lastTimestamp = 0;
    let isVisible = true;

    let isCursorHidden = false;
    let lastMouseX = null;
    let lastMouseY = null;
    let lastTouchTimestamp = -TOUCH_MOUSE_GUARD_MS;

    const bird = {
      x: 240,
      y: 250,
      vy: 0,
      angle: 0,
      flapImpulse: 0,
      wingPhase: 0
    };

    const anchors = {
      tailX: 0,
      tailY: 0,
      hairX: 0,
      hairY: 0,
      hairDirX: -1,
      hairDirY: 0
    };

    const tailTrail = Array.from({ length: TAIL_TRAIL_LENGTH }, (_, i) => ({
      x: bird.x - 14 - i * TAIL_SEG_LEN,
      y: bird.y + 3
    }));

    const hairTrail = Array.from({ length: HAIR_TRAIL_LENGTH }, (_, i) => ({
      x: bird.x - 5 - i * HAIR_SEG_LEN,
      y: bird.y - 22
    }));

    const maxRibbonPoints = Math.max(TAIL_TRAIL_LENGTH, HAIR_TRAIL_LENGTH);
    const ribbonX = new Float32Array(maxRibbonPoints);
    const ribbonY = new Float32Array(maxRibbonPoints);
    const ribbonNx = new Float32Array(maxRibbonPoints);
    const ribbonNy = new Float32Array(maxRibbonPoints);
    const ribbonLeftX = new Float32Array(maxRibbonPoints);
    const ribbonLeftY = new Float32Array(maxRibbonPoints);
    const ribbonRightX = new Float32Array(maxRibbonPoints);
    const ribbonRightY = new Float32Array(maxRibbonPoints);
    const hairNx = new Float32Array(HAIR_TRAIL_LENGTH);
    const hairNy = new Float32Array(HAIR_TRAIL_LENGTH);

    const obstacles = [];
    const particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      life: 0,
      maxLife: 1,
      hue: STYLES.particles.sparks[0]
    }));
    let activeParticleCount = 0;
    let particleCursor = 0;

    const snow = Array.from({ length: SNOW_COUNT }, (_, i) => ({
      x: Math.random() * 1200,
      y: Math.random() * 600,
      r: 1.1 + (i % 4) * 0.55,
      speedX: 35 + (i % 5) * 14,
      speedY: 16 + (i % 4) * 8,
      drift: i * 1.1
    }));

    /*
     * Initializes persistent clouds in a shuffled order with guaranteed
     * horizontal spacing so formations stay spread out indefinitely.
     */
    const cloudOrder = CLOUD_FORMATIONS.map((_, i) => i);

    for (let i = cloudOrder.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = cloudOrder[i];
      cloudOrder[i] = cloudOrder[j];
      cloudOrder[j] = tmp;
    }

    const clouds = new Array(CLOUD_FORMATIONS.length);
    let cloudCursorX = 20 + Math.random() * 90;
    let prevCloudY = null;

    for (let i = 0; i < cloudOrder.length; i += 1) {
      const formation = CLOUD_FORMATIONS[cloudOrder[i]];
      const yFrac = pickCloudY(prevCloudY);
      const cx = cloudCursorX + formation.halfSpan;

      clouds[i] = {
        formation,
        x: cx,
        yFrac
      };

      cloudCursorX = cx + formation.halfSpan + CLOUD_MIN_GAP + Math.random() * (CLOUD_MAX_GAP - CLOUD_MIN_GAP);
      prevCloudY = yFrac;
    }

    /*
     * Keeps the top corner menu buttons visible only on the active main menu
     * and removes them from keyboard focus order whenever hidden.
     */
    function syncMenuButtonsVisibility() {
      const shouldShow = gameState === 'ready'
        && !isInfoOpen
        && (!menuTransition.active || menuTransition.elapsed >= BLUR_HALF_SEC * 1.35);

      if (menuButtonsVisible === shouldShow) {
        return;
      }

      menuButtonsVisible = shouldShow;

      for (let i = 0; i < menuButtons.length; i += 1) {
        const button = menuButtons[i];
        button.classList.toggle(STRINGS.visibleClass, shouldShow);
        button.setAttribute('aria-hidden', String(!shouldShow));
        button.tabIndex = shouldShow ? 0 : -1;

        if (!shouldShow && document.activeElement === button) {
          button.blur();
        }
      }
    }

    /*
     * Reveals the info prompt once the main menu title has completely faded out.
     */
    function showInfoModal() {
      if (!isInfoOpen || isInfoModalShown) {
        return;
      }

      isInfoModalShown = true;
      setPromptOpen(infoPrompt, true);
    }

    /*
     * Fades out the main menu title and corner buttons, deferring the
     * credit/GitHub info prompt until the title has completely faded away.
     */
    function openInfoModal() {
      if (gameState !== 'ready' || isInfoOpen) {
        return;
      }

      isInfoOpen = true;
      isInfoModalShown = false;
      menuExitAlpha = easeOutCubic(readyUiProgress);
      readyUiProgress = 0;
      syncMenuButtonsVisibility();

      if (menuExitAlpha <= 0) {
        showInfoModal();
      }
    }

    /*
     * Closes (or cancels opening) the info prompt and fades the main menu
     * title and corner buttons back into view.
     */
    function closeInfoModal() {
      if (!isInfoOpen) {
        return;
      }

      isInfoOpen = false;
      isInfoModalShown = false;
      readyUiProgress = menuExitAlpha;
      menuExitAlpha = 0;
      setPromptOpen(infoPrompt, false);
      syncMenuButtonsVisibility();
    }

    /*
     * Hides or restores the mouse cursor over the game widget in both embedded
     * and fullscreen modes.
     */
    function setCursorHidden(hidden) {
      if (isCursorHidden === hidden) {
        return;
      }

      isCursorHidden = hidden;
      host.classList.toggle(STRINGS.hideCursorClass, hidden);
    }

    /*
     * Tracks pointer device type on press so touch taps hide the mouse cursor
     * while mouse clicks keep it visible.
     */
    function handlePointerInput(event) {
      lastMouseX = event.clientX;
      lastMouseY = event.clientY;

      if (event.pointerType === 'mouse') {
        setCursorHidden(false);
        return;
      }

      lastTouchTimestamp = event.timeStamp;
      setCursorHidden(true);
    }

    /*
     * Wires shared pointer tracking, event isolation, activation, and focus
     * cleanup for frameless icon buttons.
     */
    function bindIconButton(button, onActivate) {
      button.addEventListener('pointerdown', (event) => {
        event.stopPropagation();
        handlePointerInput(event);
      });

      button.addEventListener('click', (event) => {
        event.stopPropagation();
        onActivate();
        button.blur();
      });
    }

    /*
     * Applies GPU-accelerated CSS blur to the canvas during the idle
     * return-to-menu transition while slightly overscaling to hide edge bleed.
     */
    function applyCanvasBlur(blurRatio) {
      transitionBlurRatio = clamp(blurRatio, 0, 1);

      if (transitionBlurRatio <= 0.001) {
        transitionBlurRatio = 0;

        if (canvas.style.filter !== '') {
          canvas.style.filter = '';
          canvas.style.transform = '';
        }
        return;
      }

      const blurPx = (transitionBlurRatio * MAX_TRANSITION_BLUR_PX).toFixed(2);
      const overscale = (1 + transitionBlurRatio * 0.05).toFixed(4);
      canvas.style.filter = `blur(${blurPx}px)`;
      canvas.style.transform = `scale(${overscale})`;
    }

    /*
     * Cancels any active idle-return blur transition and restores crisp canvas
     * rendering and full gameplay opacity immediately.
     */
    function cancelMenuTransition() {
      menuTransition.active = false;
      menuTransition.elapsed = 0;
      menuTransition.swapped = false;
      applyCanvasBlur(0);
    }

    /*
     * Updates the pre-allocated world-space attachment anchors for Simorgh's
     * tail base, Zal's crown, and Zal's rotated crown tangent without heap
     * allocations.
     */
    function updateAttachmentAnchors() {
      const cosA = Math.cos(bird.angle);
      const sinA = Math.sin(bird.angle);

      anchors.tailX = bird.x - 14.5 * cosA - 3.2 * sinA;
      anchors.tailY = bird.y - 14.5 * sinA + 3.2 * cosA;

      const zalOriginX = bird.x - 3 * cosA + 10 * sinA;
      const zalOriginY = bird.y - 3 * sinA - 10 * cosA;
      const zalAngle = bird.angle * 0.65;
      const cosZ = Math.cos(zalAngle);
      const sinZ = Math.sin(zalAngle);

      anchors.hairX = zalOriginX - 0.6 * cosZ + 12.8 * sinZ;
      anchors.hairY = zalOriginY - 0.6 * sinZ - 12.8 * cosZ;

      anchors.hairDirX = -0.82 * cosZ + 0.57 * sinZ;
      anchors.hairDirY = -0.82 * sinZ - 0.57 * cosZ;
    }

    /*
     * Initializes a distance-constrained trail chain emerging along its root
     * tangent before leveling smoothly behind the character.
     */
    function resetChain(chain, anchorX, anchorY, segLen, dirX, dirY) {
      chain[0].x = anchorX;
      chain[0].y = anchorY;

      for (let i = 1; i < chain.length; i += 1) {
        const blend = Math.max(0, 1 - i / 4);
        const vx = dirX * blend - (1 - blend);
        const vy = dirY * blend;
        const len = Math.hypot(vx, vy) || 1;
        chain[i].x = chain[i - 1].x + (vx / len) * segLen;
        chain[i].y = chain[i - 1].y + (vy / len) * segLen;
      }
    }

    /*
     * Resets both Simorgh's tail chain and Zal's hair chain behind their exact
     * body anchors.
     */
    function resetTrails() {
      updateAttachmentAnchors();
      resetChain(tailTrail, anchors.tailX, anchors.tailY, TAIL_SEG_LEN, -1, 0);
      resetChain(hairTrail, anchors.hairX, anchors.hairY, HAIR_SEG_LEN, anchors.hairDirX, anchors.hairDirY);
    }

    /*
     * Advances a distance-constrained ribbon chain under wind, gravity, and
     * optional root stiffness so segments near the scalp maintain volume while
     * outer lengths flow and drape freely.
     */
    function stepChain(
      chain,
      anchorX,
      anchorY,
      segLen,
      windSpeed,
      gravityPull,
      floorY,
      dt,
      rootDirX,
      rootDirY,
      rootStiffness
    ) {
      chain[0].x = anchorX;
      chain[0].y = anchorY;

      for (let i = 1; i < chain.length; i += 1) {
        const prev = chain[i - 1];
        const curr = chain[i];
        const stiffFactor = rootStiffness > 0 ? Math.max(0, 1 - (i - 1) / 4.5) : 0;
        const stiffWeight = rootStiffness * stiffFactor * stiffFactor;

        curr.x -= windSpeed * (1 - stiffWeight * 0.45) * dt;
        curr.y += gravityPull * (1 - stiffWeight * 0.9) * dt;

        if (stiffWeight > 0) {
          const targetX = prev.x + rootDirX * segLen;
          const targetY = prev.y + rootDirY * segLen;
          const pull = Math.min(1, stiffWeight * dt * 22);
          curr.x += (targetX - curr.x) * pull;
          curr.y += (targetY - curr.y) * pull;
        }

        if (curr.y > floorY) {
          curr.y = floorY;
        }

        let dx = curr.x - prev.x;
        let dy = curr.y - prev.y;
        let dist = Math.hypot(dx, dy);

        if (dist < 0.0001) {
          dx = rootDirX || -1;
          dy = rootDirY || 0;
          dist = Math.hypot(dx, dy) || 1;
        }

        curr.x = prev.x + (dx / dist) * segLen;
        curr.y = prev.y + (dy / dist) * segLen;

        if (curr.y > floorY) {
          curr.y = floorY;
        }
      }
    }

    /*
     * Computes responsive horizontal spacing between mountain peaks so narrow
     * mobile viewports remain balanced while desktop views stay panoramic.
     */
    function getObstacleSpacing() {
      return clamp(worldW * 0.78, 250, MAX_OBSTACLE_SPACING);
    }

    /*
     * Precomputes reusable background and snowy ground gradients whenever the
     * logical canvas dimensions change to avoid per-frame allocations.
     */
    function rebuildCachedGradients() {
      const sunX = worldW * 0.68;
      const sunY = groundY - 92;

      skyGradient = applyColorStops(
        ctx.createLinearGradient(0, 0, 0, groundY + GROUND_OVERDRAW),
        STYLES.sky.gradient
      );
      mistGradient = applyColorStops(
        ctx.createLinearGradient(0, groundY - 125, 0, groundY + GROUND_OVERDRAW),
        STYLES.sky.mistGradient
      );
      sunGradient = applyColorStops(
        ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 155),
        STYLES.sky.sunGradient
      );
      groundGradient = applyColorStops(
        ctx.createLinearGradient(0, groundY - 16, 0, worldH),
        STYLES.ground.gradient
      );
    }

    /*
     * Translates every node in a trail chain after a viewport resize so plumes
     * remain locked to the repositioned bird.
     */
    function shiftChain(chain, dx, dy) {
      for (let i = 0; i < chain.length; i += 1) {
        chain[i].x += dx;
        chain[i].y += dy;
      }
    }

    /*
     * Resizes the HD backing canvas proportionally to the container, caches
     * star coordinates and title typography layout, and keeps framing balanced
     * on portrait phones and desktop monitors.
     */
    function resize() {
      const rect = host.getBoundingClientRect();

      if (rect.width < 2 || rect.height < 2) {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.max(1, Math.round(rect.width * dpr));
      const pixelH = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }

      const aspect = rect.width / rect.height;
      const prevPlayTop = playTop;

      if (PLAY_HEIGHT * aspect >= MIN_WORLD_WIDTH) {
        worldH = PLAY_HEIGHT;
        worldW = PLAY_HEIGHT * aspect;
      } else {
        worldW = MIN_WORLD_WIDTH;
        worldH = MIN_WORLD_WIDTH / aspect;
      }

      viewScale = pixelW / worldW;
      playTop = (worldH - PLAY_HEIGHT) * 0.45;
      groundY = playTop + PLAY_HEIGHT - GROUND_HEIGHT;
      titleLayout = buildTitleLayout(TITLE_LINES, clamp(worldW / 400, 0.82, 1));

      for (let i = 0; i < STARS.length; i += 1) {
        starX[i] = STARS[i].u * worldW;
        starY[i] = STARS[i].v * groundY;
      }

      const deltaTop = playTop - prevPlayTop;
      const nextBirdX = clamp(worldW * 0.25, 86, 250);
      const deltaBirdX = nextBirdX - bird.x;
      bird.x = nextBirdX;

      if (gameState === 'ready') {
        bird.y = playTop + (PLAY_HEIGHT - GROUND_HEIGHT) * 0.48;
        resetTrails();
      } else {
        bird.y = clamp(bird.y + deltaTop, playTop + 18, groundY - BIRD_RADIUS);
        shiftChain(tailTrail, deltaBirdX, deltaTop);
        shiftChain(hairTrail, deltaBirdX, deltaTop);

        for (let i = 0; i < obstacles.length; i += 1) {
          obstacles[i].gapCenter += deltaTop;
        }
      }

      rebuildCachedGradients();
      render();
    }

    /*
     * Activates a pooled shimmer particle without allocating new objects
     * during gameplay.
     */
    function spawnParticle(x, y, vx, vy, size, maxLife, hue) {
      if (activeParticleCount >= PARTICLE_POOL_SIZE) {
        return;
      }

      for (let step = 0; step < PARTICLE_POOL_SIZE; step += 1) {
        const idx = (particleCursor + step) % PARTICLE_POOL_SIZE;
        const p = particles[idx];

        if (!p.active) {
          p.active = true;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.size = size;
          p.life = maxLife;
          p.maxLife = maxLife;
          p.hue = hue;
          activeParticleCount += 1;
          particleCursor = (idx + 1) % PARTICLE_POOL_SIZE;
          return;
        }
      }
    }

    /*
     * Emits a brief burst of golden and turquoise wing motes when Simorgh
     * beats its wings or clears a mountain pass.
     */
    function emitFlapSparks(count, spread) {
      const palette = STYLES.particles.sparks;

      for (let i = 0; i < count; i += 1) {
        const vx = -60 - Math.random() * 110;
        const vy = (Math.random() - 0.5) * spread;
        const size = 1.8 + Math.random() * 2.4;
        const maxLife = 0.35 + Math.random() * 0.35;
        spawnParticle(
          bird.x - 10 + (Math.random() - 0.5) * 14,
          bird.y + (Math.random() - 0.5) * 14,
          vx,
          vy,
          size,
          maxLife,
          palette[i % palette.length]
        );
      }
    }

    /*
     * Computes the target cruising speed based on the player's current score
     * for a gentle difficulty ramp.
     */
    function getTargetSpeed() {
      return Math.min(MAX_SPEED, BASE_SPEED + score * 2.4);
    }

    /*
     * Spawns a new snowy mountain gap obstacle ahead of the right viewport
     * edge with varied alpine crag geometry.
     */
    function spawnObstacle(xPos) {
      const gapHeight = clamp(166 - score * 1.35, 130, 166);
      const minCenter = playTop + 72 + gapHeight * 0.5;
      const maxCenter = groundY - 72 - gapHeight * 0.5;
      const gapCenter = minCenter + Math.random() * Math.max(10, maxCenter - minCenter);

      obstacles.push({
        x: xPos,
        gapCenter,
        gapHeight,
        baseHalfW: 62 + Math.random() * 15,
        tipHalfW: 13 + Math.random() * 5,
        spurSide: Math.random() < 0.5 ? -1 : 1,
        spurScale: 0.42 + Math.random() * 0.2,
        passed: false
      });
    }

    /*
     * Resets gameplay state back to the main menu at the midpoint of the idle
     * blur transition while keeping background clouds, mountains, and ambient
     * snowfall drifting continuously.
     */
    function returnToMainMenu() {
      gameState = 'ready';
      isInfoOpen = false;
      isInfoModalShown = false;
      setPromptOpen(infoPrompt, false);
      setPromptOpen(gameOverPrompt, false);
      score = 0;
      scoreText = '0';
      gameOverLock = 0;
      gameOverIdleTime = 0;
      shakeTime = 0;
      scoreFlash = 0;
      obstacles.length = 0;

      currentSpeed = READY_SPEED;
      rampStartSpeed = READY_SPEED;
      rampElapsed = START_RAMP_SEC;
      rampDuration = START_RAMP_SEC;

      const hoverBase = playTop + (PLAY_HEIGHT - GROUND_HEIGHT) * 0.48;
      bird.y = hoverBase + Math.sin(elapsed * 3.2) * 11;
      bird.vy = 0;
      bird.angle = Math.cos(elapsed * 3.2) * 0.08;
      bird.flapImpulse = 0;
      resetTrails();

      readyUiProgress = 0;
      menuExitAlpha = 0;
      playHudProgress = 0;
      syncMenuButtonsVisibility();
    }

    /*
     * Transitions smoothly into an active flight run, cross-fading menu UI
     * when launched from the main screen and ramping forward speed gradually.
     */
    function startNewRun() {
      const fromReady = gameState === 'ready';

      cancelMenuTransition();
      setPromptOpen(gameOverPrompt, false);

      gameState = 'playing';
      score = 0;
      scoreText = '0';
      gameOverLock = 0;
      gameOverIdleTime = 0;
      shakeTime = 0;
      scoreFlash = 0;
      obstacles.length = 0;

      menuExitAlpha = fromReady ? easeOutCubic(readyUiProgress) : 0;
      playHudProgress = 0;
      syncMenuButtonsVisibility();

      rampStartSpeed = fromReady ? currentSpeed : READY_SPEED;
      currentSpeed = rampStartSpeed;
      rampElapsed = 0;
      rampDuration = fromReady ? START_RAMP_SEC : RESTART_RAMP_SEC;

      if (!fromReady) {
        bird.y = playTop + (PLAY_HEIGHT - GROUND_HEIGHT) * 0.46;
        bird.angle = -0.32;
        resetTrails();
      }

      bird.vy = FLAP_VELOCITY;
      bird.flapImpulse = 1;

      const spacing = getObstacleSpacing();
      const firstLead = fromReady ? 390 : 340;
      const firstX = Math.max(worldW + 70, bird.x + firstLead);

      for (let i = 0; i < 4; i += 1) {
        spawnObstacle(firstX + i * spacing);
      }

      emitFlapSparks(7, 130);
    }

    /*
     * Applies an upward wingbeat impulse or transitions between ready,
     * playing, and game-over states in response to user input.
     */
    function triggerFlap() {
      if (isInfoOpen) {
        closeInfoModal();
        return;
      }

      if (gameState === 'ready') {
        startNewRun();
        return;
      }

      if (gameState === 'gameover') {
        if (gameOverLock <= 0) {
          startNewRun();
        }
        return;
      }

      bird.vy = FLAP_VELOCITY;
      bird.flapImpulse = 1;
      emitFlapSparks(6, 125);
    }

    /*
     * Ends the active flight run, persists any new high score, opens the
     * unified game-over prompt, resets the idle menu countdown, and triggers
     * a brief impact camera shake.
     */
    function triggerGameOver() {
      if (gameState === 'gameover') {
        return;
      }

      gameState = 'gameover';
      currentSpeed = 0;
      gameOverLock = RESTART_COOLDOWN_SEC;
      gameOverIdleTime = 0;
      menuExitAlpha = 0;
      shakeTime = 0.24;
      syncMenuButtonsVisibility();

      const isNewBest = score > bestScore;

      if (isNewBest) {
        bestScore = score;
        saveBestScore(bestScore);
      }

      scoreStat.value.textContent = scoreText;
      bestStat.label.textContent = isNewBest ? STRINGS.newBestStatLabel : STRINGS.bestStatLabel;
      bestStat.value.textContent = String(bestScore);
      setPromptOpen(gameOverPrompt, true);

      emitFlapSparks(14, 240);
    }

    /*
     * Advances simulation physics, smooth speed ramps, UI fades, idle menu
     * blur transition, anchored trail chains, clouds, snow drift, and
     * collision checks.
     */
    function update(dt) {
      elapsed += dt;

      if (menuTransition.active) {
        menuTransition.elapsed += dt;
        const totalDuration = BLUR_HALF_SEC * 2;

        if (!menuTransition.swapped && menuTransition.elapsed >= BLUR_HALF_SEC) {
          menuTransition.swapped = true;
          returnToMainMenu();
        }

        if (menuTransition.elapsed >= totalDuration) {
          cancelMenuTransition();
        } else {
          const halfPhase = menuTransition.elapsed < BLUR_HALF_SEC
            ? menuTransition.elapsed / BLUR_HALF_SEC
            : 1 - (menuTransition.elapsed - BLUR_HALF_SEC) / BLUR_HALF_SEC;
          applyCanvasBlur(easeInOutSine(halfPhase));
        }
      }

      if (shakeTime > 0) {
        shakeTime = Math.max(0, shakeTime - dt);
      }

      if (scoreFlash > 0) {
        scoreFlash = Math.max(0, scoreFlash - dt * 2.5);
      }

      if (menuExitAlpha > 0) {
        menuExitAlpha = Math.max(0, menuExitAlpha - dt / MENU_EXIT_SEC);
      }

      if (isInfoOpen && !isInfoModalShown && menuExitAlpha <= 0) {
        showInfoModal();
      }

      if (gameState === 'ready') {
        currentSpeed = READY_SPEED;
        syncMenuButtonsVisibility();

        if (!isInfoOpen && (!menuTransition.active || menuTransition.elapsed >= BLUR_HALF_SEC * 1.35)) {
          readyUiProgress = Math.min(1, readyUiProgress + dt / UI_ENTER_SEC);
        }

        const hoverBase = playTop + (PLAY_HEIGHT - GROUND_HEIGHT) * 0.48;
        bird.y = hoverBase + Math.sin(elapsed * 3.2) * 11;
        bird.angle = Math.cos(elapsed * 3.2) * 0.08;
        bird.wingPhase += dt * 7.8;
      } else if (gameState === 'playing') {
        playHudProgress = Math.min(1, playHudProgress + dt / PLAY_HUD_ENTER_SEC);

        const targetSpeed = getTargetSpeed();

        if (rampElapsed < rampDuration) {
          rampElapsed = Math.min(rampDuration, rampElapsed + dt);
          const rampFactor = easeOutCubic(rampElapsed / rampDuration);
          currentSpeed = rampStartSpeed + (targetSpeed - rampStartSpeed) * rampFactor;
        } else {
          currentSpeed = targetSpeed;
        }

        bird.vy = Math.min(MAX_FALL_SPEED, bird.vy + GRAVITY * dt);
        bird.y += bird.vy * dt;

        const targetAngle = bird.vy < 0
          ? -0.36
          : clamp((bird.vy / MAX_FALL_SPEED) * 0.85, -0.36, 0.85);
        bird.angle += (targetAngle - bird.angle) * Math.min(1, dt * 11);

        bird.flapImpulse = Math.max(0, bird.flapImpulse - dt * 3.8);
        bird.wingPhase += dt * (6.2 + bird.flapImpulse * 14);

        if (bird.y - BIRD_RADIUS <= playTop) {
          bird.y = playTop + BIRD_RADIUS;
          bird.vy = Math.max(0, bird.vy);
        }

        if (bird.y + BIRD_RADIUS >= groundY) {
          bird.y = groundY - BIRD_RADIUS;
          triggerGameOver();
        }

        let rightmostX = 0;

        for (let i = obstacles.length - 1; i >= 0; i -= 1) {
          const ob = obstacles[i];
          ob.x -= currentSpeed * dt;

          if (ob.x > rightmostX) {
            rightmostX = ob.x;
          }

          const gapTop = ob.gapCenter - ob.gapHeight * 0.5;
          const gapBottom = ob.gapCenter + ob.gapHeight * 0.5;

          if (
            circleHitsPeak(bird.x + 2, bird.y + 1, BIRD_RADIUS, ob.x, gapBottom, groundY + GROUND_OVERDRAW, ob.tipHalfW, ob.baseHalfW)
            || circleHitsPeak(bird.x + 2, bird.y + 1, BIRD_RADIUS, ob.x, gapTop, -10, ob.tipHalfW, ob.baseHalfW)
          ) {
            triggerGameOver();
          }

          if (!ob.passed && ob.x < bird.x - 10) {
            ob.passed = true;
            score += 1;
            scoreText = String(score);
            scoreFlash = 1;
            emitFlapSparks(5, 90);
          }

          if (ob.x + ob.baseHalfW < -110) {
            obstacles.splice(i, 1);
          }
        }

        const spacing = getObstacleSpacing();

        while (rightmostX < worldW + 220) {
          rightmostX = rightmostX === 0 ? worldW + 100 : rightmostX + spacing;
          spawnObstacle(rightmostX);
        }
      } else if (gameState === 'gameover') {
        currentSpeed = 0;

        if (gameOverLock > 0) {
          gameOverLock = Math.max(0, gameOverLock - dt);
        }

        if (!menuTransition.active) {
          gameOverIdleTime += dt;

          if (gameOverIdleTime >= IDLE_RETURN_DELAY_SEC) {
            setPromptOpen(gameOverPrompt, false);
            menuTransition.active = true;
            menuTransition.elapsed = 0;
            menuTransition.swapped = false;
          }
        }

        if (bird.y + BIRD_RADIUS < groundY) {
          bird.vy = Math.min(MAX_FALL_SPEED, bird.vy + GRAVITY * dt);
          bird.y = Math.min(groundY - BIRD_RADIUS, bird.y + bird.vy * dt);
          bird.angle = Math.min(1.05, bird.angle + dt * 3.5);
        }
      }

      scrollDistance += currentSpeed * dt;

      updateAttachmentAnchors();
      const tailWind = gameState === 'gameover' ? 58 : Math.max(160, currentSpeed * 1.15);
      const hairWind = gameState === 'gameover' ? 72 : Math.max(175, currentSpeed * 1.2);
      const trailGravity = gameState === 'gameover' ? 210 : 0;
      const hairStiffness = gameState === 'gameover' ? 0.95 : 0.82;
      const trailFloor = groundY - 2;

      stepChain(tailTrail, anchors.tailX, anchors.tailY, TAIL_SEG_LEN, tailWind, trailGravity, trailFloor, dt, -1, 0, 0);
      stepChain(
        hairTrail,
        anchors.hairX,
        anchors.hairY,
        HAIR_SEG_LEN,
        hairWind,
        trailGravity * 0.8,
        trailFloor,
        dt,
        anchors.hairDirX,
        anchors.hairDirY,
        hairStiffness
      );

      if (activeParticleCount > 0) {
        for (let i = 0; i < PARTICLE_POOL_SIZE; i += 1) {
          const p = particles[i];

          if (!p.active) {
            continue;
          }

          p.life -= dt;

          if (p.life <= 0) {
            p.active = false;
            activeParticleCount -= 1;
            continue;
          }

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 45 * dt;
        }
      }

      const cloudDx = CLOUD_SPEED * dt;
      let rightmostCloudEdge = -Infinity;
      let rightmostCloudY = null;

      for (let i = 0; i < clouds.length; i += 1) {
        const cloud = clouds[i];
        cloud.x -= cloudDx;
        const rightEdge = cloud.x + cloud.formation.halfSpan;

        if (rightEdge > rightmostCloudEdge) {
          rightmostCloudEdge = rightEdge;
          rightmostCloudY = cloud.yFrac;
        }
      }

      for (let i = 0; i < clouds.length; i += 1) {
        const cloud = clouds[i];
        const halfSpan = cloud.formation.halfSpan;

        if (cloud.x + halfSpan < -20) {
          const gap = CLOUD_MIN_GAP + Math.random() * (CLOUD_MAX_GAP - CLOUD_MIN_GAP);
          const spawnLeft = Math.max(worldW + 20, rightmostCloudEdge) + gap;
          cloud.x = spawnLeft + halfSpan;
          cloud.yFrac = pickCloudY(rightmostCloudY);
          rightmostCloudEdge = cloud.x + halfSpan;
          rightmostCloudY = cloud.yFrac;
        }
      }

      const snowWind = currentSpeed * 0.45 + 32;
      const snowDx = snowWind * 0.55;

      for (let i = 0; i < SNOW_COUNT; i += 1) {
        const flake = snow[i];
        flake.x -= (flake.speedX + snowDx) * dt;
        flake.y += (flake.speedY + Math.sin(elapsed * 1.8 + flake.drift) * 9) * dt;

        if (flake.x < -12) {
          flake.x = worldW + 12 + Math.random() * 40;
          flake.y = Math.random() * groundY;
        }

        if (flake.y > groundY + 8) {
          flake.y = -8;
          flake.x = Math.random() * (worldW + 60);
        }
      }
    }

    /*
     * Precomputes unit normals along the active centerline buffer so multiple
     * ribbon passes (such as feather base and highlight) share one normal pass.
     */
    function computeRibbonNormals(count) {
      for (let i = 0; i < count; i += 1) {
        let tx;
        let ty;

        if (i === 0) {
          tx = ribbonX[1] - ribbonX[0];
          ty = ribbonY[1] - ribbonY[0];
        } else if (i === count - 1) {
          tx = ribbonX[i] - ribbonX[i - 1];
          ty = ribbonY[i] - ribbonY[i - 1];
        } else {
          tx = ribbonX[i + 1] - ribbonX[i - 1];
          ty = ribbonY[i + 1] - ribbonY[i - 1];
        }

        const len = Math.hypot(tx, ty) || 1;
        ribbonNx[i] = -ty / len;
        ribbonNy[i] = tx / len;
      }
    }

    /*
     * Draws a filled polygon ribbon along the pre-populated centerline and
     * normal buffers using a precomputed taper curve without allocations.
     */
    function fillTaperedRibbon(count, baseHalfW, tipHalfW, taperCurve, fillStyle) {
      const deltaHalfW = baseHalfW - tipHalfW;

      for (let i = 0; i < count; i += 1) {
        const halfW = tipHalfW + deltaHalfW * taperCurve[i];
        const ox = ribbonNx[i] * halfW;
        const oy = ribbonNy[i] * halfW;

        ribbonLeftX[i] = ribbonX[i] + ox;
        ribbonLeftY[i] = ribbonY[i] + oy;
        ribbonRightX[i] = ribbonX[i] - ox;
        ribbonRightY[i] = ribbonY[i] - oy;
      }

      ctx.beginPath();
      ctx.moveTo(ribbonLeftX[0], ribbonLeftY[0]);

      for (let i = 1; i < count; i += 1) {
        ctx.lineTo(ribbonLeftX[i], ribbonLeftY[i]);
      }

      for (let i = count - 1; i >= 0; i -= 1) {
        ctx.lineTo(ribbonRightX[i], ribbonRightY[i]);
      }

      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }

    /*
     * Draws the Persian twilight sky, twinkling stars, glowing horizon sun,
     * and slow drifting translucent clouds with disjoint ellipse subpaths to
     * guarantee uniform shading and zero artifacts.
     */
    function drawSky() {
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, worldW, groundY + GROUND_OVERDRAW);

      ctx.fillStyle = STYLES.sky.starColor;

      for (let i = 0; i < STARS.length; i += 1) {
        const star = STARS[i];
        ctx.globalAlpha = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.1 + star.phase));
        ctx.beginPath();
        ctx.arc(starX[i], starY[i], star.size, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      const sunX = worldW * 0.68;
      const sunY = groundY - 92;
      ctx.fillStyle = sunGradient;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 155, 0, TAU);
      ctx.fill();

      ctx.fillStyle = STYLES.sky.sunCore;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, TAU);
      ctx.fill();

      for (let i = 0; i < clouds.length; i += 1) {
        const cloud = clouds[i];
        const formation = cloud.formation;
        const cx = cloud.x;

        if (cx + formation.halfSpan < -20 || cx - formation.halfSpan > worldW + 20) {
          continue;
        }

        const cy = playTop + cloud.yFrac * PLAY_HEIGHT;
        const puffs = formation.puffs;

        ctx.fillStyle = formation.color;
        ctx.beginPath();

        for (let p = 0; p < puffs.length; p += 1) {
          const puff = puffs[p];
          const px = cx + puff.x;
          const py = cy + puff.y;
          ctx.moveTo(px + puff.rx, py);
          ctx.ellipse(px, py, puff.rx, puff.ry, 0, 0, TAU);
        }

        ctx.fill();
      }
    }

    /*
     * Renders the distant iconic volcanic cone of Mount Damavand and the
     * scrolling snowy Alborz mountain ranges tucked behind the snowdrifts.
     */
    function drawBackgroundRanges() {
      const dmStyle = STYLES.mountains.damavand;
      const alborzStyle = STYLES.mountains.alborz;
      const rangeBaseY = groundY + GROUND_OVERDRAW;
      const dmSpan = Math.max(worldW * 1.4, 720);
      const dmX = ((worldW * 0.58 - ((scrollDistance * 0.03) % dmSpan) + dmSpan) % dmSpan) - dmSpan * 0.12;
      const dmBaseHalf = 245;

      if (dmX + dmBaseHalf >= -CULL_MARGIN && dmX - dmBaseHalf <= worldW + CULL_MARGIN) {
        const dmPeakY = groundY - 228;
        const dmLeftShoulderX = dmX - 22;
        const dmLeftShoulderY = dmPeakY + 8;
        const dmLeftMidX = dmX - 92;
        const dmLeftMidY = groundY - 125;

        const dmRightShoulderX = dmX + 26;
        const dmRightShoulderY = dmPeakY + 12;
        const dmRightMidX = dmX + 108;
        const dmRightMidY = groundY - 112;

        ctx.beginPath();
        ctx.moveTo(dmX - dmBaseHalf, rangeBaseY);
        ctx.lineTo(dmLeftMidX, dmLeftMidY);
        ctx.lineTo(dmLeftShoulderX, dmLeftShoulderY);
        ctx.lineTo(dmX, dmPeakY);
        ctx.lineTo(dmRightShoulderX, dmRightShoulderY);
        ctx.lineTo(dmRightMidX, dmRightMidY);
        ctx.lineTo(dmX + dmBaseHalf, rangeBaseY);
        ctx.closePath();
        ctx.fillStyle = dmStyle.dark;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(dmX, dmPeakY);
        ctx.lineTo(dmRightShoulderX, dmRightShoulderY);
        ctx.lineTo(dmRightMidX, dmRightMidY);
        ctx.lineTo(dmX + dmBaseHalf, rangeBaseY);
        ctx.lineTo(dmX + 18, rangeBaseY);
        ctx.lineTo(dmX - 6, groundY - 118);
        ctx.closePath();
        ctx.fillStyle = dmStyle.light;
        ctx.fill();

        const leftSnowT = 0.64;
        const rightSnowT = 0.56;
        const dmSnowLeftX = dmLeftShoulderX + (dmLeftMidX - dmLeftShoulderX) * leftSnowT;
        const dmSnowLeftY = dmLeftShoulderY + (dmLeftMidY - dmLeftShoulderY) * leftSnowT;
        const dmSnowRightX = dmRightShoulderX + (dmRightMidX - dmRightShoulderX) * rightSnowT;
        const dmSnowRightY = dmRightShoulderY + (dmRightMidY - dmRightShoulderY) * rightSnowT;

        ctx.beginPath();
        ctx.moveTo(dmX, dmPeakY);
        ctx.lineTo(dmLeftShoulderX, dmLeftShoulderY);
        ctx.lineTo(dmSnowLeftX, dmSnowLeftY);
        ctx.lineTo(dmX - 30, dmPeakY + 56);
        ctx.lineTo(dmX - 6, dmPeakY + 76);
        ctx.lineTo(dmX + 20, dmPeakY + 54);
        ctx.lineTo(dmSnowRightX, dmSnowRightY);
        ctx.lineTo(dmRightShoulderX, dmRightShoulderY);
        ctx.closePath();
        ctx.fillStyle = dmStyle.snowDark;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(dmX, dmPeakY);
        ctx.lineTo(dmRightShoulderX, dmRightShoulderY);
        ctx.lineTo(dmSnowRightX, dmSnowRightY);
        ctx.lineTo(dmX + 20, dmPeakY + 54);
        ctx.lineTo(dmX - 6, dmPeakY + 76);
        ctx.lineTo(dmX - 2, dmPeakY + 26);
        ctx.closePath();
        ctx.fillStyle = dmStyle.snowLight;
        ctx.fill();
      }

      const offset = (scrollDistance * 0.22) % RIDGE_CYCLE_WIDTH;
      const maxRepeat = Math.ceil(worldW / RIDGE_CYCLE_WIDTH) + 1;

      for (let repeat = -1; repeat <= maxRepeat; repeat += 1) {
        let cursorX = repeat * RIDGE_CYCLE_WIDTH - offset;

        for (let i = 0; i < RIDGE_PATTERN.length; i += 1) {
          const ridge = RIDGE_PATTERN[i];
          const leftBaseX = cursorX - 28;
          const rightBaseX = cursorX + ridge.w + 28;

          if (rightBaseX < -CULL_MARGIN || leftBaseX > worldW + CULL_MARGIN) {
            cursorX += ridge.w;
            continue;
          }

          const peakX = cursorX + ridge.w * 0.48;
          const peakY = groundY - ridge.h;
          const centerBaseX = peakX + 12;
          const slopeH = rangeBaseY - peakY;

          ctx.beginPath();
          ctx.moveTo(leftBaseX, rangeBaseY);
          ctx.lineTo(peakX, peakY);
          ctx.lineTo(rightBaseX, rangeBaseY);
          ctx.closePath();
          ctx.fillStyle = alborzStyle.dark;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(peakX, peakY);
          ctx.lineTo(rightBaseX, rangeBaseY);
          ctx.lineTo(centerBaseX, rangeBaseY);
          ctx.closePath();
          ctx.fillStyle = alborzStyle.light;
          ctx.fill();

          const snowLeftX = peakX + (leftBaseX - peakX) * 0.34;
          const snowLeftY = peakY + slopeH * 0.34;
          const snowRightX = peakX + (rightBaseX - peakX) * 0.31;
          const snowRightY = peakY + slopeH * 0.31;
          const snowCenterX = peakX + (centerBaseX - peakX) * 0.36;
          const snowCenterY = peakY + slopeH * 0.36;
          const leftNotchX = (snowLeftX + snowCenterX) * 0.5;
          const leftNotchY = peakY + slopeH * 0.27;
          const rightNotchX = (snowCenterX + snowRightX) * 0.5;
          const rightNotchY = peakY + slopeH * 0.25;

          ctx.beginPath();
          ctx.moveTo(peakX, peakY);
          ctx.lineTo(snowLeftX, snowLeftY);
          ctx.lineTo(leftNotchX, leftNotchY);
          ctx.lineTo(snowCenterX, snowCenterY);
          ctx.lineTo(rightNotchX, rightNotchY);
          ctx.lineTo(snowRightX, snowRightY);
          ctx.closePath();
          ctx.fillStyle = alborzStyle.snowDark;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(peakX, peakY);
          ctx.lineTo(snowCenterX, snowCenterY);
          ctx.lineTo(rightNotchX, rightNotchY);
          ctx.lineTo(snowRightX, snowRightY);
          ctx.closePath();
          ctx.fillStyle = alborzStyle.snowLight;
          ctx.fill();

          cursorX += ridge.w;
        }
      }

      ctx.fillStyle = mistGradient;
      ctx.fillRect(0, groundY - 125, worldW, 125 + GROUND_OVERDRAW);
    }

    /*
     * Draws a faceted snowy alpine peak obstacle either rising from the valley
     * floor or descending as a glacial crag from the high mountain canopy.
     */
    function drawSnowPeak(cx, tipY, baseY, tipHalfW, baseHalfW, spurSide, spurScale, isInverted) {
      const peakStyle = STYLES.mountains.peak;
      const dir = isInverted ? -1 : 1;
      const height = Math.abs(baseY - tipY);
      const ridgeOffset = tipHalfW * 0.18;

      const spurPeakX = cx + spurSide * baseHalfW * 0.56;
      const spurPeakY = tipY + dir * height * (1 - spurScale);
      const spurOuterX = cx + spurSide * (baseHalfW + 24);

      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(spurPeakX, spurPeakY);
      ctx.lineTo(spurOuterX, baseY);
      ctx.closePath();
      ctx.fillStyle = spurSide > 0 ? peakStyle.spurLight : peakStyle.spurDark;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx - baseHalfW, baseY);
      ctx.lineTo(cx - tipHalfW, tipY);
      ctx.lineTo(cx + ridgeOffset, tipY - dir * 5);
      ctx.lineTo(cx + tipHalfW, tipY);
      ctx.lineTo(cx + baseHalfW, baseY);
      ctx.closePath();
      ctx.fillStyle = peakStyle.dark;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx + ridgeOffset, tipY - dir * 5);
      ctx.lineTo(cx + tipHalfW, tipY);
      ctx.lineTo(cx + baseHalfW, baseY);
      ctx.lineTo(cx + ridgeOffset * 3, baseY);
      ctx.closePath();
      ctx.fillStyle = peakStyle.light;
      ctx.fill();

      const snowDepth = Math.min(height * 0.44, 74);
      const snowY = tipY + dir * snowDepth;
      const snowRatio = snowDepth / Math.max(1, height);
      const snowHalfW = tipHalfW + (baseHalfW - tipHalfW) * snowRatio;

      ctx.beginPath();
      ctx.moveTo(cx + ridgeOffset, tipY - dir * 5);
      ctx.lineTo(cx - tipHalfW, tipY);
      ctx.lineTo(cx - snowHalfW, snowY);
      ctx.lineTo(cx - snowHalfW * 0.46, snowY - dir * 13);
      ctx.lineTo(cx + ridgeOffset, snowY + dir * 7);
      ctx.lineTo(cx + snowHalfW * 0.48, snowY - dir * 14);
      ctx.lineTo(cx + snowHalfW, snowY);
      ctx.lineTo(cx + tipHalfW, tipY);
      ctx.closePath();
      ctx.fillStyle = peakStyle.snowDark;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx + ridgeOffset, tipY - dir * 5);
      ctx.lineTo(cx + tipHalfW, tipY);
      ctx.lineTo(cx + snowHalfW, snowY);
      ctx.lineTo(cx + snowHalfW * 0.48, snowY - dir * 14);
      ctx.lineTo(cx + ridgeOffset, snowY + dir * 7);
      ctx.closePath();
      ctx.fillStyle = peakStyle.snowLight;
      ctx.fill();
    }

    /*
     * Draws all visible foreground snowy mountain obstacles.
     */
    function drawObstacles() {
      for (let i = 0; i < obstacles.length; i += 1) {
        const ob = obstacles[i];
        const outerHalfW = ob.baseHalfW + 24;

        if (ob.x + outerHalfW < -CULL_MARGIN || ob.x - outerHalfW > worldW + CULL_MARGIN) {
          continue;
        }

        const gapTop = ob.gapCenter - ob.gapHeight * 0.5;
        const gapBottom = ob.gapCenter + ob.gapHeight * 0.5;

        drawSnowPeak(ob.x, gapBottom, groundY + GROUND_OVERDRAW, ob.tipHalfW, ob.baseHalfW, ob.spurSide, ob.spurScale, false);
        drawSnowPeak(ob.x, gapTop, -12, ob.tipHalfW, ob.baseHalfW, -ob.spurSide, ob.spurScale * 0.9, true);
      }
    }

    /*
     * Traces a smooth organic snowdrift crest across the viewport using
     * midpoint quadratic curves so consecutive mounds blend seamlessly.
     */
    function traceSnowContour(drift) {
      const baseY = groundY + drift.offsetY;
      const scrollX = scrollDistance * drift.speed;
      const startX = -SNOW_STEP_PX;
      const endX = worldW + SNOW_STEP_PX * 2;

      let prevX = startX;
      let prevY = baseY + sampleSnowOffset(startX + scrollX, drift.waves);

      ctx.beginPath();
      ctx.moveTo(prevX, prevY);

      for (let x = startX + SNOW_STEP_PX; x <= endX; x += SNOW_STEP_PX) {
        const nextY = baseY + sampleSnowOffset(x + scrollX, drift.waves);
        const midX = (prevX + x) * 0.5;
        const midY = (prevY + nextY) * 0.5;
        ctx.quadraticCurveTo(prevX, prevY, midX, midY);
        prevX = x;
        prevY = nextY;
      }

      ctx.lineTo(prevX, prevY);
      return prevX;
    }

    /*
     * Renders seamless, multi-harmonic rolling snowdrifts across the valley
     * floor, reusing each closed contour path for both fill and crest stroke.
     */
    function drawGround() {
      const groundDepth = worldH - groundY;
      const bottomY = worldH + 8;

      for (let i = 0; i < GROUND_DRIFTS.length; i += 1) {
        const drift = GROUND_DRIFTS[i];

        if (groundDepth <= drift.minDepth) {
          continue;
        }

        const endX = traceSnowContour(drift);
        ctx.lineTo(endX, bottomY);
        ctx.lineTo(-SNOW_STEP_PX, bottomY);
        ctx.closePath();
        ctx.fillStyle = drift.useGradient ? groundGradient : drift.color;
        ctx.fill();

        if (drift.strokeColor) {
          ctx.strokeStyle = drift.strokeColor;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }

    /*
     * Draws Simorgh's four iridescent, wavy, tapered tail feathers behind its
     * torso and wings, sharing one normal calculation per feather.
     */
    function drawTailFeathers() {
      const waveScale = gameState === 'gameover' ? 0.35 : 1;
      const floorLimit = groundY - 1.5;
      const lastIdx = TAIL_TRAIL_LENGTH - 1;

      for (let f = 0; f < FEATHER_SPECS.length; f += 1) {
        const spec = FEATHER_SPECS[f];
        const phaseBase = elapsed * spec.freq + spec.phase;
        const scaledAmp = spec.waveAmp * waveScale;

        for (let i = 0; i < TAIL_TRAIL_LENGTH; i += 1) {
          const wave = Math.sin(phaseBase - i * 0.58) * scaledAmp * TAIL_FRACS[i];
          const spread = spec.spreadY * TAIL_SPREAD_CURVE[i];

          ribbonX[i] = tailTrail[i].x;
          ribbonY[i] = Math.min(floorLimit, tailTrail[i].y + spread + wave);
        }

        computeRibbonNormals(TAIL_TRAIL_LENGTH);
        fillTaperedRibbon(TAIL_TRAIL_LENGTH, spec.baseW, 0.55, TAIL_MAIN_TAPER, spec.main);
        fillTaperedRibbon(TAIL_TRAIL_LENGTH, spec.baseW * 0.42, 0.2, TAIL_HIGHLIGHT_TAPER, spec.highlight);

        const tipX = ribbonX[lastIdx];
        const tipY = ribbonY[lastIdx];
        const tipAngle = Math.atan2(tipY - ribbonY[lastIdx - 1], tipX - ribbonX[lastIdx - 1]);

        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.rotate(tipAngle);

        ctx.fillStyle = spec.highlight;
        ctx.beginPath();
        ctx.ellipse(2, 0, 6.4, 3.6, 0, 0, TAU);
        ctx.fill();

        ctx.fillStyle = spec.eye;
        ctx.beginPath();
        ctx.ellipse(2.6, 0, 2.9, 1.7, 0, 0, TAU);
        ctx.fill();

        ctx.restore();
      }
    }

    /*
     * Draws Zal's lush, fanned-out snow-white hair in front of Simorgh,
     * precomputing shared chain normals once across all strands.
     */
    function drawZalHair() {
      const waveScale = gameState === 'gameover' ? 0.35 : 1;
      const floorLimit = groundY - 1.5;

      for (let i = 0; i < HAIR_TRAIL_LENGTH; i += 1) {
        let tx;
        let ty;

        if (i === 0) {
          tx = hairTrail[1].x - hairTrail[0].x;
          ty = hairTrail[1].y - hairTrail[0].y;
        } else if (i === HAIR_TRAIL_LENGTH - 1) {
          tx = hairTrail[i].x - hairTrail[i - 1].x;
          ty = hairTrail[i].y - hairTrail[i - 1].y;
        } else {
          tx = hairTrail[i + 1].x - hairTrail[i - 1].x;
          ty = hairTrail[i + 1].y - hairTrail[i - 1].y;
        }

        const len = Math.hypot(tx, ty) || 1;
        hairNx[i] = -ty / len;
        hairNy[i] = tx / len;
      }

      for (let h = 0; h < HAIR_STRANDS.length; h += 1) {
        const strand = HAIR_STRANDS[h];
        const count = strand.count;
        const phaseBase = elapsed * strand.freq + strand.phase;
        const scaledAmp = strand.amp * waveScale;

        for (let i = 0; i < count; i += 1) {
          let nx = hairNx[i];
          let ny = hairNy[i];

          if (i === count - 1 && count < HAIR_TRAIL_LENGTH) {
            const tx = hairTrail[i].x - hairTrail[i - 1].x;
            const ty = hairTrail[i].y - hairTrail[i - 1].y;
            const len = Math.hypot(tx, ty) || 1;
            nx = -ty / len;
            ny = tx / len;
          }

          const wave = Math.sin(phaseBase - i * 0.68) * scaledAmp * strand.fracs[i];
          const lateral = strand.spread * strand.billow[i] + wave;

          ribbonX[i] = hairTrail[i].x + nx * lateral;
          ribbonY[i] = Math.min(floorLimit, hairTrail[i].y + ny * lateral);
        }

        computeRibbonNormals(count);
        fillTaperedRibbon(count, strand.baseW, 0, strand.taper, strand.color);
      }
    }

    /*
     * Draws one articulated wing of Simorgh with layered crimson, gold, and
     * peacock-turquoise plumage driven by the active wingbeat angle.
     */
    function drawSimorghWing(lift, isFront) {
      const birdStyle = STYLES.simorgh;

      ctx.save();
      ctx.translate(isFront ? -2 : 2, isFront ? -1 : -4);
      ctx.rotate(lift);

      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(-8, -22, -26, -15);
      ctx.quadraticCurveTo(-18, -3, -24, 6);
      ctx.quadraticCurveTo(-8, 4, 6, 4);
      ctx.closePath();
      ctx.fillStyle = isFront ? birdStyle.wingFrontOuter : birdStyle.wingBackOuter;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(6, -1);
      ctx.quadraticCurveTo(-4, -15, -18, -11);
      ctx.quadraticCurveTo(-11, -2, -13, 3);
      ctx.quadraticCurveTo(-3, 2, 6, 2);
      ctx.closePath();
      ctx.fillStyle = isFront ? birdStyle.wingFrontMid : birdStyle.wingBackMid;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(5, -1);
      ctx.quadraticCurveTo(-2, -9, -11, -6);
      ctx.quadraticCurveTo(-6, 0, 5, 1);
      ctx.closePath();
      ctx.fillStyle = birdStyle.wingInner;
      ctx.fill();

      ctx.restore();
    }

    /*
     * Draws Simorgh and its albino warrior rider Zal perched atop its
     * shoulders, layering tail feathers behind Simorgh and Zal's flowing white
     * hair in front of Simorgh.
     */
    function drawSimorghAndZal() {
      const birdStyle = STYLES.simorgh;
      const zalStyle = STYLES.zal;

      drawTailFeathers();

      const flapWave = Math.sin(bird.wingPhase);
      const frontLift = -0.35 + flapWave * 0.72 - bird.flapImpulse * 0.45;
      const backLift = -0.45 + Math.sin(bird.wingPhase + 0.35) * 0.65 - bird.flapImpulse * 0.35;

      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(bird.angle);

      drawSimorghWing(backLift, false);

      /*
       * Draws Zal seated on Simorgh's back with alabaster skin, a crimson and
       * gold Persian warrior tunic, and a full sculpted crown of snow-white
       * hair.
       */
      ctx.save();
      ctx.translate(-3, -10);
      ctx.rotate(-bird.angle * 0.35);

      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.quadraticCurveTo(-12, 0, -16, 4);
      ctx.quadraticCurveTo(-10, 8, -2, 7);
      ctx.closePath();
      ctx.fillStyle = zalStyle.cape;
      ctx.fill();

      traceRoundedRect(ctx, -4.5, -6, 9, 12, 3);
      ctx.fillStyle = zalStyle.tunic;
      ctx.fill();

      ctx.strokeStyle = zalStyle.sash;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4.5, 0);
      ctx.stroke();

      ctx.strokeStyle = zalStyle.arm;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, -3);
      ctx.lineTo(8.5, 1.5);
      ctx.stroke();

      ctx.fillStyle = zalStyle.skin;
      ctx.beginPath();
      ctx.arc(0.8, -10, 4.3, 0, TAU);
      ctx.fill();

      ctx.fillStyle = zalStyle.eye;
      ctx.beginPath();
      ctx.arc(3.1, -10.1, 0.75, 0, TAU);
      ctx.fill();

      ctx.fillStyle = zalStyle.hairBack;
      ctx.beginPath();
      ctx.moveTo(-1.2, -14.8);
      ctx.quadraticCurveTo(-5.0, -12.8, -4.7, -7.8);
      ctx.quadraticCurveTo(-2.5, -9.4, -1.5, -11.8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = zalStyle.hairFront;
      ctx.beginPath();
      ctx.moveTo(4.2, -12.3);
      ctx.quadraticCurveTo(1.2, -16.2, -3.4, -14.2);
      ctx.quadraticCurveTo(-5.8, -11.4, -4.4, -7.2);
      ctx.quadraticCurveTo(-1.8, -8.8, -0.5, -11.4);
      ctx.quadraticCurveTo(1.8, -12.6, 4.2, -12.3);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      /*
       * Draws Simorgh's torso, arched lapis neck, golden crest plumes, curved
       * beak, and expressive amber eye.
       */
      ctx.beginPath();
      ctx.ellipse(-1, 2, 16, 9.2, -0.08, 0, TAU);
      ctx.fillStyle = birdStyle.torso;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(2, 4.5, 12, 5.5, -0.1, 0, TAU);
      ctx.fillStyle = birdStyle.breast;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(8, 2);
      ctx.quadraticCurveTo(17, -1, 20, -9);
      ctx.quadraticCurveTo(14, -12, 10, -4);
      ctx.closePath();
      ctx.fillStyle = birdStyle.neck;
      ctx.fill();

      ctx.strokeStyle = birdStyle.crest;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(16, -11);
      ctx.quadraticCurveTo(11, -19, 4, -17);
      ctx.moveTo(17, -10);
      ctx.quadraticCurveTo(13, -16, 7, -14);
      ctx.stroke();

      ctx.fillStyle = birdStyle.head;
      ctx.beginPath();
      ctx.arc(19.5, -9, 5.2, 0, TAU);
      ctx.fill();

      ctx.fillStyle = birdStyle.beak;
      ctx.beginPath();
      ctx.moveTo(23.5, -10.5);
      ctx.quadraticCurveTo(30.5, -9, 28.5, -5.5);
      ctx.quadraticCurveTo(25.5, -6.8, 23, -6.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = birdStyle.eyeIris;
      ctx.beginPath();
      ctx.arc(21.2, -9.7, 1.6, 0, TAU);
      ctx.fill();

      ctx.fillStyle = birdStyle.eyePupil;
      ctx.beginPath();
      ctx.arc(21.7, -9.7, 0.8, 0, TAU);
      ctx.fill();

      drawSimorghWing(frontLift, true);

      ctx.restore();

      drawZalHair();
    }

    /*
     * Renders active wing shimmer motes and batches all drifting alpine snow
     * flurries into a single path fill.
     */
    function drawParticlesAndSnow() {
      if (activeParticleCount > 0) {
        for (let i = 0; i < PARTICLE_POOL_SIZE; i += 1) {
          const p = particles[i];

          if (!p.active) {
            continue;
          }

          const alpha = clamp(p.life / p.maxLife, 0, 1);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.hue;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, TAU);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = STYLES.particles.snow;
      ctx.beginPath();

      for (let i = 0; i < SNOW_COUNT; i += 1) {
        const flake = snow[i];
        ctx.moveTo(flake.x + flake.r, flake.y);
        ctx.arc(flake.x, flake.y, flake.r, 0, TAU);
      }

      ctx.fill();
    }

    /*
     * Renders the vertically centered stacked title using cached typography
     * metrics with unified enter (fade + 0.8x-to-1.0x scale) and exit (fade)
     * support.
     */
    function drawMainMenuTitle(centerX, centerY, alpha, titleScale) {
      if (alpha <= 0.001) {
        return;
      }

      ctx.save();
      ctx.globalAlpha *= alpha;

      if (titleScale !== 1) {
        ctx.translate(centerX, centerY);
        ctx.scale(titleScale, titleScale);
        ctx.translate(-centerX, -centerY);
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = UI_TEXT_COLOR;

      for (let i = 0; i < titleLayout.length; i += 1) {
        const line = titleLayout[i];
        ctx.font = line.font;
        ctx.fillText(line.text, centerX, centerY + line.offsetY);
      }

      ctx.restore();
    }

    /*
     * Draws the animated main menu title and live score counter on the canvas.
     */
    function drawHud() {
      const centerX = worldW * 0.5;
      const tallRatio = easeOutCubic(worldH / worldW - 1);
      const centerY = playTop * 0.5 + (PLAY_HEIGHT - GROUND_HEIGHT) * (0.46 - tallRatio * 0.12);

      if (gameState === 'ready') {
        if (isInfoOpen) {
          if (menuExitAlpha > 0) {
            drawMainMenuTitle(centerX, centerY, easeOutCubic(menuExitAlpha), 1);
          }
        } else {
          const eased = easeOutCubic(readyUiProgress);
          const scale = PROMPT_MIN_SCALE + (1 - PROMPT_MIN_SCALE) * eased;
          drawMainMenuTitle(centerX, centerY, eased, scale);
        }
        return;
      }

      if (gameState === 'playing') {
        if (menuExitAlpha > 0) {
          drawMainMenuTitle(centerX, centerY, easeOutCubic(menuExitAlpha), 1);
        }

        const scoreAlpha = easeOutCubic(playHudProgress);

        if (scoreAlpha > 0.001) {
          const scoreY = playTop + 50;
          const scoreScale = (1 + scoreFlash * 0.16) * (0.9 + 0.1 * scoreAlpha);

          ctx.save();
          ctx.globalAlpha *= scoreAlpha;

          if (scoreScale !== 1) {
            ctx.translate(centerX, scoreY);
            ctx.scale(scoreScale, scoreScale);
            ctx.translate(-centerX, -scoreY);
          }

          ctx.font = SCORE_FONT;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = UI_TEXT_COLOR;
          ctx.fillText(scoreText, centerX, scoreY);
          ctx.restore();
        }
      }
    }

    /*
     * Renders a gameplay layer with opacity, skipping canvas save/restore
     * overhead when fully opaque.
     */
    function drawWithOpacity(alpha, drawFn) {
      if (alpha <= 0.001) {
        return;
      }

      if (alpha >= 0.999) {
        drawFn();
        return;
      }

      ctx.save();
      ctx.globalAlpha *= alpha;
      drawFn();
      ctx.restore();
    }

    /*
     * Renders a complete frame to the HD canvas, synchronizing the collision
     * mountains and Simorgh and Zal with the idle blur transition while
     * keeping background elements and ambient snow uninterrupted.
     */
    function render() {
      const gameplayAlpha = 1 - transitionBlurRatio;

      ctx.save();
      ctx.setTransform(viewScale, 0, 0, viewScale, 0, 0);

      if (shakeTime > 0) {
        const intensity = (shakeTime / 0.24) * 6;
        ctx.translate((Math.random() - 0.5) * intensity, (Math.random() - 0.5) * intensity);
      }

      drawSky();
      drawBackgroundRanges();

      if (obstacles.length > 0) {
        drawWithOpacity(gameplayAlpha, drawObstacles);
      }

      drawGround();
      drawWithOpacity(gameplayAlpha, drawSimorghAndZal);
      drawParticlesAndSnow();
      drawHud();

      ctx.restore();
    }

    /*
     * Runs the clamped animation loop while the widget is connected and
     * visible in the active viewport and browser tab.
     */
    function frame(timestamp) {
      rafId = 0;

      if (!host.isConnected) {
        return;
      }

      if (lastTimestamp > 0) {
        const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
        update(dt);
      }

      lastTimestamp = timestamp;
      render();

      if (isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(frame);
      }
    }

    /*
     * Starts or suspends the animation loop based on tab and viewport
     * visibility to keep CPU and GPU usage minimal when idle.
     */
    function syncLoop() {
      if (isVisible && !document.hidden && host.isConnected) {
        if (!rafId) {
          lastTimestamp = 0;
          rafId = window.requestAnimationFrame(frame);
        }
        return;
      }

      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    /*
     * Identifies interactive form controls, links, and buttons so global
     * keyboard shortcuts never interfere with normal page navigation or
     * typing.
     */
    function isInteractiveElement(element) {
      if (!element || element === host || element === canvas) {
        return false;
      }

      return INTERACTIVE_TAGS.has(element.tagName) || element.isContentEditable === true;
    }

    host.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') {
        return;
      }

      if (event.timeStamp - lastTouchTimestamp < TOUCH_MOUSE_GUARD_MS) {
        return;
      }

      const moved = lastMouseX === null
        || Math.hypot(event.clientX - lastMouseX, event.clientY - lastMouseY) >= MOUSE_REVEAL_PX;

      lastMouseX = event.clientX;
      lastMouseY = event.clientY;

      if (moved) {
        setCursorHidden(false);
      }
    });

    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }

      handlePointerInput(event);
      event.preventDefault();

      if (isInteractiveElement(document.activeElement)) {
        document.activeElement.blur();
      }

      triggerFlap();
    });

    bindIconButton(infoButton, openInfoModal);
    bindIconButton(infoPrompt.closeButton, closeInfoModal);

    infoPrompt.backdrop.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      handlePointerInput(event);

      if (event.target === infoPrompt.backdrop) {
        event.preventDefault();
        closeInfoModal();
      }
    });

    infoPrompt.card.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      handlePointerInput(event);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!isInfoOpen || infoPrompt.card.contains(event.target)) {
        return;
      }

      closeInfoModal();
    });

    window.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      if (event.key === 'Escape' && isInfoOpen) {
        event.preventDefault();
        closeInfoModal();
        return;
      }

      const canHandleShortcut = (isVisible || fullscreen.isActive())
        && !isInteractiveElement(event.target)
        && !isInteractiveElement(document.activeElement);

      if (fullscreen.handleKeydown(event, canHandleShortcut)) {
        return;
      }

      const isSpace = event.code === 'Space' || event.key === ' ';

      if (!isSpace || (!isVisible && !fullscreen.isActive())) {
        return;
      }

      if (isInfoOpen) {
        event.preventDefault();
        setCursorHidden(true);

        if (!event.repeat) {
          closeInfoModal();
        }
        return;
      }

      if (isInteractiveElement(event.target) || isInteractiveElement(document.activeElement)) {
        return;
      }

      event.preventDefault();
      setCursorHidden(true);

      if (!event.repeat) {
        triggerFlap();
      }
    });

    document.addEventListener('visibilitychange', syncLoop);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
      syncLoop();
    });
    intersectionObserver.observe(host);

    syncMenuButtonsVisibility();
    resize();
    syncLoop();
  }

  const containers = document.querySelectorAll(STRINGS.containerSelector);

  if (containers.length === 0) {
    return;
  }

  ensureStyles();

  for (let i = 0; i < containers.length; i += 1) {
    mountGame(containers[i]);
  }
})();
