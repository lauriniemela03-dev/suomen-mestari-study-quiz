const table = "quiz_progress";

function json(res, response, status = 200) {
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  return res.status(status).json(response);
}

function env() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return { url: url.replace(/\/$/, ""), key };
}

async function supabase(path, options = {}) {
  const { url, key } = env();
  const result = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
      prefer: "return=representation",
      ...(options.headers || {})
    }
  });

  const text = await result.text();
  const data = text ? JSON.parse(text) : null;
  if (!result.ok) {
    const error = new Error("Supabase request failed");
    error.status = result.status;
    error.detail = data;
    throw error;
  }
  return data;
}

export default async function handler(request, response) {
  try {
    if (request.method === "GET") {
      const deviceId = request.query.deviceId;
      if (!deviceId) return json(response, { error: "Missing deviceId" }, 400);

      const data = await supabase(
        `${table}?device_id=eq.${encodeURIComponent(deviceId)}&select=scope,mode,label,attempts,best,last,correct,total,completed_at&order=completed_at.desc`
      );
      return json(response, { records: data });
    }

    if (request.method === "POST") {
      const body = request.body || {};
      const required = ["deviceId", "scope", "mode", "label", "attempts", "best", "last", "correct", "total"];
      const missing = required.filter((key) => body[key] === undefined || body[key] === null || body[key] === "");
      if (missing.length) return json(response, { error: `Missing ${missing.join(", ")}` }, 400);

      const row = {
        device_id: body.deviceId,
        scope: body.scope,
        mode: body.mode,
        label: body.label,
        attempts: body.attempts,
        best: body.best,
        last: body.last,
        correct: body.correct,
        total: body.total,
        completed_at: new Date().toISOString()
      };

      const data = await supabase(`${table}?on_conflict=device_id,scope,mode`, {
        method: "POST",
        headers: { prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify(row)
      });
      return json(response, { record: data?.[0] || row });
    }

    return json(response, { error: "Method not allowed" }, 405);
  } catch (error) {
    return json(response, { error: error.message || "Unexpected server error", detail: error.detail }, error.status || 500);
  }
}
