document.getElementById('generateBtn').addEventListener('click', async () => {
    const btn = document.getElementById('generateBtn');
    const hooksDiv = document.getElementById('hooks');
    const errorDiv = document.getElementById('error');

    btn.disabled = true;
    btn.innerText = "Analyzing Profile...";
    hooksDiv.innerHTML = "";
    errorDiv.style.display = "none";

    try {
        // 1. Get current tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (!tab.url.includes("linkedin.com/in/")) {
            throw new Error("Please use this on a LinkedIn Profile page.");
        }

        // 2. Inject script to grabbing text
        const [{ result }] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: () => {
                // Simple scraping logic running in user's browser context
                const name = document.querySelector('h1')?.innerText || "";
                const about = document.querySelector('#about')?.parentElement?.innerText || "";
                const headline = document.querySelector('.text-body-medium')?.innerText || "";

                // Grab as much body text as reasonable
                const bodyText = document.body.innerText.substring(0, 4000);
                return { name, about, headline, bodyText };
            }
        });

        if (!result) throw new Error("Could not read profile. Please refresh the page.");

        console.log("Scraped data:", result);

        // 3. Send to OUR Live Backend
        const response = await fetch('https://coldhookai910.vercel.app/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                profileText: `Name: ${result.name}\nHeadline: ${result.headline}\nAbout: ${result.about}\n\nFull Context: ${result.bodyText}`
            })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error || "Generation Failed");

        // 4. Render Hooks
        data.hooks.forEach(hook => {
            const card = document.createElement('div');
            card.className = 'hook-card';
            card.innerText = hook;
            card.title = "Click to Copy";
            card.onclick = () => {
                navigator.clipboard.writeText(hook);
                card.innerText = "Copied! ✅";
                setTimeout(() => card.innerText = hook, 1500);
            };
            hooksDiv.appendChild(card);
        });

    } catch (err) {
        errorDiv.innerText = err.message;
        errorDiv.style.display = "block";
    } finally {
        btn.disabled = false;
        btn.innerText = "Read Profile & Generate";
    }
});
