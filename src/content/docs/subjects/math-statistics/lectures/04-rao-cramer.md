---
title: Лекция 4. Сравнение оценок, информация Фишера и неравенство Рао–Крамера
description: Среднеквадратический подход, оптимальные оценки, условия регулярности, информация Фишера, неравенство Рао–Крамера, экспоненциальное семейство, асимптотические свойства ОМП и доверительные интервалы.
status: AI-draft
source: Лекции_по_курсу_Математическая_статистика__pdf.md
sidebar:
  order: 4
---

Поскольку для одного и того же параметра обычно существует бесконечно много оценок, необходимо уметь сравнивать их по точности и находить наилучшие.

---

## 1. Среднеквадратический подход и оптимальные оценки

:::note[Определение]
**Среднеквадратической ошибкой (MSE)** оценки $T$ параметра $\tau(\theta)$ называется величина

$$
\Delta_T(\theta) = \mathbb{E}_\theta\bigl(T - \tau(\theta)\bigr)^2.
$$

Оценка $T_1$ **лучше $T_2$ в среднеквадратическом смысле**, если $\Delta_{T_1}(\theta) < \Delta_{T_2}(\theta)$.

Обозначим через $\mathcal{T}_\tau$ класс всех несмещённых оценок параметра $\tau(\theta)$. Оценка $T^* \in \mathcal{T}_\tau$ называется **оптимальной** (равномерно с минимальной дисперсией, UMVUE), если она минимизирует $\Delta_T$ в классе $\mathcal{T}_\tau$ при всех $\theta \in \Theta$:

$$
T^* = \arg\min_{T \in \mathcal{T}_\tau} \Delta_T(\theta).
$$
:::

:::note[Утверждение (разложение MSE)]
Для любой оценки $T$ параметра $\tau(\theta)$ со смещением $b(\theta) = \mathbb{E}_\theta T - \tau(\theta)$:

$$
\Delta_T(\theta) = \mathbb{D}_\theta T + b(\theta)^2.
$$

В частности, для несмещённой оценки MSE совпадает с её дисперсией.
:::

<details>
<summary>Доказательство</summary>

Добавим и вычтем $\mathbb{E}_\theta T$:

$$
\begin{aligned}
\mathbb{E}_\theta(T - \tau)^2 &= \mathbb{E}_\theta\bigl((T - \mathbb{E}_\theta T) + (\mathbb{E}_\theta T - \tau)\bigr)^2 \\
&= \underbrace{\mathbb{E}_\theta(T - \mathbb{E}_\theta T)^2}_{\mathbb{D}_\theta T} + \underbrace{(\mathbb{E}_\theta T - \tau)^2}_{b^2} + 2b\,\underbrace{\mathbb{E}_\theta(T - \mathbb{E}_\theta T)}_{0} \\
&= \mathbb{D}_\theta T + b^2.
\end{aligned}
$$

</details>

:::note[Теорема (единственность оптимальной оценки)]
Если $T_1$ и $T_2$ — две оптимальные несмещённые оценки параметра $\tau(\theta)$, то $T_1 = T_2$ почти наверное.
:::

<details>
<summary>Доказательство</summary>

Пусть $D = \mathbb{D}_\theta T_1 = \mathbb{D}_\theta T_2$, $\Delta_k = T_k - \tau$, и рассмотрим несмещённую оценку $\hat{T} = \frac{T_1 + T_2}{2}$. Из тождества параллелограмма:

$$
\left(\frac{\Delta_1 + \Delta_2}{2}\right)^2 + \left(\frac{\Delta_1 - \Delta_2}{2}\right)^2 = \frac{\Delta_1^2 + \Delta_2^2}{2}.
$$

Беря математическое ожидание, получаем:

$$
\mathbb{E}_\theta(\hat{T} - \tau)^2 + \frac{1}{4}\mathbb{E}_\theta(T_1 - T_2)^2 = D.
$$

Поскольку $T_1$ и $T_2$ оптимальны, $\mathbb{E}_\theta(\hat{T} - \tau)^2 \ge D$, откуда $\mathbb{E}_\theta(T_1 - T_2)^2 = 0$, то есть $T_1 = T_2$ п.н.

</details>

---

## 2. Регулярные модели и информация Фишера

:::note[Определение (условия регулярности по Рао–Крамеру)]
Параметрическое семейство $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$ со скалярным параметром $\theta$ называется **регулярным**, если:

1. Носитель распределения не зависит от $\theta$: $L(x; \theta) > 0$ на общем множестве $B$, и $L(x; \theta)$ дифференцируема по $\theta$ для всех $\theta \in \Theta$.
2. **Функция вклада выборки** (score function)
   $$
   V(X; \theta) = \frac{\partial \ln L(X; \theta)}{\partial \theta} = \sum_{i=1}^{n} \frac{\partial \ln f_\theta(X_i)}{\partial \theta}
   $$
   удовлетворяет условию $0 < \mathbb{E}_\theta V^2(X; \theta) < \infty$.
3. Для любой статистики $T(X)$ с конечным вторым моментом допустима перестановка дифференцирования и интегрирования:
   $$
   \frac{\partial}{\partial \theta} \int_{\mathbb{R}^n} T(x) L(x; \theta)\, dx = \int_{\mathbb{R}^n} T(x) \frac{\partial L(x; \theta)}{\partial \theta}\, dx.
   $$
:::

Применяя условие 3 к $T(x) \equiv 1$, получаем важное свойство:

$$
\mathbb{E}_\theta V(X; \theta) = \int_{\mathbb{R}^n} \frac{\partial \ln L(x; \theta)}{\partial \theta} L(x; \theta)\, dx = \frac{\partial}{\partial \theta} \int_{\mathbb{R}^n} L(x; \theta)\, dx = 0.
$$

:::note[Определение]
**Информацией Фишера** выборки объёма $n$ называется величина

$$
i_n(\theta) = \mathbb{D}_\theta V(X; \theta) = \mathbb{E}_\theta V^2(X; \theta).
$$

Для i.i.d.-выборки информация Фишера аддитивна:

$$
i_n(\theta) = \sum_{i=1}^{n} \mathbb{D}_\theta \frac{\partial \ln f_\theta(X_i)}{\partial \theta} = n \cdot i_1(\theta) = n \cdot i(\theta).
$$
:::

Если плотность $f_\theta(x)$ дважды дифференцируема по $\theta$ и допустима повторная перестановка дифференцирования и интегрирования, то:

$$
i(\theta) = -\mathbb{E}_\theta \left[\frac{\partial^2 \ln f_\theta(X_1)}{\partial \theta^2}\right].
$$

---

## 3. Неравенство Рао–Крамера и эффективность

:::note[Теорема (неравенство Рао–Крамера)]
Пусть модель $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$ регулярна и $\tau(\theta)$ дифференцируема по $\theta$. Тогда для любой несмещённой оценки $T(X) \in \mathcal{T}_\tau$ справедливо неравенство:

$$
\mathbb{D}_\theta T(X) \ge \frac{[\tau'(\theta)]^2}{n \cdot i(\theta)}.
$$

Равенство достигается тогда и только тогда, когда найдётся функция $a(\theta)$ такая, что:

$$
T(X) - \tau(\theta) = a(\theta) \cdot V(X; \theta).
$$
:::

<details>
<summary>Доказательство</summary>

По условию несмещённости $\int T(x) L(x; \theta)\,dx = \tau(\theta)$. Дифференцируя обе части по $\theta$ (в силу регулярности):

$$
\tau'(\theta) = \int T(x) \frac{\partial \ln L(x; \theta)}{\partial \theta} L(x; \theta)\,dx = \mathbb{E}_\theta\bigl(T(X) V(X; \theta)\bigr).
$$

Поскольку $\mathbb{E}_\theta V(X; \theta) = 0$, получаем:

$$
\tau'(\theta) = \mathrm{cov}_\theta\bigl(T(X), \, V(X; \theta)\bigr).
$$

Применяем неравенство Коши–Буняковского $\mathrm{cov}(\xi, \eta)^2 \le \mathbb{D}\xi \cdot \mathbb{D}\eta$:

$$
[\tau'(\theta)]^2 \le \mathbb{D}_\theta T(X) \cdot \mathbb{D}_\theta V(X; \theta) = \mathbb{D}_\theta T(X) \cdot n i(\theta).
$$

Равенство достигается тогда и только тогда, когда $T(X)$ и $V(X; \theta)$ линейно связаны: $T(X) = a(\theta) V(X; \theta) + b(\theta)$. Взяв математическое ожидание от обеих частей, находим $b(\theta) = \tau(\theta)$.

</details>

*Замечание (смещённый случай):* если $\mathbb{E}_\theta T(X) = \tau(\theta) + b(\theta)$, то:

$$
\mathbb{D}_\theta T(X) \ge \frac{[\tau'(\theta) + b'(\theta)]^2}{n \cdot i(\theta)}.
$$

*Следствие:* если равенство достигается, то $\mathbb{D}_\theta T(X) = a(\theta)\,\tau'(\theta)$.

:::note[Определение]
**Эффективностью** несмещённой оценки $T(X)$ параметра $\tau(\theta)$ называется величина

$$
e(T) = \frac{[\tau'(\theta)]^2}{n \cdot i(\theta) \cdot \mathbb{D}_\theta T(X)}, \qquad 0 \le e(T) \le 1.
$$

Если $e(T) = 1$ при всех $\theta \in \Theta$, оценка называется **эффективной** (по Рао–Крамеру).
:::

:::tip[Примеры эффективных оценок]
1. **Бернулли $\mathrm{Bin}(1, \theta)$**: $V(X; \theta) = \frac{n}{\theta(1-\theta)}(\bar{X} - \theta)$, $i(\theta) = \frac{1}{\theta(1-\theta)}$. Выборочная частота $\bar{X}$ имеет дисперсию $\frac{\theta(1-\theta)}{n} = \frac{1}{n i(\theta)}$, поэтому она **эффективна** (и в частности, $\hat{F}_n(x)$ — эффективная несмещённая оценка для $F(x)$).
2. **Нормальное $\mathcal{N}(\theta, \sigma^2)$ с известной $\sigma^2$**: $V(X_1; \theta) = \frac{X_1 - \theta}{\sigma^2}$, $i(\theta) = \frac{1}{\sigma^2}$. Выборочное среднее $\bar{X}$ имеет дисперсию $\frac{\sigma^2}{n} = \frac{1}{n i(\theta)}$ и является **эффективной** оценкой для $\theta$.
:::

---

## 4. Экспоненциальное семейство

:::note[Определение]
Параметрическое семейство $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$ называется **экспоненциальным**, если его плотность (или функция вероятностей) имеет вид:

$$
f_\theta(x) = \exp\bigl\{A(\theta)\,B(x) + C(\theta) + D(x)\bigr\}.
$$
:::

К экспоненциальному семейству относятся: $\mathcal{N}(\theta, \sigma^2)$, $\mathcal{N}(\mu, \theta^2)$, $\Gamma(\theta, \lambda)$, $\mathrm{Bin}(k, \theta)$, $\mathrm{Pois}(\theta)$.

Вклад выборки для экспоненциального семейства равен:

$$
V(X; \theta) = n A'(\theta) \left(\frac{1}{n} \sum_{i=1}^{n} B(X_i) + \frac{C'(\theta)}{A'(\theta)}\right).
$$

Если семейство **регулярно**, то статистика

$$
T(X) = \frac{1}{n} \sum_{i=1}^{n} B(X_i)
$$

является **эффективной** оценкой для параметрической функции $\tau(\theta) = -\dfrac{C'(\theta)}{A'(\theta)}$, с дисперсией $\mathbb{D}_\theta T = \dfrac{\tau'(\theta)}{n A'(\theta)}$ и информацией Фишера:

$$
i(\theta) = \tau'(\theta)\,A'(\theta) = \frac{C'(\theta) A''(\theta)}{A'(\theta)} - C''(\theta).
$$

:::caution[Важность регулярности]
Для равномерного распределения $R(0, \theta]$ носитель $[0, \theta]$ зависит от $\theta$. Тождество $\int_0^\theta \frac{dx}{\theta} = 1$ нельзя дифференцировать, отбрасывая производную по верхнему пределу, поэтому $R(0, \theta]$ **не регулярно** и неравенство Рао–Крамера к нему неприменимо.
:::

---

## 5. Асимптотические свойства ОМП и доверительные интервалы

:::note[Определение]
Последовательность оценок $T_n(X)$ параметра $\tau(\theta)$ называется **асимптотически нормальной** с параметрами $\left(\tau(\theta), \frac{\sigma^2(\theta)}{n}\right)$, если

$$
\sqrt{n}\bigl(T_n(X) - \tau(\theta)\bigr) \xrightarrow{d} \mathcal{N}\bigl(0, \, \sigma^2(\theta)\bigr).
$$

**Асимптотической эффективностью** такой оценки называется величина

$$
\varepsilon_0(T_n, \theta) = \frac{[\tau'(\theta)]^2}{i(\theta)\,\sigma^2(\theta)}.
$$
:::

:::note[Теорема (асимптотические свойства ОМП)]
Пусть $\Theta$ — невырожденный замкнутый интервал, $\ln f_\theta(x)$ трижды дифференцируема по $\theta$, все три производные ограничены интегрируемыми (или с ограниченным $\mathbb{E}_\theta H < M$) мажорантами $H_1, H_2, H$, и $0 < i(\theta) < \infty$. Тогда ОМП $\hat{\theta}_n$:

1. состоятельна: $\hat{\theta}_n \xrightarrow{\mathbb{P}} \theta_0$;
2. асимптотически нормальна: $\sqrt{n}\,(\hat{\theta}_n - \theta_0) \xrightarrow{d} \mathcal{N}\bigl(0, \, i(\theta_0)^{-1}\bigr)$;
3. асимптотически эффективна: $\varepsilon_0(\hat{\theta}_n, \theta_0) = 1$.
:::

<details>
<summary>Идея доказательства (разложение Тейлора + ЗБЧ + ЦПТ + лемма Слуцкого)</summary>

Обозначим $A(\theta) = \frac{1}{n} \sum_{i=1}^n \frac{\partial \ln f_\theta(X_i)}{\partial \theta}$ и разложим $A(\theta)$ в окрестности истинного параметра $\theta_0$:

$$
A(\theta) = B_0 + (\theta - \theta_0) B_1 + \frac{1}{2}\tau (\theta - \theta_0)^2 B_2, \qquad |\tau| \le 1,
$$

где по ЗБЧ:

$$
B_0 \xrightarrow{\mathbb{P}} 0, \qquad B_1 \xrightarrow{\mathbb{P}} -i(\theta_0) = -k^2, \qquad B_2 \xrightarrow{\mathbb{P}} \mathbb{E}H(X_1) < M.
$$

На отрезке $[\theta_0 - \delta, \theta_0 + \delta]$ при больших $n$ знак $A(\theta)$ определяется слагаемым $B_1 (\theta - \theta_0)$, поэтому корень $\theta^*$ уравнения $A(\theta^*) = 0$ попадает в $(\theta_0 - \delta, \theta_0 + \delta)$ с вероятностью $\ge 1 - \varepsilon$ (**состоятельность**).

Из $A(\theta^*) = 0$ выражаем:

$$
\sqrt{n} k^2 (\theta^* - \theta_0) = \frac{\dfrac{1}{\sqrt{n} k} \displaystyle\sum_{i=1}^n \left.\frac{\partial \ln f_\theta(X_i)}{\partial \theta}\right|_{\theta=\theta_0}}{-\dfrac{B_1}{k^2} - \dfrac{\tau(\theta^* - \theta_0)}{2k^2} B_2}.
$$

Числитель по ЦПТ сходится по распределению к $\mathcal{N}(0, 1)$, а знаменатель по ЗБЧ и состоятельности $\theta^*$ сходится по вероятности к $1$. По лемме Слуцкого получаем $\sqrt{n} k (\theta^* - \theta_0) \xrightarrow{d} \mathcal{N}(0, 1)$, откуда асимптотическая дисперсия равна $\frac{1}{n k^2} = \frac{1}{n i(\theta_0)}$ (**асимптотическая нормальность и эффективность**).

</details>

### Асимптотический доверительный интервал

:::note[Определение]
Случайный интервал $\bigl(T_1(X), T_2(X)\bigr)$ называется **$\gamma$-доверительным интервалом** для параметра $\tau(\theta)$, если

$$
\mathbb{P}_\theta\bigl(T_1(X) < \tau(\theta) < T_2(X)\bigr) \ge \gamma \qquad \forall \theta \in \Theta.
$$
:::

Если оценка $T_n$ асимптотически нормальна:

$$
\frac{\sqrt{n}\bigl(T_n - \tau(\theta)\bigr)}{\sigma(\theta)} \xrightarrow{d} \mathcal{N}(0, 1),
$$

то симметричный (минимальной длины) асимптотический $\gamma$-доверительный интервал строится по формуле:

$$
\tau(\theta) \in \left(T_n - \frac{c_\gamma \sigma(\hat{\theta})}{\sqrt{n}}, \; T_n + \frac{c_\gamma \sigma(\hat{\theta})}{\sqrt{n}}\right),
$$

где квантиль $c_\gamma$ определяется из условия $2\Phi(c_\gamma) - 1 = \gamma$ (например, для $\gamma = 0{,}95$ имеем $c_{0.95} \approx 1{,}96$).

---

**Далее:** [Лекция 5. Условное математическое ожидание и достаточные статистики](../05-sufficient-statistics/)
