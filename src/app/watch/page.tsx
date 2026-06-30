import { Suspense } from "react"
import { WatchContent } from "./WatchContent"

export default function WatchPage() {
  return (
    <div className="fixed inset-0 z-50 h-screen w-screen bg-black">
      <Suspense
        fallback={
          <div className="flex h-screen items-center justify-center text-zinc-500">
            Loading...
          </div>
        }
      >
        <WatchContent />
      </Suspense>
    </div>
  )
}
