varying float vAlpha;

void main()
{
    gl_FragColor = vec4(0.55, 0.8, 1.0, vAlpha * 0.7);
}
