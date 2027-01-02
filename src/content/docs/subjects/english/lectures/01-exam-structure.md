---
title: Лекция 1. Структура экзамена, стратегии Listening/Reading и критерии оценивания
description: Подробный регламент внутреннего интегративного экзамена (Listening, Speaking, Writing, Reading), правила проведения, критерии оценивания Writing и Speaking, разбор ловушек и тренировочные варианты по аудированию и чтению.
status: AI-draft
sidebar:
  order: 1
---

При подготовке к интегративному экзамену (*SoFL Integrative Exam*, 1 курс, модуль 4) студенты часто теряют баллы не из-за нехватки словарного запаса, а из-за незнания жёстких правил интерфейса и критериев проверки: перемотка аудио даёт $0$ баллов за всю секцию, лишний артикль в пропуске делает ответ неверным, а смешение *False* и *Not Stated* обнуляет задания по чтению. В этой лекции собраны полная архитектура экзамена, шкалы оценивания и отработка секций **Listening** и **Reading**.

## 1. Общий порядок секций и формула оценки

Экзамен длится **95 минут** и проходит **онлайн**. Все четыре навыка (аудирование, говорение, письмо, чтение) вносят одинаковый вклад в итоговую оценку.

:::note[Определение (Формула итоговой оценки)]
Итоговый балл по шкале от $0$ до $10$ вычисляется как среднее арифметическое оценок за четыре секции — Listening ($L$), Speaking ($S$), Writing ($W$) и Reading ($R$):

$$
\text{Итоговая оценка} = 0{,}25 \cdot L + 0{,}25 \cdot S + 0{,}25 \cdot W + 0{,}25 \cdot R
$$

:::

```mermaid
flowchart LR
    S1["1. Listening (8–10 мин аудио, 1 прослушивание)"] --> S2["2. Speaking (монолог 3–5 мин)"]
    S2 --> S3["3. Writing (эссе ~250 слов)"]
    S3 --> S4["4. Reading (текст 3000–3500 знаков)"]
```

| Секция | Содержание | Ограничения на ответ | Рекомендуемое время | Вес |
| --- | --- | --- | --- | --- |
| **Listening** | Лекция-презентация (8–10 мин), **1 прослушивание**. Вопросы 1–5: выбор A, B или C. Вопросы 6–10: заполнение пропусков. | В вопросах 6–10: **не более 3 слов и/или чисел** (*NO MORE THAN 3 WORDS AND/OR NUMBERS*). | 15 мин | $0{,}25 \cdot L$ |
| **Speaking** | Аргументированный монолог по заданной теме, выстроенный по плану. | Длительность **от 3 до 5 минут**. | 10 мин | $0{,}25 \cdot S$ |
| **Writing** | Эссе на одну из предложенных тем: *Discuss advantages and disadvantages* или *Discuss both views and express your opinion*. | Рекомендуемый объём: **~250 слов**. | 40 мин | $0{,}25 \cdot W$ |
| **Reading** | Текст объёмом 3000–3500 знаков. Вопросы 1–5: *True*, *False* или *Not Stated*. Вопросы 6–10: заполнение пропусков. | В вопросах 6–10: **не более 4 слов и/или чисел из текста** (*NO MORE THAN 4 WORDS AND/OR NUMBERS from the text*). | 25 мин | $0{,}25 \cdot R$ |

:::note[Обратите внимание на последовательность секций]
В описании регламента секции идут в порядке **Listening → Speaking → Writing → Reading**, однако в некоторых тренировочных вариантах на платформе порядок блоков может начинаться с Reading (25 мин на Reading, 15 мин на Listening, 10 мин на Speaking и 40 мин на Writing). На реальном экзамене ориентируйтесь на фактический порядок страниц в системе, а запасные **5 минут** оставьте как буфер на технические переходы.
:::

## 2. Организационные правила и границы регламента

Формальные правила проведения экзамена проверяются не менее строго, чем сами ответы. Любое техническое нарушение способно аннулировать результат отдельной секции.

:::caution[Критически важные правила регламента]
1. **Нет навигации назад.** Задания выполняются строго последовательно — **вернуться к предыдущей секции нельзя**.
2. **Listening проходит без наушников.**
3. **Запрещено ставить на паузу и перематывать аудио.** Все паузы (2 минуты на чтение заданий до старта и 30 секунд между первой и второй частями) уже вшиты в аудиозапись. Даже если плеер в браузере технически позволяет перематывать или ставить на паузу, за это **ставят 0 баллов**.
4. **Speaking записывается через утилиту на сайте**, а не отдельным локальным файлом. На время записи монолога **можно надеть наушники**, но сразу после завершения их необходимо снять.
5. **Выбор трека в Speaking и Writing.** Можно выбрать любую тему из предложенных (*General*, *Academic* или *Business English*) — критерии оценивания для всех трёх треков **не различаются**.
6. **Самопоправки в монологе.** В Speaking разрешается поправлять себя (в том числе начать предложение заново), хотя для максимального балла за беглость лучше сразу формулировать фразу уверенно и чисто.
7. **Нет жёсткого разделения по времени.** Общий лимит — 95 минут; распределение по секциям носит рекомендательный характер.
8. **Особые требования к структуре эссе.** На Writing оценивается строгая академическая архитектура — см. [Лекцию 2. Шаблоны и структура эссе](../02-essay-templates/).
:::

## 3. Критерии оценивания Writing и Speaking (макс. 10 баллов)

Понимание таблицы оценивания помогает расставить приоритеты во время экзамена: например, в эссе **5 из 10 баллов** зависят от логики раскрытия темы и связности текста (*Task Response* + *Coherence and Cohesion*), а потерять балл за *Register* можно из-за одного разговорного сокращения.

### Критерии оценивания Writing

Рекомендуемый объём эссе — **250 слов**. Максимальный балл складывается из пяти критериев:

| Критерий | Макс. балл | Что проверяется |
| --- | --- | --- |
| Task Response | 3 | Полнота ответа, парафраз задания, тезис, аргументация, вывод |
| Coherence and Cohesion | 2 | Логичная структура, деление на абзацы, связки |
| Lexical Resource | 2 | Разнообразие и точность лексики, орфография, словообразование |
| Grammatical Range and Accuracy | 2 | Разнообразие грамматических структур и безошибочность |
| Register | 1 | Соответствие стиля заданию |

<details>
<summary>Подробная шкала оценивания Writing по каждому баллу</summary>

- **Task Response (макс. 3 балла):**
  - **3 балла:** задание полностью раскрыто; формулировка темы во введении **полностью перефразирована**; представлена полностью развитая позиция с релевантными, развёрнутыми и хорошо аргументированными идеями; каждый абзац содержит чёткое *topic sentence*, сфокусированное на главной идее/проблеме, и **1–2 полностью раскрытых аргумента**; заключение содержит релевантные идеи, обсуждавшиеся в основной части; содержание соответствует теме.
  - **2 балла:** все части задания затронуты, но некоторые раскрыты лучше других; задание во введении перефразировано лишь **частично**; представлены релевантные главные идеи, но часть из них недостаточно развита или неясна; основные тезисы суммированы в заключении, но могут быть нечёткими или повторяющимися; содержание соответствует теме.
  - **1 балл:** ответ минимален или уходит в сторону от темы; задание перефразировано частично и/или *thesis statement* размыт и/или заключение содержит нерелевантные идеи, не обсуждавшиеся в основной части; позиция неясна; основные идеи трудно выделить, они могут повторяться, быть нерелевантными или слабо подкреплёнными; содержание лишь частично соответствует теме.
  - **0 баллов:** задание не раскрыто адекватно; тема не перефразирована или отсутствует введение и/или *thesis statement*; все *topic sentences* нерелевантны или отсутствуют; заключение отсутствует; представлено мало идей, они в основном не развиты или не относятся к теме.
- **Coherence and Cohesion (макс. 2 балла):**
  - **2 балла:** эссе чётко структурировано, использован разнообразный набор средств связи (*linking devices*), абзацы выделены корректно, идеи организованы логично.
  - **1 балл:** эссе структурировано слабо, ограниченный набор средств связи, недостаточное/некорректное деление на абзацы; идеи не всегда логичны.
  - **0 баллов:** информация и идеи не организованы логично, связки используются неверно или постоянно повторяются, текст не разбит на абзацы.
- **Lexical Resource (макс. 2 балла):**
  - **2 балла:** широкий словарный запас, включая продвинутую лексику (*advanced lexical items*); допускаются 1–2 неточности.
  - **1 балл:** достаточный словарный запас, но встречаются 1–2 ошибки в орфографии, словообразовании или выборе слова.
  - **0 баллов:** только базовая лексика с очень слабым контролем орфографии, словообразования и выбора слов; многочисленные ошибки, мешающие пониманию.
- **Grammatical Range and Accuracy (макс. 2 балла):**
  - **2 балла:** широкий спектр грамматических структур, допускается 1 незначительная ошибка.
  - **1 балл:** разнообразные грамматические структуры, но допускается до 2 ошибок.
  - **0 баллов:** только базовые или ограниченные структуры и/или более 2 грамматических ошибок, часть из которых затрудняет понимание.
- **Register (макс. 1 балл):**
  - **1 балл:** стиль речи соответствует заданию (полуформальный / формальный, академический).
  - **0 баллов:** стиль не соответствует заданию.

</details>

### Критерии оценивания Speaking

Длительность монолога должна составлять **не менее 3 минут и не более 5 минут**.

| Критерий | Макс. балл | Что проверяется |
| --- | --- | --- |
| Task Response | 3 | План, чёткая позиция, минимум 2 развёрнутых аргумента, соответствие теме |
| Coherence and Cohesion | 2 | Логика изложения, связки и вводные конструкции |
| Lexical Resource | 2 | Богатство и уместность лексики, коллокации, фразовые глаголы, когезия |
| Grammatical Range and Accuracy | 2 | Разнообразие грамматики и число ошибок |
| Fluency, pronunciation | 1 | Беглость, паузы/повторы, произношение, интонация, артикуляция |

<details>
<summary>Подробная шкала оценивания Speaking по каждому баллу</summary>

- **Task Response (макс. 3 балла):**
  - **3 балла:** все части задания полностью выполнены (монолог чётко спланирован); представлена полностью развитая позиция с релевантными, развёрнутыми и хорошо подкреплёнными идеями (**не менее 2 аргументов**, и все они полностью развиты, расширены и подтверждены); содержание соответствует теме, не сужено и не размыто.
  - **2 балла:** все части задания затронуты, но некоторые раскрыты полнее других; позиция релевантна, хотя выводы могут быть неясными или повторяющимися (**не менее 2 полностью развитых аргументов**); содержание в основном релевантно.
  - **1 балл:** минимальный или касательный ответ; возможен неподходящий формат; позиция неясна и/или аргументы недостаточно развиты; основные идеи трудно выделить, они могут повторяться или быть нерелевантными (тема сужена или чрезмерно расширена).
  - **0 баллов:** задание не выполнено: монолог не спланирован, нет чёткой позиции, мало идей, они не развиты или не относятся к теме.
- **Coherence and Cohesion (макс. 2 балла):**
  - **2 балла:** логичная организация идей, эффективное использование средств связи и вводных конструкций.
  - **1 балл:** логика в целом соблюдена, но возможны единичные нарушения; часть связок и вводных конструкций использована неуместно.
  - **0 баллов:** отсутствие логики; нет связок и вводных конструкций либо они применяются неверно.
- **Lexical Resource (макс. 2 балла):**
  - **2 балла:** широкий спектр уместной лексики, попытка использовать продвинутую лексику, эффективное применение разнообразных средств когезии.
  - **1 балл:** уместный, но ограниченный словарный запас; неточное употребление фразовых глаголов и/или коллокаций; средства когезии однообразны, используются недостаточно или избыточно.
  - **0 баллов:** слишком ограниченный словарь для комментария по теме; многочисленные ошибки, затрудняющие понимание; активная лексика не используется или используется неверно.
- **Grammatical Range and Accuracy (макс. 2 балла):**
  - **2 балла:** широкий спектр грамматических структур; допускается 1 незначительная ошибка, не мешающая пониманию.
  - **1 балл:** разнообразные структуры, но 2–3 ошибки, которые могут затруднять понимание.
  - **0 баллов:** базовые структуры; многочисленные грамматические и стилистические ошибки, мешающие пониманию.
- **Fluency, pronunciation (макс. 1 балл):**
  - **1 балл:** плавная и беглая речь без пауз, повторов и самопоправок; допустимы мелкие произносительные ошибки, не мешающие пониманию; подходящая интонация, чёткая артикуляция всех звуков.
  - **0 баллов:** длительный подбор слов, сбои в речи и идеях и/или многочисленные произносительные ошибки, затрудняющие понимание; неподходящая интонация; нечёткая артикуляция отдельных звуков.

</details>

## 4. Стратегии и типичные ловушки Listening и Reading

В отличие от творческих секций, в **Listening** и **Reading** нет субъективной оценки — каждый балл теряется на конкретных ловушках формулировок. Главная идея успеха здесь: искать **смысловой парафраз**, а не дословное совпадение знакомого слова.

### Четыре главные ловушки

1. **Синонимы и парафраз в вопросах.** В аудиозаписи и тексте почти всегда звучит одна лексика, а в вопросе — её синоним или перефразированная конструкция:
   - *poor countries* $\leftrightarrow$ *underprivileged countries*;
   - *shorten* $\leftrightarrow$ *minimise*;
   - *bedrock* $\leftrightarrow$ *basis*;
   - *reported* $\leftrightarrow$ *relay*;
   - *durability* $\leftrightarrow$ *less susceptible to damage*;
   - *harrowing* $\leftrightarrow$ *terrifying*.
2. **Строгий лимит слов и «лишние» артикли.** В Listening разрешено **не более 3 слов и/или чисел**, в Reading — **не более 4 слов и/или чисел из текста** (без изменения формы, если задание требует точную цитату). Всегда проверяйте слово перед пропуском: если в бланке уже стоит `a/an`, не вписывайте артикль внутрь ответа (например, `a/an [greater balance]`, а не `a/an [a greater balance]`).
3. **Различие `False` и `Not Stated` в Reading.** Не путайте «утверждение противоречит тексту» с «об этом в тексте вообще ничего не сказано».
4. **Дистракторы в Listening.** Спикер часто называет все три варианта ответа из задания, но в разном контексте. Услышать знакомое слово ещё не значит выбрать правильный вариант: нужно отследить логическую роль объекта (например, в тренировочном тексте об эпидемиях упомянуты и *cell phones*, и *satellite maps*, но для отслеживания перемещений людей используются именно *satellite maps*, тогда как телефоны нужны для информирования населения).

```mermaid
flowchart TD
    Q["Утверждение из вопроса Reading 1–5"] --> C1{"Смысл прямо подтверждается текстом?"}
    C1 -- "Да (пусть и синонимами)" --> T["True"]
    C1 -- "Нет" --> C2{"Текст прямо опровергает утверждение?"}
    C2 -- "Да (факт противоречит)" --> F["False"]
    C2 -- "Нет (аспект не упомянут)" --> NS["Not Stated"]
```

:::caution[Ловушка поспешного `False`]
Самая частая ошибка в Reading — ставить `False`, опираясь на здравый смысл или догадки, когда нужный аспект в тексте просто отсутствует. Если в тексте сказано, что в серии книг *Easy readers* строгие правила лексики, но ни слова не сказано о количестве иллюстраций, то утверждение *«Easy readers have few illustrations...»* — это **Not Stated**, а не **False**.
:::

---

## Задачи на отработку

В тренировочных заданиях ниже собраны три полных блока Listening и три блока Reading, а также расчётная задача на регламент и формулу оценки.

**Задача 1 (базовая: формула оценки и проверка регламента).** Студент получил на экзамене $L = 8$, $S = 7$, $W = 8$, $R = 9$.
1. Вычислите его итоговый балл по формуле аттестации.
2. Предположим, студент в секции Listening надел наушники и один раз поставил запись на паузу, чтобы дописать пропуск в вопросе 8, а затем вернулся к Listening из секции Speaking, чтобы проверить орфографию. Что произойдёт на реальном экзамене по каждому из этих действий?

<details>
<summary>Решение</summary>

1. **Расчёт итоговой оценки.** Подставим баллы в формулу с равными весами:

$$
\text{Итоговая оценка} = 0{,}25 \cdot 8 + 0{,}25 \cdot 7 + 0{,}25 \cdot 8 + 0{,}25 \cdot 9 = 2 + 1{,}75 + 2 + 2{,}25 = 8{,}0.
$$

2. **Проверка нарушений регламента:**
   - **Пауза или перемотка аудио в Listening** строго запрещены правилами, даже если интерфейс плеера позволяет нажать кнопку: за это выставляется **$0$ баллов** (при $L = 0$ итоговый балл падает с $8{,}0$ до $6{,}0$).
   - **Наушники в Listening** также запрещены правилами (их разрешено надевать только на время записи Speaking и необходимо сразу снять после неё).
   - **Возврат к предыдущей секции** технически невозможен: навигация строго последовательна, поэтому все ответы в текущей секции нужно проверять до нажатия кнопки перехода.

</details>

**Задача 2 (Listening, тренировочный блок 1: глобальные эпидемии).** Ознакомьтесь с заданиями (аудиозапись ~9:04, одно прослушивание) и определите вероятные ловушки до проверки ответа. В заданиях 6–10 соблюдайте лимит *NO MORE THAN 3 WORDS AND/OR NUMBERS*.

**Часть 1 (выберите A, B или C):**
1. According to the speaker, what will be the most likely cause of a global catastrophe in the near future?
   - A. A nuclear war / B. A global pandemic / C. A natural disaster
2. What was the main issue with the disease prevention system?
   - A. It existed, but functioned poorly / B. It didn't exist at all / C. It only existed in certain countries
3. Which organisation is funded to monitor epidemics?
   - A. The WHO / B. The UN / C. Médecins Sans Frontières
4. Which fortunate condition prevented Ebola from spreading further?
   - A. A cure was found quickly / B. People were provided with protective gear / C. The virus did not spread through urban areas
5. How can people's movements be monitored nowadays?
   - A. Through satellite maps / B. Through street cameras / C. Through cell phones

**Часть 2 (*NO MORE THAN 3 WORDS AND/OR NUMBERS*):**
6. NATO has a `[________]` that is always ready to go.
7. Among the key pieces are `[________]` in underprivileged countries.
8. To get the military ready for action we need to run `[________]` and detect problem areas.
9. The speaker can't give an `[________]` for the cost of medical research.
10. The World Bank predicts that in case of a global pandemic `[________]` will be drastically reduced.

<details>
<summary>Решение</summary>

Разбор ответов по скрипту аудиозаписи:

1. **B. A global pandemic** — *"If anything kills over 10 million people in the next few decades, it's most likely to be a highly infectious virus rather than a war."*
2. **B. It didn't exist at all** — в скрипте прямо снята ловушка варианта A: *"the problem wasn't that there was a system that didn't work well enough, the problem was that we didn't have a system at all"*.
3. **A. The WHO** — *"The WHO is funded to monitor epidemics, but not to do these things I talked about."*
4. **C. The virus did not spread through urban areas** — *"Third, it didn't get into many urban areas. And that was just luck."*
5. **A. Through satellite maps** — *"We have satellite maps where we can see where people are and where they're moving."* (Классический дистрактор — `cell phones`, которые в лекции упомянуты для информирования населения: *"to get information from the public and get information out to them"*.)
6. **`mobile unit`** (2 слова) — *"NATO has a mobile unit that can deploy very rapidly."*
7. **`strong health systems`** (3 слова) — *"First, we need strong health systems in poor countries."* (*poor countries* $\to$ *underprivileged countries*).
8. **`war games` / `simulations`** — в скрипте для военных упомянуты *"NATO does a lot of war games"*, а для готовности к эпидемиям — *"We need to do simulations, germ games, not war games, so that we see where the holes are."*

:::caution[Требует проверки]
В вопросе 8 формулировка *get the military ready for action* по смыслу скрипта может соответствовать как `war games` (военные учения НАТО), так и `simulations` (если речь о моделировании готовности к эпидемии). При самопроверке сверьте этот пункт с официальным ключом на платформе.
:::

9. **`exact budget`** (2 слова) — *"Now I don't have an exact budget for what this would cost..."*
10. **`global wealth`** (2 слова) — *"The World Bank estimates that if we have a worldwide flu epidemic, global wealth will go down by over three trillion dollars..."*

</details>

**Задача 3 (Listening, тренировочный блок 2: вертикальные фермы).** Разберите задания (аудиозапись ~4:06, одно прослушивание), обращая внимание на синонимы и указанное в скобках точное количество слов для пропусков.

**Часть 1 (выберите A, B или C):**
1. In the year 2050, where will the majority of the global population live?
   - A. In cities / B. In villages / C. In shelters
2. What happens to one-third of all the food that is produced globally?
   - A. It gets preserved / B. It gets donated / C. It gets wasted
3. Who is the number one user of fresh water in the world?
   - A. The automotive industry / B. The agricultural industry / C. The food industry
4. What material is used in vertical farming?
   - A. clay / B. sand / C. soil
5. According to the speaker, what is NOT an advantage of vertical farming?
   - A. It is more eco-friendly / B. It produces vastly varied vegetables / C. It allows for better quality control

**Часть 2 (*NO MORE THAN 3 WORDS AND/OR NUMBERS*):**
6. Vertical farms are capable of producing only a small array of vegetables `[________]` *(1 word)* at a high cost.
7. To address the limitations of vertical farming, the most prominent farms are making `[________]` *(2 words)*, for instance saving energy.
8. Constructing vertical farms in city areas can minimise the `[________]` *(3 words)*.
9. The speaker installed a farm directly into the partition of a `[________]` *(2 words)* in order to grow fresh herbs.
10. The speaker finds working in agriculture to be the most `[________]` *(2 words)* thing he has ever done.

<details>
<summary>Решение</summary>

1. **A. In cities** — *"In 2050, our global population is projected to reach 9.8 billion, with 68 percent of us living in urban city centres."*
2. **C. It gets wasted** — *"Globally, one third of all the food that we produce is wasted..."*
3. **B. The agricultural industry** — *"the agricultural industry is the single largest consumer of fresh water, accounting for 70 percent of global usage."*
4. **A. clay** — *"instead of using soil, they use a substitute material like polyurethane sponges, biodegradable peat moss and even use inorganic materials like perlite and clay pellets."* (Здесь *soil* — дистрактор, так как используется *вместо* почвы.)
5. **B. It produces vastly varied vegetables** — прямое противоречие факту из лекции: *"these farms can only produce a small variety of vegetables commercially"*.
6. **`commercially`** (1 слово) — *"can only produce a small variety of vegetables commercially"*.
7. **`significant investments`** (2 слова) — *"are making significant investments, starting with energy efficiency"*.
8. **`agricultural supply chain`** (3 слова) — *"can help to shorten the agricultural supply chain"* (*shorten* $\to$ *minimise*).
9. **`hotel entrance`** (2 слова) — *"installed directly into the partition of a hotel entrance in order to grow fresh herbs"*.
10. **`intellectually challenging`** (2 слова) — в речи звучит *"the most humbling and intellectually challenging thing I've ever done"*; ограничение ровно в 2 слова однозначно выбирает `intellectually challenging`.

</details>

**Задача 4 (Listening, тренировочный блок 3: неформальные сиделки).** Выполните задания (аудиозапись ~9:38, одно прослушивание) и проверьте точность соблюдения лимита слов по официальным ключам.

**Часть 1 (выберите A, B или C):**
1. What did the speaker suffer from when he was a teenager?
   - A. Lupus / B. Lime disease / C. Leptospirosis
2. The speaker attributes the success of his treatment to...
   - A. his father / B. the hospital staff / C. the advanced treatment
3. Currently, the speaker acts as a caregiver for his...
   - A. spouse / B. mother / C. father
4. According to the speaker, how old must a person be in order to become a carer?
   - A. Over 15 years old / B. Not older than 60 years old / C. Age does not matter
5. Which tasks are NOT named among the duties of a carer?
   - A. Helping the patient in their job / B. Making medical appointments / C. Doing daily chores

**Часть 2 (*NO MORE THAN 3 WORDS AND/OR NUMBERS*):**
6. Many carers experience financial troubles due to not being able to `[________]` *(3 words)*.
7. Recently an `[________]` *(2 words)* called IACO was created to unite carers from all over the globe.
8. The aim is to empower carers to achieve a/an `[________]` *(2 words)* in their lives.
9. Modern healthcare systems must realize that `[________]` *(2 words)* will go on being the basis of care.
10. The speaker suggests that we should appreciate carers, offer them a `[________]` *(3 words)* and even volunteer to be a carer.

<details>
<summary>Решение</summary>

| № | Официальный ответ | Цитата из скрипта и пояснение |
| --- | --- | --- |
| 1 | **B. Lime disease** *(в транскрипции болезни — Lyme disease)* | *"When I was a teenager, I suffered from Lyme disease..."* |
| 2 | **A. his father** | *"I owe my life to the stubbornness and commitment of one carer... That was my father."* |
| 3 | **B. mother** | *"I am now a long-distance carer for my mother..."* |
| 4 | **C. Age does not matter** | *"Anyone can be a carer, really: a 15-year-old girl... a 40-year-old man... a 60-year-old man... an 80-year-old woman..."* |
| 5 | **A. Helping the patient in their job** | Названы *organise doctor's appointments* и *deal with daily household tasks*, но помощь в работе пациента не упоминалась. |
| 6 | **`work full time`** | *"given the fact that they may not be able to work full time..."* |
| 7 | **`umbrella organisation`** | *"an umbrella organisation called the International Alliance of Carer Organisations, or IACO..."* |
| 8 | **`greater balance`** | *"bring about a greater balance to their lives."* (Артикль `a/an` уже стоит перед пропуском, поэтому `a` не пишем.) |
| 9 | **`informal care`** | *"recognise that informal care will continue to form the bedrock of care."* (*bedrock* $\to$ *basis*). |
| 10 | **`bit of help`** | *"Thank them, offer him or her a bit of help, maybe even volunteer as a carer yourself..."* (Артикль `a` уже вынесен перед пропуском.) |

</details>

**Задача 5 (Reading, тренировочный блок 1: Лиссабонское землетрясение 1775 года и текстильная фабрика в Лоуэлле).** Прочитайте два фрагмента и выполните задания, следя за границей между *False* и *Not Stated* и ограничением **не более 4 слов и/или чисел из текста**.

**Фрагмент А (Лиссабон, 1775 год).** 1 ноября 1775 года Лиссабон был разрушен землетрясением и последовавшим цунами (*earth tremors and the high waves that followed*). Большинство горожан находились в церквях на католическом празднике *All Saints' Day*. В 9:30 утра послышался гул, последовали три толчка. Сразу вспыхнули пожары от очагов и печей; они бушевали 6 дней. Люди бежали к берегу моря, но после отлива на город обрушилось цунами, унёсшее многих в океан. Погибло около 60 000 человек, разрушено большинство крупных зданий и 12 000 домов; толчки причинили ущерб даже в Алжире (в 685 милях к востоку, за Средиземным морем). Трагедия привлекла внимание английского астронома Джона Мичелла (*captured the attention of English astronomer John Michell*). Его теория упругих волн (*Michell's elastic wave theory*) утверждала, что волны заставляют землю вибрировать. Однако Мичелл не мог объяснить массивную силу (*massive force*), необходимую для запуска такой волны. Используя свою теорию и сообщения очевидцев (*observer reports from Lisbon*), он вычислил скорость волны. Он также полагал, что сильные пожары под землёй заставляют слои породы выгибаться дугой (*rock layers to arch up*) от жара.

- *Вопросы 1–5 (True / False / Not Stated):*
  1. In the 18th century, Lisbon was wrecked by a volcanic eruption.
  2. People hid in cathedrals hoping for divine protection.
  3. The second disaster that immediately followed the first was a series of fires.
  4. The people who tried to reach the sea were hit by falling debris.
  5. The devastating effects of the Lisbon disaster were also felt in Africa.
- *Вопросы 6–10 (NO MORE THAN 4 WORDS AND/OR NUMBERS from the text):*
  6. The natural disaster that occurred in Lisbon `[________]` a British scientist.
  7. According to John Michell's `[________]`, the motion of the waves prompts the earth to vibrate.
  8. John Michell couldn't expound on the origin of the `[________]` that could produce such a wave.
  9. John Michell managed to quantify the momentum of the wave using `[________]` and his own theory.
  10. John Michell observed that strong fires burning inside the earth's core caused tectonic plates to `[________]`.

**Фрагмент Б (текстильная фабрика в Лоуэлле, часть 2).**

:::caution[Требует проверки]
Первая часть текста о Лоуэлле и вопросы 1–5 (*True / False / Not Stated*) отсутствуют в доступных материалах курса; ниже приведена вторая часть (вопросы 6–10).
:::

6. Despite Lowell's death, the Boston Company carried on his legacy and `[________]` *(4 words)*.
7. The Boston Company created a large industrial complex in a rural area approximately `[________]` *(4 words)*.
8. The Lowell textile mill was an attractive workplace for young women who moved away from home `[________]` *(3 words)*.
9. For those young women who couldn't stay with a family member the mill provided accommodations in a `[________]` *(2 words)*.
10. The Lowell mill employed governesses to watch over the young workers and relay `[________]` *(3 words)*.

<details>
<summary>Решение</summary>

**Фрагмент А (Лиссабон и Джон Мичелл):**

1. **False** — Лиссабон разрушили подземные толчки и цунами (*earth tremors and the high waves*), а не извержение вулкана.
2. **Not Stated** — в тексте сказано, что люди находились в церквях, отмечая праздник *All Saints' Day*, но мотив *hoping for divine protection* напрямую не подтверждается и не опровергается (при строгом прочтении *False* можно было бы аргументировать тем, что они не «прятались», а уже были там до начала толчков — в сложных случаях ключевым фактором является формулировка мотива).
3. **True** — *"Fires flared up immediately..."* (сразу после землетрясения).
4. **False** — людей унесло в океан цунами (*"were swept out into the ocean and died"*), а не обломками зданий.
5. **True** — ущерб зафиксирован в Алжире (Африка): *"across the Mediterranean Sea in Algeria"*.
6. **`captured the attention of`** (4 слова) — *"The tragedy in Lisbon also captured the attention of English astronomer John Michell."*
7. **`elastic wave theory`** (3 слова) — *"Michell's elastic wave theory claims that..."*
8. **`massive force`** (2 слова) — *"Michell had no explanation for the massive force required to start such a wave."*
9. **`observer reports`** или **`observer reports from Lisbon`** (2–4 слова) — *"Using his wave theory and observer reports from Lisbon, Michell calculated the velocity of the wave."*
10. **`arch up`** (2 слова) — *"caused rock layers to arch up from the heat."*

**Фрагмент Б (Lowell textile mill, вопросы 6–10):**

6. **`expanded its textile manufacturing`** (4 слова) — *"Although Lowell died in 1817, the Boston Company continued his work and expanded its textile manufacturing."*
7. **`30 miles from Boston`** (4 слова) — *"in a farming village on the Merrimack River, about 30 miles from Boston."*
8. **`for better opportunities`** (3 слова) — *"left their farms for better opportunities."*
9. **`boarding house`** (2 слова) — *"the mill required her to live in a boarding house."*
10. **`any rule breaking`** (3 слова) — *"Chaperones kept a watchful eye on the young women and reported any rule breaking."* (*reported* $\to$ *relay*).

</details>

**Задача 6 (Reading, тренировочный блок 2: детская литература и *middle grade novels*).** Проанализируйте ключевые факты текста и выполните 10 экзаменационных заданий с опорой на официальные ключи.

**Ключевые факты текста:**
- Награды ALA (*American Library Association*): *Caldecott medal* (иллюстратору за *picture books*), *John Newbery medal* (за *middle grade*), *Michael L. Printz medal* (за *young adult*).
- *Board books*: для детей до 3 лет, печатаются на картоне для прочности (*printed on cardboard for durability*), минимум текста (обычно до 300 слов).
- *Easy readers* (5–8 лет): очень короткие, строгие правила лексики и синтаксиса (например, нельзя использовать сокращения — *contractions*). Про количество иллюстраций в *easy readers* в тексте **ничего не сказано**.
- *Harry Potter* (J.K. Rowling): начинался как *middle grade* (8–12), но по мере взросления Гарри и его читателей перешёл в *young adult* (12–18).
- *Little House on the Prairie* (Laura Ingalls Wilder): первые пять книг соответствуют современному понятию *middle grade*, но в тексте также отмечена аудитория *young adult* (12–18 лет) и вневременной статус книг Уайлдер.

**Часть 1 (*True / False / Not Stated*):**
1. The Caldecott medal and the John Newbery medal are awarded to middle-grade writers.
2. Board books are printed on cardboard to make them less susceptible to damage.
3. Easy readers have few illustrations as they are more focused on vocabulary.
4. Joan Rowling shifted "Harry Potter" from middle grade to young adult due to the story's increasingly inappropriate content.
5. A typical reader of the "Little House on the Prairie" books is 14 years old.

**Часть 2 (*NO MORE THAN 4 WORDS AND/OR NUMBERS from the text*):**
6. Middle grade fiction tends to be quite short due to its readers' `[________]` *(3 words)*.
7. Ursulla Nordstrom used to critically examine Laura Ingalls Wilder's works due to her writing about `[________]` *(4 words)*.
8. North American children's literature originated in the `[________]` *(2 words)* of the early 1800's.
9. The majority of children's literature of the first half of the 19th century dealt with terrifying topics and `[________]` *(2 words)*.
10. A persistent concern for most U.S. librarians was that reading juvenile literature was not a `[________]` *(4 words)*.

<details>
<summary>Решение</summary>

| № | Официальный ответ | Обоснование по тексту |
| --- | --- | --- |
| 1 | **False** | *Caldecott medal* вручается **иллюстратору** (*to an illustrator, not a writer*) за *picture books*, а *John Newbery medal* — за *middle grade*. |
| 2 | **True** | *"printed on cardboard for durability"* (*durability* $\to$ *less susceptible to damage*). |
| 3 | **Not Stated** | Про строгие правила лексики сказано, но про количество иллюстраций в *easy readers* информации нет. |
| 4 | **False** | Переход произошёл из-за взросления Гарри и его аудитории (*"as Harry ages and matures, so does his audience"*), а не из-за неприемлемого контента. |
| 5 | **True** | Официальный ключ — `True` (в тексте упоминается переход серии вслед за взрослеющей аудиторией к *young adult*, 12–18 лет). |
| 6 | **`short attention spans`** | *"to account for younger children's short attention spans."* |
| 7 | **`gritty or difficult subjects`** | *"what was considered gritty or difficult subjects came under close scrutiny from her editor..."* |
| 8 | **`religious periodicals`** | *"trace their history back to religious periodicals of the early nineteenth century."* |
| 9 | **`sentimental plots`** | *"focused on harrowing themes and sentimental plots."* (*harrowing* $\to$ *terrifying*). |
| 10 | **`wholesome pastime for children`** | *"concerned that reading fiction was not a wholesome pastime for children."* |

:::caution[Требует проверки]
В вопросе 5 официальный ключ указывает `True` (возраст 14 лет попадает в диапазон *young adult*, 12–18), хотя при чтении полного текста стоит отдельно проверить, к какой именно части серии Уайлдер относится этот возрастной диапазон.
:::

</details>
