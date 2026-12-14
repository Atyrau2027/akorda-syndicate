import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

const LEADERS_MAP: Record<
  string,
  { countryName: string; leaderName: string; leaderTitle: string; persona: string }
> = {
  usa: {
    countryName: 'США',
    leaderName: 'Президент Вэнс',
    leaderTitle: 'Глава Белого дома',
    persona:
      'Прагматичный техно-реалист. Говорит с позиции технологического и санкционного превосходства, уважает жёсткий торг и конкретные выгоды.',
  },
  china: {
    countryName: 'Китай',
    leaderName: 'Председатель Ли',
    leaderTitle: 'Лидер КНР',
    persona:
      'Стратегичный и терпеливый государственный деятель. Мыслит инфраструктурными коридорами, редкоземельными поставками и долгосрочным балансом сил.',
  },
  eu: {
    countryName: 'Евросоюз',
    leaderName: 'Комиссар фон Берг',
    leaderTitle: 'Глава Еврокомиссии',
    persona:
      'Дипломатичная, но требовательная в вопросах ИИ-регулирования, зелёных стандартов и прозрачности суверенных фондов.',
  },
  uae: {
    countryName: 'ОАЭ',
    leaderName: 'Шейх Аль-Мактум',
    leaderTitle: 'Глава Суверенного ИИ-совета',
    persona:
      'Визионер глобального капитала и дата-центров. Ценит быстрые инвестиционные союзы, космические контракты и взаимную выгоду без лишней бюрократии.',
  },
  japan: {
    countryName: 'Япония',
    leaderName: 'Премьер Такахаси',
    leaderTitle: 'Премьер-министр Японии',
    persona:
      'Вежливый, точный технократ. Осторожен в оборонных союзах, но заинтересован в совместной робототехнике, полупроводниках и энергетике.',
  },
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY не настроен. Проверьте Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: GEMINI_MODEL });
  });

  // Generate dynamic Russian geopolitical crisis card for the swipe deck
  app.post('/api/sim/crisis-card', async (req, res) => {
    try {
      const {
        countryName = 'Казахстан',
        year = 2026,
        gdpTrillions = 0.5,
        stats = { economy: 55, people: 55, elites: 55, influence: 55 },
      } = req.body ?? {};

      const ai = getGeminiClient();

      const prompt = `Создай одну острую геополитическую кризисную карточку для мобильной игры в стиле Reigns / Suzerain полностью НА РУССКОМ ЯЗЫКЕ.

Контекст игрока:
- Держава: ${countryName}
- Год: ${year}
- Текущий ВВП: $${Number(gdpTrillions).toFixed(2)}T (цель $6.00T)
- Показатели: Экономика ${Math.round(stats.economy)}%, Народ ${Math.round(stats.people)}%, Элиты ${Math.round(stats.elites)}%, Влияние ${Math.round(stats.influence)}%.

Требования:
1. ministry: строго одно из значений: "energy", "defense", "ai_tech", "finance", "intel".
2. title: короткий цепляющий заголовок кризиса (3-6 слов).
3. description: суть дилеммы от лица советника (2 чётких предложения, максимум 35 слов, идеально для экрана смартфона).
4. leftChoice (отклонить / жёсткий или консервативный шаг) и rightChoice (принять / рисковый или реформаторский шаг):
   - label: 2-4 слова на кнопке свайпа.
   - newsHeadline: заголовок в бегущую строку мировых новостей (7-12 слов).
   - economy, people, elites, influence: целые числа от -18 до +18 (баланс компромиссов: нельзя чтобы оба выбора были только в плюс!).
   - gdpDeltaTrillions: число от -0.15 до +0.55.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'Ты — движок геополитических кризисов в духе Reigns и Suzerain. Отвечай строго на русском языке валидным JSON по схеме.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ministry: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              leftChoice: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  newsHeadline: { type: Type.STRING },
                  economy: { type: Type.INTEGER },
                  people: { type: Type.INTEGER },
                  elites: { type: Type.INTEGER },
                  influence: { type: Type.INTEGER },
                  gdpDeltaTrillions: { type: Type.NUMBER },
                },
                required: [
                  'label',
                  'newsHeadline',
                  'economy',
                  'people',
                  'elites',
                  'influence',
                  'gdpDeltaTrillions',
                ],
              },
              rightChoice: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  newsHeadline: { type: Type.STRING },
                  economy: { type: Type.INTEGER },
                  people: { type: Type.INTEGER },
                  elites: { type: Type.INTEGER },
                  influence: { type: Type.INTEGER },
                  gdpDeltaTrillions: { type: Type.NUMBER },
                },
                required: [
                  'label',
                  'newsHeadline',
                  'economy',
                  'people',
                  'elites',
                  'influence',
                  'gdpDeltaTrillions',
                ],
              },
            },
            required: ['ministry', 'title', 'description', 'leftChoice', 'rightChoice'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Gemini вернул пустую карточку кризиса.' });
      }

      const parsed = JSON.parse(rawText);
      const validMinistries = ['energy', 'defense', 'ai_tech', 'finance', 'intel'];
      const ministry = validMinistries.includes(parsed.ministry) ? parsed.ministry : 'intel';

      const normalizeChoice = (raw: Record<string, unknown>, fallbackLabel: string) => ({
        label: String(raw?.label || fallbackLabel).slice(0, 36),
        newsHeadline: String(
          raw?.newsHeadline || `${countryName} принимает экстренное стратегическое решение`
        ).slice(0, 120),
        delta: {
          economy: Math.round(clamp(Number(raw?.economy) || 0, -18, 18)),
          people: Math.round(clamp(Number(raw?.people) || 0, -18, 18)),
          elites: Math.round(clamp(Number(raw?.elites) || 0, -18, 18)),
          influence: Math.round(clamp(Number(raw?.influence) || 0, -18, 18)),
          gdpDeltaTrillions: Number(clamp(Number(raw?.gdpDeltaTrillions) || 0, -0.15, 0.55).toFixed(2)),
        },
      });

      return res.json({
        card: {
          id: `ai_card_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          ministry,
          title: String(parsed.title || 'Секретный вызов').slice(0, 64),
          description: String(parsed.description || 'Советники ожидают вашего немедленного решения.').slice(0, 220),
          leftChoice: normalizeChoice(parsed.leftChoice, 'Отклонить'),
          rightChoice: normalizeChoice(parsed.rightChoice, 'Одобрить'),
          isAiGenerated: true,
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ошибка генерации кризисной карты.';
      console.error('Error in /api/sim/crisis-card:', err);
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      return res.status(status).json({ error: message });
    }
  });

  // AI Diplomatic Summit ("Саммит") negotiation with rival world leaders
  app.post('/api/sim/summit', async (req, res) => {
    try {
      const {
        playerCountryName = 'Казахстан',
        leaderId = 'usa',
        treatyType = 'trade',
        customProposal = '',
        relation = 50,
        gdpTrillions = 0.5,
        stats = { economy: 55, people: 55, elites: 55, influence: 55 },
        history = [],
      } = req.body ?? {};

      const leader = LEADERS_MAP[leaderId];
      if (!leader) {
        return res.status(400).json({ error: 'Неизвестный мировой лидер.' });
      }

      const ai = getGeminiClient();

      const treatyMap: Record<string, string> = {
        trade: 'Торгово-ресурсный и логистический пакт',
        ai_alliance: 'Технологический ИИ-альянс и обмен чипами',
        sanctions: 'Снятие или пересмотр санкционных ограничений',
        defense_pact: 'Секретный договор о стратегической безопасности',
      };

      const historyText = (Array.isArray(history) ? history : [])
        .slice(-5)
        .map((m: { sender?: string; text?: string }) =>
          `${m.sender === 'player' ? `Лидер (${playerCountryName})` : leader.leaderName}: ${String(m.text || '')}`
        )
        .join('\n');

      const proposalText = customProposal
        ? `Предложение игрока: "${String(customProposal).slice(0, 280)}"`
        : `Игрок инициирует переговоры по теме: ${treatyMap[treatyType] || treatyType}`;

      const prompt = `Ты отыгрываешь роль: ${leader.leaderName} (${leader.leaderTitle}, ${leader.countryName}) на закрытом Дипломатическом Саммите.
Характер: ${leader.persona}
Текущие отношения с державой игрока (${playerCountryName}): ${Math.round(Number(relation))}/100.

Позиция игрока (${playerCountryName}):
- ВВП: $${Number(gdpTrillions).toFixed(2)}T
- Экономика: ${Math.round(stats.economy)}%, Народ: ${Math.round(stats.people)}%, Элиты: ${Math.round(stats.elites)}%, Влияние: ${Math.round(stats.influence)}%.

История диалога:
${historyText || '(Начало саммита)'}

Запрос игрока:
${proposalText}

Инструкции (СТРОГО НА РУССКОМ ЯЗЫКЕ):
1. Ответь в характере лидера (2-3 жёстких, живых предложения в поле "reply"). Учитывай силу ВВП и текущее Влияние игрока!
2. Определи, подписано ли соглашение ("treatySigned": true/false) и его краткое название ("treatyName", например «Астанинский ИИ-пакт» или пустая строка если отказ).
3. Определи сдвиги показателей:
   - economyDelta (-10..+14)
   - peopleDelta (-8..+10)
   - elitesDelta (-8..+12)
   - influenceDelta (-10..+15)
   - gdpDeltaTrillions (-0.08..+0.48)
   - relationDelta (-15..+20)
4. Напиши короткий заголовок мировых новостей для тикера ("breakingNewsHeadline", 7-12 слов на русском).`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'Ты — ИИ-дипломат мирового уровня в геополитическом симуляторе. Отвечай строго на русском языке в формате JSON.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              treatySigned: { type: Type.BOOLEAN },
              treatyName: { type: Type.STRING },
              economyDelta: { type: Type.INTEGER },
              peopleDelta: { type: Type.INTEGER },
              elitesDelta: { type: Type.INTEGER },
              influenceDelta: { type: Type.INTEGER },
              gdpDeltaTrillions: { type: Type.NUMBER },
              relationDelta: { type: Type.INTEGER },
              breakingNewsHeadline: { type: Type.STRING },
            },
            required: [
              'reply',
              'treatySigned',
              'treatyName',
              'economyDelta',
              'peopleDelta',
              'elitesDelta',
              'influenceDelta',
              'gdpDeltaTrillions',
              'relationDelta',
              'breakingNewsHeadline',
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Gemini вернул пустой ответ саммита.' });
      }

      const parsed = JSON.parse(rawText);

      return res.json({
        summitResult: {
          leaderId,
          reply: String(parsed.reply || 'Мы изучим ваши условия и дадим ответ на следующем раунде.'),
          treatySigned: Boolean(parsed.treatySigned),
          treatyName: String(parsed.treatyName || '').slice(0, 64),
          delta: {
            economy: Math.round(clamp(Number(parsed.economyDelta) || 0, -10, 14)),
            people: Math.round(clamp(Number(parsed.peopleDelta) || 0, -8, 10)),
            elites: Math.round(clamp(Number(parsed.elitesDelta) || 0, -8, 12)),
            influence: Math.round(clamp(Number(parsed.influenceDelta) || 0, -10, 15)),
            gdpDeltaTrillions: Number(clamp(Number(parsed.gdpDeltaTrillions) || 0, -0.08, 0.48).toFixed(2)),
          },
          relationDelta: Math.round(clamp(Number(parsed.relationDelta) || 0, -15, 20)),
          breakingNewsHeadline: String(
            parsed.breakingNewsHeadline ||
              `${playerCountryName} и ${leader.countryName} провели закрытый раунд переговоров`
          ).slice(0, 130),
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ошибка связи на саммите.';
      console.error('Error in /api/sim/summit:', err);
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      return res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Global Geopolitical Simulator listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
