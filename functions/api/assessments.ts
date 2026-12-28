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

    const id = String(body.id || `ax_${Date.now()}`)
    await context.env.DB.prepare(
      `INSERT OR REPLACE INTO assessments (
        id, industry, department, task_category, verdict, total_score,
        annual_hours, net_savings_krw, payback_months,
        has_pii, has_regulation, ai_fit_score, readiness_score, risk_score, adoption_score, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        String(body.industry || '미지정').slice(0, 60),
        String(body.department || '미지정').slice(0, 60),
        String(body.taskCategory || 'doc_review').slice(0, 40),
        String(body.verdict || 'CONDITIONAL'),
        Number(body.totalScore || 0),
        Number(body.annualHours || 0),
        Math.round(Number(body.netSavingsKrw || 0)),
        body.paybackMonths === null || body.paybackMonths === undefined ? null : Number(body.paybackMonths),
        body.hasPii ? 1 : 0,
        body.hasRegulation ? 1 : 0,
        Number(body.aiFitScore || 0),
        Number(body.readinessScore || 0),
        Number(body.riskScore || 0),
        Number(body.adoptionScore || 0),
        String(body.source || 'direct').slice(0, 30)
      )
      .run()

    return Response.json({ ok: true, id })
  } catch (err) {
    return Response.json({ ok: false, error: String(err) }, { status: 400 })
  }
}
