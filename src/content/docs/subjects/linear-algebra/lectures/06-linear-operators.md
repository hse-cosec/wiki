---
title: "Лекция 6. Теория линейных операторов"
description: "Линейные отображения и операторы, матрица линейного оператора, ядро и образ, формула размерностей, алгебра операторов, критерии обратимости и геометрические операторы в R^3 (поворот, проекция, отражение, векторное умножение)."
status: "AI-draft"
source: "Глава_6_-_Теория_линеи_ных_операторов_pdf.md"
sidebar:
  order: 6
---

В этой лекции вводятся линейные отображения и линейные операторы, их матричное представление в базисе, подпространства ядра и образа, алгебраические операции над операторами и подробный разбор геометрических операторов в $\mathbb{R}^3$.

---

## § 1. Определения и матрица линейного оператора

:::note[Определение 1]
Пусть $V_1$ и $V_2$ — линейные пространства над одним полем $P$ ($\mathbb{R}$ или $\mathbb{C}$). Отображение $\varphi: V_1 \to V_2$ называется **линейным**, если для любых $\mathbf{x}, \mathbf{y} \in V_1$ и $\lambda \in P$:

1. $\varphi(\mathbf{x} + \mathbf{y}) = \varphi(\mathbf{x}) + \varphi(\mathbf{y})$ (аддитивность);
2. $\varphi(\lambda \mathbf{x}) = \lambda \varphi(\mathbf{x})$ (однородность).

Если $V_1 = V_2$, то линейное отображение называется **линейным оператором**.
:::

Из определения следует: $\varphi(\alpha_1 \mathbf{x} + \alpha_2 \mathbf{y}) = \alpha_1 \varphi(\mathbf{x}) + \alpha_2 \varphi(\mathbf{y})$.

:::caution[Требует проверки]
В исходном OCR-файле отсутствуют страницы 3–4 (общий вывод определения матрицы линейного оператора в базисе). Ниже приведено стандартное восстановление по контексту страниц 5–7.
:::

**Матрица линейного оператора** $A_\varphi$ в базисе $\mathbf{e}_1, \dots, \mathbf{e}_n$ — это квадратная матрица порядка $n$, в $j$-м столбце которой стоят координаты образа базисного вектора $\varphi(\mathbf{e}_j)$ в этом же базисе:

$$
A_\varphi = \begin{pmatrix} \vdots & \vdots & & \vdots \\ \varphi(\mathbf{e}_1) & \varphi(\mathbf{e}_2) & \cdots & \varphi(\mathbf{e}_n) \\ \vdots & \vdots & & \vdots \end{pmatrix}
$$

:::note[Теорема 1]
Каждый линейный оператор однозначно определяется своей матрицей в фиксированном базисе. Если $\mathbf{x} = \sum_{i=1}^n x_i \mathbf{e}_i$, то координаты образа $\mathbf{y} = \varphi(\mathbf{x})$ вычисляются умножением матрицы на столбец:

$$
\begin{pmatrix} y_1 \\ \vdots \\ y_n \end{pmatrix} = A_\varphi \begin{pmatrix} x_1 \\ \vdots \\ x_n \end{pmatrix}
$$

:::

### Базовые примеры матриц операторов

- **Поворот плоскости на угол $\alpha$ против часовой стрелки** (в стандартном базисе $\mathbb{R}^2$):
  $$
  A_{\varphi_\alpha} = \begin{pmatrix} \cos\alpha & -\sin\alpha \\ \sin\alpha & \cos\alpha \end{pmatrix}
  $$
- **Ортогональная проекция на плоскость $OXY$** (в стандартном базисе $\mathbb{R}^3$):
  $$
  A = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 0 \end{pmatrix}
  $$
- **Оператор дифференцирования $d$ в $P_3[x]$** (в базисе $1, x, x^2, x^3$):
  $$
  A_d = \begin{pmatrix} 0 & 1 & 0 & 0 \\ 0 & 0 & 2 & 0 \\ 0 & 0 & 0 & 3 \\ 0 & 0 & 0 & 0 \end{pmatrix}
  $$
- **Умножение на матрицу $A$ в $\mathbb{R}^n$:** в стандартном базисе его матрица совпадает с $A$.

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

## § 2. Ядро и образ линейного оператора

:::note[Определение 3–4]
- **Ядром** оператора $\varphi$ называется множество $\operatorname{Ker} \varphi = \{\mathbf{x} \in V \mid \varphi(\mathbf{x}) = \mathbf{0}\}$.
- **Образом** оператора $\varphi$ называется множество $\operatorname{Im} \varphi = \{\mathbf{y} \in V \mid \exists \mathbf{x} \in V: \mathbf{y} = \varphi(\mathbf{x})\}$.
:::

:::note[Теорема 2]
Ядро $\operatorname{Ker} \varphi$ и образ $\operatorname{Im} \varphi$ являются линейными подпространствами пространства $V$.
:::

<details>
<summary>Доказательство</summary>

Поскольку $\varphi(\mathbf{0}) = \varphi(0 \cdot \mathbf{a}) = 0 \cdot \varphi(\mathbf{a}) = \mathbf{0}$, имеем $\mathbf{0} \in \operatorname{Ker}\varphi$ и $\mathbf{0} \in \operatorname{Im}\varphi$.

- Если $\mathbf{x}, \mathbf{y} \in \operatorname{Ker}\varphi$, то $\varphi(\alpha\mathbf{x} + \beta\mathbf{y}) = \alpha\varphi(\mathbf{x}) + \beta\varphi(\mathbf{y}) = \mathbf{0}$, значит $\alpha\mathbf{x} + \beta\mathbf{y} \in \operatorname{Ker}\varphi$.
- Если $\mathbf{x} = \varphi(\mathbf{a})$ и $\mathbf{y} = \varphi(\mathbf{b})$ из $\operatorname{Im}\varphi$, то $\alpha\mathbf{x} + \beta\mathbf{y} = \varphi(\alpha\mathbf{a} + \beta\mathbf{b}) \in \operatorname{Im}\varphi$.

</details>

Если оператор $\varphi$ имеет матрицу $A$ в базисе $\mathbf{e}_1, \dots, \mathbf{e}_n$ ($\dim V = n$):

- $\operatorname{Ker}\varphi$ совпадает с пространством решений однородной системы $A\mathbf{x} = \mathbf{0}$;
- $\operatorname{Im}\varphi = \langle \varphi(\mathbf{e}_1), \dots, \varphi(\mathbf{e}_n) \rangle$ совпадает с линейной оболочкой столбцов матрицы $A$.

Отсюда следует **формула размерностей (теорема о ранге и дефекте):**

$$
\dim \operatorname{Ker}\varphi = n - \operatorname{rk} A, \qquad \dim \operatorname{Im}\varphi = \operatorname{rk} A, \qquad \dim \operatorname{Ker}\varphi + \dim \operatorname{Im}\varphi = n
$$

- Оператор **инъективен** $\iff \operatorname{Ker}\varphi = \{\mathbf{0}\}$.
- Оператор **сюръективен** $\iff \operatorname{Im}\varphi = V$.
- Биективное линейное отображение $V_1 \to V_2$ называется **изоморфизмом** (при $V_1 = V_2$ — **автоморфизмом**).

:::caution[Важно]
Из равенства $\dim \operatorname{Ker}\varphi + \dim \operatorname{Im}\varphi = n$ **не следует**, что $V = \operatorname{Ker}\varphi \oplus \operatorname{Im}\varphi$. Например, для оператора дифференцирования $d$ в $P_3[x]$: $\operatorname{Ker} d = \langle 1 \rangle \subset \langle 1, x, x^2 \rangle = \operatorname{Im} d$.
:::

---

## § 3. Действия над линейными операторами и обратимость

Пусть $\varphi_1, \varphi_2$ — линейные операторы в $V$ с матрицами $A, B$ в одном базисе.

| Операция | Определение | Матрица в базисе |
| :--- | :--- | :--- |
| Сумма $\varphi_1 + \varphi_2$ | $(\varphi_1 + \varphi_2)(\mathbf{x}) = \varphi_1(\mathbf{x}) + \varphi_2(\mathbf{x})$ | $A + B$ |
| Умножение на число $\lambda \varphi_1$ | $(\lambda \varphi_1)(\mathbf{x}) = \lambda \varphi_1(\mathbf{x})$ | $\lambda A$ |
| Произведение $\varphi_1 \cdot \varphi_2$ | $(\varphi_1 \cdot \varphi_2)(\mathbf{x}) = \varphi_2(\varphi_1(\mathbf{x}))$ | $B \cdot A$ (обратный порядок!) |

:::caution[Важно о порядке умножения]
В принятой в лекциях конвенции запись $\varphi_1 \cdot \varphi_2$ означает «сначала применить $\varphi_1$, затем $\varphi_2$», то есть $(\varphi_1 \cdot \varphi_2)(\mathbf{x}) = \varphi_2(\varphi_1(\mathbf{x}))$. Поэтому матрица произведения равна $B \cdot A = A_{\varphi_2} \cdot A_{\varphi_1}$.
:::

**Обратный оператор** $\psi = \varphi^{-1}$ удовлетворяет условию $\psi \cdot \varphi = \varphi \cdot \psi = \operatorname{id}$, а его матрица равна $A_\varphi^{-1}$.

### Равносильные критерии обратимости оператора $\varphi$

Оператор $\varphi$ в конечномерном пространстве $V$ ($\dim V = n$) обратим тогда и только тогда, когда выполнено любое из условий:

1. матрица $A_\varphi$ обратима ($\det A_\varphi \neq 0$);
2. $\operatorname{rk} A_\varphi = n$;
3. $\operatorname{Ker}\varphi = \{\mathbf{0}\}$ (инъективность);
4. $\operatorname{Im}\varphi = V$ (сюръективность);
5. $\varphi$ является автоморфизмом (изоморфизмом $V$ на себя).

---

## § 4. Геометрические операторы в пространстве $\mathbb{R}^3$

Пусть $l$ — прямая через начало координат с направляющим вектором $\mathbf{l}$, $\pi$ — плоскость через начало координат с вектором нормали $\mathbf{n}$.

1. **Ортогональное проектирование на ось $l$:**
   $$
   \operatorname{pr}_l(\mathbf{a}) = \frac{(\mathbf{a}, \mathbf{l})}{|\mathbf{l}|^2}\,\mathbf{l}
   $$
   $\operatorname{Im} = \langle \mathbf{l} \rangle$, $\operatorname{Ker} = \pi$ (плоскость $(\mathbf{x}, \mathbf{l}) = 0$). Оператор необратим.

2. **Ортогональное проектирование на плоскость $\pi$:**
   $$
   \operatorname{pr}_\pi(\mathbf{a}) = \mathbf{a} - \frac{(\mathbf{a}, \mathbf{n})}{|\mathbf{n}|^2}\,\mathbf{n}
   $$
   $\operatorname{Im} = \pi$, $\operatorname{Ker} = \langle \mathbf{n} \rangle$. Оператор необратим.

3. **Зеркальное отражение (симметрия) относительно плоскости $\pi$:**
   $$
   \mathbf{s}_\pi(\mathbf{a}) = \mathbf{a} - \frac{2(\mathbf{a}, \mathbf{n})}{|\mathbf{n}|^2}\,\mathbf{n}
   $$
   Обратим, $\mathbf{s}_\pi^{-1} = \mathbf{s}_\pi$, $\operatorname{Ker} = \{\mathbf{0}\}$, $\operatorname{Im} = \mathbb{R}^3$.

4. **Зеркальное отражение относительно прямой $l$:**
   $$
   \mathbf{s}_l(\mathbf{a}) = \frac{2(\mathbf{a}, \mathbf{l})}{|\mathbf{l}|^2}\,\mathbf{l} - \mathbf{a}
   $$
   Обратим, $\mathbf{s}_l^{-1} = \mathbf{s}_l$, $\operatorname{Ker} = \{\mathbf{0}\}$, $\operatorname{Im} = \mathbb{R}^3$.

5. **Векторное умножение на фиксированный вектор $\mathbf{d} \neq \mathbf{0}$:** $\delta(\mathbf{x}) = [\mathbf{x}, \mathbf{d}]$.
   Представляет собой композицию проектирования на перпендикулярную $\mathbf{d}$ плоскость, поворота на $90^\circ$ вокруг $\mathbf{d}$ и растяжения в $|\mathbf{d}|$ раз. $\operatorname{Ker}\delta = \langle \mathbf{d} \rangle$, $\operatorname{Im}\delta$ — плоскость, ортогональная $\mathbf{d}$. Оператор необратим.

6. **Поворот вокруг оси $OY$ на $45^\circ$:**
   $$
   A_\phi = \begin{pmatrix} \frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ 0 & 1 & 0 \\ -\frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \end{pmatrix}, \qquad \det A_\phi = 1.
   $$
   Обратим; обратный оператор — поворот на $45^\circ$ в противоположную сторону.

---

## § 5. Пример анализа композиции операторов (домашняя работа 3)

Для операторов $\phi$ (поворот на $45^\circ$ вокруг $OY$) и $\sigma$ (отражение относительно плоскости $y = z$ с матрицей $A_\sigma = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}$):

$$
A_{\phi\sigma} = A_\sigma \cdot A_\phi = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix} \begin{pmatrix} \frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ 0 & 1 & 0 \\ -\frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \end{pmatrix} = \begin{pmatrix} \frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ -\frac{\sqrt{2}}{2} & 0 & \frac{\sqrt{2}}{2} \\ 0 & 1 & 0 \end{pmatrix}.
$$

Оба оператора обратимы, поэтому обратим и $\phi\sigma$, причём $(\phi\sigma)^{-1} = \sigma^{-1} \cdot \phi^{-1}$ (сначала отражение, затем обратный поворот).
