import * as THREE from "three"

// The castle's surface. Its vertex colours are not colours: they carry what
// was worked out offline by tracing rays round the full model.
//   r: how open the spot is to the sky (dark in seams and under ledges)
//   g: how exposed an edge is (bright where paint would wear off)
//   b: a random number per part, so neighbouring plates differ a little
const surface = /* glsl */ `
varying vec3 vSpot;
uniform float uRust;
float spotHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float spotNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(spotHash(i), spotHash(i + vec3(1, 0, 0)), f.x),
        mix(spotHash(i + vec3(0, 1, 0)), spotHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(spotHash(i + vec3(0, 0, 1)), spotHash(i + vec3(1, 0, 1)), f.x),
        mix(spotHash(i + vec3(0, 1, 1)), spotHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
`

const weathering = /* glsl */ `
float open = vColor.r;
float edge = vColor.g;
float plate = vColor.b;
// Sun-bleached: a little paler and greyer than the textures.
diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.86);
diffuseColor.rgb = pow(diffuseColor.rgb, vec3(0.86)) * 1.22 * mix(0.84, 1.14, plate);
// Rust creeps out of the seams and runs down in streaks.
float blot = spotNoise(vSpot * 2.3) * 0.6 + spotNoise(vSpot * 9.0) * 0.4;
float streak = spotNoise(vSpot * vec3(7.0, 0.9, 7.0));
float rust = smoothstep(0.56, 0.82, blot * 0.62 + streak * 0.3 + (1.0 - open) * 0.32);
vec3 rustColor = mix(vec3(0.17, 0.085, 0.05), vec3(0.44, 0.22, 0.11), streak);
diffuseColor.rgb = mix(diffuseColor.rgb, rustColor, rust * 0.55 * uRust);
// Bare edges catch the light, seams fill with soot.
diffuseColor.rgb *= 1.0 + smoothstep(0.55, 1.0, edge) * 0.22 * open;
diffuseColor.rgb *= mix(vec3(0.2, 0.15, 0.13), vec3(1.0), smoothstep(0.02, 0.72, open));
`

// Phones and tablets get lighter models and skip the bump maps.
export const LITE = matchMedia("(max-width: 767px), (pointer: coarse)").matches

export function weathered(
  source: THREE.MeshStandardMaterial,
  {
    rust,
    relief,
    lamps,
  }: { rust: number; relief: boolean; lamps?: THREE.Color }
) {
  const material = new THREE.MeshStandardMaterial({
    map: source.map,
    color: source.color,
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: rust ? 0.72 : 0.95,
    metalness: 0,
    // The textures double as their own relief: dark is low.
    bumpMap: relief ? source.map : null,
    bumpScale: 1.3,
    // Windows painted into the texture; `lamps` is their colour after dark.
    emissiveMap: lamps ? source.emissiveMap : null,
  })
  if (lamps && source.emissiveMap) material.emissive = lamps
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRust = { value: rust }
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        // Real size, but fixed to the part, so rust doesn't swim as it walks.
        vSpot = transformed * length(modelMatrix[0].xyz);`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${surface}`)
      .replace("#include <color_fragment>", weathering)
      // The seams are already dark, so the open parts can take more skylight.
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= 1.75;`
      )
  }
  return material
}
