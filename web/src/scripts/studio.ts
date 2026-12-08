/**
 * studio.ts, client-side wiring for the NiftyVid generator.
 * Video generation and Gemini TTS logic are preserved.
 * Interface translations: English, Russian, Portuguese (Brazil), Spanish,
 * French, German, Italian, Indonesian, Turkish, Vietnamese and Polish.
 */

const WORKER_URL = "https://nifty-vid.yroslav57.workers.dev";

type Language =
  | "en" | "ru" | "pt" | "es" | "fr"
  | "de" | "it" | "id" | "tr" | "vi" | "pl";

const translations: Record<Language, Record<string, string>> = {
  en: {
    sourceImage: "1. Source image",
    dropImage: "Drop an image or",
    browse: "browse",
    imageFormats: "PNG, JPG, or WEBP · max 8 MB",
    prompt: "2. Prompt",
    promptPlaceholder: "A gentle camera pan to the right, the leaves drift slowly...",
    promptHelp: "Describe motion and camera, not just what's in the frame. The model already sees the image.",
    advancedOptions: "Advanced options",
    duration: "Duration",
    durationHelp: "Capped at 4.5s. The free upstream Space hits its wall-clock limit around 5s and returns nothing.",
    steps: "Inference steps",
    stepsHelp: "More steps = better quality but slower.",
    generateVideo: "Generate video",
    generating: "Generating...",
    addImage: "Add an image to start.",
    result: "3. Result",
    videoPlaceholder: "Generated video will appear here.",
    warmingGpu: "Warming up the GPU...",
    coldStart: "First call cold-starts the Space, which can take a minute or two.",
    downloadMp4: "Download MP4",
    thisSession: "This session",
    ttsTitle: "AI Text to Speech",
    ttsDescription: "Convert your text into natural-sounding speech with Google Gemini AI.",
    voiceLabel: "Voice",
    styleLabel: "Speaking style",
    styleNatural: "Natural and friendly",
    styleCalm: "Calm and relaxed",
    styleEnergetic: "Energetic",
    styleProfessional: "Professional",
    styleWarm: "Warm and expressive",
    styleDramatic: "Dramatic",
    ttsPlaceholder: "Enter your text here...",
    generateSpeech: "Generate speech",
    downloadAudio: "Download audio",
    enterText: "Please enter some text.",
    generatingSpeech: "Generating speech...",
    speechSuccess: "Speech generated successfully.",
    speechFailed: "Speech generation failed.",
    invalidImage: "That doesn't look like an image. PNG, JPG, or WEBP please.",
    imageTooLarge: "Image is over 8 MB. Try compressing it.",
    readyPrompt: "Ready. Write a prompt and click generate.",
    submitting: "Submitting job to the GPU pool. This may take a minute or two.",
    done: "Done. Saved a thumb in history below.",
    failed: "Failed:",
    failedHint: "You can try again, long generations sometimes time out.",
    upload: "Uploading image...",
    queue: "Waiting in the GPU queue...",
    warmingWeights: "Warming up Wan 2.2 weights...",
    diffusing: "Diffusing frames...",
    stitching: "Stitching the video together...",
    almostThere: "Almost there. First runs can take a minute or two...",
    malformedResult: "Upstream returned malformed result payload.",
    noVideoUrl: "Job finished but no video URL was returned.",
    upstreamError: "Upstream reported an error.",
    connectionClosed: "Connection closed before the video finished. Try again or shorten the duration."
  },
  ru: {
    sourceImage: "1. Исходное изображение",
    dropImage: "Перетащите изображение или",
    browse: "выберите файл",
    imageFormats: "PNG, JPG или WEBP · максимум 8 МБ",
    prompt: "2. Запрос",
    promptPlaceholder: "Плавное движение камеры вправо, листья медленно колышутся...",
    promptHelp: "Опишите движение и работу камеры, а не только то, что изображено. Модель уже видит изображение.",
    advancedOptions: "Дополнительные настройки",
    duration: "Длительность",
    durationHelp: "Максимум 4,5 с. Бесплатное пространство обычно ограничено примерно 5 секундами.",
    steps: "Шаги генерации",
    stepsHelp: "Больше шагов — выше качество, но медленнее генерация.",
    generateVideo: "Создать видео",
    generating: "Создание...",
    addImage: "Добавьте изображение, чтобы начать.",
    result: "3. Результат",
    videoPlaceholder: "Здесь появится готовое видео.",
    warmingGpu: "Запуск графического процессора...",
    coldStart: "При первом запуске пространство может загружаться одну-две минуты.",
    downloadMp4: "Скачать MP4",
    thisSession: "Текущий сеанс",
    ttsTitle: "Преобразование текста в речь",
    ttsDescription: "Преобразуйте текст в естественную речь с помощью Google Gemini AI.",
    voiceLabel: "Голос",
    styleLabel: "Стиль речи",
    styleNatural: "Естественный и дружелюбный",
    styleCalm: "Спокойный и мягкий",
    styleEnergetic: "Энергичный",
    styleProfessional: "Профессиональный",
    styleWarm: "Тёплый и выразительный",
    styleDramatic: "Драматичный",
    ttsPlaceholder: "Введите текст...",
    generateSpeech: "Создать озвучку",
    downloadAudio: "Скачать аудио",
    enterText: "Сначала введите текст.",
    generatingSpeech: "Создаём озвучку...",
    speechSuccess: "Озвучка успешно создана.",
    speechFailed: "Не удалось создать озвучку.",
    invalidImage: "Это не похоже на изображение. Выберите PNG, JPG или WEBP.",
    imageTooLarge: "Размер изображения превышает 8 МБ. Попробуйте сжать файл.",
    readyPrompt: "Готово. Введите запрос и нажмите «Создать видео».",
    submitting: "Отправляем задачу на GPU. Это может занять минуту или две.",
    done: "Готово. Миниатюра сохранена в истории ниже.",
    failed: "Ошибка:",
    failedHint: "Попробуйте ещё раз. Долгая генерация иногда прерывается по тайм-ауту.",
    upload: "Загружаем изображение...",
    queue: "Ожидаем в очереди GPU...",
    warmingWeights: "Загружаем модель Wan 2.2...",
    diffusing: "Создаём кадры...",
    stitching: "Собираем видео...",
    almostThere: "Почти готово. Первый запуск может занять минуту или две...",
    malformedResult: "Сервер вернул некорректный результат.",
    noVideoUrl: "Задача завершена, но ссылка на видео не получена.",
    upstreamError: "Сервер сообщил об ошибке.",
    connectionClosed: "Соединение прервалось до завершения видео. Попробуйте ещё раз или уменьшите длительность."
  },
  pt: {
    sourceImage: "1. Imagem de origem",
    dropImage: "Solte uma imagem ou",
    browse: "escolha um arquivo",
    imageFormats: "PNG, JPG ou WEBP · máximo 8 MB",
    prompt: "2. Instrução",
    promptPlaceholder: "Um movimento suave da câmera para a direita, com as folhas balançando lentamente...",
    promptHelp: "Descreva o movimento e a câmera, não apenas o que aparece na imagem. O modelo já vê a imagem.",
    advancedOptions: "Opções avançadas",
    duration: "Duração",
    durationHelp: "Limitado a 4,5 s. O espaço gratuito geralmente atinge o limite por volta de 5 s.",
    steps: "Etapas de inferência",
    stepsHelp: "Mais etapas = melhor qualidade, mas geração mais lenta.",
    generateVideo: "Gerar vídeo",
    generating: "Gerando...",
    addImage: "Adicione uma imagem para começar.",
    result: "3. Resultado",
    videoPlaceholder: "O vídeo gerado aparecerá aqui.",
    warmingGpu: "Preparando a GPU...",
    coldStart: "Na primeira execução, o espaço pode levar um ou dois minutos para iniciar.",
    downloadMp4: "Baixar MP4",
    thisSession: "Esta sessão",
    ttsTitle: "Texto para fala com IA",
    ttsDescription: "Transforme seu texto em fala natural com o Google Gemini AI.",
    voiceLabel: "Voz",
    styleLabel: "Estilo de fala",
    styleNatural: "Natural e amigável",
    styleCalm: "Calmo e tranquilo",
    styleEnergetic: "Enérgico",
    styleProfessional: "Profissional",
    styleWarm: "Acolhedor e expressivo",
    styleDramatic: "Dramático",
    ttsPlaceholder: "Digite seu texto aqui...",
    generateSpeech: "Gerar fala",
    downloadAudio: "Baixar áudio",
    enterText: "Digite algum texto primeiro.",
    generatingSpeech: "Gerando áudio...",
    speechSuccess: "Áudio gerado com sucesso.",
    speechFailed: "Não foi possível gerar o áudio.",
    invalidImage: "O arquivo não parece ser uma imagem. Use PNG, JPG ou WEBP.",
    imageTooLarge: "A imagem tem mais de 8 MB. Tente compactá-la.",
    readyPrompt: "Pronto. Escreva uma instrução e clique em gerar.",
    submitting: "Enviando a tarefa para a GPU. Isso pode levar um ou dois minutos.",
    done: "Concluído. Uma miniatura foi salva no histórico abaixo.",
    failed: "Falha:",
    failedHint: "Tente novamente; gerações longas podem atingir o tempo limite.",
    upload: "Enviando imagem...",
    queue: "Aguardando na fila da GPU...",
    warmingWeights: "Carregando os pesos do Wan 2.2...",
    diffusing: "Gerando os quadros...",
    stitching: "Montando o vídeo...",
    almostThere: "Quase pronto. A primeira execução pode levar um ou dois minutos...",
    malformedResult: "O servidor retornou um resultado inválido.",
    noVideoUrl: "A tarefa terminou, mas o link do vídeo não foi retornado.",
    upstreamError: "O servidor informou um erro.",
    connectionClosed: "A conexão foi encerrada antes do vídeo terminar. Tente novamente ou reduza a duração."
  },
  es: {
    sourceImage: "1. Imagen de origen",
    dropImage: "Suelta una imagen o",
    browse: "selecciona un archivo",
    imageFormats: "PNG, JPG o WEBP · máximo 8 MB",
    prompt: "2. Instrucción",
    promptPlaceholder: "Un movimiento suave de la cámara hacia la derecha, las hojas se mueven lentamente...",
    promptHelp: "Describe el movimiento y la cámara, no solo lo que aparece en la imagen. El modelo ya ve la imagen.",
    advancedOptions: "Opciones avanzadas",
    duration: "Duración",
    durationHelp: "Máximo 4,5 s. El espacio gratuito suele alcanzar su límite alrededor de los 5 s.",
    steps: "Pasos de inferencia",
    stepsHelp: "Más pasos = mejor calidad, pero una generación más lenta.",
    generateVideo: "Generar vídeo",
    generating: "Generando...",
    addImage: "Añade una imagen para comenzar.",
    result: "3. Resultado",
    videoPlaceholder: "El vídeo generado aparecerá aquí.",
    warmingGpu: "Preparando la GPU...",
    coldStart: "La primera ejecución puede tardar uno o dos minutos en iniciar el espacio.",
    downloadMp4: "Descargar MP4",
    thisSession: "Esta sesión",
    ttsTitle: "Texto a voz con IA",
    ttsDescription: "Convierte tu texto en voz natural con Google Gemini AI.",
    voiceLabel: "Voz",
    styleLabel: "Estilo de voz",
    styleNatural: "Natural y amable",
    styleCalm: "Tranquilo y relajado",
    styleEnergetic: "Enérgico",
    styleProfessional: "Profesional",
    styleWarm: "Cálido y expresivo",
    styleDramatic: "Dramático",
    ttsPlaceholder: "Escribe tu texto aquí...",
    generateSpeech: "Generar voz",
    downloadAudio: "Descargar audio",
    enterText: "Introduce algún texto primero.",
    generatingSpeech: "Generando voz...",
    speechSuccess: "La voz se ha generado correctamente.",
    speechFailed: "No se pudo generar la voz.",
    invalidImage: "El archivo no parece ser una imagen. Usa PNG, JPG o WEBP.",
    imageTooLarge: "La imagen supera los 8 MB. Intenta comprimirla.",
    readyPrompt: "Listo. Escribe una instrucción y pulsa generar.",
    submitting: "Enviando la tarea a la GPU. Puede tardar uno o dos minutos.",
    done: "Listo. Se guardó una miniatura en el historial.",
    failed: "Error:",
    failedHint: "Puedes intentarlo de nuevo; las generaciones largas a veces agotan el tiempo.",
    upload: "Subiendo imagen...",
    queue: "Esperando en la cola de la GPU...",
    warmingWeights: "Cargando los pesos de Wan 2.2...",
    diffusing: "Generando fotogramas...",
    stitching: "Uniendo el vídeo...",
    almostThere: "Ya casi está. La primera ejecución puede tardar uno o dos minutos...",
    malformedResult: "El servidor devolvió un resultado no válido.",
    noVideoUrl: "La tarea terminó, pero no se recibió el enlace del vídeo.",
    upstreamError: "El servidor indicó un error.",
    connectionClosed: "La conexión se cerró antes de terminar el vídeo. Inténtalo de nuevo o reduce la duración."
  },
  fr: {
    sourceImage: "1. Image source",
    dropImage: "Déposez une image ou",
    browse: "choisissez un fichier",
    imageFormats: "PNG, JPG ou WEBP · 8 Mo maximum",
    prompt: "2. Instruction",
    promptPlaceholder: "Un léger mouvement de caméra vers la droite, les feuilles bougent lentement...",
    promptHelp: "Décrivez le mouvement et la caméra, pas seulement ce qui apparaît dans l'image. Le modèle voit déjà l'image.",
    advancedOptions: "Options avancées",
    duration: "Durée",
    durationHelp: "Maximum 4,5 s. L'espace gratuit atteint généralement sa limite autour de 5 s.",
    steps: "Étapes d'inférence",
    stepsHelp: "Plus d'étapes = meilleure qualité, mais génération plus lente.",
    generateVideo: "Générer la vidéo",
    generating: "Génération...",
    addImage: "Ajoutez une image pour commencer.",
    result: "3. Résultat",
    videoPlaceholder: "La vidéo générée apparaîtra ici.",
    warmingGpu: "Préparation du GPU...",
    coldStart: "Au premier lancement, l'espace peut mettre une ou deux minutes à démarrer.",
    downloadMp4: "Télécharger MP4",
    thisSession: "Cette session",
    ttsTitle: "Synthèse vocale IA",
    ttsDescription: "Transformez votre texte en parole naturelle avec Google Gemini AI.",
    voiceLabel: "Voix",
    styleLabel: "Style de voix",
    styleNatural: "Naturel et amical",
    styleCalm: "Calme et détendu",
    styleEnergetic: "Énergique",
    styleProfessional: "Professionnel",
    styleWarm: "Chaleureux et expressif",
    styleDramatic: "Dramatique",
    ttsPlaceholder: "Saisissez votre texte ici...",
    generateSpeech: "Générer la voix",
    downloadAudio: "Télécharger l'audio",
    enterText: "Veuillez d'abord saisir du texte.",
    generatingSpeech: "Génération de la voix...",
    speechSuccess: "La voix a été générée avec succès.",
    speechFailed: "Échec de la génération vocale.",
    invalidImage: "Ce fichier ne semble pas être une image. Utilisez PNG, JPG ou WEBP.",
    imageTooLarge: "L'image dépasse 8 Mo. Essayez de la compresser.",
    readyPrompt: "Prêt. Saisissez une instruction et cliquez sur Générer.",
    submitting: "Envoi de la tâche au GPU. Cela peut prendre une ou deux minutes.",
    done: "Terminé. Une miniature a été enregistrée dans l'historique.",
    failed: "Échec :",
    failedHint: "Réessayez ; les longues générations peuvent parfois dépasser le délai.",
    upload: "Téléversement de l'image...",
    queue: "En attente dans la file GPU...",
    warmingWeights: "Chargement des poids Wan 2.2...",
    diffusing: "Génération des images...",
    stitching: "Assemblage de la vidéo...",
    almostThere: "Presque terminé. Le premier lancement peut prendre une ou deux minutes...",
    malformedResult: "Le serveur a renvoyé un résultat invalide.",
    noVideoUrl: "La tâche est terminée, mais aucun lien vidéo n'a été renvoyé.",
    upstreamError: "Le serveur a signalé une erreur.",
    connectionClosed: "La connexion s'est fermée avant la fin de la vidéo. Réessayez ou réduisez la durée."
  },
  de: {
    sourceImage: "1. Quellbild",
    dropImage: "Bild hierher ziehen oder",
    browse: "Datei auswählen",
    imageFormats: "PNG, JPG oder WEBP · maximal 8 MB",
    prompt: "2. Eingabe",
    promptPlaceholder: "Eine sanfte Kamerabewegung nach rechts, die Blätter bewegen sich langsam...",
    promptHelp: "Beschreibe Bewegung und Kamera, nicht nur den Bildinhalt. Das Modell sieht das Bild bereits.",
    advancedOptions: "Erweiterte Optionen",
    duration: "Dauer",
    durationHelp: "Maximal 4,5 s. Der kostenlose Space erreicht sein Zeitlimit normalerweise nach etwa 5 s.",
    steps: "Inferenzschritte",
    stepsHelp: "Mehr Schritte = bessere Qualität, aber langsamere Generierung.",
    generateVideo: "Video erstellen",
    generating: "Wird erstellt...",
    addImage: "Füge ein Bild hinzu, um zu beginnen.",
    result: "3. Ergebnis",
    videoPlaceholder: "Das generierte Video erscheint hier.",
    warmingGpu: "GPU wird gestartet...",
    coldStart: "Beim ersten Start kann das Hochfahren des Spaces ein bis zwei Minuten dauern.",
    downloadMp4: "MP4 herunterladen",
    thisSession: "Diese Sitzung",
    ttsTitle: "KI-Text-zu-Sprache",
    ttsDescription: "Wandle deinen Text mit Google Gemini AI in natürlich klingende Sprache um.",
    voiceLabel: "Stimme",
    styleLabel: "Sprechstil",
    styleNatural: "Natürlich und freundlich",
    styleCalm: "Ruhig und entspannt",
    styleEnergetic: "Energiegeladen",
    styleProfessional: "Professionell",
    styleWarm: "Warm und ausdrucksstark",
    styleDramatic: "Dramatisch",
    ttsPlaceholder: "Gib hier deinen Text ein...",
    generateSpeech: "Sprache erstellen",
    downloadAudio: "Audio herunterladen",
    enterText: "Bitte gib zuerst einen Text ein.",
    generatingSpeech: "Sprache wird erstellt...",
    speechSuccess: "Sprache erfolgreich erstellt.",
    speechFailed: "Spracherstellung fehlgeschlagen.",
    invalidImage: "Die Datei scheint kein Bild zu sein. Bitte PNG, JPG oder WEBP verwenden.",
    imageTooLarge: "Das Bild ist größer als 8 MB. Versuche, es zu komprimieren.",
    readyPrompt: "Bereit. Gib eine Eingabe ein und klicke auf Erstellen.",
    submitting: "Auftrag wird an den GPU-Pool gesendet. Das kann ein bis zwei Minuten dauern.",
    done: "Fertig. Eine Vorschau wurde im Verlauf gespeichert.",
    failed: "Fehler:",
    failedHint: "Versuche es erneut. Lange Generierungen können manchmal eine Zeitüberschreitung erreichen.",
    upload: "Bild wird hochgeladen...",
    queue: "Warten in der GPU-Warteschlange...",
    warmingWeights: "Wan-2.2-Modell wird geladen...",
    diffusing: "Frames werden generiert...",
    stitching: "Video wird zusammengesetzt...",
    almostThere: "Fast fertig. Der erste Lauf kann ein bis zwei Minuten dauern...",
    malformedResult: "Der Server hat ein ungültiges Ergebnis zurückgegeben.",
    noVideoUrl: "Der Auftrag ist abgeschlossen, aber es wurde keine Video-URL zurückgegeben.",
    upstreamError: "Der Server hat einen Fehler gemeldet.",
    connectionClosed: "Die Verbindung wurde vor Fertigstellung des Videos geschlossen. Versuche es erneut oder verkürze die Dauer."
  },
  it: {
    sourceImage: "1. Immagine sorgente",
    dropImage: "Trascina un'immagine oppure",
    browse: "scegli un file",
    imageFormats: "PNG, JPG o WEBP · massimo 8 MB",
    prompt: "2. Istruzione",
    promptPlaceholder: "Un movimento delicato della videocamera verso destra, con le foglie che ondeggiano lentamente...",
    promptHelp: "Descrivi il movimento e la videocamera, non solo ciò che appare nell'immagine. Il modello vede già l'immagine.",
    advancedOptions: "Opzioni avanzate",
    duration: "Durata",
    durationHelp: "Massimo 4,5 s. Lo spazio gratuito raggiunge solitamente il limite intorno a 5 s.",
    steps: "Passaggi di inferenza",
    stepsHelp: "Più passaggi = qualità migliore, ma generazione più lenta.",
    generateVideo: "Genera video",
    generating: "Generazione...",
    addImage: "Aggiungi un'immagine per iniziare.",
    result: "3. Risultato",
    videoPlaceholder: "Il video generato apparirà qui.",
    warmingGpu: "Preparazione della GPU...",
    coldStart: "Al primo avvio, lo spazio può impiegare uno o due minuti per partire.",
    downloadMp4: "Scarica MP4",
    thisSession: "Questa sessione",
    ttsTitle: "Sintesi vocale AI",
    ttsDescription: "Trasforma il testo in una voce naturale con Google Gemini AI.",
    voiceLabel: "Voce",
    styleLabel: "Stile della voce",
    styleNatural: "Naturale e amichevole",
    styleCalm: "Calmo e rilassato",
    styleEnergetic: "Energico",
    styleProfessional: "Professionale",
    styleWarm: "Caldo ed espressivo",
    styleDramatic: "Drammatico",
    ttsPlaceholder: "Inserisci qui il testo...",
    generateSpeech: "Genera voce",
    downloadAudio: "Scarica audio",
    enterText: "Inserisci prima del testo.",
    generatingSpeech: "Generazione della voce...",
    speechSuccess: "Voce generata correttamente.",
    speechFailed: "Impossibile generare la voce.",
    invalidImage: "Il file non sembra essere un'immagine. Usa PNG, JPG o WEBP.",
    imageTooLarge: "L'immagine supera gli 8 MB. Prova a comprimerla.",
    readyPrompt: "Pronto. Scrivi un'istruzione e fai clic su Genera.",
    submitting: "Invio del lavoro alla GPU. Potrebbe richiedere uno o due minuti.",
    done: "Fatto. Una miniatura è stata salvata nella cronologia.",
    failed: "Errore:",
    failedHint: "Puoi riprovare; le generazioni lunghe a volte superano il limite di tempo.",
    upload: "Caricamento immagine...",
    queue: "In attesa nella coda GPU...",
    warmingWeights: "Caricamento dei pesi Wan 2.2...",
    diffusing: "Generazione dei fotogrammi...",
    stitching: "Assemblaggio del video...",
    almostThere: "Quasi fatto. La prima esecuzione può richiedere uno o due minuti...",
    malformedResult: "Il server ha restituito un risultato non valido.",
    noVideoUrl: "Il lavoro è terminato, ma non è stato restituito alcun link al video.",
    upstreamError: "Il server ha segnalato un errore.",
    connectionClosed: "La connessione si è chiusa prima che il video fosse completato. Riprova o riduci la durata."
  },
  id: {
    sourceImage: "1. Gambar sumber",
    dropImage: "Letakkan gambar atau",
    browse: "pilih file",
    imageFormats: "PNG, JPG, atau WEBP · maks. 8 MB",
    prompt: "2. Prompt",
    promptPlaceholder: "Gerakan kamera perlahan ke kanan, daun-daun bergerak pelan...",
    promptHelp: "Jelaskan gerakan dan kamera, bukan hanya isi gambar. Model sudah melihat gambarnya.",
    advancedOptions: "Opsi lanjutan",
    duration: "Durasi",
    durationHelp: "Maksimal 4,5 detik. Space gratis biasanya mencapai batas waktu sekitar 5 detik.",
    steps: "Langkah inferensi",
    stepsHelp: "Lebih banyak langkah = kualitas lebih baik, tetapi proses lebih lambat.",
    generateVideo: "Buat video",
    generating: "Membuat...",
    addImage: "Tambahkan gambar untuk memulai.",
    result: "3. Hasil",
    videoPlaceholder: "Video yang dibuat akan muncul di sini.",
    warmingGpu: "Menyiapkan GPU...",
    coldStart: "Saat pertama kali dijalankan, Space mungkin membutuhkan satu atau dua menit untuk aktif.",
    downloadMp4: "Unduh MP4",
    thisSession: "Sesi ini",
    ttsTitle: "Teks ke Suara AI",
    ttsDescription: "Ubah teks menjadi suara alami dengan Google Gemini AI.",
    voiceLabel: "Suara",
    styleLabel: "Gaya bicara",
    styleNatural: "Alami dan ramah",
    styleCalm: "Tenang dan santai",
    styleEnergetic: "Bersemangat",
    styleProfessional: "Profesional",
    styleWarm: "Hangat dan ekspresif",
    styleDramatic: "Dramatis",
    ttsPlaceholder: "Masukkan teks di sini...",
    generateSpeech: "Buat suara",
    downloadAudio: "Unduh audio",
    enterText: "Masukkan teks terlebih dahulu.",
    generatingSpeech: "Sedang membuat suara...",
    speechSuccess: "Suara berhasil dibuat.",
    speechFailed: "Gagal membuat suara.",
    invalidImage: "File ini sepertinya bukan gambar. Gunakan PNG, JPG, atau WEBP.",
    imageTooLarge: "Ukuran gambar lebih dari 8 MB. Coba kompres file.",
    readyPrompt: "Siap. Tulis prompt lalu klik Buat video.",
    submitting: "Mengirim tugas ke GPU. Proses ini mungkin memerlukan satu atau dua menit.",
    done: "Selesai. Gambar pratinjau disimpan di riwayat.",
    failed: "Gagal:",
    failedHint: "Coba lagi; proses yang lama terkadang kehabisan waktu.",
    upload: "Mengunggah gambar...",
    queue: "Menunggu dalam antrean GPU...",
    warmingWeights: "Memuat model Wan 2.2...",
    diffusing: "Membuat bingkai...",
    stitching: "Menyatukan video...",
    almostThere: "Hampir selesai. Proses pertama mungkin memerlukan satu atau dua menit...",
    malformedResult: "Server mengirim hasil yang tidak valid.",
    noVideoUrl: "Tugas selesai, tetapi tautan video tidak diterima.",
    upstreamError: "Server melaporkan kesalahan.",
    connectionClosed: "Koneksi terputus sebelum video selesai. Coba lagi atau kurangi durasinya."
  },
  tr: {
    sourceImage: "1. Kaynak görsel",
    dropImage: "Bir görsel bırakın veya",
    browse: "dosya seçin",
    imageFormats: "PNG, JPG veya WEBP · en fazla 8 MB",
    prompt: "2. İstem",
    promptPlaceholder: "Kameranın yumuşakça sağa kaydığı, yaprakların yavaşça hareket ettiği bir sahne...",
    promptHelp: "Yalnızca görüntüdekileri değil, hareketi ve kamerayı açıklayın. Model görüntüyü zaten görüyor.",
    advancedOptions: "Gelişmiş seçenekler",
    duration: "Süre",
    durationHelp: "En fazla 4,5 sn. Ücretsiz alan genellikle yaklaşık 5 sn'de zaman sınırına ulaşır.",
    steps: "Çıkarım adımları",
    stepsHelp: "Daha fazla adım = daha iyi kalite, ancak daha yavaş üretim.",
    generateVideo: "Video oluştur",
    generating: "Oluşturuluyor...",
    addImage: "Başlamak için bir görsel ekleyin.",
    result: "3. Sonuç",
    videoPlaceholder: "Oluşturulan video burada görünecek.",
    warmingGpu: "GPU hazırlanıyor...",
    coldStart: "İlk çalıştırmada alanın başlaması bir veya iki dakika sürebilir.",
    downloadMp4: "MP4 indir",
    thisSession: "Bu oturum",
    ttsTitle: "Yapay Zekâ Metin Okuma",
    ttsDescription: "Metninizi Google Gemini AI ile doğal konuşmaya dönüştürün.",
    voiceLabel: "Ses",
    styleLabel: "Konuşma tarzı",
    styleNatural: "Doğal ve samimi",
    styleCalm: "Sakin ve rahat",
    styleEnergetic: "Enerjik",
    styleProfessional: "Profesyonel",
    styleWarm: "Sıcak ve etkileyici",
    styleDramatic: "Dramatik",
    ttsPlaceholder: "Metninizi buraya yazın...",
    generateSpeech: "Ses oluştur",
    downloadAudio: "Sesi indir",
    enterText: "Lütfen önce bir metin girin.",
    generatingSpeech: "Ses oluşturuluyor...",
    speechSuccess: "Ses başarıyla oluşturuldu.",
    speechFailed: "Ses oluşturulamadı.",
    invalidImage: "Bu dosya bir görsele benzemiyor. PNG, JPG veya WEBP kullanın.",
    imageTooLarge: "Görsel 8 MB'tan büyük. Sıkıştırmayı deneyin.",
    readyPrompt: "Hazır. Bir istem yazın ve Oluştur'a tıklayın.",
    submitting: "Görev GPU havuzuna gönderiliyor. Bu işlem bir veya iki dakika sürebilir.",
    done: "Tamamlandı. Küçük resim aşağıdaki geçmişe kaydedildi.",
    failed: "Hata:",
    failedHint: "Tekrar deneyebilirsiniz; uzun işlemler bazen zaman aşımına uğrar.",
    upload: "Görsel yükleniyor...",
    queue: "GPU kuyruğunda bekleniyor...",
    warmingWeights: "Wan 2.2 modeli yükleniyor...",
    diffusing: "Kareler oluşturuluyor...",
    stitching: "Video birleştiriliyor...",
    almostThere: "Neredeyse hazır. İlk çalıştırma bir veya iki dakika sürebilir...",
    malformedResult: "Sunucu geçersiz bir sonuç döndürdü.",
    noVideoUrl: "Görev tamamlandı ancak video bağlantısı alınamadı.",
    upstreamError: "Sunucu bir hata bildirdi.",
    connectionClosed: "Video tamamlanmadan bağlantı kesildi. Tekrar deneyin veya süreyi kısaltın."
  },
  vi: {
    sourceImage: "1. Ảnh nguồn",
    dropImage: "Thả ảnh vào đây hoặc",
    browse: "chọn tệp",
    imageFormats: "PNG, JPG hoặc WEBP · tối đa 8 MB",
    prompt: "2. Mô tả",
    promptPlaceholder: "Máy quay nhẹ nhàng lia sang phải, những chiếc lá chuyển động chậm...",
    promptHelp: "Mô tả chuyển động và máy quay, không chỉ nội dung trong khung hình. Mô hình đã nhìn thấy ảnh.",
    advancedOptions: "Tùy chọn nâng cao",
    duration: "Thời lượng",
    durationHelp: "Tối đa 4,5 giây. Space miễn phí thường chạm giới hạn thời gian vào khoảng 5 giây.",
    steps: "Số bước suy luận",
    stepsHelp: "Nhiều bước hơn = chất lượng tốt hơn nhưng tạo chậm hơn.",
    generateVideo: "Tạo video",
    generating: "Đang tạo...",
    addImage: "Thêm ảnh để bắt đầu.",
    result: "3. Kết quả",
    videoPlaceholder: "Video được tạo sẽ xuất hiện tại đây.",
    warmingGpu: "Đang khởi động GPU...",
    coldStart: "Lần chạy đầu tiên có thể mất một hoặc hai phút để khởi động Space.",
    downloadMp4: "Tải MP4",
    thisSession: "Phiên này",
    ttsTitle: "Chuyển văn bản thành giọng nói AI",
    ttsDescription: "Chuyển văn bản thành giọng nói tự nhiên bằng Google Gemini AI.",
    voiceLabel: "Giọng nói",
    styleLabel: "Phong cách đọc",
    styleNatural: "Tự nhiên và thân thiện",
    styleCalm: "Nhẹ nhàng và thư thái",
    styleEnergetic: "Năng động",
    styleProfessional: "Chuyên nghiệp",
    styleWarm: "Ấm áp và biểu cảm",
    styleDramatic: "Kịch tính",
    ttsPlaceholder: "Nhập văn bản tại đây...",
    generateSpeech: "Tạo giọng nói",
    downloadAudio: "Tải âm thanh",
    enterText: "Vui lòng nhập văn bản trước.",
    generatingSpeech: "Đang tạo giọng nói...",
    speechSuccess: "Đã tạo giọng nói thành công.",
    speechFailed: "Không thể tạo giọng nói.",
    invalidImage: "Tệp này không giống hình ảnh. Hãy dùng PNG, JPG hoặc WEBP.",
    imageTooLarge: "Ảnh lớn hơn 8 MB. Hãy thử nén ảnh.",
    readyPrompt: "Sẵn sàng. Nhập mô tả rồi nhấn Tạo video.",
    submitting: "Đang gửi tác vụ đến GPU. Quá trình này có thể mất một hoặc hai phút.",
    done: "Hoàn tất. Hình thu nhỏ đã được lưu vào lịch sử bên dưới.",
    failed: "Lỗi:",
    failedHint: "Bạn có thể thử lại; các lần tạo video dài đôi khi bị hết thời gian chờ.",
    upload: "Đang tải ảnh lên...",
    queue: "Đang chờ trong hàng đợi GPU...",
    warmingWeights: "Đang tải mô hình Wan 2.2...",
    diffusing: "Đang tạo các khung hình...",
    stitching: "Đang ghép video...",
    almostThere: "Gần xong. Lần chạy đầu tiên có thể mất một hoặc hai phút...",
    malformedResult: "Máy chủ trả về kết quả không hợp lệ.",
    noVideoUrl: "Tác vụ đã hoàn tất nhưng không nhận được liên kết video.",
    upstreamError: "Máy chủ báo lỗi.",
    connectionClosed: "Kết nối đã đóng trước khi video hoàn tất. Hãy thử lại hoặc giảm thời lượng."
  },
  pl: {
    sourceImage: "1. Obraz źródłowy",
    dropImage: "Upuść obraz lub",
    browse: "wybierz plik",
    imageFormats: "PNG, JPG lub WEBP · maks. 8 MB",
    prompt: "2. Opis",
    promptPlaceholder: "Delikatny ruch kamery w prawo, liście powoli się poruszają...",
    promptHelp: "Opisz ruch i pracę kamery, a nie tylko to, co znajduje się na obrazie. Model już widzi obraz.",
    advancedOptions: "Opcje zaawansowane",
    duration: "Czas trwania",
    durationHelp: "Maksymalnie 4,5 s. Darmowa przestrzeń zwykle osiąga limit czasu po około 5 s.",
    steps: "Kroki generowania",
    stepsHelp: "Więcej kroków = lepsza jakość, ale wolniejsze generowanie.",
    generateVideo: "Generuj wideo",
    generating: "Generowanie...",
    addImage: "Dodaj obraz, aby rozpocząć.",
    result: "3. Wynik",
    videoPlaceholder: "Wygenerowane wideo pojawi się tutaj.",
    warmingGpu: "Uruchamianie GPU...",
    coldStart: "Przy pierwszym uruchomieniu przestrzeń może startować przez minutę lub dwie.",
    downloadMp4: "Pobierz MP4",
    thisSession: "Ta sesja",
    ttsTitle: "Tekst na mowę AI",
    ttsDescription: "Zamień tekst na naturalnie brzmiącą mowę za pomocą Google Gemini AI.",
    voiceLabel: "Głos",
    styleLabel: "Styl mówienia",
    styleNatural: "Naturalny i przyjazny",
    styleCalm: "Spokojny i łagodny",
    styleEnergetic: "Energetyczny",
    styleProfessional: "Profesjonalny",
    styleWarm: "Ciepły i ekspresyjny",
    styleDramatic: "Dramatyczny",
    ttsPlaceholder: "Wpisz tutaj tekst...",
    generateSpeech: "Generuj mowę",
    downloadAudio: "Pobierz audio",
    enterText: "Najpierw wpisz tekst.",
    generatingSpeech: "Generowanie mowy...",
    speechSuccess: "Mowa została wygenerowana.",
    speechFailed: "Nie udało się wygenerować mowy.",
    invalidImage: "Ten plik nie wygląda na obraz. Użyj PNG, JPG lub WEBP.",
    imageTooLarge: "Obraz ma ponad 8 MB. Spróbuj go skompresować.",
    readyPrompt: "Gotowe. Wpisz opis i kliknij Generuj wideo.",
    submitting: "Wysyłanie zadania do GPU. Może to potrwać minutę lub dwie.",
    done: "Gotowe. Miniatura została zapisana w historii poniżej.",
    failed: "Błąd:",
    failedHint: "Możesz spróbować ponownie; długie generowanie czasami przekracza limit czasu.",
    upload: "Przesyłanie obrazu...",
    queue: "Oczekiwanie w kolejce GPU...",
    warmingWeights: "Ładowanie modelu Wan 2.2...",
    diffusing: "Generowanie klatek...",
    stitching: "Składanie wideo...",
    almostThere: "Prawie gotowe. Pierwsze uruchomienie może potrwać minutę lub dwie...",
    malformedResult: "Serwer zwrócił nieprawidłowy wynik.",
    noVideoUrl: "Zadanie zakończone, ale nie otrzymano linku do wideo.",
    upstreamError: "Serwer zgłosił błąd.",
    connectionClosed: "Połączenie zostało przerwane przed zakończeniem wideo. Spróbuj ponownie lub skróć czas trwania."
  }
};

const languageSelect = document.querySelector<HTMLSelectElement>("[data-language]");

function getInitialLanguage(): Language {
  const supported = Object.keys(translations) as Language[];
  try {
    const saved = localStorage.getItem("niftyvid-language");
    if (saved && supported.includes(saved as Language)) return saved as Language;
  } catch {
    // Storage may be unavailable; use the browser language instead.
  }

  const browserLanguage = (navigator.language || "en").toLowerCase();
  if (browserLanguage.startsWith("pt")) return "pt";
  const match = supported.find((lang) => browserLanguage === lang || browserLanguage.startsWith(`${lang}-`));
  return match || "en";
}

let currentLanguage: Language = getInitialLanguage();

function t(key: string): string {
  return translations[currentLanguage][key] ?? translations.en[key] ?? key;
}

function applyLanguage(language: Language) {
  currentLanguage = language;

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (key) element.textContent = t(key);
  });

  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (key) element.placeholder = t(key);
  });

  if (languageSelect) languageSelect.value = language;

  try {
    localStorage.setItem("niftyvid-language", language);
  } catch {
    // The selection still applies for this page view.
  }

  if (state.file && !state.busy && !promptEl.value.trim()) {
    setStatus(t("readyPrompt"));
  }
}

if (languageSelect) {
  languageSelect.addEventListener("change", () => {
    const selected = languageSelect.value as Language;
    if (selected in translations) applyLanguage(selected);
  });
}

const $ = <T extends Element>(sel: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el;
};

const dropzone = $<HTMLLabelElement>("[data-dropzone]");
const fileInput = $<HTMLInputElement>("[data-file-input]");
const dropEmpty = $<HTMLDivElement>("[data-dropzone-empty]");
const dropPreview = $<HTMLImageElement>("[data-dropzone-preview]");
const promptEl = $<HTMLTextAreaElement>("[data-prompt]");
const durationEl = $<HTMLInputElement>("[data-duration]");
const durationVal = $<HTMLSpanElement>("[data-duration-value]");
const stepsEl = $<HTMLInputElement>("[data-steps]");
const stepsVal = $<HTMLSpanElement>("[data-steps-value]");
const generateBtn = $<HTMLButtonElement>("[data-generate]");
const buttonLabel = $<HTMLSpanElement>("[data-button-label]");
const spinnerEl = $<HTMLSpanElement>("[data-spinner]");
const statusEl = $<HTMLParagraphElement>("[data-status]");
const resultEmpty = $<HTMLDivElement>("[data-result-empty]");
const resultLoad = $<HTMLDivElement>("[data-result-loading]");
const loadingMsg = $<HTMLParagraphElement>("[data-loading-message]");
const resultVideo = $<HTMLVideoElement>("[data-result-video]");
const downloadLink = $<HTMLAnchorElement>("[data-download]");
const historyWrap = $<HTMLDivElement>("[data-history-wrap]");
const historyList = $<HTMLUListElement>("[data-history]");

const state = {
  file: null as File | null,
  busy: false
};

type StatusTone = "info" | "error" | "success";

function setStatus(text: string, tone: StatusTone = "info") {
  statusEl.textContent = text;
  statusEl.classList.remove("text-rose-400", "text-mint-glow", "text-slate-500");
  statusEl.classList.add(
    tone === "error" ? "text-rose-400" : tone === "success" ? "text-mint-glow" : "text-slate-500"
  );
}

function refreshGenerateButton() {
  const ready = !!state.file && promptEl.value.trim().length > 0 && !state.busy;
  generateBtn.disabled = !ready;
}

function acceptFile(file: File) {
  const MAX_BYTES = 8 * 1024 * 1024;

  if (!file.type.startsWith("image/")) {
    setStatus(t("invalidImage"), "error");
    return;
  }
  if (file.size > MAX_BYTES) {
    setStatus(t("imageTooLarge"), "error");
    return;
  }

  state.file = file;

  const reader = new FileReader();
  reader.onload = () => {
    dropPreview.src = reader.result as string;
    dropPreview.classList.remove("hidden");
    dropEmpty.classList.add("hidden");
  };
  reader.readAsDataURL(file);

  refreshGenerateButton();
  setStatus(t("readyPrompt"));
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) acceptFile(file);
});

["dragenter", "dragover"].forEach((eventName) =>
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.setAttribute("data-active", "true");
  })
);

["dragleave", "drop"].forEach((eventName) =>
  dropzone.addEventListener(eventName, () => dropzone.setAttribute("data-active", "false"))
);

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  const file = (event as DragEvent).dataTransfer?.files?.[0];
  if (file) acceptFile(file);
});

window.addEventListener("paste", (event: ClipboardEvent) => {
  const file = event.clipboardData?.files?.[0];
  if (file) acceptFile(file);
});

function bindRange(input: HTMLInputElement, display: HTMLSpanElement, suffix = "") {
  const sync = () => (display.textContent = input.value + suffix);
  input.addEventListener("input", sync);
  sync();
}

bindRange(durationEl, durationVal, "s");
bindRange(stepsEl, stepsVal);
promptEl.addEventListener("input", refreshGenerateButton);

function setBusy(busy: boolean) {
  state.busy = busy;
  spinnerEl.classList.toggle("hidden", !busy);
  buttonLabel.textContent = busy ? t("generating") : t("generateVideo");
  refreshGenerateButton();
}

function showResultState(status: "empty" | "loading" | "ready") {
  resultEmpty.classList.toggle("hidden", status !== "empty");
  resultLoad.classList.toggle("hidden", status !== "loading");
  resultVideo.classList.toggle("hidden", status !== "ready");
  downloadLink.classList.toggle("hidden", status !== "ready");
}

function startLoadingMessages(): () => void {
  const messages = [
    t("upload"),
    t("queue"),
    t("warmingWeights"),
    t("diffusing"),
    t("stitching"),
    t("almostThere")
  ];
  let index = 0;
  loadingMsg.textContent = messages[0]!;
  const handle = window.setInterval(() => {
    index = Math.min(index + 1, messages.length - 1);
    loadingMsg.textContent = messages[index]!;
  }, 8000);
  return () => window.clearInterval(handle);
}

generateBtn.addEventListener("click", async () => {
  if (!state.file) return;

  setBusy(true);
  showResultState("loading");
  setStatus(t("submitting"));

  const stopMessages = startLoadingMessages();

  try {
    const form = new FormData();
    form.append("image", state.file);
    form.append(
      "params",
      JSON.stringify({
        prompt: promptEl.value.trim(),
        duration_seconds: parseFloat(durationEl.value),
        steps: parseInt(stepsEl.value, 10)
      })
    );

    const response = await fetch(`${WORKER_URL}/generate`, {
      method: "POST",
      body: form
    });

    if (!response.ok || !response.body) {
      throw new Error(await readErrorMessage(response));
    }

    const videoUrl = await consumeSseUntilComplete(response.body);

    resultVideo.src = videoUrl;
    downloadLink.href = videoUrl;
    downloadLink.setAttribute("download", `nifty-vid-${Date.now()}.mp4`);
    showResultState("ready");
    setStatus(t("done"), "success");
    addToHistory(videoUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setStatus(`${t("failed")} ${message}. ${t("failedHint")}`, "error");
    showResultState("empty");
  } finally {
    stopMessages();
    setBusy(false);
  }
});

async function consumeSseUntilComplete(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split(/\r?\n\r?\n/);
    buffer = parts.pop() ?? "";

    for (const raw of parts) {
      const event = parseSseEvent(raw);
      if (!event) continue;

      if (event.name === "complete") {
        let payload: unknown;
        try {
          payload = JSON.parse(event.data);
        } catch {
          throw new Error(t("malformedResult"));
        }

        const first = Array.isArray(payload) ? payload[0] : null;
        const url = extractVideoUrl(first);
        if (!url) throw new Error(t("noVideoUrl"));
        return url;
      }

      if (event.name === "error") {
        let message = event.data;
        try {
          const parsed = JSON.parse(event.data);
          if (typeof parsed === "string") message = parsed;
        } catch {
          // Keep the raw upstream message.
        }
        throw new Error(message || t("upstreamError"));
      }
    }
  }

  throw new Error(t("connectionClosed"));
}

function parseSseEvent(raw: string): { name: string; data: string } | null {
  let name = "message";
  const dataLines: string[] = [];

  for (const line of raw.split("\n")) {
    if (line.startsWith("event:")) {
      name = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) return null;
  return { name, data: dataLines.join("\n") };
}

const HF_SPACE_BASE = "https://cbensimon-wan2-2-fp8da-aoti-preview2.hf.space";

function extractVideoUrl(fileData: unknown): string | null {
  if (!fileData) return null;

  if (typeof fileData === "string") {
    return `${HF_SPACE_BASE}/gradio_api/file=${fileData}`;
  }

  if (typeof fileData === "object") {
    const file = fileData as { url?: string; path?: string };
    if (file.url) return file.url;
    if (file.path) return `${HF_SPACE_BASE}/gradio_api/file=${file.path}`;
  }

  return null;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.clone().json();
    if (body && typeof body.error === "string") return body.error;
  } catch {
    // Fall through to plain text.
  }

  const text = await response.text().catch(() => "");
  return text || `${response.status} ${response.statusText}`;
}

function addToHistory(url: string) {
  historyWrap.classList.remove("hidden");

  const item = document.createElement("li");
  item.className =
    "shrink-0 rounded-md border border-ink-700 overflow-hidden cursor-pointer hover:border-mint-dim transition";

  const video = document.createElement("video");
  video.src = url;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.className = "w-32 h-20 object-cover";

  item.addEventListener("mouseenter", () => video.play().catch(() => {}));
  item.addEventListener("mouseleave", () => {
    video.pause();
    video.currentTime = 0;
  });
  item.addEventListener("click", () => {
    resultVideo.src = url;
    downloadLink.href = url;
    showResultState("ready");
  });

  item.appendChild(video);
  historyList.prepend(item);
}

// ---------- Gemini Text to Speech ----------

const ttsText = document.querySelector<HTMLTextAreaElement>("[data-tts-text]");
const ttsButton = document.querySelector<HTMLButtonElement>("[data-tts-generate]");
const ttsVoice = document.querySelector<HTMLSelectElement>("[data-tts-voice]");
const ttsStyle = document.querySelector<HTMLSelectElement>("[data-tts-style]");
const ttsStatus = document.querySelector<HTMLParagraphElement>("[data-tts-status]");
const ttsResult = document.querySelector<HTMLDivElement>("[data-tts-result]");
const ttsAudio = document.querySelector<HTMLAudioElement>("[data-tts-audio]");
const ttsDownload = document.querySelector<HTMLAnchorElement>("[data-tts-download]");

let ttsAudioUrl: string | null = null;

ttsButton?.addEventListener("click", async () => {
  const text = ttsText?.value.trim();

  if (!text) {
    if (ttsStatus) ttsStatus.textContent = t("enterText");
    return;
  }

  if (ttsStatus) ttsStatus.textContent = t("generatingSpeech");
  ttsButton.disabled = true;

  try {
    const response = await fetch(`${WORKER_URL}/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        voice: ttsVoice?.value || "Kore",
        style: ttsStyle?.value || "Natural, clear and friendly"
      })
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }

    const audioBlob = await response.blob();

    if (ttsAudioUrl) URL.revokeObjectURL(ttsAudioUrl);
    ttsAudioUrl = URL.createObjectURL(audioBlob);

    if (ttsAudio) ttsAudio.src = ttsAudioUrl;
    if (ttsDownload) ttsDownload.href = ttsAudioUrl;
    ttsResult?.classList.remove("hidden");

    if (ttsStatus) ttsStatus.textContent = t("speechSuccess");
  } catch (error) {
    if (ttsStatus) {
      const message = error instanceof Error ? error.message : t("speechFailed");
      ttsStatus.textContent = message;
    }
  } finally {
    ttsButton.disabled = false;
  }
});

// Apply the saved/browser language after all page elements and handlers exist.
applyLanguage(currentLanguage);
showResultState("empty");
refreshGenerateButton();