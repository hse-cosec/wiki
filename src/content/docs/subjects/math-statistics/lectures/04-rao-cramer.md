---
title: Лекция 4. Сравнение оценок, информация Фишера и неравенство Рао–Крамера
description: Среднеквадратический подход, оптимальные оценки, условия регулярности, информация Фишера, неравенство Рао–Крамера, экспоненциальное семейство, асимптотические свойства ОМП и доверительные интервалы.
status: AI-draft
sidebar:
  order: 4
---

Для одного и того же параметра нередко удаётся построить сразу несколько несмещённых и состоятельных оценок (например, $2\bar{X}$ и $\frac{n+1}{n}X_{(n)}$ для $R(0, \theta]$). Как сравнить их точность? И существует ли принципиальный предел точности, ниже которого дисперсия любой несмещённой оценки опуститься не может? На эти вопросы отвечает теория информации Фишера и неравенство Рао–Крамера.

---

## 1. Среднеквадратический подход и оптимальные оценки

Чтобы сравнивать оценки численно, нужно договориться о функции потерь. Чаще всего штрафуют за квадрат отклонения от истинного значения параметра — это даёт гладкую и алгебраически удобную метрику качества.

:::note[Определение (MSE и оптимальная оценка)]
**Среднеквадратической ошибкой (MSE)** оценки $T$ параметра $\tau(\theta)$ называется величина

$$
\Delta_T(\theta) = \mathbb{E}_\theta\bigl(T - \tau(\theta)\bigr)^2.
$$

Оценка $T_1$ **лучше $T_2$ в среднеквадратическом смысле**, если $\Delta_{T_1}(\theta) \le \Delta_{T_2}(\theta)$ для всех $\theta \in \Theta$ (и хотя бы при одном $\theta$ неравенство строгое).

Обозначим через $\mathcal{T}_\tau$ класс всех несмещённых оценок параметра $\tau(\theta)$ с конечным вторым моментом. Оценка $T^* \in \mathcal{T}_\tau$ называется **оптимальной** (равномерно с минимальной дисперсией, UMVUE), если она минимизирует $\Delta_T(\theta)$ в классе $\mathcal{T}_\tau$ одновременно при всех $\theta \in \Theta$:

$$
\Delta_{T^*}(\theta) \le \Delta_T(\theta) \qquad \forall T \in \mathcal{T}_\tau, \; \forall \theta \in \Theta.
$$
:::

:::note[Утверждение (разложение MSE)]
Для любой оценки $T$ параметра $\tau(\theta)$ со смещением $b(\theta) = \mathbb{E}_\theta T - \tau(\theta)$:

$$
\Delta_T(\theta) = \mathbb{D}_\theta T + b(\theta)^2.
$$

В частности, для несмещённой оценки MSE совпадает с её дисперсией.
:::

**Идея.** Добавим и вычтем $\mathbb{E}_\theta T$ внутри квадрата, чтобы отделить случайный разброс от систематического сдвига.

<details>
<summary>Доказательство</summary>

$$
\begin{aligned}
\mathbb{E}_\theta(T - \tau)^2 &= \mathbb{E}_\theta\bigl((T - \mathbb{E}_\theta T) + (\mathbb{E}_\theta T - \tau)\bigr)^2 \\
&= \underbrace{\mathbb{E}_\theta(T - \mathbb{E}_\theta T)^2}_{\mathbb{D}_\theta T} + \underbrace{(\mathbb{E}_\theta T - \tau)^2}_{b^2} + 2b\,\underbrace{\mathbb{E}_\theta(T - \mathbb{E}_\theta T)}_{0} \\
&= \mathbb{D}_\theta T + b^2.
\end{aligned}
$$

</details>

Заметим важное геометрическое свойство: класс $\mathcal{T}_\tau$ выпуклый (полусумма двух несмещённых оценок снова несмещённа), а функционал дисперсии строго выпуклый. Из этого следует, что оптимальная оценка не может быть «раздвоена».

:::note[Теорема (единственность оптимальной оценки)]
Если $T_1$ и $T_2$ — две оптимальные несмещённые оценки параметра $\tau(\theta)$, то $T_1 = T_2$ почти наверное (при каждом $\theta \in \Theta$).
:::

**Идея.** Построим среднее арифметическое $\hat{T} = \frac{T_1 + T_2}{2}$. Если $T_1$ и $T_2$ различаются с положительной вероятностью, их дисперсия уменьшится при усреднении (по тождеству параллелограмма), что противоречит оптимальности.

<details>
<summary>Доказательство</summary>

**Шаг 1 (средняя оценка).** Зафиксируем $\theta \in \Theta$ и обозначим $D = \mathbb{D}_\theta T_1 = \mathbb{D}_\theta T_2$, а также $\Delta_k = T_k - \tau(\theta)$. Рассмотрим оценку $\hat{T} = \frac{T_1 + T_2}{2}$. По линейности математического ожидания $\mathbb{E}_\theta \hat{T} = \tau(\theta)$, значит $\hat{T} \in \mathcal{T}_\tau$.

**Шаг 2 (тождество параллелограмма).** Для любых вещественных чисел $u, v$ верно $\left(\frac{u+v}{2}\right)^2 + \left(\frac{u-v}{2}\right)^2 = \frac{u^2 + v^2}{2}$. Подставляя $u = \Delta_1$ и $v = \Delta_2$ и переходя к математическому ожиданию, получаем:

$$
\mathbb{E}_\theta(\hat{T} - \tau)^2 + \frac{1}{4}\mathbb{E}_\theta(T_1 - T_2)^2 = \frac{D + D}{2} = D.
$$

**Шаг 3 (использование оптимальности).** Поскольку $T_1$ и $T_2$ оптимальны в $\mathcal{T}_\tau$, выполнено $\mathbb{E}_\theta(\hat{T} - \tau)^2 \ge D$. Отсюда $\frac{1}{4}\mathbb{E}_\theta(T_1 - T_2)^2 \le 0$, что возможно лишь при $\mathbb{E}_\theta(T_1 - T_2)^2 = 0$, то есть $T_1 = T_2$ почти наверное.

</details>

---

## 2. Регулярные модели и информация Фишера

Чтобы понять, насколько точно вообще возможно оценить параметр $\theta$, представим, что мы слегка сдвинули $\theta$ на $\theta + d\theta$. Если плотность $f_\theta(x)$ при этом почти не меняется, различить близкие значения параметра по данным крайне трудно. Мерой «чувствительности» логарифма правдоподобия к изменению $\theta$ служит **информация Фишера**.

:::note[Определение (условия регулярности по Рао–Крамеру)]
Параметрическое семейство $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$ со скалярным параметром $\theta$ (где $\Theta$ — открытый интервал) называется **регулярным**, если:

1. Носитель распределения не зависит от $\theta$: $L(x; \theta) > 0$ на одном и том же множестве $B$, и $L(x; \theta)$ дифференцируема по $\theta$ для всех $\theta \in \Theta$ и всех $x \in B$.
2. **Функция вклада выборки** (score function)
   $$
   V(X; \theta) = \frac{\partial \ln L(X; \theta)}{\partial \theta} = \sum_{i=1}^{n} \frac{\partial \ln f_\theta(X_i)}{\partial \theta}
   $$
   удовлетворяет условию $0 < \mathbb{E}_\theta V^2(X; \theta) < \infty$.
3. Для любой статистики $T(X)$ с конечным вторым моментом допустима перестановка дифференцирования по $\theta$ и интегрирования по $x$ (в дискретном случае — суммирования):
   $$
   \frac{\partial}{\partial \theta} \int_{\mathbb{R}^n} T(x) L(x; \theta)\, dx = \int_{\mathbb{R}^n} T(x) \frac{\partial L(x; \theta)}{\partial \theta}\, dx.
   $$
:::

Применяя условие 3 к тождественной единице $T(x) \equiv 1$ и используя $\frac{\partial L}{\partial \theta} = \frac{\partial \ln L}{\partial \theta} \cdot L$, сразу получаем ключевое свойство:

$$
\mathbb{E}_\theta V(X; \theta) = \int_{\mathbb{R}^n} \frac{\partial \ln L(x; \theta)}{\partial \theta} L(x; \theta)\, dx = \frac{\partial}{\partial \theta} \int_{\mathbb{R}^n} L(x; \theta)\, dx = \frac{\partial}{\partial \theta}(1) = 0.
$$

:::note[Определение (информация Фишера)]
**Информацией Фишера** выборки объёма $n$ называется дисперсия функции вклада:

$$
i_n(\theta) = \mathbb{D}_\theta V(X; \theta) = \mathbb{E}_\theta V^2(X; \theta).
$$

Для i.i.d.-выборки слагаемые в сумме $V(X; \theta) = \sum_{i=1}^n \frac{\partial \ln f_\theta(X_i)}{\partial \theta}$ независимы и одинаково распределены, поэтому информация Фишера **аддитивна**:

$$
i_n(\theta) = \sum_{i=1}^{n} \mathbb{D}_\theta \frac{\partial \ln f_\theta(X_i)}{\partial \theta} = n \cdot i_1(\theta) = n \cdot i(\theta),
$$

где $i(\theta) = \mathbb{E}_\theta \left(\dfrac{\partial \ln f_\theta(X_1)}{\partial \theta}\right)^2$ — информация Фишера одного наблюдения.
:::

На практике часто удобнее считать информацию Фишера через вторую производную (кривизну логарифма плотности). Если $f_\theta(x)$ дважды дифференцируема по $\theta$ и интеграл $\int \frac{\partial \ln f_\theta(x)}{\partial \theta} f_\theta(x)\,dx = 0$ можно повторно продифференцировать под знаком интеграла:

$$
0 = \int \left[\frac{\partial^2 \ln f_\theta(x)}{\partial \theta^2} f_\theta(x) + \left(\frac{\partial \ln f_\theta(x)}{\partial \theta}\right)^2 f_\theta(x)\right] dx \implies i(\theta) = -\mathbb{E}_\theta \left[\frac{\partial^2 \ln f_\theta(X_1)}{\partial \theta^2}\right].
$$

---

## 3. Неравенство Рао–Крамера и эффективность

Теперь мы готовы сформулировать фундаментальный нижний предел для дисперсии любой несмещённой оценки в регулярной модели.

:::note[Теорема (неравенство Рао–Крамера)]
Пусть модель $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$ регулярна и $\tau(\theta)$ дифференцируема по $\theta$. Тогда для любой несмещённой оценки $T(X) \in \mathcal{T}_\tau$ справедливо неравенство:

$$
\mathbb{D}_\theta T(X) \ge \frac{[\tau'(\theta)]^2}{n \cdot i(\theta)}.
$$

Равенство достигается при данном $\theta$ тогда и только тогда, когда найдётся коэффициент $a(\theta)$ такой, что с вероятностью $1$:

$$
T(X) - \tau(\theta) = a(\theta) \cdot V(X; \theta).
$$
:::

**Идея.** Продифференцируем тождество несмещённости $\mathbb{E}_\theta T = \tau(\theta)$ по $\theta$: производная $\tau'(\theta)$ окажется ковариацией между $T(X)$ и функцией вклада $V(X; \theta)$. Остаётся применить неравенство Коши–Буняковского.

<details>
<summary>Доказательство</summary>

**Шаг 1 (дифференцирование несмещённости).** По условию несмещённости $\int_{\mathbb{R}^n} T(x) L(x; \theta)\,dx = \tau(\theta)$. В силу третьего условия регулярности дифференцируем по $\theta$ под знаком интеграла:

$$
\tau'(\theta) = \int_{\mathbb{R}^n} T(x) \frac{\partial L(x; \theta)}{\partial \theta}\,dx = \int_{\mathbb{R}^n} T(x) \frac{\partial \ln L(x; \theta)}{\partial \theta} L(x; \theta)\,dx = \mathbb{E}_\theta\bigl(T(X) V(X; \theta)\bigr).
$$

**Шаг 2 (переход к ковариации).** Поскольку $\mathbb{E}_\theta V(X; \theta) = 0$, математическое ожидание произведения равно ковариации:

$$
\tau'(\theta) = \mathbb{E}_\theta\bigl(T(X) V(X; \theta)\bigr) - \mathbb{E}_\theta T(X)\,\mathbb{E}_\theta V(X; \theta) = \mathrm{cov}_\theta\bigl(T(X), \, V(X; \theta)\bigr).
$$

**Шаг 3 (неравенство Коши–Буняковского).** По неравенству Коши–Буняковского $\mathrm{cov}(\xi, \eta)^2 \le \mathbb{D}\xi \cdot \mathbb{D}\eta$:

$$
[\tau'(\theta)]^2 \le \mathbb{D}_\theta T(X) \cdot \mathbb{D}_\theta V(X; \theta) = \mathbb{D}_\theta T(X) \cdot n i(\theta).
$$

Деление на $n i(\theta) > 0$ (условие регулярности 2) даёт требуемую оценку.

**Шаг 4 (критерий равенства).** В неравенстве Коши–Буняковского равенство достигается тогда и только тогда, когда $T(X) - \mathbb{E}_\theta T(X)$ и $V(X; \theta) - \mathbb{E}_\theta V(X; \theta)$ линейно зависимы с вероятностью $1$. Учитывая $\mathbb{E}_\theta T(X) = \tau(\theta)$ и $\mathbb{E}_\theta V(X; \theta) = 0$, это эквивалентно равенству $T(X) - \tau(\theta) = a(\theta)\,V(X; \theta)$ п.н. (при $\tau'(\theta) = 0$ коэффициент $a(\theta) = 0$, если $T$ вырождена).

</details>

*Замечание (смещённый случай):* если оценка смещена и $\mathbb{E}_\theta T(X) = \tau(\theta) + b(\theta)$, то та же выкладка для функции $\tilde{\tau}(\theta) = \tau(\theta) + b(\theta)$ даёт:

$$
\mathbb{D}_\theta T(X) \ge \frac{[\tau'(\theta) + b'(\theta)]^2}{n \cdot i(\theta)}.
$$

*Следствие:* если равенство в неравенстве Рао–Крамера достигается с $T(X) - \tau(\theta) = a(\theta)\,V(X; \theta)$, то $\mathbb{D}_\theta T(X) = a^2(\theta)\,n i(\theta)$, а $\tau'(\theta) = \mathrm{cov}(T, V) = a(\theta)\,n i(\theta)$, откуда $\mathbb{D}_\theta T(X) = a(\theta)\,\tau'(\theta)$.

:::note[Определение (эффективность оценки)]
**Эффективностью** несмещённой оценки $T(X)$ параметра $\tau(\theta)$ называется отношение нижней границы Рао–Крамера к дисперсии оценки:

$$
e(T) = \frac{[\tau'(\theta)]^2}{n \cdot i(\theta) \cdot \mathbb{D}_\theta T(X)}, \qquad 0 \le e(T) \le 1.
$$

Если $e(T) = 1$ при всех $\theta \in \Theta$, оценка называется **эффективной** (по Рао–Крамеру). Всякая эффективная оценка автоматически оптимальна (UMVUE).
:::

:::tip[Примеры эффективных оценок]
1. **Бернулли $\mathrm{Bin}(1, \theta)$**: $\ln f_\theta(x) = x\ln\theta + (1-x)\ln(1-\theta)$, откуда $V(X; \theta) = \frac{n}{\theta(1-\theta)}(\bar{X} - \theta)$ и $i(\theta) = \frac{1}{\theta(1-\theta)}$. Выборочная частота $\bar{X}$ имеет дисперсию $\frac{\theta(1-\theta)}{n} = \frac{1}{n i(\theta)}$, поэтому она **эффективна** (в частности, $\hat{F}_n(x)$ — эффективная несмещённая оценка для $F(x)$).
2. **Нормальное $\mathcal{N}(\theta, \sigma^2)$ с известной $\sigma^2$**: $V(X_1; \theta) = \frac{X_1 - \theta}{\sigma^2}$, $i(\theta) = \frac{1}{\sigma^2}$. Выборочное среднее $\bar{X}$ имеет дисперсию $\frac{\sigma^2}{n} = \frac{1}{n i(\theta)}$ и является **эффективной** оценкой для $\theta$.
:::

---

## 4. Экспоненциальное семейство

Критерий равенства в теореме Рао–Крамера очень жёсток: $V(X; \theta)$ должно линейно выражаться через статистику $T(X)$, не зависящую от $\theta$. Интегрируя равенство $\frac{\partial \ln L}{\partial \theta} = \frac{1}{a(\theta)}(T(X) - \tau(\theta))$ по $\theta$, мы немедленно приходим к классу распределений, у которых эффективные оценки существуют «по построению».

:::note[Определение (экспоненциальное семейство)]
Однопараметрическое семейство $\mathcal{F} = \{F_\theta, \; \theta \in \Theta\}$ называется **экспоненциальным**, если его плотность (или функция вероятностей) имеет вид:

$$
f_\theta(x) = \exp\bigl\{A(\theta)\,B(x) + C(\theta) + D(x)\bigr\}.
$$
:::

К экспоненциальному семейству относятся большинство классических распределений (при фиксации лишних параметров): $\mathcal{N}(\theta, \sigma^2)$, $\mathcal{N}(\mu, \theta^2)$, $\Gamma(\theta, \lambda)$, $\mathrm{Bin}(k, \theta)$, $\mathrm{Pois}(\theta)$.

Вклад выборки для экспоненциального семейства имеет вид:

$$
V(X; \theta) = A'(\theta)\sum_{i=1}^n B(X_i) + n C'(\theta) = n A'(\theta) \left(\frac{1}{n} \sum_{i=1}^{n} B(X_i) + \frac{C'(\theta)}{A'(\theta)}\right).
$$

Если семейство регулярно и $A'(\theta) \neq 0$, то статистика

$$
T(X) = \frac{1}{n} \sum_{i=1}^{n} B(X_i)
$$

линейно связана с $V(X; \theta)$ и является **эффективной** (а значит, и оптимальной) несмещённой оценкой параметрической функции $\tau(\theta) = -\dfrac{C'(\theta)}{A'(\theta)}$, с дисперсией $\mathbb{D}_\theta T = \dfrac{\tau'(\theta)}{n A'(\theta)}$ и информацией Фишера:

$$
i(\theta) = \tau'(\theta)\,A'(\theta) = \frac{C'(\theta) A''(\theta)}{A'(\theta)} - C''(\theta).
$$

:::caution[Важность регулярности: контрпример $R(0, \theta]$]
Для равномерного распределения $R(0, \theta]$ носитель $[0, \theta]$ зависит от $\theta$. При дифференцировании тождества $\int_0^\theta \frac{dx}{\theta} = 1$ по $\theta$ нельзя отбросить производную по верхнему пределу, поэтому третье условие регулярности нарушено.

Как следствие, неравенство Рао–Крамера здесь **не работает**: формально $\frac{\partial \ln f_\theta}{\partial \theta} = -\frac{1}{\theta}$ даёт $i(\theta) = \frac{1}{\theta^2}$ и «границу» $\frac{\theta^2}{n}$, тогда как дисперсия несмещённой оценки $\frac{n+1}{n}X_{(n)}$ равна $\frac{\theta^2}{n(n+2)} = O(n^{-2})$, что при $n \ge 2$ строго **меньше** формальной границы $\frac{\theta^2}{n}$!
:::

---

## 5. Асимптотические свойства ОМП и доверительные интервалы

На малых выборках ОМП может не быть ни несмещённой, ни эффективной (например, $\hat{\sigma}^2_{\text{ОМП}} = \hat{\mu}_2$ в нормальном распределении смещена). Но при росте $n$ в регулярной модели ОМП автоматически «выходит» на границу Рао–Крамера.

:::note[Определение (асимптотическая нормальность и эффективность)]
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
Пусть $\Theta$ — невырожденный замкнутый интервал, истинный параметр $\theta_0$ лежит внутри $\Theta$, функция $\ln f_\theta(x)$ трижды дифференцируема по $\theta$, первые три производные ограничены мажорантами $H_1(x), H_2(x), H(x)$ (где $H_1, H_2$ интегрируемы для обоснования регулярности, а $\mathbb{E}_{\theta_0} H(X_1) < M < \infty$), и $0 < i(\theta) < \infty$. Тогда существует состоятельная последовательность корней уравнения правдоподобия $\hat{\theta}_n$, для которой:

1. **Состоятельность**: $\hat{\theta}_n \xrightarrow{\mathbb{P}} \theta_0$;
2. **Асимптотическая нормальность**: $\sqrt{n}\,(\hat{\theta}_n - \theta_0) \xrightarrow{d} \mathcal{N}\bigl(0, \, i(\theta_0)^{-1}\bigr)$;
3. **Асимптотическая эффективность**: $\varepsilon_0(\hat{\theta}_n, \theta_0) = 1$.
:::

**Идея.** Разложим нормированную производную логарифма правдоподобия $\frac{1}{n} V(X; \theta)$ по формуле Тейлора в окрестности истинного параметра $\theta_0$: коэффициенты разложения сходятся по закону больших чисел, что одновременно доказывает наличие корня в $\delta$-окрестности $\theta_0$ и сводит $\sqrt{n}(\hat{\theta}_n - \theta_0)$ к центральной предельной теореме и лемме Слуцкого.

<details>
<summary>Доказательство</summary>

**Шаг 1 (разложение Тейлора функции вклада).** Обозначим $A(\theta) = \frac{1}{n}\sum_{i=1}^n \frac{\partial \ln f_\theta(X_i)}{\partial \theta}$ и разложим $A(\theta)$ по формуле Тейлора второго порядка в точке $\theta_0$:

$$
A(\theta) = B_0 + (\theta - \theta_0) B_1 + \frac{1}{2}\tau (\theta - \theta_0)^2 B_2, \qquad |\tau| \le 1,
$$

где обозначены средние:
$$
B_0 = \frac{1}{n}\sum_{i=1}^n \left.\frac{\partial \ln f_\theta(X_i)}{\partial \theta}\right|_{\theta=\theta_0}, \qquad B_1 = \frac{1}{n}\sum_{i=1}^n \left.\frac{\partial^2 \ln f_\theta(X_i)}{\partial \theta^2}\right|_{\theta=\theta_0}, \qquad |B_2| \le \frac{1}{n}\sum_{i=1}^n H(X_i).
$$
По закону больших чисел при истинном параметре $\theta_0$ (обозначим $k^2 = i(\theta_0) > 0$):
$$
B_0 \xrightarrow{\mathbb{P}} \mathbb{E}_{\theta_0}\left[\frac{\partial \ln f_\theta}{\partial \theta}\right] = 0, \qquad B_1 \xrightarrow{\mathbb{P}} \mathbb{E}_{\theta_0}\left[\frac{\partial^2 \ln f_\theta}{\partial \theta^2}\right] = -k^2, \qquad \frac{1}{n}\sum_{i=1}^n H(X_i) \xrightarrow{\mathbb{P}} \mathbb{E}_{\theta_0} H(X_1) < M.
$$

**Шаг 2 (существование состоятельного корня).** Выберем малое $\delta > 0$ так, чтобы $M\delta < \frac{k^2}{2}$. На концах отрезка $[\theta_0 - \delta, \theta_0 + \delta]$ при больших $n$ с вероятностью, сколь угодно близкой к $1$, слагаемое $B_1 (\theta - \theta_0) \approx -k^2(\pm \delta)$ перевешивает малые $B_0$ и квадратичный остаток $\frac{1}{2}\tau\delta^2 B_2$. Значит, $A(\theta_0 - \delta) > 0$ и $A(\theta_0 + \delta) < 0$. По непрерывности $A(\theta)$ на $[\theta_0 - \delta, \theta_0 + \delta]$ существует корень $\theta^* = \hat{\theta}_n$, попадающий в $(\theta_0 - \delta, \theta_0 + \delta)$ с вероятностью $\ge 1 - \varepsilon$. В силу произвольности $\delta$ получаем $\hat{\theta}_n \xrightarrow{\mathbb{P}} \theta_0$.

**Шаг 3 (асимптотическая нормальность и эффективность).** Подставляя корень $\theta^* = \hat{\theta}_n$ в равенство $A(\theta^*) = 0$, получаем:

$$
B_0 + (\hat{\theta}_n - \theta_0)\left(B_1 + \frac{1}{2}\tau (\hat{\theta}_n - \theta_0) B_2\right) = 0.
$$

Домножим на $\sqrt{n}$ и выразим $\sqrt{n}\,k(\hat{\theta}_n - \theta_0)$:

$$
\sqrt{n}\,k(\hat{\theta}_n - \theta_0) = \frac{\dfrac{1}{\sqrt{n}\,k} \displaystyle\sum_{i=1}^n \left.\frac{\partial \ln f_\theta(X_i)}{\partial \theta}\right|_{\theta=\theta_0}}{-\dfrac{B_1}{k^2} - \dfrac{\tau(\hat{\theta}_n - \theta_0)}{2k^2} B_2}.
$$

Числитель — нормированная сумма независимых слагаемых с нулевым средним и дисперсией $k^2$, поэтому по ЦПТ она сходится по распределению к $\mathcal{N}(0, 1)$. В знаменателе $-\frac{B_1}{k^2} \xrightarrow{\mathbb{P}} 1$, а второе слагаемое стремится по вероятности к $0$ в силу состоятельности $\hat{\theta}_n \xrightarrow{\mathbb{P}} \theta_0$ и ограниченности $B_2$ по вероятности. По лемме Слуцкого вся дробь сходится по распределению к $\mathcal{N}(0, 1)$, откуда $\sqrt{n}(\hat{\theta}_n - \theta_0) \xrightarrow{d} \mathcal{N}(0, k^{-2}) = \mathcal{N}(0, i(\theta_0)^{-1})$, и $\varepsilon_0(\hat{\theta}_n, \theta_0) = 1$.

</details>

### Асимптотический доверительный интервал

Точечная оценка даёт одно число, но не сообщает, насколько мы в нём уверены. Доверительный интервал указывает случайный диапазон, накрывающий истинный параметр с заданной надёжностью $\gamma$ (обычно $0{,}95$ или $0{,}99$).

:::note[Определение (доверительный интервал)]
Случайный интервал $\bigl(T_1(X), T_2(X)\bigr)$ называется **$\gamma$-доверительным интервалом** для параметра $\tau(\theta)$, если

$$
\mathbb{P}_\theta\bigl(T_1(X) < \tau(\theta) < T_2(X)\bigr) \ge \gamma \qquad \forall \theta \in \Theta.
$$
:::

Если оценка $T_n$ асимптотически нормальна:

$$
\frac{\sqrt{n}\bigl(T_n - \tau(\theta)\bigr)}{\sigma(\theta)} \xrightarrow{d} \mathcal{N}(0, 1),
$$

а функция $\sigma(\theta)$ непрерывна и $T_n$ (или $\hat{\theta}$) состоятельна, то по лемме Слуцкого в знаменателе можно заменить $\sigma(\theta)$ на $\sigma(\hat{\theta})$. Симметричный (минимальной длины) **асимптотический $\gamma$-доверительный интервал** имеет вид:

$$
\tau(\theta) \in \left(T_n - \frac{c_\gamma \sigma(\hat{\theta})}{\sqrt{n}}, \; T_n + \frac{c_\gamma \sigma(\hat{\theta})}{\sqrt{n}}\right),
$$

где квантиль $c_\gamma$ стандартного нормального закона определяется из условия $2\Phi(c_\gamma) - 1 = \gamma$ (например, для $\gamma = 0{,}95$ имеем $c_{0{,}95} \approx 1{,}96$).

```viz
{
  "type": "prob-dist",
  "mode": "normal",
  "mu": 0,
  "sigma": 1,
  "z": 1.96,
  "title": "Стандартное нормальное распределение и доверительная вероятность ±kσ",
  "subtitle": "При σ = 1 (или асимптотическом отклонении σ(θ̂)/√n) выберите коэффициент k = c_γ и посмотрите доверительную вероятность γ."
}
```

---

## Задачи на отработку

### Задача 1. Информация Фишера и эффективность в модели Пуассона (базовая)

Пусть $X_1, \dots, X_n$ — выборка из распределения Пуассона $\mathrm{Pois}(\theta)$, $\theta > 0$.

1. Вычислите информацию Фишера $i(\theta)$ двумя способами: по определению $\mathbb{E}_\theta\left(\frac{\partial \ln p_\theta(X_1)}{\partial \theta}\right)^2$ и через вторую производную $-\mathbb{E}_\theta\left[\frac{\partial^2 \ln p_\theta(X_1)}{\partial \theta^2}\right]$.
2. Найдите эффективность $e(\bar{X})$ выборочного среднего $\bar{X}$ при оценивании $\theta$.

<details>
<summary>Решение</summary>

1. Логарифм вероятности одного наблюдения: $\ln p_\theta(x) = x\ln\theta - \theta - \ln(x!)$.
   - Первая производная: $\frac{\partial \ln p_\theta(x)}{\partial \theta} = \frac{x}{\theta} - 1 = \frac{x - \theta}{\theta}$.
     Способ 1: так как $\mathbb{E}_\theta X_1 = \theta$ и $\mathbb{D}_\theta X_1 = \theta$, получаем:
     $$
     i(\theta) = \mathbb{E}_\theta \left(\frac{X_1 - \theta}{\theta}\right)^2 = \frac{\mathbb{D}_\theta X_1}{\theta^2} = \frac{\theta}{\theta^2} = \frac{1}{\theta}.
     $$
   - Вторая производная: $\frac{\partial^2 \ln p_\theta(x)}{\partial \theta^2} = -\frac{x}{\theta^2}$.
     Способ 2:
     $$
     i(\theta) = -\mathbb{E}_\theta\left(-\frac{X_1}{\theta^2}\right) = \frac{\mathbb{E}_\theta X_1}{\theta^2} = \frac{1}{\theta}.
     $$

2. Выборочное среднее $\bar{X}$ несмещённо для $\theta$ ($\tau(\theta) = \theta$, $\tau'(\theta) = 1$) и имеет дисперсию $\mathbb{D}_\theta \bar{X} = \frac{\mathbb{D}_\theta X_1}{n} = \frac{\theta}{n}$. Эффективность:
   $$
   e(\bar{X}) = \frac{1^2}{n \cdot \frac{1}{\theta} \cdot \frac{\theta}{n}} = 1.
   $$
   Таким образом, $\bar{X}$ — **эффективная** оценка параметра $\theta$.

</details>

### Задача 2. Экспоненциальное семейство: оценивание дисперсии $\mathcal{N}(0, \sigma^2)$ (расчётная)

Пусть $X_1, \dots, X_n$ — выборка из нормального распределения $\mathcal{N}(0, \theta)$ с известным нулевым средним и неизвестной дисперсией $\theta = \sigma^2 > 0$.

1. Представьте плотность $f_\theta(x)$ в виде экспоненциального семейства $\exp\{A(\theta)B(x) + C(\theta) + D(x)\}$.
2. Найдите эффективную оценку для $\theta$ и вычислите информацию Фишера $i(\theta)$.

<details>
<summary>Решение</summary>

1. Запишем плотность $\mathcal{N}(0, \theta)$:
   $$
   f_\theta(x) = \frac{1}{\sqrt{2\pi\theta}} \exp\left(-\frac{x^2}{2\theta}\right) = \exp\left\{-\frac{1}{2\theta} x^2 - \frac{1}{2}\ln\theta - \frac{1}{2}\ln(2\pi)\right\}.
   $$
   Отсюда:
   $$
   A(\theta) = -\frac{1}{2\theta}, \qquad B(x) = x^2, \qquad C(\theta) = -\frac{1}{2}\ln\theta, \qquad D(x) = -\frac{1}{2}\ln(2\pi).
   $$

2. По формулам экспоненциального семейства:
   $$
   A'(\theta) = \frac{1}{2\theta^2}, \qquad C'(\theta) = -\frac{1}{2\theta}, \qquad \tau(\theta) = -\frac{C'(\theta)}{A'(\theta)} = \frac{1/(2\theta)}{1/(2\theta^2)} = \theta.
   $$
   Статистика
   $$
   T(X) = \frac{1}{n}\sum_{i=1}^{n} B(X_i) = \frac{1}{n}\sum_{i=1}^{n} X_i^2
   $$
   является **эффективной** несмещённой оценкой для дисперсии $\theta = \sigma^2$. Информация Фишера равна:
   $$
   i(\theta) = \tau'(\theta)\,A'(\theta) = 1 \cdot \frac{1}{2\theta^2} = \frac{1}{2\theta^2},
   $$
   а дисперсия оценки равна $\mathbb{D}_\theta T = \frac{1}{n i(\theta)} = \frac{2\theta^2}{n}$.

</details>

### Задача 3. Асимптотический доверительный интервал (расчётная)

В выборке из $n = 100$ независимых испытаний Бернулли $\mathrm{Bern}(p)$ зафиксировано $64$ успеха. Постройте асимптотический $95\%$-доверительный интервал для вероятности успеха $p$, используя ОМП $\hat{p}$ и асимптотическую нормальность с дисперсией $i(\hat{p})^{-1}$ (примите $c_{0{,}95} = 1{,}96$).

<details>
<summary>Решение</summary>

1. ОМП вероятности успеха: $\hat{p} = \frac{64}{100} = 0{,}64$.
2. Информация Фишера для $\mathrm{Bern}(p)$ равна $i(p) = \frac{1}{p(1 - p)}$, поэтому асимптотическая дисперсия $\sqrt{n}(\hat{p} - p)$ равна $\sigma^2(p) = i(p)^{-1} = p(1 - p)$.
3. Подставляя состоятельную оценку $\hat{p} = 0{,}64$, находим стандартную ошибку:
   $$
   \frac{\sigma(\hat{p})}{\sqrt{n}} = \sqrt{\frac{0{,}64 \cdot 0{,}36}{100}} = \frac{0{,}8 \cdot 0{,}6}{10} = 0{,}048.
   $$
4. Полуширина $95\%$-доверительного интервала: $1{,}96 \cdot 0{,}048 = 0{,}09408 \approx 0{,}094$.
   Итоговый интервал:
   $$
   p \in (0{,}64 - 0{,}094, \; 0{,}64 + 0{,}094) = (0{,}546, \; 0{,}734).
   $$

</details>

### Задача 4. Когда оценка не достигает границы Рао–Крамера (теоретическая / контрпример)

Пусть $X_1, \dots, X_n$ — выборка из показательного распределения $\mathrm{Exp}(\theta)$ с плотностью $f_\theta(x) = \theta e^{-\theta x}\mathbf{1}(x > 0)$, $\theta > 0$.

1. Проверьте, существует ли эффективная по Рао–Крамеру несмещённая оценка для $\tau_1(\theta) = \frac{1}{\theta}$.
2. Существует ли эффективная по Рао–Крамеру несмещённая оценка для самого параметра $\tau_2(\theta) = \theta$ при $n \ge 2$?

<details>
<summary>Решение</summary>

Найдём функцию вклада выборки и информацию Фишера:
$$
\ln L(X; \theta) = n\ln\theta - \theta \sum_{i=1}^{n} X_i \implies V(X; \theta) = \frac{n}{\theta} - \sum_{i=1}^{n} X_i = n\left(\frac{1}{\theta} - \bar{X}\right), \qquad i(\theta) = \frac{1}{\theta^2}.
$$

1. **Для $\tau_1(\theta) = \frac{1}{\theta}$:**
   Равенство $T(X) - \frac{1}{\theta} = a(\theta) V(X; \theta)$ выполняется при $T(X) = \bar{X}$ и $a(\theta) = -\frac{1}{n}$:
   $$
   \bar{X} - \frac{1}{\theta} = \left(-\frac{1}{n}\right) \cdot n\left(\frac{1}{\theta} - \bar{X}\right).
   $$
   Действительно, $\mathbb{E}_\theta \bar{X} = \frac{1}{\theta}$ и $\mathbb{D}_\theta \bar{X} = \frac{1}{n\theta^2} = \frac{[\tau_1'(\theta)]^2}{n i(\theta)}$. Значит, $\bar{X}$ — **эффективная** оценка для $\frac{1}{\theta}$.

2. **Для $\tau_2(\theta) = \theta$:**
   По критерию равенства в неравенстве Рао–Крамера эффективная оценка обязана иметь вид:
   $$
   T(X) = \theta + a(\theta) \cdot n\left(\frac{1}{\theta} - \bar{X}\right) = \bigl(\theta + \tfrac{n a(\theta)}{\theta}\bigr) - n a(\theta)\,\bar{X}.
   $$
   Поскольку статистика $T(X)$ не может зависеть от $\theta$, коэффициент при $\bar{X}$ должен быть константой: $n a(\theta) = c \neq 0$, а свободный член $\theta + \frac{c}{\theta}$ также должен быть постоянным на $(0, +\infty)$, что невозможно. Следовательно, **эффективной по Рао–Крамеру оценки для $\theta$ не существует** (при $n \ge 2$ существует оптимальная несмещённая оценка $\frac{n - 1}{n \bar{X}}$, но её дисперсия $\frac{\theta^2}{n - 2}$ строго больше границы Рао–Крамера $\frac{\theta^2}{n}$).

</details>

---

**Далее:** [Лекция 5. Условное математическое ожидание и достаточные статистики](../05-sufficient-statistics/)
