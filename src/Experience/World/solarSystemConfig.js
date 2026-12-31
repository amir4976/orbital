// Visual and orbital settings only. Portfolio text lives in Portfolio/PlanetData.js
export const SUN = { radius: 70 }

export const BELT = { inner: 690, outer: 820, height: 45 }

export const PLANETS = [
    { id: 'nexus', type: 0, radius: 24, orbit: 340, angle: 0.6, height: 0, speed: 0.0022,
      colors: ['#0b3a78', '#2f8f6a', '#cdbb8a'], atmosphere: '#4fb4ff', moons: 1 },
    { id: 'forge', type: 1, radius: 20, orbit: 540, angle: 2.5, height: 18, speed: 0.0015,
      colors: ['#1a1014', '#4a2a24', '#ff6a14'], atmosphere: '#ff6b2c', moons: 0 },
    { id: 'archive', type: 2, radius: 46, orbit: 950, angle: 4.2, height: -24, speed: 0.0008,
      colors: ['#8a6440', '#e3c08c', '#5b3d52'], atmosphere: '#ffd08a', moons: 2, ring: '#d9b98a' },
    { id: 'signal', type: 3, radius: 22, orbit: 1150, angle: 1.4, height: 34, speed: 0.0006,
      colors: ['#2c5874', '#8fb8cc', '#22f0d0'], atmosphere: '#54f5e0', moons: 1 },
    { id: 'frontier', type: 4, radius: 30, orbit: 1420, angle: 5.5, height: -40, speed: 0.0004,
      colors: ['#1b0b3a', '#7a2f9e', '#ff5fd2'], atmosphere: '#c063ff', moons: 0 }
]
