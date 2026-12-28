interface D1Statement {
  all: () => Promise<{ results: Record<string, unknown>[] }>
  first: () => Promise<Record<string, unknown> | null>
}

interface Env {
  DB?: {
    prepare: (query: string) => D1Statement
  }
}

export const onRequestGet = async (context: { env: Env }) => {
  if (!context.env.DB) {
    return Response.json(
      { error: 'D1 database binding (DB) not configured' },
      { status: 503 }
    )
  }

  try {
    const summary = await context.env.DB.prepare(
      `SELECT
        COUNT(*) AS total,
        AVG(annual_hours) AS avg_hours,
        AVG(net_savings_krw) AS avg_savings
       FROM assessments`
    ).first()

    const verdictRows = await context.env.DB.prepare(
      `SELECT verdict, COUNT(*) AS cnt FROM assessments GROUP BY verdict`
    ).all()

    const industryRows = await context.env.DB.prepare(
      `SELECT industry, COUNT(*) AS cnt FROM assessments GROUP BY industry ORDER BY cnt DESC LIMIT 5`
    ).all()

    const fbSummary = await context.env.DB.prepare(
      `SELECT
        COUNT(*) AS cnt,
        AVG(agreed) AS agree_ratio,
        AVG(useful_score) AS avg_score
       FROM feedback`
    ).first()

    let quizTotal = 0
    let quizArchetypes: { archetypeId: string; count: number }[] = []
    try {
      const qSummary = await context.env.DB.prepare(
        `SELECT COUNT(*) AS cnt FROM quick_quiz_runs`
      ).first()
      const qRows = await context.env.DB.prepare(
        `SELECT archetype_id, COUNT(*) AS cnt FROM quick_quiz_runs GROUP BY archetype_id ORDER BY cnt DESC`
      ).all()
      quizTotal = Number(qSummary?.cnt || 0)
      quizArchetypes = (qRows.results || []).map((r) => ({
        archetypeId: String(r.archetype_id),
        count: Number(r.cnt || 0),
      }))
    } catch {
      // quick_quiz_runs 테이블 미생성 환경 대응
    }

    const verdictCounts = { GO: 0, CONDITIONAL: 0, NON_AI: 0, NO_GO: 0 }
    for (const row of verdictRows.results || []) {
      const key = String(row.verdict) as keyof typeof verdictCounts
      if (key in verdictCounts) {
        verdictCounts[key] = Number(row.cnt || 0)
      }
    }

    const fbCount = Number(fbSummary?.cnt || 0)
    return Response.json({
      mode: 'live',
      totalAssessments: Number(summary?.total || 0),
      totalQuickQuizzes: quizTotal,
      quizArchetypes,
      verdictCounts,
      avgAnnualHours: Math.round(Number(summary?.avg_hours || 0)),
      avgNetSavingsKrw: Math.round(Number(summary?.avg_savings || 0)),
      feedbackCount: fbCount,
      agreementRatePct: fbCount > 0 ? Math.round(Number(fbSummary?.agree_ratio || 0) * 100) : null,
      avgUsefulScore: fbCount > 0 ? Number(Number(fbSummary?.avg_score || 0).toFixed(1)) : null,
      topIndustries: (industryRows.results || []).map((r) => ({
        industry: String(r.industry),
        count: Number(r.cnt || 0),
      })),
      recentUpdatedAt: new Date().toISOString(),
    })
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 })
  }
}
