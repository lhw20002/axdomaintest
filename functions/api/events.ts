interface D1Prepared {
  bind: (...args: unknown[]) => { run: () => Promise<unknown> }
}

interface Env {
  DB?: {
    prepare: (query: string) => D1Prepared
  }
}

const ALLOWED_EVENTS = new Set([
  'page_view',
  'quiz_start',
  'quiz_complete',
  'share_copy',
  'share_png',
  'deep_roi_click',
  'ranking_view',
  'report_view',
])

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  if (!context.env.DB) {
    return Response.json({ ok: false, error: 'D1 not bound' }, { status: 503 })
  }

  try {
    const body = (await context.request.json()) as Record<string, unknown>
    const eventName = String(body.eventName || '').trim()
    const sessionId = String(body.sessionId || '').trim().slice(0, 64)

    if (!ALLOWED_EVENTS.has(eventName) || !sessionId) {
      return Response.json({ ok: false, error: 'Invalid event payload' }, { status: 400 })
    }

    const id = `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
    const source = String(body.source || 'direct').slice(0, 40)
    const device = String(body.device || 'desktop') === 'mobile' ? 'mobile' : 'desktop'
    const meta = body.meta ? String(body.meta).slice(0, 120) : null

    await context.env.DB.prepare(
      `INSERT INTO funnel_events (id, session_id, event_name, source, device, meta)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(id, sessionId, eventName, source, device, meta)
      .run()

    return Response.json({ ok: true, id })
  } catch (err) {
    return Response.json({ ok: false, error: String(err) }, { status: 500 })
  }
}
