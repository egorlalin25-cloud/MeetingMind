"use client";

import { useState } from "react";

const example = `Обсудили подготовку к открытию новой кофейни.

Дмитрий должен разработать дизайн меню и отправить его на согласование до 21 декабря.

Анна отвечает за закупку кофейных зёрен, молока и стаканчиков. Всё необходимо заказать до 23 декабря.

Сергей должен подготовить рекламные публикации для социальных сетей. Первый пост нужно выпустить 24 декабря.

Также обсудили создание программы лояльности для постоянных клиентов. Пока конкретного ответственного за эту задачу не назначили.`;

export default function Home() {
  const [meeting, setMeeting] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    if (!meeting.trim()) { setError("Добавьте заметки встречи для анализа."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: meeting })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось выполнить анализ.");
      setResult(data);
    } catch (e) {
      setError(e.message || "Ошибка соединения. Попробуйте ещё раз.");
    } finally { setLoading(false); }
  }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brandmark">M</span> MeetingMind</a><span className="topnote">AI MEETING ASSISTANT</span></header>
    <section className="hero"><p className="eyebrow">МЕНЬШЕ ХАОСА. БОЛЬШЕ ЯСНОСТИ.</p><h1>Каждая встреча<br/><em>имеет значение.</em></h1><p className="intro">Превратите заметки и разговоры в ясные итоги, решения и задачи с ответственными.</p></section>
    <section className="workspace">
      <div className="sectionhead"><div><span className="step">01 / ВВОД</span><h2>Заметки встречи</h2></div><span className="counter">{meeting.length.toLocaleString("ru-RU")} / 30 000</span></div>
      <textarea value={meeting} onChange={e=>setMeeting(e.target.value.slice(0,30000))} placeholder="Вставьте сюда заметки, расшифровку или основные тезисы встречи..." />
      <div className="actions"><button className="sample" onClick={()=>setMeeting(example)}>Вставить пример ↗</button><button className="primary" onClick={analyze} disabled={loading}>{loading ? "Анализируем..." : "Собрать итоги встречи"} <span>↗</span></button></div>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
    {result && <section className="results">
      <div className="sectionhead"><div><span className="step">02 / РЕЗУЛЬТАТ</span><h2>Итоги встречи</h2></div><button className="sample" onClick={()=>navigator.clipboard?.writeText([result.summary, ...(result.tasks||[]).map(t=>t.task+" — "+(t.owner||"Ответственный не назначен")+" — "+(t.deadline||"Срок не указан"))].join("\n"))}>Копировать</button></div>
      <article className="resultcard"><h3>Краткое резюме</h3><p>{result.summary}</p></article>
      <div className="resultcard"><h3>Задачи и ответственность</h3>{result.tasks?.length ? <div className="tasklist">{result.tasks.map((t,i)=><div className="task" key={i}><span className="tasknum">{String(i+1).padStart(2,"0")}</span><div className="taskbody"><strong>{t.task}</strong><small>{t.owner || "Ответственный не назначен"} · {t.deadline || "Срок не указан"}</small></div></div>)}</div> : <p className="muted">Задачи не найдены.</p>}</div>
      <div className="resultcard"><h3>Принятые решения</h3>{result.decisions?.length ? <ul>{result.decisions.map((d,i)=><li key={i}>{d}</li>)}</ul> : <p className="muted">Отдельные решения не зафиксированы.</p>}</div>
    </section>}
    <footer><span>MEETINGMIND</span><span>Смысл каждой встречи — в следующих шагах.</span></footer>
  </main>;
}
