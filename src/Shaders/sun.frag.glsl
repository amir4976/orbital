uniform float uTime;
varying vec3 vLocal;
varying vec3 vNormal;
varying vec3 vWorld;

void main()
{
    float cells = fbm(vLocal * 6.0 + vec3(0.0, uTime * 0.05, 0.0));
    float flow = fbm(vLocal * 13.0 - vec3(uTime * 0.07));
    float heat = smoothstep(0.3, 0.72, cells * 0.65 + flow * 0.35);
    vec3 color = mix(vec3(0.9, 0.22, 0.02), vec3(2.6, 1.5, 0.55), heat);
    float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(cameraPosition - vWorld)), 0.0), 2.0);
    gl_FragColor = vec4(color + vec3(1.6, 0.6, 0.15) * rim, 1.0);
}
