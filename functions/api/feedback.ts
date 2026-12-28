interface Env {
  DB?: {
    prepare: (query: string) => {
      bind: (...args: unknown[]) => {
        run: () => Promise<unknown>
      }
    }
  }
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as Record<string, unknown>

    if (!context.env.DB) {
      return Response.json({ ok: true, stored: 'noop_no_d1_binding' })
    }

    const id = String(body.id || `fb_${Date.now()}`)
    await context.env.DB.prepare(
      `INSERT INTO feedback (id, assessment_id, agreed, useful_score, comment)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        String(body.assessmentId || '').slice(0, 80),
        body.agreed ? 1 : 0,
        Math.max(1, Math.min(5, Number(body.usefulScore || 3))),
        String(body.comment || '').slice(0, 400)
      )
      .run()

    return Response.json({ ok: true, id })
  } catch (err) {
    return Response.json({ ok: false, error: String(err) }, { status: 400 })
  }
}
