/* Polished React 18 UI Layer for Lost Temple Run: The Cursed Artifact */
(function () {
  const { useState, useEffect, useRef } = React;
  const h = React.createElement;
  const CFG = window.LTR.CONFIG;

  const POWERUP_META = [
    { key: 'magnet', label: 'Magnet', icon: '🧲', max: CFG.POWERUP_DURATIONS.magnet },
    { key: 'shield', label: 'Shield', icon: '🛡️', max: CFG.POWERUP_DURATIONS.shield },
    { key: 'boost', label: 'Boost', icon: '⚡', max: CFG.POWERUP_DURATIONS.boost },
    { key: 'double', label: '2X Coins', icon: '✨', max: CFG.POWERUP_DURATIONS.double },
  ];

  function formatNum(n) {
    return Number(n || 0).toLocaleString();
  }

  function App() {
    const mountRef = useRef(null);
    const engineRef = useRef(null);
    const [gs, setGs] = useState({
      mode: 'menu',
      score: 0,
      bestScore: parseInt(localStorage.getItem(CFG.STORAGE.BEST_SCORE) || '0', 10) || 0,
      coins: 0,
      gems: 0,
      distance: 0,
      bestDistance: parseInt(localStorage.getItem(CFG.STORAGE.BEST_DISTANCE) || '0', 10) || 0,
      totalCoins: parseInt(localStorage.getItem(CFG.STORAGE.TOTAL_COINS) || '0', 10) || 0,
      speedKmh: 37,
      biome: CFG.BIOMES[0],
      guardianDanger: 0.2,
      powerups: { magnet: 0, shield: 0, boost: 0, double: 0 },
      isNewBest: false,
      causeOfDeath: '',
      musicEnabled: localStorage.getItem(CFG.STORAGE.MUSIC_ENABLED) !== 'false',
      sfxEnabled: localStorage.getItem(CFG.STORAGE.SFX_ENABLED) !== 'false',
      flash: null,
      toast: null,
      banner: null,
    });

    useEffect(() => {
      if (!mountRef.current) return;
      const engine = new window.LTR.TempleRunEngine(mountRef.current, (snapshot) => {
        setGs(snapshot);
      });
      engineRef.current = engine;
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    }, []);

    const eng = engineRef.current;
    const activePowerups = POWERUP_META.filter((p) => gs.powerups[p.key] > 0);
    const flashClass = gs.flash ? 'screen-flash flash-' + gs.flash.type : 'screen-flash';

    return h(
      'div',
      { className: 'game-shell' },

      // Full-screen live Three.js 3D world canvas
      h('div', { className: 'game-canvas-host', ref: mountRef }),

      // Cinematic vignette & feedback flashes
      h('div', { className: 'vignette-layer' }),
      gs.mode === 'playing' && gs.guardianDanger > 0.6
        ? h('div', { className: 'guardian-danger' })
        : null,
      h('div', { className: flashClass }),

      // Biome transition announcement
      gs.mode === 'playing' && gs.banner
        ? h(
            'div',
            { className: 'biome-banner', key: 'b-' + gs.banner.id },
            h('div', { className: 'biome-banner-title' }, gs.banner.title),
            h('div', { className: 'biome-banner-sub' }, gs.banner.subtitle)
          )
        : null,

      // Floating pickup / near-miss toast
      gs.mode === 'playing' && gs.toast
        ? h('div', { className: 'pickup-toast', key: 't-' + gs.toast.id }, gs.toast.text)
        : null,

      // ===== PLAYING HUD =====
      gs.mode === 'playing'
        ? h(
            'div',
            { className: 'hud-layer' },
            // Top bar
            h(
              'div',
              { className: 'hud-top' },
              // Left cluster: Score, Distance & Biome
              h(
                'div',
                { className: 'hud-cluster' },
                h(
                  'div',
                  { className: 'hud-row' },
                  h(
                    'div',
                    { className: 'hud-card' },
                    h(
                      'div',
                      null,
                      h('div', { className: 'hud-label' }, 'Score'),
                      h('div', { className: 'hud-value' }, formatNum(gs.score))
                    )
                  ),
                  h(
                    'div',
                    { className: 'hud-card compact' },
                    h(
                      'div',
                      null,
                      h('div', { className: 'hud-label' }, 'Distance'),
                      h('div', { className: 'hud-value sm' }, formatNum(gs.distance) + 'm')
                    )
                  )
                ),
                h(
                  'div',
                  { className: 'hud-row' },
                  h(
                    'div',
                    { className: 'biome-pill' },
                    h('span', {
                      className: 'biome-dot',
                      style: { background: gs.biome.accent, color: gs.biome.accent },
                    }),
                    gs.biome.name
                  ),
                  gs.bestScore > 0
                    ? h('div', { className: 'biome-pill' }, 'Best ' + formatNum(gs.bestScore))
                    : null
                )
              ),

              // Right cluster: Coins, Gems, Audio Toggles & Pause
              h(
                'div',
                { className: 'hud-cluster right' },
                h(
                  'div',
                  { className: 'hud-row' },
                  h(
                    'div',
                    { className: 'hud-card compact' },
                    h('span', { className: 'coin-badge' }, '✦'),
                    h('div', { className: 'hud-value sm' }, formatNum(gs.coins))
                  ),
                  h(
                    'div',
                    { className: 'hud-card compact' },
                    h('span', { className: 'gem-badge' }),
                    h('div', { className: 'hud-value sm jade' }, formatNum(gs.gems))
                  ),
                  h(
                    'button',
                    {
                      className: 'icon-btn' + (gs.musicEnabled ? '' : ' muted'),
                      title: 'Toggle Music (M)',
                      'aria-label': 'Toggle Music',
                      onClick: () => eng && eng.toggleMusic(),
                    },
                    gs.musicEnabled ? '🎵' : '🔇'
                  ),
                  h(
                    'button',
                    {
                      className: 'icon-btn' + (gs.sfxEnabled ? '' : ' muted'),
                      title: 'Toggle Sound Effects',
                      'aria-label': 'Toggle Sound Effects',
                      onClick: () => eng && eng.toggleSfx(),
                    },
                    gs.sfxEnabled ? '🔊' : '🔈'
                  ),
                  h(
                    'button',
                    {
                      className: 'icon-btn',
                      title: 'Pause (P / Esc)',
                      'aria-label': 'Pause Game',
                      onClick: () => eng && eng.pauseGame(),
                    },
                    '⏸'
                  )
                )
              )
            ),

            // Bottom bar: active power-ups & desktop controls hint
            h(
              'div',
              { className: 'hud-bottom' },
              h(
                'div',
                { className: 'powerup-stack' },
                activePowerups.map((p) => {
                  const rem = gs.powerups[p.key];
                  const pct = Math.max(0, Math.min(100, (rem / p.max) * 100));
                  return h(
                    'div',
                    { className: 'powerup-chip ' + p.key, key: p.key },
                    h('div', { className: 'powerup-icon' }, p.icon),
                    h(
                      'div',
                      { className: 'powerup-body' },
                      h(
                        'div',
                        { className: 'powerup-name' },
                        h('span', null, p.label),
                        h('span', null, rem.toFixed(1) + 's')
                      ),
                      h(
                        'div',
                        { className: 'powerup-track' },
                        h('div', { className: 'powerup-fill', style: { width: pct + '%' } })
                      )
                    )
                  );
                })
              ),
              h(
                'div',
                { className: 'controls-pill' },
                h('span', null, h('span', { className: 'kbd' }, '←/→'), 'Lane'),
                h('span', null, h('span', { className: 'kbd' }, 'Space / ↑'), 'Jump'),
                h('span', null, h('span', { className: 'kbd' }, '↓'), 'Slide'),
                h('span', null, h('span', { className: 'kbd' }, 'P'), 'Pause')
              )
            )
          )
        : null,

      // ===== START MENU OVERLAY =====
      gs.mode === 'menu'
        ? h(
            'div',
            { className: 'overlay-backdrop menu-bg' },
            // Top-right sound controls on start screen
            h(
              'div',
              { className: 'menu-top-actions' },
              h(
                'button',
                {
                  className: 'icon-btn' + (gs.musicEnabled ? '' : ' muted'),
                  title: 'Toggle Music',
                  'aria-label': 'Toggle Music',
                  onClick: () => eng && eng.toggleMusic(),
                },
                gs.musicEnabled ? '🎵' : '🔇'
              ),
              h(
                'button',
                {
                  className: 'icon-btn' + (gs.sfxEnabled ? '' : ' muted'),
                  title: 'Toggle Sound Effects',
                  'aria-label': 'Toggle Sound Effects',
                  onClick: () => eng && eng.toggleSfx(),
                },
                gs.sfxEnabled ? '🔊' : '🔈'
              )
            ),

            // Dramatic title hovering over live 3D temple & explorer
            h(
              'div',
              { className: 'title-header' },
              h('div', { className: 'title-eyebrow' }, '⚔ 3D Endless Adventure ⚔'),
              h('h1', { className: 'game-title' }, 'Lost Temple Run'),
              h('div', { className: 'game-subtitle' }, 'The Cursed Artifact')
            ),

            // Action Card anchored cleanly near bottom so the 3D characters shine!
            h(
              'div',
              { className: 'title-stage' },
              h(
                'div',
                { className: 'menu-card' },
                h(
                  'p',
                  { className: 'story-line' },
                  'You claimed the golden relic from the forgotten sanctum. Now the ancient stone guardian awakens—outrun the curse through ruins, jungles, chasm bridges, and dark tunnels!'
                ),
                h(
                  'div',
                  { className: 'best-strip' },
                  h('span', null, 'Best', h('strong', null, formatNum(gs.bestScore))),
                  h('span', null, 'Farthest', h('strong', null, formatNum(gs.bestDistance) + 'm')),
                  h('span', null, 'Vault', h('strong', null, formatNum(gs.totalCoins)))
                ),
                h(
                  'button',
                  {
                    className: 'primary-btn',
                    onClick: () => eng && eng.startGame(),
                  },
                  'Start Escape'
                ),
                h(
                  'div',
                  { className: 'legend-grid' },
                  h('div', { className: 'legend-item' }, h('span', { className: 'legend-key' }, '←'), 'Left'),
                  h('div', { className: 'legend-item' }, h('span', { className: 'legend-key' }, '→'), 'Right'),
                  h('div', { className: 'legend-item' }, h('span', { className: 'legend-key' }, '↑ / ␣'), 'Jump'),
                  h('div', { className: 'legend-item' }, h('span', { className: 'legend-key' }, '↓'), 'Slide')
                )
              )
            )
          )
        : null,

      // ===== PAUSE MODAL =====
      gs.mode === 'paused'
        ? h(
            'div',
            { className: 'overlay-backdrop modal-bg' },
            h(
              'div',
              { className: 'modal-card' },
              h('h2', { className: 'modal-title' }, 'Paused'),
              h(
                'div',
                { className: 'stats-grid' },
                h(
                  'div',
                  { className: 'stat-box' },
                  h('div', { className: 'hud-label' }, 'Score'),
                  h('div', { className: 'hud-value' }, formatNum(gs.score))
                ),
                h(
                  'div',
                  { className: 'stat-box' },
                  h('div', { className: 'hud-label' }, 'Distance'),
                  h('div', { className: 'hud-value' }, formatNum(gs.distance) + 'm')
                )
              ),
              h(
                'div',
                { className: 'toggle-row' },
                h(
                  'button',
                  {
                    className: 'toggle-chip' + (gs.musicEnabled ? '' : ' off'),
                    onClick: () => eng && eng.toggleMusic(),
                  },
                  gs.musicEnabled ? '🎵 Music: ON' : '🔇 Music: OFF'
                ),
                h(
                  'button',
                  {
                    className: 'toggle-chip' + (gs.sfxEnabled ? '' : ' off'),
                    onClick: () => eng && eng.toggleSfx(),
                  },
                  gs.sfxEnabled ? '🔊 SFX: ON' : '🔈 SFX: OFF'
                )
              ),
              h(
                'div',
                { className: 'btn-stack' },
                h('button', { className: 'primary-btn', onClick: () => eng && eng.resumeGame() }, 'Resume'),
                h('button', { className: 'secondary-btn', onClick: () => eng && eng.startGame() }, 'Restart Run'),
                h('button', { className: 'secondary-btn', onClick: () => eng && eng.returnToMenu() }, 'Main Menu')
              )
            )
          )
        : null,

      // ===== GAME OVER MODAL =====
      gs.mode === 'gameover'
        ? h(
            'div',
            { className: 'overlay-backdrop modal-bg' },
            h(
              'div',
              { className: 'modal-card' },
              h('h2', { className: 'modal-title danger' }, 'Run Ended'),
              gs.causeOfDeath
                ? h('div', { className: 'cause-badge' }, gs.causeOfDeath)
                : null,
              gs.isNewBest
                ? h('div', { className: 'new-best-pill' }, '🏆 New High Score!')
                : null,
              h(
                'div',
                { className: 'stats-grid' },
                h(
                  'div',
                  { className: 'stat-box' },
                  h('div', { className: 'hud-label' }, 'Score'),
                  h('div', { className: 'hud-value' }, formatNum(gs.score))
                ),
                h(
                  'div',
                  { className: 'stat-box' },
                  h('div', { className: 'hud-label' }, 'Best Score'),
                  h('div', { className: 'hud-value' }, formatNum(gs.bestScore))
                ),
                h(
                  'div',
                  { className: 'stat-box' },
                  h('div', { className: 'hud-label' }, 'Distance'),
                  h('div', { className: 'hud-value sm' }, formatNum(gs.distance) + 'm')
                ),
                h(
                  'div',
                  { className: 'stat-box' },
                  h('div', { className: 'hud-label' }, 'Coins & Gems'),
                  h(
                    'div',
                    { className: 'hud-value sm' },
                    formatNum(gs.coins) + '  •  ' + formatNum(gs.gems) + ' ◆'
                  )
                )
              ),
              h(
                'div',
                { className: 'btn-stack' },
                h('button', { className: 'primary-btn', onClick: () => eng && eng.startGame() }, 'Play Again'),
                h('button', { className: 'secondary-btn', onClick: () => eng && eng.returnToMenu() }, 'Main Menu')
              )
            )
          )
        : null
    );
  }

  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(h(App));
})();
