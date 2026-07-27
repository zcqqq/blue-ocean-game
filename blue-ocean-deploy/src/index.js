const MODEL = "@cf/qwen/qwen3-30b-a3b-fp8";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json;charset=utf-8" },
  });
}
function stripThink(t) {
  return (t || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}
function extractJSON(t) {
  const m = stripThink(t).match(/\{[\s\S]*\}/);
  if (!m) throw new Error("no json");
  return JSON.parse(m[0]);
}
async function run(env, messages, max_tokens) {
  const r = await env.AI.run(MODEL, { messages, max_tokens });
  if (typeof r === "string") return r;
  if (typeof r.response === "string") return r.response;
  const c = r.choices && r.choices[0];
  if (c) return (c.message && c.message.content) || c.text || "";
  return "";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === "POST" && url.pathname === "/api/theme") {
        const { idea } = await request.json();
        if (!idea || typeof idea !== "string" || idea.length > 20)
          return json({ error: "bad input" }, 400);
        const out = await run(env, [
          { role: "system", content: "/no_think 你是一个中文商业模拟游戏的内容生成器。只输出一个 JSON 对象，不要输出任何解释、markdown 代码块或多余文字。" },
          { role: "user", content: `玩家的创业方向：「${idea}」。为蓝海战略经营模拟游戏生成该行业的设定 JSON（品牌名可以用影射真实品牌的仿造名，要像真的）：
{"giant":"该行业最强势的巨头品牌名,3-6字","rival2":"另一家知名连锁竞品名,3-6字","product":"核心产品或服务的通称,2-4字","flagship":"一款有代表性的招牌产品名,3-6字","basic":"一款基础款产品名,2-4字","supply":"该行业上游主要原料或成本项,2-6字","verb":"消费该产品的动宾短语,如：喝一杯咖啡/撸一次铁,3-7字","goods":"两三样可外带零售的周边产品合并成短语,6-14字","names":["有创意的店名1","店名2","店名3","店名4"],"story":"一句话描写玩家接手这家亏损小店、被巨头压制的处境,不超过45字"}` },
        ], 600);
        const t = extractJSON(out);
        if (!t.giant || !t.product) throw new Error("incomplete theme");
        return json({
          giant: String(t.giant || "").slice(0, 8),
          rival2: String(t.rival2 || "").slice(0, 8),
          product: String(t.product || "").slice(0, 6),
          flagship: String(t.flagship || "").slice(0, 8),
          basic: String(t.basic || "").slice(0, 6),
          supply: String(t.supply || "").slice(0, 8),
          verb: String(t.verb || "").slice(0, 10),
          goods: String(t.goods || "").slice(0, 16),
          names: (Array.isArray(t.names) ? t.names : []).slice(0, 4).map((x) => String(x).slice(0, 10)),
          story: String(t.story || "").slice(0, 60),
        });
      }

      if (request.method === "POST" && url.pathname === "/api/quip") {
        const b = await request.json();
        const ev = String(b.event || "").slice(0, 40);
        const ch = String(b.choice || "").slice(0, 40);
        const tag = String(b.tag || "").slice(0, 20);
        const ind = String(b.industry || "咖啡店").slice(0, 20);
        const cash = Number(b.cash) || 0;
        const profit = Number(b.profit) || 0;
        const month = Number(b.month) || 0;
        const out = await run(env, [
          { role: "system", content: "/no_think 你是毒舌但专业的天使投资人「老周」，深谙蓝海战略。只输出点评本身：一句话，不超过 45 字，中文口语，不要引号、不要任何前缀或署名。" },
          { role: "user", content: `行业：${ind}。第 ${month} 个月，事件「${ev}」，玩家选择了「${ch}」（决策类型：${tag}）。当前现金 ${cash} 万、月利润 ${profit} 万。给一句犀利点评：可以夸、可以损、可以提示风险，最好带一点蓝海战略的视角。每次说法要有新意。` },
        ], 120);
        const quip = stripThink(out).replace(/^["「『]|["」』]$/g, "").trim().slice(0, 60);
        if (!quip) return json({ error: "empty" }, 500);
        return json({ quip });
      }
    } catch (e) {
      console.error("AI error:", e && e.message);
      return json({ error: "ai_failed", detail: String(e && e.message).slice(0, 200) }, 500);
    }
    return new Response("Not found", { status: 404 });
  },
};
