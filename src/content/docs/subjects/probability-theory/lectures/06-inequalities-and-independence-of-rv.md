---
title: "Лекция 6. Неравенства для моментов, независимость СВ и ковариация"
description: "Неравенства Маркова, Чебышёва, Коши–Буняковского, Йенсена, Ляпунова, Чернова и Хефдинга; независимость случайных величин, мультипликативность матожидания, ковариация, корреляция и дисперсия суммы СВ."
status: "AI-draft"
source: "78688_Лекции_по_курсу_Теория_вероятности__pdf.md, 10071_Ответник_по_Теории_Вероятности_pdf.md, Лекции_по_ТеорВеру_pdf.md"
sidebar:
  order: 6
---

## 1. Вероятностные неравенства

### Неравенства Маркова и Чебышёва

:::note[Теорема (Неравенство Маркова)]
Для любой случайной величины $\xi$ (с существующим $M|\xi|$) и любого $x > 0$:

$$
P(|\xi| \ge x) \le \frac{M|\xi|}{x}.
$$
:::

<details>
<summary>Доказательство</summary>

Используя разбиение $\Omega = \{|\xi| \ge x\} \sqcup \{|\xi| < x\}$:

$$
M|\xi| = M\big(|\xi| I(|\xi| \ge x)\big) + M\big(|\xi| I(|\xi| < x)\big) \ge x \cdot M\big(I(|\xi| \ge x)\big) + 0 = x \cdot P(|\xi| \ge x).
$$

Деление на $x > 0$ завершает доказательство.

</details>

При $x \le M|\xi|$ оценка Маркова тривиальна (правая часть $\ge 1$).

:::note[Теорема (Неравенство Чебышёва)]
Для любой случайной величины $\xi$ с конечной дисперсией $D\xi < \infty$ и любого $x > 0$:

$$
P(|\xi - M\xi| \ge x) \le \frac{D\xi}{x^2}, \qquad P(|\xi - M\xi| < x) \ge 1 - \frac{D\xi}{x^2}.
$$
:::

<details>
<summary>Доказательство</summary>

Применим неравенство Маркова к неотрицательной случайной величине $\eta = (\xi - M\xi)^2$ и порогу $x^2$:

$$
P(|\xi - M\xi| \ge x) = P\big((\xi - M\xi)^2 \ge x^2\big) \le \frac{M(\xi - M\xi)^2}{x^2} = \frac{D\xi}{x^2}.
$$

</details>

### Неравенства Коши–Буняковского, Йенсена и Ляпунова

:::note[Теорема (Неравенство Коши–Буняковского)]
Для любых случайных величин $\xi$ и $\eta$ с конечными вторыми моментами:

$$
|M\xi\eta| \le M|\xi\eta| \le \sqrt{M\xi^2 \cdot M\eta^2}.
$$
:::

<details>
<summary>Доказательство</summary>

Для любого $t \in \mathbb{R}$ неотрицательна квадратичная функция $M(t\xi + \eta)^2 = t^2 M\xi^2 + 2t M\xi\eta + M\eta^2 \ge 0$. Следовательно, её дискриминант неположителен: $(M\xi\eta)^2 - M\xi^2 M\eta^2 \le 0$, откуда $|M\xi\eta| \le \sqrt{M\xi^2 M\eta^2}$. Применение того же рассуждения к $|\xi|$ и $|\eta|$ даёт $M|\xi\eta| \le \sqrt{M\xi^2 M\eta^2}$.

</details>

:::note[Теорема (Неравенство Йенсена)]
Пусть $\xi$ — случайная величина с конечным $M|\xi|$.
- Если $g$ **выпукла вниз** (например, $g''(x) \ge 0$), то $Mg(\xi) \ge g(M\xi)$.
- Если $g$ **выпукла вверх** (вогнута), то $Mg(\xi) \le g(M\xi)$.
:::

<details>
<summary>Доказательство (для выпуклой вниз функции)</summary>

В силу выпуклости вниз в точке $x_0 = M\xi$ существует опорная прямая: $g(x) \ge g(M\xi) + c(x - M\xi)$ для всех $x$. Подставляя $x = \xi$ и беря математическое ожидание:

$$
Mg(\xi) \ge g(M\xi) + c \cdot M(\xi - M\xi) = g(M\xi).
$$

</details>

:::note[Теорема (Неравенство Ляпунова)]
Для любой случайной величины $\xi$ и любых $0 < \alpha < \beta$:

$$
\left(M|\xi|^\alpha\right)^{1/\alpha} \le \left(M|\xi|^\beta\right)^{1/\beta}.
$$
:::

<details>
<summary>Доказательство</summary>

При $0 < \alpha < \beta$ функция $g(x) = x^{\beta/\alpha}$ выпукла вниз на $[0, \infty)$. Применяя неравенство Йенсена к $\eta = |\xi|^\alpha$:

$$
M|\xi|^\beta = M\big((|\xi|^\alpha)^{\beta/\alpha}\big) \ge \left(M|\xi|^\alpha\right)^{\beta/\alpha}.
$$

Возведение обеих частей в степень $1/\beta$ даёт требуемое неравенство.

</details>

### Метод Чернова и неравенство Хефдинга

:::note[Теорема (Неравенство Чернова)]
Для любой случайной величины $\xi$ и любого $\varepsilon > 0$:

$$
P(\xi \ge \varepsilon) \le \inf_{\lambda > 0} \frac{Me^{\lambda \xi}}{e^{\lambda \varepsilon}}.
$$
:::

Доказательство сводится к применению неравенства Маркова к $e^{\lambda \xi}$: $P(\xi \ge \varepsilon) = P(e^{\lambda \xi} \ge e^{\lambda \varepsilon}) \le e^{-\lambda \varepsilon} Me^{\lambda \xi}$ для любого $\lambda > 0$.

:::note[Теорема (Лемма и неравенство Хефдинга)]
1. **Лемма Хефдинга:** если $a \le \xi \le b$ п.н., то для всех $\lambda \in \mathbb{R}$:

$$
M e^{\lambda(\xi - M\xi)} \le \exp\!\left(\frac{\lambda^2 (b - a)^2}{8}\right).
$$

2. **Неравенство Хефдинга:** если $\xi_1, \dots, \xi_n$ независимы и $a_i \le \xi_i \le b_i$ п.н., а $S_n = \sum_{i=1}^n \xi_i$, то для любого $\varepsilon > 0$:

$$
P(S_n - MS_n \ge \varepsilon) \le \exp\!\left(-\frac{2\varepsilon^2}{\sum_{i=1}^n (b_i - a_i)^2}\right).
$$
:::

<details>
<summary>Доказательство неравенства Хефдинга</summary>

По методу Чернова и независимости слагаемых:

$$
P(S_n - MS_n \ge \varepsilon) \le e^{-\lambda \varepsilon} \prod_{i=1}^n M e^{\lambda(\xi_i - M\xi_i)} \le \exp\!\left(\frac{\lambda^2}{8}\sum_{i=1}^n (b_i - a_i)^2 - \lambda \varepsilon\right).
$$

Показатель экспоненты минимален при $\lambda = \frac{4\varepsilon}{\sum_{i=1}^n (b_i - a_i)^2}$. Подстановка этого $\lambda$ даёт $\exp\!\left(-\frac{2\varepsilon^2}{\sum_{i=1}^n (b_i - a_i)^2}\right)$.

</details>

## 2. Независимость случайных величин

:::note[Определение]
Случайные величины $\xi_1, \dots, \xi_n$, заданные на одном вероятностном пространстве $(\Omega, \mathcal{F}, P)$ со значениями в измеримых пространствах $(\Sigma_i, \mathcal{G}_i)$, называются **независимыми**, если для любых $B_i \in \mathcal{G}_i$:

$$
P(\xi_1 \in B_1, \dots, \xi_n \in B_n) = P(\xi_1 \in B_1) \cdots P(\xi_n \in B_n).
$$
:::

Следствия для независимых случайных величин $\xi_1, \dots, \xi_n$:
- **Функция распределения факторизуется:** $F_\xi(x_1, \dots, x_n) = \prod_{k=1}^n F_{\xi_k}(x_k)$.
- **Абсолютно непрерывный случай:** совместная плотность равна произведению маргинальных плотностей $f_\xi(x_1, \dots, x_n) = \prod_{k=1}^n f_{\xi_k}(x_k)$.
- **Дискретный случай:** $P(\xi_1 = x_1, \dots, \xi_n = x_n) = \prod_{k=1}^n P(\xi_k = x_k)$.
- **Измеримые функции от независимых СВ независимы:** если $g_k$ измеримы, то $g_1(\xi_1), \dots, g_n(\xi_n)$ также независимы.

:::note[Теорема (Мультипликативность математического ожидания)]
Если $\xi_1, \dots, \xi_n$ независимы и имеют конечные математические ожидания, то

$$
M(\xi_1 \cdots \xi_n) = M\xi_1 \cdots M\xi_n.
$$
:::

<details>
<summary>Доказательство (идея для $n = 2$)</summary>

1. Для дискретных $\xi, \eta$ с $A_l = \{\xi = x_l\}$ и $B_k = \{\eta = y_k\}$:

$$
M(\xi\eta) = \sum_l \sum_k x_l y_k P(A_l B_k) = \sum_l \sum_k x_l y_k P(A_l) P(B_k) = \left(\sum_l x_l P(A_l)\right)\left(\sum_k y_k P(B_k)\right) = M\xi \cdot M\eta.
$$

2. Для неотрицательных $\xi, \eta \ge 0$ применяем приближение простыми $\xi_n = \varphi_n(\xi)$, $\eta_n = \varphi_n(\eta)$ (независимыми как функции от независимых СВ) и переходим к пределу.
3. Для произвольных $\xi = \xi^+ - \xi^-$, $\eta = \eta^+ - \eta^-$ раскрываем скобки и применяем пункт 2 к каждой из четырёх пар неотрицательных величин.
4. Переход к $n > 2$ выполняется по индукции.

</details>

## 3. Ковариация, корреляция и дисперсия суммы

:::note[Определение]
Для случайных величин $\xi$ и $\eta$ с конечными дисперсиями:
- **ковариация:** $\operatorname{cov}(\xi, \eta) = M\big((\xi - M\xi)(\eta - M\eta)\big) = M(\xi\eta) - M\xi \cdot M\eta$;
- **коэффициент корреляции:** $\operatorname{corr}(\xi, \eta) = \dfrac{\operatorname{cov}(\xi, \eta)}{\sqrt{D\xi \cdot D\eta}}$.
:::

Свойства ковариации и корреляции:
1. $\operatorname{cov}(\xi, \xi) = D\xi$; $\operatorname{cov}(\xi, \eta) = \operatorname{cov}(\eta, \xi)$.
2. $\operatorname{cov}(a\xi + c, b\eta + d) = ab\,\operatorname{cov}(\xi, \eta)$.
3. По неравенству Коши–Буняковского: $|\operatorname{cov}(\xi, \eta)| \le \sqrt{D\xi \cdot D\eta}$, откуда $|\operatorname{corr}(\xi, \eta)| \le 1$.
4. Если $\xi$ и $\eta$ **независимы** (и имеют конечные $M\xi, M\eta$), то $\operatorname{cov}(\xi, \eta) = 0$. **Обратное неверно!** (Пример: $(\xi, \eta)$ принимает значения $(0, \pm 1)$ и $(\pm 1, 0)$ с вероятностью $\frac{1}{4}$ каждое: $\operatorname{cov}(\xi, \eta) = 0$, но $P(\xi = 0, \eta = 0) = 0 \neq \frac{1}{4} = P(\xi = 0)P(\eta = 0)$.)
5. $|\operatorname{corr}(\xi, \eta)| = 1 \iff \xi$ и $\eta$ линейно связаны (п.н.): $\eta = a\xi + b$, причём знак корреляции совпадает со знаком $a$.

:::note[Теорема (Дисперсия суммы случайных величин)]
Для любых случайных величин $\xi_1, \dots, \xi_n$ с конечными дисперсиями:

$$
D(\xi_1 + \dots + \xi_n) = \sum_{k=1}^n D\xi_k + 2 \sum_{1 \le k < m \le n} \operatorname{cov}(\xi_k, \xi_m).
$$

Если $\xi_1, \dots, \xi_n$ **попарно независимы** (или попарно некоррелированы), то

$$
D(\xi_1 + \dots + \xi_n) = \sum_{k=1}^n D\xi_k.
$$
:::

<details>
<summary>Доказательство</summary>

По линейности матожидания:

$$
\begin{aligned}
D\!\left(\sum_{k=1}^n \xi_k\right) &= M\!\left(\sum_{k=1}^n (\xi_k - M\xi_k)\right)^2 \\
&= \sum_{k=1}^n M(\xi_k - M\xi_k)^2 + 2\sum_{1 \le k < m \le n} M(\xi_k - M\xi_k)(\xi_m - M\xi_m) \\
&= \sum_{k=1}^n D\xi_k + 2\sum_{1 \le k < m \le n} \operatorname{cov}(\xi_k, \xi_m).
\end{aligned}
$$

При попарной некоррелированности все $\operatorname{cov}(\xi_k, \xi_m) = 0$ при $k \neq m$.

</details>
