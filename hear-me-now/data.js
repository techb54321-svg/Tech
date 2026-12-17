/* Hear Me Now — languages, characters and call scripts.
 *
 * Every scene is a flat list of 13 strings:
 *   [line, replyA, replyB] × 4 turns, then the character's closing line.
 * A `guided` scene is [line, reply] × 5 turns, then the closing line: a first
 * real chat for a brand-new learner, one reply per turn.
 * Each language has two characters (one woman, one man) so the voice the
 * device offers can match the face; `swap` rewrites the few words that
 * change with the second character.
 * SCENES holds the English; each language holds the same shape in `s`
 * (and a romanisation in `r` for non-Latin scripts). `enx` overrides the
 * English for a few replies where a language says it slightly differently.
 * Placeholders: {name} learner, {char} character, {city} their city. */
window.SCENES = [
  { id: 'basics', emoji: '🌱', title: 'First words', guided: true, desc: '{char} calls to say hello. A first real chat: names, how are you, goodbye.', en: [
    "Hello! I'm {char}. What's your name?", "Hello! My name is {name}.", "Nice to meet you, {name}! How are you?", "Very well, thank you. And you?", "I'm well, thanks! Do you speak {lang}?", "A little. I'm learning.", "Very good! Shall we talk again tomorrow?", "Yes, gladly!", "Great! Goodbye, {name}!", "Goodbye, {char}!", "See you tomorrow!"] },
  { id: 'coffee', emoji: '☕', title: 'Order a coffee', desc: "You walk into {char}'s café in {city}. Order something.", en: [
    'Hello! What would you like?', 'A coffee with milk, please.', 'A tea, please.',
    'For here or to take away?', 'To take away, please.', 'For here, thank you.',
    'Would you like something to eat?', 'Yes, a croissant, please.', "No, thank you. That's all.",
    'OK. How would you like to pay?', 'By card, please.', 'In cash. Here you go.',
    'Perfect. Have a nice day!'] },
  { id: 'friend', emoji: '👋', title: 'Make a new friend', desc: '{char} just sat next to you on the train. Say hi.', en: [
    "Hello! I'm {char}. What's your name?", 'Hello, my name is {name}.', "I'm {name}. Nice to meet you.",
    'Nice to meet you! Where are you from?', "I'm from far away.", "I'm from a small town.",
    'And what brings you to {city}?', "I'm on holiday.", "I'm here for work.",
    'Great! Do you like the city?', 'Yes, I like it a lot.', 'Yes, the food is very good.',
    'This is my stop. See you soon!'] },
  { id: 'work', emoji: '💼', title: 'Introduce yourself at work', desc: 'First day on a new project with {char}. Break the ice.', en: [
    'Welcome to the team! How are you?', 'Very well, thank you. And you?', "Fine, thanks. It's my first day.",
    "What's your job on the project?", 'I work in design.', 'I work with customers.',
    'Do you have any questions?', 'Yes, what time is the meeting?', 'Not yet, thank you.',
    'Shall we have lunch together today?', 'Yes, with pleasure.', "I can't today. Tomorrow?",
    'Great. See you later!'] },
  { id: 'story', emoji: '🎉', title: 'Tell a fun story', desc: '{char} wants to hear about your weekend.', en: [
    'Hey! How was your weekend?', 'Very good, thank you.', 'Quiet. Nothing special.',
    'What did you do on Saturday?', 'I watched a film.', 'I had dinner with friends.',
    'And was it fun?', 'Yes, it was great.', 'Yes, we laughed a lot.',
    "What's the plan for next weekend?", "I don't know yet.", 'Maybe a trip to the beach.',
    'Sounds good. Talk soon!'] }
];

window.LANGS = [
  { code: 'es', tts: 'es-ES', flag: '🇪🇸', name: 'Spanish',
    chars: [
      { g: 'f', name: 'Sofía', city: 'Madrid', look: { skin: '#d7a27c', hair: '#2a1a14', style: 'long', top: '#f4e6d4', bg: ['#ffb36b', '#e0567a'] } },
      { g: 'm', name: 'Mateo', city: 'Madrid', look: { skin: '#c99472', hair: '#2a1a14', style: 'short', beard: true, top: '#2f4f6b', bg: ['#ffb36b', '#e0567a'] }, swap: [['Sofía', 'Mateo'], ['Encantada', 'Encantado']] }],
    s: {
      basics: ['¡Hola! Soy Sofía. ¿Cómo te llamas?', '¡Hola! Me llamo {name}.', '¡Encantada, {name}! ¿Cómo estás?', 'Muy bien, gracias. ¿Y tú?', '¡Bien, gracias! ¿Hablas español?', 'Un poco. Estoy aprendiendo.', '¡Muy bien! ¿Hablamos otra vez mañana?', '¡Sí, con mucho gusto!', '¡Genial! Adiós, {name}.', '¡Adiós, Sofía!', '¡Hasta mañana!'],
      coffee: ['¡Hola! ¿Qué te pongo?', 'Un café con leche, por favor.', 'Un té, por favor.', '¿Para tomar aquí o para llevar?', 'Para llevar, por favor.', 'Para tomar aquí, gracias.', '¿Quieres algo de comer?', 'Sí, un cruasán, por favor.', 'No, gracias. Eso es todo.', 'Vale. ¿Cómo quieres pagar?', 'Con tarjeta, por favor.', 'En efectivo. Aquí tienes.', 'Perfecto. ¡Que tengas un buen día!'],
      friend: ['¡Hola! Soy Sofía. ¿Cómo te llamas?', 'Hola, me llamo {name}.', 'Soy {name}. Mucho gusto.', '¡Encantada! ¿De dónde eres?', 'Soy de muy lejos.', 'Soy de un pueblo pequeño.', '¿Y qué te trae a Madrid?', 'Estoy de vacaciones.', 'Estoy aquí por trabajo.', '¡Qué bien! ¿Te gusta la ciudad?', 'Sí, me gusta mucho.', 'Sí, la comida es muy buena.', 'Esta es mi parada. ¡Hasta pronto!'],
      work: ['¡Te damos la bienvenida al equipo! ¿Cómo estás?', 'Muy bien, gracias. ¿Y tú?', 'Bien, gracias. Es mi primer día.', '¿Cuál es tu trabajo en el proyecto?', 'Trabajo en diseño.', 'Trabajo con clientes.', '¿Tienes alguna pregunta?', 'Sí, ¿a qué hora es la reunión?', 'Todavía no, gracias.', '¿Te apetece comer conmigo hoy?', 'Sí, con mucho gusto.', 'Hoy no puedo. ¿Mañana?', 'Genial. ¡Hasta luego!'],
      story: ['¡Ey! ¿Qué tal el fin de semana?', 'Muy bien, gracias.', 'Tranquilo. Nada especial.', '¿Qué hiciste el sábado?', 'Vi una película.', 'Cené con amigos.', '¿Y fue divertido?', 'Sí, fue genial.', 'Sí, nos reímos mucho.', '¿Qué plan tienes para el próximo fin de semana?', 'Todavía no lo sé.', 'Quizás una excursión a la playa.', 'Suena bien. ¡Hablamos pronto!']
    } },

  { code: 'fr', tts: 'fr-FR', flag: '🇫🇷', name: 'French',
    chars: [
      { g: 'f', name: 'Léa', city: 'Paris', look: { eye: '#6b5232', freckles: true, skin: '#f0c9a8', hair: '#8a5a2b', style: 'bob', top: '#27386b', bg: ['#8fb8ff', '#5b4bd6'] } },
      { g: 'm', name: 'Hugo', city: 'Paris', look: { eye: '#5b6e4a', beard: 'stubble', skin: '#eec4a2', hair: '#5a3a1e', style: 'short', top: '#e8e2d2', bg: ['#8fb8ff', '#5b4bd6'] }, swap: [['Léa', 'Hugo'], ['Enchantée', 'Enchanté']] }],
    enx: { basics: { 6: "Very good! Talk again tomorrow?" }, friend: { 2: "I'm {name}. What a pleasure!" } },
    s: {
      basics: ['Salut ! Je suis Léa. Comment tu t’appelles ?', 'Salut ! Je m’appelle {name}.', 'Enchantée, {name} ! Comment ça va ?', 'Très bien, merci. Et toi ?', 'Ça va bien, merci ! Tu parles français ?', 'Un peu. J’apprends.', 'Très bien ! On se reparle demain ?', 'Oui, avec plaisir !', 'Super ! Au revoir, {name} !', 'Au revoir, Léa !', 'À demain !'],
      coffee: ['Bonjour ! Qu’est-ce que je vous sers ?', 'Un café au lait, s’il vous plaît.', 'Un thé, s’il vous plaît.', 'Sur place ou à emporter ?', 'À emporter, s’il vous plaît.', 'Sur place, merci.', 'Vous voulez manger quelque chose ?', 'Oui, un croissant, s’il vous plaît.', 'Non, merci. C’est tout.', 'Très bien. Vous payez comment ?', 'Par carte, s’il vous plaît.', 'En espèces. Voilà.', 'Parfait. Bonne journée !'],
      friend: ['Salut ! Moi, c’est Léa. Tu t’appelles comment ?', 'Salut, je m’appelle {name}.', 'Moi, c’est {name}. Quel plaisir !', 'Enchantée ! Tu viens d’où ?', 'Je viens de très loin.', 'Je viens d’une petite ville.', 'Et qu’est-ce qui t’amène à Paris ?', 'Je suis en vacances.', 'Je suis ici pour le travail.', 'Super ! Tu aimes la ville ?', 'Oui, je l’aime beaucoup.', 'Oui, la cuisine est très bonne.', 'C’est mon arrêt. À bientôt !'],
      work: ['Bienvenue dans l’équipe ! Comment ça va ?', 'Très bien, merci. Et toi ?', 'Ça va, merci. C’est mon premier jour.', 'Quel est ton rôle dans le projet ?', 'Je travaille dans le design.', 'Je travaille avec les clients.', 'Tu as des questions ?', 'Oui, la réunion est à quelle heure ?', 'Pas encore, merci.', 'On déjeune ensemble aujourd’hui ?', 'Oui, avec plaisir.', 'Aujourd’hui, je ne peux pas. Demain ?', 'Super. À plus tard !'],
      story: ['Coucou ! C’était comment, ton week-end ?', 'Très bien, merci.', 'Tranquille. Rien de spécial.', 'Tu as fait quoi samedi ?', 'J’ai regardé un film.', 'J’ai dîné avec des amis.', 'Et c’était sympa ?', 'Oui, c’était génial.', 'Oui, on a beaucoup ri.', 'C’est quoi le programme pour le week-end prochain ?', 'Je ne sais pas encore.', 'Peut-être une sortie à la plage.', 'Ça a l’air bien. À très vite !']
    } },

  { code: 'ja', tts: 'ja-JP', flag: '🇯🇵', name: 'Japanese',
    chars: [
      { g: 'f', name: 'Yuki', city: 'Tokyo', look: { eye: '#2e1d14', skin: '#f3d2b3', hair: '#15131a', style: 'bob', top: '#e9e4f5', bg: ['#ffc2d9', '#8b6cf0'] } },
      { g: 'm', name: 'Haruto', city: 'Tokyo', look: { eye: '#2e1d14', skin: '#f0cfae', hair: '#15131a', style: 'short', glasses: true, top: '#2b3350', bg: ['#ffc2d9', '#8b6cf0'] }, swap: [['ゆき', 'はると'], ['Yuki', 'Haruto']] }],
    enx: { basics: { 1: "Hello! I'm {name}.", 3: "Yes, I'm well. Thank you. And you, {char}?", 4: "I'm well! Do you speak Japanese?", 5: "Just a little. I'm studying it now.", 6: "That's great! Shall we talk again tomorrow?", 7: "Yes, definitely!" }, coffee: { 8: "No, I'm fine. That's all." }, work: { 1: "I'm well. And you, {char}?", 2: "I'm well. Today is my first day.", 4: "I'm in charge of design.", 5: "I look after customers.", 11: 'Today is a bit difficult… How about tomorrow?' }, story: { 11: "Maybe I'll go to the sea." } },
    s: {
      basics: ['こんにちは！ゆきです。お名前は？', 'こんにちは！{name}です。', 'はじめまして、{name}さん！お元気ですか？', 'はい、元気です。ありがとう。ゆきさんは？', '元気です！日本語を話しますか？', '少しだけ。今、勉強しています。', 'すごいですね！また明日話しましょうか？', 'はい、ぜひ！', 'よかった！さようなら、{name}さん！', 'さようなら、ゆきさん！', 'また明日！'],
      coffee: ['いらっしゃいませ！ご注文は？', 'カフェオレをください。', '紅茶をください。', '店内ですか、お持ち帰りですか？', '持ち帰りでお願いします。', '店内で。ありがとうございます。', '何か食べ物はいかがですか？', 'はい、クロワッサンをください。', 'いいえ、大丈夫です。以上です。', 'かしこまりました。お支払いはどうされますか？', 'カードでお願いします。', '現金で。はい、どうぞ。', 'ありがとうございます。よい一日を！'],
      friend: ['こんにちは！ゆきです。お名前は？', 'こんにちは、{name}といいます。', '{name}です。よろしくお願いします。', 'よろしくお願いします！どちらからですか？', '遠いところから来ました。', '小さな町から来ました。', '東京へは何をしに来たんですか？', '休暇で来ました。', '仕事で来ました。', 'いいですね！この街は好きですか？', 'はい、大好きです。', 'はい、食べ物がとてもおいしいです。', 'ここで降ります。またね！'],
      work: ['チームへようこそ！元気ですか？', 'はい、元気です。ゆきさんは？', '元気です。今日が初日です。', 'プロジェクトでの担当は何ですか？', 'デザインを担当しています。', 'お客様対応を担当しています。', '何か質問はありますか？', 'はい、会議は何時ですか？', 'まだありません。ありがとうございます。', '今日、一緒にお昼を食べませんか？', 'はい、喜んで。', '今日はちょっと…。明日はどうですか？', 'よかった。また後で！'],
      story: ['ねえ、週末はどうだった？', 'とてもよかったです。', '静かでした。特に何もありません。', '土曜日は何をしたの？', '映画を見ました。', '友達と晩ごはんを食べました。', '楽しかった？', 'はい、最高でした。', 'はい、たくさん笑いました。', '来週末の予定は？', 'まだ分かりません。', 'たぶん海に行きます。', 'いいね。また話そうね！']
    },
    r: {
      basics: ['Konnichiwa! Yuki desu. O-namae wa?', 'Konnichiwa! {name} desu.', 'Hajimemashite, {name}-san! O-genki desu ka?', 'Hai, genki desu. Arigatō. Yuki-san wa?', 'Genki desu! Nihongo o hanashimasu ka?', 'Sukoshi dake. Ima, benkyō shite imasu.', 'Sugoi desu ne! Mata ashita hanashimashō ka?', 'Hai, zehi!', 'Yokatta! Sayōnara, {name}-san!', 'Sayōnara, Yuki-san!', 'Mata ashita!'],
      coffee: ['Irasshaimase! Go-chūmon wa?', 'Kafe ore o kudasai.', 'Kōcha o kudasai.', 'Tennai desu ka, o-mochikaeri desu ka?', 'Mochikaeri de onegai shimasu.', 'Tennai de. Arigatō gozaimasu.', 'Nanika tabemono wa ikaga desu ka?', 'Hai, kurowassan o kudasai.', 'Iie, daijōbu desu. Ijō desu.', 'Kashikomarimashita. O-shiharai wa dō saremasu ka?', 'Kādo de onegai shimasu.', 'Genkin de. Hai, dōzo.', 'Arigatō gozaimasu. Yoi ichinichi o!'],
      friend: ['Konnichiwa! Yuki desu. O-namae wa?', 'Konnichiwa, {name} to iimasu.', '{name} desu. Yoroshiku onegai shimasu.', 'Yoroshiku onegai shimasu! Dochira kara desu ka?', 'Tōi tokoro kara kimashita.', 'Chiisana machi kara kimashita.', 'Tōkyō e wa nani o shi ni kitan desu ka?', 'Kyūka de kimashita.', 'Shigoto de kimashita.', 'Ii desu ne! Kono machi wa suki desu ka?', 'Hai, daisuki desu.', 'Hai, tabemono ga totemo oishii desu.', 'Koko de orimasu. Mata ne!'],
      work: ['Chīmu e yōkoso! Genki desu ka?', 'Hai, genki desu. Yuki-san wa?', 'Genki desu. Kyō ga shonichi desu.', 'Purojekuto de no tantō wa nan desu ka?', 'Dezain o tantō shite imasu.', 'O-kyaku-sama taiō o tantō shite imasu.', 'Nanika shitsumon wa arimasu ka?', 'Hai, kaigi wa nanji desu ka?', 'Mada arimasen. Arigatō gozaimasu.', 'Kyō, issho ni o-hiru o tabemasen ka?', 'Hai, yorokonde.', 'Kyō wa chotto… Ashita wa dō desu ka?', 'Yokatta. Mata ato de!'],
      story: ['Nē, shūmatsu wa dō datta?', 'Totemo yokatta desu.', 'Shizuka deshita. Toku ni nani mo arimasen.', 'Doyōbi wa nani o shita no?', 'Eiga o mimashita.', 'Tomodachi to bangohan o tabemashita.', 'Tanoshikatta?', 'Hai, saikō deshita.', 'Hai, takusan waraimashita.', 'Raishūmatsu no yotei wa?', 'Mada wakarimasen.', 'Tabun umi ni ikimasu.', 'Ii ne. Mata hanasō ne!']
    } },

  { code: 'it', tts: 'it-IT', flag: '🇮🇹', name: 'Italian',
    chars: [
      { g: 'f', name: 'Giulia', city: 'Rome', look: { skin: '#e2b08a', hair: '#3b2416', style: 'long', top: '#c23b3b', bg: ['#ffd27a', '#e86f4f'] } },
      { g: 'm', name: 'Marco', city: 'Rome', look: { skin: '#dba981', hair: '#2e1c12', style: 'short', beard: 'stubble', top: '#2e5d46', bg: ['#ffd27a', '#e86f4f'] }, swap: [['Giulia', 'Marco']] }],
    s: {
      basics: ['Ciao! Sono Giulia. Come ti chiami?', 'Ciao! Mi chiamo {name}.', 'Piacere, {name}! Come stai?', 'Molto bene, grazie. E tu?', 'Bene, grazie! Parli italiano?', 'Un po’. Sto imparando.', 'Molto bene! Ci sentiamo domani?', 'Sì, volentieri!', 'Perfetto! Arrivederci, {name}!', 'Arrivederci, Giulia!', 'A domani!'],
      coffee: ['Ciao! Cosa ti porto?', 'Un caffellatte, per favore.', 'Un tè, per favore.', 'Da bere qui o da portare via?', 'Da portare via, per favore.', 'Qui, grazie.', 'Vuoi qualcosa da mangiare?', 'Sì, un cornetto, per favore.', 'No, grazie. È tutto.', 'Va bene. Come vuoi pagare?', 'Con la carta, per favore.', 'In contanti. Ecco.', 'Perfetto. Buona giornata!'],
      friend: ['Ciao! Sono Giulia. Come ti chiami?', 'Ciao, mi chiamo {name}.', 'Sono {name}. Piacere.', 'Piacere! Di dove sei?', 'Vengo da molto lontano.', 'Vengo da una piccola città.', 'E cosa ti porta a Roma?', 'Sono in vacanza.', 'Sono qui per lavoro.', 'Che bello! Ti piace la città?', 'Sì, mi piace molto.', 'Sì, il cibo è molto buono.', 'Questa è la mia fermata. A presto!'],
      work: ['Ti do il benvenuto nel team! Come stai?', 'Molto bene, grazie. E tu?', 'Bene, grazie. È il mio primo giorno.', 'Qual è il tuo ruolo nel progetto?', 'Lavoro nel design.', 'Lavoro con i clienti.', 'Hai qualche domanda?', 'Sì, a che ora è la riunione?', 'Non ancora, grazie.', 'Pranziamo insieme oggi?', 'Sì, con piacere.', 'Oggi non posso. Domani?', 'Ottimo. A dopo!'],
      story: ['Ehi! Com’è andato il fine settimana?', 'Molto bene, grazie.', 'Tranquillo. Niente di speciale.', 'Cosa hai fatto sabato?', 'Ho visto un film.', 'Ho cenato con amici.', 'Ed è stato divertente?', 'Sì, è stato bellissimo.', 'Sì, abbiamo riso molto.', 'Che programmi hai per il prossimo fine settimana?', 'Non lo so ancora.', 'Forse una gita al mare.', 'Che bello. A presto!']
    } },

  { code: 'de', tts: 'de-DE', flag: '🇩🇪', name: 'German',
    chars: [
      { g: 'm', name: 'Lukas', city: 'Berlin', look: { eye: '#5f7a8c', skin: '#f1cdb0', hair: '#b98f4a', style: 'short', glasses: true, top: '#2f4f4a', bg: ['#9be0c9', '#2f7fa6'] } },
      { g: 'f', name: 'Lena', city: 'Berlin', look: { eye: '#4f7aa6', skin: '#f3d0b5', hair: '#d9b45f', style: 'bob', top: '#7a3f6b', bg: ['#9be0c9', '#2f7fa6'] }, swap: [['Lukas', 'Lena']] }],
    enx: { basics: { 5: "A little. I'm learning it right now." } },
    s: {
      basics: ['Hallo! Ich bin Lukas. Wie heißt du?', 'Hallo! Ich heiße {name}.', 'Freut mich, {name}! Wie geht’s dir?', 'Sehr gut, danke. Und dir?', 'Gut, danke! Sprichst du Deutsch?', 'Ein bisschen. Ich lerne es gerade.', 'Sehr gut! Sollen wir morgen wieder sprechen?', 'Ja, gern!', 'Super! Tschüss, {name}!', 'Tschüss, Lukas!', 'Bis morgen!'],
      coffee: ['Hallo! Was darf es sein?', 'Einen Milchkaffee, bitte.', 'Einen Tee, bitte.', 'Zum Hiertrinken oder zum Mitnehmen?', 'Zum Mitnehmen, bitte.', 'Für hier, danke.', 'Möchtest du etwas essen?', 'Ja, ein Croissant, bitte.', 'Nein, danke. Das ist alles.', 'Alles klar. Wie möchtest du zahlen?', 'Mit Karte, bitte.', 'Bar. Bitte schön.', 'Perfekt. Schönen Tag noch!'],
      friend: ['Hallo! Ich bin Lukas. Wie heißt du?', 'Hallo, ich heiße {name}.', 'Ich bin {name}. Freut mich.', 'Freut mich! Woher kommst du?', 'Ich komme von weit her.', 'Ich komme aus einer kleinen Stadt.', 'Und was führt dich nach Berlin?', 'Ich mache Urlaub.', 'Ich bin beruflich hier.', 'Super! Gefällt dir die Stadt?', 'Ja, sie gefällt mir sehr.', 'Ja, das Essen ist sehr gut.', 'Das ist meine Haltestelle. Bis bald!'],
      work: ['Willkommen im Team! Wie geht es dir?', 'Sehr gut, danke. Und dir?', 'Gut, danke. Es ist mein erster Tag.', 'Was ist deine Aufgabe im Projekt?', 'Ich arbeite im Design.', 'Ich arbeite mit Kunden.', 'Hast du Fragen?', 'Ja, um wie viel Uhr ist das Meeting?', 'Noch nicht, danke.', 'Wollen wir heute zusammen Mittag essen?', 'Ja, sehr gern.', 'Heute kann ich nicht. Morgen?', 'Super. Bis später!'],
      story: ['Hey! Wie war dein Wochenende?', 'Sehr gut, danke.', 'Ruhig. Nichts Besonderes.', 'Was hast du am Samstag gemacht?', 'Ich habe einen Film gesehen.', 'Ich habe mit Freunden zu Abend gegessen.', 'Und war es lustig?', 'Ja, es war toll.', 'Ja, wir haben viel gelacht.', 'Was hast du nächstes Wochenende vor?', 'Ich weiß es noch nicht.', 'Vielleicht ein Ausflug an den Strand.', 'Klingt gut. Bis bald!']
    } },

  { code: 'hi', tts: 'hi-IN', flag: '🇮🇳', name: 'Hindi',
    chars: [
      { g: 'f', name: 'Priya', city: 'Delhi', look: { skin: '#b9794f', hair: '#17100d', style: 'long', bindi: true, top: '#d6457a', bg: ['#ffcf6b', '#e2632f'] } },
      { g: 'm', name: 'Arjun', city: 'Delhi', look: { skin: '#a96d45', hair: '#17100d', style: 'short', beard: true, top: '#27496d', bg: ['#ffcf6b', '#e2632f'] }, swap: [['प्रिया', 'अर्जुन'], ['Priya', 'Arjun']] }],
    enx: { basics: { 2: "Nice to meet you, {name}! All well?", 3: "Yes, all well, thank you. And you?", 4: "I'm well too, thank you! Do you know Hindi?", 5: "A little. I've just started learning.", 7: "Yes, of course!" }, work: { 4: 'My job is design.', 5: 'My job is with customers.', 10: 'Yes, of course.', 11: "Today won't work. Tomorrow?" } },
    s: {
      basics: ['नमस्ते! मैं प्रिया हूँ। आपका नाम क्या है?', 'नमस्ते! मेरा नाम {name} है।', 'आपसे मिलकर ख़ुशी हुई, {name}! सब ठीक है?', 'हाँ, सब ठीक है, धन्यवाद। और आप?', 'मैं भी ठीक हूँ, धन्यवाद! आपको हिंदी आती है?', 'थोड़ी-थोड़ी। मैंने अभी सीखना शुरू किया है।', 'बहुत अच्छा! कल फिर बात करें?', 'हाँ, ज़रूर!', 'बढ़िया! अलविदा, {name}!', 'अलविदा, प्रिया!', 'कल मिलते हैं!'],
      coffee: ['नमस्ते! आपको क्या चाहिए?', 'एक दूध वाली कॉफ़ी, कृपया।', 'एक चाय, कृपया।', 'यहाँ के लिए या ले जाने के लिए?', 'ले जाने के लिए, कृपया।', 'यहाँ के लिए, धन्यवाद।', 'कुछ खाने के लिए चाहिए?', 'हाँ, एक क्रोसों, कृपया।', 'नहीं, धन्यवाद। बस इतना ही।', 'ठीक है। भुगतान कैसे होगा?', 'कार्ड से, कृपया।', 'नकद। यह लीजिए।', 'बहुत बढ़िया। आपका दिन शुभ हो!'],
      friend: ['नमस्ते! मैं प्रिया हूँ। आपका नाम क्या है?', 'नमस्ते, मेरा नाम {name} है।', 'मैं {name} हूँ। आपसे मिलकर खुशी हुई।', 'आपसे मिलकर खुशी हुई! आप कहाँ से हैं?', 'मैं बहुत दूर से हूँ।', 'मैं एक छोटे शहर से हूँ।', 'और दिल्ली में आपका आना कैसे हुआ?', 'मैं छुट्टी पर हूँ।', 'मैं यहाँ काम के लिए हूँ।', 'बढ़िया! क्या आपको शहर पसंद है?', 'हाँ, मुझे बहुत पसंद है।', 'हाँ, खाना बहुत अच्छा है।', 'यह मेरा स्टेशन है। फिर मिलेंगे!'],
      work: ['टीम में आपका स्वागत है! क्या हाल है?', 'बहुत बढ़िया, धन्यवाद। और आप?', 'ठीक हूँ, धन्यवाद। आज मेरा पहला दिन है।', 'प्रोजेक्ट में आपका काम क्या है?', 'मेरा काम डिज़ाइन है।', 'मेरा काम ग्राहकों के साथ है।', 'क्या आपके कोई सवाल हैं?', 'हाँ, मीटिंग कितने बजे है?', 'अभी नहीं, धन्यवाद।', 'आज साथ में लंच करें?', 'हाँ, ज़रूर।', 'आज नहीं हो पाएगा। कल?', 'बढ़िया। बाद में मिलते हैं!'],
      story: ['अरे! आपका वीकेंड कैसा रहा?', 'बहुत अच्छा, धन्यवाद।', 'शांत। कुछ ख़ास नहीं।', 'शनिवार को आपने क्या किया?', 'मैंने एक फ़िल्म देखी।', 'मैंने दोस्तों के साथ खाना खाया।', 'और क्या मज़ा आया?', 'हाँ, बहुत बढ़िया था।', 'हाँ, हम बहुत हँसे।', 'अगले वीकेंड का क्या प्लान है?', 'अभी पता नहीं।', 'शायद समुद्र तट की सैर।', 'अच्छा लगा। जल्दी बात करते हैं!']
    },
    r: {
      basics: ['Namaste! Main Priya hoon. Aapka naam kya hai?', 'Namaste! Mera naam {name} hai.', 'Aapse milkar khushi hui, {name}! Sab theek hai?', 'Haan, sab theek hai, dhanyavaad. Aur aap?', 'Main bhi theek hoon, dhanyavaad! Aapko Hindi aati hai?', 'Thodi-thodi. Maine abhi seekhna shuru kiya hai.', 'Bahut achchha! Kal phir baat karein?', 'Haan, zaroor!', 'Badhiya! Alvida, {name}!', 'Alvida, Priya!', 'Kal milte hain!'],
      coffee: ['Namaste! Aapko kya chahiye?', 'Ek doodh wali coffee, kripya.', 'Ek chai, kripya.', 'Yahan ke liye ya le jaane ke liye?', 'Le jaane ke liye, kripya.', 'Yahan ke liye, dhanyavaad.', 'Kuch khaane ke liye chahiye?', 'Haan, ek croissant, kripya.', 'Nahin, dhanyavaad. Bas itna hi.', 'Theek hai. Bhugtaan kaise hoga?', 'Card se, kripya.', 'Nakad. Yeh lijiye.', 'Bahut badhiya. Aapka din shubh ho!'],
      friend: ['Namaste! Main Priya hoon. Aapka naam kya hai?', 'Namaste, mera naam {name} hai.', 'Main {name} hoon. Aapse milkar khushi hui.', 'Aapse milkar khushi hui! Aap kahan se hain?', 'Main bahut door se hoon.', 'Main ek chhote shahar se hoon.', 'Aur Dilli mein aapka aana kaise hua?', 'Main chhutti par hoon.', 'Main yahan kaam ke liye hoon.', 'Badhiya! Kya aapko shahar pasand hai?', 'Haan, mujhe bahut pasand hai.', 'Haan, khaana bahut achchha hai.', 'Yeh mera station hai. Phir milenge!'],
      work: ['Team mein aapka swagat hai! Kya haal hai?', 'Bahut badhiya, dhanyavaad. Aur aap?', 'Theek hoon, dhanyavaad. Aaj mera pehla din hai.', 'Project mein aapka kaam kya hai?', 'Mera kaam design hai.', 'Mera kaam grahakon ke saath hai.', 'Kya aapke koi sawaal hain?', 'Haan, meeting kitne baje hai?', 'Abhi nahin, dhanyavaad.', 'Aaj saath mein lunch karein?', 'Haan, zaroor.', 'Aaj nahin ho paayega. Kal?', 'Badhiya. Baad mein milte hain!'],
      story: ['Are! Aapka weekend kaisa raha?', 'Bahut achchha, dhanyavaad.', 'Shaant. Kuch khaas nahin.', 'Shanivaar ko aapne kya kiya?', 'Maine ek film dekhi.', 'Maine doston ke saath khaana khaya.', 'Aur kya maza aaya?', 'Haan, bahut badhiya tha.', 'Haan, hum bahut hanse.', 'Agle weekend ka kya plan hai?', 'Abhi pata nahin.', 'Shaayad samudra tat ki sair.', 'Achchha laga. Jaldi baat karte hain!']
    } },

  { code: 'pt', tts: 'pt-PT', flag: '🇵🇹', name: 'Portuguese',
    chars: [
      { g: 'm', name: 'Rafael', city: 'Lisbon', look: { skin: '#c98f66', hair: '#2b1b12', style: 'short', beard: 'stubble', top: '#f2efe6', bg: ['#7fd6e8', '#2c62c9'] } },
      { g: 'f', name: 'Inês', city: 'Lisbon', look: { skin: '#d09a72', hair: '#3a2417', style: 'long', top: '#e9c46a', bg: ['#7fd6e8', '#2c62c9'] }, swap: [['o Rafael', 'a Inês'], ['Rafael', 'Inês']] }],
    enx: { basics: { 3: "Very well. And you?", 4: "I'm well too! Do you speak Portuguese?" }, coffee: { 5: 'For here, please.', 8: "No, that's all." }, work: { 1: 'Very well. And you?', 2: "All good. It's my first day.", 8: 'Not yet.' }, story: { 1: 'It was very good.' } },
    s: {
      basics: ['Olá! Sou o Rafael. Como te chamas?', 'Olá! Chamo-me {name}.', 'Muito prazer, {name}! Como estás?', 'Muito bem. E tu?', 'Também estou bem! Falas português?', 'Um pouco. Estou a aprender.', 'Muito bem! Falamos outra vez amanhã?', 'Sim, com muito gosto!', 'Ótimo! Adeus, {name}!', 'Adeus, Rafael!', 'Até amanhã!'],
      coffee: ['Olá! O que vai ser?', 'Um café com leite, por favor.', 'Um chá, por favor.', 'É para tomar aqui ou para levar?', 'Para levar, por favor.', 'Para tomar aqui, por favor.', 'Quer comer alguma coisa?', 'Sim, um croissant, por favor.', 'Não, é só isso.', 'Muito bem. Como quer pagar?', 'Com cartão, por favor.', 'Em dinheiro. Aqui tem.', 'Perfeito. Tenha um bom dia!'],
      friend: ['Olá! Eu sou o Rafael. Como te chamas?', 'Olá, chamo-me {name}.', 'Eu sou {name}. Muito prazer.', 'Muito prazer! De onde és?', 'Sou de muito longe.', 'Sou de uma cidade pequena.', 'E o que te traz a Lisboa?', 'Estou de férias.', 'Estou cá em trabalho.', 'Que bom! Gostas da cidade?', 'Sim, gosto muito.', 'Sim, a comida é muito boa.', 'Esta é a minha paragem. Até breve!'],
      work: ['Damos-te as boas-vindas à equipa! Como estás?', 'Muito bem. E tu?', 'Tudo bem. É o meu primeiro dia.', 'Qual é o teu trabalho no projeto?', 'Trabalho em design.', 'Trabalho com clientes.', 'Tens alguma pergunta?', 'Sim, a que horas é a reunião?', 'Ainda não.', 'Almoçamos juntos hoje?', 'Sim, com muito gosto.', 'Hoje não posso. Amanhã?', 'Ótimo. Até logo!'],
      story: ['Olá! Como foi o fim de semana?', 'Foi muito bom.', 'Tranquilo. Nada de especial.', 'O que fizeste no sábado?', 'Vi um filme.', 'Jantei com amigos.', 'E foi divertido?', 'Sim, foi ótimo.', 'Sim, rimo-nos muito.', 'Qual é o plano para o próximo fim de semana?', 'Ainda não sei.', 'Talvez um passeio até à praia.', 'Parece-me bem. Falamos em breve!']
    } },

  { code: 'ar', tts: 'ar-EG', flag: '🇪🇬', name: 'Arabic', rtl: true,
    chars: [
      { g: 'm', name: 'Omar', city: 'Cairo', look: { skin: '#c08a5c', hair: '#14100e', style: 'short', beard: true, top: '#1f6f6b', bg: ['#f6d58a', '#c9713a'] } },
      { g: 'f', name: 'Layla', city: 'Cairo', look: { skin: '#c99468', hair: '#1a1210', style: 'long', top: '#7b3f61', bg: ['#f6d58a', '#c9713a'] }, swap: [['عمر', 'ليلى'], ['Omar', 'Layla'], ['تفضل.', 'تفضلي.'], ['Tafaddal.', 'Tafaddali.'], ['in fadlak', 'in fadlik'], ['Wa anta?', 'Wa anti?']] }],
    enx: { basics: { 2: "Nice to meet you, {name}! How are things?", 4: "I'm well, thank God! And Arabic? Is it hard?", 5: "Yes, a little. I'm learning now." }, story: { 11: 'Maybe a trip to the sea.' } },
    s: {
      basics: ['مرحباً! أنا عمر. ما اسمك؟', 'مرحباً! اسمي {name}.', 'تشرفنا يا {name}! كيف الحال؟', 'بخير، شكراً. وأنت؟', 'أنا بخير، الحمد لله! والعربية؟ صعبة؟', 'نعم، قليلاً. أنا أتعلم الآن.', 'ممتاز! نتكلم مرة أخرى غداً؟', 'نعم، بكل سرور!', 'رائع! مع السلامة يا {name}!', 'مع السلامة يا عمر!', 'إلى اللقاء غداً!'],
      coffee: ['أهلاً وسهلاً! ما طلبك؟', 'قهوة بالحليب، من فضلك.', 'شاي، من فضلك.', 'هنا أم سفري؟', 'سفري، من فضلك.', 'هنا، شكراً.', 'هل من شيء للأكل؟', 'نعم، كرواسون، من فضلك.', 'لا، شكراً. هذا كل شيء.', 'تمام. كيف الدفع؟', 'بالبطاقة، من فضلك.', 'نقداً. تفضل.', 'ممتاز. يوماً سعيداً!'],
      friend: ['مرحباً! أنا عمر. ما اسمك؟', 'مرحباً، اسمي {name}.', 'أنا {name}. تشرفنا.', 'تشرفنا! من أين أنت؟', 'أنا من مكان بعيد.', 'أنا من مدينة صغيرة.', 'وما سبب الزيارة إلى القاهرة؟', 'أنا في إجازة.', 'أنا هنا للعمل.', 'جميل! وهل المدينة تعجبك؟', 'نعم، تعجبني كثيراً.', 'نعم، الأكل لذيذ جداً.', 'هذه محطتي. إلى اللقاء قريباً!'],
      work: ['أهلاً بك في الفريق! كيف الحال؟', 'بخير جداً، شكراً. وأنت؟', 'بخير، شكراً. هذا أول يوم لي.', 'ما هو عملك في المشروع؟', 'أعمل في التصميم.', 'أعمل مع العملاء.', 'هل عندك أسئلة؟', 'نعم، متى الاجتماع؟', 'ليس بعد، شكراً.', 'ما رأيك في الغداء معاً اليوم؟', 'نعم، بكل سرور.', 'اليوم لا أستطيع. غداً؟', 'ممتاز. أراك لاحقاً!'],
      story: ['أهلاً! كيف كانت عطلة نهاية الأسبوع؟', 'جيدة جداً، شكراً.', 'هادئة. لا شيء مميز.', 'ماذا فعلت يوم السبت؟', 'شاهدت فيلماً.', 'تعشيت مع أصدقاء.', 'وهل كان ممتعاً؟', 'نعم، كان رائعاً.', 'نعم، ضحكنا كثيراً.', 'وما خطة عطلة الأسبوع القادم؟', 'لا أعرف بعد.', 'ربما رحلة إلى البحر.', 'جميل. نتحدث قريباً!']
    },
    r: {
      basics: ['Marhaban! Ana Omar. Ma ismuk?', 'Marhaban! Ismi {name}.', 'Tasharrafna ya {name}! Kayf al-hal?', 'Bikhayr, shukran. Wa anta?', 'Ana bikhayr, al-hamdu lillah! Wa al-‘arabiyya? Sa‘ba?', 'Na‘am, qalilan. Ana ata‘allam al-an.', 'Mumtaz! Natakallam marra ukhra ghadan?', 'Na‘am, bi-kull surur!', 'Ra’i‘! Ma‘a as-salama ya {name}!', 'Ma‘a as-salama ya Omar!', 'Ila al-liqa’ ghadan!'],
      coffee: ['Ahlan wa sahlan! Ma talabuk?', 'Qahwa bil-halib, min fadlak.', 'Shay, min fadlak.', 'Huna am safari?', 'Safari, min fadlak.', 'Huna, shukran.', 'Hal min shay’ lil-akl?', 'Na‘am, croissant, min fadlak.', 'La, shukran. Hadha kull shay’.', 'Tamam. Kayfa ad-daf‘?', 'Bil-bitaqa, min fadlak.', 'Naqdan. Tafaddal.', 'Mumtaz. Yawman sa‘idan!'],
      friend: ['Marhaban! Ana Omar. Ma ismuk?', 'Marhaban, ismi {name}.', 'Ana {name}. Tasharrafna.', 'Tasharrafna! Min ayna anta / anti?', 'Ana min makan ba‘id.', 'Ana min madina saghira.', 'Wa ma sabab az-ziyara ila al-Qahira?', 'Ana fi ijaza.', 'Ana huna lil-‘amal.', 'Jamil! Wa hal al-madina tu‘jibuk?', 'Na‘am, tu‘jibuni kathiran.', 'Na‘am, al-akl ladhidh jiddan.', 'Hadhihi mahattati. Ila al-liqa’ qariban!'],
      work: ['Ahlan bik fi al-fariq! Kayfa al-hal?', 'Bi-khayr jiddan, shukran. Wa anta?', 'Bi-khayr, shukran. Hadha awwal yawm li.', 'Ma huwa ‘amaluk fi al-mashru‘?', 'A‘mal fi at-tasmim.', 'A‘mal ma‘a al-‘umala’.', 'Hal ‘indak as’ila?', 'Na‘am, mata al-ijtima‘?', 'Laysa ba‘d, shukran.', 'Ma ra’yuk fi al-ghada’ ma‘an al-yawm?', 'Na‘am, bi-kull surur.', 'Al-yawm la astati‘. Ghadan?', 'Mumtaz. Araka lahiqan!'],
      story: ['Ahlan! Kayfa kanat ‘utlat nihayat al-usbu‘?', 'Jayyida jiddan, shukran.', 'Hadi’a. La shay’ mumayyaz.', 'Madha fa‘alta yawm as-sabt?', 'Shahadtu filman.', 'Ta‘ashshaytu ma‘a asdiqa’.', 'Wa hal kana mumti‘an?', 'Na‘am, kana ra’i‘an.', 'Na‘am, dahikna kathiran.', 'Wa ma khuttat ‘utlat al-usbu‘ al-qadim?', 'La a‘rif ba‘d.', 'Rubbama rihla ila al-bahr.', 'Jamil. Natahaddath qariban!']
    } },

  { code: 'sv', tts: 'sv-SE', flag: '🇸🇪', name: 'Swedish',
    chars: [
      { g: 'f', name: 'Elsa', city: 'Stockholm', look: { eye: '#4a7fb5', freckles: true, skin: '#f6d6bd', hair: '#e2bf62', style: 'long', top: '#3d6fb0', bg: ['#bfe6ff', '#4f8fe0'] } },
      { g: 'm', name: 'Oscar', city: 'Stockholm', look: { eye: '#5a87a8', beard: 'stubble', skin: '#f4d2b8', hair: '#d2ad55', style: 'short', top: '#2f4f4a', bg: ['#bfe6ff', '#4f8fe0'] }, swap: [['Elsa', 'Oscar']] }],
    s: {
      basics: ['Hej! Jag heter Elsa. Vad heter du?', 'Hej! Jag heter {name}.', 'Trevligt att träffas, {name}! Hur mår du?', 'Mycket bra, tack. Och du?', 'Jag mår bra, tack! Pratar du svenska?', 'Lite grann. Jag lär mig.', 'Vad bra! Ska vi prata igen i morgon?', 'Ja, gärna!', 'Toppen! Hej då, {name}!', 'Hej då, Elsa!', 'Vi hörs i morgon!'],
      coffee: ['Hej! Vad får det lov att vara?', 'En kaffe med mjölk, tack.', 'En kopp te, tack.', 'Här eller ta med?', 'Ta med, tack.', 'Här, tack.', 'Vill du ha något att äta?', 'Ja, en croissant, tack.', 'Nej tack. Det var allt.', 'Okej. Hur vill du betala?', 'Med kort, tack.', 'Kontant. Varsågod.', 'Perfekt. Ha en bra dag!'],
      friend: ['Hej! Jag heter Elsa. Vad heter du?', 'Hej, jag heter {name}.', 'Jag är {name}. Trevligt att träffas.', 'Trevligt att träffas! Varifrån kommer du?', 'Jag kommer långt härifrån.', 'Jag kommer från en liten stad.', 'Och vad gör du i Stockholm?', 'Jag är på semester.', 'Jag är här i jobbet.', 'Vad kul! Tycker du om staden?', 'Ja, jag tycker mycket om den.', 'Ja, maten är väldigt god.', 'Det här är min hållplats. Vi ses snart!'],
      work: ['Välkommen till teamet! Hur mår du?', 'Mycket bra, tack. Och du?', 'Bra, tack. Det är min första dag.', 'Vad är din roll i projektet?', 'Jag jobbar med design.', 'Jag jobbar med kunder.', 'Har du några frågor?', 'Ja, vilken tid är mötet?', 'Inte än, tack.', 'Ska vi äta lunch tillsammans i dag?', 'Ja, gärna.', 'I dag kan jag inte. I morgon?', 'Toppen. Vi ses senare!'],
      story: ['Hej! Hur var din helg?', 'Mycket bra, tack.', 'Lugn. Inget särskilt.', 'Vad gjorde du i lördags?', 'Jag såg en film.', 'Jag åt middag med vänner.', 'Och var det roligt?', 'Ja, det var jättebra.', 'Ja, vi skrattade mycket.', 'Vad har du för planer nästa helg?', 'Jag vet inte än.', 'Kanske en utflykt till stranden.', 'Låter bra. Vi hörs snart!']
    } }
];

/* ---------- the course ----------
 * Live lessons have no script: the conversation server writes their key phrases
 * and plays the character. `goal` tells it what the lesson should practise. */
window.SCENES.push(
  { id: 'hello', emoji: '🙋', title: 'Say hello', live: true, desc: '{char} rings to say hi. Greet them and say your name.', goal: 'Greetings, saying your name, asking "how are you?" and answering it, saying goodbye.' },
  { id: 'numbers', emoji: '🔢', title: 'Numbers and prices', live: true, desc: '{char} runs a small shop in {city}. Ask what things cost.', goal: 'Numbers one to ten, "how much is it?", understanding a simple price, "that is all, thank you".' },
  { id: 'market', emoji: '🍎', title: 'At the market', live: true, desc: '{char} sells fruit and bread at the market. Buy a few things.', goal: 'Buying food: "I would like…", one / two / three of something, "anything else?", paying and saying thanks.' },
  { id: 'directions', emoji: '🧭', title: 'Ask the way', live: true, desc: 'You are lost in {city}. Ask {char} how to get to the station.', goal: '"Excuse me, where is…?", left, right, straight ahead, near and far, thanking someone.' },
  { id: 'family', emoji: '🏡', title: 'Talk about family', live: true, desc: '{char} shows you a family photo and asks about yours.', goal: 'Mother, father, brother, sister, "I have…", "do you have…?", simple ages.' },
  { id: 'likes', emoji: '🎵', title: 'What you like', live: true, desc: '{char} wants to know what you enjoy. Swap favourites.', goal: '"I like…", "I do not like…", food, music and sport words, "and you?".' },
  { id: 'time', emoji: '🗓️', title: 'Make a plan', live: true, desc: '{char} wants to meet up this week. Agree on a day and time.', goal: 'Days of the week, today and tomorrow, times on the hour, "shall we meet at…?", agreeing or suggesting another time.' },
  { id: 'help', emoji: '💊', title: 'Ask for help', live: true, desc: 'You feel unwell in {city}. {char} works at the pharmacy.', goal: '"I need…", "my head hurts", "do you have…?", understanding "twice a day", thanking.' },
  { id: 'weekend', emoji: '🌤️', title: 'Your weekend', live: true, desc: '{char} asks what you did at the weekend.', goal: 'Simple past: "I went…", "I ate…", "I saw…", "it was good", asking "and you?".' },
  { id: 'travel', emoji: '✈️', title: 'Travel plans', live: true, desc: '{char} is planning a trip and asks about yours.', goal: 'Talking about the future: "I am going to…", places, "with whom?", "for how long?".' }
);
window.COURSE = [
  { title: 'First steps', ids: ['basics', 'hello', 'numbers'] },
  { title: 'Out and about', ids: ['coffee', 'market', 'directions'] },
  { title: 'People', ids: ['friend', 'family', 'likes'] },
  { title: 'Getting things done', ids: ['time', 'work', 'help'] },
  { title: 'Telling stories', ids: ['weekend', 'story', 'travel'] },
];

/* ---------- studio voices ----------
 * Native-speaker ElevenLabs voices per language and gender; the first is the
 * default and the learner can pick another in Stats. Used only when the
 * conversation server has an ElevenLabs key. */
window.VOICES = {
  es: { f: [['MRt19tD6rMokUrV2rr6Z', 'Carola'], ['Rc3MVkemMVOpFnIPZZUW', 'Anastasia']], m: [['rA5NdxIs4U70QArzX09P', 'Alex'], ['HKmS7A8aSPcIanvSuj1q', 'Gerard']] },
  fr: { f: [['boKEAcZl0fpZf1TN18O6', 'Yara'], ['qaBJ6hBx6hjpiLFDX16U', 'Aurélie']], m: [['xge0LG7e2i3qriAjB5JE', 'Arthur'], ['boxDtkT7vIGPntTHe9Ei', 'Étienne']] },
  ja: { f: [['vBtYYrSCeHKgmQfjnNfU', 'Kyon'], ['Xe358ecHiAMPqKeziEUB', 'Aya']], m: [['W9rFSaeF3vOdmdGqy2P8', 'Taku'], ['MCeSRA6qoxUn6XL5DiCp', 'Tetsu']] },
  it: { f: [['MuTiG4dbrEGYEy3XP4iP', 'Rossana'], ['rBvFGN2xzwk9odGDuw0q', 'Mia']], m: [['ZR5EKFjDTD6o2ZGf34GR', 'Romeo'], ['DFkKejSGzH7xB1KfhnBE', 'Dami']] },
  de: { f: [['I592VybgtSQDGgm2P1db', 'Emily']], m: [['FAwEESG8rjGW6mPw37Ds', 'Daniel']] },
  hi: { f: [['aVsH2QiTeYCLxmNw8Mpz', 'Anu'], ['Kst5kC1XP2R4S1YqEtCL', 'Pooja']], m: [['I27K0iOV6gezSpQqh8RQ', 'Dhruv'], ['wHhzg5zM2DoNSrAgtQPl', 'Rakesh']] },
  pt: { f: [['MTAejQCmgXMzsj4Dgq5O', 'Sofia'], ['Fcg9ByV62Oba8WIA7k11', 'Clara']], m: [['mREO3VSDrzW88JRCf1xt', 'Miguel'], ['A6CfBSp8JazAJyTxRmON', 'Rodrigo']] },
  ar: { f: [['UAemOXnchXgppLMPEdEe', 'Walaa'], ['KtHC522NQs3BSaoerGyP', 'Fardous']], m: [['tYUrGoiVArPdvYiX83a0', 'Masri']] },
  sv: { f: [['cLAH1kXlkAivJHxCW601', 'Olivia'], ['kPdGSxhZAqy4bmPAf9iJ', 'Evelina']], m: [['GQpJntYFtxTvvviYnfFj', 'Niklas']] },
};

/* The voicemail a character leaves when you miss their call: [line, romanization, English].
 * Written with each language's first character; the usual name swaps make it the second's. */
window.VOICEMAIL = {
  es: ['¡Hola, {name}! Soy Sofía. Te he llamado, pero no estabas. ¡Llámame cuando puedas! Un beso.', '', 'Hi {name}! It’s Sofía. I called you, but you weren’t there. Call me when you can! Hugs.'],
  fr: ['Coucou {name} ! C’est Léa. J’ai essayé de t’appeler. Rappelle-moi quand tu peux ! Bisous.', '', 'Hi {name}! It’s Léa. I tried to call you. Call me back when you can! Hugs.'],
  ja: ['{name}さん、ゆきです。さっき電話しましたが、出ませんでしたね。時間があるときに、かけ直してください。じゃあね！', '{name}-san, Yuki desu. Sakki denwa shimashita ga, demasen deshita ne. Jikan ga aru toki ni, kakenaoshite kudasai. Jā ne!', '{name}, it’s Yuki. I called just now, but you didn’t pick up. Please call me back when you have time. Bye!'],
  it: ['Ciao {name}, sono Giulia! Ti ho chiamato, ma non c’eri. Richiamami quando puoi! A presto.', '', 'Hi {name}, it’s Giulia! I called you, but you weren’t there. Call me back when you can! Talk soon.'],
  de: ['Hallo {name}, hier ist Lukas! Ich habe versucht, dich anzurufen. Ruf mich zurück, wenn du Zeit hast! Tschüss.', '', 'Hi {name}, it’s Lukas! I tried to call you. Call me back when you have time! Bye.'],
  hi: ['नमस्ते {name}, मैं प्रिया हूँ! मैंने आपको फ़ोन किया था। जब समय मिले, मुझे वापस फ़ोन कीजिए। बाय!', 'Namaste {name}, main Priya hoon! Maine aapko phone kiya tha. Jab samay mile, mujhe vaapas phone kijiye. Bye!', 'Hello {name}, it’s Priya! I called you. When you get time, please call me back. Bye!'],
  pt: ['Olá, {name}! Sou eu, o Rafael. Liguei-te, mas não atendeste. Liga-me quando puderes! Beijinhos.', '', 'Hi {name}! It’s me. I called you, but you didn’t answer. Call me when you can! Hugs.'],
  ar: ['مرحبا {name}، أنا عمر! اتصلت بك قبل قليل. أتمنى أن نتحدث قريباً! مع السلامة.', 'Marhaban {name}, ana Omar! Ittasalt bik qabla qalil. Atamanna an natahaddath qariban! Ma‘a as-salama.', 'Hi {name}, it’s Omar! I called you a little while ago. I hope we talk soon! Bye.'],
  sv: ['Hej {name}, det är Elsa! Jag försökte ringa dig. Ring mig när du kan! Hej då.', '', 'Hi {name}, it’s Elsa! I tried to call you. Call me when you can! Bye.'],
};
