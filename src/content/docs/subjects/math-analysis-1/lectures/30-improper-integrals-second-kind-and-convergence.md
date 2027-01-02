---
title: "Лекция 30. Несобственные интегралы второго рода и их сходимость"
description: "Подробный конспект по математическому анализу (стр. 211–220)."
status: AI-draft
sidebar:
    order: 30
---

Пусть функция $f(x)$ определена при $x \in [a, b)$, $f(x) \in R[a, b-\varepsilon]$ $\forall \varepsilon > 0$ и $f(x)$ не ограничена в $O^-(b)$.

:::note[Определение]
Несобственным интегралом второго рода называется
$$
I = \int_{a}^{b} f(x) \, dx \underset{\text{определение}}{=} \lim_{\varepsilon \to +0} \int_{a}^{b-\varepsilon} f(x) \, dx
$$
:::

Если в правой части существует конечный предел, то несобственный интеграл сходящийся. Если такой предел не существует — расходящийся.

Аналогично определяется несобственный интеграл второго рода для случая функции $f(x)$, заданной при $x \in (a, b]$, $f(x) \in R[a+\varepsilon, b]$ $\forall \varepsilon > 0$ и неограниченной в $O^+(a)$.

:::note[Определение]
Несобственным интегралом второго рода называется
$$
I = \int_{a}^{b} f(x) \, dx \underset{\text{определение}}{=} \lim_{\varepsilon \to +0} \int_{a+\varepsilon}^{b} f(x) \, dx
$$
:::

Если в правой части существует конечный предел, то несобственный интеграл сходящийся. Если такой предел не существует — расходящийся.

## 148. Теоремы о несобственных интегралах 2-го рода

Теоремы аналогичны соответствующим теоремам об интегралах 1-го рода. Доказательства тоже аналогичны.

:::tip[Пример]
$$
I = \int_{a}^{b} \frac{dx}{(x-a)^p}, \quad p > 0.
$$
Подынтегральная функция не ограничена в $O^+(a)$:
$$
\lim_{x \to a+0} \frac{1}{(x-a)^p} = +\infty.
$$

1) $0 < p < 1$:
$$
I = \lim_{\varepsilon \to +0} \int_{a+\varepsilon}^{b} \frac{dx}{(x-a)^p} = \lim_{\varepsilon \to +0} \frac{1}{-p+1}(x-a)^{-p+1}\Big|_{a+\varepsilon}^{b} = \lim_{\varepsilon \to +0} \frac{1}{1-p}\Big((b-a)^{-p+1} - \varepsilon^{-p+1}\Big) = \frac{(b-a)^{1-p}}{1-p} \text{ — сходится.}
$$

2) $p = 1$:
$$
I = \lim_{\varepsilon \to +0} \int_{a+\varepsilon}^{b} \frac{dx}{x-a} = \lim_{\varepsilon \to +0} \ln(x-a)\Big|_{a+\varepsilon}^{b} = \lim_{\varepsilon \to +0} (\ln|b-a| - \underbrace{\ln\varepsilon}_{\downarrow -\infty}) = +\infty \text{ — расходится.}
$$

3) $p > 1$:
$$
I = \lim_{\varepsilon \to +0} \int_{a+\varepsilon}^{b} \frac{dx}{(x-a)^p} = \lim_{\varepsilon \to +0} \frac{1}{1-p}(x-a)^{1-p}\Big|_{a+\varepsilon}^{b} = \lim_{\varepsilon \to +0} \frac{1}{1-p}\Big((b-a)^{1-p} - \underbrace{\varepsilon^{1-p}}_{\downarrow +\infty}\Big) = +\infty \text{ — расходится.}
$$
:::

Несобственный интеграл $\int_{a}^{b} \frac{dx}{(b-x)^p}$ исследуется аналогично.

### Таблица сходимости/расходимости эталонных несобственных интегралов второго рода в зависимости от значения параметра $p$

| Интеграл | Условие сходимости | Условие расходимости |
| :--- | :--- | :--- |
| $\int_{a}^{b} \frac{dx}{(x-a)^p}$ | $p < 1$ — сходится | $p \ge 1$ — расходится |
| $\int_{a}^{b} \frac{dx}{(b-x)^p}$ | $p < 1$ — сходится | $p \ge 1$ — расходится |
| $\int_{0}^{1} \frac{dx}{x^p}$ | $p < 1$ — сходится | $p \ge 1$ — расходится |

:::note[Теорема (свойство линейности)]
Пусть $f \in R[a, b-\varepsilon]$, $g \in R[a, b-\varepsilon]$ $\forall \varepsilon > 0$. Тогда $\forall \alpha, \beta$
$$
\int_{a}^{b} [\alpha f(x) + \beta g(x)] \, dx = \alpha \int_{a}^{b} f(x) \, dx + \beta \int_{a}^{b} g(x) \, dx.
$$
:::

---

## Интегралы от неотрицательных функций

Пусть $f(x) \ge 0$, $f \in R[a, b-\varepsilon]$ $\forall \varepsilon > 0$, $f$ не ограничена в $O^-(b)$. Рассмотрим интеграл с переменным верхним пределом $F(x) = \int_{a}^{x} f(t) \, dt$, $x \in [a, b)$.

:::note[Теорема]
$$
\left\{ \int_{a}^{b} f(x) \, dx \text{ — сходится} \right\} \iff \{F(x) \text{ — ограничена}\}.
$$
:::

:::note[Теорема сравнения]
Пусть $f, g \in R[a, b-\varepsilon]$ $\forall \varepsilon > 0$, $f$ и $g$ не ограничены в $O^-(b)$. Обозначим:
$$
(1) \int_{a}^{b} f(x) \, dx, \quad (2) \int_{a}^{b} g(x) \, dx.
$$
Тогда:

| Случай | Условие | Заключение |
| :--- | :--- | :--- |
| А | $0 \le f(x) \le g(x)$ $\forall x \in [a, b)$ | (2) сходится $\implies$ (1) сходится<br />(1) расходится $\implies$ (2) расходится |
| Б | $f(x) > 0, \, g(x) > 0$, $\exists \lim_{x \to b-0} \frac{f(x)}{g(x)} = \ell \neq 0$ | (1) сходится $\iff$ (2) сходится<br />(1) расходится $\iff$ (2) расходится |
:::

:::tip[Следствие]
Во многих случаях при исследовании сходимости несобственного интеграла $I = \int_{a}^{b} f(x) \, dx$ его можно сравнить с эталонным интегралом. Предположим например, что $f \in R[a+\varepsilon, b]$ ($\forall \varepsilon > 0$) и $\exists \lim_{x \to a+0} f(x)(x-a)^p = \ell \neq 0$. Сопоставим исходному интегралу $I$ эталонный интеграл $\int_{a}^{b} \frac{dx}{(x-a)^p}$.
Т.к. $\lim_{x \to a+0} \frac{f(x)}{1/(x-a)^p} = \ell \neq 0 \implies$
- при $p < 1$ $I$ сходится;
- при $p \ge 1$ $I$ расходится.
:::

:::note[Теорема (об абсолютной сходимости)]
Пусть $f \in R[a, b-\varepsilon]$ $\forall \varepsilon > 0$ и функция $f$ не ограничена в $O^-(b)$. Тогда
$$
\int_{a}^{b} |f(x)| \, dx < \infty \implies \int_{a}^{b} f(x) \, dx \text{ — сходится}.
$$
:::

В этом случае интеграл $\int_{a}^{b} f(x) \, dx$ называется абсолютно сходящимся.

:::tip[Пример]
$$
I = \int_{0}^{1} \frac{1}{\sqrt{x}} \sin \frac{1}{x} \, dx.
$$
Исследуем $I$ на абсолютную сходимость: $\int_{0}^{1} \left| \frac{1}{\sqrt{x}} \sin \frac{1}{x} \right| dx$. Имеем $\left| \frac{\sin(1/x)}{\sqrt{x}} \right| \le \frac{1}{\sqrt{x}}$, $\int_{0}^{1} \frac{1}{\sqrt{x}} \, dx$ — сходится, т.к. $p = \frac{1}{2} < 1 \implies \int_{0}^{1} \frac{1}{\sqrt{x}} \sin \frac{1}{x} \, dx$ — сходится абсолютно.
:::

:::caution[Примечание]
Теорема обратная не имеет места. Если $\int_{a}^{b} f(x) \, dx$ сходится, а $\int_{a}^{b} |f(x)| \, dx$ — расходится, то $\int_{a}^{b} f(x) \, dx$ называется условно сходящимся.
:::

:::tip[Пример (условно сходящийся интеграл 2-го рода)]
$$
I = \int_{0}^{1} \frac{1}{x} \sin \frac{1}{x} \, dx.
$$
$f(x) = \frac{1}{x} \sin \frac{1}{x}$ — функция неограниченная в окрестности точки $x = 0$ (интеграл несобственный). При этом она не является б.б. (обращается в ноль в точках $x_n = \frac{1}{\pi n}, \, n = 1, 2, \dots$).
По определению $I = \lim_{\varepsilon \to +0} \int_{\varepsilon}^{1} \frac{1}{x} \sin \frac{1}{x} \, dx$. Имеем:
<details>
<summary>Вычисление предела</summary>

Сделаем замену $t = \frac{1}{x}, \, x = \frac{1}{t}, \, dx = -\frac{1}{t^2} dt$:
$$
I_\varepsilon = \int_{\varepsilon}^{1} \frac{1}{x} \sin \frac{1}{x} \, dx = \int_{1/\varepsilon}^{1} t \sin t \left(-\frac{1}{t^2}\right) dt = \int_{1}^{\vphantom{1}1/\varepsilon} \frac{\sin t}{t} \, dt \implies \lim_{\varepsilon \to +0} I_\varepsilon = \int_{1}^{+\infty} \frac{\sin t}{t} \, dt \text{ — сходится (см. пример п. 143).}
$$

</details>

Проверим, что интеграл $I$ не является абсолютно сходящимся:
$$
\int_{0}^{1} \left| \frac{1}{x} \sin \frac{1}{x} \right| dx = \int_{1}^{+\infty} \frac{|\sin t|}{t} \, dt \text{ — расходится (см. пример п. 143).}
$$
Интеграл $\int_{0}^{1} \frac{1}{x} \sin \frac{1}{x} \, dx$ сходится условно.
:::

---

## 149. Обобщение несобственного интеграла 2-го рода

Пусть функция $f(x)$ определена на $[a,b]$ всюду, кроме точки $c \in (a,b)$, и не ограничена в $O(c)$. Тогда
$$
\int_{a}^{b} f(x) \, dx \underset{\text{определение}}{=} \int_{a}^{c} f(x) \, dx + \int_{c}^{b} f(x) \, dx.
$$

Интеграл сходится, если сходятся оба интеграла в правой части равенства. Интеграл расходится, если расходится хотя бы один из интегралов в правой части.

Аналогично определяется несобственный интеграл, если $f(x)$ имеет на $[a,b]$ несколько точек разрыва второго рода.

:::tip[Пример]
$$
\int_{-1}^{1} \frac{dx}{x} = \int_{-1}^{0} \frac{dx}{x} + \int_{0}^{1} \frac{dx}{x} \implies \text{интеграл расходится}
$$
(т.к. интеграл $\int_{0}^{1} \frac{dx}{x}$ расходится при $p=1$).
:::

:::note[Примечание]
Существует так называемый интеграл в смысле главного значения:
$$
(V.p.) \int_{a}^{b} f(x) \, dx = \lim_{\varepsilon \to +0} \left[ \int_{a}^{c-\varepsilon} f(x) \, dx + \int_{c+\varepsilon}^{b} f(x) \, dx \right]
$$
для $f(x)$, определенной на всем отрезке $[a,b]$, кроме точки $c$.
:::

Отличие от обычного определения:
$$
\int_{a}^{b} f(x) \, dx = \lim_{\varepsilon_1 \to +0} \int_{a}^{c-\varepsilon_1} f(x) \, dx + \lim_{\varepsilon_2 \to +0} \int_{c+\varepsilon_2}^{b} f(x) \, dx
$$
— в обычном определении $\varepsilon_1$ и $\varepsilon_2 \to 0$ независимо, а в определении $(V.p.)$ $\varepsilon_1 = \varepsilon_2$.

| Главное значение интеграла | Обычное значение интеграла |
| :--- | :--- |
| $\text{Симметричные окрестности } c \pm \varepsilon$ | $\text{Независимые окрестности } c-\varepsilon_1 \text{ и } c+\varepsilon_2$ |

:::tip[Пример]
$$
(V.p.) \int_{-1}^{1} \frac{dx}{x} = \lim_{\varepsilon \to +0} \left[ \int_{-1}^{-\varepsilon} \frac{dx}{x} + \int_{\varepsilon}^{1} \frac{dx}{x} \right] = \lim_{\varepsilon \to +0} \Big[\ln|x|\big|_{-1}^{-\varepsilon} + \ln|x|\big|_{\varepsilon}^{1}\Big] = \lim_{\varepsilon \to +0} [\ln|\varepsilon| - \ln|-\varepsilon|] = 0.
$$
Т.е. в смысле главного значения $\int_{-1}^{1} \frac{dx}{x} = 0$.
В обычном смысле площадь, соответствующая каждому из интегралов $\int_{0}^{1} \frac{dx}{x}$, $\int_{-1}^{0} \frac{dx}{x}$ равна $\infty$.
В $(V.p.)$ соответствующие площади равны и суммируются с противоположными знаками $\implies 0$.
:::

---

## 150. Формула Ньютона-Лейбница для несобственных интегралов 2-го рода

Пусть функция $f(x) \in C[a,b)$, $f(x)$ не ограничена в $O^-(b)$, $F(x) = \int_{a}^{x} f(t) \, dt$ — первообразная функции $f(x)$.

Пусть $F(x)$ непрерывна слева в точке $b$ ($\exists \lim_{x \to b-0} F(x) = F(b)$).

Тогда
$$
\int_{a}^{b} f(t) \, dt = \lim_{x \to b-0} \int_{a}^{x} f(t) \, dt = \lim_{x \to b-0} [F(x) - F(a)] = F(b) - F(a).
$$

Если существует первообразная, имеющая предел, то действует формула Ньютона-Лейбница.

:::tip[Пример]
$$
\int_{0}^{1} \frac{dx}{\sqrt{1-x^2}}.
$$
Подынтегральная функция имеет бесконечный разрыв в точке $x = 1$ — интеграл несобственный. Проверим сходимость.
$$
\frac{1}{\sqrt{1-x^2}} = \frac{1}{\sqrt{1+x}} \cdot \frac{1}{\sqrt{1-x}}, \quad \frac{1}{\sqrt{1+x}} \to \frac{1}{\sqrt{2}} \text{ при } x \to 1.
$$
Выберем для сравнения эталонный интеграл $\int_{0}^{1} \frac{dx}{\sqrt{1-x}}$, который сходится, т.к. $p = \frac{1}{2} < 1 \implies$ по теореме сравнения несобственный интеграл $\int_{0}^{1} \frac{dx}{\sqrt{1-x^2}}$ сходится.

Вычислим интеграл $\int_{0}^{1} \frac{dx}{\sqrt{1-x^2}}$ непосредственно:
$$
\int_{0}^{1} \frac{dx}{\sqrt{1-x^2}} = \arcsin x\Big|_{0}^{1} = \frac{\pi}{2}.
$$
:::

---

## 151. Пример интеграла 1-го и 2-го рода одновременно

Рассмотрим интеграл
$$
I = \int_{-\infty}^{+\infty} \frac{dx}{|x-a|^\alpha |x-b|^\beta}, \quad a \neq b \quad (a < b).
$$
Пределы интегрирования $-\infty$ и $+\infty \implies$ интеграл 1-го рода. Подынтегральная функция имеет разрывы в точках $x = a$ и $x = b$ — интеграл 2-го рода.

Пусть $-\infty < c_1 < a < c_2 < b < c_3 < +\infty$, разобьем исходный интеграл на сумму интегралов:
$$
I = \int_{-\infty}^{c_1} + \int_{c_1}^{a} + \int_{a}^{c_2} + \int_{c_2}^{b} + \int_{b}^{c_3} + \int_{c_3}^{+\infty}.
$$

Исследуем на сходимость отдельно каждый интеграл.

1) $I_1 = \int_{-\infty}^{c_1} \frac{dx}{|x-a|^\alpha |x-b|^\beta}$.
$\frac{1}{|x-a|^\alpha |x-b|^\beta} \sim \frac{1}{|x|^\alpha |x|^\beta}$ при $x \to -\infty$, сравним $I_1$ с интегралом $\int_{-\infty}^{c_1} \frac{dx}{|x|^{\alpha+\beta}}$.
Условие сходимости $p = \alpha + \beta > 1$.

2) $I_2 = \int_{c_1}^{a} \frac{dx}{|x-a|^\alpha |x-b|^\beta}$.
$\frac{1}{|x-a|^\alpha |x-b|^\beta} \sim \frac{1}{|x-a|^\alpha \cdot \underbrace{|a-b|^\beta}_{\text{const}}}$, сравним $I_2$ с интегралом $\int_{c_1}^{a} \frac{dx}{|x-a|^\alpha}$.
Условие сходимости $p = \alpha < 1$.

Аналогично получаем условия сходимости для остальных интегралов, т.е.:
3) $I_3$ сходится при $p = \alpha < 1$.
4) $I_4$ сходится при $p = \beta < 1$.
5) $I_5$ сходится при $p = \beta < 1$.
6) $I_6$ сходится при $p = \alpha + \beta > 1$.

Таким образом, несобственный интеграл $I$ сходится $\iff \alpha < 1, \, \beta < 1, \, \alpha + \beta > 1$.

:::tip[Пример]
$$
\int_{-\infty}^{+\infty} \frac{dx}{\sqrt[3]{(x-1)^2(x-2)^2}}.
$$
Здесь $\alpha = \frac{2}{3} < 1, \, \beta = \frac{2}{3} < 1, \, \alpha + \beta = \frac{4}{3} > 1 \implies \int_{-\infty}^{+\infty} \frac{dx}{\sqrt[3]{(x-1)^2(x-2)^2}}$ сходится.
:::
