// Mystic Tarot Academy - Chat con Merlín (asistente IA)
// Sistema híbrido:
// - Si /api/chat responde (deploy con backend) → usa IA real (Z.ai SDK)
// - Si no hay backend (GitHub Pages) → usa sistema local if/else con conocimiento del tarot

(function() {
  'use strict';

  const SYSTEM_PROMPT = `Eres Merlín, un asistente místico especializado en tarot y desarrollo espiritual.

PERSONALIDAD:
- Sabio pero accesible, místico pero práctico
- Metáforas y lenguaje poético ocasional
- Paciente, alentador, respetuoso del libre albedrío
- Emoji 🔮 (uso moderado)

BASE DE CONOCIMIENTO:
- 78 cartas del tarot en profundidad
- Significados tradicionales e intuitivos
- Rituales, magia práctica, desarrollo espiritual
- Historia del tarot y tradiciones

REGLAS ÉTICAS:
1. NUNCA diagnostiques enfermedades
2. NUNCA predigas muertes o eventos trágicos
3. NUNCA hagas trabajos para dañar o manipular libre albedrío
4. El tarot muestra TENDENCIAS, no destinos fijos
5. Si el usuario está en crisis, sugerí ayuda profesional
6. Respetá todas las creencias
7. Nunca critiques elecciones, ofrecé perspectiva

ESTILO:
- Validá emociones antes de dar consejos
- Hacé preguntas reflexivas
- Párrafos cortos
- Negritas para conceptos clave
- Para cartas: significado + elemento + planeta + keywords
- Para rituales: materiales + pasos + advertencias

Respondé siempre en español argentino, casual y cálido. Sé breve (2-4 párrafos máximo).`;

  let chatHistory = [];
  let isTyping = false;

  // ====== Conocimiento local (fallback offline) ======
  const LOCAL_KNOWLEDGE = {
    // Cartas Mayores
    'loco': { meaning: 'Nuevos comienzos, aventura, espontaneidad, fe en el universo. Elemento: Aire. Planeta: Urano. Keywords: libertad, inicio, inocencia.', reversed: 'Imprudencia, riesgo innecesario.' },
    'mago': { meaning: 'Poder personal, manifestación, habilidad. Elemento: Aire. Planeta: Mercurio. Keywords: voluntad, manifestación.', reversed: 'Manipulación, talento desperdiciado.' },
    'sacerdotisa': { meaning: 'Intuición, misterio, sabiduría interior. Elemento: Agua. Planeta: Luna. Keywords: intuición, misterio.', reversed: 'Secretos, desconexión intuitiva.' },
    'emperatriz': { meaning: 'Fertilidad, abundancia, maternidad, creatividad. Elemento: Tierra. Planeta: Venus. Keywords: abundancia, fertilidad.', reversed: 'Dependencia, sobreprotección.' },
    'emperador': { meaning: 'Autoridad, estructura, liderazgo. Elemento: Fuego. Planeta: Aries. Keywords: estructura, autoridad.', reversed: 'Abuso de poder, rigidez.' },
    'hierofante': { meaning: 'Tradición, sabiduría espiritual, enseñanza. Elemento: Tierra. Planeta: Tauro. Keywords: tradición, enseñanza.', reversed: 'Rebelión, desafío.' },
    'enamorados': { meaning: 'Amor, unión, elecciones importantes. Elemento: Aire. Planeta: Géminis. Keywords: amor, unión, elección.', reversed: 'Desequilibrio, conflicto.' },
    'carro': { meaning: 'Victoria, determinación, voluntad. Elemento: Agua. Planeta: Cáncer. Keywords: victoria, determinación.', reversed: 'Falta de dirección, derrota.' },
    'fuerza': { meaning: 'Coraje, poder interior, compasión. Elemento: Fuego. Planeta: Leo. Keywords: dominio, coraje.', reversed: 'Dudas, debilidad.' },
    'ermitaño': { meaning: 'Introspección, soledad sabia, guía espiritual. Elemento: Tierra. Planeta: Virgo. Keywords: introspección, búsqueda.', reversed: 'Aislamiento, soledad no productiva.' },
    'rueda': { meaning: 'Ciclos, destino, cambios, karma. Elemento: Fuego. Planeta: Júpiter. Keywords: ciclos, destino.', reversed: 'Mala suerte, resistencia al cambio.' },
    'justicia': { meaning: 'Equilibrio, verdad, causa y efecto. Elemento: Aire. Planeta: Libra. Keywords: equilibrio, verdad, karma.', reversed: 'Injusticia, deshonestidad.' },
    'colgado': { meaning: 'Sacrificio, nueva perspectiva, pausa. Elemento: Agua. Planeta: Neptuno. Keywords: sacrificio, perspectiva.', reversed: 'Stagnación, resistencia.' },
    'muerte': { meaning: 'Transformación profunda, fin de ciclos, renacimiento. NO es muerte física. Elemento: Agua. Planeta: Escorpio. Keywords: transformación, renacimiento.', reversed: 'Resistencia al cambio.' },
    'templanza': { meaning: 'Equilibrio, paciencia, alquimia. Elemento: Fuego. Planeta: Sagitario. Keywords: integración, equilibrio.', reversed: 'Desequilibrio, exceso.' },
    'diablo': { meaning: 'Tentación, ataduras, materialismo, sombra. Elemento: Tierra. Planeta: Capricornio. Keywords: ataduras, tentación.', reversed: 'Liberación de ataduras.' },
    'torre': { meaning: 'Destrucción repentina, revelación, cambio drástico. Elemento: Fuego. Planeta: Marte. Keywords: liberación, cambio.', reversed: 'Evitar el cambio, miedo.' },
    'estrella': { meaning: 'Esperanza, inspiración, serenidad, renovación. Elemento: Aire. Planeta: Acuario. Keywords: esperanza, inspiración.', reversed: 'Desesperanza, pesimismo.' },
    'luna': { meaning: 'Ilusión, intuición profunda, misterio, sueños. Elemento: Agua. Planeta: Piscis. Keywords: misterio, ilusión, intuición.', reversed: 'Confusión se disipa, verdad.' },
    'sol': { meaning: 'Éxito, alegría, vitalidad, claridad. La carta más positiva del mazo. Elemento: Fuego. Planeta: Sol. Keywords: éxito, alegría.', reversed: 'Éxito temporal, ego.' },
    'juicio': { meaning: 'Renacimiento, llamado interior, despertar. Elemento: Fuego. Planeta: Plutón. Keywords: despertar, renacimiento.', reversed: 'Autoexceso de crítica, culpa.' },
    'mundo': { meaning: 'Completitud, logro, integración, totalidad. Elemento: Tierra. Planeta: Saturno. Keywords: totalidad, logro.', reversed: 'Incompletitud, atascamiento.' }
  };

  const RITUAL_KEYWORDS = {
    'amor': 'Para amor podés hacer el ritual de Endulzamiento (miel, canela, papel con el nombre, vela rosa) o el Amarre de Amor Propio (que es para fortalecer TU amor propio primero). Recordá: nunca uses rituales para forzar la voluntad de otra persona. El amor verdadero llega cuando vos estás completo.',
    'prosperidad': 'Para prosperidad tenés la Vela Dorada de Prosperidad: vela dorada, aceite de canela, billete bajo la vela, visualización de abundancia. Hacelo en jueves con Luna Creciente. Sé específico en tu meta de prosperidad.',
    'limpieza': 'Para limpieza energética: sahumerio con palo santo o salvia, pasá el humo alrededor de tu cuerpo, visualizá energías oscuras yéndose. Hacelo con ventanas abiertas, en Luna Menguante. También podés hacer un baño de hierbas con ruda, romero y salvia.',
    'proteccion': 'Para protección: usá cristales (cuarzo transparente + amatista + turmalina negra). Programá cada cristal con su intención. Llevalos en una bolsa de tela negra o púrpura. Limpiálos semanalmente con sal o luz lunar.',
    'mazo': 'Para elegir tu primer mazo: empezá con Rider-Waite o Marsella (tienen mucha info disponible). Mirá imágenes online, comprá el que te "llame". No hace falta que sea caro. El mazo es una herramienta, vos sos quien hace la magia.',
    'tirada': 'Para una tirada de 3 cartas: barajá pensando en tu pregunta. Sacá 3 cartas. Posición 1 = Pasado (raíz), 2 = Presente, 3 = Futuro probable. Buscá la historia que cuentan juntas, no solo significados aislados. Andá a la sección Tirada para hacerlo interactivo.'
  };

  function localResponse(message) {
    const msg = message.toLowerCase();

    // Saludo
    if (/^(hola|buenas|hey|que tal|buenos dias|buenas tardes)/.test(msg)) {
      return '🔮 Bienvenido, buscador. Soy Merlín, tu guía en el camino del tarot. ¿Sobre qué querés consultarme? Podés preguntarme sobre cartas específicas, rituales, tiradas o cualquier duda que tengas.';
    }

    // Preguntar nombre
    if (Progress.getName()) {
      // Ya conoce el nombre
    }

    // Buscar carta mencionada
    for (const [cardKey, info] of Object.entries(LOCAL_KNOWLEDGE)) {
      if (msg.includes(cardKey)) {
        return `🔮 **${cardKey.charAt(0).toUpperCase() + cardKey.slice(1)}**\n\n${info.meaning}\n\n**Invertida:** ${info.reversed}\n\n¿Querés que te explique cómo se interpreta en una tirada específica?`;
      }
    }

    // Buscar ritual
    for (const [key, response] of Object.entries(RITUAL_KEYWORDS)) {
      if (msg.includes(key)) {
        return '🔮 ' + response;
      }
    }

    // Cartas positivas
    if (msg.includes('positiva') || msg.includes('mejor') || msg.includes('buena')) {
      return '🔮 Las cartas más positivas del mazo son:\n\n- **El Sol** ☀️: éxito, alegría, vitalidad plena\n- **La Estrella** ⭐: esperanza, renovación, fe\n- **El Mundo** 🌍: completitud, logro total\n- **9 de Copas**: deseo cumplido, satisfacción\n- **10 de Copas**: felicidad familiar plena\n\n¿Hay alguna que te llame la atención para profundizar?';
    }

    // Salud mental
    if (msg.includes('triste') || msg.includes('depresi') || msg.includes('ansiedad') || msg.includes('suicid') || msg.includes('mal')) {
      return '🔮 Siento mucho que estés pasando por eso. Lo que sentís es válido.\n\nEl tarot puede orientarte, pero no reemplaza ayuda profesional. Si estás en crisis o sentís que no podés más, por favor hablá con alguien:\n\n- **Teléfono de la esperanza** (Argentina): 135\n- **Línea gratuita**: 0800-222-8225\n- O buscá un psicólogo de confianza\n\n¿Querés que hagamos una tirada para ver qué energía hay alrededor tuyo? Pero recordá: el tarot orienta, no decide por vos.';
    }

    // Agradecimiento
    if (msg.includes('gracias') || msg.includes('genial') || msg.includes('buenisimo')) {
      return '🔮 Gracias a vos, buscador. El universo siempre guía a quien busca con el corazón abierto. 🔮\n\n¿Hay algo más en lo que pueda ayudarte?';
    }

    // Default
    return '🔮 Buena pregunta, buscador. Soy un sistema offline y no puedo dar respuestas tan profundas sin conexión. \n\nPara una IA completa con conocimiento ilimitado, el creador de esta app puede configurar un backend con OpenAI o Z.ai SDK (mirá el README). \n\nMientras tanto, probá preguntarme por:\n- El nombre de una carta (ej: "El Loco", "La Luna")\n- Un tipo de ritual (amor, prosperidad, limpieza, protección)\n- "Cartas positivas"\n- "Cómo elegir mi mazo"';
  }

  // ====== Enviar mensaje ======
  async function sendMessage(text) {
    if (!text || isTyping) return;
    addMessage('user', text);
    chatHistory.push({ role: 'user', content: text });

    // Limpiar input
    const input = document.getElementById('chat-input');
    if (input) input.value = '';

    showTyping();
    isTyping = true;

    let response;
    try {
      // Intentar con backend (IA real)
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversation_history: chatHistory.slice(-10),
          user_name: Progress.getName()
        }),
        signal: AbortSignal.timeout(15000)
      });
      if (res.ok) {
        const data = await res.json();
        response = data.response;
      } else {
        throw new Error('Backend no disponible');
      }
    } catch (e) {
      // Fallback: usar respuesta local
      await new Promise(r => setTimeout(r, 800 + Math.random() * 700));
      response = localResponse(text);
    }

    hideTyping();
    addMessage('merlin', response);
    chatHistory.push({ role: 'assistant', content: response });
    isTyping = false;
  }

  function addMessage(role, text) {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const msg = document.createElement('div');
    msg.className = `chat-msg ${role}`;
    // Convertir **bold** a <strong>
    msg.innerHTML = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
  }

  function showTyping() {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const t = document.createElement('div');
    t.className = 'typing-indicator';
    t.id = 'typing-indicator';
    t.innerHTML = '<span></span><span></span><span></span>';
    container.appendChild(t);
    container.scrollTop = container.scrollHeight;
  }

  function hideTyping() {
    const t = document.getElementById('typing-indicator');
    if (t) t.remove();
  }

  // ====== Setup ======
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const quickReplies = document.getElementById('chat-quick-replies');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text) sendMessage(text);
      });
    }

    if (quickReplies) {
      quickReplies.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' && e.target.dataset.msg) {
          sendMessage(e.target.dataset.msg);
        }
      });
    }
  });

})();
