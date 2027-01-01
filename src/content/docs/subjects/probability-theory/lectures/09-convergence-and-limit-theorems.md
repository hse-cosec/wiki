---
title: "Лекция 9. Виды сходимости и предельные теоремы (ЗБЧ и ЦПТ)"
description: "Сходимость по распределению, по вероятности, почти наверное и в среднем порядка r; ЗБЧ Чебышёва и Хинчина, теоремы Бернулли, Пуассона, Муавра–Лапласа, ЦПТ (теорема Леви, условие Ляпунова), лемма Бореля–Кантелли, неравенство Колмогорова, усиленный ЗБЧ и теорема Гливенко–Кантелли."
status: "AI-draft"
source: "78688_Лекции_по_курсу_Теория_вероятности__pdf.md, 10071_Ответник_по_Теории_Вероятности_pdf.md, Лекции_по_ТеорВеру_pdf.md"
sidebar:
  order: 9
---

## 1. Виды сходимости случайных величин

Пусть $\xi, \xi_1, \xi_2, \dots$ — последовательность случайных величин на одном вероятностном пространстве $(\Omega, \mathcal{F}, P)$ (для сходимости по распределению это даже не требуется).

1. **Сходимость по распределению (слабая сходимость):** $\xi_n \xrightarrow{d} \xi$, если $F_{\xi_n}(x) \to F_\xi(x)$ при $n \to \infty$ в каждой точке непрерывности функции $F_\xi(x)$.
2. **Сходимость по вероятности:** $\xi_n \xrightarrow{P} \xi$, если для любого $\varepsilon > 0$

$$
\lim_{n \to \infty} P(|\xi_n - \xi| > \varepsilon) = 0.
$$

3. **Сходимость почти наверное (с вероятностью $1$):** $\xi_n \xrightarrow{\text{п.н.}} \xi$, если

$$
P\!\left(\omega \in \Omega : \lim_{n \to \infty} \xi_n(\omega) = \xi(\omega)\right) = 1.
$$

   Эквивалентный критерий: $\lim_{n \to \infty} P\left(\sup_{m \ge n} |\xi_m - \xi| > \varepsilon\right) = 0$ для любого $\varepsilon > 0$.

4. **Сходимость в среднем порядка $r > 0$:** $\xi_n \xrightarrow{r} \xi$ (или $L^r$), если $\lim_{n \to \infty} M|\xi_n - \xi|^r = 0$. При $r = 2$ — **среднеквадратическая сходимость**.

### Связь между видами сходимости

```mermaid
flowchart LR
    AS["Сходимость п.н."] --> P["Сходимость по вероятности"]
    LR["Сходимость в Lʳ (r > 0)"] --> P
    P --> D["Сходимость по распределению"]
    D -.->|"только если ξ = const п.н."| P
```

В общем случае **обратные импликации неверны**:
- **$\xi_n \xrightarrow{P} 0$, но $\xi_n \not\xrightarrow{\text{п.н.}} 0$:** «бегущий индикатор» на $[0, 1]$ с мерой Лебега: $\xi_{2^k + p} = I\!\left[\frac{p}{2^k}, \frac{p+1}{2^k}\right]$, $0 \le p < 2^k$.
- **$\xi_n \xrightarrow{d} \xi$, но $\xi_n \not\xrightarrow{P} \xi$:** $\Omega = \{\omega_1, \omega_2\}$, $P(\omega_i) = \frac{1}{2}$, $\xi_n(\omega_1) = 1$, $\xi_n(\omega_2) = -1$, и $\xi = -\xi_n$. Тогда $F_{\xi_n} = F_\xi$, но $|\xi_n - \xi| \equiv 2$.
- **Исключение:** если $\xi_n \xrightarrow{d} c$ (вырожденное распределение $P(\xi = c) = 1$), то $\xi_n \xrightarrow{P} c$.

**Свойства сходимости по вероятности:** если $\xi_n \xrightarrow{P} \xi$ и $\eta_n \xrightarrow{P} \eta$, то:
- $\xi_n + \eta_n \xrightarrow{P} \xi + \eta$;
- $\xi_n \cdot \eta_n \xrightarrow{P} \xi \cdot \eta$;
- если $g$ непрерывна, то $g(\xi_n) \xrightarrow{P} g(\xi)$ (а если $\xi = c$, достаточно непрерывности $g$ в точке $c$).

## 2. Закон больших чисел (ЗБЧ)

:::note[Теорема (ЗБЧ Чебышёва)]
Пусть $\xi_1, \xi_2, \dots$ попарно независимы (или попарно некоррелированы) и $\sup_i D\xi_i \le \sigma^2 < \infty$. Тогда для любого $\varepsilon > 0$:

$$
\lim_{n \to \infty} P\!\left(\left|\frac{1}{n}\sum_{i=1}^n \xi_i - \frac{1}{n}\sum_{i=1}^n M\xi_i\right| < \varepsilon\right) = 1.
$$

В частности, если $M\xi_i = a$, то $\frac{1}{n}\sum_{i=1}^n \xi_i \xrightarrow{P} a$.
:::

<details>
<summary>Доказательство</summary>

Положим $\bar{\xi}_n = \frac{1}{n}\sum_{i=1}^n \xi_i$. Тогда $M\bar{\xi}_n = \frac{1}{n}\sum_{i=1}^n M\xi_i$ и, в силу попарной некоррелированности,

$$
D\bar{\xi}_n = \frac{1}{n^2}\sum_{i=1}^n D\xi_i \le \frac{n\sigma^2}{n^2} = \frac{\sigma^2}{n}.
$$

По неравенству Чебышёва:

$$
P(|\bar{\xi}_n - M\bar{\xi}_n| \ge \varepsilon) \le \frac{D\bar{\xi}_n}{\varepsilon^2} \le \frac{\sigma^2}{n\varepsilon^2} \xrightarrow[n \to \infty]{} 0.
$$

</details>

**Следствие (Теорема Бернулли):** если $\mu_n \sim \operatorname{Bin}(n, p)$ — число успехов в $n$ независимых испытаниях Бернулли, то

$$
\frac{\mu_n}{n} \xrightarrow{P} p, \qquad n \to \infty.
$$

:::note[Теорема (ЗБЧ Хинчина)]
Если $\xi_1, \xi_2, \dots$ независимы, одинаково распределены и $M\xi_1 = a \in (-\infty, \infty)$ (конечность дисперсии **не требуется**!), то

$$
\frac{\xi_1 + \dots + \xi_n}{n} \xrightarrow{P} a, \qquad n \to \infty.
$$
:::

<details>
<summary>Доказательство (через характеристические функции)</summary>

Пусть $f(t) = M e^{it(\xi_1 - a)}$. Поскольку $M(\xi_1 - a) = 0$, имеем $f(t) = 1 + o(t)$ при $t \to 0$. Для $S_n = \sum_{k=1}^n \xi_k$:

$$
M \exp\!\left(it\frac{S_n - na}{n}\right) = \left[f\!\left(\frac{t}{n}\right)\right]^n = \left(1 + o\!\left(\frac{t}{n}\right)\right)^n \xrightarrow[n \to \infty]{} 1.
$$

По теореме непрерывности Леви $\frac{S_n}{n} - a \xrightarrow{d} 0$, откуда в силу вырожденности предела $\frac{S_n}{n} \xrightarrow{P} a$.

</details>

## 3. Предельные теоремы Пуассона и Муавра–Лапласа

:::note[Теорема (Пуассона)]
В схеме серий $\mu_n \sim \operatorname{Bin}(n, p_n)$, если $n \to \infty$ и $p_n \to 0$ так, что $n p_n \to \lambda \in (0, \infty)$, то для любого фиксированного $m \in \mathbb{N}_0$:

$$
P(\mu_n = m) = \binom{n}{m} p_n^m (1 - p_n)^{n-m} \xrightarrow[n \to \infty]{} \frac{\lambda^m}{m!} e^{-\lambda}.
$$
:::

<details>
<summary>Доказательство</summary>

$$
P(\mu_n = m) = \frac{(np_n)^m}{m!} \left(1 - \frac{1}{n}\right)\cdots\left(1 - \frac{m-1}{n}\right) \left(1 - \frac{np_n}{n}\right)^{n-m}.
$$

При $n \to \infty$ и $np_n \to \lambda$: первый множитель $\to \frac{\lambda^m}{m!}$, произведение скобок $\to 1$, а $\left(1 - \frac{np_n}{n}\right)^{n-m} \to e^{-\lambda}$.

</details>

:::note[Теоремы Муавра–Лапласа ($p = \mathrm{const} \in (0, 1)$, $q = 1 - p$)]
1. **Локальная теорема:** при $n \to \infty$ и $k - np = o(n^{7/12})$:

$$
P(\mu_n = k) = \binom{n}{k} p^k q^{n-k} = \frac{1}{\sqrt{2\pi npq}} \exp\!\left\{-\frac{(k - np)^2}{2npq}\right\} \left(1 + o(n^{-1/4})\right).
$$

2. **Интегральная теорема:** при $n \to \infty$ для любого $x \in \mathbb{R}$:

$$
\lim_{n \to \infty} P\!\left(\frac{\mu_n - np}{\sqrt{npq}} \le x\right) = \Phi(x) = \frac{1}{\sqrt{2\pi}} \int_{-\infty}^x e^{-t^2/2}\,dt.
$$
:::

## 4. Центральная предельная теорема (ЦПТ)

:::note[Теорема (ЦПТ, теорема Леви)]
Если $\xi_1, \xi_2, \dots$ — независимые одинаково распределённые случайные величины с конечными $M\xi_1 = a$ и $D\xi_1 = \sigma^2 \in (0, \infty)$, то для любого $x \in \mathbb{R}$:

$$
\lim_{n \to \infty} P\!\left(\frac{\xi_1 + \dots + \xi_n - na}{\sigma\sqrt{n}} \le x\right) = \Phi(x) = \frac{1}{\sqrt{2\pi}} \int_{-\infty}^x e^{-u^2/2}\,du.
$$
:::

<details>
<summary>Доказательство</summary>

Положим $\zeta_n = \frac{\xi_1 + \dots + \xi_n - na}{\sigma\sqrt{n}} = \frac{1}{\sqrt{n}}\sum_{k=1}^n \frac{\xi_k - a}{\sigma}$. Пусть $f_1(t) = M \exp\!\left(it \frac{\xi_1 - a}{\sigma}\right)$. Так как $M\frac{\xi_1 - a}{\sigma} = 0$ и $D\frac{\xi_1 - a}{\sigma} = 1$, справедливо разложение

$$
f_1(t) = 1 - \frac{t^2}{2} + o(t^2), \qquad t \to 0.
$$

По независимости и одинаковой распределённости слагаемых, для любого фиксированного $t \in \mathbb{R}$:

$$
M e^{it\zeta_n} = \left[f_1\!\left(\frac{t}{\sqrt{n}}\right)\right]^n = \left(1 - \frac{t^2}{2n} + o\!\left(\frac{t^2}{n}\right)\right)^n \xrightarrow[n \to \infty]{} e^{-t^2/2}.
$$

Поскольку $e^{-t^2/2}$ — характеристическая функция стандартного нормального распределения $N(0, 1)$, по теореме непрерывности Леви $\zeta_n \xrightarrow{d} N(0, 1)$.

</details>

:::note[Теорема (ЦПТ с условием Ляпунова)]
Пусть при каждом $n$ случайные величины $\xi_{n,1}, \dots, \xi_{n,n}$ независимы, $M\xi_{n,k} = a_{n,k}$, $D\xi_{n,k} = \sigma_{n,k}^2$, $M|\xi_{n,k} - a_{n,k}|^3 = c_{n,k}^3 < \infty$. Обозначим:

$$
A_n = \sum_{k=1}^n a_{n,k}, \qquad B_n^2 = \sum_{k=1}^n \sigma_{n,k}^2, \qquad C_n^3 = \sum_{k=1}^n c_{n,k}^3.
$$

Если выполнено **условие Ляпунова** $\lim_{n \to \infty} \dfrac{C_n}{B_n} = 0$, то

$$
\lim_{n \to \infty} P\!\left(\frac{\sum_{k=1}^n \xi_{n,k} - A_n}{B_n} \le x\right) = \Phi(x).
$$
:::

## 5. Лемма Бореля–Кантелли, неравенство Колмогорова и усиленный ЗБЧ

:::note[Лемма (Бореля–Кантелли)]
Для последовательности событий $A_1, A_2, \dots \in \mathcal{F}$ положим $A^* = \left\{\omega : \sum_{n \ge 1} I(A_n) = \infty\right\}$ (событие «произошло бесконечно много событий $A_n$»).
1. Если $\sum_{n=1}^\infty P(A_n) < \infty$, то $P(A^*) = 0$.
2. Если события $A_n$ **попарно независимы** и $\sum_{n=1}^\infty P(A_n) = \infty$, то $P(A^*) = 1$.
:::

:::note[Теорема (Неравенство Колмогорова)]
Пусть $\xi_1, \dots, \xi_n$ независимы с конечными дисперсиями, $S_k = \xi_1 + \dots + \xi_k$. Тогда для любого $x > 0$:

$$
P\!\left(\max_{1 \le k \le n} |S_k - MS_k| \ge x\right) \le \frac{DS_n}{x^2}.
$$
:::

:::note[Теорема (Усиленный закон больших чисел Колмогорова)]
Если $\xi_1, \xi_2, \dots$ независимы, $M\xi_n = 0$, $D\xi_n = \sigma_n^2$ и $\sum_{n=1}^\infty \dfrac{\sigma_n^2}{n^2} < \infty$, то

$$
\frac{S_n}{n} = \frac{\xi_1 + \dots + \xi_n}{n} \xrightarrow{\text{п.н.}} 0, \qquad n \to \infty.
$$
:::

**Следствие (УЗБЧ для схемы Бернулли):** $\frac{\mu_n}{n} \xrightarrow{\text{п.н.}} p$ при $n \to \infty$.

**Теорема Гливенко–Кантелли:** если $F_n^*(x) = \frac{1}{n} \sum_{k=1}^n I(\xi_k \le x)$ — эмпирическая функция распределения независимых одинаково распределённых случайных величин $\xi_1, \dots, \xi_n$ с функцией распределения $F(x)$, то

$$
P\!\left(\lim_{n \to \infty} \sup_{x \in \mathbb{R}} |F_n^*(x) - F(x)| = 0\right) = 1.
$$
