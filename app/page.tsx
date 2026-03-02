"use client"

import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BadgeCheck, RefreshCw, ShieldCheck, Smartphone, Trash2 } from "lucide-react"

type AppCache = {
  id: number
  name: string
  cacheMb: number
}

const starterApps: AppCache[] = [
  { id: 1, name: "TikTok", cacheMb: 384 },
  { id: 2, name: "Instagram", cacheMb: 267 },
  { id: 3, name: "YouTube", cacheMb: 421 },
  { id: 4, name: "Spotify", cacheMb: 112 },
  { id: 5, name: "Chrome", cacheMb: 208 },
]

export default function CacheCleanerApp() {
  const [apps, setApps] = useState<AppCache[]>(starterApps)
  const [lastFreed, setLastFreed] = useState(0)

  const totalCache = useMemo(() => apps.reduce((sum, app) => sum + app.cacheMb, 0), [apps])

  const clearOne = (id: number) => {
    setApps((previous) =>
      previous.map((app) => {
        if (app.id !== id || app.cacheMb === 0) {
          return app
        }

        setLastFreed((old) => old + app.cacheMb)
        return { ...app, cacheMb: 0 }
      }),
    )
  }

  const clearAll = () => {
    setLastFreed((old) => old + totalCache)
    setApps((previous) => previous.map((app) => ({ ...app, cacheMb: 0 })))
  }

  const resetDemo = () => {
    setApps(starterApps)
    setLastFreed(0)
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 md:py-14">
        <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-6 shadow-2xl">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/20 p-2">
              <Smartphone className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-2xl md:text-3xl">CacheSweep Android Cleaner</h1>
              <p className="text-sm text-slate-300 md:text-base">Free up storage by clearing safe temporary app cache.</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="border-slate-700 bg-slate-800/50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">Current cache</p>
              <p className="mt-2 font-semibold text-2xl">{totalCache} MB</p>
            </Card>
            <Card className="border-slate-700 bg-slate-800/50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">Freed this session</p>
              <p className="mt-2 font-semibold text-2xl text-emerald-400">{lastFreed} MB</p>
            </Card>
            <Card className="border-slate-700 bg-slate-800/50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-400">Safety status</p>
              <p className="mt-2 flex items-center gap-2 font-semibold text-lg text-emerald-300">
                <ShieldCheck className="h-5 w-5" /> Safe clean mode
              </p>
            </Card>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={clearAll} className="gap-2" disabled={totalCache === 0}>
              <Trash2 className="h-4 w-4" /> Clear all cache
            </Button>
            <Button onClick={resetDemo} variant="secondary" className="gap-2">
              <RefreshCw className="h-4 w-4" /> Reset demo
            </Button>
          </div>
        </section>

        <section className="grid gap-4">
          {apps.map((app) => (
            <Card key={app.id} className="flex items-center justify-between border-slate-700 bg-slate-900/70 p-4">
              <div>
                <h2 className="font-semibold text-lg">{app.name}</h2>
                <p className="text-sm text-slate-300">Temporary cache: {app.cacheMb} MB</p>
              </div>

              <div className="flex items-center gap-3">
                {app.cacheMb === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-300">
                    <BadgeCheck className="h-4 w-4" /> Cleared
                  </span>
                ) : null}
                <Button variant="outline" className="gap-2 bg-transparent" onClick={() => clearOne(app.id)} disabled={app.cacheMb === 0}>
                  <Trash2 className="h-4 w-4" /> Clear cache
                </Button>
              </div>
            </Card>
          ))}
        </section>
      </div>
    </main>
  )
}
