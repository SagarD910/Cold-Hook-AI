import HookGenerator from "@/components/HookGenerator";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center bg-slate-50">
            {/* Hero Section */}
            <section className="w-full bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-4 py-20 text-center space-y-6">
                    <div className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
                        <span>🚀 3x Your Reply Rate in 5 Seconds</span>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900">
                        Cold Emails That Actually <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-accent-500">
                            Get A Reply
                        </span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-lg text-slate-600">
                        Stop sending generic "I hope this finds you well" emails.
                        ColdHook AI extracts personalized triggers from LinkedIn profiles to generate
                        high-converting opening lines instantly.
                    </p>
                </div>
            </section>

            {/* App Section */}
            <section className="w-full max-w-5xl mx-auto px-4 -mt-10 mb-20 relative z-10">
                <HookGenerator />
            </section>

            {/* Features / Social Proof */}
            <section className="py-20 w-full bg-slate-50">
                <div className="max-w-5xl mx-auto px-4 text-center">
                    <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-8">
                        Why It Works
                    </h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="p-6">
                            <div className="w-12 h-12 bg-brand-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">🎯</span>
                            </div>
                            <h3 className="font-semibold text-slate-900 mb-2">Hyper-Relevant</h3>
                            <p className="text-slate-600">Proves you actually did your research instead of automating spam.</p>
                        </div>
                        <div className="p-6">
                            <div className="w-12 h-12 bg-brand-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">⚡</span>
                            </div>
                            <h3 className="font-semibold text-slate-900 mb-2">Instant Speed</h3>
                            <p className="text-slate-600">Save 10+ minutes of stalking per prospect. Get 3 options in seconds.</p>
                        </div>
                        <div className="p-6">
                            <div className="w-12 h-12 bg-brand-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">📈</span>
                            </div>
                            <h3 className="font-semibold text-slate-900 mb-2">More Meetings</h3>
                            <p className="text-slate-600">Personalized openers consistently double warm response rates.</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
