---
title: "Лекция 21. Неопределенный интеграл и его свойства"
description: "Подробный конспект по математическому анализу (стр. 137–143)."
status: AI-draft
source: "Лекции по Математическому анализу (1 курс, 2022), стр. 137–143"
sidebar:
    order: 21
---

Глава 4. НЕОПРЕДЕЛЕННЫЙ ИНТЕГРАЛ

## 106. Определение неопределенного интеграла

:::note[Определение (первообразной)]
Пусть $f(x)$ задана на $\langle a; b \rangle$, пусть $\exists F(x), x \in \langle a; b \rangle$, такая, что $F'(x) = f(x)$. Тогда $F(x)$ называется первообразной функции $f(x)$.
:::

Пример. $f(x) = \cos x$, $x \in \mathbb{R}$.
$F_1(x) = \sin x$ — первообразная, $F_2(x) = \sin x + 1$ — первообразная.
$\implies$ Первообразная определяется не единственным образом.

:::note[Определение (неопределенного интеграла)]
Пусть $f(x)$ определена на $\langle a; b \rangle$ и имеет на нем первообразную. Множество всех первообразных функции $f(x)$ на $\langle a; b \rangle$ называется неопределенным интегралом функции $f(x)$ и обозначается $\int f(x)dx$.
:::

**Теорема.** Пусть $f(x) \in C(\langle a; b \rangle) \implies$ существует первообразная (доказательство позже).

**Теорема (об общем виде первообразной).** Пусть $f(x)$ имеет на $\langle a; b \rangle$ первообразную $F(x)$. Тогда
$$\int f(x)dx = F(x) + C, \quad \forall C \in \mathbb{R} \quad (*)$$

*(Пояснение к $(*)$ — это не равенство двух функций, а совпадение двух множеств функций.)*

<details>
<summary>Доказательство</summary>

Нужно проверить, что левое множество входит в правое, а правое — в левое.

1. Правое входит в левое. $F_1(x)$ принадлежит правой части, т.е. $F_1(x) = F(x) + C_1 \implies F_1'(x) = F'(x) + 0 = f(x) \implies F_1(x)$ — первообразная функции $f(x) \implies F_1(x)$ входит в левую часть.
2. Левое входит в правое. Пусть $F_1(x)$ принадлежит левой части $\implies F_1'(x) = f(x)$. Рассмотрим $G(x) = F_1(x) - F(x)$.
$G'(x) = F_1'(x) - F'(x) = f(x) - f(x) = 0 \quad \forall x \in \langle a; b \rangle$. Применим к $G(x)$ теорему Лагранжа: $G(x_1) - G(x_2) = G'(\xi)(x_1 - x_2) = 0 \implies \forall x_1, x_2 \in \langle a; b \rangle \quad G(x_1) = G(x_2) \implies G(x) = \text{const} = C_1 \implies F_1(x) = F(x) + C_1$ принадлежит правой части.

</details>

---

## 107. Таблица неопределенных интегралов

| $f(x)$ | $F(x)$ | Область определения $X$ |
| :--- | :--- | :--- |
| $x^n$ | $\frac{x^{n+1}}{n+1}$ | $n \in \mathbb{N}, \quad X = \mathbb{R}$ |
| $x^\alpha$ | $\frac{x^{\alpha+1}}{\alpha+1}$ | $\alpha \in \mathbb{R}, \alpha \neq -1, \quad X$ зависит от $\alpha$ |
| $\frac{1}{x}$ | $\ln|x|$ | $x \neq 0$ |
| $e^x$ | $e^x$ | $X = \mathbb{R}$ |
| $a^x$ | $\frac{a^x}{\ln a}$ | $a > 0, a \neq 1, \quad X = \mathbb{R}$ |
| $\sin x$ | $-\cos x$ | $X = \mathbb{R}$ |
| $\cos x$ | $\sin x$ | $X = \mathbb{R}$ |
| $\frac{1}{\cos^2 x}$ | $\operatorname{tg} x$ | $x \neq \frac{\pi}{2} + \pi n, \quad n \in \mathbb{Z}$ |
| $\frac{1}{\sin^2 x}$ | $-\operatorname{ctg} x$ | $x \neq \pi n, \quad n \in \mathbb{Z}$ |
| $\frac{1}{\sqrt{1 - x^2}}$ | $\arcsin x$ | $|x| < 1$ |
| $\frac{1}{\sqrt{a^2 - x^2}}$ | $\arcsin \frac{x}{a}$ | $a > 0, \quad |x| < a$ |
| $\frac{1}{1 + x^2}$ | $\operatorname{arctg} x$ | $X = \mathbb{R}$ |
| $\frac{1}{a^2 + x^2}$ | $\frac{1}{a}\operatorname{arctg}\frac{x}{a}$ | $a \neq 0, \quad X = \mathbb{R}$ |
| $\operatorname{sh} x$ | $\operatorname{ch} x$ | $X = \mathbb{R}$ |
| $\operatorname{ch} x$ | $\operatorname{sh} x$ | $X = \mathbb{R}$ |
| $\frac{1}{\sqrt{x^2 + c}}$ | $\ln|x + \sqrt{x^2 + c}|$ | $c \neq 0$. При $c > 0: x \in \mathbb{R}$. При $c < 0: |x| > \sqrt{-c}$ |
| $\frac{1}{a^2 - x^2}$ | $\frac{1}{2a}\ln\left|\frac{a + x}{a - x}\right|$ | $a \neq 0, \quad |a| \neq |x|$ |

### Пояснения к таблице неопределенных интегралов
1) $x > 0, (\ln x)' = \frac{1}{x}$;  
   $x < 0, (\ln|x|)' = (\ln(-x))' = \frac{1}{-x} \cdot (-1) = \frac{1}{x}$.
2) $\left(\arcsin \frac{x}{a}\right)' = \frac{1}{\sqrt{1 - \frac{x^2}{a^2}}} \cdot \frac{1}{a} = \frac{1}{\sqrt{a^2 - x^2}}$.

---

## 108. Свойство линейности неопределенных интегралов

**Теорема (свойство линейности интегралов).** Пусть $f$ и $g \in C\langle a,b \rangle$. Тогда
$$\int [\alpha f(x) + \beta g(x)]dx = \alpha \int f(x)dx + \beta \int g(x)dx$$
где $\alpha$ и $\beta$ — константы, $\alpha^2 + \beta^2 \neq 0$.

<details>
<summary>Доказательство</summary>

Отметим, что записанное равенство — совпадение двух множеств. Пусть $f$ имеет первообразную $F$, а $g$ — первообразную $G$.

Найдем первообразную для $\alpha f(x) + \beta g(x)$. Возьмем ее в виде $\alpha F(x) + \beta G(x)$. Тогда $[\alpha F(x) + \beta G(x)]' = \alpha F'(x) + \beta G'(x) = \alpha f(x) + \beta g(x) \implies \alpha F(x) + \beta G(x)$ — первообразная для $\alpha f(x) + \beta g(x)$.

И левая часть равна $\alpha F(x) + \beta G(x) + C, \quad \forall C \in \mathbb{R}$.

Найдем правую часть. Правая часть равна $\alpha(F(x) + C_1) + \beta(G(x) + C_2) = \alpha F(x) + \beta G(x) + (\alpha C_1 + \beta C_2)$.
Где $C_1, C_2 \in \mathbb{R}$ — произвольные постоянные $\implies \alpha C_1 + \beta C_2$ пробегает все действительные числа, т.е. Пр.ч. $= \alpha F(x) + \beta G(x) + C, \forall C$. Лв.ч. = Пр.ч. ●

</details>

Пример.
$$\int \left(3\sin x - \frac{1}{2}x^3 + \frac{4}{x} - e^x\right)dx = 3\int \sin xdx - \frac{1}{2}\int x^3dx + 4\int \frac{dx}{x} - \int e^xdx = -3\cos x - \frac{1}{2}\frac{x^4}{4} + 4\ln|x| - e^x + C, \quad \forall C \in \mathbb{R}, \quad x \neq 0.$$

### Термины и обозначения
1. $\int f(x)dx$: $f$ — подынтегральная функция, $f(x)dx$ — подынтегральное выражение.
2. Вычислить интеграл = найти интеграл = взять интеграл.
3. $\left.F(x)\right|_{x=a}$ — знак подстановки: $\left.F(x)\right|_{x=a} = F(a)$.

---

## 109. Замена переменной в неопределенном интеграле

**Теорема (о замене переменной под знаком неопределенного интеграла).** Пусть функция $x = \varphi(t)$ задана и дифференцируема при $t \in [\alpha, \beta]$. Обозначим $m = \min_{t \in [\alpha,\beta]} \varphi(t), \quad M = \max_{t \in [\alpha,\beta]} \varphi(t)$. Пусть, кроме того, задана $f(x), x \in [m, M]$ и $f(x) \in C[m, M]$. Тогда
$$\left.\int f(x)dx\right|_{x=\varphi(t)} = \int f(\varphi(t))\varphi'(t)dt \quad (*)$$

<details>
<summary>Доказательство</summary>

Множество значений $\varphi(t)$ есть $[m, M]$. Из свойства непрерывности следует, что $f(\varphi(t))$ определена и непрерывна на $[\alpha, \beta]$, т.е. $f(\varphi(t)) \in C[\alpha, \beta]$.

Проверим $(*)$. Пусть $F(x)$ — первообразная $f(x)$. Тогда
$$\text{Левая часть } (*) = \left. (F(x) + C)\right|_{x=\varphi(t)} = F(\varphi(t)) + C.$$
Рассмотрим правую часть $(*)$. Проверим, что $F(\varphi(t))$ — первообразная для $g(t) = f(\varphi(t))\varphi'(t)$. Продифференцируем:
$$[F(\varphi(t))]' = F'(\varphi(t))\varphi'(t) = f(\varphi(t))\varphi'(t) = g(t).$$
Следовательно, Правая часть $(*)$ равно $F(\varphi(t)) + C$. ●

</details>

Пример.
$$\int \sin \frac{x}{2} dx = \left|\begin{array}{l} x = 2t \\ dx = 2dt \end{array}\right| = \int \sin t \cdot 2dt = -2\cos t + C = -2\cos \frac{x}{2} + C.$$

Другая форма записи равенства $(*)$. Переменим обозначения: $t \to x, \, x \to u$. Тогда при выполнении условий теоремы:
$$\int f(\varphi(x))\varphi'(x)dx = \left.\int f(u)du\right|_{u=\varphi(x)}$$

Пример.
$$\int \sin^3 x \cdot \cos x dx = \left|\begin{array}{l} u = \sin x \\ du = \cos x dx \end{array}\right| = \int u^3 du = \frac{u^4}{4} + C = \frac{1}{4}\sin^4 x + C.$$

:::tip[Примечание]
$\cos x dx = d(\sin x)$. Этот метод называется подведением под знак дифференциала.
:::

Пример. $I = \int \frac{dx}{x \ln x}, \quad x > 0, \quad x \neq 1$.
$$\int \frac{dx}{x \ln x} = \int \frac{1}{\ln x} \frac{dx}{x} = \int \frac{1}{\ln x} d(\ln x) = \left|\begin{array}{l} u = \ln x \\ du = dx/x \end{array}\right| = \int \frac{du}{u} = \ln|u| + C = \ln|\ln x| + C.$$

:::note[Примечание]
В явном виде подстановку можно не делать.
:::

Пример. $I = \int \frac{dx}{\sqrt{x^2 + c}}, \quad c \neq 0$, если $c > 0$, то $x$ — любое, если $c < 0$, то $|x| > \sqrt{-c}$.

Воспользуемся подстановкой Эйлера:
$$\int \frac{dx}{\sqrt{x^2 + c}} = \left|\begin{array}{l} u = x + \sqrt{x^2 + c} \\ du = \left(1 + \frac{x}{\sqrt{x^2+c}}\right)dx = \frac{\sqrt{x^2+c}+x}{\sqrt{x^2+c}}dx = \frac{du}{\sqrt{x^2+c}} \end{array}\right| = \int \frac{du}{u} = \ln|u| + C = \ln\left|x + \sqrt{x^2 + c}\right| + C \text{ — длинный логарифм.}$$

Пример. $I = \int \frac{dx}{a^2 - x^2}, \quad a \neq 0, \quad |x| \neq |a|$.
$$\int \frac{dx}{a^2 - x^2} = \left|\begin{array}{l} \displaystyle u = \frac{a+x}{a-x} \\ \displaystyle du = \frac{(a-x)-(a+x)(-1)}{(a-x)^2}dx = \frac{2a}{(a-x)^2}dx = \frac{2a(a+x)}{(a-x)(a+x)(a-x)}dx = 2au \frac{dx}{a^2-x^2} \end{array}\right| = \frac{1}{2a}\int \frac{du}{u} = \frac{1}{2a}\ln|u| + C = \frac{1}{2a}\ln\left|\frac{a+x}{a-x}\right| + C.$$

---

## 110. Интегрирование по частям

**Теорема.** Пусть заданы $u = u(x)$ и $v = v(x), \quad x \in \langle a,b \rangle, \quad u, v \in C^1\langle a,b \rangle$. Тогда
$$\int u(x) \cdot v'(x) dx = u(x) \cdot v(x) - \int u'(x) \cdot v(x) dx \quad (**)$$

<details>
<summary>Доказательство</summary>

$[u(x) \cdot v(x)]' = u'(x) \cdot v(x) + u(x) \cdot v'(x)$.

Интегрируя обе части, получаем:
$$u(x) \cdot v(x) + C = \int [u(x) \cdot v(x)]' dx = \int u'(x) \cdot v(x) dx + \int u(x) \cdot v'(x) dx$$
Опуская константу $C$, т.к. она содержится под знаком интеграла, получим искомое равенство $(*^*)$. ●

</details>

Краткая запись $(*^*)$: т.к. $v'(x)dx = dv, \quad u'(x)dx = du$, то $(*^*)$ можно представить в виде:
$$\int u(x)dv = u(x) \cdot v(x) - \int v(x)du$$

Пример. $I = \int x^\alpha \ln x dx, \quad \alpha \neq -1, \quad x > 0$.
$$\int x^\alpha \ln x dx = \left|\begin{array}{l} u = \ln x, \quad du = \frac{1}{x}dx \\ dv = x^\alpha dx, \quad v = \frac{x^{\alpha+1}}{\alpha+1} \end{array}\right| = \frac{x^{\alpha+1}}{\alpha+1}\ln x - \int \frac{x^{\alpha+1}}{\alpha+1} \cdot \frac{1}{x} dx = \frac{x^{\alpha+1}}{\alpha+1}\ln x - \frac{1}{\alpha+1}\int x^\alpha dx = \frac{x^{\alpha+1}}{\alpha+1}\ln x - \frac{1}{(\alpha+1)^2}x^{\alpha+1} + C.$$

**Отметим:** при $\alpha = n \in \mathbb{N}$ этот метод позволяет вычислять интегралы вида $\int \underbrace{\ln x}_{u} \cdot \underbrace{P(x)dx}_{dv}$, где $P(x)$ — многочлен.

Пример 1. $I = \int x \cdot \sin x dx$
$$\int x \cdot \sin x dx = \left|\begin{array}{l} u = x, \quad du = dx \\ dv = \sin x dx, \quad v = -\cos x \end{array}\right| = -x\cos x - \int (-\cos x)dx = -x\cos x + \sin x + C$$

Пример 1а. $I = \int x^2 \cdot \sin x dx$
$$\int x^2 \cdot \sin x dx = \left|\begin{array}{l} u = x^2, \quad du = 2x dx \\ dv = \sin x dx, \quad v = -\cos x \end{array}\right| = -x^2 \cos x - \int (-\cos x)2x dx = -x^2 \cos x + 2\int x \cos x dx$$
Применяя интегрирование по частям для второго интеграла ($\begin{array}{l} u = x, du = dx \\ dv = \cos x dx, v = \sin x \end{array}$), получаем:
$$= -x^2 \cos x + 2\left[x \sin x - \int \sin x dx\right] = -x^2 \cos x + 2x \sin x + 2\cos x + C.$$

Аналогично вычисляются интегралы вида:
$\left.\begin{array}{l} \int x^n \sin \beta x dx \\ \int x^n \cos \beta x dx \end{array}\right\}$ — $n$-кратное интегрирование по частям.

Получаем метод вычисления интегралов вида $\left.\begin{array}{l} \int P(x)\sin \beta x dx \\ \int P(x)\cos \beta x dx \end{array}\right\}$, где $P(x)$ — многочлен.

Пример. $\int x e^{\alpha x} dx, \quad \alpha \neq 0$
$$\int x e^{\alpha x} dx = \left|\begin{array}{l} u = x, \quad du = dx \\ dv = e^{\alpha x}dx, \quad v = \frac{1}{\alpha}e^{\alpha x} \end{array}\right| = \frac{1}{\alpha}x e^{\alpha x} - \frac{1}{\alpha}\int e^{\alpha x} dx = \frac{1}{\alpha}x e^{\alpha x} - \frac{1}{\alpha^2}e^{\alpha x} + C.$$

Для интегралов вида $\int x^n e^{\alpha x} dx, \quad n \in \mathbb{N}$ используем $n$-кратное интегрирование по частям. Получаем метод вычисления интегралов вида $\int P(x)e^{\alpha x} dx$, где $P(x)$ — многочлен.

Пример (самостоятельно): $I_1 = \int e^{\alpha x}\sin \beta x dx, \quad I_2 = \int e^{\alpha x}\cos \beta x dx, \quad \alpha \neq 0, \beta \neq 0$.
$$I_1 = \int e^{\alpha x}\sin \beta x dx = \left|\begin{array}{l} u = e^{\alpha x}, \quad du = \alpha e^{\alpha x}dx \\ dv = \sin \beta x dx, \quad v = -\frac{1}{\beta}\cos \beta x \end{array}\right| = -\frac{1}{\beta}e^{\alpha x}\cos \beta x + \frac{\alpha}{\beta}\underbrace{\int e^{\alpha x}\cos \beta x dx}_{I_2}$$
$$I_2 = \int e^{\alpha x}\cos \beta x dx = \left|\begin{array}{l} u = e^{\alpha x}, \quad du = \alpha e^{\alpha x}dx \\ dv = \cos \beta x dx, \quad v = \frac{1}{\beta}\sin \beta x \end{array}\right| = \frac{1}{\beta}e^{\alpha x}\sin \beta x - \frac{\alpha}{\beta}\underbrace{\int e^{\alpha x}\sin \beta x dx}_{I_1}$$

Составляем систему двух уравнений с двумя неизвестными:
$$\left.\begin{array}{l} \displaystyle I_1 = -\frac{1}{\beta}e^{\alpha x}\cos \beta x + \frac{\alpha}{\beta}I_2 \\ \displaystyle I_2 = \frac{1}{\beta}e^{\alpha x}\sin \beta x - \frac{\alpha}{\beta}I_1 \end{array}\right\} \quad \text{или} \quad \left.\begin{array}{l} \displaystyle I_1 - \frac{\alpha}{\beta}I_2 = -\frac{1}{\beta}e^{\alpha x}\cos \beta x + C_1 \\ \displaystyle \frac{\alpha}{\beta}I_1 + I_2 = \frac{1}{\beta}e^{\alpha x}\sin \beta x + C_2 \end{array}\right\}$$

Умножаем второе равенство на $\frac{\alpha}{\beta}$ и складываем с первым:
$$\left(1 + \frac{\alpha^2}{\beta^2}\right)I_1 = -\frac{1}{\beta}e^{\alpha x}\cos \beta x + \frac{\alpha}{\beta^2}e^{\alpha x}\sin \beta x + \widetilde{C}_1$$
$$I_1 = \frac{\beta^2}{\alpha^2 + \beta^2}\left[-\frac{1}{\beta}e^{\alpha x}\cos \beta x + \frac{\alpha}{\beta^2}e^{\alpha x}\sin \beta x + \widetilde{C}_1\right] = \frac{1}{\alpha^2 + \beta^2}[-\beta e^{\alpha x}\cos \beta x + \alpha e^{\alpha x}\sin \beta x] + \widetilde{\widetilde{C}}_1.$$

Для получения выражения для $I_2$ умножаем первое равенство на $\frac{\alpha}{\beta}$ и вычитаем из второго:
$$I_2 = \frac{1}{\alpha^2 + \beta^2}[\beta e^{\alpha x}\sin \beta x + \alpha e^{\alpha x}\cos \beta x] + \widetilde{\widetilde{C}}_2.$$

 Задача. Вычислить интегралы: $\int \operatorname{tg} x dx, \quad \int \operatorname{ctg} x dx$.

---

## 111. Рациональные функции

:::note[Определение]
Рациональной функцией или рациональной дробью называется выражение 
$$R(x) = \frac{P(x)}{Q(x)} = \frac{a_0 + a_1 x + \dots + a_n x^n}{b_0 + b_1 x + \dots + b_m x^m}.$$
:::

**Как проинтегрировать рациональную функцию?**
А. $Q(x) \equiv 1$ (или $Q(x) = \text{const}$).
$$\int R(x)dx = \int (a_0 + a_1 x + \dots + a_n x^n)dx = a_0 x + a_1 \frac{x^2}{2} + \dots + a_n \frac{x^{n+1}}{n+1} + C.$$
Б. $Q(x) \neq \text{const}$. Ниже мы рассмотрим различные виды рациональных функций и способы их интегрирования.

---

## 112. Интегрирование простейших дробей

| Простейшие дроби: | $\frac{A}{x - a}$ — I тип |
| :--- | :--- |
| | $\frac{A}{(x - a)^m}$ — II тип ($m > 1$) |
| | $\frac{Mx + N}{x^2 + px + q}$ ($p^2 - 4q < 0$, нет корней знаменателя) — III тип |
| | $\frac{Mx + N}{(x^2 + px + q)^m}$ ($p^2 - 4q < 0$, нет корней), $m > 1$ — IV тип |

Проинтегрируем все типы дробей.

**I.** $\int \frac{A}{x - a} dx = A \int \frac{d(x-a)}{x-a} = \left|\begin{array}{l} u = x - a \\ du = dx \end{array}\right| = A \int \frac{du}{u} = A(\ln|u| + C) = A\ln|u| + C_1 = A\ln|x - a| + C_1, \quad x \neq a$.

**II.** $\int \frac{A}{(x - a)^m} dx = A \int \frac{d(x-a)}{(x - a)^m} = \left|\begin{array}{l} u = x - a \\ du = dx \end{array}\right| = A \int u^{-m} du = A \frac{u^{-m+1}}{-m+1} + C = A \frac{1}{-m+1}(x - a)^{-m+1} + C, \quad x \neq a, \quad m > 1$.

**III.** $\int \frac{Mx + N}{x^2 + px + q} dx$  
Производная знаменателя: $2x + p$. Преобразуем числитель:
$$Mx + N = M_1(2x + p) + N_1 \quad \text{где } M_1 = \frac{M}{2}, \, N_1 = N - Mp/2.$$
$$\int \frac{Mx + N}{x^2 + px + q} dx = \int \frac{M_1(2x + p) + N_1}{x^2 + px + q} dx = M_1 \underbrace{\int \frac{2x + p}{x^2 + px + q}dx}_{I} + N_1 \underbrace{\int \frac{dx}{x^2 + px + q}}_{J}$$
$$I = \int \frac{2x + p}{x^2 + px + q}dx = \int \frac{d(x^2 + px + q)}{x^2 + px + q} = \int \frac{du}{u} = \ln|u| + C = \ln|x^2 + px + q| + C,$$
где $x^2 + px + q > 0$, т.к. $p^2 - 4q < 0$ — нет корней.
$$J = \int \frac{dx}{x^2 + px + q} = \int \frac{dx}{\left(x + \frac{p}{2}\right)^2 + q - \frac{p^2}{4}}.$$
Поскольку $p^2 - 4q < 0$, то $q - \frac{p^2}{4} > 0$. Обозначим $b^2 = q - \frac{p^2}{4}$. Тогда
$$J = \int \frac{dx}{\left(x + \frac{p}{2}\right)^2 + b^2} = \left|\begin{array}{l} \displaystyle u = x + \frac{p}{2} \\ du = dx \end{array}\right| = \int \frac{du}{u^2 + b^2} = \frac{1}{b}\operatorname{arctg}\frac{u}{b} + C = \frac{1}{b}\operatorname{arctg}\frac{x + \frac{p}{2}}{b} + C.$$

Пример.
$$\int \frac{3x + 1}{x^2 + 2x + 2} dx = \frac{3}{2}\int \frac{(2x + 2) + (-3 + 1)}{x^2 + 2x + 2} dx = \frac{3}{2}\int \frac{2x + 2}{x^2 + 2x + 2} dx - 2\int \frac{dx}{x^2 + 2x + 2} = \frac{3}{2}\ln|x^2 + 2x + 2| - 2\operatorname{arctg}(x + 1) + C.$$

**IV. (самостоятельно)** $\int \frac{Mx + N}{(x^2 + px + q)^m} dx = \dots = M_1 I + N_1 J$, где рекуррентные соотношения аналогичны.

---

## 113. Теорема о разложении многочлена на множители

Разложение многочлена $Q(x) = b_0 + b_1 x + \dots + b_m x^m$ на сомножители.  
Пусть $x_1, x_2, x_3, \dots, x_m$ — корни многочлена $Q(x)$, тогда, если все корни действительные, то
$$Q(x) = b_m (x - x_1)(x - x_2)(x - x_3)\dots(x - x_m).$$

Среди корней могут быть совпадающие (кратные):
| кратные корни | $x_1$ | $x_2$ | $x_3$ | $\dots$ | $x_r$ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| кратность корней | $k_1$ | $k_2$ | $k_3$ | $\dots$ | $k_r$ |

при этом $k_i \ge 1$ и $k_1 + k_2 + k_3 + \dots + k_r = m$. Тогда
$$Q(x) = b_m (x - x_1)^{k_1} (x - x_2)^{k_2} (x - x_3)^{k_3} \dots (x - x_r)^{k_r}.$$

Если число действительных корней с учетом их кратностей меньше $m$, то
$$Q(x) = b_m (x - x_1)^{k_1} \dots (x - x_r)^{k_r} (x^2 + p_1 x + q_1)^{l_1} \dots (x^2 + p_s x + q_s)^{l_s},$$
где $k_1 + \dots + k_r < m$, квадратные трехчлены $(x^2 + p_1 x + q_1), \dots, (x^2 + p_s x + q_s)$ не имеют действительных корней, и $k_1 + \dots + k_r + 2l_1 + \dots + 2l_s = m$.

Пример. $x^3 + 1 = (x + 1)(x^2 - x + 1)$ *(корней нет)*.  
Пример. $x^6 + 2x^4 + x^2 = x^2(x^4 + 2x^2 + 1) = x^2(x^2 + 1)^2$.  
$x_1 = 0$ — корень кратности $2$ ($k_1 = 2$). $(x^2 + 1)^2$ — действительных корней нет, здесь $l_1 = 2$.

---

## 114. Разложение правильной рациональной дроби на простейшие

:::note[Определение]
Рациональная функция или рациональная дробь $\frac{P(x)}{Q(x)} = \frac{a_0 + a_1 x + \dots + a_n x^n}{b_0 + b_1 x + \dots + b_m x^m}$ называется правильной, если $\operatorname{deg} P < \operatorname{deg} Q$ ($n < m$).
:::

Пусть дана $R(x) = \frac{P(x)}{Q(x)}$ — правильная рациональная дробь, $\operatorname{deg} P < \operatorname{deg} Q$. Разложим знаменатель на сомножители:
$$Q(x) = b_m (x - x_1)^{k_1} \dots (x - x_r)^{k_r} (x^2 + p_1 x + q_1)^{l_1} \dots (x^2 + p_s x + q_s)^{l_s}$$
— неприводимые сомножители.

Тогда найдутся такие коэффициенты $A_1, A_2, \dots, A_{k_1}, \dots, M_1, N_1, M_2, N_2, \dots, M_{l_1}, N_{l_1}, \dots$, что
$$R(x) = \underbrace{\frac{A_1}{x - x_1} + \frac{A_2}{(x - x_1)^2} + \dots + \frac{A_{k_1}}{(x - x_1)^{k_1}}}_{\text{слагаемые, соответствующие } (x - x_1)^{k_1}} + \left\{\begin{array}{l} \text{слагаемые, соответствующие } \\ (x - x_2)^{k_2}, \dots, (x - x_r)^{k_r} \end{array}\right\} +$$
$$+\underbrace{\frac{M_1 x + N_1}{x^2 + p_1 x + q_1} + \frac{M_2 x + N_2}{(x^2 + p_1 x + q_1)^2} + \dots + \frac{M_{l_1} x + N_{l_1}}{(x^2 + p_1 x + q_1)^{l_1}}}_{\text{слагаемые, соответствующие } (x^2 + p_1 x + q_1)^{l_1}} + \left\{\begin{array}{l} \text{слагаемые, соответствующие } \\ (x^2 + p_2 x + q_2)^{l_2}, \dots, (x^2 + p_s x + q_s)^{l_s} \end{array}\right\}$$

В правой части стоят простейшие дроби, $x \neq x_1, x_2, x_3, \dots, x_r$.

Примеры. Написать вид разложения правильной дроби на простейшие дроби.
1. $\frac{1}{x^3 + 1} = \frac{1}{(x + 1)(x^2 - x + 1)} = \frac{A}{x + 1} + \frac{Mx + N}{x^2 - x + 1}$.
2. $\frac{2x + 3}{(x - 1)(x + 3)^3 (x^2 + 4x + 5)^2} = \frac{A}{x - 1} + \frac{B_1}{x + 3} + \frac{B_2}{(x + 3)^2} + \frac{B_3}{(x + 3)^3} + \frac{M_1 x + N_1}{x^2 + 4x + 5} + \frac{M_2 x + N_2}{(x^2 + 4x + 5)^2}$.

---

## 115. Методы отыскания неопределенных коэффициентов

Записываем равенство с буквенными коэффициентами (неопределенными):
$$\frac{P(x)}{Q(x)} = \frac{A}{x - x_1} + \dots$$
Затем приводим правую часть к (наименьшему!) общему знаменателю $= Q(x)$. Получаем: $\frac{P(x)}{Q(x)} = \frac{P_1(x)}{Q(x)} \implies P(x) = P_1(x)$ — это тождество, включая корни знаменателя. Т.к. это тождественное равенство двух многочленов, то:
1. Оно справедливо при любом $x = \widetilde{x}$ — в обе части равенства можем подставить любое конкретное числовое значение $x$.
2. У $P(x)$ и $P_1(x)$ совпадают коэффициенты при одинаковых степенях $x$. Приравнивая эти коэффициенты, получаем уравнения относительно неопределенных коэффициентов.

Комбинируя уравнения, полученные из 1) и 2), вычисляем неопределенные коэффициенты.

Пример. $\frac{1}{x^3 + 1} = \frac{A}{x + 1} + \frac{Mx + N}{x^2 - x + 1} \implies 1 = A(x^2 - x + 1) + (Mx + N)(x + 1)$.

**1 способ:**
- При $x = -1: \quad 1 = 3A \implies A = \frac{1}{3}$.
- При $x = 0: \quad 1 = A + N \implies N = 1 - \frac{1}{3} = \frac{2}{3}$ и т.д.

**2 способ:** приравниваем коэффициенты при одинаковых степенях $x$:
$$\begin{array}{l|ll} x^2: & 0 = A + M \\ x^1: & 0 = -A + M + N \\ x^0: & 1 = A + N \end{array}$$
Поскольку $A$ и $N$ уже найдены, используем только первое уравнение для определения $M$: $M = -\frac{1}{3}$.

Разложение имеет вид:
$$\frac{1}{x^3 + 1} = \frac{1}{3(x + 1)} + \frac{-x + 2}{3(x^2 - x + 1)}.$$

Рассмотрим интеграл от правильной рациональной дроби $\int \frac{P(x)}{Q(x)}dx, \quad \operatorname{deg}P < \operatorname{deg}Q$.  
Мы показали, что любая правильная рациональная дробь разлагается в сумму простейших дробей. Интеграл для каждой простейшей дроби — это элементарная функция $\implies$ первообразная для правильной рациональной дроби — элементарна.

---

## 116. Интеграл от рациональной функции общего вида

Неправильную рациональную дробь делением «уголком» можно представить в виде:
$$R(x) = \frac{P(x)}{Q(x)} = T(x) + \frac{P_1(x)}{Q(x)},$$
где $T(x)$ — многочлен (первообразная — многочлен), $\frac{P_1(x)}{Q(x)}$ — правильная рациональная дробь (первообразная — элементарная функция).

Итак, мы доказали теорему: для каждой рациональной функции $R(x)$ интеграл $\int R(x)dx$ берется в элементарных функциях: многочлены, логарифмы, арктангенсы.

Пример. $I = \int \frac{x^4}{x^3 + 1} dx$.
Выполним деление: $\frac{x^4}{x^3+1} = x - \frac{x}{x^3+1}$.
$$\int \frac{x^4}{x^3 + 1} dx = \int x dx - \int \frac{x}{x^3 + 1} dx = \frac{x^2}{2} - \left(\int \frac{A}{x + 1} dx + \int \frac{Mx + N}{x^2 - x + 1} dx\right) \quad \text{(самостоятельно)}.$$

---

## 117. Интегралы, сводящиеся к интегралам от рациональной функции

**(I) $\int R(e^{\alpha x})dx, \quad \alpha \neq 0$.**
$$\int R(e^{\alpha x})dx = \left|\begin{array}{l} \displaystyle u = e^{\alpha x} > 0 \\ \displaystyle x = \frac{1}{\alpha}\ln u \\ \displaystyle dx = \frac{du}{\alpha u} \end{array}\right| = \int R(u) \cdot \frac{1}{\alpha u} du = \int R_1(u)du,$$
где $R_1(u) = R(u) \cdot \frac{1}{\alpha u}$ — рациональная функция.

Пример. $\int \frac{e^x}{4 - e^{2x}} dx = \left|\begin{array}{l} u = e^x \\ du = e^x dx \end{array}\right| = \int \frac{du}{4 - u^2} = \frac{1}{4}\ln\left|\frac{2 + u}{2 - u}\right| + C = \frac{1}{4}\ln\left|\frac{2 + e^x}{2 - e^x}\right| + C$.

**(II) $\int R\left(x, \left(\frac{\alpha x + \beta}{\gamma x + \delta}\right)^{1/n}\right)dx$,**  
где $R$ — знак рациональной функции от двух аргументов $R(u,v) = \frac{P(u,v)}{Q(u,v)}$.
$\frac{\alpha x + \beta}{\gamma x + \delta}$ — дробно-линейная функция $\neq \text{const}, \quad \gamma^2 + \delta^2 \neq 0, \quad x \neq -\frac{\delta}{\gamma}, \quad n \in \mathbb{N}$.

Сделаем замену: $u = \left(\frac{\alpha x + \beta}{\gamma x + \delta}\right)^{1/n} \implies x = R_1(u), \quad dx = R_2(u)du \implies \int R_3(u)du$.

---

## 118. Интегрирование тригонометрических функций

**(I) $I = \int \sin^\alpha x \cdot \cos^\beta x dx$**

**а) $\beta \in \mathbb{N}, \quad \beta = 2k + 1, \quad \forall \alpha$**
$$\int \sin^\alpha x \cdot \cos^{2k+1} x dx = \int \sin^\alpha x \cdot \cos^{2k} x \cdot \underbrace{\cos x dx}_{d(\sin x)} = \int \sin^\alpha x \cdot (1 - \sin^2 x)^k d(\sin x) = \left|t = \sin x\right| = \int t^\alpha (1 - t^2)^k dt \quad \text{(многочлен)}.$$

**б) $\alpha \in \mathbb{N}, \quad \alpha = 2m + 1, \quad \forall \beta$** — аналогично пункту а).

**в) $\alpha, \beta \in \mathbb{N}, \quad \alpha = 2m, \quad \beta = 2k$**
$$\int \sin^{2m} x \cdot \cos^{2k} x dx = \int \left(\frac{1 - \cos 2x}{2}\right)^m \left(\frac{1 + \cos 2x}{2}\right)^k dx.$$
Степени уменьшатся, получится комбинация четных и нечетных степеней косинусов. Решаем по п. а) или б).

**(II) Универсальная тригонометрическая подстановка**  
Рассмотрим интеграл $\int R(\sin x, \cos x) dx$. Замена: $t = \operatorname{tg} \frac{x}{2}, \quad -\pi < x < \pi$.  
Тогда $\sin x = \frac{2t}{1 + t^2}, \quad \cos x = \frac{1 - t^2}{1 + t^2}, \quad dx = \frac{2}{1 + t^2}dt$. Интеграл сводится к интегралу от рациональной функции.

**(III) Произведения синусов и косинусов неравных углов**  
$$\int \sin \alpha x \cos \beta x dx, \quad \int \sin \alpha x \sin \beta x dx, \quad \int \cos \alpha x \cos \beta x dx.$$
Применяются формулы преобразования произведения в сумму.

---

## 119. Интегрирование выражений, содержащих $\sqrt{ax^2 + bx + c}$

**(I) $I = \int \frac{Ax + B}{\sqrt{ax^2 + bx + c}} dx$**

*   Если $A = 0, B = 1$: выделением полного квадрата в квадратном трехчлене сводится к табличным интегралам (через арксинус или длинный логарифм).
*   Если $A \neq 0$: в числителе выделяется производная подкоренного выражения ($2ax + b$), интеграл распадается на сумму двух: первый берется занесением под знак дифференциала, второй — из п. а).

**(II) $\int R(x, \sqrt{ax^2 + bx + c}) dx$**  
Вычисляется с помощью тригонометрических подстановок или подстановок Эйлера.

---

## 120. Интегралы, не являющиеся элементарными функциями

Производная элементарной функции всегда является элементарной функцией. Однако существуют интегралы от элементарных функций, которые не являются элементарными (например, $\int e^{-x^2}dx, \, \int \frac{\sin x}{x}dx$).

---

## 121. Определение определенного интеграла

Пусть функция $f(x)$ задана на $[a, b]$. Разобьем отрезок на $n$ частей: $a = x_0 < x_1 < \dots < x_{k-1} < x_k < \dots < x_n = b$.  
Интегральная сумма Римана: $S(f, T, \xi) = \sum_{k=1}^n f(\xi_k)\Delta x_k$.  
Определенный интеграл: $\int_a^b f(x)dx = \lim_{\lambda(T) \to 0} S(f, T, \xi)$.

---

## 122. Геометрический смысл определенного интеграла

Для непрерывной неотрицательной функции $f(x) \ge 0$ определенный интеграл $\int_a^b f(x)dx$ равен площади криволинейной трапеции, ограниченной графиком функции, прямыми $x=a, x=b$ и осью $Ox$.

---

## 123. Необходимое условие интегрируемости

**Теорема.** Если функция интегрируема на отрезке, то она ограничена на нем.

---

## 124. Критерий интегрируемости функции

**Теорема (критерий интегрируемости).** Эквивалентны следующие условия:
1. $f(x)$ интегрируема на $[a, b]$.
2. $\lim_{\lambda(T) \to 0} \sum_{k=1}^n \omega_k \Delta x_k = 0$, где $\omega_k = M_k - m_k$ — колебание функции на отрезке.

---

## 125. Классы интегрируемых функций
*   Всякая непрерывная на $[a, b]$ функция интегрируема.
*   Всякая ограниченная на $[a, b]$ функция с конечным числом точек разрыва интегрируема.
*   Всякая монотонная на $[a, b]$ функция интегрируема.

---

## 126. Свойство линейности определенного интеграла

$$\int_a^b (\alpha f + \beta g)dx = \alpha \int_a^b f dx + \beta \int_a^b g dx$$

---

## 127. Свойство аддитивности (сложения) определенного интеграла

Если $f \in R[a, b]$ и $c \in [a, b]$, то
$$\int_a^b f(x)dx = \int_a^c f(x)dx + \int_c^b f(x)dx.$$

---

## 128. Теорема об интеграле от функций, отличающихся только в конечном числе точек

Если функции $f$ и $g$ отличаются лишь в конечном числе точек на $[a, b]$ и $f$ интегрируема, то $g$ тоже интегрируема, и их определенные интегралы равны.

---

## 129. Интегрирование неравенств

Если $f(x) \le g(x)$ на $[a, b]$, то
$$\int_a^b f(x)dx \le \int_a^b g(x)dx.$$

---

## 130. Интеграл от модуля функции

Если $f \in R[a, b]$, то $|f(x)| \in R[a, b]$, причем
$$\left|\int_a^b f(x)dx\right| \le \int_a^b |f(x)|dx.$$

---

## 131. Интеграл с переменным верхним пределом

Пусть $f \in R[a, b]$. Функция $F(x) = \int_a^x f(t)dt$ непрерывна на $[a, b]$. Если $f(x)$ непрерывна в точке $x$, то $F'(x) = f(x)$.

---

## 132. Формула Ньютона-Лейбница

Если $f \in C[a, b]$ и $\Phi(x)$ — какая-либо ее первообразная, то
$$\int_a^b f(x)dx = \Phi(b) - \Phi(a) = \left.\Phi(x)\right|_a^b.$$

---

## 133. Теорема о среднем

Пусть $f \in C[a, b]$, тогда $\exists \xi \in [a, b]$ такая, что
$$\int_a^b f(x)dx = f(\xi)(b - a).$$

---

## 134. Теорема о замене переменного в определенном интеграле

$$\int_a^b f(x)dx = \int_\alpha^\beta f(\varphi(t))\varphi'(t)dt$$

---

## 135. Теорема об интегрировании по частям для определенного интеграла

$$\int_a^b u(x)v'(x)dx = \left.u(x)v(x)\right|_a^b - \int_a^b u'(x)v(x)dx$$

---

## 136. Обобщение теоремы об интегрировании по частям

Формула остается справедливой для кусочно-гладких функций.

---

## 137. Геометрические и механические приложения определенного интеграла
*   **Площадь фигуры:** $S = \int_a^b (f(x) - g(x))dx$.
*   **Длина дуги кривой:** $l = \int_a^b \sqrt{1 + (f'(x))^2}dx$.
*   **Объем тела вращения:** $V = \pi \int_a^b f^2(x)dx$.
*   **Масса неоднородной кривой:** $m = \int_a^b \rho(x)\sqrt{1 + (f'(x))^2}dx$.

---

## 138. Формула трапеций

Для приближенного вычисления определенного интеграла:
$$I \approx \frac{b - a}{n} \left[\frac{y_0 + y_n}{2} + \sum_{k=1}^{n-1} y_k\right].$$
Погрешность: $|R_n| \le \frac{(b-a)^3}{12n^2} M_2 = O\left(\frac{1}{n^2}\right)$.

---

## 139. Несобственные интегралы 1-го рода

$$\int_a^{+\infty} f(x)dx = \lim_{\xi \to +\infty} \int_a^\xi f(x)dx.$$

---

## 140. Несобственные интегралы от неотрицательных функций

Интеграл сходится $\iff$ функция $F(\xi) = \int_a^\xi f(x)dx$ ограничена на $[a, +\infty)$.

---

## 141. Свойства несобственных интегралов

Интегралы с разными нижними пределами сходятся или расходятся одновременно. Свойство линейности сохраняется.

---

## 142. Признак сравнения для несобственных интегралов от неотрицательных функций

Если $0 \le f(x) \le g(x)$, то из сходимости мажориты следует сходимость миноранты. Предельный признак сравнения: если $\lim_{x \to +\infty} \frac{f(x)}{g(x)} = l \neq 0$, то интегралы ведут себя одинаково.

---

## 143. Абсолютная сходимость несобственного интеграла

Интеграл $\int_a^{+\infty} f(x)dx$ называется абсолютно сходящимся, если сходится интеграл от модуля $\int_a^{+\infty} |f(x)|dx$. Абсолютно сходящийся интеграл сходитсся.

---

## 144. Признак Дирихле

Если $f(x)$ монотонно стремится к $0$ при $x \to +\infty$, а первообразная функция $g(x)$ ограничена, то интеграл $\int_a^{+\infty} f(x)g(x)dx$ сходится.

---

## 145. Признак Абеля

Если $f(x)$ монотонна и ограничена, а интеграл от $g(x)$ сходится, то интеграл $\int_a^{+\infty} f(x)g(x)dx$ сходится.

---

## 146. Интегралы вида $\int_{-\infty}^b f(x)dx$ и $\int_{-\infty}^{+\infty} f(x)dx$

Определяются через соответствующие пределы.

---

## 147. Несобственный интеграл 2-го рода (интеграл от неограниченной функции)

Определяется как предел интеграла по отрезку, отступающему от точки бесконечного разрыва на $\varepsilon > 0$ при $\varepsilon \to +0$.

---

## 148. Теоремы о несобственных интегралах 2-го рода

Аналогичны теоремам для интегралов 1-го рода (признаки сравнения, эталонные интегралы $\int_a^b \frac{dx}{(x-a)^p}$).

---

## 149. Обобщение несобственного интеграла 2-го рода

При наличии нескольких точек разрыва интеграл разбивается на сумму интегралов по отрезкам между точками разрыва. Вводится понятие главного значения по Коши ($V.p.$).

---

## 150. Формула Ньютона-Лейбница для несобственных интегралов 2-го рода

Действует при наличии первообразной, имеющей конечный предел в точках разрыва.

---

## 151. Пример интеграла 1-го и 2-го рода одновременно

Рассмотрение интегралов с бесконечными пределами и точками разрыва в конечных точках (исследование сходимости разбиением на интервалы).
