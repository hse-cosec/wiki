---
title: "Лекция 4. Бином Ньютона, теорема Вейерштрасса и число e"
description: "Подробный конспект лекции: Бином Ньютона, теорема Вейерштрасса и число e (стр. 17–22)."
status: AI-draft
source: "Лекции по Математическому анализу (1 курс, 2022), стр. 17–22"
sidebar:
  order: 4
---

В данной лекции подробно рассматриваются формула бинома Ньютона, свойства монотонных последовательностей, теоремы Вейерштрасса о сходимости монотонных последовательностей, а также введение и обоснование числа $e$.

## 19. Бином Ньютона

Обозначим $n! = 1 \cdot 2 \cdot \ldots \cdot n$ (читается — «$n$ факториал»). По определению $0! = 1$.

Биноминальным коэффициентом называется величина:
$$C_n^k = \binom{n}{k} = \frac{n!}{k!(n-k)!}, \quad 0 \le k \le n, \ n \in \mathbb{Z}_0$$
или
$$\binom{n}{k} = \frac{n!}{k!(n-k)!} = \frac{1 \cdot 2 \cdot \ldots \cdot (n-k) \cdot (n-k+1) \cdot \ldots \cdot n}{k!(n-k)!} = \frac{n \cdot (n-1) \cdot \ldots \cdot (n-k+1)}{k!}$$

### Треугольник Паскаля
- $n = 0, \ k = 0$: $\frac{0!}{0!0!} = 1$.
- $n = 1, \ k = 0, 1$: $\frac{1!}{0!1!} = 1, \ \frac{1!}{1!0!} = 1$.
- $n = 2, \ k = 0, 1, 2$: $\frac{2!}{0!2!} = 1, \ \frac{2!}{1!1!} = 2, \ \frac{2!}{2!0!} = 1$.
- $n = 3, \ k = 0, 1, 2, 3$: $\frac{3!}{0!3!} = 1, \ \frac{3!}{1!2!} = 3, \ \frac{3!}{2!1!} = 3, \ \frac{3!}{3!0!} = 1$.

Биномиальные коэффициенты образуют треугольник Паскаля (по сторонам стоят единицы, а каждое из остальных чисел таблицы равно сумме двух чисел, стоящих над ним справа и слева):
```text
    1
   1 1
  1 2 1
 1 3 3 1
1 4 6 4 1
  ...
```

- Обозначение: $\sum$ — знак суммы; $\sum_{k=m}^n u_k = u_m + u_{m+1} + \ldots + u_n$, $m \le n$.
  - Пример 1: $\sum_{k=0}^4 \frac{1}{2^k} = 1 + \frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \frac{1}{16} = \frac{1 - \frac{1}{32}}{1 - \frac{1}{2}} = \frac{31}{16}$.
  - Пример 2: $\sum_{j=1}^N \alpha_j = \alpha_1 + \ldots + \alpha_N$.
  - Пример 3: $\sum_{k=1}^n k = 1 + 2 + \ldots + n = \frac{n(n+1)}{2}$.

### Формула бинома Ньютона
$$(a+b)^n = \sum_{k=0}^n \binom{n}{k} a^{n-k}b^k = 1 \cdot a^n + \frac{n}{1!}a^{n-1}b + \frac{n(n-1)}{2!}a^{n-2}b^2 + \ldots + \frac{n \cdot (n-1) \cdot \ldots \cdot (n-k+1)}{k!}a^{n-k}b^k + \ldots + b^n$$

- Примеры:
  - $a+b = a+b$
  - $(a+b)^2 = a^2 + 2ab + b^2$
  - $(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$
  - $(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$

---

## 20. Теорема Вейерштрасса

:::note[Определение]
Последовательность $\{a_n\}$ называется:
1) возрастающей, если $a_n < a_{n+1} \ \forall n$;
2) неубывающей, если $a_n \le a_{n+1} \ \forall n$;
3) убывающей, если $a_n > a_{n+1} \ \forall n$;
4) невозрастающей, если $a_n \ge a_{n+1} \ \forall n$.

В случаях 1)–4) последовательность $\{a_n\}$ называется **монотонной**.
:::

:::note[Теорема 1]
Если неубывающая последовательность ограничена сверху, то она сходится.
:::

<details>
<summary>Доказательство</summary>

1) $\{a_n\}$ — неубывающая, т. е. $a_n \le a_{n+1} \ \forall n$;
2) $\{a_n\}$ ограничена сверху, т. е. $\exists B \ \forall n: a_n \le B$.

Из условия 2) $\implies$ что $\exists \sup\{a_n\} = \beta$.

а) $\forall n \ a_n \le \beta$;
б) $\forall \varepsilon > 0 \ \exists n_\varepsilon: a_{n_\varepsilon} > \beta - \varepsilon$.

$\forall n > n_\varepsilon$ из а) $\implies a_n \le \beta < \beta + \varepsilon$.
Из б) и 1) $\implies$, что $\beta - \varepsilon < a_{n_\varepsilon} \le a_n \implies \beta - \varepsilon < a_n < \beta + \varepsilon \iff |a_n - \beta| < \varepsilon$.
$\implies \forall \varepsilon > 0 \ \exists n_\varepsilon \ \forall n > n_\varepsilon: |a_n - \beta| < \varepsilon$, т. е. $\lim_{n \to \infty} a_n = \beta$. $\blacksquare$

</details>

:::caution[Примечание]
В условиях теоремы $\lim_{n \to \infty} a_n = \sup\{a_n\}$.
:::

:::note[Следствие]
Пусть $\forall n: a_n = c = \text{const}$. Тогда $\exists \lim_{n \to \infty} a_n = c$.
:::

<details>
<summary>Доказательство</summary>

Последовательность $\{a_n\}$ — неубывающая ($c \le c$) и $\{a_n\}$ ограничена сверху, причем $\sup\{a_n\} = c \implies \exists \lim_{n \to \infty} a_n = c$. $\blacksquare$

</details>

---

## 21. Число e

:::note[Теорема]
Существует $\lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^n$.
:::

<details>
<summary>Доказательство</summary>

Докажем с помощью теоремы Вейерштрасса.

**1 шаг.** Покажем, что последовательность $\left\{\left(1 + \frac{1}{n}\right)^n\right\}, n \in \mathbb{N}$ возрастает.
Воспользуемся неравенством, связывающим среднее арифметическое и среднее геометрическое $n$ положительных чисел:
$$\frac{x_1 + x_2 + \ldots + x_n}{n} \ge \sqrt[n]{x_1 x_2 \ldots x_n}, \quad (1)$$
причем знак $=$ достигается только при $x_1 = x_2 = \ldots = x_n$.

Возьмем $n+1$ число: $\underbrace{1 + \frac{1}{n}, 1 + \frac{1}{n}, \ldots, 1 + \frac{1}{n}}_{n \text{ штук}}, 1$ и применим неравенство (1):
$$\frac{n\left(1 + \frac{1}{n}\right) + 1}{n+1} > \sqrt[n+1]{\left(1 + \frac{1}{n}\right)^n \cdot 1} \iff \frac{n + 1 + 1}{n+1} > \sqrt[n+1]{\left(1 + \frac{1}{n}\right)^n} \iff \frac{n+2}{n+1} > \sqrt[n+1]{\left(1 + \frac{1}{n}\right)^n}$$

Возведем обе части неравенства в степень $(n+1)$:
$$\left(\frac{n+2}{n+1}\right)^{n+1} > \left(1 + \frac{1}{n}\right)^n \iff \left(1 + \frac{1}{n+1}\right)^{n+1} > \left(1 + \frac{1}{n}\right)^n \implies a_{n+1} > a_n \text{ при } \forall n \ge 1 \implies \text{последовательность возрастающая}.$$

**2 шаг.** Покажем, что последовательность $\left\{\left(1 + \frac{1}{n}\right)^n\right\}, n \in \mathbb{N}$ ограничена сверху.
По формуле бинома:
$$a_n = \left(1 + \frac{1}{n}\right)^n = 1 + n \cdot \frac{1}{n} + \frac{n(n-1)}{2!} \cdot \frac{1}{n^2} + \ldots + \frac{n(n-1)\ldots(n-k+1)}{k!} \cdot \frac{1}{n^k} + \ldots + \frac{n(n-1)\ldots 1}{n!} \cdot \frac{1}{n^n} =$$
$$= 1 + 1 + \frac{1}{2!}\left(1 - \frac{1}{n}\right) + \ldots + \frac{1}{k!}\left(1 - \frac{1}{n}\right)\left(1 - \frac{2}{n}\right)\ldots\left(1 - \frac{k-1}{n}\right) + \ldots + \frac{1}{n!}\left(1 - \frac{1}{n}\right)\ldots\left(1 - \frac{n-1}{n}\right) \le$$
$$\le 1 + 1 + \frac{1}{2!} + \frac{1}{3!} + \ldots + \frac{1}{n!} = 1 + 1 + \frac{1}{1 \cdot 2} + \frac{1}{1 \cdot 2 \cdot 3} + \ldots + \frac{1}{1 \cdot 2 \cdot \ldots \cdot n}$$

Заменим все сомножители $>2$ в знаменателях на $2$ — получим большее число:
$$a_n \le 1 + 1 + \frac{1}{2} + \frac{1}{2^2} + \ldots + \frac{1}{2^{n-1}} = 1 + \frac{1 - \frac{1}{2^n}}{1 - \frac{1}{2}} = 1 + 2\left(1 - \frac{1}{2^n}\right) = 3 - \frac{1}{2^{n-1}} < 3 \implies a_n < 3.$$
Т. е. последовательность возрастает и ограничена сверху $\implies$ имеет предел. $\blacksquare$

</details>

:::caution[Примечание]
$a_1 = (1+1)^1 = 2 \implies \forall n \ 2 \le a_n < 3$.
:::

Предел рассматриваемой последовательности равен числу $e$:
$$\lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^n = e$$
$e$ — иррациональное и трансцендентное число, т.е. не является корнем никакого алгебраического выражения, $e \approx 2{,}718281828459045\ldots$

---

## 22. Снова о теореме Вейерштрасса

:::note[Теорема 2]
Если невозрастающая последовательность $\{a_n\}$ ограничена снизу, то она сходится.
:::

<details>
<summary>Доказательство</summary>

Требуется доказать: $\{a_n\}$, $a_{n+1} \le a_n$, $\exists m \ \forall n \ a_n \ge m$, тогда $\exists \lim_{n \to \infty} a_n = a$.
Положим $b_n = -a_n$: 1) $b_n \le b_{n+1}$, 2) $b_n \le -m$ для $\forall n$.
По теореме 1 (п. 20) $\exists \lim_{n \to \infty} b_n = b \implies \exists \lim_{n \to \infty} a_n = \lim_{n \to \infty} (-1) \cdot b_n = -b$. $\blacksquare$

</details>

:::caution[Примечание]
В условиях теоремы $-b = \inf\{a_n\}$.
:::

Заметим, что возрастающая (неубывающая) последовательность ограничена снизу своим первым членом, а убывающая (невозрастающая) последовательность ограничена своим первым членом сверху.
Поэтому: неубывающая ограниченная сверху последовательность ограничена; также: невозрастающая ограниченная снизу последовательность ограничена.

Учитывая это (Теорема 1 + Теорема 2), справедлива **Теорема Вейерштрасса**: *Монотонная ограниченная последовательность сходится*.

:::tip[Пример]
Доказать, что $\lim_{n \to \infty} q^n = 0$, если $|q| < 1$.
:::

<details>
<summary>Доказательство</summary>

1) Пусть $0 < q < 1$. Тогда $0 < q^n < 1 \ \forall n \in \mathbb{N}$, т.е. $\{q^n\}$ ограничена. Имеем: $q^{n+1} = q^n \cdot q < q^n \implies$ последовательность убывающая, то есть, монотонная.
Монотонная ограниченная последовательность имеет предел. Пусть $\lim_{n \to \infty} q^n = a$. Поскольку $\lim_{n \to \infty} a_{n+1} = \lim_{n \to \infty} a_n$, то $a = \lim_{n \to \infty} q^{n+1} = q \cdot \lim_{n \to \infty} q^n = q \cdot a$.
Получаем: $a = q \cdot a, \ a(1-q) = 0, \ q \neq 1 \implies a = 0$.

2) Пусть $-1 < q < 0$. Тогда $0 < -q < 1$. По п. 1 доказательства $\exists \lim_{n \to \infty} (-q)^n = 0 \iff \forall \varepsilon > 0 \ \exists n_\varepsilon \ \forall n > n_\varepsilon: |(-q)^n - 0| < \varepsilon$. Имеем: $|(-q)^n - 0| = |(-q)^n| = |(-1)^n q^n| = |q^n| \implies |q^n| < \varepsilon$. По определению предела $\lim_{n \to \infty} q^n = 0$.

3) Пусть $q = 0 \implies q^n = 0$. По следствию из теоремы Вейерштрасса (п. 20) $\lim_{n \to \infty} 0 = 0$. $\blacksquare$

</details>
