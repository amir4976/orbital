uniform vec3 uCenter;
uniform vec3 uVelocity;
uniform float uSize;
attribute float aTail;
varying float vAlpha;

void main()
{
    // Wrap each mote into a box around the camera, so a small pool covers the whole system
    vec3 p = mod(position - uCenter, uSize) - uSize * 0.5;
    vAlpha = smoothstep(uSize * 0.5, uSize * 0.15, length(p)) * (1.0 - aTail * 0.9);
    p += uCenter - uVelocity * aTail * 0.05 + vec3(0.0, aTail * 0.12, 0.0); // streaks stretch with speed
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
