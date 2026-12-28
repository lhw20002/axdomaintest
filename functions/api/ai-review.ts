interface Env {
  OPENAI_API_KEY?: string
  GEMINI_API_KEY?: string
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = (await context.request.json()) as {
      taskName: string
      industry: string
      department: string
      description: string
      verdict: string
      totalScore: number
      roiSummary: {
        annualHours: number
        netFirstYearBenefitKrw: number
        paybackMonths: number | null
      }
    }

    const prompt = [
      '당신은 한국 비IT 중견·중소기업의 시니어 AX PMO입니다. 과장 없이 냉정하고 실무적으로 답하세요.',
      `과제명: ${body.taskName}`,
      `업종/부서: ${body.industry} / ${body.department}`,
      `업무 설명: ${body.description}`,
      `규칙 엔진 1차 판정: ${body.verdict} (${body.totalScore}점, 연 ${body.roiSummary.annualHours}시간)`,
      '',
      '아래 3가지만 한국어로 짧고 날카롭게 작성하세요(총 10줄 이내):',
      '1) 현업 인터뷰 시 반드시 던져야 할 송곳 질문 2개 (숨은 예외 케이스 발굴용)',
      '2) 이 과제에서 파일럿이 망가지는 가장 흔한 실패 함정 1가지',
      '3) 현업 팀장/임원 설득을 위한 한 줄 핵심 메시지',
    ].join('\n')

    if (context.env.GEMINI_API_KEY) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${context.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      )
      const json = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text
      if (text) {
        return Response.json({ available: true, provider: 'gemini', analysis: text })
      }
    }

    if (context.env.OPENAI_API_KEY) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${context.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
        }),
      })
      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[]
      }
      const text = json.choices?.[0]?.message?.content
      if (text) {
        return Response.json({ available: true, provider: 'openai', analysis: text })
      }
    }

    return Response.json({
      available: false,
      error:
        'LLM API 키가 설정되지 않았습니다. Cloudflare Pages 환경변수에 GEMINI_API_KEY 또는 OPENAI_API_KEY를 추가하면 즉시 활성화됩니다.',
    })
  } catch (err) {
    return Response.json({ available: false, error: String(err) }, { status: 500 })
  }
}
