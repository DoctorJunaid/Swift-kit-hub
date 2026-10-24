
    import fs from "fs";
    const CDP_URL = "http://localhost:9222";
    const CALC_URL = "http://localhost:3000/roas-calculator";

    async function run() {
      const target = await (await fetch(CDP_URL + "/json/new?about:blank", { method: "PUT" })).json();
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise(r => ws.addEventListener("open", r, { once: true }));
      let seq = 0;
      const send = (method, params = {}) => new Promise(res => {
        const id = ++seq;
        const handler = (ev) => {
          const m = JSON.parse(ev.data);
          if (m.id === id) { ws.removeEventListener("message", handler); res(m); }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
      });

      await send("Page.enable");
      await send("Page.navigate", { url: CALC_URL });
      await new Promise(r => setTimeout(r, 2000));
      await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
      
      // Scroll down 1200px to see Fee Schedule and FAQs
      await send("Runtime.evaluate", { expression: "window.scrollTo(0, 1500)" });
      await new Promise(r => setTimeout(r, 1000));
      const shot1 = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync("/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a/seo_section_lower.png", Buffer.from(shot1.result.data, "base64"));
      console.log("Saved lower section screenshot!");

      // Scroll to bottom FAQs
      await send("Runtime.evaluate", { expression: "window.scrollTo(0, 3200)" });
      await new Promise(r => setTimeout(r, 1000));
      const shot2 = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync("/home/cause/.gemini/antigravity/brain/43c15c7a-8724-4ad3-a117-808e0237619a/seo_section_faqs.png", Buffer.from(shot2.result.data, "base64"));
      console.log("Saved FAQs section screenshot!");

      ws.close();
    }
    run().catch(console.error);
  