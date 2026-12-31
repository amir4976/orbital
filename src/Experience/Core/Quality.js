// One place that decides how heavy the scene is. Force with ?quality=low or ?quality=high
export function detectQuality()
{
    const forced = new URLSearchParams(location.search).get('quality')
    const weak = window.matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4
    const low = forced ? forced === 'low' : weak

    return low
        ? { low, pixelRatio: 1.25, samples: 0, bloom: false, stars: 2500, asteroids: 500, dust: 250, particles: 200, nebulaSize: 512, segments: 48 }
        : { low, pixelRatio: 1.75, samples: 4, bloom: true, stars: 7000, asteroids: 1400, dust: 700, particles: 600, nebulaSize: 1024, segments: 96 }
}
