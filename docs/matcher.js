// Local recommendations only. IDs stay the same when the catalog language changes.
// The phases control delivery order. A trailing * accepts inflections of a word,
// and ~ allows up to four intervening words in a phrase.
const discover = 0, plan = 1, prepare = 2, build = 3, launch = 4, measure = 5
const rules = [
  ['S01.01', plan, 'business strateg*|business plan*|business model|strategic plan*|corporate strateg*|бизнес стратег*|стратег* бизнес*|бизнес модел*|бизнес план*|բիզնես ռազմավար*|բիզնեսի ռազմավար*|բիզնես մոդել*|բիզնես պլան*'],
  ['S01.02', discover, 'business consult*|business audit|business diagnos*|root cause|business case|бизнес консалтинг*|аудит бизнес*|диагностик* бизнес*|бизнес консультац*|բիզնես խորհրդատվ*|բիզնեսի աուդիտ*|բիզնեսի ախտորոշ*'],
  ['S01.03', plan, 'business transform*|change management|restructur*|трансформац* бизнес*|реструктуризац*|управлен* изменения*|բիզնեսի վերափոխ*|փոփոխությունների կառավար*|վերակազմավորում*'],
  ['S01.04', prepare, 'business process*|process improvement|inefficient process*|slow process*|bottleneck*|workflow*|operating model|бизнес процесс*|узкие места|рабоч* процесс*|բիզնես գործընթաց*|աշխատանքային գործընթաց*|գործընթացների բարելավ*'],
  ['S01.05', discover, 'market research|market analysis|market siz*|competitor*|competitive analysis|customer research|анализ рынка|исследован* рынка|конкуренты|конкурентов|исследование конкуренции|объем рынка|շուկայի հետազոտ*|շուկայի վերլուծ*|ուսումնասիր* ~ շուկան|մրցակից*'],
  ['S01.06', plan, 'business development|feasibility|business launch|joint venture*|business ecosystem*|развитие бизнеса|запуск бизнеса|совместное предприятие|բիզնեսի զարգաց*|բիզնեսի մեկնարկ*|համատեղ ձեռնարկ*'],
  ['S01.07', prepare, 'corporate governance|org chart|organi* structure|decision rights|accountabilit*|оргструктур*|структур* компани*|корпоративн* управлен*|կառավարման կառուցվածք*|կազմակերպական կառուցվածք*|կորպորատիվ կառավար*'],
  ['S01.08', measure, 'business performance|productivity|kpi*|okr*|эффективность бизнеса|производительност*|արտադրողականությ*|բիզնեսի արդյունավետությ*'],

  ['S02.01', plan, 'brand|brands|brand strateg*|brand position*|brand messag*|бренд|бренда|бренды|бренду|брендом|позиционирован* бренда|բրենդ|բրենդը|բրենդի|բրենդներ*|ապրանքանիշ*'],
  ['S02.02', prepare, 'logo|logos|branding|rebrand*|visual identity|brand identity|brand design|packaging|brand guidelines|брендинг*|ребрендинг*|логотип*|айдентик*|фирменн* стил*|լոգո*|տարբերանշան*|բրենդինգ*|վիզուալ ինքնությ*|փաթեթավոր*'],
  ['S02.03', plan, 'marketing|marketing plan*|marketing strateg*|audience segmentation|маркетинг*|целевая аудитория|մարքեթինգ*|շուկայավար*|թիրախային լսարան*'],
  ['S02.04', launch, 'seo|smm|ppc|digital marketing|performance marketing|paid ads|ads|social media|email marketing|google rankings|search engine*|интернет маркетинг*|соцсет*|контекстн* реклам*|таргет*|թվային մարքեթինգ*|սոցիալական ցանց*|գովազդ*'],
  ['S02.05', launch, 'pr|public relations|press release*|reputation|media relations|пиар*|пресс релиз*|репутац*|связи с общественност*|հանրային կապ*|մամուլ*|հեղինակությ*'],
  ['S02.06', build, 'content|copywrit*|blog*|editorial|storytelling|контент*|копирайт*|блог*|բովանդակությ*|քոնթենթ*|տեքստերի գր*'],
  ['S02.07', build, 'campaign*|creative direction|graphic design|art direction|рекламн* кампани*|рекламу|реклама|креатив*|графическ* дизайн*|արշավ*|գրաֆիկական դիզայն*|կրեատիվ*'],
  ['S02.08', launch, 'brand experience|brand engagement|community marketing|influencer*|customer engagement|вовлеченност* клиент*|инфлюенсер*|հաճախորդների ներգրավվածությ*|ինֆլյուենսեր*'],

  ['S03.01', plan, 'sales|sell more|sales funnel*|selling less|продаж*|продавать больше|воронк* продаж*|վաճառք*|վաճառել ավել*'],
  ['S03.02', launch, 'b2b|enterprise sales|prospect*|key accounts|corporate clients|корпоративн* клиент*|поиск заказчиков|կորպորատիվ հաճախորդ*|գործարար կապ*'],
  ['S03.03', launch, 'gtm|go to market|product launch|launch ~ product|вывод продукт*|запуск продукт*|вывести продукт*|արտադրանքի թողարկ*|պրոդուկտի մեկնարկ*|շուկա հան*'],
  ['S03.04', prepare, 'revops|revenue operations|sales pipeline*|crm strateg*|lead management|воронк* сделок|управлен* лидами|стратег* crm|լիդերի կառավար*|վաճառքի խողովակ*'],
  ['S03.05', launch, 'lead generation|leads|churn|customer acquisition|customer retention|new clients|attract clients|acquire customers|more clients|more customers|losing customers|conversion*|лид|лиды|лидов|отток*|привлеч* клиент*|удержан* клиент*|конверс*|նոր հաճախորդ*|հաճախորդների պահպանում*|հաճախորդների արտահոսք*|լիդեր|փոխարկում*'],
  ['S03.06', launch, 'partner*|reseller*|channel sales|distribution channel*|affiliate*|партнер*|дилер*|дистрибьют*|գործընկեր*|բաշխման ալիք*'],
  ['S03.07', launch, 'growth strateg*|scale ~ business|grow ~ business|growth experiment*|стратег* роста|масштабир* бизнес*|աճի ռազմավար*|բիզնեսի ընդլայն*'],
  ['S03.08', plan, 'expand ~ market|expand ~ markets|market expansion|enter ~ market|enter ~ markets|entering ~ market|entering ~ markets|enter ~ country|expand ~ country|enter ~ region|new market|new markets|international growth|export*|expand abroad|выйти ~ рынок|выход ~ рынок|нов* рын*|за рубеж*|экспорт*|մտնել ~ շուկա*|դուրս գալ ~ շուկա*|շուկա* դուրս գալ|շուկա* մուտք*|մուտք ~ շուկա*|նոր շուկա*|արտահան*'],

  ['S04.01', plan, 'technology strateg*|tech strateg*|technology roadmap*|tech stack|technology stack|digital transformation|what to build|what we should build|digital strateg*|it strategy|цифров* трансформац*|ит стратег*|технологическ* стратег*|что созда*|что нам созда*|что нужно созда*|что нужно разработать|что нам строить|что строить|что разработать|что делать сначала|թվային վերափոխ*|տեխնոլոգիական ռազմավար*|ինչ կառուց*|ինչ պետք է կառուց*|ինչ պետք է ստեղծ*|ինչ պետք է մշակ*|ինչից սկսել|ինչ ստեղծ*|ինչ մշակ*'],
  ['S04.02', build, 'software|web site|web sites|website|websites|web app*|web design|web developer*|online shop*|web page*|web development|site|sites|app|apps|application|applications|e commerce|ecommerce|online store*|landing page*|api|apis|сайт*|приложени*|интернет магазин*|лендинг*|разработка по|веб разработ*|կայք*|վեբկայք*|հավելված*|ծրագրային ապահով*|առցանց խանութ*'],
  ['S04.03', build, 'ai|artificial intelligence|machine learning|chatbot*|chat bot*|llm*|gpt|chatgpt|same questions|repetitive questions|frequently asked questions|ии|искусственн* интеллект*|нейросет*|чат бот*|чатбот*|те же вопрос*|одинаков* вопрос*|повторяющ* вопрос*|արհեստական բանական*|արհեստական ինտելեկտ*|չաթբոտ*|չաթ բոտ*|նույն հարց*|կրկնվող հարց*|աբ'],
  ['S04.04', build, 'automate*|automation*|automating|integration*|integrate*|manual entry|manual work|manually|by hand|copy paste|copy data|connect ~ tools|repetitive tasks|автоматизац*|автоматизир*|интеграц*|вручную|рутин*|ավտոմատաց*|ինտեգր*|ձեռքով|կրկնվող աշխատանք*'],
  ['S04.05', prepare, 'crm|erp|hrms|enterprise system*|salesforce|hubspot|срм|ерп|1с|корпоративн* систем*|հաճախորդների կառավարման համակարգ*|կորպորատիվ համակարգ*'],
  ['S04.06', measure, 'analytics|data analysis|data analytics|analyze data|data pipeline*|dashboards|dashboard|reporting|see ~ numbers|track ~ numbers|see ~ metrics|business intelligence|power bi|data visualization|data warehouse*|аналитик*|дашборд*|отчетност*|вид* ~ цифр*|не зна* ~ цифр*|вид* ~ показател*|տվյալների վերլուծ*|հաշվետվությ*|վահանակ*|տես* ~ թվեր*|տես* ~ ցուցանիշ*|թվերը չենք տեսնում|թվեր* ~ տես*|ցուցանիշ* ~ տես*'],
  ['S04.07', prepare, 'ux|ui|user experience|usability|user interface*|redesign*|confusing|hard to use|difficult to use|users ~ confused|юзабилити|интерфейс*|редизайн*|неудобн*|путаютс*|запутан*|разобраться ~ продукт*|сложно пользова*|непонят*|ինտերֆեյս*|օգտատիրոջ փորձ*|շփոթ*|գլուխ չեն հան*|չեն հասկանում ~ պրոդուկտ*|դժվար* ~ օգտվ*|անհասկանալի*'],
  ['S04.08', prepare, 'cloud|hosting|cybersecurity|cyber security|downtime|security|backup*|outage*|devops|server*|goes down|облак*|облачн*|безопасност*|кибербезопасност*|простоев|простои|хостинг*|сервер*|ամպային*|անվտանգությ*|կիբերանվտանգությ*|խափանում*|սերվեր*|հոսթինգ*'],

  ['S05.01', plan, 'product strateg*|product roadmap*|product portfolio|product vision|продуктов* стратег*|стратег* продукт*|ճանապարհային քարտեզ*|պրոդուկտի ռազմավար*'],
  ['S05.02', discover, 'validate ~ idea|validate ~ product|test ~ idea|product discovery|product market fit|user research|customer interview*|провер* иде*|исследован* пользовател*|провер* гипотез*|գաղափարի ստուգ*|ստուգ* ~ գաղափար*|օգտատերերի հետազոտ*'],
  ['S05.03', build, 'mvp|prototype*|prototyping|minimum viable product|product design|прототип*|мвп|дизайн продукт*|նախատիպ*|պրոտոտիպ*|արտադրանքի դիզայն*'],
  ['S05.04', measure, 'product management|product lifecycle|product analytics|backlog|monetiz*|управлен* продукт*|бэклог*|монетизац*|պրոդուկտի կառավար*|արտադրանքի կառավար*'],
  ['S05.05', plan, 'innovation*|инновац*|նորարար*'],
  ['S05.06', discover, 'emerging technolog*|technology research|applied research|proof of concept|r d|исследован* технолог*|прикладн* исследован*|նոր տեխնոլոգիա*|կիրառական հետազոտ*'],
  ['S05.07', discover, 'startup*|start up|venture building|new venture*|start ~ company|new business|стартап*|открыть бизнес|новый бизнес|ստարտափ*|նոր բիզնես*|բիզնես սկսել*'],
  ['S05.08', plan, 'accelerator*|incubator*|startup ecosystem*|startup program*|акселератор*|инкубатор*|стартап экосистем*|աքսելերատոր*|ինկուբատոր*|ստարտափ էկոհամակարգ*'],

  ['S06.01', plan, 'experience design|customer journey|customer experience|путь клиента|клиентск* опыт*|հաճախորդի փորձ*|հաճախորդի ուղի*'],
  ['S06.02', plan, 'event*|conference*|summit*|мероприяти*|конференц*|саммит*|միջոցառում*|համաժողով*|գագաթնաժողով*'],
  ['S06.03', plan, 'expo|expos|exhibition*|trade show*|выставк*|выставочн*|экспо|ցուցահանդես*|էքսպո*'],
  ['S06.04', launch, 'brand activation*|experiential marketing|pop up store*|активац* бренда|промо акц*|բրենդի ակտիվաց*|փորձառական մարքեթինգ*'],
  ['S06.05', prepare, 'spatial design|wayfinding|exhibition layout|retail design|дизайн пространств*|навигац* выставк*|տարածքի դիզայն*|տարածական դիզայն*'],
  ['S06.06', build, 'video*|photography|photoshoot*|animation*|multimedia|motion graphics|видео*|фотосъемк*|анимаци*|ролик*|տեսանյութ*|տեսահոլովակ*|տեսանկարահանում*|վիդեո*|լուսանկար*|անիմացիա*'],
  ['S06.07', prepare, 'exhibition stand*|expo stand*|trade show stand*|booth*|fabrication|стенд*|павильон*|տաղավար*|ստենդ*'],
  ['S06.08', build, 'guest registration|attendee registration|event registration|register ~ guests|accreditation|qr code*|ticketing|регистрац* участник*|регистрац* гост*|аккредитац*|հյուրերի գրանց*|մասնակիցների գրանց*|հավատարմագր*'],

  ['S07.01', prepare, 'workforce*|staffing|team ~ cant cope|team ~ cannot cope|team ~ overloaded|team ~ overworked|team ~ struggling|team ~ overwhelmed|team ~ cant keep up|team ~ cannot keep up|short staffed|understaffed|команд* ~ не справля*|команд* ~ не успева*|команд* ~ перегруж*|не хвата* сотрудник*|թիմ* ~ չի հասցն*|թիմ* ~ չի կարողան*|թիմ* ~ ծանրաբեռն*|աշխատուժ*'],
  ['S07.02', prepare, 'organi* development|team effectiveness|teamwork|team building|организационн* развити*|командн* работ*|կազմակերպական զարգաց*|թիմային աշխատանք*'],
  ['S07.03', launch, 'hire|hiring|recruit*|talent acquisition|employee onboarding|найм*|нанять|подбор персонала|рекрут*|հավաքագր*|աշխատանքի ընդուն*|աշխատակից* փնտր*'],
  ['S07.04', prepare, 'leadership|coaching|management training|лидерств*|коучинг*|обучение руководител*|առաջնորդ*|ղեկավարների զարգաց*|քոուչինգ*'],
  ['S07.05', build, 'training|course*|curriculum|corporate learning|обучени*|тренинг*|курс* сотрудник*|ուսուցում*|վերապատրաստ*|դասընթաց*'],
  ['S07.06', measure, 'company culture|corporate culture|workplace culture|employee engagement|staff turnover|burnout|текуч* кадр*|выгорани*|корпоративн* культур*|աշխատակիցների ներգրավվածությ*|կորպորատիվ մշակույթ*|կադրերի հոսուն*'],
  ['S07.07', measure, 'performance review*|employee performance|career development|skills gap*|оценка персонала|карьерн* рост*|աշխատակիցների գնահատ*|կարիերայի զարգաց*'],
  ['S07.08', build, 'knowledge base*|knowledge management|company wiki|баз* знани*|управлен* знания*|գիտելիքի բազա*|գիտելիքների կառավար*'],

  ['S08.01', plan, 'financial planning|financial strateg*|working capital|финансов* план*|финансов* стратег*|ֆինանսական պլան*|ֆինանսական ռազմավար*'],
  ['S08.02', prepare, 'cash flow|cashflow|forecast*|financial model*|денежн* поток*|прогноз*|финансов* модел*|ֆինանսական մոդել*|դրամական հոսք*|կանխատես*'],
  ['S08.03', plan, 'pricing|prices|price strategy|unit economics|margin*|cost structure|ценообразован*|ценов* политик*|юнит экономик*|маржа|գնագոյաց*|գների ռազմավար*|միավորի տնտեսագիտ*'],
  ['S08.04', prepare, 'budget*|cut costs|reduce costs|expenses|бюджет*|сократ* расходы|затраты|բյուջե*|ծախս*'],
  ['S08.05', measure, 'financial performance|profit*|financial analytics|financial kpi*|прибыл*|рентабельн*|финансов* показател*|շահույթ*|շահութաբեր*|ֆինանսական ցուցանիշ*'],
  ['S08.06', launch, 'investor*|investment readiness|fundrais*|funding|raise capital|pitch deck*|инвестор*|инвестици*|финансировани*|привлеч* капитал*|ներդրող*|ներդրում*|ֆինանսավորում*|կապիտալ ներգրավ*'],
  ['S08.07', prepare, 'valuation|company acquisition|merger*|m a|due diligence|оценка бизнеса|слияни*|поглощени*|բիզնեսի գնահատ*|միաձուլում*|ընկերության ձեռքբերում*'],
  ['S08.08', discover, 'financial risk*|internal control*|fraud|liquidity|финансов* риск*|ликвидност*|мошенничеств*|ֆինանսական ռիսկ*|իրացվելիությ*|խարդախությ*']
]

function normalize(text) {
  return text.normalize('NFC').toLowerCase().replaceAll('ё', 'е').replaceAll('եւ', 'և')
    .replace(/[’'՞՛՜]/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const entries = rules.map(([id, phase, phrases]) => {
  // The input has already been normalized to words separated by single spaces.
  const source = phrases.split('|').sort((a, b) => b.length - a.length).join('|')
    .replaceAll('*', '[^ ]*').replaceAll(' ~ ', '(?: [^ ]+){0,4} ')
  return { id, phase, pattern: new RegExp(' (?:' + source + ')(?= )', 'gu') }
})

const cache = new WeakMap()
function indexCatalog(catalog) {
  if (!cache.has(catalog)) {
    const services = new Map(catalog.flatMap(domain => domain.services).map(service => [service.id, service]))
    const index = entries.flatMap(rule => {
      const service = services.get(rule.id)
      if (!service) return []
      const labels = [service.id, service.groupId, service.name, service.group, ...(service.capabilities || [])]
        .filter(Boolean).map(normalize)
      return [{ ...rule, labels }]
    })
    cache.set(catalog, index)
  }
  return cache.get(catalog)
}

/** Match a problem to up to five available services, in delivery order. */
export function matchStack(text, catalog) {
  if (typeof text !== 'string' || !Array.isArray(catalog)) return []
  const query = normalize(text.slice(0, 4000))
  if (!query) return []
  const index = indexCatalog(catalog)
  // Two practices can use the same translated capability name.
  const exact = index.filter(service => service.labels.includes(query))
  if (exact.length) return exact.slice(0, 5).map(service => service.id)

  const input = ' ' + query + ' '
  const hits = []
  for (const service of index) {
    for (const label of service.labels) {
      const at = input.indexOf(' ' + label + ' ')
      if (at >= 0) hits.push({ service, at, end: at + label.length, bonus: 100 })
    }
    for (const match of input.matchAll(service.pattern)) {
      hits.push({ service, at: match.index, end: match.index + match[0].length - 1, bonus: 0 })
    }
  }

  // A phrase such as “brand identity” is stronger than “brand” on its own.
  // Select by specificity first, then sort the shortlist by delivery phase.
  const best = new Map()
  hits.sort((a, b) => a.at - b.at || b.end - a.end || b.bonus - a.bonus)
  let coveredUntil = -1
  for (const hit of hits) {
    if (hit.end <= coveredUntil) continue
    coveredUntil = hit.end
    const score = hit.bonus + hit.end - hit.at
    const current = best.get(hit.service.id)
    if (!current || current.score < score) best.set(hit.service.id, { ...hit, score })
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .slice(0, 5)
    .sort((a, b) => a.service.phase - b.service.phase || a.at - b.at)
    .map(hit => hit.service.id)
}

// Match full service codes before splitting words. S04.04 must not match all of S04.
export function serviceFilter(input) {
  const code = input.trim().toUpperCase().match(/^S?(0[1-8])[. -](0[1-8])$/)
  if (code) return (_, service) => service.id === 'S'+code[1]+'.'+code[2]
  const words = normalize(input).split(' ').filter(Boolean)
  if (!words.length) return null
  return (domain, service, description) => {
    const index = normalize([domain.name, domain.tagline, domain.serviceDomain,
      service.name, service.id, description, ...(service.capabilities || [])].join(' '))
    return words.every(word => index.includes(word))
  }
}
