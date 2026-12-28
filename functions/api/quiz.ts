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

    const id = String(body.id || `qz_${Date.now()}`)
    await context.env.DB.prepare(
      `INSERT INTO quick_quiz_runs (
        id, company_size, tier, company_hash, masked_name, industry, region, archetype_id, score, grade, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        String(body.companySize || 'under_100').slice(0, 20),
        String(body.tier || 'mid').slice(0, 20),
        body.companyHash ? String(body.companyHash).slice(0, 32) : null,
        body.maskedName ? String(body.maskedName).slice(0, 24) : null,
        String(body.industry || '기타 비IT 중견·중소').slice(0, 40),
        String(body.region || '전국').slice(0, 30),
        String(body.archetypeId || 'TALK_ONLY_ZERO_HIRE').slice(0, 30),
        Number(body.score || 0),
        String(body.grade || 'C').slice(0, 5),
        String(body.source || 'direct').slice(0, 30)
      )
      .run()

    return Response.json({ ok: true, id })
  } catch (err) {
    return Response.json({ ok: false, error: String(err) }, { status: 400 })
  }
}
