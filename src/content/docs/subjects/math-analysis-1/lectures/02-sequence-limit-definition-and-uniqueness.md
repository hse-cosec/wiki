---
title: "Лекция 2. Предел последовательности: определение и единственность"
description: "Подробный конспект лекции: Предел последовательности: определение и единственность (стр. 7–11)."
status: AI-draft
source: "Лекции по Математическому анализу (1 курс, 2022), стр. 7–11"
sidebar:
    order: 2
---

Пусть задана числовая последовательность. Рассмотрим основные понятия, связанные с пределом последовательности, а также докажем теорему о единственности предела.

## 10. Последовательность

Пусть $X = \mathbb{N}$ (или $X = \mathbb{Z}_0 = \{0, 1, 2, \dots, n, \dots\}$), $y = f(n)$, $n \in \mathbb{N}$ ($n \in \mathbb{Z}_0$). В этом случае функция называется **числовой последовательностью**, где $f(n) = a_n$ ($a_n$ — точки множества $Y$).

Обозначение последовательности: $\{a_n\}_{n=1}^{\infty}$ (или $\{a_n\}_{n=0}^{\infty}$).

Иначе: если каждому $n \in \mathbb{N}$ сопоставлено число $a_n$, говорят, что задана числовая последовательность $\{a_n\}_{n=1}^{\infty}$.

:::tip[Примеры]
1. $\left\{\frac{1}{n}\right\}_{n=1}^{\infty} = \left\{1, \frac{1}{2}, \dots, \frac{1}{n}, \dots\right\}$
2. $\{(-1)^n\}_{n=0}^{\infty} = \{1, -1, 1, \dots, (-1)^n, \dots\}$
3. $\left\{n^{(-1)^n}\right\}_{n=1}^{\infty} = \underbrace{\left\{1, 2, \frac{1}{3}, 4, \frac{1}{5}, \dots\right\}}_{Y}$, $\sup Y$ не существует, $\inf Y = 0$.
:::

---

## 11. Предел последовательности

:::note[Определение]
Число $a$ называется **пределом последовательности** $\{a_n\}$, если для $\forall \varepsilon > 0$ $\exists$ номер $n_{\varepsilon}$ такой, что $\forall n > n_{\varepsilon}$ выполняется неравенство:
$$|a_n - a| < \varepsilon$$
:::

Обозначение: $\lim_{n \to \infty} a_n = a$.

Другая запись определения:
$$|a_n - a| < \varepsilon \iff -\varepsilon < a_n - a < \varepsilon \iff a - \varepsilon < a_n < a + \varepsilon$$
то есть $a_n \in O_{\varepsilon}(a)$.

Можно иначе сформулировать определение предела:
$$\forall \varepsilon > 0 \quad \exists n_{\varepsilon} \quad \forall n > n_{\varepsilon} : a_n \in O_{\varepsilon}(a)$$

:::note[Геометрически]
Точка $a$ является пределом последовательности $\{a_n\}$, если в $\forall \varepsilon$-окрестности точки $a$ содержатся все элементы этой последовательности, начиная с некоторого номера. А вне этой окрестности находится, быть может, лишь конечное число членов последовательности (не более $n_{\varepsilon}$).
:::

:::tip[Пример 1. Доказать, что $\lim_{n \to \infty} \frac{1}{n} = 0$]
По определению требуется доказать, что для $\forall \varepsilon > 0$ $\exists n_{\varepsilon}$ $\forall n > n_{\varepsilon}$:
$$\left|\frac{1}{n} - 0\right| < \varepsilon \iff \frac{1}{n} < \varepsilon \iff n > \frac{1}{\varepsilon}$$

Итак, возьмем $\forall \varepsilon > 0$ и выберем в качестве номера $n_{\varepsilon}$ целое число, большее $\frac{1}{\varepsilon}$.

Тогда $\forall n > n_{\varepsilon} \implies \left|\frac{1}{n} - 0\right| = \frac{1}{n} < \frac{1}{n_{\varepsilon}} < \varepsilon$. $\blacksquare$
:::

---

```viz
{
  "type": "function-plot",
  "mode": "limit-eps",
  "eps": 0.25,
  "title": "Интерактивная ε-окрестность предела последовательности",
  "subtitle": "Сжимайте ε и наблюдайте, как сдвигается пороговый номер N(ε), начиная с которого все члены aₙ = 1 + (−1)ⁿ/n попадают внутрь полосы."
}
```

## 12. Единственность предела последовательности

:::note[Теорема]
Последовательность не может иметь более одного предела.
:::

<details>
<summary>Доказательство</summary>

От противного. Дана последовательность $\{a_n\}$.

Пусть $\lim_{n \to \infty} a_n = a$ и $\lim_{n \to \infty} a_n = b$, причем $b > a$. Возьмем $\varepsilon = \frac{b - a}{2} > 0$. Тогда $O_{\varepsilon}(a) \cap O_{\varepsilon}(b) = \varnothing$.

Так как $\lim_{n \to \infty} a_n = a$, то $\exists n'_{\varepsilon}$ такое, что $\forall n > n'_{\varepsilon} \implies |a_n - a| < \frac{b - a}{2}$, то есть $a_n \in O_{\varepsilon}(a)$.

Так как $\lim_{n \to \infty} a_n = b$, то $\exists n''_{\varepsilon}$ такое, что $\forall n > n''_{\varepsilon} \implies |a_n - b| < \frac{b - a}{2}$, то есть $a_n \in O_{\varepsilon}(b)$.

Выберем $n_{\varepsilon} = \max(n'_{\varepsilon}, n''_{\varepsilon})$. Тогда $\forall n > n_{\varepsilon}$ одновременно $a_n \in O_{\varepsilon}(a)$ и $a_n \in O_{\varepsilon}(b)$, но $O_{\varepsilon}(a) \cap O_{\varepsilon}(b) = \varnothing$ — элемент $a_n$ не может одновременно принадлежать двум непересекающимся окрестностям. Противоречие. $\blacksquare$

</details>
