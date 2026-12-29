'use strict';
// The two guide entries have reviewed text. Label them in the chat and
// include them in the next model turn so follow-up questions keep context.
function guideEntry(message){
  const query=message.trim().toLowerCase().replace(/[?!.]+$/u,'').replace(/\s+/gu,' ');
  const sky=[
    /^(?:неге |неліктен )?аспан (?:неге |неліктен )?көк(?: түсті| болып көрінеді)?$/,
    /^почему небо (?:голубое|синее)$/,
    /^why is the sky blue$/
  ].findIndex(r=>r.test(query));
  if(sky>=0 && (sky!==0 || /неге|неліктен/.test(query)))return {emotion:'joy',guide:true,answer:[
    'Күн сәулесінде түрлі түстер бар. Ауадағы молекулалар қысқа толқынды көк жарықты ұзын толқынды қызыл жарыққа қарағанда көбірек шашыратады. Сондықтан Күнге тікелей қарамай, басқа жаққа көз салсақ та, көзімізге жан-жақтан көк жарық келеді. Бұл құбылыс Рэлей шашырауы деп аталады. Қаласаңыз, күн батқанда аспанның неге қызаратынын да түсіндіріп берейін.',
    'Дело в рассеянии света. В солнечном свете есть разные цвета. Молекулы воздуха сильнее рассеивают короткие голубые волны, чем длинные красные. Поэтому даже вдали от Солнца к нам со всех сторон приходит голубой свет. Это называют рэлеевским рассеянием. Хотите узнать, почему на закате небо краснеет?',
    'Air scatters sunlight. Sunlight contains many colors, and air molecules scatter short blue wavelengths more strongly than long red ones. So even when you look away from the Sun, blue light reaches your eyes from across the sky. This is called Rayleigh scattering. Would you like to hear why the sky turns red at sunset?'
  ][sky]};
  const build=[/^(?:серік|серик|serik) қалай жұмыс істейді$/,/^как работает (?:серик|serik)$/,/^how does serik work$/].findIndex(r=>r.test(query));
  if(build>=0)return {emotion:'joy',guide:true,answer:[
    'SERIK-тің негізгі бағдарламасы ноутбукте жұмыс істейді. Микрофоннан келген сөзді мәтінге айналдырып, жергілікті модель жауап құрайды. Дауыс синтезі дайын сөйлемдерді оқиды. Экрандағы көздер әңгімеге қарай өзгереді. Екі дисплейі бар ESP32 тақтасын USB арқылы қосуға болады. Қазір дөңгелектер мен проектордың басқаруы демо режимінде.',
    'Основная программа SERIK работает на ноутбуке. Она распознаёт речь, передаёт текст локальной модели и начинает озвучивать ответ по частям. Выражение глаз меняется по ходу разговора. Через USB можно подключить ESP32 с двумя дисплеями. Колёса и питание проектора пока работают в симуляторе.',
    'SERIK runs on the laptop. It transcribes your speech, asks a local language model and reads out the answer in chunks. The eyes react to the conversation. You can connect an ESP32 with two displays over USB. Wheel motion and projector power are still simulated.'
  ][build]};
  return null;
}
// Handle exact short requests immediately. Open-ended questions go to the model.
function robotRequest(message){
  const request=message.toLowerCase().replace(/ё/g,'е').replace(/[!?.,:;…\-]/g,' ').replace(/\s+/g,' ').trim()
    .replace(/^(?:серік|серик|serik) /,'');
  return [
    /^(?:маған )?(?:тағы )?(?:бір )?әзіл айт(?:шы)?$|^(?:расскажи|скажи) (?:мне )?(?:ещ[её] )?(?:шутку|анекдот)$|^tell (?:me )?(?:a|another) joke$/,
    /^(жүрек көрсет(ші)?|мен сені жақсы көремін|покажи сердечк[ои]|я тебя люблю|show (me )?(a )?hearts?|i love you)$/,
    /^(сағат неше|қазір сағат неше|который час|сколько времени|what time is it|tell me the time)$/,
    /^(қуатың қанша|батарея|батарея қанша|сколько заряда|заряд батареи|battery( level)?|how much battery is left)$/,
    /^(менде қанша (монета|тиын) бар|монета|сколько у меня монет|мои монеты|my coins|how many coins do i have)$/,
    /^(жарық(ты өзгерт)?|подсветка|измени подсветку|change (the )?lights|ойын ойнайық|давай сыграем|игры|play a game)$/,
    /^(таймер|таймерді аш|открой таймер|open timer|еске салғыштар|напоминания|reminders|тыныс алу|давай подышим|breathe|жаңбыр|включи дождь|play rain sounds)$/
  ].some(rule=>rule.test(request));
}

// Presets remain available as a labelled fallback when the local model is unavailable.
function conversation(){
  let previous='',joke=0,topic=0,nickname='';
  return function replyTo(message){
    const text=message.toLocaleLowerCase().replace(/ё/g,'е').replace(/[!?.,:;…\-]/g,' ').replace(/\s+/g,' ').trim();
    const local=(kk,ru,en)=>({kk,ru,en})[lang];
    const result=(emotion,answer,next='',button='')=>{
      previous=next;return {emotion,answer,button};
    };
    const name=nickname||user.name;
    const yes=/^(иә|иа|ия|әрине|да|давай|хочу|ага|yes|sure|ok|okay|why not)( |$)/.test(text);
    const again=/тағы|басқа|еще|другую|опять|again|another/.test(text);
    if(/уақы[тд]|сағат|сағаты|который час|сколько времени|время|what time|the time/.test(text)){
      const now=new Date(),time=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
      return result('surprise',local(`Қазір сағат ${time}.`,`Сейчас ${time}.`,`It’s ${time}.`));
    }
    if(/заряд|қуат|батаре|battery/.test(text)){
      const n=robot.battery;
      return result('joy',local(`Қуатым ${n} пайыз.`,`Заряд батареи ${n} процентов.`,`My battery is at ${n} percent.`));
    }
    if(/монет|тиын|coins?/.test(text)){
      const n=wallet.balance;
      return result('surprise',local(`Сізде ${n} монета бар. Тағы бір ойын ойнаймыз ба?`,`На счету ${n} монет. Сыграем ещё?`,`You have ${n} coins. Want to play?`),'play','arcade');
    }
    if(/менің атым кім|мен кіммін|как меня зовут|my name$|who am i/.test(text))
      return result('joy',local(`Сіздің атыңыз ${name}.`,`Вас зовут ${name}.`,`Your name is ${name}.`));
    const named=text.match(/^(?:менің атым|мені|меня зовут|зови меня|my name is|call me) ([\p{L}]{2,24})(?: деп ата)?$/u);
    if(named){
      nickname=named[1][0].toLocaleUpperCase()+named[1].slice(1);
      return result('heart',local(`Танысқаныма қуаныштымын, ${nickname}!`,`Приятно познакомиться, ${nickname}!`,`Nice to meet you, ${nickname}!`));
    }
    if(/кімсің|атын кім|атың|сен кім|кто ты|ты кто|тебя зовут|твое имя|your name|who are you/.test(text))
      return result('joy',local('Мен Серікпін. Мен сізбен сөйлесіп, көңіл күйімді көзіммен көрсете аламын.','Я Серик, робот-помощник. Умею разговаривать и выражать эмоции глазами.','I’m Serik, your companion robot. I can chat and show how I feel with my eyes.'));
    if(/жүрек|жақсы көр|ұнатам|люблю|сердеч|сердц|любиш|love you|heart|hug/.test(text))
      return result('heart',local('Сізге кішкентай жүрек сыйлаймын!','Вот вам сердечки от меня!','Here are two little hearts for you!'));
    if(/жалғыз|сағын|одинок|одиноч|мне один|скучаю по|lonely|alone|miss my/.test(text))
      return result('gentle',local('Жалғызсырап жүрсіз бе? Мен тыңдап тұрмын. Қазір кіммен сөйлескіңіз келеді?','Одиноко бывает тяжело. Я слушаю. С кем вам хотелось бы сейчас поговорить?','Feeling lonely can be hard. I’m listening. Who would you like to talk to right now?'),'someone');
    if(/көңілсіз|көңіл күйім жоқ|жаман|қиын|ренжі|мұң|мұңай|шарша|жыла|нашар|груст|тоск|устал|плох|печал|тяжел|тревож|расстро|not good|unhappy|sad|tired|upset|worr|bad day|anxious/.test(text))
      return result('gentle',local('Бүгін оңай болмаған сияқты. Бір минут бірге тыныстаймыз ба?','Похоже, день выдался непростым. Хотите минутку подышать вместе?','Sounds like a tough day. Would you like a minute to breathe together?'),'breath','breathe');
    if(/дем ала|тыныс|подыш|дыхани|breathe|breathing/.test(text)||(yes&&previous==='breath'))
      return result('gentle',local('Гүл ашылғанда дем алыңыз, жабылғанда дем шығарыңыз. Бастау үшін төмендегі батырманы басыңыз.','Вдох на раскрытии цветка, выдох на закрытии. Начните кнопкой внизу.','Breathe in as the flower opens and out as it closes. Tap below to start.'),'','breathe');
    if(/әзіл|күлдір|анекдот|шутк|пошути|рассмеши|joke|funny/.test(text)||(previous==='joke'&&(again||yes))){
      const jokes=[
        local('Робот неге таңертең жаттығады? Күні бойы қуатты болу үшін!','Что говорит робот утром? Сначала зарядка, потом зарядка!','Why did the robot take a nap? It needed to recharge its batteries!'),
        local('Робот шаңсорғыш досыма қонаққа бардым. Ол мені бірден айналып өтті!','Зашёл в гости к роботу-пылесосу. А он меня обошёл стороной!','I visited my robot vacuum friend. He just kept going around in circles!'),
        local('Компьютер неге тоңып қалды? Барлық терезесі ашық екен!','Почему компьютер замёрз? У него все окна открыты!','Why was the computer cold? It left all its windows open!')];
      const next=result('joy',jokes[joke++%jokes.length],'joke');
      next.topic='joke';
      return next;
    }
    if(/ұйық|қайырлы түн|(^| )спи( |$)|пора спать|спокойной ночи|good ?night|sleep/.test(text))
      return result('sleepy',local('Қайырлы түн! Жақсы демалыңыз.','Спокойной ночи! Хорошего отдыха.','Good night! Rest well.'));
    if(/таңғал|таң қал|удив|surpris|wow/.test(text))
      return result('surprise',local('Ой, мынаған қараңыз! Көздерім үлкейіп кетті!','Ого! Смотрите, как у меня округлились глаза!','Wow! Look how wide my eyes are!'));
    if(/жарық|түсі|түст[іе]|подсвет|цвет|lights?|colou?r/.test(text))
      return result('surprise',local('Профильде көзімнің, корпусымның және жарық жолағының түсін өзгерте аласыз.','В профиле можно поменять цвет моих глаз, корпуса и подсветки.','You can change my eyes, body and light strip in your profile.'),'','profile');
    if(/ойын|ойнай|игра|игру|сыгра|поигра|play(?! rain sounds)|game/.test(text)||(yes&&previous==='play'))
      return result('surprise',local('Жарысқа түсейік немесе есте сақтау ойынын ойнайық!','Можем устроить гонку или проверить память!','Let’s race or play a memory game!'),'','arcade');
    if(/еске сал|напомин|напомни|remind/.test(text))
      return result('gentle',local('Еске салғыштардан уақыт пен хабарламаны таңдаңыз.','Откройте напоминания и задайте время и текст.','Open reminders and choose the time and message.'),'','remind');
    if(/жаңбыр|табиғат|дожд|природ|звезд|rain|nature/.test(text))
      return result('heart',local('Тыныш көрініс таңдайық. Жаңбыр дыбысын да қосуға болады.','Давайте выберем пейзаж. Можно включить звук дождя.','Let’s choose a landscape. You can turn on rain sounds too.'),'','scenery');
    if(/таймер|timer/.test(text))
      return result('joy',local('Қанша минут қажет? Таймерден уақытты таңдаңыз.','Сколько минут нужно? Выберите время на таймере.','How many minutes? Pick a duration on the timer.'),'','focusTime');
    if(/қалайсың|қалың қалай|қалайсын|халің|не хабар|қал қалай|как дела|как ты|как настроение|how are you|how is it going|^hello our you$/.test(text))
      return result('joy',local('Жақсымын, рақмет! Ал сіздің көңіл күйіңіз қалай?','У меня всё хорошо, спасибо! А у вас какое настроение?','I’m doing well, thanks! How are you feeling?'),'mood');
    if(/с[әа]лем|сал[ая]м|қайырлы|амансы|привет|здравств|доброе|добрый|hello|hey|^hi( |$)|good morning/.test(text))
      return result('joy',local(`Сәлем, ${name}! Бүгін сізді не қуантты?`,`Привет, ${name}! Что вас сегодня порадовало?`,`Hi, ${name}! What made you smile today?`),'day');
    if(/рахмет|рақмет|спасибо|благодар|thank/.test(text))
      return result('heart',local('Сізбен сөйлескеніме қуаныштымын!','Рад нашему разговору!','I’m glad we got to talk!'));
    if(/сау бол|көріскенше|пока$|до свидания|bye|see you/.test(text))
      return result('heart',local('Келесі кездескенше! Күніңіз сәтті өтсін.','До встречи! Пусть день пройдёт хорошо.','See you soon! Have a lovely day.'));
    if(/жақсы|тамаша|қуанышты|керемет|күл|ура|хорош|отлично|супер|радост|улыб|happy|great|good|smile/.test(text))
      return result('joy',local('Қандай жақсы! Осы сәтті күнделікке жазып қойғыңыз келе ме?','Как здорово! Хотите сохранить этот момент в дневнике?','That’s great! Would you like to save that moment in your journal?'),'diary','together');
    if(previous==='someone')return result('heart',local('Ол кісіге «Сізді бүгін есіме алдым» деп жазып көрсеңіз қалай?','Как насчёт короткого сообщения этому человеку? Можно начать со слов «Вспомнил о тебе».','Maybe send them a short message. You could start with “I was thinking of you.”'));
    if(previous==='diary'&&yes)return result('joy',local('«Бірге» бөлімінен күнделікті ашыңыз.','Откройте дневник в разделе «Вместе».','Open the journal in Together.'),'','together');
    if(previous==='day'||previous==='mood')
      return result('gentle',local('Осы туралы көбірек айтып бересіз бе?','Расскажете об этом немного больше?','Would you like to tell me more about it?'),'detail');
    if(/әңгіме|сұрақ|сөйлес|поговор|спроси|вопрос|скучно|talk|question|bored/.test(text)||(previous==='topic'&&(again||yes)))
      return result('joy',t('q'+topic++%12),'topic');
    if(previous==='topic'||previous==='detail')
      return result('heart',local('Бөліскеніңізге рақмет. Тағы бір сұрақ қояйын ба?','Спасибо, что поделились. Задать ещё один вопрос?','Thanks for sharing. Can I ask you another question?'),'topic');
    return result('thinking',local('Мұны әзірге түсінбедім. Көңіл күйіңізді айтыңыз немесе менен әзіл сұраңыз.','Пока не понял. Расскажите о настроении или попросите меня пошутить.','I didn’t quite get that. Tell me how you feel or ask me for a joke.'));
  };
}

