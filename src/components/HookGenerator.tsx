"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Copy, Check, Sparkles } from "lucide-react"

export default function HookGenerator() {
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [hooks, setHooks] = useState<string[]>([])
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

    const [error, setError] = useState<string | null>(null)

    const handleGenerate = async () => {
        if (!input.trim()) return

        setIsLoading(true)
        setError(null)
        setHooks([])

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profileText: input }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate')
            }

            setHooks(data.hooks);
        } catch (error) {
            console.error(error);
            setError(error instanceof Error ? error.message : "Something went wrong")
        } finally {
            setIsLoading(false);
        }
    }

    const copyToClipboard = (text: string, index: number) => {
        navigator.clipboard.writeText(text)
        setCopiedIndex(index)
        setTimeout(() => setCopiedIndex(null), 2000)
    }

    return (
        <div className="w-full max-w-3xl mx-auto space-y-8">
            <Card className="border-brand-100 shadow-lg shadow-brand-100/50">
                <CardContent className="pt-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">
                            Paste LinkedIn Profile URL
                        </label>
                        <Textarea
                            placeholder="e.g. https://www.linkedin.com/in/josh-braun..."
                            className="min-h-[80px] resize-none text-base"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />
                    </div>

                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                            Error: {error}
                        </div>
                    )}

                    <Button
                        onClick={handleGenerate}
                        disabled={isLoading || !input.trim()}
                        className="w-full h-12 text-base shadow-brand-500/25 shadow-md"
                        size="lg"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Analyzing Profile Patterns...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-5 w-5" />
                                Generate 3 Personalized Hooks
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {hooks.length > 0 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-slate-900">Generated Openers</h3>
                        <span className="text-sm text-slate-500">Based on proven reply patterns</span>
                    </div>

                    <div className="grid gap-4">
                        {hooks.map((hook, i) => (
                            <div key={i} className="group relative bg-white rounded-xl border border-slate-200 p-5 hover:border-brand-300 transition-colors shadow-sm">
                                <p className="text-slate-700 pr-10 leading-relaxed font-medium">"{hook}"</p>
                                <button
                                    onClick={() => copyToClipboard(hook, i)}
                                    className="absolute right-4 top-4 p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-all"
                                    title="Copy to clipboard"
                                >
                                    {copiedIndex === i ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                </button>
                            </div>
                        ))}
                    </div>

                    <p className="text-center text-sm text-slate-400 pt-4">
                        These hooks use the "Observation + Question" framework.
                    </p>
                </div>
            )}
        </div>
    )
}
