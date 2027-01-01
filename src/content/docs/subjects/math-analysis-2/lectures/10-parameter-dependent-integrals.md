---
title: Лекция 10. Интегралы, зависящие от параметра, и эйлеровы интегралы
description: Непрерывность, дифференцирование (правило Лейбница) и интегрирование собственных интегралов с параметром; равномерная сходимость несобственных интегралов I и II рода; формула Фруллани, интегралы Эйлера–Пуассона и Дирихле; гамма- и бета-функции Эйлера.
status: AI-draft
source: Лекции_по_МатАнализу_pdf.md
sidebar:
  order: 11
---

## 1. Собственные интегралы, зависящие от параметра

Пусть $\Pi = \{(x, y) \in \mathbb{R}^2 : a \le x \le b,\ c \le y \le d\}$ — компактный прямоугольник. Для функции $f(x, y)$ определена функция

$$
F(y) = \int_{a}^{b} f(x, y)\,dx, \qquad y \in [c, d].
$$

Если пределы интегрирования также зависят от параметра ($a \le \varphi(y), \psi(y) \le b$):

$$
F(y) = \int_{\varphi(y)}^{\psi(y)} f(x, y)\,dx.
$$

:::note[Теорема (непрерывность)]
Если $f \in C(\Pi)$, то $F(y) = \int_a^b f(x, y)\,dx$ непрерывна на $[c, d]$.

Если кроме того $\varphi, \psi \in C[c, d]$ и $a \le \varphi(y), \psi(y) \le b$, то непрерывна и $F(y) = \int_{\varphi(y)}^{\psi(y)} f(x, y)\,dx$.
:::

<details>
<summary>Доказательство (для постоянных пределов)</summary>

По теореме Кантора $f \in C(\Pi)$ равномерно непрерывна на компакте $\Pi$. Для любого $\varepsilon > 0$ найдётся $\delta > 0$, что при $|y - y_0| < \delta$ для всех $x \in [a, b]$ выполнено $|f(x, y) - f(x, y_0)| < \frac{\varepsilon}{b - a}$. Тогда

$$
|F(y) - F(y_0)| \le \int_{a}^{b} |f(x, y) - f(x, y_0)|\,dx < \frac{\varepsilon}{b - a}(b - a) = \varepsilon.
$$

</details>

:::note[Теорема (правило Лейбница дифференцирования по параметру)]
Пусть $f, \frac{\partial f}{\partial y} \in C(\Pi)$. Тогда $F(y) = \int_a^b f(x, y)\,dx$ дифференцируема на $(c, d)$, причём

$$
F'(y) = \int_{a}^{b} \frac{\partial f}{\partial y}(x, y)\,dx.
$$

**Обобщённое правило Лейбница** (при $\varphi, \psi \in C^1(c, d)$):

$$
F'(y) = \int_{\varphi(y)}^{\psi(y)} \frac{\partial f}{\partial y}(x, y)\,dx + f\big(\psi(y), y\big)\psi'(y) - f\big(\varphi(y), y\big)\varphi'(y).
$$
:::

<details>
<summary>Доказательство (для постоянных пределов)</summary>

По формуле Лагранжа для разности $f(x, y) - f(x, y_0) = \frac{\partial f}{\partial y}(x, \xi)(y - y_0)$, где $\xi$ лежит между $y_0$ и $y$. Тогда

$$
\left|\frac{F(y) - F(y_0)}{y - y_0} - \int_{a}^{b} \frac{\partial f}{\partial y}(x, y_0)\,dx\right| \le \int_{a}^{b} \left|\frac{\partial f}{\partial y}(x, \xi) - \frac{\partial f}{\partial y}(x, y_0)\right| dx.
$$

В силу равномерной непрерывности $\frac{\partial f}{\partial y}$ на $\Pi$ при достаточно малом $|y - y_0| < \delta$ (тогда и $|\xi - y_0| < \delta$) подынтегральное выражение меньше $\frac{\varepsilon}{b - a}$, и вся оценка меньше $\varepsilon$.

</details>

:::note[Теорема (интегрирование по параметру)]
Если $f \in C(\Pi)$, то допускается перестановка порядка интегрирования:

$$
\int_{c}^{d} \left(\int_{a}^{b} f(x, y)\,dx\right) dy = \int_{a}^{b} \left(\int_{c}^{d} f(x, y)\,dy\right) dx.
$$
:::

:::tip[Пример]
Вычислим $\int_0^1 \frac{x^b - x^a}{\ln x}\,dx$ ($0 < a < b$), представив подынтегральную функцию как $\int_a^b x^y\,dy$:

$$
\int_{0}^{1} \left(\int_{a}^{b} x^y\,dy\right) dx = \int_{a}^{b} \left(\int_{0}^{1} x^y\,dx\right) dy = \int_{a}^{b} \frac{dy}{y + 1} = \ln\left|\frac{b + 1}{a + 1}\right|.
$$
:::

## 2. Несобственные интегралы I и II рода, зависящие от параметра

### Равномерная сходимость интеграла I рода

Для $I(y) = \int_a^{+\infty} f(x, y)\,dx$ ($y \in E$):

- **Определение:** интеграл сходится **равномерно** на $E$, если $\forall \varepsilon > 0\ \exists M = M(\varepsilon)$ такое, что $\forall A > M$ и $\forall y \in E$ выполнено $\left|\int_A^{+\infty} f(x, y)\,dx\right| < \varepsilon$.
- **Критерий через супремум:** равномерная сходимость на $E \iff \lim_{A \to +\infty} \sup_{y \in E} \left|\int_A^{+\infty} f(x, y)\,dx\right| = 0$.
- **Признак Вейерштрасса:** если $|f(x, y)| \le g(x)$ для всех $x \ge a_1 \ge a$ и $y \in E$, и $\int_a^{+\infty} g(x)\,dx$ сходится, то $I(y)$ сходится равномерно на $E$.

Аналогично для **интеграла II рода** $I(y) = \int_a^b f(x, y)\,dx$ с особенностью в точке $a$:

$$
\text{равномерная сходимость на } E \iff \lim_{\lambda \to a+0} \sup_{y \in E} \left|\int_{a}^{\lambda} f(x, y)\,dx\right| = 0.
$$

### Свойства равномерно сходящихся несобственных интегралов

Пусть $f(x, y) \in C(D)$ и $I(y) = \int_a^{+\infty} f(x, y)\,dx$ сходится равномерно на $[c, d]$:

1. **Непрерывность:** $I(y) \in C[c, d]$.
2. **Интегрирование по параметру:** $\int_c^d I(y)\,dy = \int_a^{+\infty} \left(\int_c^d f(x, y)\,dy\right) dx$.
3. **Правило Лейбница:** если $f, \frac{\partial f}{\partial y} \in C(D)$, интеграл $\int_a^{+\infty} f(x, y)\,dx$ сходится на $[c, d]$, а $\int_a^{+\infty} \frac{\partial f}{\partial y}(x, y)\,dx$ сходится **равномерно** на $[c, d]$, то

$$
I'(y) = \int_{a}^{+\infty} \frac{\partial f}{\partial y}(x, y)\,dx.
$$

## 3. Классические особые интегралы

### Формула Фруллани

Если $f \in C[0, +\infty)$ и $\int_A^{+\infty} \frac{f(x)}{x}\,dx$ сходится для всякого $A > 0$, то для $a, b > 0$:

$$
\int_{0}^{+\infty} \frac{f(ax) - f(bx)}{x}\,dx = f(0) \ln\frac{b}{a}.
$$

В частности, для $f(x) = e^{-x}$: $\int_0^{+\infty} \frac{e^{-ax} - e^{-bx}}{x}\,dx = \ln\frac{b}{a}$.

### Интеграл Эйлера–Пуассона

$$
\int_{0}^{+\infty} e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}, \qquad \int_{0}^{+\infty} e^{-ax^2}\,dx = \frac{1}{2}\sqrt{\frac{\pi}{a}} \quad (a > 0).
$$

### Интеграл Дирихле

$$
\int_{0}^{+\infty} \frac{\sin(ax)}{x}\,dx = \frac{\pi}{2}\operatorname{sgn}(a).
$$

## 4. Эйлеровы интегралы: гамма- и бета-функции

### Гамма-функция $\Gamma(a)$

$$
\Gamma(a) = \int_{0}^{+\infty} x^{a-1} e^{-x}\,dx, \qquad a > 0.
$$

**Основные свойства:**

1. **Сходимость:** сходится при $a > 0$; сходится **равномерно** на любом отрезке $[m, M]$ ($0 < m < M$).
2. **Гладкость:** $\Gamma \in C^{\infty}(0, +\infty)$, причём $\Gamma^{(n)}(a) = \int_0^{+\infty} x^{a-1} \ln^n x \, e^{-x}\,dx$. В частности, $\Gamma''(a) > 0$, поэтому $\Gamma$ строго выпукла на $(0, +\infty)$.
3. **Формула понижения:** интегрированием по частям получаем

$$
\Gamma(a + 1) = a\,\Gamma(a) \quad (a > 0), \qquad \Gamma(n + 1) = n! \quad (n \in \mathbb{N}_0).
$$

4. **Частные значения:**

$$
\Gamma(1) = 1, \qquad \Gamma\!\left(\frac{1}{2}\right) = \sqrt{\pi}, \qquad \Gamma\!\left(n + \frac{1}{2}\right) = \frac{(2n - 1)!!}{2^n}\sqrt{\pi}.
$$

5. **Асимптотика при $a \to +0$:** $\Gamma(a) = \frac{\Gamma(a+1)}{a} \sim \frac{1}{a}$.
6. **Формула дополнения Эйлера:**

$$
\Gamma(a)\,\Gamma(1 - a) = \frac{\pi}{\sin(\pi a)}, \qquad 0 < a < 1.
$$

### Бета-функция $B(a, b)$

$$
B(a, b) = \int_{0}^{1} x^{a-1} (1 - x)^{b-1}\,dx, \qquad a > 0,\ b > 0.
$$

**Основные свойства:**

1. **Сходимость:** сходится при $a > 0, b > 0$; равномерно сходится при $a \ge \alpha > 0$, $b \ge \beta > 0$.
2. **Симметричность:** $B(a, b) = B(b, a)$ (замена $t = 1 - x$).
3. **Представление на полуоси** (замена $x = \frac{t}{t+1}$):

$$
B(a, b) = \int_{0}^{+\infty} \frac{t^{a-1}}{(t + 1)^{a+b}}\,dt.
$$

4. **Связь с гамма-функцией:**

$$
B(a, b) = \frac{\Gamma(a)\,\Gamma(b)}{\Gamma(a + b)}.
$$
