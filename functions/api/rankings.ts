interface D1Statement {
  all: () => Promise<{ results: Record<string, unknown>[] }>
}

interface Env {
  DB?: {
    prepare: (query: string) => D1Statement
  }
}

export const onRequestGet = async (context: { env: Env }) => {
  if (!context.env.DB) {
    return Response.json({ error: 'D1 binding not configured' }, { status: 503 })
  }

  try {
    const rows = await context.env.DB.prepare(
      `SELECT
        company_hash,
        masked_name,
        tier,
        industry,
        region,
        ROUND(AVG(score)) AS avg_score,
        COUNT(*) AS participants,
        MAX(archetype_id) AS top_archetype
       FROM quick_quiz_runs
       WHERE company_hash IS NOT NULL AND masked_name IS NOT NULL AND masked_name != ''
       GROUP BY company_hash, masked_name, tier, industry, region
       ORDER BY avg_score DESC, participants DESC
       LIMIT 60`
    ).all()

    const toGrade = (s: number) =>
      s >= 85 ? 'S' : s >= 72 ? 'A' : s >= 58 ? 'B' : s >= 42 ? 'C' : s >= 28 ? 'D' : 'F'

    const entries = (rows.results || []).map((r) => {
      const avgScore = Number(r.avg_score || 0)
      return {
        companyHash: String(r.company_hash),
        maskedName: String(r.masked_name),
        tier: String(r.tier || 'mid'),
        industry: String(r.industry || '기타 비IT 중견·중소'),
        region: String(r.region || '전국'),
        avgScore,
        grade: toGrade(avgScore),
        topArchetypeId: String(r.top_archetype || 'ALMOST_READY'),
        participants: Number(r.participants || 1),
        isSample: false,
      }
    })

    return Response.json({ mode: 'live', entries })
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 })
  }
}
