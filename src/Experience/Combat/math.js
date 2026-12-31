// Where along the segment a->b does it first touch a sphere? Returns 0..1, or -1 for a miss.
// Testing the whole segment stops fast shots from skipping through small targets.
export function segmentSphere(a, b, center, radius)
{
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z
    const fx = a.x - center.x, fy = a.y - center.y, fz = a.z - center.z
    const c = fx * fx + fy * fy + fz * fz - radius * radius
    if(c <= 0) return 0
    const aa = dx * dx + dy * dy + dz * dz
    const half = fx * dx + fy * dy + fz * dz
    const root = half * half - aa * c
    if(root < 0 || aa === 0) return -1
    const t = (-half - Math.sqrt(root)) / aa
    return t >= 0 && t <= 1 ? t : -1
}
