/* Global constants & configuration for Lost Temple Run: The Cursed Artifact */
window.LTR = window.LTR || {};

window.LTR.CONFIG = {
  LANES: [-2.6, 0, 2.6],
  LANE_WIDTH: 2.6,
  TRACK_WIDTH: 9.2,
  SEGMENT_LENGTH: 18,
  SEGMENTS_AHEAD: 10,
  SEGMENTS_BEHIND: 2,

  // Speed progression (units/sec along -Z)
  INITIAL_SPEED: 15.5,
  MAX_SPEED: 38.0,
  SPEED_RAMP_PER_SEC: 0.28,
  SPEED_BOOST_MULTIPLIER: 1.52,

  // Player physics
  GRAVITY: 42.0,
  JUMP_VELOCITY: 15.4,
  FAST_DROP_VELOCITY: -26.0,
  SLIDE_DURATION: 0.68,
  LANE_SWITCH_SPEED: 13.5,
  COYOTE_TIME: 0.115,
  INPUT_BUFFER_TIME: 0.18,

  // Player collision dimensions
  PLAYER_HALF_W: 0.44,
  PLAYER_HEIGHT_RUN: 1.88,
  PLAYER_HEIGHT_SLIDE: 0.78,

  // Scoring & progression
  DISTANCE_SCORE_RATE: 10,
  COIN_SCORE: 15,
  GEM_COIN_VALUE: 10,
  GEM_SCORE: 250,
  STUMBLE_COOLDOWN: 1.4,
  GUARDIAN_RECOVERY_TIME: 12.0,

  // Power-up durations (seconds)
  POWERUP_DURATIONS: {
    magnet: 10.0,
    shield: 18.0,
    boost: 5.5,
    double: 12.0,
  },
  MAGNET_RADIUS: 8.8,

  // Storage keys
  STORAGE: {
    BEST_SCORE: 'ltr_cursed_artifact_best_score_v1',
    BEST_DISTANCE: 'ltr_cursed_artifact_best_dist_v1',
    TOTAL_COINS: 'ltr_cursed_artifact_total_coins_v1',
    MUSIC_ENABLED: 'ltr_cursed_artifact_music_v1',
    SFX_ENABLED: 'ltr_cursed_artifact_sfx_v1',
  },

  // Biome cycle (distance in meters per biome)
  BIOME_LENGTH: 190,
  BIOMES: [
    {
      id: 'TEMPLE',
      name: 'Sunlit Temple Ruins',
      subtitle: 'Golden Sanctuary',
      accent: '#f5c542',
      skyTop: 0x3b6e9c,
      skyHorizon: 0xf4b266,
      fogColor: 0xdba063,
      fogNear: 28,
      fogFar: 135,
      hemiSky: 0xffe4b5,
      hemiGround: 0x4b3b28,
      hemiInt: 0.85,
      sunColor: 0xffd28a,
      sunInt: 1.65,
      ambientInt: 0.28,
    },
    {
      id: 'JUNGLE',
      name: 'Emerald Jungle Path',
      subtitle: 'Overgrown Canopy',
      accent: '#3be38e',
      skyTop: 0x1f5f4d,
      skyHorizon: 0x9bd18b,
      fogColor: 0x6ea072,
      fogNear: 22,
      fogFar: 118,
      hemiSky: 0xc2f0c8,
      hemiGround: 0x263822,
      hemiInt: 0.92,
      sunColor: 0xe6ffd0,
      sunInt: 1.38,
      ambientInt: 0.34,
    },
    {
      id: 'BRIDGE',
      name: 'Waterfall Chasm Bridge',
      subtitle: 'Ancient Crossing',
      accent: '#5ce1ff',
      skyTop: 0x234c78,
      skyHorizon: 0xffb38a,
      fogColor: 0x9db4c4,
      fogNear: 30,
      fogFar: 150,
      hemiSky: 0xdceeff,
      hemiGround: 0x3a4854,
      hemiInt: 0.95,
      sunColor: 0xffd9b3,
      sunInt: 1.55,
      ambientInt: 0.3,
    },
    {
      id: 'TUNNEL',
      name: 'Cursed Sanctum Tunnel',
      subtitle: 'Depths of Obsidian',
      accent: '#ff8e2b',
      skyTop: 0x0c0910,
      skyHorizon: 0x2d1812,
      fogColor: 0x1b1110,
      fogNear: 12,
      fogFar: 82,
      hemiSky: 0x66443a,
      hemiGround: 0x1a0e0a,
      hemiInt: 0.55,
      sunColor: 0xff9a4d,
      sunInt: 0.72,
      ambientInt: 0.25,
    },
  ],
};
