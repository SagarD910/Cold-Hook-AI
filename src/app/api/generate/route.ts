
import { NextResponse } from 'next/server';
import Groq from "groq-sdk";

// Initialize Groq Client lazy
const CreateGroqClient = () => {
    const apiKey = process.env.GROQ_API_KEY;
    console.log("Groq API Key loaded:", apiKey ? "YES" : "NO");

    if (!apiKey) {
        // We will fallback to mock if missing, but log it.
        return null;
    }
    return new Groq({ apiKey });
};

import puppeteer from 'puppeteer';

async function scrapeLinkedIn(url: string) {
    console.log("Scraping:", url);
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        // Set a real user agent to avoid immediate blocking
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });

        // Try to grab the main content. LinkedIn is complex, so we'll grab visible text.
        // NOTE: Without login, this will likely hit the "Join to view full profile" wall.
        // We will do our best to grab what's public (Name, Headline, maybe About if public).
        const text = await page.evaluate(() => {
            return document.body.innerText.substring(0, 3000);
        });

        return text;
    } catch (error) {
        console.error("Scrape failed:", error);
        return null;
    } finally {
        if (browser) await browser.close();
    }
}

export async function POST(req: Request) {
    console.log("API Route /api/generate hit");

    try {
        const body = await req.json();
        let { profileText } = body;

        // 1. Detect if it's a URL and Scrape
        if (profileText.includes("linkedin.com/")) {
            const scrapedData = await scrapeLinkedIn(profileText);

            // STRICT MODE: If scraping fails, do not just send the URL to AI.
            if (!scrapedData || scrapedData.length < 200) {
                throw new Error("Could not read this LinkedIn profile (Security Block). Please copy/paste the text manually instead.");
            }

            console.log("Scraped Data Length:", scrapedData.length);
            profileText = scrapedData;
        }

        const groq = CreateGroqClient();

        // If no API Key (Simulation Mode)
        if (!groq) {
            console.warn("GROQ_API_KEY is missing. Fallback to mock.");
            throw new Error("GROQ_API_KEY is missing");
        }

        const systemPrompt = `
      You are an expert SDR copywriter who hates generic emails.
       Your goal is to write 3 highly personalized, pattern-interrupting opening lines (hooks) for a cold email.
      
      INPUT CONTEXT:
      The user will provide a LinkedIn profile "About" section or "Recent Activity".
      
      YOUR JOB:
      Analyze the text to find:
      1. A specific, non-obvious achievement (e.g., "scaled to $10M", "hired 50 engineers").
      2. A unique opinion they hold (e.g., "hates traditional marketing").
      3. A recent specific post or article.

      OUTPUT FORMAT:
      Generate exactly 3 options.
      
      Option 1: The "Specific Observation" Hook
      (Mention a specific detail + ask a relevant question).
      
      Option 2: The "Pattern Interrupt" Hook
      (Start with a short, punchy statement about their work).
      
      Option 3: The "Common Ground" Hook
      (Relate their specific challenge/win to a broader industry trend).

      STRICT RULES:
      - NO "I hope you find this well".
      - NO "My name is [Name] and I work at..."
      - NO "I saw your profile and was impressed".
      - Keep it under 40 words per hook.
      - TONE: Conversational, peer-to-peer, not subservient.

      EXAMPLES:
      Bad: "I saw you are the CEO of Acme. I would love to connect."
      Good: "Saw your post about the Series B, Josh - the point about 'hiring for grit' really stood out."
    `;

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: `Context: \n${profileText.substring(0, 7000)} ` }, // Llama context is huge
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_tokens: 150,
        });

        const content = completion.choices[0]?.message?.content || "";

        // Split by newlines and filter empty lines
        const hooks = content.split('\n').filter(line => line.trim().length > 0);

        return NextResponse.json({ hooks });
    } catch (error: any) {
        console.error("Critical AI Error:", error);
        return NextResponse.json(
            { error: error?.message || String(error) },
            { status: 500 }
        );
    }
}
