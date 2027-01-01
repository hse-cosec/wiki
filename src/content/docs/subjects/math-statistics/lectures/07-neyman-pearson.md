---
title: Лекция 7. Лемма Неймана–Пирсона и сложные гипотезы
description: Выбор из двух простых гипотез, отношение правдоподобия, лемма Неймана–Пирсона, рандомизированные критерии для дискретных распределений, монотонное отношение правдоподобия и равномерно наиболее мощные критерии (РНМК).
status: AI-draft
source: Лекции_по_курсу_Математическая_статистика__pdf.md
sidebar:
  order: 7
---

В этой лекции рассматривается задача построения **оптимального** (наиболее мощного) статистического критерия, минимизирующего ошибку II рода при фиксированном уровне значимости $\alpha$.

---

## 1. Отношение правдоподобия и лемма Неймана–Пирсона

Пусть проверяются две простые гипотезы: $H_0 : F_\xi = F_0$ против $H_1 : F_\xi = F_1$ по выборке $X = (X_1, \dots, X_n)$. Предположим сначала, что распределения абсолютно непрерывны с положительными плотностями $f_0$ и $f_1$.

:::note[Определение]
**Функцией отношения правдоподобия** называется статистика

$$
l(x) = \frac{L(x; \theta_1)}{L(x; \theta_0)} = \frac{\prod_{i=1}^{n} f_1(x_i)}{\prod_{i=1}^{n} f_0(x_i)}.
$$

**Критическим множеством критерия Неймана–Пирсона** уровня значимости $\alpha$ называется множество

$$
\mathcal{X}_{1,\alpha}^* = \{x \in \mathcal{X} : l(x) \ge c_\alpha\},
$$

где порог $c_\alpha > 0$ выбирается из условия $\varphi(c_\alpha) = \mathbb{P}_0\bigl(l(X) \ge c_\alpha\bigr) = \alpha$.
:::

:::note[Теорема (лемма Неймана–Пирсона)]
Если для заданного $\alpha \in (0, 1)$ существует $c_\alpha$ такое, что $\mathbb{P}_0\bigl(l(X) \ge c_\alpha\bigr) = \alpha$, то критерий $\mathcal{X}_{1,\alpha}^* = \{x : l(x) \ge c_\alpha\}$ является **наиболее мощным** критерием проверки $H_0$ против $H_1$ среди всех критериев уровня значимости не выше $\alpha$.
:::

<details>
<summary>Доказательство</summary>

Пусть $\mathcal{X}_{1,\alpha}$ — любой другой критерий с $\mathbb{P}_0(\mathcal{X}_{1,\alpha}) \le \alpha = \mathbb{P}_0(\mathcal{X}_{1,\alpha}^*)$. Обозначим $A = \mathcal{X}_{1,\alpha}^* \cap \mathcal{X}_{1,\alpha}$. Тогда:

$$
\mathbb{P}_0(\mathcal{X}_{1,\alpha}^* \setminus A) = \mathbb{P}_0(\mathcal{X}_{1,\alpha}^*) - \mathbb{P}_0(A) \ge \mathbb{P}_0(\mathcal{X}_{1,\alpha}) - \mathbb{P}_0(A) = \mathbb{P}_0(\mathcal{X}_{1,\alpha} \setminus A).
$$

На множестве $\mathcal{X}_{1,\alpha}^* \setminus A$ выполнено $L(x; \theta_1) \ge c_\alpha L(x; \theta_0)$, а на $\mathcal{X}_{1,\alpha} \setminus A$ — $L(x; \theta_1) < c_\alpha L(x; \theta_0)$. Следовательно:

$$
\mathbb{P}_1(\mathcal{X}_{1,\alpha}^* \setminus A) \ge c_\alpha\,\mathbb{P}_0(\mathcal{X}_{1,\alpha}^* \setminus A) \ge c_\alpha\,\mathbb{P}_0(\mathcal{X}_{1,\alpha} \setminus A) \ge \mathbb{P}_1(\mathcal{X}_{1,\alpha} \setminus A).
$$

Прибавляя к обеим частям $\mathbb{P}_1(A)$, получаем:

$$
W(\theta_1; \mathcal{X}_{1,\alpha}^*) = \mathbb{P}_1(\mathcal{X}_{1,\alpha}^*) \ge \mathbb{P}_1(\mathcal{X}_{1,\alpha}) = W(\theta_1; \mathcal{X}_{1,\alpha}).
$$

</details>

:::note[Утверждение (несмещённость критерия Неймана–Пирсона)]
Критерий Неймана–Пирсона всегда **несмещён**: $W(\theta_1; \mathcal{X}_{1,\alpha}^*) \ge \alpha$.
:::

<details>
<summary>Доказательство</summary>

1. Если $c_\alpha \ge 1$, то $W(\theta_1) = \int_{\mathcal{X}_{1,\alpha}^*} L(x; \theta_1)\,dx \ge c_\alpha \int_{\mathcal{X}_{1,\alpha}^*} L(x; \theta_0)\,dx = c_\alpha \alpha \ge \alpha$.
2. Если $c_\alpha < 1$, то $W(\theta_1) = 1 - \mathbb{P}_1(\mathcal{X}_{0,\alpha}^*) \ge 1 - c_\alpha \mathbb{P}_0(\mathcal{X}_{0,\alpha}^*) \ge 1 - (1 - \alpha) = \alpha$.

</details>

:::tip[Пример: нормальное распределение $\mathcal{N}(\theta_0, \sigma^2)$ против $\mathcal{N}(\theta_1, \sigma^2)$]
Пусть $\theta_1 > \theta_0$ и $\sigma^2$ известна. Отношение правдоподобия:

$$
l(x) = \exp\left\{\frac{n}{\sigma^2}(\theta_1 - \theta_0)\bar{x} - \frac{n}{2\sigma^2}(\theta_1^2 - \theta_0^2)\right\}.
$$

Так как $\theta_1 - \theta_0 > 0$, неравенство $l(x) \ge c_\alpha$ эквивалентно $\bar{x} \ge t_\alpha$. Порог $t_\alpha$ находится из условия:

$$
\mathbb{P}_0(\bar{X} \ge t_\alpha) = \mathbb{P}_0\left(\frac{\sqrt{n}(\bar{X} - \theta_0)}{\sigma} \ge \frac{\sqrt{n}(t_\alpha - \theta_0)}{\sigma}\right) = 1 - \Phi\left(\frac{\sqrt{n}(t_\alpha - \theta_0)}{\sigma}\right) = \alpha,
$$

то есть $t_\alpha = \theta_0 + z_{1-\alpha}\frac{\sigma}{\sqrt{n}}$. Мощность критерия равна:

$$
W(\theta_1) = 1 - \Phi\left(\frac{\sqrt{n}(t_\alpha - \theta_1)}{\sigma}\right).
$$
:::

### Асимптотический подход при больших $n$

Если точное распределение $l(X)$ неизвестно, логарифмируют отношение правдоподобия:

$$
S_n = \ln l(X) = \sum_{i=1}^{n} Z_i, \qquad Z_i = \ln \frac{f_1(X_i)}{f_0(X_i)}.
$$

По ЦПТ при $n \to \infty$ статистика $S_n$ асимптотически нормальна с параметрами $(n\mu_i, n\sigma_i^2)$ при гипотезе $H_i$, где $\mu_i = \mathbb{E}_{\theta_i} Z_1$, $\sigma_i^2 = \mathbb{D}_{\theta_i} Z_1$.

---

## 2. Дискретный случай: рандомизированный критерий

В дискретном случае из-за скачков функции $\varphi(c)$ может не существовать $l_k$ с точным равенством $\mathbb{P}_0(l(X) \ge l_k) = \alpha$. Тогда находят такое $l_k$, что:

$$
\alpha_0 = \mathbb{P}_0\bigl(l(X) > l_k\bigr) < \alpha < \mathbb{P}_0\bigl(l(X) \ge l_k\bigr) = \alpha_0 + p_0,
$$

где $p_0 = \mathbb{P}_0(l(X) = l_k)$.

Вводится **рандомизированное правило принятия решения**:

$$
\phi^*(x) =
\begin{cases}
1, & l(x) > l_k, \\
\xi, & l(x) = l_k, \\
0, & l(x) < l_k,
\end{cases}
$$

где $\xi \sim \mathrm{Bern}\!\left(\dfrac{\alpha - \alpha_0}{p_0}\right)$ — независимая от выборки «монетка». Тогда:

- **Уровень значимости**: $\mathbb{P}_0(\phi^*(X) = 1) = \alpha_0 + \frac{\alpha - \alpha_0}{p_0}\,p_0 = \alpha$;
- **Мощность**: $W(\theta_1; \phi^*) = \alpha_1 + \frac{\alpha - \alpha_0}{p_0}\,p_1$, где $\alpha_1 = \mathbb{P}_1(l(X) > l_k)$, $p_1 = \mathbb{P}_1(l(X) = l_k)$.

Причём $\phi^*$ является **наиболее мощным** среди всех (в том числе рандомизированных) критериев уровня значимости $\alpha$.

<details>
<summary>Доказательство оптимальности рандомизированного критерия</summary>

Пусть $\phi(x) \in [0, 1]$ — произвольный (возможно, рандомизированный) критерий с $\mathbb{E}_0 \phi(X) \le \alpha$. Разделим выборочное пространство на три части: $\mathcal{X}^+ = \{\phi^* > \phi\}$, $\mathcal{X}^- = \{\phi^* < \phi\}$, $\mathcal{X}^0 = \{\phi^* = \phi\}$.

- На $\mathcal{X}^+$ имеем $\phi^*(x) > 0$, значит $l(x) \ge l_k$, т.е. $L(x; \theta_1) - l_k L(x; \theta_0) \ge 0$.
- На $\mathcal{X}^-$ имеем $\phi^*(x) < 1$, значит $l(x) \le l_k$, т.е. $L(x; \theta_1) - l_k L(x; \theta_0) \le 0$.

Во всех случаях $(\phi^*(x) - \phi(x))\bigl(L(x; \theta_1) - l_k L(x; \theta_0)\bigr) \ge 0$. Суммируя по всему $\mathcal{X}$:

$$
W(\theta_1; \phi^*) - W(\theta_1; \phi) \ge l_k \bigl(\mathbb{E}_0 \phi^*(X) - \mathbb{E}_0 \phi(X)\bigr) \ge 0.
$$

</details>

---

## 3. Сложные гипотезы и РНМК

Пусть проверяется простая гипотеза $H_0 : \theta = \theta_0$ против сложной односторонней альтернативы $H_1 : \theta > \theta_0$. Критерий называется **равномерно наиболее мощным (РНМК)** уровня $\alpha$, если он является наиболее мощным против **каждой** конкретной альтернативы $\theta_1 > \theta_0$ одновременно.

:::note[Определение]
Семейство распределений $\{F_\theta, \; \theta \in \Theta\}$ называется **семейством с монотонным отношением правдоподобия**, если существует достаточная статистика $T(X)$ такая, что для любых $\theta_1 > \theta_0$ отношение правдоподобия

$$
l(x) = \frac{L(x; \theta_1)}{L(x; \theta_0)} = \frac{g(T(x); \theta_1)}{g(T(x); \theta_0)}
$$

является монотонно возрастающей (или убывающей) функцией от $T(x)$.
:::

:::note[Теорема (Карлин–Рубин о РНМК)]
Если семейство имеет монотонное (возрастающее) отношение правдоподобия относительно $T(X)$, то для проверки $H_0 : \theta = \theta_0$ против $H_1 : \theta > \theta_0$ существует **РНМК** уровня значимости $\alpha$:

$$
\phi^*(x) =
\begin{cases}
1, & T(x) > c, \\
p, & T(x) = c, \\
0, & T(x) < c,
\end{cases}
$$

где $c$ и $p \in [0, 1]$ находятся из условия $\mathbb{P}_{\theta_0}(T(X) > c) + p\,\mathbb{P}_{\theta_0}(T(X) = c) = \alpha$.
:::

<details>
<summary>Доказательство</summary>

Для любой фиксированной альтернативы $\theta_1 > \theta_0$ по лемме Неймана–Пирсона наиболее мощный критерий имеет вид $l(x) > c_\alpha$ (с возможной рандомизацией на $l(x) = c_\alpha$). В силу монотонности $l(x)$ по $T(x)$ это условие эквивалентно $T(x) > c$. Порог $c$ и вероятность $p$ определяются **только** распределением при $\theta = \theta_0$ и не зависят от $\theta_1$. Значит, один и тот же критерий наиболее мощен при всех $\theta_1 > \theta_0$.

</details>

:::tip[Пример: экспоненциальное семейство]
Для экспоненциального семейства $f_\theta(x) = \exp\{A(\theta) B(x) + C(\theta) + D(x)\}$ отношение правдоподобия равно:

$$
l(x) = \exp\left\{\bigl(A(\theta_1) - A(\theta_0)\bigr) \sum_{i=1}^{n} B(x_i) + n\bigl(C(\theta_1) - C(\theta_0)\bigr)\right\}.
$$

Если функция $A(\theta)$ монотонна, то отношение правдоподобия монотонно зависит от достаточной статистики $T(X) = \sum_{i=1}^n B(X_i)$, и для односторонних гипотез **всегда существует РНМК** (включая модели Бернулли, Пуассона, нормальное с известной дисперсией).
:::

---

**Далее:** [Лекция 8. Непараметрические критерии и бутстрэп](../08-nonparametric-bootstrap/)
