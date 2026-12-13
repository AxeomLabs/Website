import * as T from 'three'

// One additive pass for light scattered across the lens. Sized in camera units.
export function makeGlint() {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { intensity: { value: 0 }, tint: { value: new T.Color(0x98c9ff) } },
    vertexShader: `
      varying vec2 pos;
      void main(){
        pos=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 pos;
      uniform float intensity;
      uniform vec3 tint;
      void main(){
        float r=length(pos);
        float core=.00125/(r*r+.00032);
        float halo=.33*exp(-r*4.8)+.49*exp(-r*18.);
        float line=.48*exp(-abs(pos.y)*180.-abs(pos.x)*1.55);
        float spike=.15*exp(-abs(pos.y)*32.-abs(pos.x)*3.);
        vec3 light=vec3(1.)*core+tint*(halo+line+spike);
        gl_FragColor=vec4(light,intensity*(1.-smoothstep(1.9,3.,r)));
      }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(6, 6), material)
  mesh.renderOrder = 8
  return {
    mesh,
    aim(x, y, intensity, scale = 1) {
      mesh.position.set(x, y, 10)
      mesh.visible = intensity > 0.001
      mesh.scale.setScalar(scale)
      material.uniforms.intensity.value = intensity
    },
  }
}
