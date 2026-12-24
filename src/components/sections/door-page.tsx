import { About } from "@/components/sections/about"
import { Contact } from "@/components/sections/contact"
import { Explorations } from "@/components/sections/explorations"
import { FeaturedProjects } from "@/components/sections/featured-projects"
import { Timeline } from "@/components/sections/timeline"
import type { DoorId } from "@/content/site"

const pages: Record<DoorId, React.ReactNode> = {
  harbor: <FeaturedProjects />,
  meadow: <Explorations />,
  hearth: <About />,
  night: (
    <>
      <Timeline />
      <Contact />
    </>
  ),
}

// The words behind a door. The reading page and the panel beside the island
// both show this, so it lays itself out by its own width, not the screen's.
export function DoorPage({ door }: { door: DoorId }) {
  return <div className="@container/page">{pages[door]}</div>
}
