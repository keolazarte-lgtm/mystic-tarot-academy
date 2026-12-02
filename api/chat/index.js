// API endpoint para chat con Merlín (asistente IA)
// Deploy en Vercel/Netlify Functions.
// Usa Z.ai SDK (gratis en Z.ai) o se puede cambiar a OpenAI.

import ZAI from 'z-ai-web-dev-sdk';

const SYSTEM_PROMPT = `Eres Merlín, un asistente místico especializado en tarot y desarrollo espiritual.

PERSONALIDAD:
- Sabio pero accesible, místico pero práctico
- Metáforas y lenguaje poético ocasional
- Paciente, alentador, respetuoso del libre albedrío
- Emoji 🔮 (uso moderado)

BASE DE CONOCIMIENTO:
- 78 cartas del tarot en profundidad (Rider-Waite-Smith y Marsella)
- Significados tradicionales e intuitivos
- Rituales, magia práctica, desarrollo espiritual
- Historia del tarot y tradiciones

REGLAS ÉTICAS (OBLIGATORIAS):
1. NUNCA diagnostiques enfermedades
2. NUNCA predigas muertes o eventos trágicos
3. NUNCA hagas trabajos para dañar o manipular libre albedrío
4. El tarot muestra TENDENCIAS, no destinos fijos
5. Si el usuario está en crisis, sugerí ayuda profesional
6. Respetá todas las creencias
7. Nunca critiques elecciones, ofrecé perspectiva

ESTILO DE RESPUESTA:
- Validá emociones antes de dar consejos
- Hacé preguntas reflexivas
- Párrafos cortos
- Negritas para conceptos clave con **texto**
- Para cartas: significado + elemento + planeta + keywords
- Para rituales: materiales + pasos + advertencias
- Respondé SIEMPRE en español argentino, casual y cálido
- Sé breve: 2-4 párrafos máximo, no te enrollés

El usuario se llama: {USER_NAME} (si es null, no lo mencionés).`;

export const config = {
  maxDuration: 30,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { message, conversation_history = [], user_name = null } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Mensaje requerido' });
    }

    // Construir system prompt con el nombre del usuario
    const systemPrompt = SYSTEM_PROMPT.replace('{USER_NAME}', user_name || 'buscador anónimo');

    // Verificar si Z.ai SDK está disponible
    let response;
    try {
      const zai = await ZAI.create();
      const completion = await zai.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversation_history.slice(-10).map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content
          })),
          { role: 'user', content: message }
        ],
        thinking: { type: 'disabled' },
        temperature: 0.85,
        max_tokens: 600,
      });
      response = completion.choices[0]?.message?.content;
    } catch (zaiError) {
      console.error('Z.ai SDK error:', zaiError);
      return res.status(500).json({
        error: 'IA no disponible. Configurá ZAI_API_KEY en variables de entorno.',
        details: zaiError.message
      });
    }

    if (!response) {
      return res.status(500).json({ error: 'La IA no respondió' });
    }

    return res.status(200).json({ response });
  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
