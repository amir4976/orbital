uniform float uTime;
uniform float uPixelRatio;
attribute float aSize;
attribute vec3 aColor;
varying vec3 vColor;

void main()
{
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio;
    vColor = aColor * (0.85 + 0.15 * sin(uTime * 1.5 + position.x * 0.013));
}
