---
title: Лекция 2. Выборочные характеристики и основы теории оценивания
description: Выборочные моменты, точечные оценки, несмещённость, смещение, состоятельность и непрерывное отображение по вероятности.
status: AI-draft
source: Лекции_по_курсу_Математическая_статистика__pdf.md
sidebar:
  order: 2
---

В [Лекции 1](../01-intro-empirical/) мы увидели, что $\hat{F}_n(x)$ служит приближением для неизвестной функции распределения $F(x)$. В этой лекции мы формализуем понятие точечной оценки и рассмотрим её базовые свойства: **несмещённость** и **состоятельность**.

---

## 1. Выборочные характеристики

:::note[Определение]
**Выборочной характеристикой** называется измеримый функционал от эмпирического распределения $\hat{F}_n$ (то есть статистика от выборки $X = (X_1, \dots, X_n)$).

**Выборочным начальным моментом** порядка $k$ называется величина

$$
\hat{\alpha}_k = \frac{1}{n} \sum_{i=1}^{n} X_i^k = \int_{-\infty}^{+\infty} t^k \, d\hat{F}_n(t).
$$

Для первого момента часто пишут $\bar{X} = \hat{\alpha}_1$ (**выборочное среднее**).

**Выборочным центральным моментом** порядка $k$ называется величина

$$
\hat{\mu}_k = \frac{1}{n} \sum_{i=1}^{n} (X_i - \hat{\alpha}_1)^k = \int_{-\infty}^{+\infty} (t - \hat{\alpha}_1)^k \, d\hat{F}_n(t).
$$

В частности, $\hat{\mu}_2$ называется **выборочной дисперсией** (иногда обозначается $\hat{\sigma}^2$).
:::

---

## 2. Понятие точечной оценки

Пусть дана выборка $X = (X_1, \dots, X_n)$ из параметрического семейства $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$, и требуется приблизить значение некоторой параметрической функции $\tau(\theta)$.

:::note[Определение]
**Точечной оценкой** параметра $\tau(\theta)$ называется статистика $\hat{\tau} = T_n(X)$, значение которой на наблюдаемой реализации $x$ принимается за приближение к истинному значению $\tau(\theta)$.
:::

:::tip[Пример]
Для выборки из равномерного распределения $R(0, \theta]$ простейшими оценками параметра $\theta$ являются:

$$
\hat{\theta}_1 = 2\bar{X} = \frac{2}{n} \sum_{j=1}^{n} X_j, \qquad \hat{\theta}_2 = X_{(n)} = \max\{X_1, \dots, X_n\}.
$$

Обе статистики не зависят от $\theta$ и интуитивно приближаются к истинному значению $\theta$ при росте $n$.
:::

---

## 3. Несмещённость и смещение

Математическое ожидание статистики $T(X)$ при истинном значении параметра $\theta$ обозначается $\mathbb{E}_\theta T(X)$ (и аналогично $\mathbb{D}_\theta T(X)$ для дисперсии). В непрерывном и дискретном случаях соответственно:

$$
\begin{aligned}
\mathbb{E}_\theta T(X) &= \int_{\mathbb{R}^n} T(x) f_\theta(x_1) \cdots f_\theta(x_n)\, dx_1 \cdots dx_n, \\
\mathbb{E}_\theta T(X) &= \sum_{x \in B} T(x) p_\theta(x_1) \cdots p_\theta(x_n).
\end{aligned}
$$

:::note[Определение]
Статистика $T = T(X)$ называется **несмещённой оценкой** параметрической функции $\tau(\theta)$, если выполнено *уравнение несмещённости*:

$$
\mathbb{E}_\theta T(X) = \tau(\theta) \qquad \forall \theta \in \Theta.
$$

**Смещением** (bias) оценки $T(X)$ называется величина

$$
b(\theta) = \mathbb{E}_\theta T(X) - \tau(\theta).
$$
:::

### Несмещённость выборочного среднего и исправленной дисперсии

1. **Выборочное среднее** несмещённо оценивает математическое ожидание $\alpha_1 = \mathbb{E}_\theta \xi$:

$$
\mathbb{E}_\theta \hat{\alpha}_1 = \mathbb{E}_\theta \left(\frac{1}{n} \sum_{i=1}^{n} X_i\right) = \frac{1}{n} \sum_{i=1}^{n} \mathbb{E}_\theta X_i = \mathbb{E}_\theta \xi.
$$

2. **Выборочная дисперсия** $\hat{\mu}_2$ является **смещённой** оценкой дисперсии $\mu_2 = \mathbb{D}_\theta \xi$.

<details>
<summary>Вывод смещения выборочной дисперсии</summary>

Положим $Y_i = X_i - \alpha_1$. Тогда $\mathbb{E}_\theta Y_i = 0$, $\mathbb{E}_\theta Y_i^2 = \mu_2$, а при $i \neq j$ в силу независимости $\mathbb{E}_\theta(Y_i Y_j) = 0$.

Преобразуем $\hat{\mu}_2$:

$$
\hat{\mu}_2 = \frac{1}{n} \sum_{i=1}^{n} (X_i - \alpha_1 - (\bar{X} - \alpha_1))^2 = \frac{1}{n} \sum_{i=1}^{n} (Y_i - \bar{Y})^2 = \frac{1}{n} \sum_{i=1}^{n} Y_i^2 - \bar{Y}^2.
$$

Найдём математическое ожидание $\bar{Y}^2$:

$$
\mathbb{E}_\theta \bar{Y}^2 = \frac{1}{n^2} \sum_{i,j=1}^{n} \mathbb{E}_\theta(Y_i Y_j) = \frac{1}{n^2} \sum_{i=1}^{n} \mathbb{E}_\theta Y_i^2 = \frac{\mu_2}{n}.
$$

Следовательно:

$$
\mathbb{E}_\theta \hat{\mu}_2 = \mu_2 - \frac{\mu_2}{n} = \frac{n - 1}{n}\,\mu_2.
$$

</details>

Поэтому **исправленная выборочная дисперсия**

$$
\hat{\mu}_2' = S^2 = \frac{n}{n - 1}\,\hat{\mu}_2 = \frac{1}{n - 1} \sum_{i=1}^{n} (X_i - \bar{X})^2
$$

является **несмещённой оценкой** дисперсии $\mathbb{D}_\theta \xi$.

:::tip[Пример: несмещённая оценка существует не всегда]
Пусть $\xi \sim \mathrm{Pois}(\theta)$, $\theta > 0$, и мы хотим по одному наблюдению $X$ несмещённо оценить $\tau(\theta) = \theta^{-1}$. Если бы нашлась функция $T(X)$ с $\mathbb{E}_\theta T(X) = \theta^{-1}$, то выполнялось бы тождество:

$$
\frac{1}{\theta} = \sum_{k=0}^{+\infty} T(k) \frac{\theta^k}{k!} e^{-\theta} \iff \sum_{k=0}^{+\infty} T(k) \frac{\theta^{k+1}}{k!} = e^\theta = \sum_{r=0}^{+\infty} \frac{\theta^r}{r!} \qquad \forall \theta > 0.
$$

Устремив $\theta \to 0^+$, получаем $0 = 1$ — противоречие. Значит, несмещённой оценки для $\theta^{-1}$ не существует.
:::

---

## 4. Состоятельность оценки

:::note[Определение]
Статистика $T_n = T_n(X)$ называется **состоятельной оценкой** параметра $\tau(\theta)$, если при $n \to \infty$:

$$
T_n(X) \xrightarrow{\mathbb{P}} \tau(\theta),
$$

то есть $\mathbb{P}_\theta\bigl(|T_n(X) - \tau(\theta)| \ge \varepsilon\bigr) \to 0$ для любого $\varepsilon > 0$.
:::

:::note[Утверждение (состоятельность выборочных моментов)]
Пусть $X = (X_1, \dots, X_n)$ — выборка i.i.d. и $\mathbb{E}|X_1|^k < \infty$. Тогда $\hat{\alpha}_k \xrightarrow{\mathbb{P}} \mathbb{E}X_1^k$ при $n \to \infty$.
:::

<details>
<summary>Доказательство</summary>

Статистика $S(X) = \int g(x)\,d\hat{F}_n(x) = \frac{1}{n}\sum_{i=1}^n g(X_i)$ является средним арифметическим независимых одинаково распределённых случайных величин с конечным математическим ожиданием $\mathbb{E}g(X_1)$. По закону больших чисел $S(X) \xrightarrow{\mathbb{P}} \mathbb{E}g(X_1)$. Полагая $g(x) = x^k$, получаем $\hat{\alpha}_k \xrightarrow{\mathbb{P}} \mathbb{E}X_1^k$.

</details>

:::note[Теорема (непрерывное отображение)]
Пусть последовательности случайных величин $\eta_1(n), \dots, \eta_k(n)$ сходятся по вероятности к константам $c_1, \dots, c_k$ при $n \to \infty$. Тогда для любой непрерывной функции $\varphi(x_1, \dots, x_k)$:

$$
\varphi\bigl(\eta_1(n), \dots, \eta_k(n)\bigr) \xrightarrow{\mathbb{P}} \varphi(c_1, \dots, c_k).
$$
:::

<details>
<summary>Доказательство</summary>

Зафиксируем $\varepsilon > 0$. По непрерывности $\varphi$ существует $\delta = \delta(\varepsilon) > 0$ такое, что из $|x_i - c_i| < \delta$ для всех $i = 1, \dots, k$ следует $|\varphi(x_1, \dots, x_k) - \varphi(c_1, \dots, c_k)| < \varepsilon$.

Обозначим $B_i = \{|\eta_i(n) - c_i| < \delta\}$, $B = \bigcap_{i=1}^k B_i$ и $C = \{|\varphi(\eta_1(n), \dots, \eta_k(n)) - \varphi(c_1, \dots, c_k)| < \varepsilon\}$. Тогда $B \subseteq C$, откуда:

$$
\mathbb{P}(C) \ge \mathbb{P}(B) = 1 - \mathbb{P}\left(\bigcup_{i=1}^{k} \overline{B_i}\right) \ge 1 - \sum_{i=1}^{k} \mathbb{P}(\overline{B_i}).
$$

Для любого $\gamma > 0$ найдётся $n_i(\gamma)$, что при $n \ge n_i$ выполняется $\mathbb{P}(\overline{B_i}) \le \gamma/k$. Полагая $n_0 = \max_i n_i$, при всех $n \ge n_0$ имеем $\mathbb{P}(C) \ge 1 - \gamma$. В силу произвольности $\gamma$ теорема доказана.

</details>

### Достаточное условие состоятельности (через дисперсию)

Если $T_n$ — **несмещённая** оценка для $\tau(\theta)$ и $\mathbb{D}_\theta T_n(X) \to 0$ при $n \to \infty$, то по неравенству Чебышева:

$$
\mathbb{P}_\theta\bigl(|T_n(X) - \tau(\theta)| \ge \varepsilon\bigr) \le \frac{\mathbb{D}_\theta T_n(X)}{\varepsilon^2} \xrightarrow[n \to \infty]{} 0,
$$

следовательно, оценка $T_n$ состоятельна.

---

**Далее:** [Лекция 3. Метод моментов и метод максимального правдоподобия](../03-estimation-methods/)
