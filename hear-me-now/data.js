/* Llámame — contacts and call scripts.
 * A turn is [spanish, english, [[replyEs, replyEn], ...]].
 * "{name}" is replaced with the learner's name. */
window.CONTACTS = [
  { id: 'lucia', name: 'Lucía', role: 'Your tutor', emoji: '🎓', level: 1, colors: ['#ff8a5c', '#c2185b'], pitch: 1.15, voice: 0,
    blurb: 'Patient, warm, and never in a hurry. Start here.' },
  { id: 'mateo', name: 'Mateo', role: 'Barista, Café Luna', emoji: '☕', level: 1, colors: ['#d39a5b', '#6b3f1d'], pitch: 0.9, voice: 1,
    blurb: 'Order, pay and book a table without pointing at things.' },
  { id: 'carmen', name: 'Abuela Carmen', role: 'Your grandmother', emoji: '🧶', level: 2, colors: ['#c3a0f5', '#5e35b1'], pitch: 1.05, voice: 2,
    blurb: 'She worries, she feeds you, she talks fast.' },
  { id: 'diego', name: 'Diego', role: 'Your friend', emoji: '🎸', level: 2, colors: ['#35c9b8', '#0b5e6b'], pitch: 0.8, voice: 3,
    blurb: 'Casual Spanish: plans, excuses and running late.' },
  { id: 'sofia', name: 'Sofía', role: 'Landlord', emoji: '🔑', level: 3, colors: ['#f5bf42', '#d9532b'], pitch: 1.0, voice: 4,
    blurb: 'Polite, formal “usted” calls about a flat.' },
  { id: 'ruiz', name: 'Dra. Ruiz', role: 'Medical centre', emoji: '🩺', level: 4, colors: ['#6aa9e9', '#1e3a6e'], pitch: 0.95, voice: 5,
    blurb: 'Appointments and results, calmly and clearly.' }
];

window.CALLS = [
  { id: 'lucia-1', contact: 'lucia', title: 'Primera llamada', goal: 'Introduce yourself', turns: [
    ['¡Hola! Soy Lucía. ¿Cómo te llamas?', "Hi! I'm Lucía. What's your name?", [['Hola, Lucía. Me llamo {name}.', 'Hi, Lucía. My name is {name}.'], ['Hola, soy {name}. Mucho gusto.', "Hi, I'm {name}. Nice to meet you."]]],
    ['Mucho gusto. ¿Cómo estás hoy?', 'Nice to meet you. How are you today?', [['Muy bien, gracias. ¿Y tú?', 'Very well, thanks. And you?'], ['Más o menos, pero bien.', 'So-so, but fine.']]],
    ['Yo, genial. ¿De dónde eres?', "I'm great. Where are you from?", [['Soy de una ciudad pequeña.', "I'm from a small city."], ['Soy de lejos, de otro país.', "I'm from far away, from another country."]]],
    ['¡Qué interesante! ¿Por qué aprendes español?', 'How interesting! Why are you learning Spanish?', [['Porque quiero viajar.', 'Because I want to travel.'], ['Porque me gusta el idioma.', 'Because I like the language.']]],
    ['¡Me encanta! ¿Hablamos mañana otra vez?', 'I love that! Shall we talk again tomorrow?', [['Sí, claro. Hasta mañana.', 'Yes, of course. See you tomorrow.'], ['Perfecto. Nos vemos pronto.', 'Perfect. See you soon.']]]
  ], closing: ['¡Hasta luego! Lo hiciste muy bien.', 'See you later! You did really well.'] },

  { id: 'lucia-2', contact: 'lucia', title: '¿Qué tal tu día?', goal: 'Talk about your day', turns: [
    ['¡Hola otra vez! ¿Qué tal tu día?', 'Hi again! How was your day?', [['Bastante bien. Trabajé mucho.', 'Pretty good. I worked a lot.'], ['Tranquilo. Estuve en casa.', 'Quiet. I was at home.']]],
    ['¿Y qué comiste hoy?', 'And what did you eat today?', [['Comí pasta con verduras.', 'I ate pasta with vegetables.'], ['Solo un bocadillo, tenía prisa.', 'Just a sandwich, I was in a hurry.']]],
    ['¿Qué vas a hacer esta noche?', 'What are you going to do tonight?', [['Voy a ver una película.', "I'm going to watch a film."], ['Voy a cenar con amigos.', "I'm going to have dinner with friends."]]],
    ['Qué buen plan. ¿Y el fin de semana?', 'Nice plan. And the weekend?', [['Todavía no lo sé.', "I don't know yet."], ['Quiero descansar un poco.', 'I want to rest a little.']]],
    ['Te lo mereces. ¿Practicamos otra vez pronto?', 'You deserve it. Shall we practise again soon?', [['Sí, me ayuda mucho.', 'Yes, it helps me a lot.'], ['Claro, llámame cuando quieras.', 'Sure, call me whenever you like.']]]
  ], closing: ['¡Genial! Cada día hablas mejor. Chao.', 'Great! You speak better every day. Bye.'] },

  { id: 'mateo-1', contact: 'mateo', title: 'Un café para llevar', goal: 'Order a coffee', turns: [
    ['Café Luna, buenos días. ¿Qué te pongo?', 'Café Luna, good morning. What can I get you?', [['Un café con leche, por favor.', 'A coffee with milk, please.'], ['Quiero un cortado, por favor.', "I'd like a cortado, please."]]],
    ['¿Para tomar aquí o para llevar?', 'To have here or to take away?', [['Para llevar, gracias.', 'To take away, thanks.'], ['Para tomar aquí.', 'To have here.']]],
    ['¿Algo de comer? Tenemos cruasanes recién hechos.', 'Anything to eat? We have freshly made croissants.', [['Sí, un cruasán, por favor.', 'Yes, a croissant, please.'], ['No, gracias. Solo el café.', 'No, thanks. Just the coffee.']]],
    ['Muy bien. ¿Con azúcar?', 'Very good. With sugar?', [['Sin azúcar, gracias.', 'No sugar, thanks.'], ['Sí, un poco de azúcar.', 'Yes, a little sugar.']]],
    ['Son tres euros con cincuenta.', "That's three euros fifty.", [['¿Puedo pagar con tarjeta?', 'Can I pay by card?'], ['Aquí tienes. Quédate con el cambio.', 'Here you go. Keep the change.']]]
  ], closing: ['¡Perfecto! Que tengas un buen día.', 'Perfect! Have a good day.'] },

  { id: 'mateo-2', contact: 'mateo', title: 'Reservar una mesa', goal: 'Book a table', turns: [
    ['Café Luna, dígame.', 'Café Luna, how can I help?', [['Hola, quiero reservar una mesa.', 'Hi, I want to book a table.'], ['Buenas, ¿tienen mesa para esta noche?', 'Hello, do you have a table for tonight?']]],
    ['Claro. ¿Para cuántas personas?', 'Of course. For how many people?', [['Para dos personas.', 'For two people.'], ['Somos cuatro.', 'There are four of us.']]],
    ['¿A qué hora?', 'At what time?', [['A las ocho, si es posible.', 'At eight, if possible.'], ['Sobre las nueve y media.', 'Around half past nine.']]],
    ['Perfecto. ¿Dentro o en la terraza?', 'Perfect. Inside or on the terrace?', [['En la terraza, por favor.', 'On the terrace, please.'], ['Dentro, hace frío.', "Inside, it's cold."]]],
    ['Hecho. ¿A nombre de quién?', 'Done. Under what name?', [['A nombre de {name}.', 'Under the name {name}.'], ['Me llamo {name}. Muchas gracias.', 'My name is {name}. Thank you very much.']]]
  ], closing: ['Reservado. ¡Hasta esta noche!', 'Booked. See you tonight!'] },

  { id: 'carmen-1', contact: 'carmen', title: 'Llamada del domingo', goal: 'Catch up with family', turns: [
    ['¡Ay, mi vida! Por fin me llamas. ¿Cómo estás?', 'Oh, my darling! You finally call me. How are you?', [['Muy bien, abuela. ¿Y tú?', 'Very well, grandma. And you?'], ['Bien, con mucho trabajo.', 'Fine, with lots of work.']]],
    ['Yo, como siempre. ¿Estás comiendo bien?', 'Me, same as ever. Are you eating well?', [['Sí, abuela, como muy bien.', 'Yes, grandma, I eat very well.'], ['Más o menos. Echo de menos tu comida.', 'So-so. I miss your cooking.']]],
    ['¿Y cuándo vienes a verme?', 'And when are you coming to see me?', [['El mes que viene, te lo prometo.', 'Next month, I promise.'], ['Pronto. Tengo muchas ganas de verte.', "Soon. I can't wait to see you."]]],
    ['Te voy a hacer tu plato favorito. ¿Qué quieres?', "I'm going to make your favourite dish. What do you want?", [['¡Tu tortilla de patatas!', 'Your potato omelette!'], ['Las croquetas, sin duda.', 'The croquettes, without a doubt.']]],
    ['Hecho. Abrígate, que hace frío.', "Done. Wrap up warm, it's cold.", [['Sí, abuela, no te preocupes.', "Yes, grandma, don't worry."], ['Tú también. Te quiero mucho.', 'You too. I love you lots.']]]
  ], closing: ['Y yo a ti, cariño. Un beso muy grande.', 'And I love you, sweetheart. A big kiss.'] },

  { id: 'carmen-2', contact: 'carmen', title: 'La receta secreta', goal: 'Follow a recipe', turns: [
    ['Dime, cariño, ¿qué necesitas?', 'Tell me, sweetheart, what do you need?', [['Quiero hacer tu tortilla. ¿Me ayudas?', 'I want to make your omelette. Will you help me?'], ['Necesito tu receta, abuela.', 'I need your recipe, grandma.']]],
    ['Claro. ¿Tienes huevos, patatas y cebolla?', 'Of course. Do you have eggs, potatoes and onion?', [['Sí, tengo todo.', 'Yes, I have everything.'], ['Me falta la cebolla.', "I'm missing the onion."]]],
    ['Primero corta las patatas muy finas. ¿Ya está?', 'First cut the potatoes very thin. Done?', [['Sí, ya están cortadas.', "Yes, they're cut now."], ['Un momento, voy despacio.', "One moment, I'm going slowly."]]],
    ['Ahora fríelas a fuego lento. ¿Cuánto aceite pusiste?', 'Now fry them on a low heat. How much oil did you put in?', [['Bastante, como tú me enseñaste.', 'Plenty, like you taught me.'], ['Creo que demasiado poco.', 'I think too little.']]],
    ['Muy bien. Y al final, dale la vuelta con cuidado.', 'Very good. And at the end, flip it carefully.', [['¡Qué miedo! Voy a intentarlo.', "How scary! I'm going to try."], ['Ya está. ¡Huele genial!', 'Done. It smells great!']]]
  ], closing: ['¡Así se hace! Mándame una foto.', "That's how it's done! Send me a photo."] },

  { id: 'diego-1', contact: 'diego', title: '¿Quedamos?', goal: 'Make weekend plans', turns: [
    ['¡Ey! ¿Qué haces el sábado?', 'Hey! What are you doing on Saturday?', [['Nada especial. ¿Por qué?', 'Nothing special. Why?'], ['Estoy libre por la tarde.', "I'm free in the afternoon."]]],
    ['Hay un concierto en el centro. ¿Te apuntas?', "There's a concert in the centre. Are you in?", [['¡Claro que sí! ¿A qué hora?', 'Of course! What time?'], ['Depende. ¿Cuánto cuesta?', 'It depends. How much does it cost?']]],
    ['Empieza a las nueve y es gratis.', "It starts at nine and it's free.", [['Perfecto, me apunto.', "Perfect, I'm in."], ['Genial. ¿Dónde quedamos?', 'Great. Where shall we meet?']]],
    ['¿Quedamos antes para cenar algo?', 'Shall we meet earlier to grab dinner?', [['Vale, ¿a las siete y media?', 'OK, at half past seven?'], ['Mejor tomamos algo después.', "Let's have a drink afterwards instead."]]],
    ['Hecho. ¿Vienes en metro o en bici?', 'Done. Are you coming by metro or by bike?', [['En metro, es más rápido.', "By metro, it's faster."], ['En bici, si no llueve.', "By bike, if it doesn't rain."]]]
  ], closing: ['¡Nos vemos el sábado! No llegues tarde.', "See you Saturday! Don't be late."] },

  { id: 'diego-2', contact: 'diego', title: 'Llego tarde', goal: 'Apologise and explain', turns: [
    ['Tío, ¿dónde estás? Llevo veinte minutos esperando.', "Mate, where are you? I've been waiting twenty minutes.", [['Lo siento, perdí el autobús.', "I'm sorry, I missed the bus."], ['Perdona, hay muchísimo tráfico.', "Sorry, there's so much traffic."]]],
    ['¿Cuánto te falta?', 'How long will you be?', [['Llego en diez minutos.', "I'll be there in ten minutes."], ['Estoy a dos paradas.', "I'm two stops away."]]],
    ['Vale. ¿Entro y pido algo?', 'OK. Shall I go in and order something?', [['Sí, pídeme una caña.', 'Yes, order me a small beer.'], ['Espérame fuera, mejor.', 'Wait for me outside, rather.']]],
    ['Por cierto, ¿tienes las entradas?', 'By the way, do you have the tickets?', [['Sí, las tengo en el móvil.', 'Yes, I have them on my phone.'], ['¡Ay, no! Las dejé en casa.', 'Oh no! I left them at home.']]],
    ['Bueno, tranquilo. Te espero en la puerta.', "Well, relax. I'll wait for you at the door.", [['Gracias por esperar. Te debo una.', 'Thanks for waiting. I owe you one.'], ['Ya te veo. ¡Estoy llegando!', "I can see you now. I'm nearly there!"]]]
  ], closing: ['Venga, corre. ¡Hasta ahora!', 'Come on, run. See you in a sec!'] },

  { id: 'sofia-1', contact: 'sofia', title: 'Ver el piso', goal: 'Ask about a flat', turns: [
    ['¿Sí? ¿Dígame?', 'Yes? Hello?', [['Hola, llamo por el anuncio del piso.', "Hello, I'm calling about the flat advert."], ['Buenas tardes. ¿El piso sigue disponible?', 'Good afternoon. Is the flat still available?']]],
    ['Sí, todavía está libre. ¿Qué quiere saber?', "Yes, it's still free. What would you like to know?", [['¿Cuánto es el alquiler al mes?', 'How much is the rent per month?'], ['¿Cuántas habitaciones tiene?', 'How many bedrooms does it have?']]],
    ['Son ochocientos euros, con dos habitaciones y balcón.', "It's eight hundred euros, with two bedrooms and a balcony.", [['¿Los gastos están incluidos?', 'Are the bills included?'], ['¿Está cerca del metro?', 'Is it near the metro?']]],
    ['El agua sí, la luz no. Y el metro está a cinco minutos.', 'Water yes, electricity no. And the metro is five minutes away.', [['Me interesa. ¿Puedo verlo?', "I'm interested. Can I see it?"], ['Suena bien. ¿Cuándo puedo visitarlo?', 'Sounds good. When can I visit it?']]],
    ['¿Le viene bien mañana a las seis?', 'Does tomorrow at six suit you?', [['Sí, mañana a las seis me viene bien.', 'Yes, tomorrow at six suits me.'], ['¿Podría ser un poco más tarde?', 'Could it be a little later?']]]
  ], closing: ['De acuerdo. Le mando la dirección por mensaje.', "All right. I'll send you the address by message."] },

  { id: 'sofia-2', contact: 'sofia', title: 'Algo no funciona', goal: 'Report a problem', turns: [
    ['Hola, ¿todo bien en el piso?', 'Hello, is everything all right in the flat?', [['Hola, Sofía. Tengo un problema.', 'Hello, Sofía. I have a problem.'], ['No del todo. La calefacción no funciona.', "Not entirely. The heating doesn't work."]]],
    ['Vaya. ¿Desde cuándo?', 'Oh dear. Since when?', [['Desde ayer por la noche.', 'Since last night.'], ['Desde hace tres días.', 'For three days now.']]],
    ['¿Ha probado a reiniciar la caldera?', 'Have you tried restarting the boiler?', [['Sí, pero sigue sin funcionar.', "Yes, but it still doesn't work."], ['No sé cómo se hace.', "I don't know how to do it."]]],
    ['Entiendo. Puedo mandar a un técnico. ¿Cuándo está en casa?', 'I understand. I can send a technician. When are you home?', [['Mañana por la mañana estoy en casa.', "I'm home tomorrow morning."], ['Cualquier día después de las cinco.', 'Any day after five.']]],
    ['Perfecto, irá mañana a las diez.', 'Perfect, he will come tomorrow at ten.', [['Muchas gracias por la rapidez.', 'Thank you very much for being so quick.'], ['Genial. ¿Me avisa antes de venir?', 'Great. Will you let me know before he comes?']]]
  ], closing: ['Por supuesto. Cualquier cosa, me llama.', 'Of course. Anything at all, call me.'] },

  { id: 'ruiz-1', contact: 'ruiz', title: 'Pedir cita', goal: 'Book an appointment', turns: [
    ['Centro médico, buenos días. ¿En qué puedo ayudarle?', 'Medical centre, good morning. How can I help you?', [['Quisiera pedir una cita, por favor.', "I'd like to make an appointment, please."], ['Necesito ver a un médico esta semana.', 'I need to see a doctor this week.']]],
    ['¿Cuál es el motivo de la consulta?', 'What is the reason for the visit?', [['Me duele mucho la garganta.', 'My throat hurts a lot.'], ['Tengo fiebre desde el lunes.', "I've had a fever since Monday."]]],
    ['¿Ha tomado algún medicamento?', 'Have you taken any medication?', [['Solo paracetamol.', 'Only paracetamol.'], ['No, todavía nada.', 'No, nothing yet.']]],
    ['Tengo un hueco el jueves a las once. ¿Le va bien?', 'I have a slot on Thursday at eleven. Does that work for you?', [['Sí, el jueves me va bien.', 'Yes, Thursday works for me.'], ['¿No hay nada antes?', 'Is there nothing earlier?']]],
    ['Apuntado. ¿Me da su número de teléfono?', 'Noted. Can you give me your phone number?', [['Claro, es el mismo desde el que llamo.', "Sure, it's the same one I'm calling from."], ['Sí, un momento, lo busco.', "Yes, one moment, I'll look for it."]]]
  ], closing: ['Gracias. Nos vemos el jueves. Que se mejore.', 'Thank you. See you on Thursday. Get well soon.'] },

  { id: 'ruiz-2', contact: 'ruiz', title: 'Los resultados', goal: 'Understand your results', turns: [
    ['Hola, le llamo con sus resultados. ¿Tiene un momento?', "Hello, I'm calling with your results. Do you have a moment?", [['Sí, claro. Dígame.', 'Yes, of course. Go ahead.'], ['Sí. ¿Está todo bien?', 'Yes. Is everything all right?']]],
    ['Todo está bien, pero tiene el hierro un poco bajo.', 'Everything is fine, but your iron is a little low.', [['¿Es algo grave?', 'Is it something serious?'], ['¿Qué debo hacer?', 'What should I do?']]],
    ['No es grave. ¿Come carne, legumbres o verduras verdes?', "It's not serious. Do you eat meat, pulses or green vegetables?", [['Como muchas verduras, pero poca carne.', 'I eat lots of vegetables, but little meat.'], ['La verdad, no mucho.', 'Honestly, not much.']]],
    ['Le recomiendo más legumbres y un suplemento.', 'I recommend more pulses and a supplement.', [['¿Durante cuánto tiempo?', 'For how long?'], ['¿Necesito receta para eso?', 'Do I need a prescription for that?']]],
    ['Tres meses, y sin receta. Repetimos el análisis después.', "Three months, and no prescription. We'll repeat the test afterwards.", [['De acuerdo. ¿Pido cita ahora?', 'All right. Shall I book an appointment now?'], ['Entendido. Muchas gracias, doctora.', 'Understood. Thank you very much, doctor.']]]
  ], closing: ['Eso es todo. Cuídese mucho.', "That's all. Take good care of yourself."] }
];

window.TIPS = [
  ['“¿Dígame?” is how many Spaniards answer the phone — literally “tell me”.', 'Answering'],
  ['Use “tú” with friends and family, “usted” with strangers and professionals. Sofía and Dra. Ruiz expect “usted”.', 'Tú vs usted'],
  ['“Vale” means OK. You will hear it in almost every call with Diego.', 'Filler words'],
  ['Stuck? “¿Puede repetir, por favor?” buys you time and nobody minds.', 'Buying time'],
  ['Spanish questions rise at the end. Say “¿Y tú?” as if you really want to know.', 'Intonation'],
  ['“Me viene bien” = “that suits me”. Perfect for agreeing a time.', 'Scheduling'],
  ['Saying a phrase out loud, even badly, sticks far better than reading it.', 'Speak first']
];
