interface Env {
  DATA_GO_KR_API_KEY?: string
}

/**
 * 선택형 공공데이터포털(금융위원회 기업기본정보) 실시간 비상장 법인 검색 엔드포인트
 * Cloudflare Pages 환경변수에 DATA_GO_KR_API_KEY를 설정하면 국내 비상장 중소법인까지 조회 가능
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const url = new URL(context.request.url)
  const q = (url.searchParams.get('q') || '').trim()

  if (!q || q.length < 2) {
    return Response.json({ available: true, items: [] })
  }

  if (!context.env.DATA_GO_KR_API_KEY) {
    return Response.json({
      available: false,
      items: [],
      note: 'DATA_GO_KR_API_KEY not configured (using built-in 2,800+ KRX & curated directory)',
    })
  }

  try {
    const apiUrl =
      `https://apis.data.go.kr/1160100/service/GetCorpBasicInfoService_V2/getCorpOutline_V2` +
      `?serviceKey=${encodeURIComponent(context.env.DATA_GO_KR_API_KEY)}` +
      `&pageNo=1&numOfRows=10&resultType=json&corpNm=${encodeURIComponent(q)}`

    const res = await fetch(apiUrl)
    if (!res.ok) {
      return Response.json({ available: false, items: [] })
    }
    const json = (await res.json()) as {
      response?: { body?: { items?: { item?: Record<string, string>[] } } }
    }
    const rawItems = json.response?.body?.items?.item || []
    const items = rawItems.map((it, idx) => ({
      id: `gov_${it.crno || idx}`,
      name: it.corpNm || q,
      location: (it.enpBsadr || '대한민국').split(' ').slice(0, 2).join(' '),
      mainBusiness: it.enpMainBizNm || it.sicNm || '법인사업자',
      industry: '기타 비IT 중견·중소',
      sizeId: Number(it.enpEmpeCnt || 0) >= 1000 ? 'over_1000' : Number(it.enpEmpeCnt || 0) >= 300 ? '500_to_1000' : 'under_100',
    }))

    return Response.json({ available: true, items })
  } catch (err) {
    return Response.json({ available: false, items: [], error: String(err) })
  }
}
