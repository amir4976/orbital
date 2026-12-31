uniform vec3 uColor;
uniform vec3 uCenter;
uniform float uRadius;
uniform float uOuter;
varying vec3 vWorld;

void main()
{
    // Distance from the planet centre to the view ray decides how thick the haze is
    vec3 ray = normalize(vWorld - cameraPosition);
    vec3 toCenter = uCenter - cameraPosition;
    float along = max(dot(toCenter, ray), 0.0);
    vec3 closest = cameraPosition + ray * along - uCenter;
    float height = clamp((length(closest) - uRadius) / (uOuter - uRadius), 0.0, 1.0);
    float density = pow(1.0 - height, 3.0);
    float day = smoothstep(-0.45, 0.6, dot(normalize(closest), normalize(-uCenter)));
    gl_FragColor = vec4(uColor * 1.05, density * (0.12 + day * 0.88));
}
