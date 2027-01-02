---
title: Лекция 2. Энтропии, условная энтропия и взаимная информация
description: Энтропия Шеннона, обобщённые энтропии Реньи и Цаллиса, объединённая вероятностная схема, теорема о полуаддитивности, взаимная информация, неравенство Гиббса и статистическое оценивание энтропии.
status: AI-draft
source: лекции_теория_инфы_pdf.md (Глава 2); Билеты_Теория_информации-1_pdf.md (вопросы 3–8)
sidebar:
  order: 2
---

## 2.1. Виды информационной энтропии

Пусть задана вероятностная схема (ВС) $\mathcal{A}$:

$$
\mathcal{A} \sim \begin{pmatrix} a_1 & a_2 & \dots & a_n \\ p_1 & p_2 & \dots & p_n \end{pmatrix}, \quad p_i = P(a_i),\; \sum_{i=1}^n p_i = 1
$$

### Энтропия К. Шеннона

$$
H(\mathcal{A}) = -\sum_{i=1}^n p_i \log p_i
$$

### Энтропия А. Реньи ($\alpha$-энтропия)

Для параметра $\alpha \ge 0$, $\alpha \ne 1$:

$$
H_\alpha(\mathcal{A}) = \frac{1}{1 - \alpha} \log \sum_{i=1}^n p_i^\alpha
$$

Свойства энтропии Реньи:

- При равномерном распределении ($p_i = 1/n$) имеем $H_\alpha(\mathcal{A}) = \log n$ для любого допустимого $\alpha$.
- При фиксированной ВС функция $\alpha \mapsto H_\alpha(\mathcal{A})$ **убывает**.
- **$\alpha = 0$ (энтропия Хартли):** все исходы с $p_i > 0$ вносят равный вклад, $H_0(\mathcal{A}) = \log |\{i : p_i > 0\}| \le \log n$.
- **$\alpha \to 1$:** $H_\alpha(\mathcal{A}) \to H(\mathcal{A})$ (энтропия Шеннона).
- **$\alpha \to \infty$ (min-энтропия):** основной вклад вносят наибольшие вероятности, $H_\infty(\mathcal{A}) = -\log \max_i p_i$.

### Энтропия К. Цаллиса

Для параметра $\alpha \in \mathbb{R}$, $\alpha \ne 1$:

$$
S_\alpha(\mathcal{A}) = \frac{1}{\alpha - 1} \left(1 - \sum_{i=1}^n p_i^\alpha\right)
$$

Энтропии Реньи и Цаллиса широко используются в статистике, квантовой связи и криптографии.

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

:::note[Определение 2.1 (ОВС)]
**Объединённой вероятностной схемой (ОВС)** $\mathcal{AB}$ (или $\mathcal{C}$) называется ВС с исходами $c_{ij} = (a_i, b_j)$ и вероятностями $p(i, j) = P(a_i, b_j)$.
:::

Введём обозначения условных вероятностей ($P(A \mid B) = \frac{P(A \cap B)}{P(B)}$):

$$
p_{i,j} = P(b_j \mid a_i), \quad q_{j,i} = P(a_i \mid b_j), \quad p(i, j) = p_i p_{i,j} = q_j q_{j,i}
$$

Преобразуя энтропию ОВС $\mathcal{AB}$, получаем:

$$
\begin{aligned}
H(\mathcal{AB}) &= -\sum_{i,j} p(i, j) \log(p_i p_{i,j}) \\
&= -\sum_i p_i \log p_i \underbrace{\sum_j p_{i,j}}_{1} - \sum_{i,j} p(i, j) \log p_{i,j} \\
&= H(\mathcal{A}) + H(\mathcal{B} \mid \mathcal{A})
\end{aligned}
$$

:::note[Определение 2.3–2.4 (Условная энтропия)]
- **Условной энтропией ВС $\mathcal{B}$ относительно исхода $a_i$** называется величина

$$
H(\mathcal{B} \mid a_i) = -\sum_j p_{i,j} \log p_{i,j}
$$

- **Условной энтропией ВС $\mathcal{B}$ относительно ВС $\mathcal{A}$** называется величина

$$
H(\mathcal{B} \mid \mathcal{A}) = -\sum_{i,j} p(i, j) \log p_{i,j} = \sum_i p_i H(\mathcal{B} \mid a_i)
$$
:::

Таким образом, справедлива фундаментальная формула (цепное правило):

$$
H(\mathcal{AB}) = H(\mathcal{A}) + H(\mathcal{B} \mid \mathcal{A}) = H(\mathcal{B}) + H(\mathcal{A} \mid \mathcal{B})
$$

Если ВС $\mathcal{A}$ и $\mathcal{B}$ **независимы**, то $p_{i,j} = q_j$, и поэтому $H(\mathcal{B} \mid \mathcal{A}) = H(\mathcal{B})$.

### Теорема о полуаддитивности энтропии

:::note[Теорема 2.1 (Полуаддитивность энтропии)]
Для любых двух ВС $\mathcal{A}$ и $\mathcal{B}$ справедливо неравенство

$$
H(\mathcal{AB}) \le H(\mathcal{A}) + H(\mathcal{B})
$$

Равенство достигается тогда и только тогда, когда ВС $\mathcal{A}$ и $\mathcal{B}$ независимы.
:::

<details>
<summary>Доказательство теоремы 2.1</summary>

Используем элементарное неравенство $\ln x \le x - 1$ для всех $x > 0$ (равенство при $x = 1$):

$$
\begin{aligned}
H(\mathcal{AB}) - H(\mathcal{A}) - H(\mathcal{B})
&= \sum_i p_i \log p_i + \sum_j q_j \log q_j - \sum_{i,j} p(i, j) \log p(i, j) \\
&= \sum_{i,j} p(i, j) \log \frac{p_i q_j}{p(i, j)} \\
&= \log e \cdot \sum_{i,j} p(i, j) \ln \frac{p_i q_j}{p(i, j)} \\
&\le \log e \cdot \sum_{i,j} p(i, j) \left(\frac{p_i q_j}{p(i, j)} - 1\right) \\
&= \log e \left(\sum_{i,j} p_i q_j - \sum_{i,j} p(i, j)\right) = \log e \cdot (1 - 1) = 0
\end{aligned}
$$

Отсюда $H(\mathcal{AB}) \le H(\mathcal{A}) + H(\mathcal{B})$. Равенство имеет место тогда и только тогда, когда $p(i, j) = p_i q_j$ для всех $(i, j)$, т. е. при независимости $\mathcal{A}$ и $\mathcal{B}$. $\blacksquare$

</details>

### Следствия из теоремы о полуаддитивности

1. **Следствие 2.1 (условие не увеличивает энтропию):** $H(\mathcal{B} \mid \mathcal{A}) \le H(\mathcal{B})$.
2. **Следствие 2.2 (цепное правило и полуаддитивность для $r$ ВС):**

$$
H(\mathcal{A}_1 \dots \mathcal{A}_r) = H(\mathcal{A}_1) + H(\mathcal{A}_2 \mid \mathcal{A}_1) + \dots + H(\mathcal{A}_r \mid \mathcal{A}_1 \dots \mathcal{A}_{r-1}) \le \sum_{k=1}^r H(\mathcal{A}_k)
$$

3. **Следствие 2.3 (добавление условия не увеличивает энтропию):** для любых трёх ВС $\mathcal{A}, \mathcal{B}, \mathcal{C}$

$$
H(\mathcal{C} \mid \mathcal{AB}) \le H(\mathcal{C} \mid \mathcal{B})
$$

4. **Следствие 2.4:** для любого конечного числа ВС $\mathcal{A}_1, \dots, \mathcal{A}_r$

$$
H(\mathcal{A}_r \mid \mathcal{A}_1 \dots \mathcal{A}_{r-1}) \le H(\mathcal{A}_r \mid \mathcal{A}_2 \dots \mathcal{A}_{r-1})
$$

<details>
<summary>Доказательство следствия 2.3</summary>

Зафиксируем исход $b_k \in \mathcal{B}$ и рассмотрим условные распределения $q(a_i, c_l) = P(a_i, c_l \mid b_k)$, $q(a_i) = P(a_i \mid b_k)$, $q(c_l) = P(c_l \mid b_k)$. По следствию 2.1 для соответствующих ВС $\mathcal{A}'$ и $\mathcal{C}'$:

$$
H(\mathcal{C}' \mid \mathcal{A}') \le H(\mathcal{C}')
$$

Здесь $H(\mathcal{C}') = H(\mathcal{C} \mid b_k)$, а так как $q(c_l \mid a_i) = \frac{P(a_i, c_l \mid b_k)}{P(a_i \mid b_k)} = P(c_l \mid a_i, b_k)$, получаем:

$$
\sum_i P(a_i \mid b_k) H(\mathcal{C} \mid a_i, b_k) \le H(\mathcal{C} \mid b_k)
$$

Умножая обе части на $P(b_k)$ и суммируя по всем $k$, приходим к $H(\mathcal{C} \mid \mathcal{AB}) \le H(\mathcal{C} \mid \mathcal{B})$. $\blacksquare$

</details>

## 2.3. Собственная и взаимная информация

:::note[Определения 2.5–2.10 (Информация исходов и ВС)]
- **Собственная информация исхода** $a_i$: $I(a_i) = \log \frac{1}{p_i}$. Её математическое ожидание равно энтропии: $\mathbf{E} I_{\mathcal{A}} = H(\mathcal{A})$.
- **Условная собственная информация** $a_i$ при условии $b_j$: $I(a_i \mid b_j) = \log \frac{1}{q_{j,i}}$.
- **Взаимная информация исходов** $a_i$ и $b_j$:

$$
I(a_i; b_j) = \log \frac{P(a_i \mid b_j)}{P(a_i)} = \log \frac{P(b_j \mid a_i)}{P(b_j)} = \log \frac{p(i, j)}{p_i q_j} = I(b_j; a_i)
$$

- **Средняя взаимная информация ВС** $\mathcal{A}$ и $\mathcal{B}$:

$$
I(\mathcal{A}; \mathcal{B}) = \mathbf{E} I_{\mathcal{A}; \mathcal{B}} = \sum_{i,j} p(i, j) \log \frac{p(i, j)}{p_i q_j}
$$
:::

### Основные функциональные соотношения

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

*Диаграмма соотношения энтропий и взаимной информации: $H(\mathcal{AB}) = H(\mathcal{A}\mid\mathcal{B}) + I(\mathcal{A};\mathcal{B}) + H(\mathcal{B}\mid\mathcal{A})$.*

:::note[Связь с дивергенцией Кульбака–Лейблера и неравенством Гиббса]
Величина $I(\mathcal{A}; \mathcal{B}) = \sum_{i,j} p(i,j) \log \frac{p(i,j)}{p_i q_j}$ имеет вид **относительной энтропии** (дивергенции Кульбака–Лейблера) между совместным распределением $p(i, j)$ и произведением маргиналов $p_i q_j$.

Её неотрицательность опирается на **неравенство Гиббса** (log-sum inequality, используется в доказательствах экзаменационных билетов): для любых положительных распределений $\sum a_i = \sum b_i = 1$

$$
D_{KL}(a \| b) = \sum_{i=1}^n a_i \log \frac{a_i}{b_i} \ge 0
$$

с равенством тогда и только тогда, когда $a_i = b_i$ для всех $i$.
:::

### Обобщения на несколько ВС

- **Условная взаимная информация исходов:** $I((b; c) \mid a) = I(b \mid a) - I(b \mid (a, c))$.
- **Средняя условная взаимная информация:** $I((\mathcal{A}; \mathcal{B}) \mid \mathcal{C}) = H(\mathcal{A} \mid \mathcal{C}) - H(\mathcal{A} \mid \mathcal{BC})$.
- **Цепное правило для взаимной информации:** $I(\mathcal{AB}; \mathcal{C}) = H(\mathcal{AB}) - H(\mathcal{AB} \mid \mathcal{C}) = H(\mathcal{C}) - H(\mathcal{C} \mid \mathcal{AB})$.
- **Взаимная информация $N$ исходов** (формула включений-исключений):

$$
I(a_1; \dots; a_N) = \log \frac{\prod_{(k,l)} P(a_k, a_l) \prod_{(k,l,s,t)} P(a_k, a_l, a_s, a_t) \cdots}{\prod_{(k)} P(a_k) \prod_{(k,l,s)} P(a_k, a_l, a_s) \cdots}
$$

## 2.4. Статистическое оценивание энтропии Шеннона

Пусть имеется выборка длины $l \in \mathbb{N}$ независимых одинаково распределённых случайных величин $\mathcal{A}_1, \dots, \mathcal{A}_l$ со значениями в алфавите из $m$ элементов. Обозначим через $\nu_i$ частоту появления $a_i$, а эмпирические вероятности через $\hat{p}_i = \frac{\nu_i}{l}$.

**Эмпирическая (plug-in) оценка энтропии:**

$$
H(\mathcal{A})_l = -\sum_{i=1}^m \hat{p}_i \log \hat{p}_i
$$

Свойства оценки $H(\mathcal{A})_l$:

1. **Состоятельность:** $P\bigl(|H(\mathcal{A})_l - H(\mathcal{A})| \ge \varepsilon\bigr) \xrightarrow{l \to \infty} 0$ для любого $\varepsilon > 0$.
2. **Смещённость и асимптотическая нормальность** со следующими параметрами:

$$
\begin{aligned}
\mathbf{E} H(\mathcal{A})_l &= H(\mathcal{A}) - \frac{m - 1}{2l} \log e + O(l^{-2}) \\
\mathbf{D} H(\mathcal{A})_l &= \frac{1}{l} \left(\sum_{i=1}^m p_i \log^2 p_i - H^2(\mathcal{A})\right) + O(l^{-2})
\end{aligned}
$$

При малом $l$ и большом $m$ смещение $\frac{m-1}{2l}\log e$ становится существенным. В таких случаях используют **оценку снизу**, следующую из вогнутости $\log x$ (в терминах учебника — выпуклости вверх: $f(\sum \lambda_i x_i) \ge \sum \lambda_i f(x_i)$):

$$
-\log \sum_{i=1}^m p_i^2 \le -\sum_{i=1}^m p_i \log p_i = H(\mathcal{A})
$$

Для $T_j(\mathcal{A}) = \sum_{i=1}^m p_i^j$ при $j = 2$ статистика

$$
\psi = \sum_{i=1}^m \frac{\nu_i (\nu_i - 1)}{l(l - 1)}
$$

является **несмещённой оценкой** с $\mathbf{E}\psi = T_2(\mathcal{A})$ и дисперсией

$$
\mathbf{D}\psi = \frac{1}{C_l^2}\Bigl(T_2(\mathcal{A}) + 2(l - 2) T_3(\mathcal{A}) - (2l - 3) T_2^2(\mathcal{A})\Bigr)
$$

:::tip[Дальше]
Переходите к [Лекции 3. Дискретные источники сообщений и цепи Маркова](../03-information-sources/).
:::
