varying vec3 vDirection;

void main()
{
    vec3 d = normalize(vDirection);
    vec3 warp = vec3(fbm(d * 2.0), fbm(d * 2.0 + 5.2), fbm(d * 2.0 + 9.1));
    float clouds = fbm(d * 2.4 + warp * 2.2);
    float dust = fbm(d * 6.0 + warp * 3.0);
    float band = exp(-pow(dot(d, normalize(vec3(0.25, 1.0, 0.15))) * 2.6, 2.0));
    float density = smoothstep(0.42, 0.82, clouds) * (0.3 + band);

    vec3 color = vec3(0.004, 0.007, 0.018);
    vec3 hue = mix(vec3(0.02, 0.16, 0.34), vec3(0.24, 0.04, 0.3), smoothstep(0.35, 0.65, warp.x));
    hue = mix(hue, vec3(0.42, 0.13, 0.05), smoothstep(0.56, 0.72, warp.z));
    color += hue * density * 0.75;
    color *= 1.0 - smoothstep(0.5, 0.75, dust) * band * 0.7;   // dark dust lanes
    color += vec3(0.05, 0.07, 0.12) * band * smoothstep(0.45, 0.8, dust);
    gl_FragColor = vec4(color, 1.0);
}
