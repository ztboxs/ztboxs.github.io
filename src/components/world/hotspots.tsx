import { Html } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { type RefObject, useMemo, useRef } from "react"
import * as THREE from "three"

import { doors, type Door, type DoorId } from "@/content/site"
import { ui } from "@/content/ui"
import { useWorldStore } from "@/stores/world-store"

import { CASTLE_MARKER_HEIGHT, castleAt, doorPlaces } from "./places"

// The door colours as glowing lantern light; values above 1 feed the bloom.
const lanternColours: Record<DoorId, string> = {
  harbor: "#5aa2ff",
  hearth: "#ff7a45",
  meadow: "#7fd36a",
  night: "#ffe9a8",
}

// A small floating lantern in the door's colour with its name beneath, so
// every place on the island can be found and opened.
type MarkerProps = {
  door: Door
  // Where the names go. Without a fixed place drei mounts them twice.
  labels: RefObject<HTMLElement>
}

function Marker({ door, labels }: MarkerProps) {
  const lantern = useRef<THREE.Mesh>(null)
  const name = useRef<HTMLButtonElement>(null)
  const looks = useRef(0)
  const focus = useWorldStore((state) => state.focus)
  const setFocus = useWorldStore((state) => state.setFocus)
  const open = focus === door.id
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(lanternColours[door.id]).multiplyScalar(2.4),
        toneMapped: false,
      }),
    [door.id]
  )
  useFrame((state) => {
    if (!lantern.current) return
    const t = state.clock.elapsedTime + door.angle
    lantern.current.position.y = Math.sin(t * 1.4) * 0.25
    lantern.current.scale.setScalar(1 + Math.sin(t * 3) * 0.06)
    // A name behind the page beside the island can't be seen, so it shouldn't
    // be reached with the keyboard either.
    if (looks.current++ % 6 || !name.current) return
    const cover = document
      .querySelector("[data-cover]")
      ?.getBoundingClientRect()
    const at = name.current.getBoundingClientRect()
    const hidden =
      cover &&
      at.left < cover.right &&
      at.right > cover.left &&
      at.top < cover.bottom &&
      at.bottom > cover.top
    name.current.style.visibility = hidden || open ? "hidden" : ""
  })
  return (
    <>
      <mesh ref={lantern} material={material} visible={!open}>
        <icosahedronGeometry args={[0.32, 2]} />
      </mesh>
      <Html
        portal={labels}
        center
        position={[0, -1.1, 0]}
        zIndexRange={[30, 0]}
      >
        <button
          ref={name}
          type="button"
          onClick={() => setFocus(door.id)}
          aria-label={ui.door(door.name, door.label)}
          data-open={open}
          data-tone="room"
          className="pointer-events-auto cursor-pointer rounded-[3px] bg-ground px-3 text-[15px] leading-9 whitespace-nowrap transition-[color,opacity] hover:text-strong data-[open=true]:pointer-events-none data-[open=true]:opacity-0"
        >
          {door.label}
        </button>
      </Html>
    </>
  )
}

function CastleMarker(props: MarkerProps) {
  const group = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!group.current) return
    castleAt(state.clock.elapsedTime, group.current.position)
    group.current.position.y += CASTLE_MARKER_HEIGHT
  })
  return (
    <group ref={group}>
      <Marker {...props} />
    </group>
  )
}

export function Hotspots({ labels }: Pick<MarkerProps, "labels">) {
  return (
    <>
      {doors.map((door) =>
        door.id === "hearth" ? (
          <CastleMarker key={door.id} door={door} labels={labels} />
        ) : (
          <group key={door.id} position={doorPlaces[door.id].marker}>
            <Marker door={door} labels={labels} />
          </group>
        )
      )}
    </>
  )
}
