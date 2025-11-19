'use client'

import { useState, useEffect } from 'react'
import { PlayCircle, Settings, Calendar, RefreshCw, Zap, Upload } from 'lucide-react'

interface VideoIdea {
  id: string
  title: string
  script: string
  hook: string
  trend: string
  platform: string
  generatedAt: string
}

interface Config {
  anthropicKey: string
  scriptTemplate: string
  scheduleTime: string
  platforms: {
    youtube: { enabled: boolean; apiKey: string }
    tiktok: { enabled: boolean; apiKey: string }
    instagram: { enabled: boolean; apiKey: string }
  }
}

export default function Home() {
  const [ideas, setIdeas] = useState<VideoIdea[]>([])
  const [config, setConfig] = useState<Config>({
    anthropicKey: '',
    scriptTemplate: '',
    scheduleTime: '09:00',
    platforms: {
      youtube: { enabled: false, apiKey: '' },
      tiktok: { enabled: false, apiKey: '' },
      instagram: { enabled: false, apiKey: '' }
    }
  })
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [selectedIdea, setSelectedIdea] = useState<VideoIdea | null>(null)

  useEffect(() => {
    const savedConfig = localStorage.getItem('viralAgentConfig')
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig))
    }

    const savedIdeas = localStorage.getItem('viralAgentIdeas')
    if (savedIdeas) {
      setIdeas(JSON.parse(savedIdeas))
    }
  }, [])

  const saveConfig = () => {
    localStorage.setItem('viralAgentConfig', JSON.stringify(config))
    setShowSettings(false)
  }

  const generateIdeas = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anthropicKey: config.anthropicKey,
          scriptTemplate: config.scriptTemplate
        })
      })

      const data = await response.json()

      if (data.ideas) {
        const newIdeas = [...data.ideas, ...ideas].slice(0, 50)
        setIdeas(newIdeas)
        localStorage.setItem('viralAgentIdeas', JSON.stringify(newIdeas))
      }
    } catch (error) {
      console.error('Error generating ideas:', error)
    }
    setLoading(false)
  }

  const schedulePost = async (idea: VideoIdea) => {
    try {
      await fetch('/api/schedule-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea,
          config,
          scheduleTime: config.scheduleTime
        })
      })
      alert('Post scheduled successfully!')
    } catch (error) {
      console.error('Error scheduling post:', error)
      alert('Failed to schedule post')
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Zap className="w-10 h-10 text-yellow-400" />
            <h1 className="text-4xl font-bold">Viral Video Agent</h1>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="bg-white/10 hover:bg-white/20 p-3 rounded-lg transition"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-8">
            <h2 className="text-2xl font-bold mb-6">Settings</h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-2 font-semibold">Anthropic API Key</label>
                <input
                  type="password"
                  value={config.anthropicKey}
                  onChange={(e) => setConfig({...config, anthropicKey: e.target.value})}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="sk-ant-..."
                />
              </div>

              <div>
                <label className="block mb-2 font-semibold">Script Template</label>
                <textarea
                  value={config.scriptTemplate}
                  onChange={(e) => setConfig({...config, scriptTemplate: e.target.value})}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 h-32"
                  placeholder="Enter your script template here... Use [HOOK], [MAIN_POINT], [CTA] as placeholders"
                />
              </div>

              <div>
                <label className="block mb-2 font-semibold">Daily Post Time</label>
                <input
                  type="time"
                  value={config.scheduleTime}
                  onChange={(e) => setConfig({...config, scheduleTime: e.target.value})}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white/5 p-4 rounded-lg">
                  <label className="flex items-center gap-2 mb-3">
                    <input
                      type="checkbox"
                      checked={config.platforms.youtube.enabled}
                      onChange={(e) => setConfig({
                        ...config,
                        platforms: {
                          ...config.platforms,
                          youtube: { ...config.platforms.youtube, enabled: e.target.checked }
                        }
                      })}
                      className="w-5 h-5"
                    />
                    <span className="font-semibold">YouTube</span>
                  </label>
                  <input
                    type="password"
                    value={config.platforms.youtube.apiKey}
                    onChange={(e) => setConfig({
                      ...config,
                      platforms: {
                        ...config.platforms,
                        youtube: { ...config.platforms.youtube, apiKey: e.target.value }
                      }
                    })}
                    className="w-full bg-white/5 border border-white/20 rounded px-3 py-2 text-sm"
                    placeholder="API Key"
                  />
                </div>

                <div className="bg-white/5 p-4 rounded-lg">
                  <label className="flex items-center gap-2 mb-3">
                    <input
                      type="checkbox"
                      checked={config.platforms.tiktok.enabled}
                      onChange={(e) => setConfig({
                        ...config,
                        platforms: {
                          ...config.platforms,
                          tiktok: { ...config.platforms.tiktok, enabled: e.target.checked }
                        }
                      })}
                      className="w-5 h-5"
                    />
                    <span className="font-semibold">TikTok</span>
                  </label>
                  <input
                    type="password"
                    value={config.platforms.tiktok.apiKey}
                    onChange={(e) => setConfig({
                      ...config,
                      platforms: {
                        ...config.platforms,
                        tiktok: { ...config.platforms.tiktok, apiKey: e.target.value }
                      }
                    })}
                    className="w-full bg-white/5 border border-white/20 rounded px-3 py-2 text-sm"
                    placeholder="API Key"
                  />
                </div>

                <div className="bg-white/5 p-4 rounded-lg">
                  <label className="flex items-center gap-2 mb-3">
                    <input
                      type="checkbox"
                      checked={config.platforms.instagram.enabled}
                      onChange={(e) => setConfig({
                        ...config,
                        platforms: {
                          ...config.platforms,
                          instagram: { ...config.platforms.instagram, enabled: e.target.checked }
                        }
                      })}
                      className="w-5 h-5"
                    />
                    <span className="font-semibold">Instagram</span>
                  </label>
                  <input
                    type="password"
                    value={config.platforms.instagram.apiKey}
                    onChange={(e) => setConfig({
                      ...config,
                      platforms: {
                        ...config.platforms,
                        instagram: { ...config.platforms.instagram, apiKey: e.target.value }
                      }
                    })}
                    className="w-full bg-white/5 border border-white/20 rounded px-3 py-2 text-sm"
                    placeholder="API Key"
                  />
                </div>
              </div>

              <button
                onClick={saveConfig}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 py-3 rounded-lg font-semibold transition"
              >
                Save Configuration
              </button>
            </div>
          </div>
        )}

        {/* Generate Button */}
        <div className="mb-8">
          <button
            onClick={generateIdeas}
            disabled={loading || !config.anthropicKey}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition"
          >
            {loading ? (
              <>
                <RefreshCw className="w-6 h-6 animate-spin" />
                Generating Ideas...
              </>
            ) : (
              <>
                <Zap className="w-6 h-6" />
                Generate Viral Video Ideas
              </>
            )}
          </button>
        </div>

        {/* Ideas Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <div
              key={idea.id}
              className="bg-white/10 backdrop-blur-lg rounded-xl p-6 hover:bg-white/15 transition cursor-pointer"
              onClick={() => setSelectedIdea(idea)}
            >
              <div className="flex items-start justify-between mb-4">
                <PlayCircle className="w-8 h-8 text-pink-400 flex-shrink-0" />
                <span className="text-xs bg-purple-500/50 px-3 py-1 rounded-full">
                  {idea.platform}
                </span>
              </div>

              <h3 className="text-xl font-bold mb-3 line-clamp-2">{idea.title}</h3>

              <div className="mb-4">
                <p className="text-sm text-gray-300 mb-1">Hook:</p>
                <p className="text-sm line-clamp-2 text-yellow-200">{idea.hook}</p>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-300 mb-1">Trend:</p>
                <p className="text-xs text-green-300">{idea.trend}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedIdea(idea)
                  }}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 py-2 rounded-lg text-sm font-semibold transition"
                >
                  View Script
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    schedulePost(idea)
                  }}
                  className="flex-1 bg-green-500 hover:bg-green-600 py-2 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Schedule
                </button>
              </div>

              <p className="text-xs text-gray-400 mt-3">
                Generated: {new Date(idea.generatedAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        {ideas.length === 0 && !loading && (
          <div className="text-center py-20">
            <Zap className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
            <p className="text-2xl text-gray-300">No ideas yet. Generate some viral content!</p>
          </div>
        )}

        {/* Script Modal */}
        {selectedIdea && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedIdea(null)}
          >
            <div
              className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-2xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-3xl font-bold">{selectedIdea.title}</h2>
                <button
                  onClick={() => setSelectedIdea(null)}
                  className="text-4xl hover:text-gray-300"
                >
                  ×
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-2 text-yellow-300">Hook</h3>
                  <p className="text-lg bg-white/5 p-4 rounded-lg">{selectedIdea.hook}</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-2 text-green-300">Trend</h3>
                  <p className="text-lg bg-white/5 p-4 rounded-lg">{selectedIdea.trend}</p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-2 text-pink-300">Full Script</h3>
                  <pre className="text-sm bg-white/5 p-4 rounded-lg whitespace-pre-wrap font-mono">
                    {selectedIdea.script}
                  </pre>
                </div>

                <button
                  onClick={() => schedulePost(selectedIdea)}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition"
                >
                  <Upload className="w-6 h-6" />
                  Schedule Post
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
