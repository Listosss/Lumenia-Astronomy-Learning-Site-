require("dotenv").config();

const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const ADMIN_EMAIL = "admin@lumenia.local";
const ADMIN_USERNAME = "LumeniaAdmin";
const ADMIN_PASSWORD = "admin12345";

const chaptersSeed = [
  {
    slug: "azy",
    title: "Глава 1: Азы",
    description: "Основы оптики и небесные координаты.",
    orderIndex: 1,
    lessons: [
      {
        slug: "optics-basics",
        title: "Оптика телескопа: база",
        subtitle: "Что влияет на четкость и светосилу телескопа.",
        description: "Фокус, апертура и увеличение простыми словами.",
        difficulty: "Легкий",
        duration: "22 мин",
        tags: ["Оптика", "Телескоп"],
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
        quizImageUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
        orderIndex: 1,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content:
              "Апертура - диаметр объектива телескопа. Чем она больше, тем больше света собирает прибор.",
          },
          {
            type: "text",
            content:
              "В любительской астрономии апертура часто важнее заявленного увеличения: слабые туманности, звездные скопления и детали на планетах становятся заметнее именно за счет собранного света.",
          },
          {
            type: "image",
            url: "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
            caption: "Космический телескоп Hubble как пример оптической системы",
          },
          {
            type: "text",
            content:
              "Увеличение = фокус телескопа / фокус окуляра. Слишком большое увеличение ухудшает четкость.",
          },
          {
            type: "text",
            content:
              "На практике полезное увеличение ограничено атмосферой и качеством оптики. Если изображение дрожит или темнеет, лучше уменьшить увеличение и добиться устойчивого фокуса.",
          },
        ],
        questions: [
          {
            text: "Что в первую очередь определяет светосилу телескопа?",
            options: ["Цвет корпуса", "Апертура", "Тип искателя", "Высота штатива"],
            correct: 1,
            xp: 50,
          },
          {
            text: "Как считать увеличение телескопа?",
            options: [
              "Окуляр / фокус телескопа",
              "Фокус телескопа / фокус окуляра",
              "Апертура / диаметр окуляра",
              "Фиксированное значение",
            ],
            correct: 1,
            xp: 50,
          },
          {
            text: "Почему чрезмерное увеличение вредно?",
            options: [
              "Картинка темнеет и теряет резкость",
              "Телескоп ломается",
              "Звезды исчезают",
              "Ничего не меняется",
            ],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что обычно важнее новичку?",
            options: ["Максимальное увеличение", "Четкий фокус и стабильный штатив", "Дорогой окуляр", "Большой вес"],
            correct: 1,
            xp: 50,
          },
          {
            text: "Что дает большая апертура?",
            options: ["Больше света", "Меньше света", "Автонаведение", "Снижение цены"],
            correct: 0,
            xp: 50,
          },
        ],
      },
      {
        slug: "sky-coordinates",
        title: "Небесные координаты",
        subtitle: "Азимут и высота для быстрого поиска объектов.",
        description: "Как читать высоту и азимут для поиска объектов.",
        difficulty: "Легкий",
        duration: "20 мин",
        tags: ["Координаты", "Навигация"],
        imageUrl: "https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?auto=format&fit=crop&w=1200&q=80",
        quizImageUrl: "https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?auto=format&fit=crop&w=1200&q=80",
        orderIndex: 2,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content: "Азимут задает направление по горизонту, а высота - угол над горизонтом.",
          },
          {
            type: "image",
            url: "https://commons.wikimedia.org/wiki/Special:FilePath/Azimuth-Altitude%20schematic.svg",
            caption: "Схема горизонтальной системы координат: азимут и высота",
          },
          {
            type: "text",
            content:
              "Азимут обычно отсчитывают по горизонту от севера по часовой стрелке: восток около 90 градусов, юг около 180, запад около 270. Высота показывает, насколько объект поднят над горизонтом.",
          },
          {
            type: "text",
            content: "В горизонтальной системе координаты меняются в течение ночи из-за вращения Земли.",
          },
          {
            type: "image",
            url: "https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?auto=format&fit=crop&w=1200&q=80",
            caption: "Звездное небо удобно читать через высоту и азимут",
          },
        ],
        questions: [
          {
            text: "Что показывает азимут?",
            options: ["Направление вдоль горизонта", "Расстояние до звезды", "Температуру", "Яркость"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что показывает высота объекта?",
            options: ["Угол над горизонтом", "Фокус", "Тип окуляра", "Время восхода"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Почему координаты меняются ночью?",
            options: ["Из-за вращения Земли", "Из-за фаз Луны", "Из-за облаков", "Не меняются"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Высота 0 градусов означает:",
            options: ["Объект на горизонте", "Объект в зените", "Объект под землей", "Объект на юге"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что помогает выбрать направление поворота?",
            options: ["Азимут", "Увеличение", "Апертура", "Фаза Луны"],
            correct: 0,
            xp: 50,
          },
        ],
      },
      {
        slug: "telescope-preparation",
        title: "Подготовка к наблюдениям",
        subtitle: "Чек-лист перед выходом: от погоды до настройки искателя.",
        description: "Практический план подготовки телескопа и условий наблюдения.",
        difficulty: "Легкий",
        duration: "18 мин",
        tags: ["Практика", "Телескоп"],
        imageUrl: "https://cs12.pikabu.ru/post_img/big/2020/06/27/4/1593236212186091191.png",
        quizImageUrl: "https://cs12.pikabu.ru/post_img/big/2020/06/27/4/1593236212186091191.png",
        orderIndex: 3,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content:
              "Перед наблюдениями проверьте прогноз облачности, прозрачность атмосферы и силу ветра. Даже хороший телескоп не даст качественную картинку при плохой погоде.",
          },
          {
            type: "text",
            content:
              "Дайте оптике время на термостабилизацию: обычно 20-40 минут. Это снижает внутренние тепловые потоки и повышает четкость изображения.",
          },
          {
            type: "image",
            url: "https://cs12.pikabu.ru/post_img/big/2020/06/27/4/1593236212186091191.png",
            caption: "Экваториальная монтировка и телескоп перед началом сессии",
          },
          {
            type: "text",
            content:
              "Искатель должен быть заранее юстирован по удаленному наземному объекту днем. Ночью это экономит время и помогает быстро наводиться на цели.",
          },
          {
            type: "text",
            content:
              "Соберите базовый набор: красный фонарь, запасной аккумулятор, тряпка от росы и список целей на вечер. План наблюдений повышает эффективность каждой сессии.",
          },
        ],
        questions: [
          {
            text: "Зачем телескопу нужна термостабилизация перед наблюдением?",
            options: [
              "Чтобы повысить резкость и уменьшить тепловые искажения",
              "Чтобы увеличить кратность окуляра",
              "Чтобы ускорить вращение монтировки",
              "Чтобы экономить заряд фонаря",
            ],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что лучше сделать с искателем до ночной сессии?",
            options: [
              "Юстировать по удаленному объекту днем",
              "Снять его для облегчения трубы",
              "Использовать только на высокой кратности",
              "Заклеить линзу от пыли",
            ],
            correct: 0,
            xp: 50,
          },
          {
            text: "Какой фонарь предпочтителен для астронома ночью?",
            options: ["Красный", "Белый", "Ультрафиолетовый", "Зеленый мигающий"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что из списка напрямую влияет на качество наблюдений?",
            options: ["Прозрачность атмосферы", "Цвет корпуса телескопа", "Длина ремня сумки", "Марка блокнота"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Почему полезно заранее составить список объектов?",
            options: [
              "Чтобы не тратить время на хаотичный поиск",
              "Чтобы снизить высоту горизонта",
              "Чтобы увеличить апертуру телескопа",
              "Чтобы убрать турбулентность атмосферы",
            ],
            correct: 0,
            xp: 50,
          },
        ],
      },
    ],
  },
  {
    slug: "planety",
    title: "Глава 2: Планеты",
    description: "Наблюдение Венеры, Юпитера и Сатурна.",
    orderIndex: 2,
    lessons: [
      {
        slug: "planet-basics",
        title: "Планеты: основы наблюдений",
        subtitle: "Как отличать планеты от звезд и когда их наблюдать.",
        description: "Как отличать планеты от звезд и что наблюдать в городе.",
        difficulty: "Средний",
        duration: "30 мин",
        tags: ["Планеты", "Наблюдения"],
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/8/85/Venus_globe.jpg",
        quizImageUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c7/Saturn_during_Equinox.jpg",
        orderIndex: 1,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content: "Планеты обычно мерцают слабее звезд, так как видны как маленькие диски.",
          },
          {
            type: "text",
            content:
              "Для наблюдателя планеты движутся рядом с эклиптикой. Поэтому если яркая точка находится около пути Луны и не сильно мерцает, это хороший кандидат на планету.",
          },
          {
            type: "image",
            url: "https://upload.wikimedia.org/wikipedia/commons/8/85/Venus_globe.jpg",
            caption: "Венера — одна из самых ярких планет для первых наблюдений",
          },
          {
            type: "text",
            content: "Самые удобные цели для старта: Венера, Юпитер, Сатурн.",
          },
          {
            type: "text",
            content:
              "Венера показывает фазы, Юпитер раскрывает спутники и облачные полосы, а Сатурн знаменит кольцами. Эти объекты хорошо подходят для первых наблюдений даже в городе.",
          },
        ],
        questions: [
          {
            text: "Что отличает планету от звезды на глаз?",
            options: ["Светит ровнее", "Всегда красная", "Всегда тусклая", "Видна только в телескоп"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Почему планеты мерцают слабее?",
            options: ["Их диск усредняет турбулентность атмосферы", "Они светят сами", "Они дальше звезд", "Из-за Луны"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Какая планета часто очень яркая вечером/утром?",
            options: ["Венера", "Нептун", "Уран", "Плутон"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что лучше всего для первых наблюдений в городе?",
            options: ["Яркие планеты", "Только галактики", "Только туманности", "Только кометы"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Где чаще всего ищут планеты?",
            options: ["Вблизи эклиптики", "Только у зенита", "Только на севере", "Где угодно случайно"],
            correct: 0,
            xp: 50,
          },
        ],
      },
      {
        slug: "jupiter-moons",
        title: "Юпитер и его спутники",
        subtitle: "Наблюдение Ио, Европы, Ганимеда и Каллисто.",
        description: "Галилеевы спутники в небольшой телескоп.",
        difficulty: "Средний",
        duration: "28 мин",
        tags: ["Планеты", "Телескоп"],
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Jupiter.jpg",
        quizImageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Jupiter.jpg",
        orderIndex: 2,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content: "Рядом с Юпитером можно увидеть 4 галилеевых спутника.",
          },
          {
            type: "text",
            content:
              "Ио, Европа, Ганимед и Каллисто выглядят как маленькие точки по обе стороны от планеты. Их положение заметно меняется уже за одну-две ночи.",
          },
          {
            type: "image",
            url: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Jupiter.jpg",
            caption: "Юпитер — яркая цель для наблюдения спутников",
          },
          {
            type: "text",
            content: "Расположение спутников меняется от ночи к ночи из-за орбитального движения.",
          },
          {
            type: "text",
            content:
              "Если вести журнал наблюдений, можно самостоятельно увидеть орбитальное движение спутников. Достаточно зарисовывать Юпитер и точки рядом с ним в одно и то же время.",
          },
        ],
        questions: [
          {
            text: "Сколько спутников Юпитера называют галилеевыми?",
            options: ["Четыре", "Два", "Шесть", "Восемь"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Почему расположение спутников меняется?",
            options: ["Они движутся по орбитам", "Из-за облаков", "Из-за Луны", "Телескоп вибрирует"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Что полезно вести при наблюдениях?",
            options: ["Журнал наблюдений", "Только фото", "Ничего", "Только прогноз погоды"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Можно ли увидеть спутники в небольшой телескоп?",
            options: ["Да", "Нет", "Только зимой", "Только в горах"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Юпитер обычно выглядит:",
            options: ["Ярким", "Тусклым", "Зеленым", "Невидимым"],
            correct: 0,
            xp: 50,
          },
        ],
      },
    ],
  },
  {
    slug: "sozvezdiya-i-zvezdy",
    title: "Глава 3: Созвездия и звезды",
    description: "Навигация по Полярной звезде и Ориону.",
    orderIndex: 3,
    lessons: [
      {
        slug: "polar-star",
        title: "Полярная звезда",
        subtitle: "Надежный ориентир для поиска севера ночью.",
        description: "Как находить главный северный ориентир.",
        difficulty: "Легкий",
        duration: "20 мин",
        tags: ["Созвездия", "Навигация"],
        imageUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
        quizImageUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
        orderIndex: 1,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content: "Полярная звезда почти не меняет положение в течение ночи.",
          },
          {
            type: "text",
            content:
              "Она находится близко к северному полюсу мира, поэтому остальные звезды кажутся вращающимися вокруг нее. Это делает Полярную удобным ориентиром на север.",
          },
          {
            type: "image",
            url: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
            caption: "Ковш Большой Медведицы помогает выйти к Полярной звезде",
          },
          {
            type: "text",
            content: "Линия через крайние звезды ковша помогает быстро найти север.",
          },
          {
            type: "text",
            content:
              "Высота Полярной над горизонтом примерно равна широте наблюдателя. Поэтому по ней можно не только найти север, но и грубо оценить географическую широту.",
          },
        ],
        questions: [
          {
            text: "Какой астеризм используют для поиска Полярной?",
            options: ["Ковш Большой Медведицы", "Пояс Ориона", "Южный Крест", "Летний треугольник"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Почему Полярная важна для навигации?",
            options: ["Указывает север", "Самая яркая", "Видна днем", "Самая близкая звезда"],
            correct: 0,
            xp: 50,
          },
          {
            text: "В каком полушарии Полярная - надежный ориентир?",
            options: ["Северном", "Южном", "В обоих", "Ни в одном"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Сколько отрезков откладывают от звезд-указателей ковша?",
            options: ["Около пяти", "Около двух", "Около одного", "Около десяти"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Как ведет себя Полярная ночью?",
            options: ["Почти неподвижна", "Быстро движется", "Исчезает", "Меняет цвет"],
            correct: 0,
            xp: 50,
          },
        ],
      },
      {
        slug: "orion-winter-sky",
        title: "Орион и зимнее небо",
        subtitle: "Как ориентироваться по Поясу Ориона и Сириусу.",
        description: "Ориентирование по Поясу Ориона и ярким звездам.",
        difficulty: "Легкий",
        duration: "25 мин",
        tags: ["Созвездия", "Наблюдения"],
        imageUrl: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1200&q=80",
        quizImageUrl: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1200&q=80",
        orderIndex: 2,
        baseXP: 50,
        theory: [
          {
            type: "text",
            content: "Пояс Ориона из трех звезд - удобный ориентир для новичков.",
          },
          {
            type: "text",
            content:
              "Орион хорошо виден зимними вечерами. Его легко узнать по трем почти ровно расположенным звездам пояса и двум ярким звездам: красноватой Бетельгейзе и голубоватому Ригелю.",
          },
          {
            type: "image",
            url: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1200&q=80",
            caption: "Созвездие Ориона — яркий ориентир зимнего неба",
          },
          {
            type: "text",
            content: "Линия пояса вниз ведет к Сириусу, вверх - к Альдебарану.",
          },
          {
            type: "text",
            content:
              "Через Орион удобно строить зимнюю карту неба: от пояса можно перейти к Сириусу, Альдебарану, Бетельгейзе и Ригелю, а затем найти соседние созвездия.",
          },
        ],
        questions: [
          {
            text: "Сколько звезд в Поясе Ориона?",
            options: ["Три", "Две", "Четыре", "Пять"],
            correct: 0,
            xp: 50,
          },
          {
            text: "К какой звезде ведет линия пояса вниз?",
            options: ["Сириус", "Вега", "Полярная", "Капелла"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Когда Орион особенно хорошо виден вечером?",
            options: ["Зимой", "Летом", "Весной", "Осенью"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Почему Орион удобен начинающим?",
            options: ["Его легко узнать по поясу", "Он всегда в зените", "Он из одной звезды", "Виден только в телескоп"],
            correct: 0,
            xp: 50,
          },
          {
            text: "Линия пояса вверх указывает на:",
            options: ["Альдебаран", "Арктур", "Денеб", "Ригель"],
            correct: 0,
            xp: 50,
          },
        ],
      },
    ],
  },
];

const glossarySeed = [
  {
    term: "Пульсар",
    definition:
      "Пульсар — это быстро вращающаяся нейтронная звезда с мощным магнитным полем. Из районов магнитных полюсов выходят узкие пучки излучения, и когда такой пучок периодически пересекает линию наблюдения Земли, мы видим регулярные импульсы. Благодаря высокой стабильности периода некоторые пульсары используют как очень точные космические часы.",
    category: "Звезды",
    sourceUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
    orderIndex: 1,
  },
  {
    term: "Квазар",
    definition:
      "Квазар — это чрезвычайно яркое активное ядро далекой галактики. Его энергия рождается не в звездах, а в раскаленном веществе, которое падает на сверхмассивную черную дыру и образует аккреционный диск. Квазары видны на огромных расстояниях и помогают изучать раннюю Вселенную, когда галактики только активно формировались.",
    category: "Галактики",
    sourceUrl: "https://upload.wikimedia.org/wikipedia/commons/4/4f/Black_hole_-_Messier_87_crop_max_res.jpg",
    orderIndex: 2,
  },
  {
    term: "Чёрная дыра",
    definition:
      "Чёрная дыра — область пространства-времени с настолько сильной гравитацией, что после пересечения горизонта событий ничто, даже свет, не может вернуться наружу. Наблюдать ее напрямую невозможно, но можно видеть влияние на окружающее вещество: нагретый аккреционный диск, быстрые орбиты звезд и гравитационное линзирование.",
    category: "Космология",
    sourceUrl: "https://upload.wikimedia.org/wikipedia/commons/4/4f/Black_hole_-_Messier_87_crop_max_res.jpg",
    orderIndex: 3,
  },
  {
    term: "Туманность",
    definition:
      "Туманность — межзвездное облако газа и пыли. Одни туманности являются областями звездообразования, где из плотных холодных участков рождаются новые звезды, другие остаются после взрывов сверхновых или представляют собой оболочки умирающих звезд. Их цвета зависят от состава газа и типа излучения соседних звезд.",
    category: "Объекты глубокого космоса",
    sourceUrl: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1200&q=80",
    orderIndex: 4,
  },
  {
    term: "Экзопланета",
    definition:
      "Экзопланета — планета, которая обращается вокруг другой звезды, не вокруг Солнца. Большинство таких миров находят транзитным методом, когда планета слегка затемняет свет своей звезды, или методом лучевых скоростей, когда гравитация планеты заставляет звезду едва заметно колебаться. Экзопланеты важны для поиска потенциально обитаемых миров.",
    category: "Планеты",
    sourceUrl: "https://upload.wikimedia.org/wikipedia/commons/8/85/Venus_globe.jpg",
    orderIndex: 5,
  },
  {
    term: "Галактика",
    definition:
      "Галактика — огромная гравитационно связанная система из звезд, газа, пыли, темной материи и часто сверхмассивной черной дыры в центре. Млечный Путь — наша галактика, имеющая спиральную структуру. Галактики бывают спиральными, эллиптическими и неправильными, а их столкновения могут запускать мощные вспышки звездообразования.",
    category: "Галактики",
    sourceUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
    orderIndex: 6,
  },
  {
    term: "Эклиптика",
    definition:
      "Эклиптика — видимый путь Солнца по небесной сфере в течение года. Вблизи этой линии располагаются созвездия зодиака, а также чаще всего видны Луна и планеты, потому что орбиты тел Солнечной системы лежат примерно в одной плоскости. Для наблюдателя знание эклиптики помогает понимать, где искать планеты.",
    category: "Навигация",
    sourceUrl: "https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?auto=format&fit=crop&w=1200&q=80",
    orderIndex: 7,
  },
  {
    term: "Апертура",
    definition:
      "Апертура — диаметр главной линзы или зеркала телескопа. Чем больше апертура, тем больше света собирает инструмент и тем более тусклые объекты можно увидеть. Апертура также влияет на предельное разрешение: крупный телескоп способен различать более мелкие детали, если атмосфера и качество оптики позволяют.",
    category: "Оптика",
    sourceUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
    orderIndex: 8,
  },
];

const achievementsSeed = [
  { code: "view_solar_system", title: "Рассмотреть Солнечную систему", description: "Открыть и изучить 3D модель планет.", icon: "/images/achievements/planets.png", xpReward: 50 },
  { code: "first_lesson", title: "Успешно завершить первый урок", description: "Закончить первый урок и тест.", icon: "/images/achievements/flag.png", xpReward: 60 },
  { code: "perfect_test", title: "Пройти тест на 100% с первой попытки", description: "Без ошибок с первого раза.", icon: "/images/achievements/trophy.png", xpReward: 100 },
  { code: "finish_module", title: "Завершить все уроки в одном модуле", description: "Пройти весь набор уроков.", icon: "/images/achievements/checklist.png", xpReward: 120 },
  { code: "reach_level_5", title: "Достигнуть 5-го уровня", description: "Накопить достаточно XP до 5 уровня.", icon: "/images/achievements/calendar.png", xpReward: 150 },
  { code: "glossary_5_terms", title: "Просмотреть 5 терминов в Глоссарии", description: "Открыть 5 разных терминов.", icon: "/images/achievements/book.png", xpReward: 80 },
  { code: "3_days_streak", title: "Заходить на сайт 3 дня подряд", description: "Серия посещений 3 дня подряд.", icon: "/images/achievements/calendar.png", xpReward: 100 },
  { code: "night_owl", title: "Пройти урок в ночное время", description: "Завершить урок в промежутке 00:00-06:00.", icon: "/images/achievements/window.png", xpReward: 50 },
  { code: "visit_404", title: "Попасть на страницу 404", description: "Открыть страницу not found.", icon: "/images/achievements/map.png", xpReward: 40 },
];

async function seedRoles() {
  const adminRole = await prisma.role.upsert({
    where: { code: "admin" },
    update: { title: "Administrator" },
    create: { code: "admin", title: "Administrator" },
  });

  const userRole = await prisma.role.upsert({
    where: { code: "user" },
    update: { title: "User" },
    create: { code: "user", title: "User" },
  });

  return { adminRole, userRole };
}

async function seedAdmin(adminRoleId) {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      username: ADMIN_USERNAME,
      passwordHash,
      roleId: adminRoleId,
      isActive: true,
    },
    create: {
      email: ADMIN_EMAIL,
      username: ADMIN_USERNAME,
      passwordHash,
      roleId: adminRoleId,
      xp: 0,
      level: 1,
    },
  });
}

async function seedChaptersLessonsQuestions() {
  for (const chapterData of chaptersSeed) {
    const chapter = await prisma.chapter.upsert({
      where: { slug: chapterData.slug },
      update: {
        title: chapterData.title,
        description: chapterData.description,
        orderIndex: chapterData.orderIndex,
      },
      create: {
        slug: chapterData.slug,
        title: chapterData.title,
        description: chapterData.description,
        orderIndex: chapterData.orderIndex,
      },
    });

    for (const lessonData of chapterData.lessons) {
      const lesson = await prisma.lesson.upsert({
        where: { slug: lessonData.slug },
        update: {
          chapterId: chapter.id,
          title: lessonData.title,
          subtitle: lessonData.subtitle || lessonData.description,
          description: lessonData.description,
          difficulty: lessonData.difficulty,
          duration: lessonData.duration,
          tags: lessonData.tags,
          imageUrl: lessonData.imageUrl,
          quizImageUrl: lessonData.quizImageUrl,
          orderIndex: lessonData.orderIndex,
          theory: lessonData.theory,
          baseXP: lessonData.baseXP,
        },
        create: {
          chapterId: chapter.id,
          slug: lessonData.slug,
          title: lessonData.title,
          subtitle: lessonData.subtitle || lessonData.description,
          description: lessonData.description,
          difficulty: lessonData.difficulty,
          duration: lessonData.duration,
          tags: lessonData.tags,
          imageUrl: lessonData.imageUrl,
          quizImageUrl: lessonData.quizImageUrl,
          orderIndex: lessonData.orderIndex,
          theory: lessonData.theory,
          baseXP: lessonData.baseXP,
        },
      });

      await prisma.question.deleteMany({ where: { lessonId: lesson.id } });
      await prisma.question.createMany({
        data: lessonData.questions.map((question, index) => ({
          id: `${lessonData.slug}-q${index + 1}`,
          lessonId: lesson.id,
          text: question.text,
          options: question.options,
          correct: question.correct,
          xp: question.xp,
          orderIndex: index + 1,
        })),
      });
    }
  }
}

async function syncCompletedProgressAwards() {
  const completedProgress = await prisma.userProgress.findMany({
    where: { quizCompleted: true },
    include: {
      lesson: {
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
          },
        },
      },
    },
  });

  for (const progress of completedProgress) {
    const awardedQuestions = progress.lesson.questions.map((question) => `${progress.lessonId}:${question.id}`);
    await prisma.userProgress.update({
      where: { id: progress.id },
      data: {
        theoryCompleted: true,
        awardedQuestions,
      },
    });
  }
}

async function seedGlossary() {
  for (const item of glossarySeed) {
    await prisma.glossary.upsert({
      where: { term: item.term },
      update: {
        definition: item.definition,
        category: item.category,
        sourceUrl: item.sourceUrl,
        orderIndex: item.orderIndex,
        isPublished: true,
      },
      create: item,
    });
  }
}

async function seedAchievements() {
  for (const item of achievementsSeed) {
    await prisma.achievement.upsert({
      where: { code: item.code },
      update: {
        title: item.title,
        description: item.description,
        icon: item.icon,
        xpReward: item.xpReward,
      },
      create: item,
    });
  }
}

async function main() {
  const { adminRole } = await seedRoles();
  await seedAdmin(adminRole.id);
  await seedChaptersLessonsQuestions();
  await seedGlossary();
  await seedAchievements();
  await syncCompletedProgressAwards();

  console.log("Seed completed successfully.");
  console.log(`Admin login: ${ADMIN_EMAIL}`);
  console.log(`Admin password: ${ADMIN_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
