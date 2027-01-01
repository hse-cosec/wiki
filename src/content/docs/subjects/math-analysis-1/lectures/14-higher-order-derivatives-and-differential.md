---
title: "Лекция 14. Производные высших порядков и дифференциал"
description: "Подробный конспект по математическому анализу (стр. 96–100)."
status: AI-draft
source: "Лекции по Математическому анализу (1 курс, 2022), стр. 96–100"
sidebar:
  order: 14
---

## 71. Производные высших порядков

Пусть $f(x)$ дифференцируема при $x \in \langle a; b \rangle$, $y' = f'(x)$. Пусть $f'(x)$ — тоже дифференцируема функция, тогда ее производную называют 2-ой производной функции $f(x)$. $[f'(x)]' = f''(x)$. Аналогично, если $\exists [f''(x)]' = f'''(x)$, то ее называют третьей производной, и т.д.

Обозначения: $f^{(4)}(x)$, $f^{IV}(x)$ — производная четвертого порядка.

:::tip[Пример 1]
$y = \sin x$, $x \in \mathbb{R}$
$y' = \cos x$, $y'' = -\sin x$, $y''' = -\cos x$, $y^{(4)} = \sin x$.
$y = \sin x$, $y' = \sin\left(x + \frac{\pi}{2}\right)$, $y'' = \sin(x + \pi)$, $y''' = \sin\left(x + \frac{3\pi}{2}\right)$, $y^{(4)} = \sin(x + 2\pi)$.

Введем обозначение $f^{(0)}(x) = f(x)$. Тогда общая формула имеет вид:
$$(\sin x)^{(n)} = \sin\left(x + \frac{\pi n}{2}\right), \quad n = 0, 1, \dots$$
:::

:::tip[Пример 2]
$y = \cos x$, $x \in \mathbb{R}$
$y = \cos x$, $y' = -\sin x = \cos\left(x + \frac{\pi}{2}\right)$, $y'' = -\cos x = \cos(x + \pi)$, $y''' = \sin x = \cos\left(x + \frac{3\pi}{2}\right)$, $y^{(4)} = \cos x = \cos(x + 2\pi)$.

Общая формула:
$$(\cos x)^{(n)} = \cos\left(x + \frac{\pi n}{2}\right), \quad n = 0, 1, \dots$$
:::

:::tip[Пример 3]
$f(x) = e^x$, $x \in \mathbb{R}$, $f^{(n)}(x) = (e^x)^{(n)} = e^x$, $n = 0, 1, 2, \dots$
:::

:::tip[Пример 4]
$P_m(x) = a_0 + a_1 x + a_2 x^2 + \dots + a_m x^m$, $a_m \neq 0$
$$P_m'(x) = a_1 + 2a_2 x + 3a_3 x^2 + \dots + m a_m x^{m-1}$$
$$P_m''(x) = 2a_2 + 6a_3 x + \dots + m(m-1)a_m x^{m-2}$$
$$\dots$$
$$P_m^{(m)}(x) = m \cdot (m-1) \cdot \dots \cdot 1 \cdot a_m = m! a_m$$
$$P_m^{(n)}(x) \equiv 0, \quad n > m$$
:::

---

## 72. Формула Лейбница для производной порядка $n$ произведения функций

Пусть функции $u(x), v(x)$ определены при $x \in \langle a; b \rangle$ и пусть $\exists u^{(n)}(x), v^{(n)}(x), x \in \langle a; b \rangle$ ($u, v$ дифференцируемы до порядка $n$). Тогда:
$$(u \cdot v)^{(n)} = \sum_{k=0}^n \binom{n}{k} u^{(n-k)} \cdot v^{(k)} \text{ — формула Лейбница.}$$

Проверим $n = 0, 1, 2, 3$:
- $n = 0$: $(u \cdot v)^{(0)} = 1 \cdot u \cdot v$
- $n = 1$: $(u \cdot v)' = 1 \cdot u' \cdot v + 1 \cdot u \cdot v'$
- $n = 2$: $(u \cdot v)'' = ((u \cdot v)')' = u'' \cdot v + u' \cdot v' + u' \cdot v' + u \cdot v'' = u'' \cdot v + 2u' \cdot v' + u \cdot v''$
- $n = 3$: $(u \cdot v)''' = ((u \cdot v)'')' = u''' \cdot v + u'' \cdot v' + 2u'' \cdot v' + 2u' \cdot v'' + u' \cdot v'' + u \cdot v''' = u''' \cdot v + 3u'' \cdot v' + 3u' \cdot v'' + u \cdot v'''$

:::tip[Пример]
$$(e^x \cdot x^4)^{(3)} = (e^x \cdot x^4)'^{''} = e^x \cdot x^4 + 3e^x \cdot 4x^3 + 3e^x \cdot 12x^2 + e^x \cdot 24x$$
:::

---

## 73. Логарифмическая производная (самостоятельно)

Пусть функция $f(x)$ дифференцируема на $\langle a; b \rangle$, $f(x) > 0 \,\, \forall x \in \langle a; b \rangle$.

Рассмотрим $[\ln f(x)]' = \frac{1}{f(x)} \cdot f'(x) \implies f'(x) = f(x) \cdot \ln'[f(x)]$

Данная формула используется для вычисления производной показательно-степенной функции:
$$f(x) = [u(x)]^{v(x)}, \quad (*)$$
где функции $u(x), v(x)$ заданы, $u(x) > 0$.

Логарифмируем, а затем дифференцируем обе части равенства $(*)$:
$$\ln f(x) = v(x)\ln u(x)$$
$$\frac{f'(x)}{f(x)} = v'(x) \cdot \ln u(x) + v(x)\ln' u(x)$$
$$([u(x)]^{v(x)})' = [u(x)]^{v(x)} \cdot \left(v'(x) \cdot \ln u(x) + v(x) \cdot \frac{u'(x)}{u(x)}\right)$$

:::tip[Пример]
$f(x) = x^x$
$$\ln x^x = x \ln x, \quad \ln f(x) = x \ln x$$
$$\frac{f'(x)}{f(x)} = \ln x + x \cdot \frac{1}{x}, \quad f'(x) = f(x)(\ln x + 1)$$
$$(x^x)' = x^x(\ln x + 1)$$
:::

---

## 74. Классы $C^k[a; b]$

Пусть $f(x)$ дифференцируема на $[a; b]$ до $f^{(k)}(x)$ (в концах отрезка $[a; b]$ имеются односторонние производные).

Пусть $f^{(k)}(x) \in C[a; b]$ (тогда все предыдущие производные тоже непрерывны). Говорят, что $f(x) \in C^k[a; b]$ (принадлежит классу $C^k[a; b]$).

Аналогично определяется класс на произвольном $\langle a; b \rangle$. Если $f(x)$ имеет производные всех порядков на $[a; b]$, то говорят, что она принадлежит классу $C^\infty[a; b]$.

:::tip[Примеры]
1. $x^n (n \in \mathbb{N}), \sin x, \cos x, e^x \in C^\infty(\mathbb{R})$
2. $f(x) = \sqrt{x}, \,\, x \in [0; 1]$
$$f'(x) = \frac{1}{2\sqrt{x}}, \,\, x \in (0; 1], \quad f'(+0) = +\infty$$
$f(x) \in C[0; 1], \,\, f(x) \notin C^1[0; 1]$.
3. $f(x) = \sqrt{x^5}, \,\, x \in [0; 1]$
$$f(x) \in C[0; 1]$$
$$f'(x) = \frac{5}{2}x^{3/2} \in C[0; 1]$$
$$f''(x) = \frac{5}{2} \cdot \frac{3}{2} x^{1/2} \in C[0; 1]$$
$$f'''(x) = \frac{5}{2} \cdot \frac{3}{2} \cdot \frac{1}{2} x^{-1/2} \notin C[0; 1], \quad f'''(+0) = +\infty$$
$f(x) \in C^2[0; 1], \,\, f(x) \notin C^3[0; 1]$.
:::
