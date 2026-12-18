export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";

    if (!text) {
      return Response.json({ error: "Добавьте заметки встречи для анализа." }, { status: 400 });
    }
    if (text.length > 30000) {
      return Response.json({ error: "Текст слишком длинный. Максимум — 30 000 символов." }, { status: 400 });
    }

    const key = process.env.GROQ_API_KEY;
    if (!key) {
      return Response.json({ error: "Не настроен GROQ_API_KEY. Добавьте ключ Groq в переменные Vercel." }, { status: 500 });
    }

    const systemPrompt = `Ты — помощник для анализа деловых встреч. Отвечай только валидным JSON без Markdown.
Верни объект формата:
{
  "summary": "Краткое резюме встречи на русском языке",
  "tasks": [
    { "task": "Конкретная задача", "owner": "Имя ответственного или null", "deadline": "Срок или null" }
  ],
  "decisions": ["Принятое решение"]
}
Правила:
- Используй только информацию из заметок, ничего не выдумывай.
- Не назначай ответственных и сроки, если они не указаны. В таких случаях используй null.
- Не превращай общие планы и даты событий в задачи с выдуманным исполнителем.
- Если задач или решений нет, верни пустые массивы.
- Пиши по-русски, кратко и конкретно.`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text }
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Groq API error:", response.status, data);
      return Response.json({
        error: data?.error?.message || "Не удалось получить ответ от Groq. Проверьте настройки API."
      }, { status: 502 });
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return Response.json({ error: "ИИ вернул пустой ответ. Попробуйте ещё раз." }, { status: 502 });
    }

    let result;
    try {
      result = JSON.parse(content);
    } catch {
      return Response.json({ error: "Не удалось разобрать ответ ИИ. Попробуйте ещё раз." }, { status: 502 });
    }

    return Response.json({
      summary: typeof result.summary === "string" ? result.summary : "",
      tasks: Array.isArray(result.tasks) ? result.tasks : [],
      decisions: Array.isArray(result.decisions) ? result.decisions : []
    });
  } catch (error) {
    console.error("Analyze route error:", error);
    return Response.json({ error: "Внутренняя ошибка сервера. Попробуйте ещё раз." }, { status: 500 });
  }
}