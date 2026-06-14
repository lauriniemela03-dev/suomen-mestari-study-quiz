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

export default async function handler(request, response) {
  try {
    if (request.method !== "POST") {
      return json(response, { error: "Method not allowed" }, 405);
    }

    const { deviceId } = request.body || {};
    if (!deviceId) return json(response, { error: "Missing deviceId" }, 400);

    const { url, key } = env();
    const result = await fetch(`${url}/rest/v1/${table}?device_id=eq.${encodeURIComponent(deviceId)}`, {
      method: "DELETE",
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        prefer: "return=minimal"
      }
    });

    if (!result.ok) {
      const detail = await result.text();
      return json(response, { error: "Supabase reset failed", detail }, result.status);
    }

    return json(response, { ok: true });
  } catch (error) {
    return json(response, { error: error.message || "Unexpected server error" }, 500);
  }
}
