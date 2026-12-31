uniform float uTime;
uniform float uPower;
uniform vec3 uColor;
varying vec2 vUv;

void main()
{
    // uv.y runs from the nozzle (0) to the tip (1)
    float fade = pow(1.0 - vUv.y, 1.6);
    float flicker = 0.85 + 0.15 * sin(vUv.y * 30.0 - uTime * 45.0 + vUv.x * 12.0);
    float alpha = fade * flicker * (0.25 + uPower);
    gl_FragColor = vec4(mix(uColor, vec3(1.0), fade * 0.5) * (1.0 + uPower * 2.0), alpha);
}
