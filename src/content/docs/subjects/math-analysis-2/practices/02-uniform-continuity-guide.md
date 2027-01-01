---
title: Гайд по равномерной сходимости интегралов с параметром
description: Разбор задач на исследование равномерной сходимости несобственных интегралов с параметром, вычисление интегралов через Дирихле, Эйлера–Пуассона, гамма- и бета-функции.
status: AI-draft
source: Гаи_д_по_равномернои__непрерывности_интегралов_pdf.md, Семинары_по_Мат_Анализу_pdf.md
sidebar:
  order: 2
---

## 1. Опорные особые интегралы

- **Интеграл Эйлера–Пуассона:** $\int_{0}^{+\infty} e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$.
- **Интеграл Дирихле:** $\int_{0}^{+\infty} \frac{\sin(\alpha x)}{x}\,dx = \frac{\pi}{2}\operatorname{sgn}(\alpha)$.

## 2. Исследование равномерной сходимости

### Задача 1. $\int_{0}^{+\infty} \frac{\alpha}{1 + \alpha^2 x^2}\,dx$

Исследовать на равномерную сходимость при $\alpha \in (0, 1)$ и $\alpha \in [1, +\infty)$.

<details>
<summary>Решение</summary>

Исследуем хвост интеграла заменой $z = \alpha x$:

$$
\int_{A}^{+\infty} \frac{\alpha\,dx}{1 + \alpha^2 x^2} = \int_{\alpha A}^{+\infty} \frac{dz}{1 + z^2} = \frac{\pi}{2} - \operatorname{arctg}(\alpha A).
$$

- На $(0, 1)$: при фиксированном $A > 0$ имеем $\sup_{\alpha \in (0, 1)} \left(\frac{\pi}{2} - \operatorname{arctg}(\alpha A)\right) = \frac{\pi}{2} \not\to 0$ (так как $\alpha A$ может быть сколь угодно малым при $\alpha \to +0$). **Сходимость неравномерная.**
- На $[1, +\infty)$: $\sup_{\alpha \ge 1} \left(\frac{\pi}{2} - \operatorname{arctg}(\alpha A)\right) = \frac{\pi}{2} - \operatorname{arctg}(A) \xrightarrow{A \to +\infty} 0$. **Сходимость равномерная.**

</details>

### Задача 2. $\int_{0}^{+\infty} e^{-\alpha x} \sin x\,dx$

<details>
<summary>Разбор</summary>

При $\alpha \ge 1$ применим признак Вейерштрасса:

$$
\int_{A}^{+\infty} |e^{-\alpha x} \sin x|\,dx \le \int_{A}^{+\infty} e^{-x}\,dx = e^{-A} \xrightarrow{A \to +\infty} 0,
$$

следовательно, сходимость **равномерная** на $[1, +\infty)$.

:::caution[Требует проверки]
В исходных заметках для случая $\alpha \in (0, 1)$ выкладки обрываются на интегрировании по частям; окончательный ответ для $\alpha \in (0, 1)$ следует перепроверить отдельно (непосредственным вычислением $\int_A^{+\infty} e^{-\alpha x}\sin x\,dx = e^{-\alpha A}\frac{\alpha\sin A + \cos A}{1 + \alpha^2}$: при $\alpha \to +0$ супремум не стремится к $0$).
:::

</details>

## 3. Вычисление несобственных интегралов через особые интегралы

### Задача 3. $\int_{0}^{+\infty} \left(\frac{\sin x}{x}\right)^2 dx$

<details>
<summary>Решение</summary>

Воспользуемся тождеством $\sin^2 x = \frac{1 - \cos 2x}{2} = \frac{x}{2} \int_0^2 \sin(\alpha x)\,d\alpha$. Тогда:

$$
\int_{0}^{+\infty} \left(\frac{\sin x}{x}\right)^2 dx = \frac{1}{2} \int_{0}^{+\infty} \frac{dx}{x} \int_{0}^{2} \sin(\alpha x)\,d\alpha.
$$

Меняем порядок интегрирования и применяем интеграл Дирихле:

$$
= \frac{1}{2} \int_{0}^{2} d\alpha \int_{0}^{+\infty} \frac{\sin(\alpha x)}{x}\,dx = \frac{1}{2} \int_{0}^{2} \frac{\pi}{2}\,d\alpha = \frac{\pi}{2}.
$$

</details>

### Задача 4. $\int_{0}^{+\infty} \left(\frac{\sin(\alpha x)}{x}\right)^3 dx$ ($\alpha > 0$)

<details>
<summary>Решение</summary>

Обозначим $I(\alpha) = \int_0^{+\infty} \frac{\sin^3(\alpha x)}{x^3}\,dx$. Используя формулу $\sin^3 t = \frac{3\sin t - \sin 3t}{4}$, дважды дифференцируем по параметру $\alpha$:

$$
I'(\alpha) = \frac{3}{4} \int_{0}^{+\infty} \frac{\cos(\alpha x) - \cos(3\alpha x)}{x^2}\,dx,
$$

$$
I''(\alpha) = \frac{3}{4} \int_{0}^{+\infty} \frac{3\sin(3\alpha x) - \sin(\alpha x)}{x}\,dx = \frac{3}{4}\left(3 \cdot \frac{\pi}{2} - \frac{\pi}{2}\right) = \frac{3\pi}{4}.
$$

Дважды интегрируя по $\alpha$: $I(\alpha) = \frac{3\pi}{8}\alpha^2 + C_1 \alpha + C_2$. При $\alpha \to +0$ имеем $I(0) = 0$ и $I'(0) = 0$, откуда $C_1 = C_2 = 0$, и

$$
I(\alpha) = \frac{3\pi \alpha^2}{8}.
$$

</details>

### Задача 5. $\int_{0}^{+\infty} \frac{e^{-x^2} - 1}{x^2}\,dx$ и $\int_{0}^{+\infty} x^2 e^{-x^2}\,dx$

<details>
<summary>Решение</summary>

1. Для первого интеграла запишем $\frac{1 - e^{-x^2}}{x^2} = \int_0^1 e^{-yx^2}\,dy$. Меняя порядок интегрирования и используя $\int_0^{+\infty} e^{-yx^2}\,dx = \frac{1}{2}\sqrt{\frac{\pi}{y}}$:

$$
\int_{0}^{+\infty} \frac{e^{-x^2} - 1}{x^2}\,dx = -\int_{0}^{1} \frac{1}{2}\sqrt{\frac{\pi}{y}}\,dy = -\sqrt{\pi y}\Big|_{0}^{1} = -\sqrt{\pi}.
$$

*(В исходных семинарских записях опущен множитель $\frac{1}{2}$ в формуле $\int_0^{+\infty} e^{-yx^2}\,dx = \frac{1}{2}\sqrt{\frac{\pi}{y}}$, что и сохраняет правильный итог $-\sqrt{\pi}$.)*

2. Для второго интеграла интегрируем по частям ($u = x$, $dv = x e^{-x^2}\,dx$):

$$
\int_{0}^{+\infty} x^2 e^{-x^2}\,dx = -\frac{x e^{-x^2}}{2}\Big|_{0}^{+\infty} + \frac{1}{2}\int_{0}^{+\infty} e^{-x^2}\,dx = \frac{\sqrt{\pi}}{4}.
$$

</details>

## 4. Задачи на бета- и гамма-функции

- $\int_0^1 \frac{dx}{\sqrt{1 - x^{1/5}}}$: замена $t = x^{1/5}$, $dx = 5t^4\,dt$ даёт $5 B(5, \frac{1}{2}) = 5 \frac{\Gamma(5)\Gamma(1/2)}{\Gamma(11/2)} = \frac{1280}{63}$.
- $\int_0^{+\infty} \frac{dx}{1 + x^3}$: замена $t = x^3$, $dx = \frac{1}{3} t^{-2/3}\,dt$ даёт $\frac{1}{3} B(\frac{1}{3}, \frac{2}{3}) = \frac{1}{3}\Gamma(\frac{1}{3})\Gamma(\frac{2}{3}) = \frac{\pi}{3\sin(\pi/3)} = \frac{2\pi}{3\sqrt{3}}$.
