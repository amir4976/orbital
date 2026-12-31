uniform float uTime;
uniform int uType;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uAtmosphere;
varying vec3 vLocal;
varying vec3 vNormal;
varying vec3 vWorld;

void main()
{
    vec3 p = vLocal;
    vec3 color;
    vec3 emissive = vec3(0.0);
    float specular = 0.0;

    if(uType == 0) // ocean world with continents and clouds
    {
        float land = fbm(p * 2.6);
        float shore = smoothstep(0.49, 0.51, land);
        vec3 ground = mix(uColorB, uColorC, smoothstep(0.55, 0.68, land));
        color = mix(uColorA * (0.6 + land), ground, shore);
        specular = (1.0 - shore) * 0.7;
        float clouds = smoothstep(0.5, 0.75, fbm(p * 4.0 + vec3(uTime * 0.012, 0.0, 0.0)));
        color = mix(color, vec3(0.9), clouds * 0.75);
    }
    else if(uType == 1) // volcanic world with glowing cracks
    {
        float rock = fbm(p * 4.0);
        color = mix(uColorA, uColorB, rock);
        float crack = 1.0 - smoothstep(0.0, 0.035, abs(fbm(p * 3.0 + 4.0) - 0.5));
        float pulse = 0.75 + 0.25 * sin(uTime * 1.3 + rock * 20.0);
        emissive = uColorC * crack * pulse * 2.4;
    }
    else if(uType == 2) // banded gas giant
    {
        float warp = fbm(p * 3.0 + vec3(uTime * 0.008, 0.0, 0.0));
        float band = sin(p.y * 16.0 + warp * 7.0) * 0.5 + 0.5;
        color = mix(uColorA, uColorB, band);
        color = mix(color, uColorC, smoothstep(0.55, 0.75, fbm(vec3(p.x, p.y * 7.0, p.z) * 2.0)));
    }
    else if(uType == 3) // ice world with signal pulses
    {
        float ice = fbm(p * 5.0);
        color = mix(uColorA, uColorB, smoothstep(0.35, 0.65, ice));
        specular = 0.15;
        float line = 1.0 - smoothstep(0.0, 0.015, abs(fbm(p * 2.2 + 9.0) - 0.5));
        float wave = pow(0.5 + 0.5 * sin(p.y * 12.0 - uTime * 2.0), 6.0);
        emissive = uColorC * line * (0.4 + wave * 2.0);
    }
    else // unexplored world with swirls and bright spores
    {
        vec3 q = p * 2.4 + fbm(p * 3.0 + uTime * 0.01) * 1.6;
        float swirl = fbm(q);
        color = mix(uColorA, uColorB, smoothstep(0.3, 0.7, swirl));
        emissive = uColorC * smoothstep(0.76, 0.86, noise(p * 26.0)) * smoothstep(0.45, 0.6, swirl) * 2.0;
    }

    vec3 normal = normalize(vNormal);
    vec3 toSun = normalize(-vWorld);
    vec3 toEye = normalize(cameraPosition - vWorld);
    float light = smoothstep(-0.15, 0.85, dot(normal, toSun));
    float shine = pow(max(dot(reflect(-toSun, normal), toEye), 0.0), 40.0) * specular;
    float rim = pow(1.0 - max(dot(normal, toEye), 0.0), 2.5);

    vec3 result = color * (0.035 + light * 1.25) + vec3(1.0, 0.85, 0.65) * shine * light + emissive;
    result += uAtmosphere * rim * (0.08 + light * 1.1);
    gl_FragColor = vec4(result, 1.0);
}
