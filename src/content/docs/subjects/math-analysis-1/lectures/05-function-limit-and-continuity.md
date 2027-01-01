---
title: "Лекция 5. Предел функции в точке. Непрерывность"
description: "Подробный конспект по математическому анализу (стр. 23–34)."
status: AI-draft
source: "Лекции по Математическому анализу (1 курс, 2022), стр. 23–34"
sidebar:
    order: 5
---

## 23. Предел функции в точке

:::note[Определение]
Пусть функция $f(x)$ определена в некоторой окрестности точки $x_0$, за исключением, быть может, самой точки $x_0$. Число $A$ называется **пределом функции в точке $x_0$**, если для $\forall \varepsilon > 0$ $\exists \delta(\varepsilon) > 0$ такое, что для всех $x$, для которых $0 < |x - x_0| < \delta$, выполняется неравенство $|f(x) - A| < \varepsilon$.
:::

Обозначения:
$$\lim_{x \to x_0} f(x) = A; \quad f(x) \to A, \ x \to x_0; \quad f(x) \xrightarrow{x \to x_0} A.$$

Неравенство $0 < |x - x_0| < \delta$ определяет проколотую $\delta$-окрестность точки $x_0$ — $\dot{O}_\delta(x_0)$, а неравенство $|f(x) - A| < \varepsilon$ определяет $\varepsilon$-окрестность точки $A$ — $O_\varepsilon(A)$. Поэтому:
$$\lim_{x \to x_0} f(x) = A \iff \forall \varepsilon > 0 \ \exists \delta(\varepsilon) > 0 \quad \forall x \in \dot{O}_\delta(x_0) \implies f(x) \in O_\varepsilon(A).$$

Геометрически это можно проиллюстрировать следующим образом: для произвольного $\varepsilon > 0$ можно найти такое $\delta > 0$, что все точки $(x; f(x))$ графика функции $y = f(x)$ при $x \in \dot{O}_\delta(x_0)$ будут лежать внутри полосы $A - \varepsilon < y < A + \varepsilon$.

Опишем, как, пользуясь геометрическими соображениями, по $\forall \varepsilon > 0$ найти число $\delta(\varepsilon)$:
Пусть $\forall \varepsilon > 0$. Отметим точки с ординатами $A - \varepsilon, \ A, \ A + \varepsilon$. Проведем прямые $y = A - \varepsilon, \ y = A + \varepsilon$. В полосе $$ лежит все те точки графика функции $y = f(x)$, которые удовлетворяют неравенству $|f(x) - A| < \varepsilon$. Отметим на оси $Ox$ точку $x_0$. На оси $Ox$ найдем все точки около точки $x_0$ ($x \neq x_0$), для которых точки графика $(x; f(x))$ лежат в полосе $A - \varepsilon < y < A + \varepsilon$. Это будет интервал $(\alpha; \beta)$. Длину меньшего из интервалов $(\alpha; x_0)$ и $(x_0; \beta)$ обозначим через $\delta$. Тогда ясно, что для всех $x$, удовлетворяющих условию $x_0 - \delta < x < x_0 + \delta \ (x \neq x_0)$, будет справедливо неравенство $A - \varepsilon < f(x) < A + \varepsilon$.

Ясно, что в качестве $\delta$ можно взять любое положительное число меньше найденного.

Существование предела функции в точке $x_0$ не связано с существованием, а также значением функции в этой точке $\lim_{x \to x_0} f(x) = A$. Возможны следующие случаи:
1. Функция $f(x)$ не определена в точке $x_0$.
2. Функция $f(x)$ определена в точке $x_0$ и $f(x_0) = A$.
3. Функция $f(x)$ определена в точке $x_0$ и $f(x_0) \neq A$.

---

## 24. Бесконечные пределы в конечной точке

Пусть функция $y = f(x)$ определена в проколотой окрестности точки $x_0$: $x \in \dot{O}_\delta(x_0)$.

:::note[Определение 1]
$$\lim_{x \to x_0} f(x) = +\infty \iff \forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x: \ 0 < |x - x_0| < \delta \implies f(x) > \varepsilon.$$
:::

:::note[Определение 2]
$$\lim_{x \to x_0} f(x) = +\infty \iff \forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in \dot{O}_\delta(x_0) \implies f(x) \in O_\varepsilon(+\infty).$$
:::

:::tip[Пример]
Доказать, что $\lim_{x \to 0} \frac{1}{x^2} = +\infty$.

<details>
<summary>Доказательство</summary>

Имеем: $\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x: \ 0 < |x| < \delta \implies \frac{1}{x^2} > \varepsilon$.
Из последнего неравенства находим: $|x| < \frac{1}{\sqrt{\varepsilon}}$. Получаем:
$$\forall \varepsilon > 0 \ \exists \delta = \frac{1}{\sqrt{\varepsilon}} \quad \forall x: \ 0 < |x| < \delta \implies \frac{1}{x^2} > \varepsilon. \ \blacksquare$$

</details>
:::

:::note[Определение 3]
$$\lim_{x \to x_0} f(x) = -\infty \iff \forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x: \ 0 < |x - x_0| < \delta \implies f(x) < -\varepsilon \quad (\forall x \in \dot{O}_\delta(x_0) \implies f(x) \in O_\varepsilon(-\infty)).$$
:::

---

## 25. Конечные пределы при $x \to \pm\infty$

:::note[Определение]
$$\lim_{x \to +\infty} f(x) = A$$
1. $\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x: \ x > \delta \implies |f(x) - A| < \varepsilon$.
2. $\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in O_\delta(+\infty) \implies f(x) \in O_\varepsilon(A)$.
:::

Аналогично для $x \to -\infty$:
$$\lim_{x \to -\infty} f(x) = A$$
1. $\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x: \ x < -\delta \implies |f(x) - A| < \varepsilon$.
2. $\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in O_\delta(-\infty) \implies f(x) \in O_\varepsilon(A)$.

---

## 26. Бесконечные пределы при $x \to \pm\infty$

$$
\lim_{x \to \pm\infty} f(x) = \pm\infty \iff \begin{cases}
a) \ \lim_{x \to +\infty} f(x) = +\infty \\
b) \ \lim_{x \to +\infty} f(x) = -\infty \\
c) \ \lim_{x \to -\infty} f(x) = +\infty \\
d) \ \lim_{x \to -\infty} f(x) = -\infty
\end{cases}
$$

Например, для случая а) ($\lim_{x \to +\infty} f(x) = +\infty$):
$$\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x > \delta \implies f(x) > \varepsilon \quad \text{или} \quad \forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in O_\delta(+\infty) \implies f(x) \in O_\varepsilon(+\infty).$$

---

## 27. Единственность предела функции

:::note[Теорема]
Если $\lim_{x \to x_0} f(x) = A$, то он единственен.
:::

<details>
<summary>Доказательство</summary>

Предположим противное. Пусть существуют два предела: $\lim_{x \to x_0} f(x) = A$ и $\lim_{x \to x_0} f(x) = B$, причем $B > A$.
Выберем $\varepsilon = \frac{B - A}{2} > 0$, тогда:
1. $\exists \delta_1 > 0 \quad \forall x \in \dot{O}_{\delta_1}(x_0) \implies f(x) \in O_\varepsilon(A)$;
2. $\exists \delta_2 > 0 \quad \forall x \in \dot{O}_{\delta_2}(x_0) \implies f(x) \in O_\varepsilon(B)$.

Поскольку $\varepsilon = \frac{B - A}{2}$, то $O_\varepsilon(A) \cap O_\varepsilon(B) = \varnothing$. Выберем $\delta = \min(\delta_1, \delta_2)$, тогда для $\forall x \in \dot{O}_\delta(x_0)$ одновременно выполняется $f(x) \in O_\varepsilon(A)$ и $f(x) \in O_\varepsilon(B)$, но $O_\varepsilon(A) \cap O_\varepsilon(B) = \varnothing$ — невозможно, т.к. окрестности не пересекаются. Противоречие. $\blacksquare$

</details>

---

## 28. Локальная ограниченность функции, имеющей предел

:::note[Теорема]
Если $\lim_{x \to x_0} f(x) = A$, то найдется проколотая окрестность точки $x_0$, в которой $f(x)$ ограничена.
:::

<details>
<summary>Доказательство</summary>

$$\lim_{x \to x_0} f(x) = A \iff \forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in \dot{O}_\delta(x_0) \implies f(x) \in O_\varepsilon(A).$$
$f(x) \in O_\varepsilon(A) \iff |f(x) - A| < \varepsilon \implies -\varepsilon < f(x) - A < \varepsilon \implies A - \varepsilon < f(x) < A + \varepsilon$, т.е. $f(x)$ ограничена в $\dot{O}_\delta(x_0)$. $\blacksquare$

</details>

:::note[Примечания]
1. Речь идет лишь о локальной ограниченности, т.к. мы доказали ограниченность $f(x)$ в $\dot{O}_\delta(x_0)$.
2. Теорема, обратная к доказанной, неверна.
:::

:::tip[Пример]
$f(x) = \text{sgn}\, x = \begin{cases} 1, & x > 0 \\ 0, & x = 0 \\ -1, & x < 0 \end{cases}$.
$|\text{sgn}\, x| \le 1$ — функция ограниченная, но предел в точке $x_0 = 0$ не существует.
:::

---

## 29. Бесконечно малая функция

:::note[Определение]
$\alpha(x)$ называется **бесконечно малой при $x \to x_0$**, если $\lim_{x \to x_0} \alpha(x) = 0$.
:::

:::note[Теорема 1]
Пусть $\alpha(x)$ и $\beta(x)$ — бесконечно малые при $x \to x_0$. Тогда $(\alpha(x) \pm \beta(x))$ — бесконечно малая при $x \to x_0$.
:::

<details>
<summary>Доказательство</summary>

Функции $\alpha(x), \beta(x)$ — бесконечно малые при $x \to x_0$. Т.е.
$$\lim_{x \to x_0} \alpha(x) = 0 \implies \forall \varepsilon > 0 \ \exists \delta_1 > 0 \quad \forall x \in \dot{O}_{\delta_1}(x_0) \implies |\alpha(x)| < \frac{\varepsilon}{2} \quad (1);$$
$$\lim_{x \to x_0} \beta(x) = 0 \implies \forall \varepsilon > 0 \ \exists \delta_2 > 0 \quad \forall x \in \dot{O}_{\delta_2}(x_0) \implies |\beta(x)| < \frac{\varepsilon}{2} \quad (2).$$
Выберем $\delta = \min(\delta_1, \delta_2)$, тогда для $\forall x \in \dot{O}_\delta(x_0)$ неравенства (1) и (2) выполняются одновременно:
$$\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in \dot{O}_\delta(x_0) \implies |\alpha(x) \pm \beta(x)| \le |\alpha(x)| + |\beta(x)| < \frac{\varepsilon}{2} + \frac{\varepsilon}{2} = \varepsilon,$$
т.е. $(\alpha(x) \pm \beta(x))$ — бесконечно малая при $x \to x_0$. $\blacksquare$

</details>

:::note[Теорема 2]
Пусть $f(x)$ ограничена в $\dot{O}_{\delta_0}(x_0)$, а $\alpha(x)$ — бесконечно малая при $x \to x_0$. Тогда $f(x) \cdot \alpha(x)$ — бесконечно малая функция при $x \to x_0$.
:::

<details>
<summary>Доказательство</summary>

$f(x)$ ограничена в $\dot{O}_{\delta_0}(x_0)$, т.е. $\exists C > 0 \quad \forall x \in \dot{O}_{\delta_0}(x_0) \implies |f(x)| \le C \quad (1)$.
По условию $\lim_{x \to x_0} \alpha(x) = 0$. Возьмем $\forall \varepsilon > 0$ и положим $\varepsilon_1 = \frac{\varepsilon}{C}$. Тогда $\exists \delta_1 > 0$ такое, что $\forall x \in \dot{O}_{\delta_1}(x_0) \implies |\alpha(x)| < \frac{\varepsilon}{C} \quad (2)$.
Выберем $\delta = \min(\delta_0, \delta_1)$, тогда для $\forall x \in \dot{O}_\delta(x_0)$ оба неравенства (1) и (2) выполняются одновременно:
$$\forall x \in \dot{O}_\delta(x_0) \implies |f(x) \cdot \alpha(x)| = |f(x)| \cdot |\alpha(x)| < C \cdot \frac{\varepsilon}{C} = \varepsilon.$$
Следовательно, функция $f(x) \cdot \alpha(x)$ — бесконечно малая при $x \to x_0$. $\blacksquare$

</details>

:::note[Теорема 3]
$\lim_{x \to x_0} f(x) = A \iff (f(x) - A)$ — бесконечно малая функция при $x \to x_0$.
:::

---

## 30. Арифметические действия с пределами

:::note[Теорема 1 (о пределе суммы)]
Если существуют $\lim_{x \to x_0} f(x) = a$ и $\lim_{x \to x_0} g(x) = b$, то существует $\lim_{x \to x_0} (f(x) + g(x)) = a + b$.
:::

<details>
<summary>Доказательство</summary>

$$\lim_{x \to x_0} f(x) = a \iff \alpha(x) = f(x) - a \text{ — б.м. при } x \to x_0 \implies f(x) = \alpha(x) + a;$$
$$\lim_{x \to x_0} g(x) = b \iff \beta(x) = g(x) - b \text{ — б.м. при } x \to x_0 \implies g(x) = \beta(x) + b.$$
Тогда $f(x) + g(x) = \alpha(x) + a + \beta(x) + b$, и по теореме 1 из п. 29 $(f(x) + g(x)) - (a + b) = \alpha(x) + \beta(x)$ — б.м. при $x \to x_0$. Следовательно, $\exists \lim_{x \to x_0} (f(x) + g(x)) = a + b$. $\blacksquare$

</details>

:::note[Теорема 2 (о пределе произведения)]
Пусть существуют $\lim_{x \to x_0} f(x) = a$ и $\lim_{x \to x_0} g(x) = b$, тогда существует $\lim_{x \to x_0} (f(x) \cdot g(x)) = a \cdot b$.
:::

<details>
<summary>Доказательство</summary>

$$f(x) \cdot g(x) = (\alpha(x) + a)(\beta(x) + b) = \underbrace{\alpha(x)\beta(x) + a\beta(x) + b\alpha(x)}_{\gamma(x)} + a \cdot b,$$
где $\gamma(x)$ — бесконечно мала при $x \to x_0$. Тогда $f(x)g(x) - ab = \gamma(x)$ — б.м., т.е. $\exists \lim_{x \to x_0} (f(x)g(x)) = ab$. $\blacksquare$

</details>

:::note[Теорема 3 (о пределе частного)]
Если существуют $\lim_{x \to x_0} f(x) = a$, $\lim_{x \to x_0} g(x) = b$ и $b \neq 0$, то существует $\lim_{x \to x_0} \frac{f(x)}{g(x)} = \frac{a}{b}$.
:::

---

## 31. Бесконечно большие и бесконечно малые функции

:::note[Определение]
Пусть функция $f(x)$ определена в $\dot{O}(x_0)$. $f(x)$ называется **бесконечно большой при $x \to x_0$**, если $\lim_{x \to x_0} |f(x)| = +\infty$.
:::

:::note[Теорема 1]
Пусть $\alpha(x)$ — бесконечно малая функция при $x \to x_0$, причем $\alpha(x) \neq 0$ при $\forall x \in \dot{O}_{\delta_0}(x_0)$. Тогда $\frac{1}{\alpha(x)}$ — бесконечно большая функция ($x \to x_0$).
:::

:::note[Теорема 2]
Пусть $g(x)$ — бесконечно большая функция при $x \to x_0$. Тогда $\frac{1}{g(x)}$ — бесконечно малая функция при $x \to x_0$.
:::

---

## 32. Непрерывные функции

Пусть функция $f(x)$ определена в $O(a)$.

:::note[Определение 1]
Функция $f(x)$ непрерывна в точке $a$, если $\lim_{x \to a} f(x) = f(a)$.
:::

Объединяя определение предела и значение в точке, получаем эквивалентные определения:

:::note[Определение 2]
$$\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x: \ |x - a| < \delta \implies |f(x) - f(a)| < \varepsilon.$$
:::

:::note[Определение 3]
$$\forall \varepsilon > 0 \ \exists \delta > 0 \quad \forall x \in O_\delta(a) \implies f(x) \in O_\varepsilon(f(a)).$$
:::

:::note[Определение 4]
Пусть $x \in O(a)$. Обозначим приращение аргумента $\Delta x = x - a$, а приращение функции $\Delta y = f(x) - f(a)$. Функция $f(x)$ непрерывна в точке $a$, если $\lim_{\Delta x \to 0} \Delta y = 0$.
:::

:::note[Теорема]
Если $f(x)$ и $g(x)$ непрерывны в точке $x_0$, то их сумма и произведение также непрерывны в точке $x_0$; если $g(x_0) \neq 0$, то и частное этих функций непрерывно в точке $x_0$.
:::

:::tip[Примеры]
1. $f(x) = C = \text{const}$ непрерывна в $\forall x_0 \in \mathbb{R}$.
2. $f(x) = x$ непрерывна в $\forall x_0 \in \mathbb{R}$, т.к. $\Delta y = \Delta x \implies \Delta y \to 0$ при $\Delta x \to 0$.
3. Произвольный многочлен $P_n(x)$ непрерывен в $\forall x_0 \in \mathbb{R}$.
4. Рациональная функция $\frac{P(x)}{Q(x)}$ непрерывна во всех точках $x_0$, где $Q(x_0) \neq 0$.
:::

:::note[Лемма]
Для $\forall x \in \mathbb{R}$ выполняется $|\sin x| \le |x|$.
:::

Утверждения: функции $y = \sin x, \ y = \cos x$ непрерывны на всей числовой оси. Функции $y = \operatorname{tg} x, \ y = \operatorname{ctg} x$ непрерывны во всех точках области их определения.

---

## 33. Односторонние пределы

:::note[Определение]
Пусть $f(x)$ определена в правой проколотой полуокрестности точки $x_0$. Число $A$ называется **пределом функции справа в точке $x_0$**, если $\forall \varepsilon > 0 \ \exists \delta > 0$ такое, что для $\forall x: \ x_0 < x < x_0 + \delta \implies |f(x) - A| < \varepsilon$.
Обозначение: $\lim_{x \to x_0 + 0} f(x) = A$.
:::

Аналогично определяется предел слева: $\lim_{x \to x_0 - 0} f(x) = A$.

:::note[Теорема]
Пусть $f(x)$ определена в некоторой проколотой окрестности точки $x_0$. Тогда $f(x)$ имеет в точке $x_0$ предел тогда и только тогда, когда существуют равные между собой односторонние пределы:
$$\lim_{x \to x_0} f(x) = A \iff \lim_{x \to x_0 - 0} f(x) = \lim_{x \to x_0 + 0} f(x) = A.$$
:::

---

## 34. Классификация точек разрыва

:::note[Определение]
Пусть функция $f(x)$ определена в $\dot{O}(a)$. Точка $a$ называется **точкой разрыва функции $f(x)$**, если $f(x)$ не является непрерывной в этой точке.
:::

### I. Точки разрыва 1-го рода
Точка $a$ называется **точкой разрыва 1-го рода**, если существуют конечные односторонние пределы $f(a - 0)$ и $f(a + 0)$.
- **Устранимый разрыв:** если $f(a - 0) = f(a + 0) \neq f(a)$ (или функция не определена в точке). Разрыв устраняется переопределением функции в точке $a$.
- **Точка скачка:** если $f(a - 0) \neq f(a + 0)$. Разность $f(a + 0) - f(a - 0)$ называется величиной скачка.

### II. Точки разрыва 2-го рода
Точка $a$ называется **точкой разрыва 2-го рода**, если не существует или бесконечен хотя бы один из односторонних пределов.

---

## 35. Символы $o(f), \ O(f)$, эквивалентность

:::note[Определение]
Говорят, что $f(x) = o(g(x))$ при $x \to a$, если $f(x) = \alpha(x) \cdot g(x)$, где $\alpha(x)$ — бесконечно малая при $x \to a$.
:::

:::note[Определение]
Говорят, что $f(x) = O(g(x))$ при $x \to a$, если $f(x) = h(x) \cdot g(x)$, где $h(x)$ ограничена в окрестности точки $a$.
:::

:::note[Определение]
$f(x) \sim g(x)$ при $x \to x_0$, если $f(x) = u(x)g(x)$, где $\lim_{x \to x_0} u(x) = 1$.
:::

---

## 36. Точки разрыва монотонной функции

:::note[Теорема]
Пусть $f(x)$ определена и монотонна на $[a, b]$. Тогда все ее точки разрыва являются точками разрыва типа скачка.
:::

---

## 37. Точки разрыва рациональной функции (самостоятельно)

Рациональная функция $R(x) = \frac{P(x)}{Q(x)}$ непрерывна всюду, кроме точек, в которых $Q(x) = 0$. Характер разрыва в корне знаменателя определяется соотношением кратностей корней числителя и знаменателя.

---

## 38. Теоремы о пределе сложной функции

:::note[Теорема 1]
Пусть $f(x)$ определена в $\dot{O}(a)$ и $\lim_{x \to a} f(x) = B$. Пусть $g(y)$ непрерывна в точке $B$. Тогда:
$$\lim_{x \to a} g(f(x)) = g(B).$$
:::

---

## 39. Переход к пределу в неравенствах

:::note[Теорема]
Пусть $\lim_{x \to a} f(x) = B$, $\lim_{x \to a} g(x) = C$ и $B < C$. Тогда $\exists \delta > 0 \quad \forall x \in \dot{O}_\delta(a) \implies f(x) < g(x)$.
:::

---

## 40. Переход к пределу в двойном неравенстве

:::note[Теорема 1]
Пусть функции $f(x), g(x), h(x)$ определены в $\dot{O}_\delta(a)$ и в этой окрестности выполняется $f(x) \le g(x) \le h(x)$. Пусть $\lim_{x \to a} f(x) = \lim_{x \to a} h(x) = b$. Тогда $\exists \lim_{x \to a} g(x) = b$.
:::

:::note[Теорема 2]
$$\lim_{x \to 0} \frac{\sin x}{x} = 1.$$
:::

---

## 41. Лемма о вложенных отрезках

:::note[Лемма]
Пусть $\{[a_n, b_n]\}_{n=1}^\infty$ — последовательность отрезков, обладающих свойствами:
1) $[a_{n+1}, b_{n+1}] \subset [a_n, b_n]$;
2) $\lim_{n \to \infty} (b_n - a_n) = 0$.
Тогда существует единственная точка $\xi$, которая принадлежит всем отрезкам: $\xi \in [a_n, b_n], \ n = 1, 2, \dots$.
:::

---

## 42. Теорема Коши (о промежуточном значении непрерывной функции)

:::note[Теорема]
Пусть $f(x) \in C[a; b]$, $f(a) = A$, $f(b) = B$ и $A < B$. Тогда для $\forall C \in (A, B)$ $\exists \xi \in [a; b]$ такая, что $f(\xi) = C$.
:::

---

## 43. Варианты теоремы Коши

Возможны бесконечные пределы и промежутки. Непрерывная функция принимает все промежуточные значения между своими пределами.

---

## 44. Обратная функция

Пусть задана монотонная функция $y = f(x), \ x \in X, \ y = f(X)$. Если $x_1 \neq x_2 \implies f(x_1) \neq f(x_2)$, то существует обратная функция $x = g(y) = f^{-1}(y), \ y \in Y$.

---

## 45. График обратной функции (самостоятельно)

Графики прямой и обратной функций симметричны относительно прямой $y = x$.

---

## 46. Существование обратной функции

:::note[Теорема]
Пусть $f(x)$ строго монотонна и непрерывна на $[a; b]$. Тогда на $[A; B]$ (где $A = f(a), B = f(b)$) существует обратная функция $f^{-1}(y)$.
:::

---

## 47. Непрерывность обратной функции

Обратная к непрерывной монотонной функции также является монотонной и непрерывной.

---

## 48. Основные элементарные функции

Основными элементарными функциями являются: $\text{const}, \ x^\alpha, \ a^x, \ \log_a x, \ \sin x, \ \cos x, \ \operatorname{tg} x, \ \operatorname{ctg} x, \ \arcsin x, \ \arccos x, \ \operatorname{arctg} x, \ \operatorname{arcctg} x$. Все они непрерывны в областях своего определения.

---

## 49. Элементарные функции

Функции, полученные из основных элементарных с помощью конечного числа арифметических операций и суперпозиций, называются **элементарными**. Элементарные функции непрерывны в каждой точке своей области определения.

---

## 50. Ещё раз о числе $e$

$$\lim_{x \to +\infty} \left(1 + \frac{1}{x}\right)^x = e, \quad \lim_{x \to -\infty} \left(1 + \frac{1}{x}\right)^x = e, \quad \lim_{x \to 0} (1 + x)^{\frac{1}{x}} = e.$$

---

## 51. Гиперболические функции

- **Гиперболический синус:** $\operatorname{sh} x = \frac{e^x - e^{-x}}{2}$.
- **Гиперболический косинус:** $\operatorname{ch} x = \frac{e^x + e^{-x}}{2}$.
- **Гиперболический тангенс:** $\operatorname{th} x = \frac{\operatorname{sh} x}{\operatorname{ch} x}$.
- **Гиперболический котангенс:** $\operatorname{cth} x = \frac{\operatorname{ch} x}{\operatorname{sh} x}$.

---

## 52. Таблица эквивалентных бесконечно малых (при $x \to 0$)

- $\sin x \sim x$
- $\operatorname{tg} x \sim x$
- $\ln(1 + x) \sim x$
- $e^x - 1 \sim x$
- $1 - \cos x \sim \frac{x^2}{2}$
- $\operatorname{arctg} x \sim x$
- $a^x - 1 \sim x \ln a$
- $(1 + x)^\alpha - 1 \sim \alpha x$
- $\operatorname{sh} x \sim x$
- $\operatorname{th} x \sim x$
- $\arcsin x \sim x$
- $\operatorname{ch} x - 1 \sim \frac{x^2}{2}$

---

## 53. Типы неопределенностей (самостоятельно)

Основные типы неопределенностей:
$$\left[\frac{0}{0}\right], \ \left[\frac{\infty}{\infty}\right], \ [0 \cdot \infty], \ [\infty - \infty], \ [1^\infty], \ [0^0], \ [\infty^0].$$

---

## 54. Лемма Больцано-Вейерштрасса

Всякая ограниченная последовательность содержит сходящуюся подпоследовательность.

---
file_name: patch-023-function-limit-and-continuity.md
topic_title: Предел функции в точке. Непрерывность
lines: 350
