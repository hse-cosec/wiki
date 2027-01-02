---
title: Лекция 2. Энтропии, условная энтропия и взаимная информация
description: Энтропия Шеннона, обобщённые энтропии Реньи и Цаллиса, объединённая вероятностная схема, теорема о полуаддитивности, взаимная информация, неравенство Гиббса и статистическое оценивание энтропии.
status: AI-draft
sidebar:
  order: 2
---

В первой лекции мы научились измерять неопределённость одной случайной величины. Но в задачах связи и криптографии всегда есть *две* связанные величины: переданный и принятый сигнал, открытый текст и шифртекст, прошлое и будущее сообщения. Чтобы описать, сколько информации одна величина несёт о другой, нужны совместные, условные и параметрические меры энтропии.

## 2.1. Виды информационной энтропии

Пусть задана вероятностная схема (ВС) $\mathcal{A}$:

$$
\mathcal{A} \sim \begin{pmatrix} a_1 & a_2 & \dots & a_n \\ p_1 & p_2 & \dots & p_n \end{pmatrix}, \quad p_i = P(a_i),\; \sum_{i=1}^n p_i = 1
$$

Помимо классической энтропии Шеннона, в задачах с нетипичными ограничениями (например, когда важна не средняя длина кода, а вероятность угадывания редкого или, наоборот, самого частого исхода) применяют однопараметрические обобщения.

:::note[Определение 2.1 (Энтропии Шеннона, Реньи и Цаллиса)]
- **Энтропия К. Шеннона:**

$$
H(\mathcal{A}) = -\sum_{i=1}^n p_i \log p_i
$$

- **Энтропия А. Реньи ($\alpha$-энтропия)** при $\alpha \ge 0$, $\alpha \ne 1$:

$$
H_\alpha(\mathcal{A}) = \frac{1}{1 - \alpha} \log \sum_{i=1}^n p_i^\alpha
$$

- **Энтропия К. Цаллиса** при $\alpha \in \mathbb{R}$, $\alpha \ne 1$:

$$
S_\alpha(\mathcal{A}) = \frac{1}{\alpha - 1} \left(1 - \sum_{i=1}^n p_i^\alpha\right)
$$
:::

Свойства энтропии Реньи наглядно связывают разные меры неопределённости:

- На равномерном распределении ($p_i = 1/n$) имеем $H_\alpha(\mathcal{A}) = \log n$ для всех допустимых $\alpha$.
- При фиксированной ВС функция $\alpha \mapsto H_\alpha(\mathcal{A})$ **не возрастает** (при неоднородном распределении — строго убывает).
- **$\alpha = 0$ (энтропия Хартли):** все ненулевые вероятности вносят равный вклад, $H_0(\mathcal{A}) = \log |\{i : p_i > 0\}| \le \log n$.
- **$\alpha \to 1$:** по правилу Лопиталя $H_\alpha(\mathcal{A}) \to H(\mathcal{A})$ (энтропия Шеннона).
- **$\alpha \to \infty$ (min-энтропия):** доминирует максимальная вероятность, $H_\infty(\mathcal{A}) = -\log \max_i p_i$.

Энтропии Реньи и Цаллиса применяются в математической статистике, теории квантовой связи и оценке стойкости криптографических генераторов.

```viz
{
  "type": "function-plot",
  "mode": "entropy",
  "p": 0.25,
  "title": "Двоичная энтропия Шеннона H(p) и пропускная способность ДСК",
  "subtitle": "Двигайте вероятность p ∈ (0, 1) и наблюдайте максимум энтропии при p = 0.5 и симметричное падение пропускной способности C = 1 − H(p)."
}
```

## 2.2. Объединённая вероятностная схема и условная энтропия

Пусть на одном вероятностном пространстве $(\Omega, \mathcal{F}, P)$ заданы две ВС с положительными вероятностями исходов:

$$
\mathcal{A} \sim \begin{pmatrix} a_1 & \dots & a_m \\ p_1 & \dots & p_m \end{pmatrix}, \quad \mathcal{B} \sim \begin{pmatrix} b_1 & \dots & b_n \\ q_1 & \dots & q_n \end{pmatrix}
$$

Чтобы говорить о совместном поведении $\mathcal{A}$ и $\mathcal{B}$, их объединяют в одну составную систему.

:::note[Определение 2.2 (ОВС)]
**Объединённой вероятностной схемой (ОВС)** $\mathcal{AB}$ называется ВС с элементарными исходами $c_{ij} = (a_i, b_j)$ и совместными вероятностями $p(i, j) = P(\mathcal{A} = a_i,\, \mathcal{B} = b_j)$.
:::

Введём обозначения для условных вероятностей ($P(A \mid B) = \frac{P(A \cap B)}{P(B)}$):

$$
p_{i,j} = P(b_j \mid a_i), \quad q_{j,i} = P(a_i \mid b_j), \quad p(i, j) = p_i p_{i,j} = q_j q_{j,i}
$$

Как связана совместная энтропия $H(\mathcal{AB})$ с энтропиями $H(\mathcal{A})$ и $H(\mathcal{B})$? Раскроем формулу энтропии для ОВС:

$$
\begin{aligned}
H(\mathcal{AB}) &= -\sum_{i,j} p(i, j) \log(p_i p_{i,j}) \\
&= -\sum_i p_i \log p_i \underbrace{\sum_j p_{i,j}}_{= 1} - \sum_{i,j} p(i, j) \log p_{i,j} \\
&= H(\mathcal{A}) + \sum_i p_i \left(-\sum_j p_{i,j} \log p_{i,j}\right)
\end{aligned}
$$

Второе слагаемое естественно трактовать как среднюю оставшуюся неопределённость $\mathcal{B}$ после того, как стал известен исход $\mathcal{A}$.

:::note[Определение 2.3 (Условная энтропия)]
- **Условной энтропией ВС $\mathcal{B}$ относительно исхода $a_i$** называется величина:

$$
H(\mathcal{B} \mid a_i) = -\sum_j p_{i,j} \log p_{i,j}
$$

- **Условной энтропией ВС $\mathcal{B}$ относительно ВС $\mathcal{A}$** называется среднее значение по всем исходам $a_i$:

$$
H(\mathcal{B} \mid \mathcal{A}) = -\sum_{i,j} p(i, j) \log p_{i,j} = \sum_i p_i H(\mathcal{B} \mid a_i)
$$
:::

Полученное разложение называется **цепным правилом для энтропии**:

$$
H(\mathcal{AB}) = H(\mathcal{A}) + H(\mathcal{B} \mid \mathcal{A}) = H(\mathcal{B}) + H(\mathcal{A} \mid \mathcal{B})
$$

Если $\mathcal{A}$ и $\mathcal{B}$ **независимы**, то $p_{i,j} = q_j$ для всех $i, j$, и условная энтропия совпадает с безусловной: $H(\mathcal{B} \mid \mathcal{A}) = H(\mathcal{B})$.

### Теорема о полуаддитивности энтропии

Интуитивно знание одной случайной величины не может *увеличить* неопределённость другой в среднем (хотя для отдельного исхода $a_i$ величина $H(\mathcal{B} \mid a_i)$ может оказаться больше $H(\mathcal{B})$!). Строго этот принцип выражается в полуаддитивности.

:::note[Теорема 2.1 (Полуаддитивность энтропии)]
Для любых двух ВС $\mathcal{A}$ и $\mathcal{B}$ справедливо неравенство:

$$
H(\mathcal{AB}) \le H(\mathcal{A}) + H(\mathcal{B})
$$

Равенство достигается тогда и только тогда, когда ВС $\mathcal{A}$ и $\mathcal{B}$ независимы.
:::

**Идея.** Разность $H(\mathcal{AB}) - H(\mathcal{A}) - H(\mathcal{B})$ сводится к сумме вида $\sum p(i,j)\log\frac{p_i q_j}{p(i,j)}$, которую можно оценить сверху нулём с помощью касательной $\ln x \le x - 1$.

<details>
<summary>Доказательство</summary>

**Шаг 1 (Преобразование разности).** Выразим $H(\mathcal{A})$ и $H(\mathcal{B})$ через совместные вероятности $p(i,j)$ (с учётом $\sum_j p(i,j) = p_i$ и $\sum_i p(i,j) = q_j$):

$$
\begin{aligned}
H(\mathcal{AB}) - H(\mathcal{A}) - H(\mathcal{B})
&= \sum_i p_i \log p_i + \sum_j q_j \log q_j - \sum_{i,j} p(i, j) \log p(i, j) \\
&= \sum_{i,j} p(i, j) \log \frac{p_i q_j}{p(i, j)}
\end{aligned}
$$

(Слагаемые с $p(i,j) = 0$ вклада в сумму не дают.)

**Шаг 2 (Применение неравенства $\ln x \le x - 1$).** Для всех $x > 0$ выполнено $\ln x \le x - 1$, причём равенство достигается только при $x = 1$. Переходя к натуральному логарифму ($\log t = \log e \cdot \ln t$):

$$
\begin{aligned}
\sum_{i,j} p(i, j) \log \frac{p_i q_j}{p(i, j)}
&= \log e \cdot \sum_{i,j} p(i, j) \ln \frac{p_i q_j}{p(i, j)} \\
&\le \log e \cdot \sum_{i,j} p(i, j) \left(\frac{p_i q_j}{p(i, j)} - 1\right) && \text{(по } \ln x \le x - 1\text{)} \\
&= \log e \left(\sum_{i,j} p_i q_j - \sum_{i,j} p(i, j)\right) = \log e \cdot (1 - 1) = 0
\end{aligned}
$$

**Шаг 3 (Условие равенства).** Равенство $\ln x = x - 1$ выполняется при каждом $(i,j)$ с $p(i,j) > 0$ тогда и только тогда, когда $\frac{p_i q_j}{p(i,j)} = 1$, то есть $p(i,j) = p_i q_j$ (что автоматически влечёт $p_i q_j = 0$ и при $p(i,j) = 0$, поскольку суммы обоих наборов равны $1$). Это в точности означает независимость $\mathcal{A}$ и $\mathcal{B}$. $\blacksquare$

</details>

:::caution[Неравенство верно в среднем, но не для каждого исхода]
Из $H(\mathcal{B} \mid \mathcal{A}) \le H(\mathcal{B})$ не следует, что $H(\mathcal{B} \mid a_i) \le H(\mathcal{B})$ для каждого конкретного $a_i$. Например, если обычно $\mathcal{B}$ почти детерминирована ($p(b_1) = 0.99$), но при редком исходе $a_2$ распределена равномерно ($P(b_1 \mid a_2) = P(b_2 \mid a_2) = 0.5$), то $H(\mathcal{B} \mid a_2) = 1 > H(\mathcal{B}) \approx 0.081$. Знание редкого события способно *увеличить* локальную неопределённость, хотя в среднем по всем $a_i$ она всегда уменьшается или остаётся прежней.
:::

### Следствия из теоремы о полуаддитивности

Из $H(\mathcal{AB}) \le H(\mathcal{A}) + H(\mathcal{B})$ и цепного правила непосредственно вытекают четыре фундаментальных свойства:

1. **Условие не увеличивает энтропию:** $H(\mathcal{B} \mid \mathcal{A}) \le H(\mathcal{B})$, равенство только при независимости $\mathcal{A}$ и $\mathcal{B}$.
2. **Цепное правило и полуаддитивность для $r$ ВС:**

$$
H(\mathcal{A}_1 \dots \mathcal{A}_r) = H(\mathcal{A}_1) + H(\mathcal{A}_2 \mid \mathcal{A}_1) + \dots + H(\mathcal{A}_r \mid \mathcal{A}_1 \dots \mathcal{A}_{r-1}) \le \sum_{k=1}^r H(\mathcal{A}_k)
$$

3. **Добавление дополнительного условия не увеличивает энтропию:** для любых трёх ВС $\mathcal{A}, \mathcal{B}, \mathcal{C}$

$$
H(\mathcal{C} \mid \mathcal{AB}) \le H(\mathcal{C} \mid \mathcal{B})
$$

4. **Укорачивание «истории» не уменьшает условную энтропию:** для любого конечного набора ВС $\mathcal{A}_1, \dots, \mathcal{A}_r$

$$
H(\mathcal{A}_r \mid \mathcal{A}_1 \dots \mathcal{A}_{r-1}) \le H(\mathcal{A}_r \mid \mathcal{A}_2 \dots \mathcal{A}_{r-1})
$$

<details>
<summary>Доказательство следствия 3 (добавление условия)</summary>

**Шаг 1 (Фиксация исхода $b_k$).** Зафиксируем исход $b_k \in \mathcal{B}$ с $P(b_k) > 0$ и рассмотрим пару условных ВС $\mathcal{A}'$ и $\mathcal{C}'$ с совместным распределением $q(a_i, c_l) = P(a_i, c_l \mid b_k)$ и маргиналами $q(a_i) = P(a_i \mid b_k)$, $q(c_l) = P(c_l \mid b_k)$.

**Шаг 2 (Применение следствия 1).** Для условных величин $\mathcal{A}'$ и $\mathcal{C}'$ выполнено $H(\mathcal{C}' \mid \mathcal{A}') \le H(\mathcal{C}')$. Поскольку $H(\mathcal{C}') = H(\mathcal{C} \mid b_k)$ и $q(c_l \mid a_i) = \frac{P(a_i, c_l \mid b_k)}{P(a_i \mid b_k)} = P(c_l \mid a_i, b_k)$, получаем:

$$
\sum_i P(a_i \mid b_k)\, H(\mathcal{C} \mid a_i, b_k) \le H(\mathcal{C} \mid b_k)
$$

**Шаг 3 (Усреднение по $\mathcal{B}$).** Умножим обе части неравенства на $P(b_k)$ и просуммируем по всем $k$:

$$
\sum_{i,k} P(a_i, b_k)\, H(\mathcal{C} \mid a_i, b_k) \le \sum_k P(b_k)\, H(\mathcal{C} \mid b_k) \iff H(\mathcal{C} \mid \mathcal{AB}) \le H(\mathcal{C} \mid \mathcal{B})
$$

$\blacksquare$

</details>

## 2.3. Собственная и взаимная информация

Если $H(\mathcal{A})$ — это средняя неопределённость до наблюдения $\mathcal{A}$, а $H(\mathcal{A} \mid \mathcal{B})$ — средняя неопределённость, оставшаяся *после* наблюдения $\mathcal{B}$, то их разность измеряет количество информации о $\mathcal{A}$, полученное при наблюдении $\mathcal{B}$.

:::note[Определение 2.4 (Собственная и взаимная информация)]
- **Собственной информацией исхода** $a_i$ называется величина $I(a_i) = \log \frac{1}{p_i}$. Её математическое ожидание равно энтропии: $\mathbf{E} I_{\mathcal{A}} = H(\mathcal{A})$.
- **Условной собственной информацией** $a_i$ при условии $b_j$ называется $I(a_i \mid b_j) = \log \frac{1}{q_{j,i}}$.
- **Взаимной информацией исходов** $a_i$ и $b_j$ называется величина:

$$
I(a_i; b_j) = \log \frac{P(a_i \mid b_j)}{P(a_i)} = \log \frac{P(b_j \mid a_i)}{P(b_j)} = \log \frac{p(i, j)}{p_i q_j} = I(b_j; a_i)
$$

- **Средней взаимной информацией ВС** $\mathcal{A}$ и $\mathcal{B}$ называется математическое ожидание:

$$
I(\mathcal{A}; \mathcal{B}) = \mathbf{E} I_{\mathcal{A}; \mathcal{B}} = \sum_{i,j} p(i, j) \log \frac{p(i, j)}{p_i q_j}
$$
:::

Из определения сразу следуют симметрия и ключевые тождества, связывающие энтропию и взаимную информацию:

$$
\begin{aligned}
I(\mathcal{A}; \mathcal{B}) &= I(\mathcal{B}; \mathcal{A}) \\
I(\mathcal{A}; \mathcal{B}) &= H(\mathcal{A}) - H(\mathcal{A} \mid \mathcal{B}) = H(\mathcal{B}) - H(\mathcal{B} \mid \mathcal{A}) \\
I(\mathcal{A}; \mathcal{B}) &= H(\mathcal{A}) + H(\mathcal{B}) - H(\mathcal{AB}) \\
0 &\le I(\mathcal{A}; \mathcal{B}) \le \min\bigl(H(\mathcal{A}),\; H(\mathcal{B})\bigr)
\end{aligned}
$$

```mermaid
flowchart LR
    subgraph HA["H(A)"]
        A1["H(A | B)"]
        I["I(A ; B)"]
    end
    subgraph HB["H(B)"]
        I2["I(A ; B)"]
        B1["H(B | A)"]
    end
    A1 --- I
    I --- B1
```

*Соотношение энтропий и взаимной информации: $H(\mathcal{AB}) = H(\mathcal{A}\mid\mathcal{B}) + I(\mathcal{A};\mathcal{B}) + H(\mathcal{B}\mid\mathcal{A})$.*

:::note[Теорема 2.2 (Неравенство Гиббса и дивергенция Кульбака–Лейблера)]
Для любых двух положительных распределений вероятностей $a = (a_1, \dots, a_n)$ и $b = (b_1, \dots, b_n)$ ($\sum a_i = \sum b_i = 1$) **относительная энтропия** (дивергенция Кульбака–Лейблера) неотрицательна:

$$
D_{KL}(a \| b) = \sum_{i=1}^n a_i \log \frac{a_i}{b_i} \ge 0
$$

причём равенство достигается тогда и только тогда, когда $a_i = b_i$ для всех $i$. В частности, $I(\mathcal{A}; \mathcal{B}) = D_{KL}\bigl(p(i,j) \,\|\, p_i q_j\bigr) \ge 0$.
:::

### Обобщения на несколько случайных величин

- **Условная взаимная информация исходов:** $I((b; c) \mid a) = I(b \mid a) - I(b \mid (a, c))$.
- **Средняя условная взаимная информация:** $I((\mathcal{A}; \mathcal{B}) \mid \mathcal{C}) = H(\mathcal{A} \mid \mathcal{C}) - H(\mathcal{A} \mid \mathcal{BC})$.
- **Цепное правило для взаимной информации:** $I(\mathcal{AB}; \mathcal{C}) = H(\mathcal{AB}) - H(\mathcal{AB} \mid \mathcal{C}) = H(\mathcal{C}) - H(\mathcal{C} \mid \mathcal{AB})$.
- **Взаимная информация $N$ исходов** (формула включений-исключений):

$$
I(a_1; \dots; a_N) = \log \frac{\prod_{(k,l)} P(a_k, a_l) \prod_{(k,l,s,t)} P(a_k, a_l, a_s, a_t) \cdots}{\prod_{(k)} P(a_k) \prod_{(k,l,s)} P(a_k, a_l, a_s) \cdots}
$$

## 2.4. Статистическое оценивание энтропии Шеннона

На практике истинные вероятности $p_i$ неизвестны — доступна лишь случайная выборка длины $l \in \mathbb{N}$ независимых одинаково распределённых величин $\mathcal{A}_1, \dots, \mathcal{A}_l$ над алфавитом из $m$ символов. Пусть $\nu_i$ — частота появления символа $a_i$ в выборке, а $\hat{p}_i = \frac{\nu_i}{l}$ — его эмпирическая вероятность.

Естественная **эмпирическая (plug-in) оценка энтропии** имеет вид:

$$
H(\mathcal{A})_l = -\sum_{i=1}^m \hat{p}_i \log \hat{p}_i
$$

Свойства оценки $H(\mathcal{A})_l$:

1. **Состоятельность:** $P\bigl(|H(\mathcal{A})_l - H(\mathcal{A})| \ge \varepsilon\bigr) \xrightarrow{l \to \infty} 0$ для любого $\varepsilon > 0$.
2. **Смещённость и асимптотическая нормальность** со следующими характеристиками:

$$
\begin{aligned}
\mathbf{E} H(\mathcal{A})_l &= H(\mathcal{A}) - \frac{m - 1}{2l} \log e + O(l^{-2}) \\
\mathbf{D} H(\mathcal{A})_l &= \frac{1}{l} \left(\sum_{i=1}^m p_i \log^2 p_i - H^2(\mathcal{A})\right) + O(l^{-2})
\end{aligned}
$$

:::caution[Смещение эмпирической оценки на малых выборках]
Математическое ожидание $H(\mathcal{A})_l$ **систематически занижает** истинную энтропию примерно на $\frac{m - 1}{2l}\log e$ (в пределе, когда размер алфавита $m$ сопоставим с длиной выборки $l$, ошибка становится критической).
:::

Чтобы ослабить смещение при малом $l$ и большом $m$, часто оценивают энтропию снизу через сумму квадратов вероятностей $T_2(\mathcal{A}) = \sum_{i=1}^m p_i^2$. Из вогнутости $\log x$ следует неравенство Йенсена:

$$
-\log \sum_{i=1}^m p_i^2 \le -\sum_{i=1}^m p_i \log p_i = H(\mathcal{A})
$$

Для величины $T_j(\mathcal{A}) = \sum_{i=1}^m p_i^j$ при $j = 2$ статистика совпадений

$$
\psi = \sum_{i=1}^m \frac{\nu_i (\nu_i - 1)}{l(l - 1)}
$$

является **несмещённой оценкой** с $\mathbf{E}\psi = T_2(\mathcal{A})$ и дисперсией

$$
\mathbf{D}\psi = \frac{1}{C_l^2}\Bigl(T_2(\mathcal{A}) + 2(l - 2) T_3(\mathcal{A}) - (2l - 3) T_2^2(\mathcal{A})\Bigr)
$$

## Задачи на отработку

**Задача 1 (Энтропии Реньи и Цаллиса).** Для вероятностной схемы $\mathcal{A}$ с распределением $p = \left(\frac{1}{2},\; \frac{1}{4},\; \frac{1}{4}\right)$ вычислите (в битах) энтропию Шеннона $H(\mathcal{A})$, энтропии Реньи $H_0(\mathcal{A}), H_2(\mathcal{A}), H_\infty(\mathcal{A})$ и энтропию Цаллиса $S_2(\mathcal{A})$ (при натуральном или двоичном логарифме — проверьте монотонность $H_\alpha$).

<details>
<summary>Решение</summary>

1. **Энтропия Шеннона:**

$$
H(\mathcal{A}) = -\frac{1}{2}\log_2 \frac{1}{2} - 2 \cdot \frac{1}{4}\log_2 \frac{1}{4} = \frac{1}{2} + 1 = 1.5\text{ бит}
$$

2. **Энтропия Реньи:**
   - При $\alpha = 0$ (три ненулевые вероятности): $H_0(\mathcal{A}) = \log_2 3 \approx 1.585$ бит.
   - При $\alpha = 2$: $\sum p_i^2 = \frac{1}{4} + \frac{1}{16} + \frac{1}{16} = \frac{3}{8}$, откуда

$$
H_2(\mathcal{A}) = \frac{1}{1 - 2} \log_2 \frac{3}{8} = \log_2 \frac{8}{3} = 3 - \log_2 3 \approx 1.415\text{ бит}
$$

   - При $\alpha \to \infty$ ($\max_i p_i = 1/2$): $H_\infty(\mathcal{A}) = -\log_2 \frac{1}{2} = 1$ бит.

Видим строгое убывание с ростом $\alpha$: $H_0 \approx 1.585 > H_1 = 1.5 > H_2 \approx 1.415 > H_\infty = 1$.

3. **Энтропия Цаллиса при $\alpha = 2$:**

$$
S_2(\mathcal{A}) = \frac{1}{2 - 1}\left(1 - \frac{3}{8}\right) = \frac{5}{8} = 0.625
$$

</details>

**Задача 2 (Расчёт энтропий и взаимной информации для ОВС).** Для объединённой вероятностной схемы $\mathcal{AB}$ заданы ненулевые вероятности:

$$
p(1,1) = p(1,3) = p(2,2) = p(3,1) = p(3,3) = p(4,1) = \frac{1}{6}
$$

Вычислите $H(\mathcal{A})$, $H(\mathcal{B})$, $H(\mathcal{AB})$, $H(\mathcal{A}\mid\mathcal{B})$, $H(\mathcal{B}\mid\mathcal{A})$ и $I(\mathcal{A}; \mathcal{B})$ (в битах).

<details>
<summary>Решение</summary>

**Шаг 1 (Маргинальные распределения).** Просуммируем по строкам и столбцам:
- для $\mathcal{A}$: $p(1) = \frac{2}{6} = \frac{1}{3}$, $p(2) = \frac{1}{6}$, $p(3) = \frac{2}{6} = \frac{1}{3}$, $p(4) = \frac{1}{6}$;
- для $\mathcal{B}$: $q(1) = \frac{3}{6} = \frac{1}{2}$, $q(2) = \frac{1}{6}$, $q(3) = \frac{2}{6} = \frac{1}{3}$.

**Шаг 2 (Безусловные и совместная энтропии).**

$$
\begin{aligned}
H(\mathcal{AB}) &= -6 \cdot \frac{1}{6}\log_2 \frac{1}{6} = \log_2 6 \approx 2.585 \\
H(\mathcal{A}) &= -\frac{2}{3}\log_2 \frac{1}{3} - \frac{1}{3}\log_2 \frac{1}{6} = \log_2 3 + \frac{1}{3} \approx 1.918 \\
H(\mathcal{B}) &= -\frac{1}{2}\log_2 \frac{1}{2} - \frac{1}{6}\log_2 \frac{1}{6} - \frac{1}{3}\log_2 \frac{1}{3} = \frac{1}{2} + \frac{1}{6}\log_2 6 + \frac{1}{3}\log_2 3 \approx 1.459
\end{aligned}
$$

**Шаг 3 (Условные энтропии и взаимная информация).** Пользуемся цепным правилом:

$$
\begin{aligned}
H(\mathcal{B} \mid \mathcal{A}) &= H(\mathcal{AB}) - H(\mathcal{A}) = \log_2 6 - \left(\log_2 3 + \frac{1}{3}\right) = \frac{2}{3} \approx 0.667 \\
H(\mathcal{A} \mid \mathcal{B}) &= H(\mathcal{AB}) - H(\mathcal{B}) = \frac{1}{3} + \frac{1}{2}\log_2 3 \approx 1.126 \\
I(\mathcal{A}; \mathcal{B}) &= H(\mathcal{A}) - H(\mathcal{A} \mid \mathcal{B}) = \frac{1}{2}\log_2 3 \approx 0.792
\end{aligned}
$$

</details>

**Задача 3 (Неравенство Гиббса и зависимость величин).** Выведите неравенство $I(\mathcal{A}; \mathcal{B}) \ge 0$ из неравенства Гиббса и покажите, когда достигается равенство. Приведите пример пары случайных величин $\mathcal{A}, \mathcal{B}$ таких, что $\mathcal{A}$ и $\mathcal{B}$ принимают по $2$ значения, $H(\mathcal{A}) = H(\mathcal{B}) = 1$ бит, но $I(\mathcal{A}; \mathcal{B}) = 1$ бит.

<details>
<summary>Решение</summary>

1. Положим $a_{ij} = p(i, j)$ и $b_{ij} = p_i q_j$. Оба набора неотрицательны и суммируются к единице: $\sum_{i,j} p(i,j) = 1$ и $\sum_{i,j} p_i q_j = \bigl(\sum_i p_i\bigr)\bigl(\sum_j q_j\bigr) = 1$. По неравенству Гиббса:

$$
I(\mathcal{A}; \mathcal{B}) = \sum_{i,j} p(i, j)\log \frac{p(i, j)}{p_i q_j} = D_{KL}(a \| b) \ge 0
$$

Равенство достигается тогда и только тогда, когда $p(i, j) = p_i q_j$ для всех $(i, j)$, то есть при независимости $\mathcal{A}$ и $\mathcal{B}$.

2. Для максимальной зависимости достаточно взять $\mathcal{B} = \mathcal{A}$ (или $\mathcal{B} = 1 - \mathcal{A}$) при $p(0) = p(1) = \frac{1}{2}$. Тогда $p(0,0) = p(1,1) = \frac{1}{2}$, $p(0,1) = p(1,0) = 0$. Имеем $H(\mathcal{A}) = H(\mathcal{B}) = 1$ бит, $H(\mathcal{AB}) = 1$ бит и $I(\mathcal{A}; \mathcal{B}) = 1 + 1 - 1 = 1$ бит (наблюдение $\mathcal{A}$ полностью снимает неопределённость $\mathcal{B}$).

</details>

**Задача 4 (Статистическое оценивание энтропии).** Из дискретного источника с алфавитом размера $m = 33$ извлечена выборка длины $l = 64$. Частоты появления символов оказались таковы: символ $a_1$ встретился $32$ раза, $a_2$ — $16$ раз, $a_3$ — $16$ раз, остальные $30$ символов не встретились ни разу.

1. Оцените величину смещения $\frac{m - 1}{2l}\log_2 e$ для plug-in оценки $H(\mathcal{A})_l$.
2. Вычислите несмещённую оценку $\psi$ для $T_2(\mathcal{A}) = \sum p_i^2$ и нижнюю оценку энтропии $-\log_2 \psi$.

<details>
<summary>Решение</summary>

1. Главный член смещения оценки $H(\mathcal{A})_l$ равен:

$$
\frac{m - 1}{2l}\log_2 e = \frac{33 - 1}{2 \cdot 64} \log_2 e = \frac{32}{128} \cdot 1.4427 = \frac{1}{4} \cdot 1.4427 \approx 0.361\text{ бит}
$$

(При малой выборке смещение в треть бита уже сопоставимо с самой энтропией.)

2. Подставим $\nu_1 = 32$, $\nu_2 = 16$, $\nu_3 = 16$, $l = 64$ в формулу несмещённой оценки $\psi$:

$$
\psi = \frac{32 \cdot 31 + 16 \cdot 15 + 16 \cdot 15}{64 \cdot 63} = \frac{992 + 240 + 240}{4032} = \frac{1472}{4032} = \frac{23}{63} \approx 0.3651
$$

Отсюда нижняя оценка энтропии составляет $-\log_2 \frac{23}{63} = \log_2 \frac{63}{23} \approx 1.454$ бит (для сравнения, plug-in оценка равна $-\frac{1}{2}\log_2 \frac{1}{2} - 2 \cdot \frac{1}{4}\log_2 \frac{1}{4} = 1.5$ бит).

</details>

:::tip[Дальше]
Переходите к [Лекции 3. Дискретные источники сообщений и цепи Маркова](../03-information-sources/).
:::
