export default function handler(_request, response) {
  response.setHeader("content-type", "application/json; charset=utf-8");
  response.setHeader("cache-control", "no-store");
  return response.status(200).json({ ok: true });
}
