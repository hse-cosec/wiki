---
title: "Лекция 6. Теория линейных операторов"
description: "Линейные отображения и операторы, матрица линейного оператора, ядро и образ, формула размерностей, алгебра операторов, критерии обратимости и геометрические операторы в R^3 (поворот, проекция, отражение, векторное умножение)."
status: AI-draft
sidebar:
  order: 6
---

Матрицы сами по себе — это лишь таблицы чисел. Подлинный смысл они обретают, когда мы начинаем видеть за ними **геометрические действия**: повороты, отражения, проекции, дифференцирование многочленов. Одно и то же действие (линейный оператор) в разных базисах записывается разными матрицами, но его внутренние инварианты — ядро, образ и обратимость — от базиса не зависят.

---

## 1. Определения и матрица линейного оператора

:::note[Определение (линейное отображение и линейный оператор)]
Пусть $V_1$ и $V_2$ — линейные пространства над одним полем $P$ ($\mathbb{R}$ или $\mathbb{C}$). Отображение $\varphi: V_1 \to V_2$ называется **линейным**, если для любых $\mathbf{x}, \mathbf{y} \in V_1$ и $\lambda \in P$:

1. $\varphi(\mathbf{x} + \mathbf{y}) = \varphi(\mathbf{x}) + \varphi(\mathbf{y})$ (аддитивность);
2. $\varphi(\lambda \mathbf{x}) = \lambda \varphi(\mathbf{x})$ (однородность).

Если $V_1 = V_2 = V$, то линейное отображение $\varphi: V \to V$ называется **линейным оператором** в пространстве $V$.
:::

Из двух аксиом по индукции следует, что $\varphi$ сохраняет любые линейные комбинации:

$$
\varphi(\alpha_1 \mathbf{x}_1 + \dots + \alpha_k \mathbf{x}_k) = \alpha_1 \varphi(\mathbf{x}_1) + \dots + \alpha_k \varphi(\mathbf{x}_k).
$$

Именно поэтому действие линейного оператора на **всём** пространстве однозначно задаётся его действием на **базисе**: зная $\varphi(\mathbf{e}_1), \dots, \varphi(\mathbf{e}_n)$, мы мгновенно знаем $\varphi(\mathbf{x})$ для любого $\mathbf{x} = \sum x_j \mathbf{e}_j$.

:::note[Определение (матрица линейного оператора в базисе)]
Пусть $\mathbf{e}_1, \dots, \mathbf{e}_n$ — базис конечномерного пространства $V$. **Матрицей линейного оператора** $\varphi$ в этом базисе называется квадратная матрица $A_\varphi = (a_i^j) \in M_n(P)$, в $j$-м столбце которой стоят координаты образа $j$-го базисного вектора $\varphi(\mathbf{e}_j)$ в базисе $\mathbf{e}_1, \dots, \mathbf{e}_n$:

$$
\varphi(\mathbf{e}_j) = \sum_{i=1}^n a_i^j \mathbf{e}_i, \qquad
A_\varphi = \begin{pmatrix} \vdots & \vdots & & \vdots \\ \varphi(\mathbf{e}_1) & \varphi(\mathbf{e}_2) & \cdots & \varphi(\mathbf{e}_n) \\ \vdots & \vdots & & \vdots \end{pmatrix}.
$$

:::

:::note[Теорема (действие оператора в координатах)]
Каждый линейный оператор однозначно определяется своей матрицей в фиксированном базисе. Если $\mathbf{x} = \sum_{j=1}^n x_j \mathbf{e}_j$ и $\mathbf{y} = \varphi(\mathbf{x}) = \sum_{i=1}^n y_i \mathbf{e}_i$, то столбец координат образа получается умножением матрицы оператора на столбец координат прообраза:

$$
\begin{pmatrix} y_1 \\ \vdots \\ y_n \end{pmatrix} = A_\varphi \begin{pmatrix} x_1 \\ \vdots \\ x_n \end{pmatrix}.
$$

:::

<details>
<summary>Доказательство</summary>

Применим линейность $\varphi$ к разложению $\mathbf{x} = \sum_{j=1}^n x_j \mathbf{e}_j$ и подставим выражение $\varphi(\mathbf{e}_j) = \sum_{i=1}^n a_i^j \mathbf{e}_i$:

$$
\varphi(\mathbf{x}) = \sum_{j=1}^n x_j \varphi(\mathbf{e}_j) = \sum_{j=1}^n x_j \sum_{i=1}^n a_i^j \mathbf{e}_i = \sum_{i=1}^n \left(\sum_{j=1}^n a_i^j x_j\right) \mathbf{e}_i.
$$

По единственности координат в базисе получаем $y_i = \sum_{j=1}^n a_i^j x_j$ для каждого $i = 1, \dots, n$, что в матричной форме записывается как $\mathbf{y} = A_\varphi \mathbf{x}$.

</details>

### Базовые примеры матриц операторов

- **Поворот плоскости на угол $\alpha$ против часовой стрелки** (в стандартном базисе $\mathbb{R}^2$: $\mathbf{e}_1 \mapsto (\cos\alpha, \sin\alpha)^T$, $\mathbf{e}_2 \mapsto (-\sin\alpha, \cos\alpha)^T$):
  $$
  A_{\varphi_\alpha} = \begin{pmatrix} \cos\alpha & -\sin\alpha \\ \sin\alpha & \cos\alpha \end{pmatrix}.
  $$
- **Ортогональное проектирование на плоскость $OXY$** (в стандартном базисе $\mathbb{R}^3$):
  $$
  A = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 0 \end{pmatrix}.
  $$
- **Оператор дифференцирования $d(p) = p'$ в пространстве $P_3[x]$** (в базисе $1, x, x^2, x^3$: $d(1) = 0$, $d(x) = 1$, $d(x^2) = 2x$, $d(x^3) = 3x^2$):
  $$
  A_d = \begin{pmatrix} 0 & 1 & 0 & 0 \\ 0 & 0 & 2 & 0 \\ 0 & 0 & 0 & 3 \\ 0 & 0 & 0 & 0 \end{pmatrix}.
  $$
- **Умножение на матрицу $A \in M_n$ в пространстве столбцов $\mathbb{R}^n$:** в стандартном базисе матрица оператора $\mathbf{x} \mapsto A\mathbf{x}$ совпадает с $A$.

---

```viz
{
  "type": "linear-transform",
  "a": 1.5,
  "b": 0.5,
  "c": 0.0,
  "d": 1.0,
  "title": "Интерактивный линейный оператор A на плоскости ℝ²",
  "subtitle": "Меняйте элементы матрицы A и наблюдайте за преобразованием сетки, определителем (площадью параллелограмма) и собственными направлениями."
}
```

## 2. Ядро и образ линейного оператора

Два главных геометрических объекта, связанных с оператором $\varphi$, показывают, какая часть пространства «схлопывается в ноль» и какая часть достижима как результат.

:::note[Определение (ядро и образ)]
- **Ядром** оператора $\varphi: V \to V$ называется множество $\operatorname{Ker} \varphi = \{\mathbf{x} \in V \mid \varphi(\mathbf{x}) = \mathbf{0}\}$.
- **Образом** оператора $\varphi: V \to V$ называется множество $\operatorname{Im} \varphi = \{\mathbf{y} \in V \mid \exists \mathbf{x} \in V: \mathbf{y} = \varphi(\mathbf{x})\}$.
:::

:::note[Теорема (подпространства ядра и образа)]
Ядро $\operatorname{Ker} \varphi$ и образ $\operatorname{Im} \varphi$ являются линейными подпространствами пространства $V$.
:::

<details>
<summary>Доказательство</summary>

Поскольку $\varphi(\mathbf{0}) = \varphi(0 \cdot \mathbf{a}) = 0 \cdot \varphi(\mathbf{a}) = \mathbf{0}$, нулевой вектор принадлежит и $\operatorname{Ker}\varphi$, и $\operatorname{Im}\varphi$.

- **Для $\operatorname{Ker}\varphi$:** если $\mathbf{x}, \mathbf{y} \in \operatorname{Ker}\varphi$, то $\varphi(\alpha\mathbf{x} + \beta\mathbf{y}) = \alpha\varphi(\mathbf{x}) + \beta\varphi(\mathbf{y}) = \mathbf{0} + \mathbf{0} = \mathbf{0}$, значит $\alpha\mathbf{x} + \beta\mathbf{y} \in \operatorname{Ker}\varphi$.
- **Для $\operatorname{Im}\varphi$:** если $\mathbf{u} = \varphi(\mathbf{a})$ и $\mathbf{v} = \varphi(\mathbf{b})$ из $\operatorname{Im}\varphi$, то $\alpha\mathbf{u} + \beta\mathbf{v} = \alpha\varphi(\mathbf{a}) + \beta\varphi(\mathbf{b}) = \varphi(\alpha\mathbf{a} + \beta\mathbf{b}) \in \operatorname{Im}\varphi$.

</details>

Если оператор $\varphi$ имеет матрицу $A$ в базисе $\mathbf{e}_1, \dots, \mathbf{e}_n$ ($\dim V = n$), то:
- $\operatorname{Ker}\varphi$ соответствует пространству решений однородной СЛАУ $A\mathbf{x} = \mathbf{0}$, поэтому $\dim \operatorname{Ker}\varphi = n - \operatorname{rk} A$;
- $\operatorname{Im}\varphi = \langle \varphi(\mathbf{e}_1), \dots, \varphi(\mathbf{e}_n) \rangle$ соответствует линейной оболочке столбцов матрицы $A$, поэтому $\dim \operatorname{Im}\varphi = \operatorname{rk} A$.

Отсюда немедленно вытекает **формула размерностей (теорема о ранге и дефекте)**:

$$
\dim \operatorname{Ker}\varphi + \dim \operatorname{Im}\varphi = \dim V.
$$

- Оператор $\varphi$ **инъективен** $\iff \operatorname{Ker}\varphi = \{\mathbf{0}\}$ (из $\varphi(\mathbf{x}_1) = \varphi(\mathbf{x}_2)$ следует $\varphi(\mathbf{x}_1 - \mathbf{x}_2) = \mathbf{0}$).
- Оператор $\varphi$ **сюръективен** $\iff \operatorname{Im}\varphi = V$.
- Биективное линейное отображение $V_1 \to V_2$ называется **изоморфизмом** (при $V_1 = V_2$ — **автоморфизмом**).

:::caution[Ловушка: сумма размерностей не означает прямой суммы]
Из равенства $\dim \operatorname{Ker}\varphi + \dim \operatorname{Im}\varphi = \dim V$ **не следует**, что $V = \operatorname{Ker}\varphi \oplus \operatorname{Im}\varphi$! Ядро и образ вполне могут пересекаться нетривиально.

Например, для оператора дифференцирования $d$ в $P_3[x]$ ($\dim P_3[x] = 4$):
- $\operatorname{Ker} d = \langle 1 \rangle$ (константы, размерность $1$);
- $\operatorname{Im} d = \langle 1, x, x^2 \rangle$ (многочлены степени $\le 2$, размерность $3$).

Сумма размерностей равна $1 + 3 = 4$, но $\operatorname{Ker} d \subset \operatorname{Im} d$, так что их пересечение ненулевое! (Другой пример — матрица сдвига $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ в $\mathbb{R}^2$, где $\operatorname{Ker} = \operatorname{Im} = \langle \mathbf{e}_1 \rangle$.)
:::

---

## 3. Действия над линейными операторами и обратимость

Пусть $\varphi_1, \varphi_2$ — линейные операторы в $V$ с матрицами $A, B$ в одном и том же базисе.

| Операция | Определение | Матрица в базисе |
| :--- | :--- | :--- |
| Сумма $\varphi_1 + \varphi_2$ | $(\varphi_1 + \varphi_2)(\mathbf{x}) = \varphi_1(\mathbf{x}) + \varphi_2(\mathbf{x})$ | $A + B$ |
| Умножение на число $\lambda \varphi_1$ | $(\lambda \varphi_1)(\mathbf{x}) = \lambda \varphi_1(\mathbf{x})$ | $\lambda A$ |
| Произведение $\varphi_1 \cdot \varphi_2$ | $(\varphi_1 \cdot \varphi_2)(\mathbf{x}) = \varphi_2\bigl(\varphi_1(\mathbf{x})\bigr)$ | $B \cdot A$ (обратный порядок!) |

:::caution[Порядок множителей в произведении операторов]
В соглашении курса запись $\varphi_1 \cdot \varphi_2$ означает «сначала применить $\varphi_1$, затем $\varphi_2$», то есть $(\varphi_1 \cdot \varphi_2)(\mathbf{x}) = \varphi_2(\varphi_1(\mathbf{x}))$.

Поскольку в матричной записи сначала действует $A = A_{\varphi_1}$ (справа, ближе к $\mathbf{x}$), а затем $B = A_{\varphi_2}$ (слева):

$$
\varphi_2(\varphi_1(\mathbf{x})) \longleftrightarrow B(A\mathbf{x}) = (BA)\mathbf{x},
$$

матрица произведения равна $B \cdot A = A_{\varphi_2} \cdot A_{\varphi_1}$ (в обратном порядке по отношению к записи $\varphi_1 \cdot \varphi_2$). При иной конвенции $(\varphi_1 \circ \varphi_2)(\mathbf{x}) = \varphi_1(\varphi_2(\mathbf{x}))$ порядок матриц совпадает с порядком операторов: $A_{\varphi_1} A_{\varphi_2}$.
:::

**Обратный оператор** $\psi = \varphi^{-1}$ удовлетворяет условию $\psi \cdot \varphi = \varphi \cdot \psi = \operatorname{id}$ (тождественный оператор с матрицей $E$), а его матрица в том же базисе равна $A_\varphi^{-1}$.

:::note[Теорема (равносильные критерии обратимости оператора)]
Линейный оператор $\varphi$ в конечномерном пространстве $V$ ($\dim V = n$) обратим тогда и только тогда, когда выполнено любое из следующих равносильных условий:

1. матрица $A_\varphi$ обратима ($\det A_\varphi \neq 0$);
2. $\operatorname{rk} A_\varphi = n$;
3. $\operatorname{Ker}\varphi = \{\mathbf{0}\}$ (инъективность);
4. $\operatorname{Im}\varphi = V$ (сюръективность);
5. $\varphi$ является автоморфизмом пространства $V$.
:::

<details>
<summary>Доказательство равносильности (3) и (4)</summary>

В бесконечномерном пространстве инъективный оператор может не быть сюръективным (например, оператор сдвига многочлена $p(x) \mapsto x p(x)$ в $P[x]$). В **конечномерном** пространстве $V$ ($\dim V = n$) их равносильность мгновенно даёт формула размерностей:

$$
\operatorname{Ker}\varphi = \{\mathbf{0}\} \iff \dim \operatorname{Ker}\varphi = 0 \iff \dim \operatorname{Im}\varphi = n - 0 = n \iff \operatorname{Im}\varphi = V.
$$

Равносильность с (1) и (2) следует из $\dim \operatorname{Im}\varphi = \operatorname{rk} A_\varphi$ и критериев обратимости матрицы ([Лекция 2](../02-linear-systems-and-spaces/) и [Лекция 3](../03-determinants/)).

</details>

---

## 4. Геометрические операторы в пространстве $\mathbb{R}^3$

Для наглядности разберём шесть базовых геометрических операторов в $\mathbb{R}^3$, проходящих через начало координат (если прямая или плоскость не проходит через $\mathbf{0}$, оператор не переводит $\mathbf{0}$ в $\mathbf{0}$ и не является линейным!).

Пусть $l$ — прямая через $\mathbf{0}$ с направляющим вектором $\mathbf{l} \neq \mathbf{0}$, $\pi$ — плоскость через $\mathbf{0}$ с вектором нормали $\mathbf{n} \neq \mathbf{0}$.

1. **Ортогональное проектирование на ось $l$:**
   $$
   \operatorname{pr}_l(\mathbf{a}) = \frac{(\mathbf{a}, \mathbf{l})}{|\mathbf{l}|^2}\,\mathbf{l}.
   $$
   $\operatorname{Im} = \langle \mathbf{l} \rangle$ ($\dim = 1$), $\operatorname{Ker} = \pi$ (плоскость $(\mathbf{x}, \mathbf{l}) = 0$, $\dim = 2$). Оператор необратим.

2. **Ортогональное проектирование на плоскость $\pi$:**
   $$
   \operatorname{pr}_\pi(\mathbf{a}) = \mathbf{a} - \frac{(\mathbf{a}, \mathbf{n})}{|\mathbf{n}|^2}\,\mathbf{n}.
   $$
   $\operatorname{Im} = \pi$ ($\dim = 2$), $\operatorname{Ker} = \langle \mathbf{n} \rangle$ ($\dim = 1$). Оператор необратим.

3. **Зеркальное отражение (симметрия) относительно плоскости $\pi$:**
   $$
   \mathbf{s}_\pi(\mathbf{a}) = \mathbf{a} - \frac{2(\mathbf{a}, \mathbf{n})}{|\mathbf{n}|^2}\,\mathbf{n}.
   $$
   Обратим, $\mathbf{s}_\pi^{-1} = \mathbf{s}_\pi$ (инволюция: $\mathbf{s}_\pi^2 = \operatorname{id}$), $\operatorname{Ker} = \{\mathbf{0}\}$, $\operatorname{Im} = \mathbb{R}^3$.

4. **Зеркальное отражение относительно прямой $l$:**
   $$
   \mathbf{s}_l(\mathbf{a}) = \frac{2(\mathbf{a}, \mathbf{l})}{|\mathbf{l}|^2}\,\mathbf{l} - \mathbf{a}.
   $$
   Обратим, $\mathbf{s}_l^{-1} = \mathbf{s}_l$, $\operatorname{Ker} = \{\mathbf{0}\}$, $\operatorname{Im} = \mathbb{R}^3$.

5. **Векторное умножение на фиксированный вектор $\mathbf{d} \neq \mathbf{0}$:** $\delta(\mathbf{x}) = [\mathbf{x}, \mathbf{d}]$.
   Геометрически представляет собой композицию: проектирование $\mathbf{x}$ на плоскость, перпендикулярную $\mathbf{d}$, поворот в этой плоскости на $90^\circ$ вокруг $\mathbf{d}$ и растяжение в $|\mathbf{d}|$ раз. $\operatorname{Ker}\delta = \langle \mathbf{d} \rangle$ (векторы, коллинеарные $\mathbf{d}$), $\operatorname{Im}\delta = \mathbf{d}^\perp$ (плоскость, ортогональная $\mathbf{d}$). Оператор необратим.

6. **Поворот вокруг оси $OY$ на угол $45^\circ$ (от $OZ$ к $OX$):**
   $$
   A_\phi = \begin{pmatrix} \frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ 0 & 1 & 0 \\ -\frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \end{pmatrix}, \qquad \det A_\phi = 1.
   $$
   Обратим; обратный оператор — поворот на $45^\circ$ в противоположную сторону.

:::tip[Пример: анализ композиции операторов]
Пусть $\phi$ — поворот на $45^\circ$ вокруг $OY$ (матрица $A_\phi$ выше), а $\sigma$ — отражение относительно плоскости $y = z$ с матрицей $A_\sigma = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}$.

Найдём матрицу композиции $\phi \cdot \sigma$ (сначала $\phi$, затем $\sigma$):

$$
A_{\phi \cdot \sigma} = A_\sigma \cdot A_\phi = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix} \begin{pmatrix} \frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ 0 & 1 & 0 \\ -\frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \end{pmatrix} = \begin{pmatrix} \frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ -\frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ 0 & 1 & 0 \end{pmatrix}.
$$

Поскольку $\det A_{\phi \cdot \sigma} = \det A_\sigma \cdot \det A_\phi = (-1)\cdot 1 = -1 \neq 0$, композиция обратима, причём $(\phi \cdot \sigma)^{-1} = \sigma^{-1} \cdot \phi^{-1}$ (сначала отменяем отражение, затем поворачиваем назад).
:::

---

## Задачи на отработку

**Задача 1 (матрица оператора в базисе многочленов).** В пространстве $P_2[x]$ многочленов степени $\le 2$ рассмотрим оператор $\varphi(p(x)) = p(x + 1) - p(x)$. Найдите матрицу оператора $\varphi$ в стандартном базисе $1, x, x^2$, а также его ядро, образ и их размерности.

<details>
<summary>Решение</summary>

**Шаг 1 (действие на базисе).**
- $\varphi(1) = 1 - 1 = 0 = 0\cdot 1 + 0\cdot x + 0\cdot x^2$;
- $\varphi(x) = (x + 1) - x = 1 = 1\cdot 1 + 0\cdot x + 0\cdot x^2$;
- $\varphi(x^2) = (x + 1)^2 - x^2 = 2x + 1 = 1\cdot 1 + 2\cdot x + 0\cdot x^2$.

Записываем координаты образов в столбцы:

$$
A_\varphi = \begin{pmatrix} 0 & 1 & 1 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}.
$$

**Шаг 2 (ядро и образ).** Ранг матрицы равен $\operatorname{rk} A_\varphi = 2$.
- **Образ:** $\operatorname{Im}\varphi = \langle 1,\; 2x + 1 \rangle = \langle 1, x \rangle = P_1[x]$, $\dim \operatorname{Im}\varphi = 2$.
- **Ядро:** решаем $A_\varphi \begin{pmatrix} c_0 \\ c_1 \\ c_2 \end{pmatrix} = \mathbf{0} \implies c_1 = c_2 = 0$, $c_0 \in \mathbb{R}$. Значит $\operatorname{Ker}\varphi = \langle 1 \rangle$ (константы), $\dim \operatorname{Ker}\varphi = 1$.

Проверка формулы размерностей: $1 + 2 = 3 = \dim P_2[x]$.

</details>

**Задача 2 (геометрический оператор в $\mathbb{R}^3$).** Найдите матрицу оператора ортогонального проектирования на плоскость $x + y + z = 0$ в стандартном базисе $\mathbb{R}^3$, а также его ядро и образ.

<details>
<summary>Решение</summary>

Нормальный вектор плоскости равен $\mathbf{n} = (1, 1, 1)^T$, $|\mathbf{n}|^2 = 3$. По формуле проектирования на плоскость $\operatorname{pr}_\pi(\mathbf{a}) = \mathbf{a} - \frac{(\mathbf{a}, \mathbf{n})}{|\mathbf{n}|^2}\mathbf{n}$:

- $\operatorname{pr}_\pi(\mathbf{e}_1) = \begin{pmatrix} 1 \\ 0 \\ 0 \end{pmatrix} - \frac{1}{3}\begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix} = \frac{1}{3}\begin{pmatrix} 2 \\ -1 \\ -1 \end{pmatrix}$;
- $\operatorname{pr}_\pi(\mathbf{e}_2) = \frac{1}{3}\begin{pmatrix} -1 \\ 2 \\ -1 \end{pmatrix}$, $\quad \operatorname{pr}_\pi(\mathbf{e}_3) = \frac{1}{3}\begin{pmatrix} -1 \\ -1 \\ 2 \end{pmatrix}$.

Матрица оператора:

$$
A = \frac{1}{3}\begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix}.
$$

Ядро: $\operatorname{Ker} = \langle (1, 1, 1)^T \rangle$ ($\dim = 1$); образ: вся плоскость $x + y + z = 0$ ($\dim = 2$).

</details>

**Задача 3 (внимание к порядку композиции и некоммутативность).** На плоскости $\mathbb{R}^2$ $\varphi_1$ — зеркальное отражение относительно оси $OX$, $\varphi_2$ — поворот против часовой стрелки на $90^\circ$. Найдите матрицы $A_{\varphi_1 \cdot \varphi_2}$ и $A_{\varphi_2 \cdot \varphi_1}$ (в конвенции $(\varphi_1 \cdot \varphi_2)(\mathbf{x}) = \varphi_2(\varphi_1(\mathbf{x}))$) и объясните их геометрический смысл.

<details>
<summary>Решение</summary>

Матрицы отдельных операторов в стандартном базисе:

$$
A_{\varphi_1} = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}, \qquad A_{\varphi_2} = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}.
$$

1. Сначала $\varphi_1$, затем $\varphi_2$:
   $$
   A_{\varphi_1 \cdot \varphi_2} = A_{\varphi_2} A_{\varphi_1} = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}.
   $$
   Это отражение относительно прямой $y = x$ (меняет координаты $x$ и $y$ местами).
2. Сначала $\varphi_2$, затем $\varphi_1$:
   $$
   A_{\varphi_2 \cdot \varphi_1} = A_{\varphi_1} A_{\varphi_2} = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}.
   $$
   Это отражение относительно прямой $y = -x$. Результаты различны, так как повороты и отражения не коммутируют.

</details>

**Задача 4 (теоретическая: нильпотентные операторы и ядро/образ).** Приведите пример оператора $\varphi: \mathbb{R}^3 \to \mathbb{R}^3$, для которого $\operatorname{Im}\varphi \subset \operatorname{Ker}\varphi$ и $\varphi \neq 0$, и пример оператора $\psi: \mathbb{R}^3 \to \mathbb{R}^3$, для которого $\operatorname{Ker}\psi \subset \operatorname{Im}\psi$ и $\operatorname{Ker}\psi \neq \{\mathbf{0}\}$.

<details>
<summary>Решение</summary>

**1. Случай $\operatorname{Im}\varphi \subset \operatorname{Ker}\varphi$ (равносильно $\varphi^2 = 0$).** Из формулы размерностей $\dim \operatorname{Im}\varphi \le \dim \operatorname{Ker}\varphi = 3 - \dim \operatorname{Im}\varphi \implies \dim \operatorname{Im}\varphi \le 1$. Возьмём $\varphi$ с матрицей $A_\varphi = \begin{pmatrix} 0 & 0 & 1 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}$ ($\varphi(x, y, z)^T = (z, 0, 0)^T$). Тогда $\operatorname{Im}\varphi = \langle \mathbf{e}_1 \rangle$, а $\operatorname{Ker}\varphi = \langle \mathbf{e}_1, \mathbf{e}_2 \rangle$, действительно $\operatorname{Im}\varphi \subset \operatorname{Ker}\varphi$.

**2. Случай $\operatorname{Ker}\psi \subset \operatorname{Im}\psi$.** Здесь $\dim \operatorname{Ker}\psi \le \dim \operatorname{Im}\psi \implies \dim \operatorname{Ker}\psi \le 1$. Возьмём матрицу $A_\psi = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix}$ ($\psi(x, y, z)^T = (y, z, 0)^T$). Тогда $\operatorname{Ker}\psi = \langle \mathbf{e}_1 \rangle$, а $\operatorname{Im}\psi = \langle \mathbf{e}_1, \mathbf{e}_2 \rangle$, так что $\operatorname{Ker}\psi \subset \operatorname{Im}\psi$.

</details>
